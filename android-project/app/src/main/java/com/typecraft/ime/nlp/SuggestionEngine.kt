package com.typecraft.ime.nlp

import kotlin.math.abs

data class WordSuggestion(
    val word: String,
    val isCorrection: Boolean = false,
)

class SuggestionEngine {

    private val englishCore = listOf(
        "the", "be", "to", "of", "and", "in", "that", "have", "it", "for", "not", "on", "with", "you", "do", "at",
        "this", "but", "from", "they", "we", "say", "or", "will", "my", "one", "all", "would", "there", "their",
        "what", "so", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like",
        "time", "no", "just", "know", "take", "people", "into", "year", "your", "good", "some", "could", "them",
        "see", "other", "than", "then", "now", "look", "only", "come", "over", "think", "also", "back", "after",
        "use", "how", "our", "work", "first", "well", "way", "new", "want", "because", "any", "these", "give",
        "day", "most", "are", "was", "were", "been", "has", "had", "did", "does", "done", "very", "much", "more",
        "should", "might", "here", "where", "while", "before", "between", "through", "without", "again", "never",
        "always", "still", "every", "great", "little", "right", "left", "fast", "slow", "best", "better", "next",
        "keyboard", "mechanical", "typewriter", "switch", "sound", "haptic", "theme", "studio", "android",
        "compose", "kotlin", "gradle", "custom", "liquid", "glass", "neon", "pastel", "whisper", "voice",
        "dictation", "swipe", "glide", "layout", "number", "numbers", "symbol", "cursor", "hello", "world",
        "thanks", "please", "sorry", "morning", "night", "today", "tomorrow", "message", "email", "notes",
        "awesome", "amazing", "perfect", "clean", "modern", "ready", "working", "tested", "fixed", "receive",
        "separate", "definitely", "friend", "until", "believe", "calendar", "language", "library", "remember",
    )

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

    fun suggest(
        beforeCursor: String,
        personalWords: Set<String> = emptySet(),
        secondaryWords: List<String> = emptyList(),
    ): List<WordSuggestion> {
        val active = Regex("([A-Za-z']+)$").find(beforeCursor)?.value.orEmpty()
        val lower = active.lowercase()
        if (lower.isEmpty()) {
            return listOf(WordSuggestion("the"), WordSuggestion("to"), WordSuggestion("and"))
        }

        val pool = (personalWords.toList() + englishCore + secondaryWords).distinct()
        val out = mutableListOf<WordSuggestion>()
        val seen = mutableSetOf<String>()

        if (!personalWords.any { it.equals(active, ignoreCase = true) }) {
            val fix = commonTypos[lower]
            if (fix != null && !fix.equals(lower, ignoreCase = true)) {
                out += WordSuggestion(matchCase(active, fix), isCorrection = true)
                seen += fix.lowercase()
            }
        }

        for (w in pool) {
            if (out.size >= 3) break
            val wl = w.lowercase()
            if (wl in seen) continue
            if (wl.startsWith(lower)) {
                out += WordSuggestion(matchCase(active, w))
                seen += wl
            }
        }

        if (out.size < 3 && lower.length >= 3) {
            for (w in pool) {
                if (out.size >= 3) break
                val wl = w.lowercase()
                if (wl in seen || abs(wl.length - lower.length) > 1) continue
                if (editDistance(lower, wl) == 1) {
                    out += WordSuggestion(matchCase(active, w), isCorrection = true)
                    seen += wl
                }
            }
        }

        return out.take(3)
    }

    private fun matchCase(src: String, dst: String): String = when {
        src.length > 1 && src == src.uppercase() -> dst.uppercase()
        src.firstOrNull()?.isUpperCase() == true -> dst.replaceFirstChar { it.uppercase() }
        else -> dst
    }

    private fun editDistance(a: String, b: String): Int {
        val dp = Array(a.length + 1) { IntArray(b.length + 1) }
        for (i in 0..a.length) dp[i][0] = i
        for (j in 0..b.length) dp[0][j] = j
        for (i in 1..a.length) {
            for (j in 1..b.length) {
                val cost = if (a[i - 1] == b[j - 1]) 0 else 1
                dp[i][j] = minOf(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
            }
        }
        return dp[a.length][b.length]
    }
}
