package com.typecraft.ime.theme

import android.content.Context
import android.os.Build
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import androidx.core.content.ContextCompat

/**
 * Dynamically adapts a KeyboardThemeSpec's color scheme to match the active
 * host application (packageName) and current screen mode (dark vs. light),
 * falling back to Material You wallpaper accent colors on Android 12+.
 */
object DynamicThemeResolver {

    private data class AppPalette(
        val keywords: List<String>,
        val label: String,
        val lightAccent: Color,
        val darkAccent: Color,
        val lightTint: Color,
        val darkTint: Color,
    )

    private val appPalettes = listOf(
        AppPalette(listOf("whatsapp"), "WhatsApp", Color(0xFF16A34A), Color(0xFF25D366), Color(0xFFECFDF3), Color(0xFF0C1F15)),
        AppPalette(listOf("telegram"), "Telegram", Color(0xFF0284C7), Color(0xFF38BDF8), Color(0xFFEFF8FF), Color(0xFF0D1B2A)),
        AppPalette(listOf("instagram"), "Instagram", Color(0xFFDB2777), Color(0xFFF472B6), Color(0xFFFDF2F8), Color(0xFF23101D)),
        AppPalette(listOf("youtube"), "YouTube", Color(0xFFDC2626), Color(0xFFEF4444), Color(0xFFFEF2F2), Color(0xFF1F1111)),
        AppPalette(listOf("spotify"), "Spotify", Color(0xFF15803D), Color(0xFF1DB954), Color(0xFFF0FDF4), Color(0xFF101F16)),
        AppPalette(listOf("slack"), "Slack", Color(0xFF6D28D9), Color(0xFFA78BFA), Color(0xFFF5F3FF), Color(0xFF1A1328)),
        AppPalette(listOf("discord"), "Discord", Color(0xFF4F46E5), Color(0xFF818CF8), Color(0xFFEEF2FF), Color(0xFF16192C)),
        AppPalette(listOf("gmail", "com.google.android.gm", "outlook", "mail"), "Mail", Color(0xFFC5221F), Color(0xFFF28B82), Color(0xFFFEF2F2), Color(0xFF221414)),
        AppPalette(listOf("messaging", "mms", "sms", "messages"), "Messages", Color(0xFF1A73E8), Color(0xFF60A5FA), Color(0xFFEFF6FF), Color(0xFF101B2D)),
        AppPalette(listOf("twitter", "com.x."), "X", Color(0xFF0284C7), Color(0xFF38BDF8), Color(0xFFF0F9FF), Color(0xFF0E1621)),
        AppPalette(listOf("reddit"), "Reddit", Color(0xFFEA580C), Color(0xFFFF6B35), Color(0xFFFFF7ED), Color(0xFF23150E)),
        AppPalette(listOf("github"), "GitHub", Color(0xFF0969DA), Color(0xFF58A6FF), Color(0xFFF0F6FC), Color(0xFF0D1117)),
        AppPalette(listOf("linkedin"), "LinkedIn", Color(0xFF0A66C2), Color(0xFF60A5FA), Color(0xFFEFF6FF), Color(0xFF0F1B2B)),
        AppPalette(listOf("chrome", "firefox", "sbrowser", "browser", "brave"), "Browser", Color(0xFF2563EB), Color(0xFF60A5FA), Color(0xFFEFF6FF), Color(0xFF111827)),
        AppPalette(listOf("keep", "notion", "notes", "docs", "word"), "Notes", Color(0xFFD97706), Color(0xFFFBBF24), Color(0xFFFFFBEB), Color(0xFF1F1A10)),
        AppPalette(listOf("snapchat"), "Snapchat", Color(0xFFCA8A04), Color(0xFFFACC15), Color(0xFFFEFCE8), Color(0xFF1F1C0E)),
    )

    fun appLabelForPackage(packageName: String?): String {
        val pkg = packageName?.lowercase().orEmpty()
        if (pkg.isEmpty()) return "Screen"
        return appPalettes.firstOrNull { p -> p.keywords.any { pkg.contains(it) } }?.label
            ?: "System"
    }

