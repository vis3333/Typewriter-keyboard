package com.typecraft.ime.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.keyboardDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "typecraft_preferences"
)

enum class ThemeId(val displayName: String) {
    OLIVETTI("1950s Olivetti Cream"),
    MACINTOSH("Retro Macintosh"),
    CYBERPUNK("Cyberpunk Translucent"),
    STEALTH("Matte Stealth"),
}

enum class SoundProfile(val displayName: String) {
    REMINGTON("Vintage Remington Typewriter"),
    MX_BLUE("Cherry MX Blue"),
    CREAMY_THOCK("Creamy Thock (Linear)"),
    SILENT("Silent Mode"),
}

data class KeyboardSettings(
    val themeId: ThemeId = ThemeId.OLIVETTI,
    val skinId: String = "olivetti",
    val soundProfile: SoundProfile = SoundProfile.REMINGTON,
    val soundEnabled: Boolean = true,
    val volume: Float = 0.85f,
    val hapticEnabled: Boolean = true,
    val hapticStrength: Float = 0.75f,
    val keyHeightDp: Int = 52,
    val showKeyPopup: Boolean = true,
    val showAltHints: Boolean = true,
    val showNumberRow: Boolean = true,
    val showSuggestions: Boolean = true,
    val spellCheckEnabled: Boolean = true,
    val autoCorrect: Boolean = true,
    val autoCapitalize: Boolean = true,
    val doubleSpacePeriod: Boolean = true,
    val autoSpaceAfterPunctuation: Boolean = false,
    val emojiButtonEnabled: Boolean = true,
    val cursorScrubEnabled: Boolean = true,
    val swipeTypingEnabled: Boolean = true,
    val dynamicThemeEnabled: Boolean = true,
    val incognitoMode: Boolean = false,
    val longPressDelayMs: Int = 360,
    val settingsLongPressKey: String = "comma",
    val spaceLongPressAction: String = "voice",
    val displayMode: String = "standard",
    val layoutVariant: String = "qwerty",
    val toolbarCollapsed: Boolean = false,
    val voiceButtonEnabled: Boolean = true,
    val handsFreeVoiceEnabled: Boolean = true,
    val aiPredictionsEnabled: Boolean = true,
    val aiWritingAssistEnabled: Boolean = true,
    val emojiSuggestionsEnabled: Boolean = true,
    val smartWritingEnabled: Boolean = true,
    val inlineCalculatorEnabled: Boolean = true,
    val textShortcutsEnabled: Boolean = true,
    val reduceMotionEnabled: Boolean = false,
    val commaLongPressEnabled: Boolean = true,
    val recentEmojis: String = "😀,😂,❤️,🔥,👍,✨,🙏,🎉",
    val customThemesSerialized: String = "",
    val customMediaSerialized: String = "",
    val recentMediaIds: String = "",
)

class KeyboardPreferencesRepository(private val context: Context) {

