package com.typecraft.ime.model

import android.view.inputmethod.EditorInfo

enum class KeyboardLayer {
    ALPHABET,
    SYMBOLS,
    EXTENDED,
    NUMPAD,
}

enum class ToolbarDrawer {
    NONE,
    THEMES,
    CLIPBOARD,
    EMOJI,
    ASSIST,
    EDIT,
    SETTINGS,
}

typealias KeyboardLayout = KeyboardLayer

enum class DisplayMode(val id: String, val label: String) {
    STANDARD("standard", "Standard"),
    ONE_HAND_LEFT("one_hand_left", "One-Hand L"),
    ONE_HAND_RIGHT("one_hand_right", "One-Hand R"),
    SPLIT("split", "Split"),
    FLOATING("floating", "Floating"),
}

enum class SpaceLongPressAction(val id: String, val label: String) {
    VOICE("voice", "Voice Typing"),
    WRITING_ASSIST("writing_assist", "Writing Assist"),
    CURSOR("cursor", "Cursor Trackpad"),
    LANGUAGE("language", "Switch Language"),
    EMOJI("emoji", "Emoji Panel"),
    SETTINGS("settings", "Open Settings"),
}

enum class SettingsLongPressKey(val id: String, val label: String) {
    COMMA("comma", "Hold Comma (,)"),
    PERIOD("period", "Hold Period (.)"),
    SYMBOLS("symbols", "Hold ?123"),
    SPACE("space", "Hold Spacebar"),
    NONE("none", "Toolbar Only"),
}

enum class ShiftMode {
    NORMAL,
    SINGLE,
    CAPS_LOCK,
}

object ShiftState {
    val OFF: ShiftMode = ShiftMode.NORMAL
    val ONCE: ShiftMode = ShiftMode.SINGLE
    val CAPS_LOCK: ShiftMode = ShiftMode.CAPS_LOCK
}

enum class EnterActionType {
    NEWLINE,
    SEND,
    SEARCH,
    DONE,
    NEXT;

    companion object {
        fun fromEditorInfo(info: EditorInfo?): EnterActionType {
            if (info == null) return NEWLINE
            val action = info.imeOptions and EditorInfo.IME_MASK_ACTION
            val noEnterAction = (info.imeOptions and EditorInfo.IME_FLAG_NO_ENTER_ACTION) != 0
            if (noEnterAction) return NEWLINE
            return when (action) {
                EditorInfo.IME_ACTION_SEND -> SEND
                EditorInfo.IME_ACTION_SEARCH -> SEARCH
                EditorInfo.IME_ACTION_DONE -> DONE
                EditorInfo.IME_ACTION_NEXT -> NEXT
                else -> NEWLINE
            }
        }
    }
}

data class ClipboardEntry(
    val id: Long,
    val text: String,
    val timestampMs: Long,
    val pinned: Boolean = false,
)

object KeyboardLayouts {
    val topRowDigits: List<String> = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0")

    val qwertyRows: List<List<String>> = listOf(
        listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p"),
        listOf("a", "s", "d", "f", "g", "h", "j", "k", "l"),
        listOf("z", "x", "c", "v", "b", "n", "m"),
    )

    val azertyRows: List<List<String>> = listOf(
        listOf("a", "z", "e", "r", "t", "y", "u", "i", "o", "p"),
        listOf("q", "s", "d", "f", "g", "h", "j", "k", "l", "m"),
        listOf("w", "x", "c", "v", "b", "n"),
    )

    val qwertzRows: List<List<String>> = listOf(
        listOf("q", "w", "e", "r", "t", "z", "u", "i", "o", "p"),
        listOf("a", "s", "d", "f", "g", "h", "j", "k", "l"),
        listOf("y", "x", "c", "v", "b", "n", "m"),
    )

    val dvorakRows: List<List<String>> = listOf(
        listOf("p", "y", "f", "g", "c", "r", "l"),
        listOf("a", "o", "e", "u", "i", "d", "h", "t", "n", "s"),
        listOf("q", "j", "k", "x", "b", "m", "w", "v", "z"),
    )

    val colemakRows: List<List<String>> = listOf(
        listOf("q", "w", "f", "p", "g", "j", "l", "u", "y"),
        listOf("a", "r", "s", "t", "d", "h", "n", "e", "i", "o"),
        listOf("z", "x", "c", "v", "b", "k", "m"),
    )

    val symbolRows: List<List<String>> = listOf(
        listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0"),
        listOf("@", "#", "$", "_", "&", "-", "+", "(", ")", "/"),
        listOf("*", "\"", "'", ":", ";", "!", "?"),
    )

    val extendedRows: List<List<String>> = listOf(
        listOf("~", "`", "|", "•", "√", "π", "÷", "×", "¶", "∆"),
        listOf("£", "¢", "€", "¥", "^", "°", "=", "{", "}", "\\"),
        listOf("%", "©", "®", "™", "✓", "[", "]"),
    )

    val numpadRows: List<List<String>> = listOf(
        listOf("1", "2", "3", "+"),
        listOf("4", "5", "6", "-"),
        listOf("7", "8", "9", "*"),
        listOf(".", "0", "/", "="),
    )

    fun letterRowsFor(variant: String): List<List<String>> = when (variant.lowercase()) {
        "azerty" -> azertyRows
        "qwertz" -> qwertzRows
        "dvorak" -> dvorakRows
        "colemak" -> colemakRows
        else -> qwertyRows
    }

    val accentAlternates: Map<String, List<String>> = mapOf(
        "a" to listOf("á", "à", "â", "ä", "ã", "å", "æ"),
        "c" to listOf("ç", "ć", "č"),
        "e" to listOf("é", "è", "ê", "ë", "ē"),
        "i" to listOf("í", "ì", "î", "ï", "ī"),
        "n" to listOf("ñ", "ń"),
        "o" to listOf("ó", "ò", "ô", "ö", "õ", "ø"),
        "s" to listOf("ß", "ś", "š"),
        "u" to listOf("ú", "ù", "û", "ü", "ū"),
        "y" to listOf("ý", "ÿ"),
        "z" to listOf("ž", "ź", "ż"),
        "." to listOf("…", "·", "•"),
        "-" to listOf("—", "–", "_"),
        "\"" to listOf("“", "”", "«", "»"),
        "'" to listOf("‘", "’", "`"),
        "$" to listOf("€", "£", "¥", "₹"),
        "!" to listOf("¡"),
        "?" to listOf("¿"),
    )
}
