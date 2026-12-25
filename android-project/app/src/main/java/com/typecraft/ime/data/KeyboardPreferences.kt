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
    val showNumberRow: Boolean = true,
    val showSuggestions: Boolean = true,
    val autoCorrect: Boolean = true,
    val autoCapitalize: Boolean = true,
    val doubleSpacePeriod: Boolean = true,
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
        val SHOW_NUMBER_ROW = booleanPreferencesKey("show_number_row")
        val SHOW_SUGGESTIONS = booleanPreferencesKey("show_suggestions")
        val AUTO_CORRECT = booleanPreferencesKey("auto_correct")
        val AUTO_CAPITALIZE = booleanPreferencesKey("auto_capitalize")
        val DOUBLE_SPACE_PERIOD = booleanPreferencesKey("double_space_period")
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
            showNumberRow = prefs[Keys.SHOW_NUMBER_ROW] ?: true,
            showSuggestions = prefs[Keys.SHOW_SUGGESTIONS] ?: true,
            autoCorrect = prefs[Keys.AUTO_CORRECT] ?: true,
            autoCapitalize = prefs[Keys.AUTO_CAPITALIZE] ?: true,
            doubleSpacePeriod = prefs[Keys.DOUBLE_SPACE_PERIOD] ?: true,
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

    suspend fun setAutoCapitalize(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.AUTO_CAPITALIZE] = enabled }
    }

    suspend fun setDoubleSpacePeriod(enabled: Boolean) {
        context.keyboardDataStore.edit { it[Keys.DOUBLE_SPACE_PERIOD] = enabled }
    }
}