    private object Keys {
        val THEME_ID = stringPreferencesKey("theme_id")
        val SKIN_ID = stringPreferencesKey("skin_id")
        val SOUND_PROFILE = stringPreferencesKey("sound_profile")
        val SOUND_ENABLED = booleanPreferencesKey("sound_enabled")
        val VOLUME = floatPreferencesKey("volume")
        val HAPTIC_ENABLED = booleanPreferencesKey("haptic_enabled")
        val HAPTIC_STRENGTH = floatPreferencesKey("haptic_strength")
        val KEY_HEIGHT_DP = intPreferencesKey("key_height_dp")
        val SHOW_KEY_POPUP = booleanPreferencesKey("show_key_popup")
        val SHOW_ALT_HINTS = booleanPreferencesKey("show_alt_hints")
        val SHOW_NUMBER_ROW = booleanPreferencesKey("show_number_row")
        val SHOW_SUGGESTIONS = booleanPreferencesKey("show_suggestions")
        val SPELL_CHECK_ENABLED = booleanPreferencesKey("spell_check_enabled")
        val AUTO_CORRECT = booleanPreferencesKey("auto_correct")
        val AUTO_CAPITALIZE = booleanPreferencesKey("auto_capitalize")
        val DOUBLE_SPACE_PERIOD = booleanPreferencesKey("double_space_period")
        val AUTO_SPACE_PUNCT = booleanPreferencesKey("auto_space_after_punctuation")
        val EMOJI_BUTTON_ENABLED = booleanPreferencesKey("emoji_button_enabled")
        val CURSOR_SCRUB_ENABLED = booleanPreferencesKey("cursor_scrub_enabled")
        val SWIPE_TYPING_ENABLED = booleanPreferencesKey("swipe_typing_enabled")
        val DYNAMIC_THEME_ENABLED = booleanPreferencesKey("dynamic_theme_enabled")
        val INCOGNITO_MODE = booleanPreferencesKey("incognito_mode")
        val LONG_PRESS_DELAY_MS = intPreferencesKey("long_press_delay_ms")
        val SETTINGS_LONG_PRESS_KEY = stringPreferencesKey("settings_long_press_key")
        val SPACE_LONG_PRESS_ACTION = stringPreferencesKey("space_long_press_action")
        val DISPLAY_MODE = stringPreferencesKey("display_mode")
        val LAYOUT_VARIANT = stringPreferencesKey("layout_variant")
        val TOOLBAR_COLLAPSED = booleanPreferencesKey("toolbar_collapsed")
        val VOICE_BUTTON_ENABLED = booleanPreferencesKey("voice_button_enabled")
        val HANDS_FREE_VOICE_ENABLED = booleanPreferencesKey("hands_free_voice_enabled")
        val AI_PREDICTIONS_ENABLED = booleanPreferencesKey("ai_predictions_enabled")
        val AI_WRITING_ASSIST_ENABLED = booleanPreferencesKey("ai_writing_assist_enabled")
        val EMOJI_SUGGESTIONS_ENABLED = booleanPreferencesKey("emoji_suggestions_enabled")
        val SMART_WRITING_ENABLED = booleanPreferencesKey("smart_writing_enabled")
        val INLINE_CALCULATOR_ENABLED = booleanPreferencesKey("inline_calculator_enabled")
        val TEXT_SHORTCUTS_ENABLED = booleanPreferencesKey("text_shortcuts_enabled")
        val REDUCE_MOTION_ENABLED = booleanPreferencesKey("reduce_motion_enabled")
        val COMMA_LONG_PRESS_ENABLED = booleanPreferencesKey("comma_long_press_enabled")
        val RECENT_EMOJIS = stringPreferencesKey("recent_emojis")
        val CUSTOM_THEMES_SERIALIZED = stringPreferencesKey("custom_themes_serialized")
        val CUSTOM_MEDIA_SERIALIZED = stringPreferencesKey("custom_media_serialized")
        val RECENT_MEDIA_IDS = stringPreferencesKey("recent_media_ids")
    }

