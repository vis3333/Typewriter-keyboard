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
     * Inspects up to the last 40 characters before the cursor and returns up to [maxResults]
     * predictions ordered with the strongest candidate in the center slot ([1]).
     */
    fun predict(
        beforeCursor: String,
        maxResults: Int = 3,
        enableEmojiSuggestions: Boolean = true,
        enableInlineCalculator: Boolean = true,
        enableTextShortcuts: Boolean = true,
    ): PredictionResult {
        val window = beforeCursor.takeLast(40)

        // 1) Safe inline math calculator (e.g., "12+8=" -> "20")
        if (enableInlineCalculator && window.endsWith("=")) {
            val mathMatch = mathExprRegex.find(window)
            if (mathMatch != null) {
                val expr = mathMatch.groupValues[1]
                val evaluated = evaluateInlineMath(expr)
                if (evaluated != null) {
                    return PredictionResult(
                        suggestions = listOf(evaluated),
                        activePrefix = mathMatch.value,
                        primaryCandidate = evaluated,
                    )
                }
            }
        }

        val activePrefix = trailingWordRegex.find(window)?.value.orEmpty()

        if (activePrefix.isNotEmpty()) {
            val lower = activePrefix.lowercase()
            val typoFix = commonTypos[lower]
            val shortcut = if (enableTextShortcuts) defaultShortcuts[lower] else null
            val emoji = if (enableEmojiSuggestions) findEmojiForContext(lower, null, window) else null
            val matches = collectPrefixMatches(lower, limit = 32)
                .sortedByDescending { scoreWord(it.word, it.baseFrequency, lower) }
                .map { matchCase(activePrefix, it.word) }

            val ranked = LinkedHashSet<String>()
            if (shortcut != null) {
                ranked.add(shortcut)
            }
            if (typoFix != null && !typoFix.equals(lower, ignoreCase = true)) {
                ranked.add(matchCase(activePrefix, typoFix))
            }
            ranked.addAll(matches)

            // Damerau-Levenshtein distance-1 fallback for misspelled words (incl. transpositions)
            if (lower.length >= 3 && (matches.isEmpty() || ranked.size < maxResults) && !isKnownWord(lower)) {
                val fuzzy = findFuzzyMatches(lower, maxDist = if (lower.length >= 5) 2 else 1, limit = 3)
                for (f in fuzzy) {
                    if (ranked.size >= maxResults) break
                    ranked.add(matchCase(activePrefix, f))
                }
            }

            if (emoji != null && !ranked.contains(emoji)) {
                if (ranked.size >= maxResults) {
                    val trimmed = ranked.take(maxResults - 1).toMutableList()
                    trimmed.add(emoji)
                    val ordered = orderPrimaryCenter(trimmed)
                    return PredictionResult(
                        suggestions = ordered,
                        activePrefix = activePrefix,
                        primaryCandidate = trimmed.firstOrNull(),
                    )
                }
                ranked.add(emoji)
            }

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
        if (enableEmojiSuggestions) {
            val prevEmoji = findEmojiForContext(null, prevWord, window)
            if (prevEmoji != null && !ranked.contains(prevEmoji)) {
                val withEmoji = LinkedHashSet<String>()
                withEmoji.add(prevEmoji)
                ranked.forEach { if (withEmoji.size < maxResults) withEmoji.add(it) }
                ranked.clear()
                ranked.addAll(withEmoji)
            }
        }
        for (starter in defaultStarters) {
            if (ranked.size >= maxResults) break
            ranked.add(starter)
        }

        val cased = ranked.take(maxResults).map { word ->
            if (shouldCapitalize && word.isNotEmpty() && word.first().isLetter()) {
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
        val window = beforeCursor.takeLast(40)
        return trailingWordRegex.find(window)?.value?.length ?: 0
    }

    /**
     * Returns a safe auto-correction replacement for the active word before the cursor,
     * or null when the typed word is already valid or looks like an intentional prefix.
     */
    fun findAutoCorrection(beforeCursor: String): String? {
        val window = beforeCursor.takeLast(40)
        val activeWord = trailingWordRegex.find(window)?.value ?: return null
        val lower = activeWord.lowercase()
        if (lower.length < 2) return null

        val explicitFix = commonTypos[lower]
        if (explicitFix != null && !explicitFix.equals(lower, ignoreCase = true)) {
            return matchCase(activeWord, explicitFix)
        }

        if (lower.length < 4 || isKnownWord(lower)) return null
        val match = findFuzzyMatches(lower, maxDist = 1, limit = 1).firstOrNull() ?: return null
        return matchCase(activeWord, match)
    }

    /** Computes how many chars before the cursor should be replaced when tapping [candidate]. */
    fun replacementLength(beforeCursor: String, candidate: String): Int {
        val window = beforeCursor.takeLast(40)
        if (window.endsWith("=")) {
            val mathMatch = mathExprRegex.find(window)
            if (mathMatch != null && evaluateInlineMath(mathMatch.groupValues[1]) == candidate) {
                return mathMatch.value.length
            }
        }
        // Appending an emoji keeps the typed word intact
        if (emojiSet.contains(candidate)) {
            return 0
        }
        return activePrefixLength(window)
    }

    /**
     * Decodes a continuous glide/swipe path across alphabet keys into the best matching word.
     */
    fun decodeSwipePath(visitedLetters: List<String>): String? =
        decodeSwipeCandidates(visitedLetters, limit = 1).firstOrNull()

    /**
     * Returns up to [limit] ranked word candidates for a swipe path across alphabet keys.
     * Supports adjacent-key start/end tolerance, double-letter forgiveness, and user frequency boosts.
     */
    fun decodeSwipeCandidates(visitedLetters: List<String>, limit: Int = 3): List<String> {
        if (visitedLetters.size < 2) return emptyList()
        val compressed = ArrayList<Char>(visitedLetters.size)
        for (raw in visitedLetters) {
            val ch = raw.firstOrNull()?.lowercaseChar() ?: continue
            if (!ch.isLetter()) continue
            if (compressed.isEmpty() || compressed.last() != ch) {
                compressed.add(ch)
            }
        }
        if (compressed.size < 2) return emptyList()

        val first = compressed.first()
        val last = compressed.last()
        val compressedStr = String(compressed.toCharArray())
        val scored = ArrayList<Pair<String, Double>>()

        for ((index, candidate) in seedVocabulary.withIndex()) {
            val w = candidate.lowercase()
            if (w.length < 2 || !w.all { it.isLetter() }) continue
            val firstExact = w.first() == first
            val lastExact = w.last() == last
            if (!firstExact && !isAdjacentKey(w.first(), first)) continue
            if (!lastExact && !isAdjacentKey(w.last(), last)) continue

            var pIdx = 0
            var matched = 0.0
            for (i in w.indices) {
                val target = w[i]
                if (i > 0 && target == w[i - 1]) {
                    matched += 0.9
                    continue
                }
                val found = compressedStr.indexOf(target, startIndex = pIdx)
                if (found != -1) {
                    matched += 1.0
                    pIdx = found + 1
                } else if (i > 0 && i < w.lastIndex && pIdx < compressedStr.length) {
                    // Mild credit if the glide passed through an adjacent key near the expected position
                    val adjIdx = (pIdx until compressedStr.length).firstOrNull { idx ->
                        isAdjacentKey(compressedStr[idx], target)
                    }
                    if (adjIdx != null) {
                        matched += 0.55
                        pIdx = adjIdx + 1
                    }
                }
            }

            val coverage = matched / w.length.toDouble()
            if (coverage < 0.72) continue
            val exactEndsBonus = (if (firstExact) 0.25 else 0.0) + (if (lastExact) 0.25 else 0.0)
            val lengthPenalty = kotlin.math.abs(w.length - compressed.size) * 0.08
            val freqBonus = ((seedVocabulary.size - index).toDouble() / seedVocabulary.size) * 0.22
            val userBoost = ((userFrequency[w] ?: 0) * 0.06).coerceAtMost(0.4)
            val score = coverage + exactEndsBonus + freqBonus + userBoost - lengthPenalty
            scored.add(candidate to score)
        }

        // Also match 2-letter common words cleanly on short swipes
        if (compressed.size == 2 && scored.isEmpty()) {
            val pair = compressedStr
            if (isKnownWord(pair)) return listOf(pair)
        }

        return scored
            .sortedByDescending { it.second }
            .map { it.first }
            .distinct()
            .take(limit)
    }

    private fun isAdjacentKey(a: Char, b: Char): Boolean {
        val ca = qwertyCoords[a] ?: return false
        val cb = qwertyCoords[b] ?: return false
        val dx = ca.first - cb.first
        val dy = ca.second - cb.second
        return dx * dx + dy * dy <= 2.3f
    }

    /** Safe recursive-descent arithmetic evaluator (+ - * / % parentheses). */
    fun evaluateInlineMath(rawExpr: String): String? {
        val expr = rawExpr.replace("×", "*").replace("÷", "/").replace(" ", "")
        if (expr.isEmpty() || expr.length > 48 || !expr.all { it.isDigit() || it in ".+-*/%()" }) {
            return null
        }
        val value = InlineMathParser(expr).parse() ?: return null
        return if (kotlin.math.abs(value - kotlin.math.round(value)) < 1e-9 && kotlin.math.abs(value) < 1e12) {
            kotlin.math.round(value).toLong().toString()
        } else {
            String.format(java.util.Locale.US, "%.4f", value).trimEnd('0').trimEnd('.')
        }
    }

    private class InlineMathParser(private val expr: String) {
        private var pos = 0

        fun parse(): Double? {
            val result = parseExpr() ?: return null
            return if (pos == expr.length && result.isFinite()) result else null
        }

        private fun peek(): Char? = if (pos < expr.length) expr[pos] else null
        private fun consume(): Char = expr[pos++]

        private fun parseExpr(): Double? {
            var left = parseTerm() ?: return null
            while (true) {
                val op = peek()
                if (op != '+' && op != '-') break
                consume()
                val right = parseTerm() ?: return null
                left = if (op == '+') left + right else left - right
                if (!left.isFinite()) return null
            }
            return left
        }

        private fun parseTerm(): Double? {
            var left = parsePrimary() ?: return null
            while (true) {
                val op = peek()
                if (op != '*' && op != '/' && op != '%') break
                consume()
                val right = parsePrimary() ?: return null
                left = when (op) {
                    '*' -> left * right
                    '/' -> if (right == 0.0) return null else left / right
                    else -> if (right == 0.0) return null else left % right
                }
                if (!left.isFinite()) return null
            }
            return left
        }

        private fun parsePrimary(): Double? {
            val ch = peek() ?: return null
            if (ch == '(') {
                consume()
                val v = parseExpr() ?: return null
                if (peek() != ')') return null
                consume()
                return v
            }
            if (ch == '-') {
                consume()
                return parsePrimary()?.let { -it }
            }
            if (ch == '+') {
                consume()
                return parsePrimary()
            }
            val start = pos
            var dotSeen = false
            while (pos < expr.length && (expr[pos].isDigit() || expr[pos] == '.')) {
                if (expr[pos] == '.') {
                    if (dotSeen) return null
                    dotSeen = true
                }
                pos++
            }
            if (pos == start) return null
            return expr.substring(start, pos).toDoubleOrNull()
        }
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

    private fun scoreWord(word: String, baseFrequency: Int, prefix: String = ""): Int {
        val boost = (userFrequency[word.lowercase()] ?: 0) * 180
        val exactBonus = if (prefix.isNotEmpty() && word.equals(prefix, ignoreCase = true)) 250 else 0
        val lengthPenalty = if (prefix.isNotEmpty()) (word.length - prefix.length).coerceAtLeast(0) * 6 else 0
        return baseFrequency + boost + exactBonus - lengthPenalty
    }

    private fun isKnownWord(lower: String): Boolean {
        var node = root
        for (ch in lower) {
            node = node.children[ch] ?: return false
        }
        return node.word != null
    }

    private fun findFuzzyMatches(lower: String, maxDist: Int, limit: Int): List<String> {
        val candidates = ArrayList<Pair<String, Int>>()
        for ((index, word) in seedVocabulary.withIndex()) {
            val cLower = word.lowercase()
            if (cLower == lower || kotlin.math.abs(cLower.length - lower.length) > maxDist) continue
            val dist = damerauLevenshtein(lower, cLower)
            if (dist in 1..maxDist) {
                val baseRank = (seedVocabulary.size - index) * 2
                val userBoost = (userFrequency[cLower] ?: 0) * 90
                val distScore = if (dist == 1) 1200 else 400
                val firstCharBonus = if (cLower.firstOrNull() == lower.firstOrNull()) 120 else 0
                candidates.add(word to (distScore + baseRank + userBoost + firstCharBonus))
            }
        }
        return candidates
            .sortedByDescending { it.second }
            .map { it.first }
            .distinct()
            .take(limit)
    }

    private fun damerauLevenshtein(a: String, b: String): Int {
        val la = a.length
        val lb = b.length
        if (kotlin.math.abs(la - lb) > 2) return 3
        if (a == b) return 0
        val dp = Array(la + 1) { IntArray(lb + 1) }
        for (i in 0..la) dp[i][0] = i
        for (j in 0..lb) dp[0][j] = j
        for (i in 1..la) {
            for (j in 1..lb) {
                val cost = if (a[i - 1] == b[j - 1]) 0 else 1
                var value = minOf(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
                if (i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1]) {
                    value = minOf(value, dp[i - 2][j - 2] + 1)
                }
                dp[i][j] = value
            }
        }
        return dp[la][lb]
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
        private val mathExprRegex = Regex("([0-9][0-9.+\\-*/%() ×÷]*[+\\-*/%×÷][0-9.+\\-*/%() ×÷]*)=$")
        private val defaultStarters = listOf("the", "I", "you")

        private val qwertyCoords = mapOf(
            'q' to (0.0f to 0.0f), 'w' to (1.0f to 0.0f), 'e' to (2.0f to 0.0f), 'r' to (3.0f to 0.0f), 't' to (4.0f to 0.0f),
            'y' to (5.0f to 0.0f), 'u' to (6.0f to 0.0f), 'i' to (7.0f to 0.0f), 'o' to (8.0f to 0.0f), 'p' to (9.0f to 0.0f),
            'a' to (0.3f to 1.0f), 's' to (1.3f to 1.0f), 'd' to (2.3f to 1.0f), 'f' to (3.3f to 1.0f), 'g' to (4.3f to 1.0f),
            'h' to (5.3f to 1.0f), 'j' to (6.3f to 1.0f), 'k' to (7.3f to 1.0f), 'l' to (8.3f to 1.0f),
            'z' to (0.8f to 2.0f), 'x' to (1.8f to 2.0f), 'c' to (2.8f to 2.0f), 'v' to (3.8f to 2.0f),
            'b' to (4.8f to 2.0f), 'n' to (5.8f to 2.0f), 'm' to (6.8f to 2.0f),
        )

        private val defaultShortcuts = mapOf(
            "omw" to "On my way!",
            "brb" to "Be right back",
            "ty" to "Thank you!",
            "np" to "No problem!",
            "idk" to "I don't know",
            "fyi" to "For your information",
            "asap" to "as soon as possible",
        )

        private val emojiKeywords = mapOf(
            // Emotions & Faces
            "happy" to "😊", "joy" to "😄", "smile" to "😄", "smiling" to "😊", "glad" to "😊",
            "laugh" to "😂", "laughing" to "😂", "lol" to "😂", "haha" to "😂", "funny" to "🤣",
            "rofl" to "🤣", "lmao" to "🤣", "wink" to "😉", "blush" to "😊", "shy" to "😳",
            "love" to "❤️", "loved" to "❤️", "loving" to "🥰", "heart" to "❤️", "kiss" to "😘",
            "crush" to "😍", "cute" to "🥹", "sweet" to "🥰", "miss" to "🥹", "hug" to "🤗",
            "hugs" to "🤗", "proud" to "🥹", "blessed" to "🙏", "wow" to "🤩", "amazing" to "🤩",
            "fire" to "🔥", "lit" to "🔥", "awesome" to "🔥", "cool" to "😎", "chill" to "😌",
            "ok" to "👌", "okay" to "👌", "good" to "👍", "great" to "👍", "nice" to "👍",
            "yes" to "👍", "perfect" to "💯", "done" to "✅", "check" to "✅", "no" to "❌",
            "nope" to "🙅", "sad" to "😢", "cry" to "😭", "crying" to "😭", "sorry" to "🙏",
            "oops" to "😅", "angry" to "😡", "mad" to "😠", "tired" to "😴", "sleep" to "😴",
            "sleepy" to "😴", "sick" to "🤒", "shocked" to "😱", "think" to "🤔", "thinking" to "🤔",
            "hmm" to "🤔", "mindblown" to "🤯", "crazy" to "🤪", "nerd" to "🤓", "party" to "🎉",
            // Greetings & Reactions
            "hi" to "👋", "hey" to "👋", "hello" to "👋", "bye" to "👋", "wave" to "👋",
            "thanks" to "🙏", "thank" to "🙏", "please" to "🙏", "pray" to "🙏", "clap" to "👏",
            "bravo" to "👏", "congrats" to "🎉", "celebrate" to "🥳", "cheers" to "🥂",
            "strong" to "💪", "gym" to "💪", "respect" to "🫡", "salute" to "🫡",
            // India & Culture
            "india" to "🇮🇳", "namaste" to "🙏", "chai" to "☕", "diwali" to "🪔", "diya" to "🪔",
            "holi" to "🎨", "biryani" to "🍛", "samosa" to "🥟", "cricket" to "🏏",
            // Food & Drink
            "coffee" to "☕", "tea" to "🍵", "water" to "💧", "food" to "🍕", "pizza" to "🍕",
            "burger" to "🍔", "cake" to "🎂", "birthday" to "🎂", "bday" to "🎂", "hungry" to "🤤",
            "icecream" to "🍦", "chocolate" to "🍫", "mango" to "🥭",
            // Nature & Time
            "morning" to "🌅", "night" to "🌙", "sun" to "☀️", "moon" to "🌙", "rain" to "🌧️",
            "snow" to "❄️", "cold" to "🥶", "beach" to "🏖️", "rainbow" to "🌈", "flower" to "🌸",
            "rose" to "🌹", "star" to "⭐", "earth" to "🌍", "fireworks" to "🎆",
            // Animals
            "dog" to "🐶", "cat" to "🐱", "lion" to "🦁", "panda" to "🐼", "unicorn" to "🦄",
            // Work, Tech & Everyday
            "idea" to "💡", "smart" to "🧠", "magic" to "✨", "sparkle" to "✨", "fast" to "⚡",
            "rocket" to "🚀", "launch" to "🚀", "keyboard" to "⌨️", "typing" to "⌨️", "work" to "💼",
            "code" to "💻", "coding" to "💻", "phone" to "📞", "call" to "📞", "email" to "📧",
            "note" to "📝", "book" to "📚", "money" to "💰", "pay" to "💰", "music" to "🎵",
            "song" to "🎶", "dance" to "💃", "movie" to "🎬", "game" to "🎮", "win" to "🏆",
            "winner" to "🏆", "goal" to "🎯", "home" to "🏠", "car" to "🚗", "flight" to "✈️",
            "travel" to "✈️", "time" to "⏰", "late" to "⏰", "calendar" to "📅", "meeting" to "🤝",
            "gift" to "🎁", "crown" to "👑", "theme" to "🎨", "mic" to "🎙️", "voice" to "🎙️",
            "lock" to "🔒", "luck" to "🍀", "hope" to "🤞", "peace" to "✌️",
        )

        private val emojiPhrases = mapOf(
            "good morning" to "🌅",
            "good night" to "🌙",
            "sweet dreams" to "😴",
            "happy birthday" to "🎂",
            "thank you" to "🙏",
            "miss you" to "🥹",
            "love you" to "❤️",
            "on my way" to "🛵",
            "well done" to "👏",
            "fingers crossed" to "🤞",
            "mind blown" to "🤯",
            "thumbs up" to "👍",
            "thumbs down" to "👎",
            "high five" to "🙌",
            "good luck" to "🍀",
            "take care" to "🤗",
            "see you" to "👋",
            "happy diwali" to "🪔",
            "happy holi" to "🎨",
            "jai hind" to "🇮🇳",
            "no problem" to "👌",
            "my bad" to "😅",
            "lets go" to "🚀",
            "let's go" to "🚀",
            "chai time" to "☕",
            "coffee break" to "☕",
        )

        private val emojiSet = emojiKeywords.values.toSet() + emojiPhrases.values.toSet()

        private fun findEmojiForContext(
            activeLower: String?,
            prevLower: String?,
            window: String,
        ): String? {
            val cleaned = window.lowercase().trimEnd { it in "!?.:,; " }
            if (cleaned.contains(' ')) {
                val tokens = cleaned.split(Regex("\\s+"))
                if (tokens.size >= 2) {
                    val two = "${tokens[tokens.size - 2]} ${tokens[tokens.size - 1]}"
                    emojiPhrases[two]?.let { return it }
                }
                if (tokens.size >= 3) {
                    val three = "${tokens[tokens.size - 3]} ${tokens[tokens.size - 2]} ${tokens[tokens.size - 1]}"
                    emojiPhrases[three]?.let { return it }
                }
            }
            if (!activeLower.isNullOrEmpty()) {
                emojiKeywords[activeLower]?.let { return it }
                if (activeLower.length >= 3) {
                    emojiKeywords.entries.firstOrNull { (k, _) ->
                        k.startsWith(activeLower) && k.length - activeLower.length <= 5
                    }?.let { return it.value }
                }
            }
            if (!prevLower.isNullOrEmpty()) {
                emojiKeywords[prevLower]?.let { return it }
            }
            return null
        }

        private val commonTypos = mapOf(
            "teh" to "the",
            "hte" to "the",
            "adn" to "and",
            "nad" to "and",
            "taht" to "that",
            "waht" to "what",
            "wiht" to "with",
            "wtih" to "with",
            "thier" to "their",
            "theri" to "their",
            "recieve" to "receive",
            "seperate" to "separate",
            "becuase" to "because",
            "beacuse" to "because",
            "definately" to "definitely",
            "definitly" to "definitely",
            "freind" to "friend",
            "untill" to "until",
            "tommorow" to "tomorrow",
            "tomorow" to "tomorrow",
            "keybord" to "keyboard",
            "keybaord" to "keyboard",
            "keboard" to "keyboard",
            "dont" to "don't",
            "cant" to "can't",
            "wont" to "won't",
            "im" to "I'm",
            "ive" to "I've",
            "youre" to "you're",
            "didnt" to "didn't",
            "isnt" to "isn't",
            "doesnt" to "doesn't",
            "thats" to "that's",
            "whats" to "what's",
            "lets" to "let's",
            "helo" to "hello",
            "helllo" to "hello",
            "thnaks" to "thanks",
            "tiem" to "time",
            "lvoe" to "love",
            "jsut" to "just",
            "wrok" to "work",
            "hlep" to "help",
            "tpye" to "type",
            "godo" to "good",
            "sory" to "sorry",
            "abotu" to "about",
            "fro" to "for",
            "haev" to "have",
            "konw" to "know",
            "mkae" to "make",
            "mroe" to "more",
            "peopel" to "people",
            "thsi" to "this",
            "tihs" to "this",
            "veyr" to "very",
            "yuor" to "your",
            "awsome" to "awesome",
            "perfct" to "perfect",
            "mesage" to "message",
            "settigns" to "settings",
            "sugestion" to "suggestion",
            "sugestions" to "suggestions",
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
            "everything", "anything", "someone", "anyone", "already", "actually", "probably", "really",
            "beautiful", "wonderful", "excellent", "special", "important", "helpful", "simple", "quick", "easy",
            "hard", "busy", "free", "early", "late", "family", "office", "music", "movie", "photo", "video",
            "phone", "coffee", "water", "food", "party", "weekend", "monday", "tuesday", "wednesday", "thursday",
            "friday", "saturday", "sunday", "color", "colors", "palette", "accent", "shadow", "radius", "dark",
            "light", "save", "delete", "edit", "copy", "paste", "undo", "redo", "search", "share", "send",
            "i'm", "i've", "i'll", "don't", "can't", "won't", "didn't", "isn't", "doesn't", "that's", "it's",
            "what's", "let's", "you're", "we're", "they're",
            // Hinglish vocabulary
            "kya", "kaise", "mujhe", "nahi", "aap", "bahut", "bohot", "yaar", "bhai", "main", "mera", "meri",
            "mere", "thik", "theek", "kal", "abhi", "chalo", "milte", "sab", "accha", "tu", "tum", "hum", "woh",
            "haan", "bas", "phir", "kuch", "sahi", "hal", "kar", "baat", "hain", "bhi", "pata", "hai", "karna",
            "kahan", "kab", "badiya", "shukriya", "naam", "kaam", "hoon", "tha", "subah", "shaam", "raat",
            "thoda", "aur", "bola", "lag", "dost", "ghar", "aaj", "chai", "khush", "mast", "jaldi",
        ).distinct()
    }
}
