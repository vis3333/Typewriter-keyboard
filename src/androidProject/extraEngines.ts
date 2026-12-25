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
];
