package com.typecraft.ime.ui.companion

import android.app.Application
import android.content.Context
import android.net.Uri
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.typecraft.ime.TypeCraftApp
import com.typecraft.ime.data.KeyboardSettings
import com.typecraft.ime.data.MediaCatalog
import com.typecraft.ime.data.MediaKind
import com.typecraft.ime.data.MediaStickerItem
import com.typecraft.ime.data.SoundProfile
import com.typecraft.ime.data.ThemeId
import com.typecraft.ime.theme.KeyboardThemeSpec
import com.typecraft.ime.theme.KeyboardThemes
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class ImeSetupStatus(
    val isEnabled: Boolean = false,
    val isSelected: Boolean = false,
)

class CompanionViewModel(application: Application) : AndroidViewModel(application) {

    private val prefsRepo = (application as TypeCraftApp).preferencesRepository

    val settings: StateFlow<KeyboardSettings> = prefsRepo.settingsFlow.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = KeyboardSettings(),
    )

    private val _imeStatus = MutableStateFlow(ImeSetupStatus())
    val imeStatus: StateFlow<ImeSetupStatus> = _imeStatus.asStateFlow()

    init {
        refreshImeStatus()
    }

    fun refreshImeStatus() {
        val app = getApplication<Application>()
        val imm = app.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        val pkg = app.packageName
        val enabled = imm.enabledInputMethodList.any { it.packageName == pkg }
        val defaultIme = Settings.Secure.getString(
            app.contentResolver,
            Settings.Secure.DEFAULT_INPUT_METHOD,
        ).orEmpty()
        val selected = defaultIme.startsWith("$pkg/")
        _imeStatus.value = ImeSetupStatus(isEnabled = enabled, isSelected = selected)
    }

    fun setTheme(themeId: ThemeId) = viewModelScope.launch {
        prefsRepo.setDynamicThemeEnabled(false)
        prefsRepo.setTheme(themeId)
    }
    fun setSkinId(skinId: String) = viewModelScope.launch {
        prefsRepo.setDynamicThemeEnabled(false)
        prefsRepo.setSkinId(skinId)
    }
    fun setDynamicThemeEnabled(enabled: Boolean) = viewModelScope.launch {
        prefsRepo.setDynamicThemeEnabled(enabled)
    }
    fun setSoundProfile(profile: SoundProfile) = viewModelScope.launch { prefsRepo.setSoundProfile(profile) }
    fun setSoundEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setSoundEnabled(enabled) }
    fun setVolume(volume: Float) = viewModelScope.launch { prefsRepo.setVolume(volume) }
    fun setHapticEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setHapticEnabled(enabled) }
    fun setHapticStrength(strength: Float) = viewModelScope.launch { prefsRepo.setHapticStrength(strength) }
    fun setKeyHeightDp(heightDp: Int) = viewModelScope.launch { prefsRepo.setKeyHeightDp(heightDp) }
    fun setShowKeyPopup(show: Boolean) = viewModelScope.launch { prefsRepo.setShowKeyPopup(show) }
    fun setShowAltHints(show: Boolean) = viewModelScope.launch { prefsRepo.setShowAltHints(show) }
    fun setShowNumberRow(show: Boolean) = viewModelScope.launch { prefsRepo.setShowNumberRow(show) }
    fun setShowSuggestions(enabled: Boolean) = viewModelScope.launch { prefsRepo.setShowSuggestions(enabled) }
    fun setSpellCheckEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setSpellCheckEnabled(enabled) }
    fun setAutoCorrect(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAutoCorrect(enabled) }
    fun setAutoCapitalize(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAutoCapitalize(enabled) }
    fun setDoubleSpacePeriod(enabled: Boolean) = viewModelScope.launch { prefsRepo.setDoubleSpacePeriod(enabled) }
    fun setAutoSpaceAfterPunctuation(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAutoSpaceAfterPunctuation(enabled) }
    fun setEmojiButtonEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setEmojiButtonEnabled(enabled) }
    fun setCursorScrubEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setCursorScrubEnabled(enabled) }
    fun setSwipeTypingEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setSwipeTypingEnabled(enabled) }
    fun setIncognitoMode(enabled: Boolean) = viewModelScope.launch { prefsRepo.setIncognitoMode(enabled) }
    fun setToolbarCollapsed(collapsed: Boolean) = viewModelScope.launch { prefsRepo.setToolbarCollapsed(collapsed) }
    fun setVoiceButtonEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setVoiceButtonEnabled(enabled) }
    fun setHandsFreeVoiceEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setHandsFreeVoiceEnabled(enabled) }
    fun setAiPredictionsEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAiPredictionsEnabled(enabled) }
    fun setAiWritingAssistEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAiWritingAssistEnabled(enabled) }
    fun setEmojiSuggestionsEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setEmojiSuggestionsEnabled(enabled) }
    fun setSmartWritingEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setSmartWritingEnabled(enabled) }
    fun setInlineCalculatorEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setInlineCalculatorEnabled(enabled) }
    fun setTextShortcutsEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setTextShortcutsEnabled(enabled) }
    fun setReduceMotionEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setReduceMotionEnabled(enabled) }
    fun setCommaLongPressEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setCommaLongPressEnabled(enabled) }

    fun saveCustomTheme(theme: KeyboardThemeSpec) = viewModelScope.launch {
        val current = KeyboardThemes.parseCustomThemes(settings.value.customThemesSerialized)
            .filterNot { it.id == theme.id }
        val updated = listOf(theme) + current
        prefsRepo.setCustomThemesSerialized(KeyboardThemes.serializeCustomThemes(updated))
        prefsRepo.setSkinId(theme.id)
    }

    fun autoGenerateAndApplyTheme() = viewModelScope.launch {
        val generated = KeyboardThemes.generateRandomTheme()
        val current = KeyboardThemes.parseCustomThemes(settings.value.customThemesSerialized)
            .filterNot { it.id == generated.id }
        val updated = listOf(generated) + current
        prefsRepo.setCustomThemesSerialized(KeyboardThemes.serializeCustomThemes(updated))
        prefsRepo.setSkinId(generated.id)
    }

    fun deleteCustomTheme(id: String) = viewModelScope.launch {
        val updated = KeyboardThemes.parseCustomThemes(settings.value.customThemesSerialized)
            .filterNot { it.id == id }
        prefsRepo.setCustomThemesSerialized(KeyboardThemes.serializeCustomThemes(updated))
        if (settings.value.skinId == id) {
            prefsRepo.setSkinId("olivetti")
        }
    }

    fun importCustomMedia(
        context: Context,
        uri: Uri,
        title: String,
        tags: String,
        kind: MediaKind,
        onResult: (Boolean) -> Unit = {},
    ) = viewModelScope.launch {
        val created = MediaCatalog.copyPickedMediaToInternal(context, uri, title, tags, kind)
        if (created == null) {
            onResult(false)
            return@launch
        }
        val current = MediaCatalog.parseCustom(settings.value.customMediaSerialized)
        val updated = listOf(created) + current.filterNot { it.id == created.id }
        prefsRepo.setCustomMediaSerialized(MediaCatalog.serializeCustom(updated))
        onResult(true)
    }

    fun createQuickSticker(title: String, emoji: String, tags: String, kind: MediaKind) =
        viewModelScope.launch {
            val cleanTitle = title.trim().ifEmpty { if (kind == MediaKind.GIF) "My GIF" else "My Sticker" }
            val created = MediaStickerItem(
                id = "custom_${System.currentTimeMillis()}",
                kind = kind,
                title = cleanTitle.take(28),
                emoji = emoji.trim().ifEmpty { "✨" }.take(4),
                caption = cleanTitle.take(12).uppercase(),
                tags = tags.trim().lowercase().ifEmpty { cleanTitle.lowercase() },
                bgHex = 0xFFFAF8F5,
                accentHex = 0xFFB92B27,
                pack = "Custom",
                isCustom = true,
            )
            val current = MediaCatalog.parseCustom(settings.value.customMediaSerialized)
            val updated = listOf(created) + current.filterNot { it.id == created.id }
            prefsRepo.setCustomMediaSerialized(MediaCatalog.serializeCustom(updated))
        }

    fun deleteCustomMedia(id: String) = viewModelScope.launch {
        val current = MediaCatalog.parseCustom(settings.value.customMediaSerialized)
        val removed = current.firstOrNull { it.id == id }
        removed?.localFilePath?.let { path ->
            runCatching { java.io.File(path).delete() }
        }
        val updated = current.filterNot { it.id == id }
        prefsRepo.setCustomMediaSerialized(MediaCatalog.serializeCustom(updated))
    }
}