    fun resolve(
        baseTheme: KeyboardThemeSpec,
        packageName: String?,
        isDarkScreen: Boolean,
        context: Context? = null,
    ): KeyboardThemeSpec {
        val pkg = packageName?.lowercase().orEmpty()
        val matched = if (pkg.isNotEmpty()) {
            appPalettes.firstOrNull { p -> p.keywords.any { pkg.contains(it) } }
        } else {
            null
        }

        val wallpaperAccent = if (matched == null && context != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            runCatching {
                val resId = if (isDarkScreen) {
                    android.R.color.system_accent1_300
                } else {
                    android.R.color.system_accent1_600
                }
                Color(ContextCompat.getColor(context, resId))
            }.getOrNull()
        } else {
            null
        }

        val accent = when {
            matched != null -> if (isDarkScreen) matched.darkAccent else matched.lightAccent
            wallpaperAccent != null -> wallpaperAccent
            else -> baseTheme.accentFace
        }

        val tintBase = when {
            matched != null -> if (isDarkScreen) matched.darkTint else matched.lightTint
            isDarkScreen -> Color(0xFF111318)
            else -> Color(0xFFF3F4F6)
        }

        val deckBg = if (isDarkScreen) {
            lerp(tintBase, accent, 0.08f)
        } else {
            lerp(tintBase, accent, 0.07f)
        }
        val toolbarBg = if (isDarkScreen) {
            lerp(deckBg, Color.Black, 0.18f)
        } else {
            lerp(deckBg, accent, 0.06f)
        }
        val deckBorder = if (isDarkScreen) {
            lerp(deckBg, Color.White, 0.12f)
        } else {
            lerp(deckBg, Color.Black, 0.12f)
        }

        val keyFace = if (isDarkScreen) {
            lerp(deckBg, Color.White, 0.12f)
        } else {
            lerp(Color.White, accent, 0.025f)
        }
        val keyBevel = if (isDarkScreen) {
            lerp(deckBg, Color.Black, 0.35f)
        } else {
            lerp(deckBg, accent, 0.16f)
        }
        val keyText = if (isDarkScreen) Color(0xFFF8FAFC) else Color(0xFF14181F)
        val keyBorder = if (isDarkScreen) Color(0x28FFFFFF) else Color(0x1C14181F)

        val modifierFace = if (isDarkScreen) {
            lerp(deckBg, accent, 0.18f)
        } else {
            lerp(deckBg, accent, 0.14f)
        }
        val modifierBevel = if (isDarkScreen) {
            lerp(modifierFace, Color.Black, 0.36f)
        } else {
            lerp(modifierFace, Color.Black, 0.18f)
        }
        val modifierText = if (isDarkScreen) Color(0xFFE2E8F0) else Color(0xFF1E293B)

        val accentBevel = lerp(accent, Color.Black, if (isDarkScreen) 0.32f else 0.25f)
        val accentText = if (accent.luminance() > 0.45f) Color(0xFF111827) else Color(0xFFFFFFFF)

        val toolbarText = if (isDarkScreen) Color(0xFFF1F5F9) else Color(0xFF111827)
        val toolbarMuted = if (isDarkScreen) Color(0xFF94A3B8) else Color(0xFF64748B)

        val appLabel = matched?.label ?: if (wallpaperAccent != null) "Wallpaper" else if (isDarkScreen) "Dark Screen" else "Light Screen"

        return baseTheme.copy(
            id = "dynamic_${appLabel.lowercase().replace(" ", "_")}",
            name = "Dynamic · $appLabel",
            eraLabel = if (isDarkScreen) "Dark adaptive" else "Light adaptive",
            deckBg = deckBg,
            deckBorder = deckBorder,
            toolbarBg = toolbarBg,
            toolbarText = toolbarText,
            toolbarMuted = toolbarMuted,
            keyFace = keyFace,
            keyBevel = keyBevel,
            keyText = keyText,
            keyBorder = keyBorder,
            keyDishHighlight = if (isDarkScreen) Color(0x18FFFFFF) else Color(0x45FFFFFF),
            modifierFace = modifierFace,
            modifierBevel = modifierBevel,
            modifierText = modifierText,
            accentFace = accent,
            accentBevel = accentBevel,
            accentText = accentText,
            popupBg = keyFace,
            popupText = keyText,
            popupBorder = accent.copy(alpha = 0.45f),
            glowBorder = if (isDarkScreen) accent.copy(alpha = 0.25f) else null,
        )
    }
}
