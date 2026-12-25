package com.typecraft.ime.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import com.typecraft.ime.data.ThemeId

data class KeyboardThemeSpec(
    val id: ThemeId,
    val name: String,
    val eraLabel: String,
    val deckBg: Color,
    val deckBorder: Color,
    val toolbarBg: Color,
    val toolbarText: Color,
    val toolbarMuted: Color,
    val keyFace: Color,
    val keyBevel: Color,
    val keyText: Color,
    val keyBorder: Color,
    val keyDishHighlight: Color,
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
    val glowBorder: Color? = null,
)

object KeyboardThemes {

    val OlivettiCream = KeyboardThemeSpec(
        id = ThemeId.OLIVETTI,
        name = "1950s Olivetti Cream",
        eraLabel = "Ivrea, 1954",
        deckBg = Color(0xFFDFD9CC),
        deckBorder = Color(0xFFC7BFAF),
        toolbarBg = Color(0xFFD4CEC0),
        toolbarText = Color(0xFF23201B),
        toolbarMuted = Color(0xFF635C51),
        keyFace = Color(0xFFF6F2E8),
        keyBevel = Color(0xFFBCB3A1),
        keyText = Color(0xFF221F1A),
        keyBorder = Color(0x24221F1A),
        keyDishHighlight = Color(0xD8FFFFFF),
        modifierFace = Color(0xFFCFC8B8),
        modifierBevel = Color(0xFF9A9180),
        modifierText = Color(0xFF2A2620),
        accentFace = Color(0xFFC2312B),
        accentBevel = Color(0xFF811D18),
        accentText = Color(0xFFFAF7F0),
        popupBg = Color(0xFFF9F6EE),
        popupText = Color(0xFF1F1C17),
        popupBorder = Color(0xFFB3AA98),
        fontFamily = FontFamily.Serif,
    )

    val RetroMacintosh = KeyboardThemeSpec(
        id = ThemeId.MACINTOSH,
        name = "Retro Macintosh",
        eraLabel = "Cupertino, 1984",
        deckBg = Color(0xFFC8C5BA),
        deckBorder = Color(0xFFABA79B),
        toolbarBg = Color(0xFFBDBAAF),
        toolbarText = Color(0xFF1F1E1C),
        toolbarMuted = Color(0xFF58554E),
        keyFace = Color(0xFFEAE6DA),
        keyBevel = Color(0xFF9F9A8B),
        keyText = Color(0xFF1E1E1D),
        keyBorder = Color(0x2E1E1E1D),
        keyDishHighlight = Color(0xBFFFFFFF),
        modifierFace = Color(0xFFD5D0C3),
        modifierBevel = Color(0xFF8F8A7B),
        modifierText = Color(0xFF262522),
        accentFace = Color(0xFF3E4756),
        accentBevel = Color(0xFF232934),
        accentText = Color(0xFFF5F3EE),
        popupBg = Color(0xFFF1EDE2),
        popupText = Color(0xFF1C1B19),
        popupBorder = Color(0xFF979284),
        fontFamily = FontFamily.SansSerif,
        legendFontStyle = FontStyle.Italic,
    )

    val CyberpunkTranslucent = KeyboardThemeSpec(
        id = ThemeId.CYBERPUNK,
        name = "Cyberpunk Translucent",
        eraLabel = "Neo-Tokyo Deck",
        deckBg = Color(0xFF11141E),
        deckBorder = Color(0xFF1E2A42),
        toolbarBg = Color(0xFF0D1018),
        toolbarText = Color(0xFFE2F6FF),
        toolbarMuted = Color(0xFF7894B2),
        keyFace = Color(0xE01A2132),
        keyBevel = Color(0xFF0A0F1A),
        keyText = Color(0xFFA5F3FC),
        keyBorder = Color(0x6B22D3EE),
        keyDishHighlight = Color(0x3867E8F9),
        modifierFace = Color(0xE621162E),
        modifierBevel = Color(0xFF120A1E),
        modifierText = Color(0xFFF0ABFC),
        accentFace = Color(0xFF0E7490),
        accentBevel = Color(0xFF083344),
        accentText = Color(0xFFECFEFF),
        popupBg = Color(0xFF131B2E),
        popupText = Color(0xFF67E8F9),
        popupBorder = Color(0xFF22D3EE),
        fontFamily = FontFamily.Monospace,
        glowBorder = Color(0x6622D3EE),
    )

    val MatteStealth = KeyboardThemeSpec(
        id = ThemeId.STEALTH,
        name = "Matte Stealth",
        eraLabel = "Obsidian Series",
        deckBg = Color(0xFF151517),
        deckBorder = Color(0xFF28282C),
        toolbarBg = Color(0xFF101012),
        toolbarText = Color(0xFFF4F4F5),
        toolbarMuted = Color(0xFF8D8D96),
        keyFace = Color(0xFF26262A),
        keyBevel = Color(0xFF0C0C0E),
        keyText = Color(0xFFFAFAFA),
        keyBorder = Color(0x14FFFFFF),
        keyDishHighlight = Color(0x14FFFFFF),
        modifierFace = Color(0xFF1C1C20),
        modifierBevel = Color(0xFF09090B),
        modifierText = Color(0xFFD4D4D8),
        accentFace = Color(0xFFE65C1C),
        accentBevel = Color(0xFF9A370B),
        accentText = Color(0xFFFFFFFF),
        popupBg = Color(0xFF2F2F35),
        popupText = Color(0xFFFFFFFF),
        popupBorder = Color(0xFF52525B),
        fontFamily = FontFamily.SansSerif,
    )

    val all: List<KeyboardThemeSpec> = listOf(
        OlivettiCream,
        RetroMacintosh,
        CyberpunkTranslucent,
        MatteStealth,
    )

    fun forId(id: ThemeId): KeyboardThemeSpec = when (id) {
        ThemeId.OLIVETTI -> OlivettiCream
        ThemeId.MACINTOSH -> RetroMacintosh
        ThemeId.CYBERPUNK -> CyberpunkTranslucent
        ThemeId.STEALTH -> MatteStealth
    }
}
