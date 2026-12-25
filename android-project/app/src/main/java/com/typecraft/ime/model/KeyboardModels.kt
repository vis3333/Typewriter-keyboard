package com.typecraft.ime.model

import android.view.inputmethod.EditorInfo

enum class KeyboardLayout {
    QWERTY,
    SYMBOLS,
    EXTENDED,
}

enum class ShiftMode {
    NORMAL,
    SINGLE,
    CAPS_LOCK,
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
)

object KeyboardLayouts {
    val qwertyRows: List<List<String>> = listOf(
        listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p"),
        listOf("a", "s", "d", "f", "g", "h", "j", "k", "l"),
        listOf("z", "x", "c", "v", "b", "n", "m"),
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