    val settingsFlow: Flow<KeyboardSettings> = context.keyboardDataStore.data.map { prefs ->
        val theme = prefs[Keys.THEME_ID]?.let { runCatching { ThemeId.valueOf(it) }.getOrNull() }
            ?: ThemeId.OLIVETTI
        val skinId = prefs[Keys.SKIN_ID] ?: theme.name.lowercase()
        val profile = prefs[Keys.SOUND_PROFILE]?.let { runCatching { SoundProfile.valueOf(it) }.getOrNull() }
            ?: SoundProfile.REMINGTON

        KeyboardSettings(
            themeId = theme,
            skinId = skinId,
            soundProfile = profile,
            soundEnabled = prefs[Keys.SOUND_ENABLED] ?: true,
            volume = (prefs[Keys.VOLUME] ?: 0.85f).coerceIn(0f, 1f),
            hapticEnabled = prefs[Keys.HAPTIC_ENABLED] ?: true,
            hapticStrength = (prefs[Keys.HAPTIC_STRENGTH] ?: 0.75f).coerceIn(0f, 1f),
            keyHeightDp = (prefs[Keys.KEY_HEIGHT_DP] ?: 52).coerceIn(42, 64),
            showKeyPopup = prefs[Keys.SHOW_KEY_POPUP] ?: true,
            showAltHints = prefs[Keys.SHOW_ALT_HINTS] ?: true,
            showNumberRow = prefs[Keys.SHOW_NUMBER_ROW] ?: true,
            showSuggestions = prefs[Keys.SHOW_SUGGESTIONS] ?: true,
            spellCheckEnabled = prefs[Keys.SPELL_CHECK_ENABLED] ?: true,
            autoCorrect = prefs[Keys.AUTO_CORRECT] ?: true,
            autoCapitalize = prefs[Keys.AUTO_CAPITALIZE] ?: true,
            doubleSpacePeriod = prefs[Keys.DOUBLE_SPACE_PERIOD] ?: true,
            autoSpaceAfterPunctuation = prefs[Keys.AUTO_SPACE_PUNCT] ?: false,
            emojiButtonEnabled = prefs[Keys.EMOJI_BUTTON_ENABLED] ?: true,
            cursorScrubEnabled = prefs[Keys.CURSOR_SCRUB_ENABLED] ?: true,
            swipeTypingEnabled = prefs[Keys.SWIPE_TYPING_ENABLED] ?: true,
            dynamicThemeEnabled = prefs[Keys.DYNAMIC_THEME_ENABLED] ?: true,
            incognitoMode = prefs[Keys.INCOGNITO_MODE] ?: false,
            longPressDelayMs = (prefs[Keys.LONG_PRESS_DELAY_MS] ?: 360).coerceIn(200, 600),
            settingsLongPressKey = prefs[Keys.SETTINGS_LONG_PRESS_KEY] ?: "comma",
            spaceLongPressAction = prefs[Keys.SPACE_LONG_PRESS_ACTION] ?: "voice",
            displayMode = prefs[Keys.DISPLAY_MODE] ?: "standard",
            layoutVariant = prefs[Keys.LAYOUT_VARIANT] ?: "qwerty",
            toolbarCollapsed = prefs[Keys.TOOLBAR_COLLAPSED] ?: false,
            voiceButtonEnabled = prefs[Keys.VOICE_BUTTON_ENABLED] ?: true,
            handsFreeVoiceEnabled = prefs[Keys.HANDS_FREE_VOICE_ENABLED] ?: true,
            aiPredictionsEnabled = prefs[Keys.AI_PREDICTIONS_ENABLED] ?: true,
            aiWritingAssistEnabled = prefs[Keys.AI_WRITING_ASSIST_ENABLED] ?: true,
            emojiSuggestionsEnabled = prefs[Keys.EMOJI_SUGGESTIONS_ENABLED] ?: true,
            smartWritingEnabled = prefs[Keys.SMART_WRITING_ENABLED] ?: true,
            inlineCalculatorEnabled = prefs[Keys.INLINE_CALCULATOR_ENABLED] ?: true,
            textShortcutsEnabled = prefs[Keys.TEXT_SHORTCUTS_ENABLED] ?: true,
            reduceMotionEnabled = prefs[Keys.REDUCE_MOTION_ENABLED] ?: false,
            commaLongPressEnabled = prefs[Keys.COMMA_LONG_PRESS_ENABLED] ?: true,
            recentEmojis = prefs[Keys.RECENT_EMOJIS] ?: "😀,😂,❤️,🔥,👍,✨,🙏,🎉",
            customThemesSerialized = prefs[Keys.CUSTOM_THEMES_SERIALIZED] ?: "",
            customMediaSerialized = prefs[Keys.CUSTOM_MEDIA_SERIALIZED] ?: "",
            recentMediaIds = prefs[Keys.RECENT_MEDIA_IDS] ?: "",
        )
    }

    suspend fun setTheme(themeId: ThemeId) {
        context.keyboardDataStore.edit {
            it[Keys.THEME_ID] = themeId.name
            it[Keys.SKIN_ID] = themeId.name.lowercase()
        }
    }

    suspend fun setSkinId(skinId: String) {
        context.keyboardDataStore.edit { it[Keys.SKIN_ID] = skinId }
    }

    suspend fun setSoundProfile(profile: SoundProfile) {
        context.keyboardDataStore.edit { it[Keys.SOUND_PROFILE] = profile.name }
    }

