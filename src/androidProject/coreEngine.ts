import { AndroidProjectFile } from './buildAndConfig';

export const CORE_ENGINE_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/typecraft/ime/TypeCraftApp.kt',
    language: 'kotlin',
    category: 'Companion App',
    description: 'Application subclass hosting shared DataStore preferences singleton.',
    content: `package com.typecraft.ime

import android.app.Application
import com.typecraft.ime.data.KeyboardPreferencesRepository

class TypeCraftApp : Application() {
    lateinit var preferencesRepository: KeyboardPreferencesRepository
        private set

    override fun onCreate() {
        super.onCreate()
        preferencesRepository = KeyboardPreferencesRepository(applicationContext)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/data/KeyboardPreferences.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'DataStore Preferences repository persisting themes, switch profile, volume, haptic strength, and key height.',
    content: `package com.typecraft.ime.data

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
    val incognitoMode: Boolean = false,
    val longPressDelayMs: Int = 360,
    val settingsLongPressKey: String = "comma",
    val spaceLongPressAction: String = "voice",
    val displayMode: String = "standard",
    val layoutVariant: String = "qwerty",
    val toolbarCollapsed: Boolean = false,
    val voiceButtonEnabled: Boolean = true,
    val aiPredictionsEnabled: Boolean = true,
    val aiWritingAssistEnabled: Boolean = true,
    val emojiSuggestionsEnabled: Boolean = true,
    val smartWritingEnabled: Boolean = true,
    val inlineCalculatorEnabled: Boolean = true,
    val textShortcutsEnabled: Boolean = true,
    val reduceMotionEnabled: Boolean = false,
    val recentEmojis: String = "😀,😂,❤️,🔥,👍,✨,🙏,🎉",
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
        val INCOGNITO_MODE = booleanPreferencesKey("incognito_mode")
        val LONG_PRESS_DELAY_MS = intPreferencesKey("long_press_delay_ms")
        val SETTINGS_LONG_PRESS_KEY = stringPreferencesKey("settings_long_press_key")
        val SPACE_LONG_PRESS_ACTION = stringPreferencesKey("space_long_press_action")
        val DISPLAY_MODE = stringPreferencesKey("display_mode")
        val LAYOUT_VARIANT = stringPreferencesKey("layout_variant")
        val TOOLBAR_COLLAPSED = booleanPreferencesKey("toolbar_collapsed")
        val VOICE_BUTTON_ENABLED = booleanPreferencesKey("voice_button_enabled")
        val AI_PREDICTIONS_ENABLED = booleanPreferencesKey("ai_predictions_enabled")
        val AI_WRITING_ASSIST_ENABLED = booleanPreferencesKey("ai_writing_assist_enabled")
        val EMOJI_SUGGESTIONS_ENABLED = booleanPreferencesKey("emoji_suggestions_enabled")
        val SMART_WRITING_ENABLED = booleanPreferencesKey("smart_writing_enabled")
        val INLINE_CALCULATOR_ENABLED = booleanPreferencesKey("inline_calculator_enabled")
        val TEXT_SHORTCUTS_ENABLED = booleanPreferencesKey("text_shortcuts_enabled")
        val REDUCE_MOTION_ENABLED = booleanPreferencesKey("reduce_motion_enabled")
        val RECENT_EMOJIS = stringPreferencesKey("recent_emojis")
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
            incognitoMode = prefs[Keys.INCOGNITO_MODE] ?: false,
            longPressDelayMs = (prefs[Keys.LONG_PRESS_DELAY_MS] ?: 360).coerceIn(200, 600),
            settingsLongPressKey = prefs[Keys.SETTINGS_LONG_PRESS_KEY] ?: "comma",
            spaceLongPressAction = prefs[Keys.SPACE_LONG_PRESS_ACTION] ?: "voice",
            displayMode = prefs[Keys.DISPLAY_MODE] ?: "standard",
            layoutVariant = prefs[Keys.LAYOUT_VARIANT] ?: "qwerty",
            toolbarCollapsed = prefs[Keys.TOOLBAR_COLLAPSED] ?: false,
            voiceButtonEnabled = prefs[Keys.VOICE_BUTTON_ENABLED] ?: true,
            aiPredictionsEnabled = prefs[Keys.AI_PREDICTIONS_ENABLED] ?: true,
            aiWritingAssistEnabled = prefs[Keys.AI_WRITING_ASSIST_ENABLED] ?: true,
            emojiSuggestionsEnabled = prefs[Keys.EMOJI_SUGGESTIONS_ENABLED] ?: true,
            smartWritingEnabled = prefs[Keys.SMART_WRITING_ENABLED] ?: true,
            inlineCalculatorEnabled = prefs[Keys.INLINE_CALCULATOR_ENABLED] ?: true,
            textShortcutsEnabled = prefs[Keys.TEXT_SHORTCUTS_ENABLED] ?: true,
            reduceMotionEnabled = prefs[Keys.REDUCE_MOTION_ENABLED] ?: false,
            recentEmojis = prefs[Keys.RECENT_EMOJIS] ?: "😀,😂,❤️,🔥,👍,✨,🙏,🎉",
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
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/audio/MechanicalSoundEngine.kt',
    language: 'kotlin',
    category: 'Audio & Haptics',
    description: 'Zero-latency SoundPool engine (maxStreams=8) with organic 0.95f..1.05f pitch variance and Remington carriage return.',
    content: `package com.typecraft.ime.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import com.typecraft.ime.R
import com.typecraft.ime.data.SoundProfile
import kotlin.random.Random

enum class KeyAudioKind {
    LETTER,
    SPACE,
    BACKSPACE,
    RETURN,
}

class MechanicalSoundEngine(context: Context) {

    private val soundPool: SoundPool
    private val loadedIds = mutableSetOf<Int>()

    private val remingtonKeyId: Int
    private val remingtonSpaceId: Int
    private val remingtonReturnId: Int
    private val remingtonBellId: Int
    private val mxBlueKeyId: Int
    private val mxBlueSpaceId: Int
    private val thockKeyId: Int
    private val thockSpaceId: Int

    init {
        val attributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()

        soundPool = SoundPool.Builder()
            .setMaxStreams(8)
            .setAudioAttributes(attributes)
            .build()

        soundPool.setOnLoadCompleteListener { _, sampleId, status ->
            if (status == 0) {
                loadedIds.add(sampleId)
            }
        }

        remingtonKeyId = soundPool.load(context, R.raw.remington_key, 1)
        remingtonSpaceId = soundPool.load(context, R.raw.remington_space, 1)
        remingtonReturnId = soundPool.load(context, R.raw.remington_return, 1)
        remingtonBellId = soundPool.load(context, R.raw.remington_bell, 1)
        mxBlueKeyId = soundPool.load(context, R.raw.mx_blue_key, 1)
        mxBlueSpaceId = soundPool.load(context, R.raw.mx_blue_space, 1)
        thockKeyId = soundPool.load(context, R.raw.thock_key, 1)
        thockSpaceId = soundPool.load(context, R.raw.thock_space, 1)
    }

    fun play(
        profile: SoundProfile,
        kind: KeyAudioKind,
        volume: Float,
        enabled: Boolean,
    ) {
        if (!enabled || profile == SoundProfile.SILENT || volume <= 0.01f) return

        val sampleId = when (profile) {
            SoundProfile.REMINGTON -> when (kind) {
                KeyAudioKind.RETURN -> remingtonReturnId
                KeyAudioKind.SPACE, KeyAudioKind.BACKSPACE -> remingtonSpaceId
                KeyAudioKind.LETTER -> remingtonKeyId
            }
            SoundProfile.MX_BLUE -> when (kind) {
                KeyAudioKind.LETTER -> mxBlueKeyId
                else -> mxBlueSpaceId
            }
            SoundProfile.CREAMY_THOCK -> when (kind) {
                KeyAudioKind.LETTER -> thockKeyId
                else -> thockSpaceId
            }
            SoundProfile.SILENT -> return
        }

        if (!loadedIds.contains(sampleId)) return

        val kindGain = when (kind) {
            KeyAudioKind.BACKSPACE -> 0.85f
            KeyAudioKind.SPACE -> 1.0f
            KeyAudioKind.RETURN -> 0.96f
            KeyAudioKind.LETTER -> 0.92f
        }
        val finalVolume = (volume * kindGain).coerceIn(0f, 1f)

        // Subtle organic pitch variation (0.95f..1.05f) for realistic rapid typing
        val playbackRate = if (profile == SoundProfile.REMINGTON && kind == KeyAudioKind.RETURN) {
            1.0f
        } else {
            0.95f + Random.nextFloat() * 0.10f
        }

        soundPool.play(sampleId, finalVolume, finalVolume, 1, 0, playbackRate)
    }

    fun playMarginBell(volume: Float, enabled: Boolean) {
        if (!enabled || volume <= 0.01f || !loadedIds.contains(remingtonBellId)) return
        val v = (volume * 0.7f).coerceIn(0f, 1f)
        soundPool.play(remingtonBellId, v, v, 2, 0, 1.0f)
    }

    fun release() {
        soundPool.release()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/haptics/HapticFeedbackManager.kt',
    language: 'kotlin',
    category: 'Audio & Haptics',
    description: 'Uses VibratorManager (API 31+) with Vibrator fallback, EFFECT_CLICK / EFFECT_HEAVY_CLICK, and adjustable intensity.',
    content: `package com.typecraft.ime.haptics

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager

