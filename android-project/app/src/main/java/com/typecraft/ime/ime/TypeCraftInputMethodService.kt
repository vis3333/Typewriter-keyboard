package com.typecraft.ime.ime

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.os.SystemClock
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.text.InputType
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.widget.Toast
import androidx.core.content.ContextCompat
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
import com.typecraft.ime.data.MediaCatalog
import com.typecraft.ime.data.MediaStickerItem
import com.typecraft.ime.data.SoundProfile
import com.typecraft.ime.haptics.HapticFeedbackManager
import com.typecraft.ime.haptics.HapticKind
import com.typecraft.ime.model.EnterActionType
import com.typecraft.ime.model.KeyboardLayer
import com.typecraft.ime.model.ShiftMode
import com.typecraft.ime.model.ShiftState
import com.typecraft.ime.model.ToolbarDrawer
import com.typecraft.ime.nlp.DictationTone
import com.typecraft.ime.nlp.PredictionEngine
import com.typecraft.ime.nlp.VoiceCommandResult
import com.typecraft.ime.nlp.VoiceDictationManager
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
    private lateinit var voiceDictationManager: VoiceDictationManager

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
    private var isVoiceListening by mutableStateOf(false)
    private var voicePartialText by mutableStateOf("")
    private var writingAssistPreview by mutableStateOf("")
    private var activeAppPackage by mutableStateOf<String?>(null)
    private var isDarkScreen by mutableStateOf(false)

    private val keystrokeTimestamps = ArrayDeque<Long>()

    private var lastShiftTapMs = 0L
    private var lastSpaceTapMs = 0L
    private var backspaceJob: Job? = null
    private var predictionJob: Job? = null

    override fun onCreate() {
        super.onCreate()
        updateScreenDarkMode(resources.configuration)
        soundEngine = MechanicalSoundEngine(this)
        hapticManager = HapticFeedbackManager(this)
        clipboardHistoryManager = ClipboardHistoryManager(
            context = this,
            isIncognito = { currentSettings.incognitoMode },
        )
        clipboardHistoryManager.start()
        voiceDictationManager = VoiceDictationManager(
            context = this,
            onCleanedText = { text -> commitVoiceText(text) },
            onStateChange = { listening ->
                isVoiceListening = listening
                if (!listening) voicePartialText = ""
            },
            onPartialText = { partial -> voicePartialText = partial },
            onVoiceCommand = { cmd -> handleVoiceCommand(cmd) },
        )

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
                    onDrawerChange = { nextDrawer ->
                        activeDrawer = nextDrawer
                        if (nextDrawer == ToolbarDrawer.ASSIST) {
                            refreshWritingAssistPreview()
                        }
                    },
                    uiResetToken = uiResetToken,
                    shiftMode = shiftMode,
                    enterActionType = enterActionType,
                    wpm = liveWpm,
                    predictions = predictions,
                    isVoiceListening = isVoiceListening,
                    voicePartialText = voicePartialText,
                    writingAssistPreview = writingAssistPreview,
                    activeAppPackage = activeAppPackage,
                    isDarkScreen = isDarkScreen,
                    clipboardItems = clipboardHistoryManager.items,
                    onKeyFeedback = { audioKind -> triggerFeedback(audioKind) },
                    onCommitText = { text -> handleCommitText(text) },
                    onPredictionSelected = { word -> handleSuggestionTap(word) },
                    onTogglePredictions = { togglePredictions() },
                    onToggleToolbarCollapsed = { toggleToolbarCollapsed() },
                    onCycleSoundProfile = { cycleSoundProfile() },
                    onOpenAppSettings = { openAppSettings() },
                    onStartVoiceTyping = { startVoiceTyping() },
                    onStopVoiceTyping = { voiceDictationManager.stop() },
                    onToggleHandsFreeVoice = { toggleHandsFreeVoice() },
                    onRecordRecentEmoji = { emoji -> recordRecentEmoji(emoji) },
                    onCommitMedia = { item -> handleCommitMedia(item) },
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
                    onSwipeWord = { letters -> handleSwipeWord(letters) },
                    onApplyWritingAssist = { action -> applyWritingAssist(action) },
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
        activeAppPackage = info?.packageName
        updateScreenDarkMode(resources.configuration)
        clipboardHistoryManager.start()
        enterActionType = EnterActionType.fromEditorInfo(info)
        resetToPrimaryAlphabetScreen()

        // Prime ShiftState.ONCE when at sentence start / empty field; otherwise ShiftState.OFF
        val ic = currentInputConnection
        val capsMode = ic?.getCursorCapsMode(info?.inputType ?: 0) ?: 0
        val before = ic?.getTextBeforeCursor(3, 0)?.toString().orEmpty()
        val atSentenceStart = capsMode != 0 ||
            before.isEmpty() ||
            before.endsWith("\n") ||
            Regex("[.!?]\\s+$").containsMatchIn(before)

        shiftMode = if (currentSettings.autoCapitalize && atSentenceStart) {
            ShiftState.ONCE
        } else {
            ShiftState.OFF
        }
        refreshPredictions()
    }

    override fun onFinishInputView(finishingInput: Boolean) {
        stopAcceleratingBackspace()
        voiceDictationManager.stop()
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
        if (activeDrawer == ToolbarDrawer.ASSIST) {
            refreshWritingAssistPreview()
        }
        refreshPredictions()
    }

    override fun onDestroy() {
        stopAcceleratingBackspace()
        voiceDictationManager.stop()
        predictionJob?.cancel()
        predictionJob = null
        clipboardHistoryManager.stop()
        soundEngine.release()
        super.onDestroy()
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        updateScreenDarkMode(newConfig)
    }

    private fun updateScreenDarkMode(config: Configuration) {
        isDarkScreen = (config.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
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
        // Safe auto-correction on Space for known typos and clear distance-1 mistakes
        if (currentSettings.autoCorrect && !currentSettings.incognitoMode) {
            val beforeCursor = ic.getTextBeforeCursor(40, 0)?.toString().orEmpty()
            val fix = predictionEngine.findAutoCorrection(beforeCursor)
            val prefixLen = predictionEngine.activePrefixLength(beforeCursor)
            if (fix != null && prefixLen > 0) {
                ic.beginBatchEdit()
                ic.deleteSurroundingText(prefixLen, 0)
                ic.commitText("$fix ", 1)
                ic.endBatchEdit()
                predictionEngine.recordWordUsage(fix)
                lastSpaceTapMs = now
                recordKeystroke(fix.length + 1)
                updateAutoCapitalization()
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
                    ic.commitText("\n", 1)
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
            before.endsWith("\n") ||
            Regex("[.!?]\\s+$").containsMatchIn(before)

        if (shouldCap && shiftMode == ShiftState.OFF) {
            shiftMode = ShiftState.ONCE
        }
    }

    private fun refreshWritingAssistPreview() {
        val ic = currentInputConnection ?: run {
            writingAssistPreview = ""
            return
        }
        val selected = ic.getSelectedText(0)?.toString()?.trim().orEmpty()
        if (selected.isNotEmpty()) {
            writingAssistPreview = selected
            return
        }
        val before = ic.getTextBeforeCursor(200, 0)?.toString().orEmpty()
        val after = ic.getTextAfterCursor(100, 0)?.toString().orEmpty()
        writingAssistPreview = (before + after).trim()
    }

    private fun handleSwipeWord(letters: List<String>) {
        if (!currentSettings.swipeTypingEnabled || activeLayer != KeyboardLayer.ALPHABET) return
        val ic = currentInputConnection ?: return
        val candidates = predictionEngine.decodeSwipeCandidates(letters, limit = 3)
        val rawWord = candidates.firstOrNull() ?: return

        val cased = when (shiftMode) {
            ShiftState.CAPS_LOCK -> rawWord.uppercase()
            ShiftState.ONCE -> rawWord.replaceFirstChar { it.uppercase() }
            else -> rawWord
        }
        val before = ic.getTextBeforeCursor(2, 0)?.toString().orEmpty()
        val leadingSpace = if (before.isNotEmpty() && !before.last().isWhitespace()) " " else ""

        ic.commitText("$leadingSpace$cased ", 1)
        predictionEngine.recordWordUsage(rawWord)
        triggerFeedback(KeyAudioKind.SPACE)
        recordKeystroke(cased.length + 1)
        if (shiftMode == ShiftState.ONCE) {
            shiftMode = ShiftState.OFF
        }
        updateAutoCapitalization()
        refreshPredictions()
    }

    private fun applyWritingAssist(action: String) {
        val ic = currentInputConnection ?: return
        val selected = ic.getSelectedText(0)?.toString().orEmpty()
        if (selected.isNotEmpty()) {
            val transformed = WritingAssistEngine.apply(selected, action)
            ic.commitText(transformed, 1)
            recordKeystroke(transformed.length)
        } else {
            val before = ic.getTextBeforeCursor(400, 0)?.toString().orEmpty()
            val after = ic.getTextAfterCursor(100, 0)?.toString().orEmpty()
            val full = before + after
            if (full.isBlank()) return
            val transformed = WritingAssistEngine.apply(full, action)
            ic.beginBatchEdit()
            ic.deleteSurroundingText(before.length, after.length)
            ic.commitText(transformed, 1)
            ic.endBatchEdit()
            recordKeystroke(transformed.length)
        }
        updateAutoCapitalization()
        refreshWritingAssistPreview()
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
                "handsFreeVoiceEnabled" -> prefsRepo.setHandsFreeVoiceEnabled(value as Boolean)
                "aiPredictionsEnabled" -> prefsRepo.setAiPredictionsEnabled(value as Boolean)
                "aiWritingAssistEnabled" -> prefsRepo.setAiWritingAssistEnabled(value as Boolean)
                "emojiSuggestionsEnabled" -> prefsRepo.setEmojiSuggestionsEnabled(value as Boolean)
                "smartWritingEnabled" -> prefsRepo.setSmartWritingEnabled(value as Boolean)
                "inlineCalculatorEnabled" -> prefsRepo.setInlineCalculatorEnabled(value as Boolean)
                "textShortcutsEnabled" -> prefsRepo.setTextShortcutsEnabled(value as Boolean)
                "reduceMotionEnabled" -> prefsRepo.setReduceMotionEnabled(value as Boolean)
                "swipeTypingEnabled" -> prefsRepo.setSwipeTypingEnabled(value as Boolean)
                "dynamicThemeEnabled" -> prefsRepo.setDynamicThemeEnabled(value as Boolean)
                "commaLongPressEnabled" -> prefsRepo.setCommaLongPressEnabled(value as Boolean)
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
            prefsRepo.setDynamicThemeEnabled(false)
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
        ic.commitText(if (appendSpace) "$word " else word, 1)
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
        if (isVoiceListening) {
            voiceDictationManager.stop()
            return
        }
        val hasPermission = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO,
        ) == PackageManager.PERMISSION_GRANTED
        if (!hasPermission) {
            Toast.makeText(this, "Allow Microphone permission in TypeCraft settings", Toast.LENGTH_LONG).show()
            val permIntent = Intent(this, MainActivity::class.java).apply {
                putExtra(MainActivity.EXTRA_REQUEST_MIC, true)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            }
            startActivity(permIntent)
            return
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            val fallbackIntent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak to type")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            val launched = runCatching { startActivity(fallbackIntent) }.isSuccess
            if (!launched) {
                Toast.makeText(this, "Voice recognition is not available on this device", Toast.LENGTH_SHORT).show()
            }
            return
        }
        voiceDictationManager.startListening(
            tone = DictationTone.NATURAL,
            languageTag = "en-IN",
            handsFree = currentSettings.handsFreeVoiceEnabled,
        )
    }

    private fun toggleHandsFreeVoice() {
        val next = !currentSettings.handsFreeVoiceEnabled
        lifecycleScope.launch {
            prefsRepo.setHandsFreeVoiceEnabled(next)
        }
        if (isVoiceListening) {
            voiceDictationManager.startListening(
                tone = DictationTone.NATURAL,
                languageTag = "en-IN",
                handsFree = next,
            )
        }
    }

    private fun commitVoiceText(text: String) {
        val ic = currentInputConnection ?: return
        val before = ic.getTextBeforeCursor(2, 0)?.toString().orEmpty()
        val prefix = if (before.isNotEmpty() && !before.last().isWhitespace()) " " else ""
        ic.commitText("$prefix$text ", 1)
        recordKeystroke(text.length)
        refreshPredictions()
    }

    private fun handleVoiceCommand(cmd: VoiceCommandResult) {
        when (cmd) {
            VoiceCommandResult.StopListening -> Toast.makeText(this, "Hands-free paused", Toast.LENGTH_SHORT).show()
            VoiceCommandResult.NewLine -> currentInputConnection?.commitText("\n", 1)
            VoiceCommandResult.NewParagraph -> currentInputConnection?.commitText("\n\n", 1)
            VoiceCommandResult.DeleteLastWord -> deletePrecedingWord()
            VoiceCommandResult.ClearAll -> {
                currentInputConnection?.performContextMenuAction(android.R.id.selectAll)
                currentInputConnection?.commitText("", 1)
            }
            VoiceCommandResult.Send -> handleEnterAction()
            is VoiceCommandResult.Text -> commitVoiceText(cmd.value)
        }
    }

    private fun recordRecentEmoji(emoji: String) {
        lifecycleScope.launch {
            prefsRepo.recordRecentEmoji(emoji)
        }
    }

    private fun handleCommitMedia(item: MediaStickerItem) {
        val ic = currentInputConnection ?: return
        lifecycleScope.launch {
            prefsRepo.recordRecentMediaId(item.id)
            val sentRich = withContext(Dispatchers.IO) {
                MediaCatalog.commitMediaToEditor(
                    context = this@TypeCraftInputMethodService,
                    ic = ic,
                    editorInfo = currentInputEditorInfo,
                    item = item,
                )
            }
            if (sentRich) {
                recordKeystroke(2)
            }
        }
    }
}