    suspend fun setSoundEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SOUND_ENABLED] = enabled }
    }

    suspend fun setVolume(volume: Float) {
        context.keyboardDataStore.edit { it[Keys.VOLUME] = volume.coerceIn(0f, 1f) }
    }

    suspend fun setHapticEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.HAPTIC_ENABLED] = enabled }
    }

    suspend fun setHapticStrength(strength: Float) {
        context.keyboardDataStore.edit { it[Keys.HAPTIC_STRENGTH] = strength.coerceIn(0f, 1f) }
    }

    suspend fun setKeyHeightDp(heightDp: Int) {
        context.keyboardDataStore.edit { it[Keys.KEY_HEIGHT_DP] = heightDp.coerceIn(42, 64) }
    }

    suspend fun setShowKeyPopup(show: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SHOW_KEY_POPUP] = show }
    }

    suspend fun setShowAltHints(show: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SHOW_ALT_HINTS] = show }
    }

    suspend fun setShowNumberRow(show: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SHOW_NUMBER_ROW] = show }
    }

    suspend fun setShowSuggestions(show: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SHOW_SUGGESTIONS] = show }
    }

    suspend fun setSpellCheckEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SPELL_CHECK_ENABLED] = enabled }
    }

    suspend fun setAutoCorrect(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.AUTO_CORRECT] = enabled }
    }

    suspend fun setAutoCapitalize(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.AUTO_CAPITALIZE] = enabled }
    }

    suspend fun setDoubleSpacePeriod(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.DOUBLE_SPACE_PERIOD] = enabled }
    }

    suspend fun setAutoSpaceAfterPunctuation(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.AUTO_SPACE_PUNCT] = enabled }
    }

    suspend fun setEmojiButtonEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.EMOJI_BUTTON_ENABLED] = enabled }
    }

    suspend fun setCursorScrubEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.CURSOR_SCRUB_ENABLED] = enabled }
    }

    suspend fun setSwipeTypingEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SWIPE_TYPING_ENABLED] = enabled }
    }

    suspend fun setDynamicThemeEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.DYNAMIC_THEME_ENABLED] = enabled }
    }

    suspend fun setIncognitoMode(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.INCOGNITO_MODE] = enabled }
    }

    suspend fun setLongPressDelayMs(delayMs: Int) {
        context.keyboardDataStore.edit { it[Keys.LONG_PRESS_DELAY_MS] = delayMs.coerceIn(200, 600) }
    }

    suspend fun setSettingsLongPressKey(keyId: String) {
        context.keyboardDataStore.edit { it[Keys.SETTINGS_LONG_PRESS_KEY] = keyId }
    }

    suspend fun setSpaceLongPressAction(actionId: String) {
        context.keyboardDataStore.edit { it[Keys.SPACE_LONG_PRESS_ACTION] = actionId }
    }

    suspend fun setDisplayMode(modeId: String) {
        context.keyboardDataStore.edit { it[Keys.DISPLAY_MODE] = modeId }
    }

    suspend fun setLayoutVariant(layoutId: String) {
        context.keyboardDataStore.edit { it[Keys.LAYOUT_VARIANT] = layoutId }
    }

    suspend fun setToolbarCollapsed(collapsed: Boolean) {
        context.keyboardDataStore.edit { it[Keys.TOOLBAR_COLLAPSED] = collapsed }
    }

    suspend fun setVoiceButtonEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.VOICE_BUTTON_ENABLED] = enabled }
    }

    suspend fun setHandsFreeVoiceEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.HANDS_FREE_VOICE_ENABLED] = enabled }
    }

    suspend fun setAiPredictionsEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.AI_PREDICTIONS_ENABLED] = enabled }
    }

    suspend fun setAiWritingAssistEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.AI_WRITING_ASSIST_ENABLED] = enabled }
    }

    suspend fun setEmojiSuggestionsEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.EMOJI_SUGGESTIONS_ENABLED] = enabled }
    }

    suspend fun setSmartWritingEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.SMART_WRITING_ENABLED] = enabled }
    }

    suspend fun setInlineCalculatorEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.INLINE_CALCULATOR_ENABLED] = enabled }
    }

    suspend fun setTextShortcutsEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.TEXT_SHORTCUTS_ENABLED] = enabled }
    }

    suspend fun setReduceMotionEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.REDUCE_MOTION_ENABLED] = enabled }
    }

    suspend fun recordRecentEmoji(emoji: String) {
        val clean = emoji.trim()
        if (clean.isEmpty()) return
        context.keyboardDataStore.edit { prefs ->
            val current = (prefs[Keys.RECENT_EMOJIS] ?: "😀,😂,❤️,🔥,👍,✨,🙏,🎉")
                .split(",")
                .map { it.trim() }
                .filter { it.isNotEmpty() && it != clean }
            prefs[Keys.RECENT_EMOJIS] = (listOf(clean) + current).take(24).joinToString(",")
        }
    }

    suspend fun setCustomThemesSerialized(serialized: String) {
        context.keyboardDataStore.edit { it[Keys.CUSTOM_THEMES_SERIALIZED] = serialized }
    }

    suspend fun setCustomMediaSerialized(serialized: String) {
        context.keyboardDataStore.edit { it[Keys.CUSTOM_MEDIA_SERIALIZED] = serialized }
    }

    suspend fun setCommaLongPressEnabled(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.COMMA_LONG_PRESS_ENABLED] = enabled }
    }

    suspend fun recordRecentMediaId(mediaId: String) {
        val clean = mediaId.trim().replace(",", "")
        if (clean.isEmpty()) return
        context.keyboardDataStore.edit { prefs ->
            val current = (prefs[Keys.RECENT_MEDIA_IDS] ?: "")
                .split(",")
                .map { it.trim() }
                .filter { it.isNotEmpty() && it != clean }
            prefs[Keys.RECENT_MEDIA_IDS] = (listOf(clean) + current).take(24).joinToString(",")
        }
    }
}
