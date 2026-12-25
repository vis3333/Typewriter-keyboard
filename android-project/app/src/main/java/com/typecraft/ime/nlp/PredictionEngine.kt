package com.typecraft.ime.nlp

import java.util.concurrent.ConcurrentHashMap

data class PredictionResult(
    /**
     * Slot-ordered list of up to 3 suggestions ready for the top toolbar:
     * index 1 (center) = primary / auto-commit candidate,
     * index 0 (left) & index 2 (right) = secondary alternatives.
     */
    val suggestions: List<String>,
    val activePrefix: String,
    val primaryCandidate: String?,
)

/**
 * Lightweight, zero-latency offline word prediction engine.
 * Combines:
 *  1) A prefix Trie seeded with high-frequency English & TypeCraft vocabulary,
 *  2) Common English next-word bigrams when between words,
 *  3) A local session/user word-frequency boost updated on every accepted suggestion.
 */
class PredictionEngine {

    private class TrieNode {
        val children = HashMap<Char, TrieNode>()
        var word: String? = null
        var baseFrequency: Int = 0
    }

    private val root = TrieNode()
    private val userFrequency = ConcurrentHashMap<String, Int>()

    private val trailingWordRegex = Regex("([A-Za-z']+)$")
    private val previousWordRegex = Regex("([A-Za-z']+)\\s+$")

    init {
        seedVocabulary.forEachIndexed { index, word ->
            // Higher rank near the start of seedVocabulary => higher base frequency
            val baseFreq = (seedVocabulary.size - index) * 4 + 20
            insertWord(word, baseFreq)
        }
    }

    /**
     * Inspects up to the last 32 characters before the cursor and returns up to [maxResults]
     * predictions ordered with the strongest candidate in the center slot ([1]).
     */
    fun predict(beforeCursor: String, maxResults: Int = 3): PredictionResult {
        val window = beforeCursor.takeLast(32)
        val activePrefix = trailingWordRegex.find(window)?.value.orEmpty()

        if (activePrefix.isNotEmpty()) {
            val lower = activePrefix.lowercase()
            val typoFix = commonTypos[lower]
            val matches = collectPrefixMatches(lower, limit = 16)
                .sortedByDescending { scoreWord(it.word, it.baseFrequency) }
                .map { matchCase(activePrefix, it.word) }

            val ranked = LinkedHashSet<String>()
            if (typoFix != null && !typoFix.equals(lower, ignoreCase = true)) {
                ranked.add(matchCase(activePrefix, typoFix))
            }
            ranked.addAll(matches)

            // Backfill so the 3-slot toolbar stays balanced when prefix is obscure
            if (ranked.size < maxResults) {
                for (fallback in defaultStarters) {
                    if (ranked.size >= maxResults) break
                    if (fallback.lowercase().startsWith(lower)) {
                        ranked.add(matchCase(activePrefix, fallback))
                    }
                }
            }

            val top = ranked.take(maxResults)
            val ordered = orderPrimaryCenter(top)
            return PredictionResult(
                suggestions = ordered,
                activePrefix = activePrefix,
                primaryCandidate = top.firstOrNull(),
            )
        }

        // No active composing word: use bigram next-word prediction from the previous token
        val prevWord = previousWordRegex.find(window)?.groupValues?.getOrNull(1)?.lowercase()
        val bigramCandidates = if (prevWord != null) {
            bigrams[prevWord].orEmpty()
        } else {
            emptyList()
        }

        val shouldCapitalize = window.isEmpty() ||
            window.endsWith("\n") ||
            Regex("[.!?]\\s+$").containsMatchIn(window)

        val ranked = LinkedHashSet<String>()
        ranked.addAll(
            bigramCandidates.sortedByDescending { userFrequency[it.lowercase()] ?: 0 },
        )
        for (starter in defaultStarters) {
            if (ranked.size >= maxResults) break
            ranked.add(starter)
        }

        val cased = ranked.take(maxResults).map { word ->
            if (shouldCapitalize && word.isNotEmpty()) {
                word.replaceFirstChar { it.uppercase() }
            } else {
                word
            }
        }

        val ordered = orderPrimaryCenter(cased)
        return PredictionResult(
            suggestions = ordered,
            activePrefix = "",
            primaryCandidate = cased.firstOrNull(),
        )
    }

    /** Returns the length of the active composing word immediately before the cursor. */
    fun activePrefixLength(beforeCursor: String): Int {
        val window = beforeCursor.takeLast(32)
        return trailingWordRegex.find(window)?.value?.length ?: 0
    }

    /** Boosts a word's local frequency score when the user accepts it and ensures it is in the Trie. */
    fun recordWordUsage(word: String) {
        val clean = word.trim()
        if (clean.isEmpty()) return
        val key = clean.lowercase()
        userFrequency.merge(key, 1) { old, add -> old + add }
        insertWord(key, baseFrequency = 25)
    }

