import { AndroidProjectFile } from './buildAndConfig';
import { BUILTIN_SKINS, KeyboardThemeSpec } from '../data/keyboardData';

function toArgbHex(color: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(color)) {
    return `0xFF${color.slice(1).toUpperCase()}`;
  }
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
  if (m) {
    const r = Math.min(255, Math.max(0, Number(m[1]))).toString(16).padStart(2, '0').toUpperCase();
    const g = Math.min(255, Math.max(0, Number(m[2]))).toString(16).padStart(2, '0').toUpperCase();
    const b = Math.min(255, Math.max(0, Number(m[3]))).toString(16).padStart(2, '0').toUpperCase();
    const aVal = m[4] !== undefined ? Math.round(Number(m[4]) * 255) : 255;
    const a = Math.min(255, Math.max(0, aVal)).toString(16).padStart(2, '0').toUpperCase();
    return `0x${a}${r}${g}${b}`;
  }
  return '0xFF171717';
}

function skinToKotlinEntry(s: KeyboardThemeSpec): string {
  const fontExpr = s.keyFontFamily.includes('Fraunces')
    ? 'FontFamily.Serif'
    : s.keyFontFamily.includes('JetBrains')
      ? 'FontFamily.Monospace'
      : 'FontFamily.SansSerif';
  const styleExpr = s.legendItalic ? 'FontStyle.Italic' : 'FontStyle.Normal';
  const safeName = s.name.replace(/"/g, '\\"');
  const safeEra = s.era.replace(/"/g, '\\"');
  const safeCat = s.category.replace(/"/g, '\\"');
  return `        KeyboardThemeSpec(
            id = "${s.id}",
            name = "${safeName}",
            eraLabel = "${safeEra}",
            category = "${safeCat}",
            deckBg = Color(${toArgbHex(s.deckBg)}),
            deckBorder = Color(${toArgbHex(s.deckBorder)}),
            toolbarBg = Color(${toArgbHex(s.toolbarBg)}),
            toolbarText = Color(${toArgbHex(s.toolbarText)}),
            toolbarMuted = Color(${toArgbHex(s.toolbarMuted)}),
            keyFace = Color(${toArgbHex(s.keyFace)}),
            keyBevel = Color(${toArgbHex(s.keyBevel)}),
            keyText = Color(${toArgbHex(s.keyText)}),
            keyBorder = Color(${toArgbHex(s.keyBorder)}),
            modifierFace = Color(${toArgbHex(s.modifierFace)}),
            modifierBevel = Color(${toArgbHex(s.modifierBevel)}),
            modifierText = Color(${toArgbHex(s.modifierText)}),
            accentFace = Color(${toArgbHex(s.accentFace)}),
            accentBevel = Color(${toArgbHex(s.accentBevel)}),
            accentText = Color(${toArgbHex(s.accentText)}),
            popupBg = Color(${toArgbHex(s.popupBg)}),
            popupText = Color(${toArgbHex(s.popupText)}),
            popupBorder = Color(${toArgbHex(s.popupBorder)}),
            fontFamily = ${fontExpr},
            legendFontStyle = ${styleExpr},
            cornerRadiusDp = ${s.radiusPx ?? 10},
        )`;
}

export function buildGeneratedSkinsKotlin(): string {
  const entries = BUILTIN_SKINS.map(skinToKotlinEntry).join(',\n');
  return `package com.typecraft.ime.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import com.typecraft.ime.data.ThemeId

data class KeyboardThemeSpec(
    val id: String,
    val name: String,
    val eraLabel: String,
    val category: String,
    val deckBg: Color,
    val deckBorder: Color,
    val toolbarBg: Color,
    val toolbarText: Color,
    val toolbarMuted: Color,
    val keyFace: Color,
    val keyBevel: Color,
    val keyText: Color,
    val keyBorder: Color,
    val keyDishHighlight: Color = Color(0x28FFFFFF),
    val modifierFace: Color,
    val modifierBevel: Color,
    val modifierText: Color,
    val accentFace: Color,
    val accentBevel: Color,
    val accentText: Color,
    val popupBg: Color,
    val popupText: Color,
    val popupBorder: Color,
    val fontFamily: FontFamily = FontFamily.SansSerif,
    val legendFontStyle: FontStyle = FontStyle.Normal,
    val cornerRadiusDp: Int = 10,
    val glowBorder: Color? = null,
)

/**
 * Contains all ${BUILTIN_SKINS.length} curated skins inspired by iOS Liquid Glass,
 * Android Material You, Samsung Good Lock Keys Cafe, Vintage Mechanical, and Studio decks.
 */
object KeyboardThemes {

    val all: List<KeyboardThemeSpec> = listOf(
${entries}
    )

    private val byId: Map<String, KeyboardThemeSpec> = all.associateBy { it.id }

    fun forSkinId(id: String): KeyboardThemeSpec = byId[id] ?: all.first()

    fun forId(id: ThemeId): KeyboardThemeSpec = when (id) {
        ThemeId.OLIVETTI -> forSkinId("olivetti")
        ThemeId.MACINTOSH -> forSkinId("macintosh")
        ThemeId.CYBERPUNK -> forSkinId("cyberpunk")
        ThemeId.STEALTH -> forSkinId("stealth")
    }
}
`;
}

export const EXTRA_ANDROID_ENGINE_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/typecraft/ime/nlp/SuggestionEngine.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'Offline word suggestions, edit-distance auto-correction, bilingual dual dictionary, and personal dictionary engine.',
    content: `package com.typecraft.ime.nlp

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
        val active = Regex("([A-Za-z']+)\$").find(beforeCursor)?.value.orEmpty()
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
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/nlp/VoiceDictationManager.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'QuillFlow-style Android SpeechRecognizer manager with Smart Cleanup filler removal and tone formatting.',
    content: `package com.typecraft.ime.nlp

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer

enum class DictationTone {
    NATURAL,
    CASUAL,
    PROFESSIONAL,
    CONCISE,
}

class VoiceDictationManager(
    private val context: Context,
    private val onCleanedText: (String) -> Unit,
    private val onStateChange: (Boolean) -> Unit,
) {
    private var recognizer: SpeechRecognizer? = null

    fun startListening(tone: DictationTone = DictationTone.NATURAL, languageTag: String = "en-US") {
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            onStateChange(false)
            return
        }
        stop()
        val speech = SpeechRecognizer.createSpeechRecognizer(context)
        recognizer = speech
        speech.setRecognitionListener(object : RecognitionListener {
            override fun onReadyForSpeech(params: Bundle?) = onStateChange(true)
            override fun onBeginningOfSpeech() = Unit
            override fun onRmsChanged(rmsdB: Float) = Unit
            override fun onBufferReceived(buffer: ByteArray?) = Unit
            override fun onEndOfSpeech() = onStateChange(false)
            override fun onError(error: Int) = onStateChange(false)
            override fun onPartialResults(partialResults: Bundle?) = Unit
            override fun onEvent(eventType: Int, params: Bundle?) = Unit

            override fun onResults(results: Bundle?) {
                onStateChange(false)
                val raw = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    ?.firstOrNull()
                    .orEmpty()
                val cleaned = cleanTranscript(raw, tone)
                if (cleaned.isNotEmpty()) {
                    onCleanedText(cleaned)
                }
            }
        })

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, languageTag)
        }
        speech.startListening(intent)
    }

    fun stop() {
        recognizer?.stopListening()
        recognizer?.destroy()
        recognizer = null
        onStateChange(false)
    }

    companion object {
        fun cleanTranscript(raw: String, tone: DictationTone): String {
            var s = raw.trim()
            if (s.isEmpty()) return ""
            s = s.replace(Regex("\\\\b(um+|uh+|er+|ah+|you know|kind of like)\\\\b[,\\\\s]*", RegexOption.IGNORE_CASE), " ")
            s = s.replace(Regex("\\\\s+"), " ").trim()
            s = s.replace(Regex("\\\\bi\\\\b"), "I")
            s = s.replace(Regex("\\\\s+([.,!?;:])"), "$1")
            if (s.isNotEmpty()) {
                s = s.replaceFirstChar { it.uppercase() }
            }
            when (tone) {
                DictationTone.CASUAL -> s = s.removeSuffix(".")
                DictationTone.PROFESSIONAL -> if (!Regex("[.!?]\$").containsMatchIn(s)) s += "."
                DictationTone.CONCISE -> {
                    s = s.replace(Regex("\\\\b(very|really|basically|actually)\\\\s+", RegexOption.IGNORE_CASE), "")
                    if (!Regex("[.!?]\$").containsMatchIn(s)) s += "."
                }
                DictationTone.NATURAL -> if (!Regex("[.!?]\$").containsMatchIn(s)) s += "."
            }
            return s.trim()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/nlp/WritingAssistEngine.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'Offline Writing Assist transforms (Proofread, Formal, Casual, Concise, Expand, Bullets, Case converters), Spell Check scanner, and Kaomoji presets.',
    content: `package com.typecraft.ime.nlp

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
        "¯\\\\_(ツ)_/¯",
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
            "title_case" -> text.split(Regex("\\\\s+")).joinToString(" ") { w ->
                w.lowercase().replaceFirstChar { it.uppercase() }
            }
            "bullet" -> text.split(Regex("\\\\n+|(?<=[.!?])\\\\s+"))
                .map { it.trim().removePrefix("•").removePrefix("-").trim() }
                .filter { it.isNotEmpty() }
                .joinToString("\\n") { "• \$it" }
            "proofread" -> proofread(text)
            "formal" -> proofread(text)
                .replace(Regex("\\\\bhey\\\\b", RegexOption.IGNORE_CASE), "Hello")
                .replace(Regex("\\\\bhi\\\\b", RegexOption.IGNORE_CASE), "Hello")
                .replace(Regex("\\\\bthanks\\\\b", RegexOption.IGNORE_CASE), "Thank you")
                .replace(Regex("\\\\bdon't\\\\b", RegexOption.IGNORE_CASE), "do not")
                .replace(Regex("\\\\bcan't\\\\b", RegexOption.IGNORE_CASE), "cannot")
                .replace(Regex("\\\\bwon't\\\\b", RegexOption.IGNORE_CASE), "will not")
                .replace("I'm", "I am")
                .replace(Regex("!+"), ".")
            "casual" -> text
                .replace("Hello", "Hey")
                .replace(Regex("\\\\bThank you\\\\b", RegexOption.IGNORE_CASE), "Thanks")
                .replace(Regex("\\\\bdo not\\\\b", RegexOption.IGNORE_CASE), "don't")
                .replace(Regex("\\\\bcannot\\\\b", RegexOption.IGNORE_CASE), "can't")
                .replace("I am", "I'm")
                .removeSuffix(".")
            "concise" -> {
                val cleaned = text
                    .replace(Regex("\\\\b(very|really|actually|basically|definitely)\\\\s+", RegexOption.IGNORE_CASE), "")
                    .replace(Regex("\\\\s+"), " ")
                    .trim()
                    .replaceFirstChar { it.uppercase() }
                if (Regex("[.!?]\$").containsMatchIn(cleaned)) cleaned else "\$cleaned."
            }
            "expand" -> "\${proofread(text)} Please let me know if you have any questions or need further details."
            else -> text
        }
    }

    private fun proofread(input: String): String {
        var out = input.replace(Regex("[ \\\\t]+"), " ").replace(Regex("\\\\s+([.,!?;:])"), "$1")
        out = Regex("\\\\b([A-Za-z']+)\\\\b").replace(out) { m ->
            val w = m.value
            typoFixes[w.lowercase()] ?: w
        }
        out = out.replace(Regex("\\\\bi\\\\b"), "I")
        out = out.replaceFirstChar { it.uppercase() }
        return if (Regex("[.!?]\$").containsMatchIn(out)) out else "\$out."
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/nlp/PredictionEngine.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'Zero-latency offline PredictionEngine combining a prefix Trie, common English bigrams, and local word-frequency boost for the 3-slot top toolbar.',
    content: `package com.typecraft.ime.nlp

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

    private val trailingWordRegex = Regex("([A-Za-z']+)\$")
    private val previousWordRegex = Regex("([A-Za-z']+)\\\\s+\$")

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
            val emoji = if (enableEmojiSuggestions) emojiKeywords[lower] else null
            val matches = collectPrefixMatches(lower, limit = 16)
                .sortedByDescending { scoreWord(it.word, it.baseFrequency) }
                .map { matchCase(activePrefix, it.word) }

            val ranked = LinkedHashSet<String>()
            if (shortcut != null) {
                ranked.add(shortcut)
            }
            if (typoFix != null && !typoFix.equals(lower, ignoreCase = true)) {
                ranked.add(matchCase(activePrefix, typoFix))
            }
            ranked.addAll(matches)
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
            window.endsWith("\\n") ||
            Regex("[.!?]\\\\s+\$").containsMatchIn(window)

        val ranked = LinkedHashSet<String>()
        ranked.addAll(
            bigramCandidates.sortedByDescending { userFrequency[it.lowercase()] ?: 0 },
        )
        if (enableEmojiSuggestions && prevWord != null) {
            val prevEmoji = emojiKeywords[prevWord]
            if (prevEmoji != null && ranked.size < maxResults) {
                ranked.add(prevEmoji)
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
        private val mathExprRegex = Regex("([0-9][0-9.+\\\\-*/%() ×÷]*[+\\\\-*/%×÷][0-9.+\\\\-*/%() ×÷]*)=\$")
        private val defaultStarters = listOf("the", "I", "you")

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
            "happy" to "😊",
            "smile" to "😄",
            "laugh" to "😂",
            "lol" to "😂",
            "love" to "❤️",
            "heart" to "❤️",
            "fire" to "🔥",
            "lit" to "🔥",
            "ok" to "👌",
            "good" to "👍",
            "yes" to "👍",
            "thanks" to "🙏",
            "thank" to "🙏",
            "please" to "🙏",
            "rocket" to "🚀",
            "cool" to "😎",
            "clap" to "👏",
            "star" to "⭐",
            "music" to "🎵",
            "coffee" to "☕",
            "sun" to "☀️",
            "moon" to "🌙",
            "check" to "✅",
            "done" to "✅",
            "idea" to "💡",
            "party" to "🎉",
            "sad" to "😢",
            "wow" to "😮",
            "think" to "🤔",
            "wave" to "👋",
            "hi" to "👋",
            "hey" to "👋",
        )

        private val emojiSet = emojiKeywords.values.toSet()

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
`,
  },
];

