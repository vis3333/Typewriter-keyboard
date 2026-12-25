package com.typecraft.ime.ime

import android.content.ClipboardManager
import android.content.Context
import android.os.SystemClock
import android.text.InputType
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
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
import com.typecraft.ime.data.KeyboardSettings
import com.typecraft.ime.data.ThemeId
import com.typecraft.ime.haptics.HapticFeedbackManager
import com.typecraft.ime.haptics.HapticKind
import com.typecraft.ime.model.ClipboardEntry
import com.typecraft.ime.model.EnterActionType
import com.typecraft.ime.model.ShiftMode
import com.typecraft.ime.ui.keyboard.TypeCraftKeyboardView
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

class TypeCraftInputMethodService : LifecycleInputMethodService() {

    private lateinit var soundEngine: MechanicalSoundEngine
    private lateinit var hapticManager: HapticFeedbackManager
    private lateinit var clipboardManager: ClipboardManager

    private val prefsRepo by lazy { (application as TypeCraftApp).preferencesRepository }

    private var currentSettings by mutableStateOf(KeyboardSettings())
    private var enterActionType by mutableStateOf(EnterActionType.NEWLINE)
    private var shiftMode by mutableStateOf(ShiftMode.NORMAL)
    private var liveWpm by mutableIntStateOf(0)

    private val clipboardHistory = mutableStateListOf<ClipboardEntry>()
    private val keystrokeTimestamps = ArrayDeque<Long>()

    private var lastShiftTapMs = 0L
    private var lastSpaceTapMs = 0L
    private var backspaceJob: Job? = null
    private var clipSeqId = 0L

    private val clipListener = ClipboardManager.OnPrimaryClipChangedListener {
        captureClipboardItem()
    }

    override fun onCreate() {
        super.onCreate()
        soundEngine = MechanicalSoundEngine(this)
        hapticManager = HapticFeedbackManager(this)
        clipboardManager = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        clipboardManager.addPrimaryClipChangedListener(clipListener)
        captureClipboardItem()

        lifecycleScope.launch {
            currentSettings = prefsRepo.settingsFlow.first()
            prefsRepo.settingsFlow.collect { updated ->
                currentSettings = updated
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
                    shiftMode = shiftMode,
                    enterActionType = enterActionType,
                    wpm = liveWpm,
                    clipboardItems = clipboardHistory,
                    onKeyFeedback = { audioKind -> triggerFeedback(audioKind) },
                    onCommitText = { text -> handleCommitText(text) },
                    onShiftTap = { handleShiftTap() },
                    onBackspacePress = { deleteSingleCharacter() },
                    onStartContinuousBackspace = { startAcceleratingBackspace() },
                    onStopContinuousBackspace = { stopAcceleratingBackspace() },
                    onSpaceTap = { handleSpaceTap() },
                    onCursorScrub = { steps -> moveCursorBy(steps) },
                    onEnterPress = { handleEnterAction() },
                    onSelectTheme = { theme -> selectTheme(theme) },
                    onToggleMute = { toggleMute() },
                    onClearClipboard = { clipboardHistory.clear() },
                )
            }
        }
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        enterActionType = EnterActionType.fromEditorInfo(info)
        updateAutoCapitalization()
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
        if (shiftMode != ShiftMode.CAPS_LOCK) {
            updateAutoCapitalization()
        }
    }

    override fun onDestroy() {
        stopAcceleratingBackspace()
        clipboardManager.removePrimaryClipChangedListener(clipListener)
        soundEngine.release()
        super.onDestroy()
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

        if (shiftMode == ShiftMode.SINGLE) {
            shiftMode = ShiftMode.NORMAL
        }
        updateAutoCapitalization()
    }

    private fun handleShiftTap() {
        val now = SystemClock.elapsedRealtime()
        if (now - lastShiftTapMs < 320L) {
            shiftMode = ShiftMode.CAPS_LOCK
            lastShiftTapMs = 0L
            return
        }
        lastShiftTapMs = now
        shiftMode = when (shiftMode) {
            ShiftMode.NORMAL -> ShiftMode.SINGLE
            ShiftMode.SINGLE, ShiftMode.CAPS_LOCK -> ShiftMode.NORMAL
        }
    }

    private fun handleSpaceTap() {
        val ic = currentInputConnection ?: return
        val now = SystemClock.elapsedRealtime()
        if (currentSettings.doubleSpacePeriod && now - lastSpaceTapMs < 300L) {
            val before = ic.getTextBeforeCursor(2, 0)?.toString() ?: ""
            if (before.endsWith(" ") && before.length >= 2 && before[before.length - 2].isLetterOrDigit()) {
                ic.deleteSurroundingText(1, 0)
                ic.commitText(". ", 1)
                lastSpaceTapMs = 0L
                updateAutoCapitalization()
                return
            }
        }
        lastSpaceTapMs = now
        ic.commitText(" ", 1)
        recordKeystroke(1)
        updateAutoCapitalization()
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
        hapticManager.perform(HapticKind.CLICK, currentSettings.hapticEnabled, currentSettings.hapticStrength * 0.45f)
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
            }
        }
    }

    private fun updateAutoCapitalization() {
        if (!currentSettings.autoCapitalize || shiftMode == ShiftMode.CAPS_LOCK) return
        val ic = currentInputConnection ?: return
        val caps = ic.getCursorCapsMode(InputType.TYPE_TEXT_FLAG_CAP_SENTENCES)
        val before = ic.getTextBeforeCursor(3, 0)?.toString() ?: ""
        val shouldCap = caps != 0 ||
            before.isEmpty() ||
            before.endsWith("\n") ||
            Regex("[.!?]\\s+$").containsMatchIn(before)

        if (shouldCap && shiftMode == ShiftMode.NORMAL) {
            shiftMode = ShiftMode.SINGLE
        }
    }

    private fun captureClipboardItem() {
        val clip = clipboardManager.primaryClip ?: return
        if (clip.itemCount == 0) return
        val text = clip.getItemAt(0).coerceToText(this)?.toString()?.trim().orEmpty()
        if (text.isEmpty()) return

        clipboardHistory.removeAll { it.text == text }
        clipboardHistory.add(0, ClipboardEntry(id = ++clipSeqId, text = text, timestampMs = System.currentTimeMillis()))
        while (clipboardHistory.size > 10) {
            clipboardHistory.removeAt(clipboardHistory.lastIndex)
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

    private fun selectTheme(themeId: ThemeId) {
        lifecycleScope.launch {
            prefsRepo.setTheme(themeId)
        }
    }

    private fun toggleMute() {
        lifecycleScope.launch {
            prefsRepo.setSoundEnabled(!currentSettings.soundEnabled)
        }
    }
}
