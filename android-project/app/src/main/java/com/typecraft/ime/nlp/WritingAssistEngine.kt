package com.typecraft.ime.nlp

object WritingAssistEngine {

    private val typoFixes = mapOf(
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
        "dont" to "don't",
        "cant" to "can't",
        "wont" to "won't",
        "im" to "I'm",
        "youre" to "you're",
        "thx" to "thanks",
    )

    val kaomojiList: List<String> = listOf(
        "¯\\_(ツ)_/¯",
        "(づ｡◕‿‿◕｡)づ",
        "(╯°□°）╯︵ ┻━┻",
        "(◕‿◕)",
        "ʕ•ᴥ•ʔ",
        "(¬‿¬)",
        "(ಥ﹏ಥ)",
        "٩(◕‿◕｡)۶",
        "(ง •̀_•́)ง",
        "♥‿♥",
    )

    fun apply(input: String, action: String): String {
        val text = input.trim()
        if (text.isEmpty()) return input

        return when (action) {
            "upper" -> text.uppercase()
            "lower" -> text.lowercase()
            "title_case" -> text.split(Regex("\\s+")).joinToString(" ") { w ->
                w.lowercase().replaceFirstChar { it.uppercase() }
            }
            "bullet" -> text.split(Regex("\\n+|(?<=[.!?])\\s+"))
                .map { it.trim().removePrefix("•").removePrefix("-").trim() }
                .filter { it.isNotEmpty() }
                .joinToString("\n") { "• $it" }
            "proofread" -> proofread(text)
            "formal" -> proofread(text)
                .replace(Regex("\\bhey\\b", RegexOption.IGNORE_CASE), "Hello")
                .replace(Regex("\\bhi\\b", RegexOption.IGNORE_CASE), "Hello")
                .replace(Regex("\\bthanks\\b", RegexOption.IGNORE_CASE), "Thank you")
                .replace(Regex("\\bdon't\\b", RegexOption.IGNORE_CASE), "do not")
                .replace(Regex("\\bcan't\\b", RegexOption.IGNORE_CASE), "cannot")
                .replace(Regex("\\bwon't\\b", RegexOption.IGNORE_CASE), "will not")
                .replace("I'm", "I am")
                .replace(Regex("!+"), ".")
            "casual" -> text
                .replace("Hello", "Hey")
                .replace(Regex("\\bThank you\\b", RegexOption.IGNORE_CASE), "Thanks")
                .replace(Regex("\\bdo not\\b", RegexOption.IGNORE_CASE), "don't")
                .replace(Regex("\\bcannot\\b", RegexOption.IGNORE_CASE), "can't")
                .replace("I am", "I'm")
                .removeSuffix(".")
            "concise" -> {
                val cleaned = text
                    .replace(Regex("\\b(very|really|actually|basically|definitely)\\s+", RegexOption.IGNORE_CASE), "")
                    .replace(Regex("\\s+"), " ")
                    .trim()
                    .replaceFirstChar { it.uppercase() }
                if (Regex("[.!?]$").containsMatchIn(cleaned)) cleaned else "$cleaned."
            }
            "expand" -> "${proofread(text)} Please let me know if you have any questions or need further details."
            else -> text
        }
    }

    private fun proofread(input: String): String {
        var out = input.replace(Regex("[ \\t]+"), " ").replace(Regex("\\s+([.,!?;:])"), "$1")
        out = Regex("\\b([A-Za-z']+)\\b").replace(out) { m ->
            val w = m.value
            typoFixes[w.lowercase()] ?: w
        }
        out = out.replace(Regex("\\bi\\b"), "I")
        out = out.replaceFirstChar { it.uppercase() }
        return if (Regex("[.!?]$").containsMatchIn(out)) out else "$out."
    }
}