    private fun insertWord(rawWord: String, baseFrequency: Int) {
        val word = rawWord.lowercase()
        var node = root
        for (ch in word) {
            node = node.children.getOrPut(ch) { TrieNode() }
        }
        node.word = word
        if (baseFrequency > node.baseFrequency) {
            node.baseFrequency = baseFrequency
        }
    }

    private data class TrieHit(val word: String, val baseFrequency: Int)

    private fun collectPrefixMatches(prefix: String, limit: Int): List<TrieHit> {
        var node = root
        for (ch in prefix) {
            node = node.children[ch] ?: return emptyList()
        }
        val hits = ArrayList<TrieHit>(limit)
        dfsCollect(node, hits, maxNodes = 80)
        return hits
    }

    private fun dfsCollect(node: TrieNode, out: MutableList<TrieHit>, maxNodes: Int) {
        if (out.size >= maxNodes) return
        val w = node.word
        if (w != null) {
            out.add(TrieHit(w, node.baseFrequency))
        }
        for (child in node.children.values) {
            if (out.size >= maxNodes) return
            dfsCollect(child, out, maxNodes)
        }
    }

    private fun scoreWord(word: String, baseFrequency: Int): Int {
        val boost = (userFrequency[word.lowercase()] ?: 0) * 180
        return baseFrequency + boost
    }

    /**
     * Arranges [top] ranked candidates into [secondaryLeft, primaryCenter, secondaryRight].
     */
    private fun orderPrimaryCenter(top: List<String>): List<String> = when (top.size) {
        3 -> listOf(top[1], top[0], top[2])
        2 -> listOf(top[1], top[0])
        else -> top
    }

    private fun matchCase(source: String, target: String): String = when {
        source.length > 1 && source == source.uppercase() -> target.uppercase()
        source.firstOrNull()?.isUpperCase() == true -> target.replaceFirstChar { it.uppercase() }
        else -> target
    }