enum class HapticKind {
    TICK,
    CLICK,
    HEAVY,
}

class HapticFeedbackManager(context: Context) {

    private val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
        manager?.defaultVibrator
    } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

    fun perform(kind: HapticKind, enabled: Boolean, strength: Float) {
        if (!enabled || strength <= 0.02f) return
        val v = vibrator ?: return
        if (!v.hasVibrator()) return

        val clamped = strength.coerceIn(0f, 1f)
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            when {
                kind == HapticKind.TICK ->
                    VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK)
                // When user sets extreme low/high strength and device supports amplitude control, scale cleanly
                v.hasAmplitudeControl() && (clamped < 0.85f) -> {
                    val durationMs = if (kind == HapticKind.HEAVY) 18L else 10L
                    val minAmp = if (kind == HapticKind.HEAVY) 95 else 55
                    val maxAmp = if (kind == HapticKind.HEAVY) 255 else 210
                    val amp = (minAmp + (maxAmp - minAmp) * clamped).toInt().coerceIn(1, 255)
                    VibrationEffect.createOneShot(durationMs, amp)
                }
                kind == HapticKind.HEAVY -> VibrationEffect.createPredefined(VibrationEffect.EFFECT_HEAVY_CLICK)
                else -> VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK)
            }
        } else {
            val durationMs = when (kind) {
                HapticKind.TICK -> 5L
                HapticKind.HEAVY -> (10 + 14 * clamped).toLong()
                HapticKind.CLICK -> (6 + 9 * clamped).toLong()
            }
            val amp = if (v.hasAmplitudeControl()) {
                val minAmp = if (kind == HapticKind.TICK) 35 else 50
                (minAmp + (255 - minAmp) * clamped).toInt().coerceIn(1, 255)
            } else {
                VibrationEffect.DEFAULT_AMPLITUDE
            }
            VibrationEffect.createOneShot(durationMs, amp)
        }

        v.vibrate(effect)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/model/KeyboardModels.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'Layout matrices (QWERTY, ?123, =\\<), accent alternate popups, ShiftMode, EnterActionType, and clipboard models.',
    content: `package com.typecraft.ime.model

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
        listOf("*", "\\"", "'", ":", ";", "!", "?"),
    )

    val extendedRows: List<List<String>> = listOf(
        listOf("~", "\`", "|", "•", "√", "π", "÷", "×", "¶", "∆"),
        listOf("£", "¢", "€", "¥", "^", "°", "=", "{", "}", "\\\\"),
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
        "\\"" to listOf("“", "”", "«", "»"),
        "'" to listOf("‘", "’", "\`"),
        "$" to listOf("€", "£", "¥", "₹"),
        "!" to listOf("¡"),
        "?" to listOf("¿"),
    )
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/clipboard/ClipboardHistoryManager.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'Listens to ClipboardManager.OnPrimaryClipChangedListener and stores the last 5 unique copied text snippets in memory for the inline quick-paste strip.',
    content: `package com.typecraft.ime.clipboard

import android.content.ClipboardManager
import android.content.Context
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.snapshots.SnapshotStateList
import com.typecraft.ime.model.ClipboardEntry

/**
 * Lightweight in-memory clipboard history manager for TypeCraft IME.
 * Tracks up to [MAX_ITEMS] (5) unique copied text snippets while the IME is active.
 */
class ClipboardHistoryManager(
    private val context: Context,
    private val isIncognito: () -> Boolean = { false },
) {
    private val systemClipboard =
        context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager

    val items: SnapshotStateList<ClipboardEntry> = mutableStateListOf()

    private var seqId = 0L
    private var registered = false

    private val clipListener = ClipboardManager.OnPrimaryClipChangedListener {
        captureCurrentClip()
    }

    fun start() {
        if (registered) return
        systemClipboard.addPrimaryClipChangedListener(clipListener)
        registered = true
        captureCurrentClip()
    }

    fun stop() {
        if (!registered) return
        systemClipboard.removePrimaryClipChangedListener(clipListener)
        registered = false
    }

    fun captureCurrentClip() {
        if (isIncognito()) return
        val clip = systemClipboard.primaryClip ?: return
        if (clip.itemCount == 0) return
        val text = clip.getItemAt(0).coerceToText(context)?.toString()?.trim().orEmpty()
        if (text.isEmpty()) return
        addSnippet(text)
    }

    fun addSnippet(rawText: String) {
        val text = rawText.trim()
        if (text.isEmpty() || isIncognito()) return

        val existingIndex = items.indexOfFirst { it.text == text }
        if (existingIndex == 0) return
        if (existingIndex > 0) {
            val moved = items.removeAt(existingIndex)
            items.add(0, moved.copy(timestampMs = System.currentTimeMillis()))
            return
        }

        items.add(
            0,
            ClipboardEntry(
                id = ++seqId,
                text = text,
                timestampMs = System.currentTimeMillis(),
                pinned = false,
            ),
        )
        while (items.size > MAX_ITEMS) {
            val dropIndex = items.indexOfLast { !it.pinned }
            if (dropIndex >= 0) {
                items.removeAt(dropIndex)
            } else {
                break
            }
        }
    }

    fun togglePin(id: Long) {
        val idx = items.indexOfFirst { it.id == id }
        if (idx >= 0) {
            val item = items[idx]
            items[idx] = item.copy(pinned = !item.pinned)
        }
    }

    fun remove(id: Long) {
        items.removeAll { it.id == id }
    }

    fun clear() {
        items.clear()
    }

    fun clearUnpinned() {
        items.removeAll { !it.pinned }
    }

    companion object {
        const val MAX_ITEMS = 5
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/ime/LifecycleInputMethodService.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'Bridges InputMethodService with LifecycleOwner, ViewModelStoreOwner, and SavedStateRegistryOwner for leak-free Jetpack Compose rendering.',
    content: `package com.typecraft.ime.ime

import android.inputmethodservice.InputMethodService
import android.view.View
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.ViewModelStore
import androidx.lifecycle.ViewModelStoreOwner
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.lifecycle.setViewTreeViewModelStoreOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner

/**
 * Custom base InputMethodService implementing LifecycleOwner, ViewModelStoreOwner,
 * and SavedStateRegistryOwner so ComposeView renders safely with zero memory leaks.
 */
abstract class LifecycleInputMethodService :
    InputMethodService(),
    LifecycleOwner,
    ViewModelStoreOwner,
    SavedStateRegistryOwner {

    private val lifecycleRegistry = LifecycleRegistry(this)
    private val store = ViewModelStore()
    private val savedStateRegistryController = SavedStateRegistryController.create(this)

    override val lifecycle: Lifecycle
        get() = lifecycleRegistry

    override val viewModelStore: ViewModelStore
        get() = store

    override val savedStateRegistry: SavedStateRegistry
        get() = savedStateRegistryController.savedStateRegistry

    override fun onCreate() {
        super.onCreate()
        savedStateRegistryController.performRestore(null)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_CREATE)
    }

    override fun onCreateInputView(): View {
        attachOwnersToDecorView()
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_START)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_RESUME)
        return createComposeInputView()
    }

    override fun onWindowShown() {
        super.onWindowShown()
        attachOwnersToDecorView()
        if (lifecycleRegistry.currentState.isAtLeast(Lifecycle.State.CREATED) &&
            !lifecycleRegistry.currentState.isAtLeast(Lifecycle.State.RESUMED)
        ) {
            lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_START)
            lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_RESUME)
        }
    }

    override fun onWindowHidden() {
        super.onWindowHidden()
        if (lifecycleRegistry.currentState.isAtLeast(Lifecycle.State.STARTED)) {
            lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_PAUSE)
            lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_STOP)
        }
    }

    override fun onDestroy() {
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_DESTROY)
        store.clear()
        super.onDestroy()
    }

    protected fun attachOwnersToDecorView() {
        val decorView = window?.window?.decorView ?: return
        decorView.setViewTreeLifecycleOwner(this)
        decorView.setViewTreeViewModelStoreOwner(this)
        decorView.setViewTreeSavedStateRegistryOwner(this)
    }

    abstract fun createComposeInputView(): View
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/ime/TypeCraftInputMethodService.kt',
    language: 'kotlin',
    category: 'IME Engine',
    description: 'Full IME service implementing InputConnection commits, accelerating delete, cursor scrubbing, double-space period, auto-cap, clipboard history, and live WPM.',
    content: `package com.typecraft.ime.ime

import android.content.Context
import android.content.Intent
import android.os.SystemClock
import android.speech.RecognizerIntent
import android.text.InputType
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.Toast
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.lifecycle.setViewTreeViewModelStoreOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import com.typecraft.ime.TypeCraftApp
import com.typecraft.ime.audio.KeyAudioKind
import com.typecraft.ime.audio.MechanicalSoundEngine
import com.typecraft.ime.clipboard.ClipboardHistoryManager
import com.typecraft.ime.data.KeyboardSettings
import com.typecraft.ime.data.SoundProfile
import com.typecraft.ime.haptics.HapticFeedbackManager
import com.typecraft.ime.haptics.HapticKind
import com.typecraft.ime.model.EnterActionType
import com.typecraft.ime.model.KeyboardLayer
import com.typecraft.ime.model.ShiftMode
import com.typecraft.ime.model.ShiftState
import com.typecraft.ime.model.ToolbarDrawer
import com.typecraft.ime.nlp.PredictionEngine
import com.typecraft.ime.nlp.WritingAssistEngine
import com.typecraft.ime.ui.MainActivity
import com.typecraft.ime.ui.keyboard.TypeCraftKeyboardView
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class TypeCraftInputMethodService : LifecycleInputMethodService() {

    private lateinit var soundEngine: MechanicalSoundEngine
    private lateinit var hapticManager: HapticFeedbackManager
    private lateinit var clipboardHistoryManager: ClipboardHistoryManager

    private val prefsRepo by lazy { (application as TypeCraftApp).preferencesRepository }
    private val predictionEngine = PredictionEngine()

    private var currentSettings by mutableStateOf(KeyboardSettings())
    private var enterActionType by mutableStateOf(EnterActionType.NEWLINE)
    private var shiftMode by mutableStateOf(ShiftState.OFF)
    private var activeLayer by mutableStateOf(KeyboardLayer.ALPHABET)
    private var activeDrawer by mutableStateOf(ToolbarDrawer.NONE)
    private var uiResetToken by mutableIntStateOf(0)
    private var liveWpm by mutableIntStateOf(0)
    private var predictions by mutableStateOf<List<String>>(emptyList())

    private val keystrokeTimestamps = ArrayDeque<Long>()

    private var lastShiftTapMs = 0L
    private var lastSpaceTapMs = 0L
    private var backspaceJob: Job? = null
    private var predictionJob: Job? = null

    override fun onCreate() {
        super.onCreate()
        soundEngine = MechanicalSoundEngine(this)
        hapticManager = HapticFeedbackManager(this)
        clipboardHistoryManager = ClipboardHistoryManager(
            context = this,
            isIncognito = { currentSettings.incognitoMode },
        )
        clipboardHistoryManager.start()

        lifecycleScope.launch {
            currentSettings = prefsRepo.settingsFlow.first()
            refreshPredictions()
            prefsRepo.settingsFlow.collect { updated ->
                val predictionPrefChanged =
                    updated.showSuggestions != currentSettings.showSuggestions ||
                        updated.incognitoMode != currentSettings.incognitoMode ||
                        updated.emojiSuggestionsEnabled != currentSettings.emojiSuggestionsEnabled ||
                        updated.inlineCalculatorEnabled != currentSettings.inlineCalculatorEnabled ||
                        updated.textShortcutsEnabled != currentSettings.textShortcutsEnabled
                currentSettings = updated
                if (predictionPrefChanged) {
                    refreshPredictions()
                }
            }
        }
    }

    override fun createComposeInputView(): View {
        return ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@TypeCraftInputMethodService)
            setViewTreeViewModelStoreOwner(this@TypeCraftInputMethodService)
            setViewTreeSavedStateRegistryOwner(this@TypeCraftInputMethodService)
            setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed)

            setContent {
                val settings by prefsRepo.settingsFlow.collectAsState(initial = currentSettings)

                TypeCraftKeyboardView(
                    settings = settings,
                    activeLayer = activeLayer,
                    onLayerChange = { nextLayer -> activeLayer = nextLayer },
                    activeDrawer = activeDrawer,
                    onDrawerChange = { nextDrawer -> activeDrawer = nextDrawer },
                    uiResetToken = uiResetToken,
                    shiftMode = shiftMode,
                    enterActionType = enterActionType,
                    wpm = liveWpm,
                    predictions = predictions,
                    clipboardItems = clipboardHistoryManager.items,
                    onKeyFeedback = { audioKind -> triggerFeedback(audioKind) },
                    onCommitText = { text -> handleCommitText(text) },
                    onPredictionSelected = { word -> handleSuggestionTap(word) },
                    onTogglePredictions = { togglePredictions() },
                    onToggleToolbarCollapsed = { toggleToolbarCollapsed() },
                    onCycleSoundProfile = { cycleSoundProfile() },
                    onOpenAppSettings = { openAppSettings() },
                    onStartVoiceTyping = { startVoiceTyping() },
                    onRecordRecentEmoji = { emoji -> recordRecentEmoji(emoji) },
                    onShiftTap = { handleShiftTap() },
                    onBackspacePress = { deleteSingleCharacter() },
                    onBackspaceSwipeLeft = { deletePrecedingWord() },
                    onStartContinuousBackspace = { startAcceleratingBackspace() },
                    onStopContinuousBackspace = { stopAcceleratingBackspace() },
                    onSpaceTap = { handleSpaceTap() },
                    onCursorScrub = { steps -> moveCursorBy(steps) },
                    onEnterPress = { handleEnterAction() },
                    onSelectTheme = { skinId -> selectSkin(skinId) },
                    onToggleMute = { toggleMute() },
                    onPasteClipboardEntry = { clipText -> handleClipboardPaste(clipText) },
                    onClearClipboard = { clipboardHistoryManager.clear() },
                    onTogglePinClipboard = { id -> clipboardHistoryManager.togglePin(id) },
                    onDeleteClipboard = { id -> clipboardHistoryManager.remove(id) },
                    onUpdateSetting = { key, value -> applyPreferenceUpdate(key, value) },
                    onApplyWritingAssist = { action -> applyWritingAssistToSelection(action) },
                    onSelectAll = {
                        currentInputConnection?.performContextMenuAction(android.R.id.selectAll)
                    },
                    onCopy = {
                        currentInputConnection?.performContextMenuAction(android.R.id.copy)
                    },
                    onCut = {
                        currentInputConnection?.performContextMenuAction(android.R.id.cut)
                    },
                    onPaste = {
                        currentInputConnection?.performContextMenuAction(android.R.id.paste)
                    },
                    onUndo = {
                        currentInputConnection?.performContextMenuAction(android.R.id.undo)
                    },
                    onRedo = {
                        currentInputConnection?.performContextMenuAction(android.R.id.redo)
                    },
                )
            }
        }
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        clipboardHistoryManager.start()
        enterActionType = EnterActionType.fromEditorInfo(info)
        resetToPrimaryAlphabetScreen()

        // Prime ShiftState.ONCE when at sentence start / empty field; otherwise ShiftState.OFF
        val ic = currentInputConnection
        val capsMode = ic?.getCursorCapsMode(info?.inputType ?: 0) ?: 0
        val before = ic?.getTextBeforeCursor(3, 0)?.toString().orEmpty()
        val atSentenceStart = capsMode != 0 ||
            before.isEmpty() ||
            before.endsWith("\\n") ||
            Regex("[.!?]\\\\s+$").containsMatchIn(before)

        shiftMode = if (currentSettings.autoCapitalize && atSentenceStart) {
            ShiftState.ONCE
        } else {
            ShiftState.OFF
        }
        refreshPredictions()
    }

    override fun onFinishInputView(finishingInput: Boolean) {
        stopAcceleratingBackspace()
        resetToPrimaryAlphabetScreen()
        super.onFinishInputView(finishingInput)
    }

    override fun onUpdateSelection(
        oldSelStart: Int,
        oldSelEnd: Int,
        newSelStart: Int,
        newSelEnd: Int,
        candidatesStart: Int,
        candidatesEnd: Int,
    ) {
        super.onUpdateSelection(oldSelStart, oldSelEnd, newSelStart, newSelEnd, candidatesStart, candidatesEnd)
        if (shiftMode != ShiftState.CAPS_LOCK) {
            updateAutoCapitalization()
        }
        refreshPredictions()
    }

    override fun onDestroy() {
        stopAcceleratingBackspace()
        predictionJob?.cancel()
        predictionJob = null
        clipboardHistoryManager.stop()
        soundEngine.release()
        super.onDestroy()
    }

    private fun resetToPrimaryAlphabetScreen() {
        activeLayer = KeyboardLayer.ALPHABET
        activeDrawer = ToolbarDrawer.NONE
        uiResetToken += 1
    }

    private fun triggerFeedback(audioKind: KeyAudioKind) {
        soundEngine.play(
            profile = currentSettings.soundProfile,
            kind = audioKind,
            volume = currentSettings.volume,
            enabled = currentSettings.soundEnabled,
        )
        val hapticKind = if (audioKind == KeyAudioKind.LETTER) HapticKind.CLICK else HapticKind.HEAVY
        hapticManager.perform(
            kind = hapticKind,
            enabled = currentSettings.hapticEnabled,
            strength = currentSettings.hapticStrength,
        )
    }

    private fun handleCommitText(text: String) {
        val ic = currentInputConnection ?: return
        ic.commitText(text, 1)
        recordKeystroke(text.length)

        if (shiftMode == ShiftState.ONCE) {
            shiftMode = ShiftState.OFF
        }
        updateAutoCapitalization()
        refreshPredictions()
    }

    private fun handleClipboardPaste(clipText: String) {
        val ic = currentInputConnection ?: return
        ic.commitText(clipText, 1)
        triggerFeedback(KeyAudioKind.LETTER)
        recordKeystroke(clipText.length)
        resetToPrimaryAlphabetScreen()
        updateAutoCapitalization()
        refreshPredictions()
    }

    private fun handleShiftTap() {
        val now = SystemClock.elapsedRealtime()
        if (now - lastShiftTapMs < 320L) {
            shiftMode = ShiftState.CAPS_LOCK
            lastShiftTapMs = 0L
            return
        }
        lastShiftTapMs = now
        shiftMode = when (shiftMode) {
            ShiftMode.NORMAL -> ShiftState.ONCE
            ShiftMode.SINGLE, ShiftMode.CAPS_LOCK -> ShiftState.OFF
        }
    }

    private fun handleSpaceTap() {
        val ic = currentInputConnection ?: return
        val now = SystemClock.elapsedRealtime()
        // Double-space period within 350ms after an alphanumeric character
        if (currentSettings.doubleSpacePeriod && now - lastSpaceTapMs <= 350L) {
            val before = ic.getTextBeforeCursor(2, 0)?.toString().orEmpty()
            if (before.endsWith(" ") && before.length >= 2 && before[before.length - 2].isLetterOrDigit()) {
                ic.beginBatchEdit()
                ic.deleteSurroundingText(1, 0)
                ic.commitText(". ", 1)
                ic.endBatchEdit()
                lastSpaceTapMs = 0L
                shiftMode = if (currentSettings.autoCapitalize) ShiftState.ONCE else ShiftState.OFF
                refreshPredictions()
                return
            }
        }
        lastSpaceTapMs = now
        ic.commitText(" ", 1)
        recordKeystroke(1)
        updateAutoCapitalization()
        refreshPredictions()
    }

    private fun deleteSingleCharacter() {
        val ic = currentInputConnection ?: return
        val selected = ic.getSelectedText(0)
        if (!selected.isNullOrEmpty()) {
            ic.commitText("", 1)
        } else {
            val deleted = ic.deleteSurroundingText(1, 0)
            if (!deleted) {
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_DEL))
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_DEL))
            }
        }
        updateAutoCapitalization()
        refreshPredictions()
    }

    private fun deletePrecedingWord() {
        val ic = currentInputConnection ?: return
        val selected = ic.getSelectedText(0)
        if (!selected.isNullOrEmpty()) {
            ic.commitText("", 1)
        } else {
            val before = ic.getTextBeforeCursor(64, 0)?.toString().orEmpty()
            if (before.isNotEmpty()) {
                var idx = before.length
                while (idx > 0 && before[idx - 1].isWhitespace()) idx--
                while (idx > 0 && !before[idx - 1].isWhitespace()) idx--
                val count = before.length - idx
                if (count > 0) {
                    ic.deleteSurroundingText(count, 0)
                }
            }
        }
        triggerFeedback(KeyAudioKind.BACKSPACE)
        updateAutoCapitalization()
        refreshPredictions()
    }

    private fun startAcceleratingBackspace() {
        stopAcceleratingBackspace()
        backspaceJob = lifecycleScope.launch {
            var count = 0
            while (true) {
                deleteSingleCharacter()
                soundEngine.play(
                    profile = currentSettings.soundProfile,
                    kind = KeyAudioKind.BACKSPACE,
                    volume = currentSettings.volume * 0.65f,
                    enabled = currentSettings.soundEnabled,
                )
                hapticManager.perform(HapticKind.CLICK, currentSettings.hapticEnabled, currentSettings.hapticStrength * 0.6f)
                count++
                val delayMs = when {
                    count < 4 -> 115L
                    count < 10 -> 68L
                    else -> 36L
                }
                delay(delayMs)
            }
        }
    }

    private fun stopAcceleratingBackspace() {
        backspaceJob?.cancel()
        backspaceJob = null
    }

    private fun moveCursorBy(steps: Int) {
        val ic = currentInputConnection ?: return
        val keyCode = if (steps < 0) KeyEvent.KEYCODE_DPAD_LEFT else KeyEvent.KEYCODE_DPAD_RIGHT
        val count = kotlin.math.abs(steps).coerceAtMost(8)
        repeat(count) {
            ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, keyCode))
            ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, keyCode))
        }
        hapticManager.perform(HapticKind.TICK, currentSettings.hapticEnabled, currentSettings.hapticStrength)
    }

    private fun handleEnterAction() {
        val ic = currentInputConnection ?: return
        val info = currentInputEditorInfo
        when (enterActionType) {
            EnterActionType.SEND -> ic.performEditorAction(EditorInfo.IME_ACTION_SEND)
            EnterActionType.SEARCH -> ic.performEditorAction(EditorInfo.IME_ACTION_SEARCH)
            EnterActionType.DONE -> ic.performEditorAction(EditorInfo.IME_ACTION_DONE)
            EnterActionType.NEXT -> ic.performEditorAction(EditorInfo.IME_ACTION_NEXT)
            EnterActionType.NEWLINE -> {
                if (info != null && (info.inputType and InputType.TYPE_TEXT_FLAG_MULTI_LINE) != 0) {
                    ic.commitText("\\n", 1)
                } else {
                    ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER))
                    ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_ENTER))
                }
                updateAutoCapitalization()
                refreshPredictions()
            }
        }
    }

    private fun updateAutoCapitalization() {
        if (!currentSettings.autoCapitalize || shiftMode == ShiftState.CAPS_LOCK) return
        val ic = currentInputConnection ?: return
        val caps = ic.getCursorCapsMode(InputType.TYPE_TEXT_FLAG_CAP_SENTENCES)
        val before = ic.getTextBeforeCursor(3, 0)?.toString() ?: ""
        val shouldCap = caps != 0 ||
            before.isEmpty() ||
            before.endsWith("\\n") ||
            Regex("[.!?]\\\\s+$").containsMatchIn(before)

        if (shouldCap && shiftMode == ShiftState.OFF) {
            shiftMode = ShiftState.ONCE
        }
    }

    private fun applyWritingAssistToSelection(action: String) {
        val ic = currentInputConnection ?: return
        val selected = ic.getSelectedText(0)?.toString().orEmpty()
        if (selected.isEmpty()) return
        val transformed = WritingAssistEngine.apply(selected, action)
        ic.commitText(transformed, 1)
        refreshPredictions()
    }

    private fun applyPreferenceUpdate(key: String, value: Any) {
        lifecycleScope.launch {
            when (key) {
                "emojiButtonEnabled" -> prefsRepo.setEmojiButtonEnabled(value as Boolean)
                "spellCheckEnabled" -> prefsRepo.setSpellCheckEnabled(value as Boolean)
                "autoCorrect" -> prefsRepo.setAutoCorrect(value as Boolean)
                "showSuggestions" -> prefsRepo.setShowSuggestions(value as Boolean)
                "showNumberRow" -> prefsRepo.setShowNumberRow(value as Boolean)
                "autoCapitalize" -> prefsRepo.setAutoCapitalize(value as Boolean)
                "doubleSpacePeriod" -> prefsRepo.setDoubleSpacePeriod(value as Boolean)
                "autoSpaceAfterPunctuation" -> prefsRepo.setAutoSpaceAfterPunctuation(value as Boolean)
                "showKeyPopup" -> prefsRepo.setShowKeyPopup(value as Boolean)
                "showAltHints" -> prefsRepo.setShowAltHints(value as Boolean)
                "soundEnabled" -> prefsRepo.setSoundEnabled(value as Boolean)
                "hapticEnabled" -> prefsRepo.setHapticEnabled(value as Boolean)
                "cursorScrubEnabled" -> prefsRepo.setCursorScrubEnabled(value as Boolean)
                "incognitoMode" -> prefsRepo.setIncognitoMode(value as Boolean)
                "settingsLongPressKey" -> prefsRepo.setSettingsLongPressKey(value as String)
                "spaceLongPressAction" -> prefsRepo.setSpaceLongPressAction(value as String)
                "displayMode" -> prefsRepo.setDisplayMode(value as String)
                "layoutVariant" -> prefsRepo.setLayoutVariant(value as String)
                "longPressDelayMs" -> prefsRepo.setLongPressDelayMs(value as Int)
                "keyHeightDp" -> prefsRepo.setKeyHeightDp(value as Int)
                "toolbarCollapsed" -> prefsRepo.setToolbarCollapsed(value as Boolean)
                "voiceButtonEnabled" -> prefsRepo.setVoiceButtonEnabled(value as Boolean)
                "aiPredictionsEnabled" -> prefsRepo.setAiPredictionsEnabled(value as Boolean)
                "aiWritingAssistEnabled" -> prefsRepo.setAiWritingAssistEnabled(value as Boolean)
                "emojiSuggestionsEnabled" -> prefsRepo.setEmojiSuggestionsEnabled(value as Boolean)
                "smartWritingEnabled" -> prefsRepo.setSmartWritingEnabled(value as Boolean)
                "inlineCalculatorEnabled" -> prefsRepo.setInlineCalculatorEnabled(value as Boolean)
                "textShortcutsEnabled" -> prefsRepo.setTextShortcutsEnabled(value as Boolean)
                "reduceMotionEnabled" -> prefsRepo.setReduceMotionEnabled(value as Boolean)
            }
        }
    }

    private fun recordKeystroke(charCount: Int) {
        val now = SystemClock.elapsedRealtime()
        repeat(charCount.coerceAtMost(5)) {
            keystrokeTimestamps.addLast(now)
        }
        val windowStart = now - 15_000L
        while (keystrokeTimestamps.isNotEmpty() && keystrokeTimestamps.first() < windowStart) {
            keystrokeTimestamps.removeFirst()
        }
        val elapsedMinutes = if (keystrokeTimestamps.size >= 2) {
            ((now - keystrokeTimestamps.first()).coerceAtLeast(1500L)) / 60_000.0
        } else {
            return
        }
        liveWpm = ((keystrokeTimestamps.size / 5.0) / elapsedMinutes).toInt().coerceIn(0, 240)
    }

    private fun selectSkin(skinId: String) {
        lifecycleScope.launch {
            prefsRepo.setSkinId(skinId)
        }
    }

    private fun toggleMute() {
        lifecycleScope.launch {
            prefsRepo.setSoundEnabled(!currentSettings.soundEnabled)
        }
    }

    private fun refreshPredictions() {
        predictionJob?.cancel()
        if (!currentSettings.showSuggestions || currentSettings.incognitoMode) {
            if (predictions.isNotEmpty()) {
                predictions = emptyList()
            }
            return
        }
        val before = currentInputConnection?.getTextBeforeCursor(40, 0)?.toString().orEmpty()
        val snap = currentSettings
        predictionJob = lifecycleScope.launch {
            delay(28L)
            val result = withContext(Dispatchers.Default) {
                predictionEngine.predict(
                    beforeCursor = before,
                    maxResults = 3,
                    enableEmojiSuggestions = snap.emojiSuggestionsEnabled,
                    enableInlineCalculator = snap.inlineCalculatorEnabled,
                    enableTextShortcuts = snap.textShortcutsEnabled,
                )
            }
            if (predictions != result.suggestions) {
                predictions = result.suggestions
            }
        }
    }

    private fun handleSuggestionTap(word: String) {
        val ic = currentInputConnection ?: return
        val before = ic.getTextBeforeCursor(40, 0)?.toString().orEmpty()
        val activeLen = predictionEngine.replacementLength(before, word)
        val appendSpace = !word.endsWith(" ")

        ic.beginBatchEdit()
        if (activeLen > 0) {
            ic.deleteSurroundingText(activeLen, 0)
        }
        ic.commitText(if (appendSpace) "\$word " else word, 1)
        ic.endBatchEdit()

        predictionEngine.recordWordUsage(word)
        triggerFeedback(KeyAudioKind.LETTER)
        recordKeystroke(word.length + 1)
        if (shiftMode == ShiftState.ONCE) {
            shiftMode = ShiftState.OFF
        }
        updateAutoCapitalization()
        refreshPredictions()
    }

    private fun togglePredictions() {
        val next = !currentSettings.showSuggestions
        currentSettings = currentSettings.copy(showSuggestions = next)
        refreshPredictions()
        lifecycleScope.launch {
            prefsRepo.setShowSuggestions(next)
        }
    }

    private fun toggleToolbarCollapsed() {
        val next = !currentSettings.toolbarCollapsed
        currentSettings = currentSettings.copy(toolbarCollapsed = next)
        lifecycleScope.launch {
            prefsRepo.setToolbarCollapsed(next)
        }
    }

    private fun cycleSoundProfile() {
        val profiles = SoundProfile.entries
        val nextIndex = (profiles.indexOf(currentSettings.soundProfile) + 1) % profiles.size
        val nextProfile = profiles[nextIndex]
        val nextEnabled = nextProfile != SoundProfile.SILENT
        currentSettings = currentSettings.copy(soundProfile = nextProfile, soundEnabled = nextEnabled)
        if (nextEnabled) {
            soundEngine.play(nextProfile, KeyAudioKind.LETTER, currentSettings.volume, enabled = true)
        }
        lifecycleScope.launch {
            prefsRepo.setSoundProfile(nextProfile)
            prefsRepo.setSoundEnabled(nextEnabled)
        }
    }

    private fun openAppSettings() {
        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
        startActivity(intent)
    }

    private fun startVoiceTyping() {
        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak to type")
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        val launched = runCatching {
            startActivity(intent)
        }.isSuccess
        if (!launched) {
            Toast.makeText(this, "Voice typing is not available on this device", Toast.LENGTH_SHORT).show()
        }
    }

    private fun recordRecentEmoji(emoji: String) {
        lifecycleScope.launch {
            prefsRepo.recordRecentEmoji(emoji)
        }
    }
}
`,
  },
];