    companion object {
        private val defaultStarters = listOf("the", "I", "you")

        private val commonTypos = mapOf(
            "teh" to "the",
            "adn" to "and",
            "taht" to "that",
            "waht" to "what",
            "wiht" to "with",
            "thier" to "their",
            "recieve" to "receive",
            "seperate" to "separate",
            "becuase" to "because",
            "definately" to "definitely",
            "freind" to "friend",
            "untill" to "until",
            "tommorow" to "tomorrow",
            "keybord" to "keyboard",
            "keybaord" to "keyboard",
            "dont" to "don't",
            "cant" to "can't",
            "wont" to "won't",
            "im" to "I'm",
            "youre" to "you're",
            "helo" to "hello",
            "thnaks" to "thanks",
        )

        private val bigrams = mapOf(
            "i" to listOf("am", "will", "have"),
            "i'm" to listOf("going", "happy", "working"),
            "you" to listOf("are", "can", "have"),
            "we" to listOf("are", "can", "will"),
            "they" to listOf("are", "will", "have"),
            "it" to listOf("is", "was", "will"),
            "this" to listOf("is", "will", "looks"),
            "that" to listOf("is", "was", "would"),
            "the" to listOf("best", "new", "first"),
            "a" to listOf("great", "good", "new"),
            "to" to listOf("the", "be", "make"),
            "of" to listOf("the", "this", "course"),
            "in" to listOf("the", "my", "this"),
            "for" to listOf("the", "you", "your"),
            "on" to listOf("the", "my", "time"),
            "with" to listOf("the", "you", "my"),
            "at" to listOf("the", "home", "work"),
            "is" to listOf("a", "the", "ready"),
            "are" to listOf("you", "going", "ready"),
            "can" to listOf("you", "we", "make"),
            "will" to listOf("be", "send", "have"),
            "would" to listOf("be", "like", "love"),
            "have" to listOf("a", "to", "been"),
            "do" to listOf("you", "not", "this"),
            "thank" to listOf("you", "everyone", "goodness"),
            "thanks" to listOf("for", "so", "again"),
            "good" to listOf("morning", "night", "idea"),
            "how" to listOf("are", "to", "about"),
            "what" to listOf("is", "are", "do"),
            "please" to listOf("let", "send", "check"),
            "let" to listOf("me", "us", "know"),
            "see" to listOf("you", "the", "what"),
            "looking" to listOf("forward", "good", "great"),
            "mechanical" to listOf("keyboard", "switches", "feel"),
            "typecraft" to listOf("keyboard", "theme", "switches"),
            // Common Hinglish bigrams
            "kya" to listOf("hal", "kar", "baat"),
            "kaise" to listOf("ho", "hain", "chal"),
            "mujhe" to listOf("bhi", "nahi", "pata"),
            "nahi" to listOf("hai", "ho", "karna"),
            "aap" to listOf("kaise", "kahan", "kab"),
            "bahut" to listOf("accha", "badiya", "shukriya"),
            "bohot" to listOf("accha", "sahi", "badiya"),
            "yaar" to listOf("kya", "kal", "abhi"),
            "bhai" to listOf("kya", "kal", "milte"),
            "main" to listOf("abhi", "thik", "aa"),
            "mera" to listOf("naam", "phone", "kaam"),
            "thik" to listOf("hai", "hoon", "tha"),
            "theek" to listOf("hai", "hoon", "tha"),
            "kal" to listOf("milte", "subah", "shaam"),
            "abhi" to listOf("kya", "nahi", "kar"),
            "chalo" to listOf("phir", "milte", "chal"),
            "milte" to listOf("hain", "kal", "phir"),
            "sab" to listOf("thik", "theek", "badiya"),
            "accha" to listOf("hai", "lag", "theek"),
            "tu" to listOf("kahan", "kab", "thik"),
            "tum" to listOf("kahan", "kaise", "kab"),
            "hum" to listOf("sab", "kal", "milte"),
            "woh" to listOf("bhi", "nahi", "hai"),
            "haan" to listOf("bhai", "yaar", "thik"),
            "bas" to listOf("thoda", "abhi", "kar"),
            "phir" to listOf("milte", "se", "baad"),
            "kuch" to listOf("nahi", "bhi", "aur"),
            "sahi" to listOf("hai", "baat", "bola"),
        )

        private val seedVocabulary = listOf(
            "the", "and", "that", "have", "for", "not", "with", "you", "this", "but", "his", "from", "they",
            "say", "her", "she", "will", "one", "all", "would", "there", "their", "what", "out", "about", "who",
            "get", "which", "when", "make", "can", "like", "time", "just", "him", "know", "take", "people", "into",
            "year", "your", "good", "some", "could", "them", "see", "other", "than", "then", "now", "look", "only",
            "come", "its", "over", "think", "also", "back", "after", "use", "two", "how", "our", "work", "first",
            "well", "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "are", "was",
            "were", "been", "has", "had", "did", "does", "done", "very", "much", "more", "should", "might", "here",
            "where", "while", "before", "between", "through", "without", "again", "never", "always", "still", "every",
            "great", "little", "right", "left", "fast", "slow", "best", "better", "next", "last", "long", "need",
            "feel", "call", "try", "ask", "keep", "let", "help", "talk", "turn", "start", "show", "hear", "play",
            "run", "move", "live", "believe", "hold", "bring", "happen", "write", "provide", "stand", "lose", "pay",
            "meet", "include", "continue", "set", "learn", "change", "lead", "understand", "watch", "follow", "stop",
            "create", "speak", "read", "allow", "add", "spend", "grow", "open", "walk", "win", "offer", "remember",
            "love", "consider", "appear", "buy", "wait", "serve", "send", "expect", "build", "stay", "fall", "cut",
            "reach", "kill", "remain", "suggest", "raise", "pass", "sell", "require", "report", "decide", "pull",
            "hello", "hey", "hi", "thanks", "thank", "please", "sorry", "morning", "afternoon", "evening", "night",
            "today", "tomorrow", "yesterday", "week", "month", "message", "email", "note", "notes", "reply", "soon",
            "awesome", "amazing", "perfect", "clean", "modern", "ready", "working", "tested", "fixed", "going",
            "happy", "excited", "forward", "meeting", "schedule", "calendar", "project", "update", "review", "check",
            "keyboard", "mechanical", "typewriter", "typecraft", "remington", "olivetti", "cherry", "thock", "switch",
            "switches", "sound", "sounds", "haptic", "haptics", "theme", "themes", "skin", "skins", "studio",
            "android", "compose", "kotlin", "gradle", "toolbar", "prediction", "predictions", "suggestion",
            "suggestions", "clipboard", "emoji", "settings", "layout", "custom", "liquid", "glass", "vintage",
            "receive", "separate", "definitely", "friend", "until", "language", "library", "course", "idea",
            "home", "detail", "details", "question", "questions", "everyone", "goodness", "nothing", "something",
            "everything", "anything", "someone", "anyone", "always", "already", "actually", "probably", "really",
            // Hinglish vocabulary
            "kya", "kaise", "mujhe", "nahi", "aap", "bahut", "bohot", "yaar", "bhai", "main", "mera", "thik",
            "theek", "kal", "abhi", "chalo", "milte", "sab", "accha", "tu", "tum", "hum", "woh", "haan", "bas",
            "phir", "kuch", "sahi", "hal", "kar", "baat", "hain", "bhi", "pata", "hai", "karna", "kahan", "kab",
            "badiya", "shukriya", "naam", "kaam", "hoon", "tha", "subah", "shaam", "thoda", "aur", "bola", "lag",
        )
    }
}
