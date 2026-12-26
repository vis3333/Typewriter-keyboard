import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowBigUp,
  ArrowBigUpDash,
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  ClipboardList,
  CornerDownLeft,
  Delete,
  EyeOff,
  Maximize2,
  Mic,
  MicOff,
  Move,
  Palette,
  Redo2,
  Search,
  Send,
  Settings,
  Smile,
  Sparkles,
  Undo2,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import {
  ACCENT_ALTERNATES,
  EXTENDED_ROWS,
  EnterActionType,
  KeyMotionEffect,
  KeyboardDisplayMode,
  KeyboardLayoutVariant,
  KeyboardMode,
  KeyboardThemeSpec,
  KeysCafeEffect,
  LETTER_LAYOUTS,
  NUMBER_ROW,
  NUMPAD_ROWS,
  SKIN_CATEGORIES,
  SYMBOL_ROWS,
  ShiftMode,
  SkinCategory,
} from '../data/keyboardData';
import { KeyAudioKind, SwitchProfileId, soundEngine } from '../engine/mechanicalAudio';
import { triggerHaptic } from '../engine/haptics';
import { MediaItem } from '../data/mediaLibrary';
import {
  DictationTone,
  SecondaryLanguage,
  SpellCheckIssue,
  SuggestionItem,
  TextShortcut,
  WritingAssistAction,
  cleanDictatedTranscript,
  decodeSwipePath,
  detectClipboardChipKind,
  parseVoiceCommand,
  getWordSuggestions,
} from '../engine/textIntelligence';
import { AiAssistMode, fetchAiCleanupDictation, fetchAiPredictions } from '../engine/aiClient';
import {
  ClipboardItem,
  EmojiKaomojiPanel,
  KeyboardSettingsPanel,
  KeyboardSettingsState,
  TextEditingPad,
  WritingAssistPanel,
} from './KeyboardPanels';
import { MechanicalKeycap } from './MechanicalKeycap';

export interface TypeCraftKeyboardProps {
  theme: KeyboardThemeSpec;
  allSkins: KeyboardThemeSpec[];
  dynamicAppLabel?: string;
  onThemeChange: (id: string) => void;
  soundProfile: SwitchProfileId;
  onCycleSoundProfile?: () => void;
  volume: number;
  hapticStrength: number;
  settings: KeyboardSettingsState;
  onUpdateSetting: <K extends keyof KeyboardSettingsState>(
    key: K,
    val: KeyboardSettingsState[K],
  ) => void;
  swipeTrailWidth: number;
  swipeTrailColor: string;
  effectOverride: KeysCafeEffect | 'theme';
  motionOverride: KeyMotionEffect | 'theme';
  enterAction: EnterActionType;
  whisperMode: boolean;
  dictationTone: DictationTone;
  secondaryLang: SecondaryLanguage;
  onCycleLanguage: () => void;
  personalDictionary: string[];
  wordFrequencies?: Record<string, number>;
  onLearnWord?: (word: string) => void;
  wpm: number;
  currentText: string;
  cursorPos: number;
  spellIssues: SpellCheckIssue[];
  onFixSpelling: (issue: SpellCheckIssue) => void;
  clipboardItems: ClipboardItem[];
  onTogglePinClip: (id: string) => void;
  onDeleteClip: (id: string) => void;
  onClearUnpinnedClips: () => void;
  onApplyWritingAssist: (action: WritingAssistAction) => void;
  onApplyAiAssist: (mode: AiAssistMode) => void;
  onGenerateSmartReplies: () => void;
  onTranslateAi: (lang: string) => void;
  aiLoading: boolean;
  aiError: string | null;
  smartReplies: string[];
  recentEmojis: string[];
  onRecordRecentEmoji: (emoji: string) => void;
  onPickMedia?: (item: MediaItem) => void;
  customMedia?: MediaItem[];
  recentMedia?: MediaItem[];
  onAddCustomMedia?: (item: MediaItem) => void;
  onDeleteCustomMedia?: (id: string) => void;
  textShortcuts: TextShortcut[];
  onCommitText: (text: string) => void;
  onReplaceActiveWord: (word: string, appendSpace?: boolean, replaceLenOverride?: number) => void;
  onBackspace: () => void;
  onMoveCursor: (delta: number) => void;
  onJumpEdge: (edge: 'start' | 'end' | 'up' | 'down') => void;
  onSelectAll: () => void;
  onCopySelection: () => void;
  onCutSelection: () => void;
  onPasteClipboard: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onEnterAction: () => void;
  onNotify: (msg: string) => void;
  onOpenStudio?: () => void;
  onTypoBackspaced?: (char: string) => void;
  shouldAutoCap: boolean;
}

type DrawerMode = 'none' | 'themes' | 'clipboard' | 'emoji' | 'assist' | 'edit' | 'settings';

interface TrailPoint {
  x: number;
  y: number;
}

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function TypeCraftKeyboard({
  theme,
  allSkins,
  dynamicAppLabel,
  onThemeChange,
  soundProfile,
  onCycleSoundProfile,
  volume,
  hapticStrength,
  settings,
  onUpdateSetting,
  swipeTrailWidth,
  swipeTrailColor,
  effectOverride,
  motionOverride,
  enterAction,
  whisperMode,
  dictationTone,
  secondaryLang,
  onCycleLanguage,
  personalDictionary,
  wordFrequencies,
  onLearnWord,
  wpm,
  currentText,
  cursorPos,
  spellIssues,
  onFixSpelling,
  clipboardItems,
  onClearUnpinnedClips,
  onApplyWritingAssist,
  onApplyAiAssist,
  onGenerateSmartReplies,
  onTranslateAi,
  aiLoading,
  aiError,
  smartReplies,
  recentEmojis,
  onRecordRecentEmoji,
  onPickMedia,
  customMedia,
  recentMedia,
  onAddCustomMedia,
  onDeleteCustomMedia,
  textShortcuts,
  onCommitText,
  onReplaceActiveWord,
  onBackspace,
  onMoveCursor,
  onJumpEdge,
  onSelectAll,
  onCopySelection,
  onCutSelection,
  onPasteClipboard,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onEnterAction,
  onNotify,
  onOpenStudio,
  onTypoBackspaced,
  shouldAutoCap,
}: TypeCraftKeyboardProps) {
  const [mode, setMode] = useState<KeyboardMode>('letters');
  const [shiftMode, setShiftMode] = useState<ShiftMode>(settings.autoCapitalize ? 'single' : 'normal');
  const [drawerOpen, setDrawerOpen] = useState<DrawerMode>('none');
  const [themeCategoryFilter, setThemeCategoryFilter] = useState<'All' | SkinCategory>('All');
  const [themeSearch, setThemeSearch] = useState('');
  const [isScrubbingSpace, setIsScrubbingSpace] = useState(false);
  const [spacePressed, setSpacePressed] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [aiPredictions, setAiPredictions] = useState<string[]>([]);
  const [trailPoints, setTrailPoints] = useState<TrailPoint[]>([]);
  const [swipePreview, setSwipePreview] = useState<string | null>(null);

  const lastShiftTapRef = useRef<number>(0);
  const lastSpaceTapRef = useRef<number>(0);
  const lastAutoCapBoundaryRef = useRef<number>(-1);
  const spacePointerStartXRef = useRef<number | null>(null);
  const spaceScrubAccumRef = useRef<number>(0);
  const spaceMovedRef = useRef<boolean>(false);
  const spaceLongPressTimerRef = useRef<number | null>(null);
  const spaceLongPressTriggeredRef = useRef<boolean>(false);
  const backspaceTimerRef = useRef<number | null>(null);
  const backspaceRepeatCountRef = useRef<number>(0);
  const recognitionRef = useRef<ReturnType<() => { stop: () => void }> | null>(null);
  const matrixRef = useRef<HTMLDivElement | null>(null);
  const swipeActiveRef = useRef(false);
  const swipeLettersRef = useRef<string[]>([]);
  const pendingPointRef = useRef<TrailPoint | null>(null);
  const swipeRafRef = useRef<number | null>(null);
  const onBackspaceRef = useRef(onBackspace);
  onBackspaceRef.current = onBackspace;
  const currentTextRef = useRef(currentText);
  currentTextRef.current = currentText;
  const cursorPosRef = useRef(cursorPos);
  cursorPosRef.current = cursorPos;

  const handsFreeWantedRef = useRef<boolean>(false);
  const {
    emojiButtonEnabled,
    voiceButtonEnabled,
    handsFreeVoiceEnabled,
    aiPredictionsEnabled,
    aiWritingAssistEnabled,
    emojiSuggestionsEnabled,
    smartWritingEnabled,
    inlineCalculatorEnabled,
    textShortcutsEnabled,
    reduceMotionEnabled,
    commaLongPressEnabled,
    settingsLongPressKey,
    spaceLongPressAction,
    spellCheckEnabled,
    autoCorrect,
    showSuggestions,
    showNumberRow,
    autoCapitalize,
    doubleSpacePeriod,
    autoSpaceAfterPunctuation,
    showKeyPopup,
    showAltHints,
    soundEnabled,
    hapticEnabled,
    swipeTypingEnabled,
    cursorScrubEnabled,
    incognitoMode,
    highContrast,
    longPressDelayMs,
    keyHeightPx,
    layoutVariant,
    displayMode,
    toolbarCollapsed,
  } = settings;

  // Smart auto-capitalization: triggers once per sentence boundary
  useEffect(() => {
    if (!autoCapitalize || mode !== 'letters' || shiftMode === 'caps') return;
    if (shouldAutoCap && cursorPos !== lastAutoCapBoundaryRef.current) {
      lastAutoCapBoundaryRef.current = cursorPos;
      setShiftMode('single');
    }
  }, [autoCapitalize, shouldAutoCap, cursorPos, mode, shiftMode]);

  const effectiveVolume = whisperMode ? volume * 0.25 : volume;

  const playFeedback = useCallback(
    (kind: KeyAudioKind) => {
      soundEngine.play(soundProfile, kind, effectiveVolume, soundEnabled);
      triggerHaptic(
        kind === 'letter' ? 'click' : 'heavy',
        hapticEnabled,
        whisperMode ? hapticStrength * 0.45 : hapticStrength,
      );
    },
    [soundProfile, effectiveVolume, soundEnabled, hapticEnabled, hapticStrength, whisperMode],
  );

  // Debounced AI next-word / short-phrase continuation (SwiftKey-style)
  useEffect(() => {
    if (!aiPredictionsEnabled || !showSuggestions || incognitoMode || mode === 'numpad') {
      setAiPredictions([]);
      return;
    }
    const before = currentText.slice(0, cursorPos).trim();
    if (before.length < 4) {
      setAiPredictions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      const langLabel = secondaryLang === 'none' ? 'English' : `English + ${secondaryLang.toUpperCase()}`;
      fetchAiPredictions(before.slice(-220), langLabel, controller.signal)
        .then((preds) => setAiPredictions(preds))
        .catch(() => {
          // Keep offline Trie predictions working smoothly if server AI is unavailable
          setAiPredictions([]);
        });
    }, 520);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [aiPredictionsEnabled, showSuggestions, incognitoMode, mode, currentText, cursorPos, secondaryLang]);

  const suggestions: SuggestionItem[] = useMemo(() => {
    if (!showSuggestions || incognitoMode) return [];
    const offline = getWordSuggestions(currentText, cursorPos, personalDictionary, secondaryLang, {
      shortcuts: textShortcutsEnabled ? textShortcuts : [],
      emojiSuggestions: emojiSuggestionsEnabled,
      inlineCalculator: inlineCalculatorEnabled,
      wordFrequencies,
      capitalizeNext: shouldAutoCap,
    });
    if (offline.some((s) => s.source === 'math' || s.source === 'shortcut')) {
      return offline;
    }
    const before = currentText.slice(0, cursorPos);
    const isBetweenWords = before.length === 0 || /[\s.!?,;:\n]$/.test(before);
    // Only blend AI next-word predictions when between words (never overwrite mid-word completions/corrections)
    if (aiPredictionsEnabled && aiPredictions.length > 0 && isBetweenWords) {
      const seen = new Set<string>();
      const merged: SuggestionItem[] = [];
      for (const word of aiPredictions) {
        const clean = word.trim();
        const key = clean.toLowerCase();
        if (clean && !seen.has(key)) {
          seen.add(key);
          merged.push({
            word: shouldAutoCap ? clean[0].toUpperCase() + clean.slice(1) : clean,
            source: 'ai',
          });
        }
        if (merged.length >= 2) break;
      }
      for (const item of offline) {
        const key = item.word.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          merged.push(item);
        }
        if (merged.length >= 3) break;
      }
      return merged.slice(0, 3);
    }
    return offline;
  }, [
    showSuggestions,
    incognitoMode,
    currentText,
    cursorPos,
    personalDictionary,
    secondaryLang,
    textShortcutsEnabled,
    textShortcuts,
    emojiSuggestionsEnabled,
    inlineCalculatorEnabled,
    wordFrequencies,
    shouldAutoCap,
    aiPredictionsEnabled,
    aiPredictions,
  ]);

  // Order 3-slot suggestions so center slot (index 1) is the primary / auto-commit candidate
  const orderedSuggestions: SuggestionItem[] = useMemo(() => {
    if (suggestions.length === 3) return [suggestions[1], suggestions[0], suggestions[2]];
    if (suggestions.length === 2) return [suggestions[1], suggestions[0]];
    return suggestions;
  }, [suggestions]);

  const autoCorrectionCandidate = useMemo(
    () => (autoCorrect && !incognitoMode ? suggestions.find((s) => s.isSafeAutoCorrect)?.word ?? null : null),
    [autoCorrect, incognitoMode, suggestions],
  );

  const stopBackspaceRepeat = useCallback(() => {
    if (backspaceTimerRef.current !== null) {
      window.clearTimeout(backspaceTimerRef.current);
      backspaceTimerRef.current = null;
    }
    backspaceRepeatCountRef.current = 0;
  }, []);

  const scheduleNextBackspace = useCallback(() => {
    const count = backspaceRepeatCountRef.current;
    const delay = count < 4 ? 118 : count < 10 ? 70 : 38;
    backspaceTimerRef.current = window.setTimeout(() => {
      backspaceRepeatCountRef.current += 1;
      onBackspaceRef.current();
      soundEngine.play(soundProfile, 'backspace', effectiveVolume * 0.65, soundEnabled);
      triggerHaptic('click', hapticEnabled, hapticStrength * 0.6);
      scheduleNextBackspace();
    }, delay);
  }, [soundProfile, effectiveVolume, soundEnabled, hapticEnabled, hapticStrength]);

  const startBackspaceRepeat = useCallback(() => {
    stopBackspaceRepeat();
    onBackspaceRef.current();
    scheduleNextBackspace();
  }, [stopBackspaceRepeat, scheduleNextBackspace]);

  const clearSpaceLongPressTimer = useCallback(() => {
    if (spaceLongPressTimerRef.current !== null) {
      window.clearTimeout(spaceLongPressTimerRef.current);
      spaceLongPressTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopBackspaceRepeat();
      clearSpaceLongPressTimer();
      recognitionRef.current?.stop();
    };
  }, [stopBackspaceRepeat, clearSpaceLongPressTimer]);

  const handleShiftPress = () => {
    playFeedback('space');
    const now = Date.now();
    if (now - lastShiftTapRef.current < 320) {
      setShiftMode('caps');
      lastShiftTapRef.current = 0;
      return;
    }
    lastShiftTapRef.current = now;
    setShiftMode((prev) => (prev === 'normal' ? 'single' : 'normal'));
  };

  const commitPunctuationSmart = (ch: string) => {
    if (autoSpaceAfterPunctuation && mode !== 'numpad' && [',', '.', '!', '?'].includes(ch)) {
      const prevChar = cursorPos > 0 ? currentText[cursorPos - 1] : '';
      const isDecimalOrNumberComma = (ch === '.' || ch === ',') && /\d/.test(prevChar);
      if (!isDecimalOrNumberComma) {
        onCommitText(`${ch} `);
        if (autoCapitalize && (ch === '.' || ch === '!' || ch === '?') && mode === 'letters') {
          setShiftMode('single');
        }
        return;
      }
    }
    onCommitText(ch);
  };

  const handleKeyCommit = (rawChar: string) => {
    if (mode === 'letters') {
      if (swipeActiveRef.current && swipeLettersRef.current.length >= 2) {
        return;
      }
      const isShifted = shiftMode !== 'normal';
      const out = isShifted ? rawChar.toUpperCase() : rawChar;
      onCommitText(out);
      if (shiftMode === 'single') {
        setShiftMode('normal');
      }
      return;
    }
    commitPunctuationSmart(rawChar);
  };

  const handleBackspaceTap = () => {
    if (cursorPos > 0) {
      const deletedChar = currentText[cursorPos - 1];
      if (deletedChar && /[a-zA-Z]/.test(deletedChar)) {
        onTypoBackspaced?.(deletedChar.toLowerCase());
      }
    }
    onBackspace();
  };

  const handleBackspaceSwipeLeft = () => {
    const before = currentText.slice(0, cursorPos);
    if (!before) return;
    let idx = before.length;
    while (idx > 0 && /\s/.test(before[idx - 1])) idx -= 1;
    while (idx > 0 && !/\s/.test(before[idx - 1])) idx -= 1;
    const count = before.length - idx;
    for (let i = 0; i < count; i += 1) {
      onBackspace();
    }
    playFeedback('backspace');
  };

  // Real Web Speech API Dictation with continuous Hands-Free mode, voice commands & optional AI Cleanup
  const stopVoiceDictation = useCallback(() => {
    handsFreeWantedRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript('');
  }, []);

  const toggleVoiceDictation = useCallback(() => {
    if (isListening) {
      stopVoiceDictation();
      onNotify('Voice dictation stopped');
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      const msg = 'Speak-to-type needs a browser with SpeechRecognition (e.g. Chrome/Edge).';
      setVoiceError(msg);
      onNotify(msg);
      return;
    }

    setVoiceError(null);

    const startSession = () => {
      try {
        const rec = new SpeechRec();
        rec.lang =
          secondaryLang === 'es'
            ? 'es-ES'
            : secondaryLang === 'fr'
              ? 'fr-FR'
              : secondaryLang === 'de'
                ? 'de-DE'
                : secondaryLang === 'pt'
                  ? 'pt-BR'
                  : 'en-IN';
        rec.interimResults = true;
        rec.continuous = handsFreeWantedRef.current;

        rec.onresult = (ev) => {
          const results = ev.results;
          let finalText = '';
          let interim = '';
          for (let i = (ev as unknown as { resultIndex?: number }).resultIndex ?? 0; i < results.length; i += 1) {
            const item = results[i] as unknown as { isFinal?: boolean; 0?: { transcript: string } };
            const text = item?.[0]?.transcript ?? '';
            if (item?.isFinal) finalText += text;
            else interim += text;
          }
          setInterimTranscript(interim);

          if (finalText.trim()) {
            setInterimTranscript('');
            const cmd = parseVoiceCommand(finalText);
            if (cmd.type === 'stop') {
              stopVoiceDictation();
              onNotify('Hands-free typing paused');
              return;
            }
            if (cmd.type === 'newline') {
              onCommitText('\n');
              return;
            }
            if (cmd.type === 'paragraph') {
              onCommitText('\n\n');
              return;
            }
            if (cmd.type === 'delete_last_word') {
              const liveText = currentTextRef.current;
              const livePos = cursorPosRef.current;
              const before = liveText.slice(0, livePos).trimEnd();
              const idx = Math.max(before.lastIndexOf(' '), before.lastIndexOf('\n'));
              const delCount = before.length - (idx + 1) + (livePos - before.length);
              for (let k = 0; k < Math.max(1, delCount); k += 1) onBackspaceRef.current();
              onNotify('Deleted last word');
              return;
            }
            if (cmd.type === 'clear_all') {
              onSelectAll();
              onBackspaceRef.current();
              onNotify('Cleared text');
              return;
            }
            if (cmd.type === 'send') {
              onEnterAction();
              return;
            }

            const raw = cmd.text;
            const liveText = currentTextRef.current;
            const livePos = cursorPosRef.current;
            const prefix = livePos > 0 && !/[\s\n]/.test(liveText[livePos - 1]) ? ' ' : '';
            if (aiWritingAssistEnabled) {
              fetchAiCleanupDictation(raw, dictationTone)
                .then((cleaned) => {
                  onCommitText(prefix + cleaned + ' ');
                  onNotify(handsFreeWantedRef.current ? `Hands-free · AI cleaned (${dictationTone})` : `AI cleaned dictation (${dictationTone})`);
                })
                .catch(() => {
                  const cleaned = cleanDictatedTranscript(raw, dictationTone);
                  onCommitText(prefix + cleaned + ' ');
                  onNotify(`Dictated (${dictationTone} · offline cleanup)`);
                });
            } else {
              const cleaned = cleanDictatedTranscript(raw, dictationTone);
              onCommitText(prefix + cleaned + ' ');
              onNotify(handsFreeWantedRef.current ? `Hands-free (${dictationTone})` : `Dictated (${dictationTone})`);
            }
          }
        };

        rec.onerror = (ev) => {
          const err = ev.error ?? 'mic unavailable';
          if (handsFreeWantedRef.current && (err === 'no-speech' || err === 'aborted')) {
            return;
          }
          stopVoiceDictation();
          const friendly =
            err === 'not-allowed' || err === 'service-not-allowed'
              ? 'Microphone access blocked. Allow mic permission in browser settings (or open in a new tab).'
              : `Voice typing error: ${err}`;
          setVoiceError(friendly);
          onNotify(friendly);
        };

        rec.onend = () => {
          if (handsFreeWantedRef.current) {
            window.setTimeout(() => {
              if (handsFreeWantedRef.current) startSession();
            }, 220);
          } else {
            setIsListening(false);
            setInterimTranscript('');
          }
        };

        recognitionRef.current = rec;
        setIsListening(true);
        setInterimTranscript('');
        rec.start();
      } catch {
        stopVoiceDictation();
        const msg = 'Unable to start microphone in this browser.';
        setVoiceError(msg);
        onNotify(msg);
      }
    };

    handsFreeWantedRef.current = handsFreeVoiceEnabled;
    startSession();
    onNotify(
      handsFreeVoiceEnabled
        ? 'Hands-free active — say "stop listening" to pause'
        : whisperMode
          ? 'Whisper dictation listening...'
          : 'Listening — speak to type...',
    );
  }, [
    isListening,
    handsFreeVoiceEnabled,
    dictationTone,
    secondaryLang,
    onCommitText,
    onSelectAll,
    onEnterAction,
    onNotify,
    whisperMode,
    aiWritingAssistEnabled,
    stopVoiceDictation,
  ]);

  const triggerSpaceLongPressAction = useCallback(() => {
    const action = settingsLongPressKey === 'space' ? 'settings' : spaceLongPressAction;
    triggerHaptic('heavy', hapticEnabled, hapticStrength);

    if (action === 'voice') {
      toggleVoiceDictation();
    } else if (action === 'writing_assist') {
      setDrawerOpen('assist');
      onNotify('Opened Writing Assist');
    } else if (action === 'cursor') {
      setDrawerOpen('edit');
      onNotify('Opened Cursor Trackpad & Editing Pad');
    } else if (action === 'language') {
      onCycleLanguage();
    } else if (action === 'emoji') {
      setDrawerOpen('emoji');
    } else if (action === 'settings') {
      setDrawerOpen((d) => (d === 'settings' ? 'none' : 'settings'));
    }
  }, [
    settingsLongPressKey,
    spaceLongPressAction,
    hapticEnabled,
    hapticStrength,
    toggleVoiceDictation,
    onCycleLanguage,
    onNotify,
  ]);

  const handleSpacePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    spacePointerStartXRef.current = e.clientX;
    spaceScrubAccumRef.current = 0;
    spaceMovedRef.current = false;
    spaceLongPressTriggeredRef.current = false;
    setSpacePressed(true);
    playFeedback('space');

    clearSpaceLongPressTimer();
    spaceLongPressTimerRef.current = window.setTimeout(() => {
      if (!spaceMovedRef.current) {
        spaceLongPressTriggeredRef.current = true;
        triggerSpaceLongPressAction();
      }
    }, longPressDelayMs);
  };

  const handleSpacePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (spacePointerStartXRef.current === null) return;
    const dx = e.clientX - spacePointerStartXRef.current;
    spacePointerStartXRef.current = e.clientX;

    if (!cursorScrubEnabled) return;
    spaceScrubAccumRef.current += dx;
    const thresholdPx = 18;
    if (Math.abs(spaceScrubAccumRef.current) >= thresholdPx) {
      const steps = Math.trunc(spaceScrubAccumRef.current / thresholdPx);
      if (steps !== 0) {
        spaceMovedRef.current = true;
        clearSpaceLongPressTimer();
        setIsScrubbingSpace(true);
        spaceScrubAccumRef.current -= steps * thresholdPx;
        onMoveCursor(steps);
        triggerHaptic('click', hapticEnabled, hapticStrength * 0.4);
      }
    }
  };

  const handleSpacePointerUp = (commit: boolean) => {
    clearSpaceLongPressTimer();
    const didScrub = spaceMovedRef.current;
    const didLongPress = spaceLongPressTriggeredRef.current;
    spacePointerStartXRef.current = null;
    spaceScrubAccumRef.current = 0;
    spaceMovedRef.current = false;
    spaceLongPressTriggeredRef.current = false;
    setIsScrubbingSpace(false);
    setSpacePressed(false);

    if (!commit || didScrub || didLongPress) return;

    const now = Date.now();
    if (autoCorrect && autoCorrectionCandidate) {
      const before = currentText.slice(0, cursorPos);
      const tokenMatch = before.match(/([A-Za-zÀ-ÿ']+)$/);
      const typed = tokenMatch ? tokenMatch[1] : '';
      lastSpaceTapRef.current = now;
      if (shiftMode === 'single') setShiftMode('normal');
      onReplaceActiveWord(autoCorrectionCandidate, true);
      onLearnWord?.(autoCorrectionCandidate);
      onNotify(typed ? `Auto-corrected "${typed}" → "${autoCorrectionCandidate}"` : `Auto-corrected to "${autoCorrectionCandidate}"`);
      return;
    }

    if (doubleSpacePeriod && now - lastSpaceTapRef.current <= 350 && cursorPos >= 2) {
      const before = currentText.slice(Math.max(0, cursorPos - 2), cursorPos);
      if (before.endsWith(' ') && /[A-Za-z0-9]/.test(before[0])) {
        lastSpaceTapRef.current = 0;
        onBackspace();
        onCommitText('. ');
        if (autoCapitalize) setShiftMode('single');
        return;
      }
    }

    lastSpaceTapRef.current = now;
    onCommitText(' ');
  };

  // Glide / Swipe-to-Type handlers on the letter matrix
  const handleMatrixPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeTypingEnabled || mode !== 'letters' || drawerOpen === 'emoji') return;
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-key-char]');
    const ch = target?.dataset.keyChar;
    if (!ch || !/[a-zA-Z]/.test(ch)) return;
    const rect = matrixRef.current?.getBoundingClientRect();
    if (!rect) return;
    swipeActiveRef.current = true;
    swipeLettersRef.current = [ch.toLowerCase()];
    setTrailPoints([{ x: e.clientX - rect.left, y: e.clientY - rect.top }]);
  };

  const handleMatrixPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeActiveRef.current || !swipeTypingEnabled || mode !== 'letters' || drawerOpen === 'emoji') return;
    const rect = matrixRef.current?.getBoundingClientRect();
    if (!rect) return;
    pendingPointRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };

    if (swipeRafRef.current === null) {
      const cx = e.clientX;
      const cy = e.clientY;
      swipeRafRef.current = window.requestAnimationFrame(() => {
        swipeRafRef.current = null;
        const pt = pendingPointRef.current;
        if (pt && swipeActiveRef.current) {
          setTrailPoints((prev) => (prev.length > 42 ? [...prev.slice(1), pt] : [...prev, pt]));
          const el = document.elementFromPoint(cx, cy);
          const keyBtn = el?.closest<HTMLElement>('[data-key-char]');
          const ch = keyBtn?.dataset.keyChar;
          if (ch && /[a-zA-Z]/.test(ch)) {
            const lower = ch.toLowerCase();
            const arr = swipeLettersRef.current;
            if (arr[arr.length - 1] !== lower) {
              arr.push(lower);
              if (arr.length >= 2) {
                const candidate = decodeSwipePath(arr, personalDictionary, secondaryLang, wordFrequencies);
                setSwipePreview(candidate);
              }
            }
          }
        }
      });
    }
  };

  const handleMatrixPointerEnd = () => {
    if (swipeRafRef.current !== null) {
      window.cancelAnimationFrame(swipeRafRef.current);
      swipeRafRef.current = null;
    }
    if (!swipeActiveRef.current) return;
    swipeActiveRef.current = false;
    const visited = [...swipeLettersRef.current];
    swipeLettersRef.current = [];
    setTrailPoints([]);
    setSwipePreview(null);

    if (visited.length >= 2) {
      const decoded = decodeSwipePath(visited, personalDictionary, secondaryLang, wordFrequencies);
      if (decoded) {
        const needsLeadingSpace = cursorPos > 0 && !/[\s\n]/.test(currentText[cursorPos - 1]);
        const cased =
          shiftMode !== 'normal' ? decoded[0].toUpperCase() + decoded.slice(1) : decoded;
        onCommitText(`${needsLeadingSpace ? ' ' : ''}${cased} `);
        onLearnWord?.(decoded);
        if (shiftMode === 'single') setShiftMode('normal');
        playFeedback('space');
        onNotify(`Glide typed: "${cased}"`);
      }
    }
  };

  const filteredSkins = useMemo(() => {
    const q = themeSearch.trim().toLowerCase();
    return allSkins.filter((s) => {
      const catOk = themeCategoryFilter === 'All' || s.category === themeCategoryFilter;
      const qOk = !q || s.name.toLowerCase().includes(q) || s.era.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [allSkins, themeCategoryFilter, themeSearch]);

  const currentRows =
    mode === 'letters'
      ? LETTER_LAYOUTS[layoutVariant]
      : mode === 'symbols'
        ? SYMBOL_ROWS
        : EXTENDED_ROWS;

  const shiftIcon =
    shiftMode === 'caps' ? (
      <ArrowBigUpDash className="h-5 w-5 fill-current" strokeWidth={1.8} />
    ) : shiftMode === 'single' ? (
      <ArrowBigUp className="h-5 w-5 fill-current" strokeWidth={1.8} />
    ) : (
      <ArrowBigUp className="h-5 w-5" strokeWidth={1.8} />
    );

  const renderEnterLabel = () => {
    switch (enterAction) {
      case 'send':
        return <Send className="h-4 w-4" strokeWidth={2.1} />;
      case 'search':
        return <Search className="h-4 w-4" strokeWidth={2.1} />;
      case 'done':
        return <Check className="h-4 w-4" strokeWidth={2.3} />;
      case 'next':
        return <ArrowRight className="h-4 w-4" strokeWidth={2.2} />;
      default:
        return <CornerDownLeft className="h-4 w-4" strokeWidth={2.1} />;
    }
  };

  const resolvedEffect = effectOverride === 'theme' ? theme.effect : effectOverride;
  const resolvedMotion = motionOverride === 'theme' ? theme.motion : motionOverride;

  const swipePathD = useMemo(() => {
    if (trailPoints.length < 2) return '';
    return trailPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [trailPoints]);

  const toggleDrawer = (target: DrawerMode) => {
    setDrawerOpen((prev) => (prev === target ? 'none' : target));
  };

  const effectiveKeyHeight =
    displayMode === 'floating' ? Math.max(40, Math.round(keyHeightPx * 0.88)) : keyHeightPx;

  const spaceActionHint =
    settingsLongPressKey === 'space'
      ? 'Hold: Settings'
      : spaceLongPressAction === 'voice'
        ? 'Hold: Voice'
        : spaceLongPressAction === 'writing_assist'
          ? 'Hold: Assist'
          : spaceLongPressAction === 'cursor'
            ? 'Hold: Trackpad'
            : spaceLongPressAction === 'language'
              ? 'Hold: Lang'
              : spaceLongPressAction === 'emoji'
                ? 'Hold: Emoji'
                : 'Hold: Settings';

  // Helper to render split-mode gap down the center of a row
  const renderSplitRowItems = (items: React.ReactNode[]) => {
    if (displayMode !== 'split' || items.length < 4) return items;
    const mid = Math.ceil(items.length / 2);
    return (
      <>
        {items.slice(0, mid)}
        <div className="shrink-0 w-7 sm:w-14" aria-hidden="true" />
        {items.slice(mid)}
      </>
    );
  };

  const renderCharRow = (chars: string[], rowPrefix: string) => {
    const showTopRowDigits =
      rowPrefix === 'r1' && mode === 'letters' && layoutVariant === 'qwerty' && !showNumberRow;
    const nodes = chars.map((ch, idx) => {
      const display = mode === 'letters' && shiftMode !== 'normal' ? ch.toUpperCase() : ch;
      const alts = ACCENT_ALTERNATES[ch]?.map((a) =>
        mode === 'letters' && shiftMode !== 'normal' ? a.toUpperCase() : a,
      );
      const digitHint = showTopRowDigits ? NUMBER_ROW[idx] : undefined;
      return (
        <MechanicalKeycap
          key={`${mode}-${layoutVariant}-${rowPrefix}-${ch}`}
          dataKeyChar={ch}
          label={<span className="text-[17px] font-medium sm:text-[19px]">{display}</span>}
          popupText={display}
          alternates={alts}
          longPressDigit={digitHint}
          theme={theme}
          heightPx={effectiveKeyHeight}
          showPopup={showKeyPopup}
          showAltHints={showAltHints || Boolean(digitHint)}
          longPressDelayMs={longPressDelayMs}
          highContrast={highContrast}
          reduceMotion={reduceMotionEnabled}
          effectOverride={resolvedEffect}
          motionOverride={resolvedMotion}
          ariaLabel={`Key ${display}`}
          onPressStart={() => playFeedback('letter')}
          onTrigger={(override) => handleKeyCommit(override ?? ch)}
        />
      );
    });
    return renderSplitRowItems(nodes);
  };

  const deckContent = (
    <div
      className={`w-full overflow-hidden transition-all duration-200 ${
        displayMode === 'floating' ? 'rounded-[20px] ring-1 ring-black/15' : 'rounded-[22px]'
      }`}
      style={{
        backgroundColor: theme.deckBg,
        border: `1px solid ${theme.deckBorder}`,
        boxShadow:
          displayMode === 'floating'
            ? '0 28px 54px -16px rgba(0, 0, 0, 0.38), 0 8px 18px -6px rgba(0, 0, 0, 0.2)'
            : '0 22px 44px -18px rgba(0, 0, 0, 0.28), 0 4px 12px -4px rgba(0, 0, 0, 0.14)',
      }}
    >
      {displayMode === 'floating' && (
        <div
          className="flex items-center justify-center py-1"
          style={{ backgroundColor: theme.toolbarBg }}
        >
          <span
            className="h-1 w-10 rounded-full opacity-35"
            style={{ backgroundColor: theme.toolbarText }}
          />
        </div>
      )}

      {/* Collapsible Top Utility Bar (42px expanded -> 10px minimalist drag-handle pill) */}
      <div
        className="w-full overflow-hidden transition-[height,opacity] duration-200 ease-out"
        style={{
          height: toolbarCollapsed ? '10px' : '42px',
          backgroundColor: theme.toolbarBg,
          borderBottom: `1px solid ${theme.toolbarBorder}`,
          color: theme.toolbarText,
        }}
      >
        {toolbarCollapsed ? (
          <button
            type="button"
            onClick={() => onUpdateSetting('toolbarCollapsed', false)}
            aria-label="Expand top toolbar"
            title="Expand toolbar"
            className="flex h-[10px] w-full items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
          >
            <span
              className="h-1 w-10 rounded-full"
              style={{ backgroundColor: theme.toolbarMuted, opacity: 0.55 }}
            />
          </button>
        ) : (
          <div className="flex h-[42px] w-full items-center gap-1 px-1.5 sm:px-2">
            {/* Far Left: Hide / Collapse Toolbar Toggle */}
            <button
              type="button"
              onClick={() => onUpdateSetting('toolbarCollapsed', true)}
              aria-label="Hide toolbar"
              title="Collapse toolbar"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-opacity hover:opacity-75 cursor-pointer"
              style={{ color: theme.toolbarMuted }}
            >
              <ChevronDown className="h-4.5 w-4.5" strokeWidth={2.2} />
            </button>

            {/* Center: 3 Live Prediction Chips OR Quick-Utility Controls */}
            <div className="min-w-0 flex-1">
              {showSuggestions && mode !== 'numpad' ? (
                incognitoMode ? (
                  <div
                    className="flex h-8 items-center justify-center gap-1.5 text-[11px]"
                    style={{ color: theme.toolbarMuted }}
                  >
                    <EyeOff className="h-3 w-3" />
                    <span>Incognito · Predictions paused</span>
                  </div>
                ) : orderedSuggestions.length > 0 ? (
                  <div
                    className="grid h-8 w-full divide-x"
                    style={{
                      gridTemplateColumns: `repeat(${Math.min(3, orderedSuggestions.length)}, minmax(0, 1fr))`,
                      borderColor: theme.toolbarBorder,
                    }}
                    role="region"
                    aria-label="Word predictions"
                  >
                    {orderedSuggestions.slice(0, 3).map((item, idx) => {
                      const isPrimary = idx === 1 || orderedSuggestions.length === 1;
                      const prefixTag =
                        item.source === 'math'
                          ? '= '
                          : item.source === 'shortcut'
                            ? '⚡ '
                            : item.source === 'ai'
                              ? '✦ '
                              : '';
                      const displayLabel = item.isLiteral ? `"${item.word}"` : `${prefixTag}${item.word}`;
                      return (
                        <button
                          key={`${item.word}-${idx}`}
                          type="button"
                          onClick={() => {
                            playFeedback('letter');
                            if (item.source === 'emoji') {
                              const pad =
                                cursorPos > 0 && !/[\s\n]/.test(currentText[cursorPos - 1])
                                  ? ' '
                                  : '';
                              onRecordRecentEmoji(item.word);
                              onCommitText(`${pad}${item.word} `);
                            } else if (item.source === 'math') {
                              if (item.replaceLen && item.replaceLen > 0) {
                                onReplaceActiveWord(item.word, true, item.replaceLen);
                              } else {
                                onCommitText(`${item.word} `);
                              }
                            } else if (item.source === 'shortcut') {
                              onReplaceActiveWord(item.word, true, item.replaceLen);
                            } else if (item.source === 'next' || item.source === 'ai') {
                              const pad =
                                cursorPos > 0 && !/[\s\n]/.test(currentText[cursorPos - 1])
                                  ? ' '
                                  : '';
                              onLearnWord?.(item.word);
                              onCommitText(`${pad}${item.word} `);
                            } else {
                              onLearnWord?.(item.word);
                              onReplaceActiveWord(item.word, true);
                              if (shiftMode === 'single') setShiftMode('normal');
                              if (item.isLiteral) {
                                onNotify(`Kept & learned "${item.word}"`);
                              }
                            }
                          }}
                          className="flex h-8 items-center justify-center truncate px-2 text-xs transition-opacity hover:opacity-75 cursor-pointer sm:text-[13px]"
                          style={{
                            color:
                              item.source === 'math' || item.source === 'ai' || isPrimary
                                ? theme.accentFace
                                : item.isLiteral
                                  ? theme.toolbarMuted
                                  : theme.toolbarText,
                            fontWeight: isPrimary || item.source === 'math' ? 600 : item.isLiteral ? 400 : 500,
                            borderColor: theme.toolbarBorder,
                          }}
                          title={item.isLiteral ? `Keep "${item.word}" and add to vocabulary` : item.word}
                        >
                          <span className="truncate">{displayLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className="flex h-8 items-center justify-center text-[11px]"
                    style={{ color: theme.toolbarMuted }}
                  >
                    Start typing for predictions
                  </div>
                )
              ) : (
                <div className="flex h-8 items-center justify-evenly gap-0.5 overflow-x-auto">
                  <ToolbarBtn
                    active={false}
                    theme={theme}
                    onClick={() => {
                      if (onCycleSoundProfile) {
                        onCycleSoundProfile();
                      } else {
                        onUpdateSetting('soundEnabled', !soundEnabled);
                      }
                    }}
                    ariaLabel="Switch sound profile"
                    title="Cycle Sound Profile"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" strokeWidth={2} />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5 opacity-55" strokeWidth={2} />
                    )}
                  </ToolbarBtn>

                  <ToolbarBtn
                    active={drawerOpen === 'themes'}
                    theme={theme}
                    onClick={() => toggleDrawer('themes')}
                    ariaLabel={`Browse ${allSkins.length} skins`}
                    title="Switch Theme"
                  >
                    <Palette className="h-3.5 w-3.5" strokeWidth={2} />
                  </ToolbarBtn>

                  <ToolbarBtn
                    active={drawerOpen === 'clipboard'}
                    theme={theme}
                    onClick={() => toggleDrawer('clipboard')}
                    ariaLabel="Clipboard manager"
                    title="Clipboard"
                  >
                    <ClipboardList className="h-3.5 w-3.5" strokeWidth={2} />
                  </ToolbarBtn>

                  {emojiButtonEnabled && (
                    <ToolbarBtn
                      active={drawerOpen === 'emoji'}
                      theme={theme}
                      onClick={() => toggleDrawer('emoji')}
                      ariaLabel="Emoji panel"
                      title="Emoji & Kaomoji"
                    >
                      <Smile className="h-3.5 w-3.5" strokeWidth={2} />
                    </ToolbarBtn>
                  )}

                  <ToolbarBtn
                    active={drawerOpen === 'assist'}
                    theme={theme}
                    onClick={() => toggleDrawer('assist')}
                    ariaLabel="Writing Assist"
                    title="Writing Assist"
                  >
                    <Wand2 className="h-3.5 w-3.5" strokeWidth={2} />
                  </ToolbarBtn>

                  <ToolbarBtn
                    active={drawerOpen === 'edit'}
                    theme={theme}
                    onClick={() => toggleDrawer('edit')}
                    ariaLabel="Text Editing Pad"
                    title="Editing Pad"
                  >
                    <Move className="h-3.5 w-3.5" strokeWidth={2} />
                  </ToolbarBtn>

                  <ToolbarBtn
                    active={mode === 'numpad'}
                    theme={theme}
                    onClick={() => {
                      playFeedback('space');
                      setMode((prev) => (prev === 'numpad' ? 'letters' : 'numpad'));
                    }}
                    ariaLabel="Toggle Numpad mode"
                    title="Numpad"
                  >
                    <Calculator className="h-3.5 w-3.5" strokeWidth={2} />
                  </ToolbarBtn>

                  <button
                    type="button"
                    onClick={toggleVoiceDictation}
                    aria-label={isListening ? 'Stop voice dictation' : 'Start voice dictation'}
                    title="Voice Dictation"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg cursor-pointer"
                    style={{
                      backgroundColor: isListening ? '#DC2626' : 'transparent',
                      color: isListening ? '#FFFFFF' : theme.toolbarText,
                    }}
                  >
                    {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  </button>

                  <ToolbarBtn
                    active={drawerOpen === 'settings'}
                    theme={theme}
                    onClick={() => toggleDrawer('settings')}
                    ariaLabel="Open keyboard settings"
                    title="App Settings"
                  >
                    <Settings className="h-3.5 w-3.5" strokeWidth={2} />
                  </ToolbarBtn>
                </div>
              )}
            </div>

            {/* Far Right: Always-accessible Writing Assist, Speak-to-Type Mic, Undo/Redo, & Instant Auto-Prediction Toggle */}
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => toggleDrawer('assist')}
                aria-label="Writing Assist & tone reframer"
                title="Writing Assist (reframe tones)"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: drawerOpen === 'assist' ? `${theme.accentFace}22` : 'transparent',
                  color: drawerOpen === 'assist' ? theme.accentFace : theme.toolbarText,
                }}
              >
                <Wand2 className="h-4 w-4" strokeWidth={2.1} />
              </button>
              {voiceButtonEnabled && (
                <button
                  type="button"
                  onClick={toggleVoiceDictation}
                  aria-label={isListening ? 'Stop speak to type' : 'Speak to type'}
                  title={isListening ? 'Stop recording' : 'Speak to type'}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    isListening ? 'animate-pulse' : ''
                  }`}
                  style={{
                    backgroundColor: isListening ? '#DC2626' : 'transparent',
                    color: isListening ? '#FFFFFF' : theme.toolbarText,
                  }}
                >
                  {isListening ? <MicOff className="h-4 w-4" strokeWidth={2.2} /> : <Mic className="h-4 w-4" strokeWidth={2.2} />}
                </button>
              )}
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                aria-label="Undo"
                title="Undo"
                className="hidden h-7 w-7 items-center justify-center rounded-lg transition-opacity hover:opacity-80 disabled:opacity-30 cursor-pointer sm:flex"
                style={{ color: theme.toolbarText }}
              >
                <Undo2 className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                aria-label="Redo"
                title="Redo"
                className="hidden h-7 w-7 items-center justify-center rounded-lg transition-opacity hover:opacity-80 disabled:opacity-30 cursor-pointer sm:flex"
                style={{ color: theme.toolbarText }}
              >
                <Redo2 className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => {
                  playFeedback('letter');
                  onUpdateSetting('showSuggestions', !showSuggestions);
                }}
                aria-label={showSuggestions ? 'Turn off auto-predictions' : 'Turn on auto-predictions'}
                aria-pressed={showSuggestions}
                title={showSuggestions ? 'Predictions ON (tap for quick tools)' : 'Predictions OFF (tap for live predictions)'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer"
                style={{
                  backgroundColor: showSuggestions ? `${theme.accentFace}1F` : 'transparent',
                  color: showSuggestions ? theme.accentFace : theme.toolbarMuted,
                }}
              >
                <Sparkles className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Voice Error / Unsupported Banner */}
      {voiceError && !isListening && (
        <div
          className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11px]"
          style={{
            backgroundColor: '#7F1D1D',
            color: '#FFFFFF',
          }}
        >
          <span className="min-w-0 flex-1 truncate">{voiceError}</span>
          <button
            type="button"
            onClick={() => setVoiceError(null)}
            aria-label="Dismiss voice error"
            className="shrink-0 rounded bg-white/20 px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Live Speak-to-Type & Hands-Free Listening Banner */}
      {isListening && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-xs"
          style={{
            backgroundColor: '#DC2626',
            color: '#FFFFFF',
          }}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-white animate-pulse" />
            <span className="truncate font-medium">
              {interimTranscript ||
                (handsFreeVoiceEnabled
                  ? 'Hands-free on — try "new line", "period", "scratch that", or "stop listening"'
                  : 'Listening — speak now to type...')}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = !handsFreeVoiceEnabled;
                handsFreeWantedRef.current = next;
                onUpdateSetting('handsFreeVoiceEnabled', next);
                onNotify(next ? 'Hands-free continuous mode ON' : 'Single-shot dictation mode');
              }}
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                handsFreeVoiceEnabled ? 'bg-white text-[#B91C1C]' : 'bg-white/20 text-white'
              }`}
            >
              {handsFreeVoiceEnabled ? 'Hands-Free ON' : 'Hands-Free OFF'}
            </button>
            <button
              type="button"
              onClick={stopVoiceDictation}
              className="shrink-0 rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
            >
              Stop
            </button>
          </div>
        </div>
      )}

      {/* Live Spell Check Issue Bar */}
      {spellCheckEnabled && drawerOpen === 'none' && spellIssues.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5 px-3 py-1.5 text-[11px]"
          style={{
            backgroundColor: theme.toolbarBg,
            borderBottom: `1px solid ${theme.toolbarBorder}`,
            color: theme.toolbarText,
          }}
          role="region"
          aria-label="Spell check fixes"
        >
          <span className="font-semibold opacity-75">Spell Check:</span>
          {spellIssues.slice(0, 4).map((issue) => (
            <button
              key={`${issue.start}-${issue.word}`}
              type="button"
              onClick={() => {
                playFeedback('letter');
                onFixSpelling(issue);
              }}
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-opacity hover:opacity-85"
              style={{
                backgroundColor: theme.keyFace,
                color: theme.keyText,
                border: `1px solid ${theme.accentFace}`,
              }}
            >
              <span className="line-through opacity-55">{issue.word}</span>
              <span>→</span>
              <span style={{ color: theme.accentFace }} className="font-semibold">
                {issue.suggestion}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Drawers */}
      {drawerOpen === 'settings' && (
        <KeyboardSettingsPanel
          theme={theme}
          settings={settings}
          onUpdate={onUpdateSetting}
          onClose={() => setDrawerOpen('none')}
          onOpenFullStudio={onOpenStudio}
        />
      )}

      {drawerOpen === 'assist' && (
        <WritingAssistPanel
          theme={theme}
          aiEnabled={aiWritingAssistEnabled}
          aiLoading={aiLoading}
          aiError={aiError}
          sourcePreview={currentText.trim().slice(-160)}
          canUndo={canUndo}
          onUndo={() => {
            playFeedback('letter');
            onUndo();
          }}
          smartReplies={smartWritingEnabled ? smartReplies : []}
          onApply={(action) => {
            playFeedback('space');
            onApplyWritingAssist(action);
          }}
          onApplyAi={(mode) => {
            playFeedback('space');
            onApplyAiAssist(mode);
          }}
          onGenerateSmartReplies={() => {
            playFeedback('letter');
            onGenerateSmartReplies();
          }}
          onTranslateAi={(lang) => {
            playFeedback('space');
            onTranslateAi(lang);
          }}
          onInsertTemplate={(tpl) => {
            playFeedback('letter');
            onCommitText(tpl);
            setDrawerOpen('none');
          }}
          onClose={() => setDrawerOpen('none')}
        />
      )}

      {drawerOpen === 'edit' && (
        <TextEditingPad
          theme={theme}
          onMoveCursor={(delta) => {
            triggerHaptic('click', hapticEnabled, hapticStrength * 0.5);
            onMoveCursor(delta);
          }}
          onJumpEdge={onJumpEdge}
          onSelectAll={onSelectAll}
          onCopy={onCopySelection}
          onCut={onCutSelection}
          onPaste={onPasteClipboard}
          onUndo={onUndo}
          onRedo={onRedo}
          onClose={() => setDrawerOpen('none')}
        />
      )}

      {drawerOpen === 'clipboard' && (
        <div
          className="flex w-full items-center gap-1.5 px-2.5 py-1.5"
          style={{
            backgroundColor: theme.toolbarBg,
            borderBottom: `1px solid ${theme.toolbarBorder}`,
            color: theme.toolbarText,
          }}
          role="region"
          aria-label="Recent clipboard history"
        >
          {clipboardItems.length === 0 ? (
            <span className="flex-1 truncate px-1 py-1 text-[11px]" style={{ color: theme.toolbarMuted }}>
              {incognitoMode ? 'Clipboard paused in Incognito' : 'Copy text to save it here (last 5)'}
            </span>
          ) : (
            <>
              <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
                {clipboardItems.slice(0, 5).map((clip) => {
                  const kind = detectClipboardChipKind(clip.text);
                  const badge =
                    kind === 'otp'
                      ? 'OTP '
                      : kind === 'email'
                        ? '✉ '
                        : kind === 'url'
                          ? '🔗 '
                          : kind === 'phone'
                            ? '📞 '
                            : '';
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => {
                        playFeedback('letter');
                        onCommitText(clip.text);
                        setDrawerOpen('none');
                        setMode('letters');
                      }}
                      className="max-w-[150px] shrink-0 truncate rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-opacity hover:opacity-80 cursor-pointer"
                      style={{
                        backgroundColor: theme.keyFace,
                        color: theme.keyText,
                        border: `1px solid ${clip.pinned || kind === 'otp' ? theme.accentFace : theme.keyBorder}`,
                      }}
                      title={clip.text}
                    >
                      {badge}{clip.text.replace(/\s+/g, ' ').trim()}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClearUnpinnedClips();
                  onNotify('Cleared recent clipboard items');
                }}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-opacity hover:opacity-80 cursor-pointer"
                style={{
                  backgroundColor: theme.modifierFace,
                  color: theme.accentFace,
                  border: `1px solid ${theme.keyBorder}`,
                }}
              >
                Clear
              </button>
            </>
          )}
        </div>
      )}

      {drawerOpen === 'themes' && (
        <div
          className="px-3 py-3 sm:px-4"
          style={{
            backgroundColor: theme.toolbarBg,
            borderBottom: `1px solid ${theme.toolbarBorder}`,
            color: theme.toolbarText,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {(['All', ...SKIN_CATEGORIES] as const).map((cat) => {
                const active = themeCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setThemeCategoryFilter(cat)}
                    className="rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? theme.accentFace : 'rgba(128,128,128,0.14)',
                      color: active ? theme.accentText : theme.toolbarText,
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              {onOpenStudio && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen('none');
                    onOpenStudio();
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: theme.accentFace, color: theme.accentText }}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Create</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawerOpen('none')}
                aria-label="Close skin picker"
                className="flex h-7 w-7 items-center justify-center rounded hover:opacity-75 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <input
            type="text"
            value={themeSearch}
            onChange={(e) => setThemeSearch(e.target.value)}
            placeholder="Search 50+ skins (Liquid Glass, Keys Cafe, Pixel, Olivetti...)"
            className="mt-2 h-8 w-full rounded-lg border px-2.5 text-xs focus:outline-none"
            style={{
              backgroundColor: theme.keyFace,
              color: theme.keyText,
              borderColor: theme.toolbarBorder,
            }}
          />

          <div className="studio-scroll mt-2.5 grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => {
                onUpdateSetting('dynamicThemeEnabled', !settings.dynamicThemeEnabled);
                playFeedback('letter');
              }}
              className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold transition-transform active:scale-[0.98] cursor-pointer"
              style={{
                backgroundColor: settings.dynamicThemeEnabled ? theme.accentFace : theme.keyFace,
                color: settings.dynamicThemeEnabled ? theme.accentText : theme.keyText,
                border: settings.dynamicThemeEnabled
                  ? `2px solid ${theme.accentFace}`
                  : `1px solid ${theme.keyBorder}`,
              }}
            >
              <span className="truncate">Auto: {dynamicAppLabel || 'Screen'}</span>
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
            </button>
            {filteredSkins.map((spec) => {
              const active = !settings.dynamicThemeEnabled && spec.id === theme.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() => {
                    onThemeChange(spec.id);
                    playFeedback('letter');
                  }}
                  className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-medium transition-transform active:scale-[0.98] cursor-pointer"
                  style={{
                    backgroundColor: spec.deckBg,
                    color: spec.toolbarText,
                    border: active ? `2px solid ${spec.accentFace}` : `1px solid ${spec.deckBorder}`,
                  }}
                >
                  <span className="truncate">{spec.name}</span>
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: spec.accentFace }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Keycap Matrix */}
      <div
        ref={matrixRef}
        className="relative flex flex-col gap-2 px-2 pb-3.5 pt-2.5 sm:gap-2.5 sm:px-3.5 sm:pb-4 sm:pt-3"
        onPointerDown={handleMatrixPointerDown}
        onPointerMove={handleMatrixPointerMove}
        onPointerUp={handleMatrixPointerEnd}
        onPointerCancel={handleMatrixPointerEnd}
        onPointerLeave={handleMatrixPointerEnd}
      >
        {swipePathD && (
          <>
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 h-full w-full"
            >
              <path
                d={swipePathD}
                fill="none"
                stroke={swipeTrailColor || theme.trailColor || theme.accentFace}
                strokeWidth={swipeTrailWidth * 2}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.22}
              />
              <path
                d={swipePathD}
                fill="none"
                stroke={swipeTrailColor || theme.trailColor || theme.accentFace}
                strokeWidth={swipeTrailWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.86}
              />
            </svg>
            {swipePreview && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 z-40 -translate-x-1/2 -translate-y-full rounded-lg px-3 py-1 text-xs font-semibold shadow-lg"
                style={{
                  backgroundColor: theme.accentFace,
                  color: theme.accentText,
                }}
              >
                {shiftMode !== 'normal' ? swipePreview[0].toUpperCase() + swipePreview.slice(1) : swipePreview}
              </div>
            )}
          </>
        )}

        {drawerOpen === 'emoji' ? (
          <EmojiKaomojiPanel
            theme={theme}
            variant="inPlace"
            minHeightPx={
              effectiveKeyHeight * 4 +
              (showNumberRow ? Math.max(36, Math.round(effectiveKeyHeight * 0.78)) + 10 : 0) +
              30
            }
            recentEmojis={recentEmojis}
            onPick={(text, isEmoji) => {
              playFeedback('letter');
              if (isEmoji) onRecordRecentEmoji(text);
              onCommitText(text);
            }}
            onPickMedia={(item) => {
              playFeedback('space');
              if (onPickMedia) onPickMedia(item);
              else onCommitText(`[${item.type.toUpperCase()}: ${item.title}]`);
            }}
            customMedia={customMedia}
            recentMedia={recentMedia}
            onAddCustomMedia={onAddCustomMedia}
            onDeleteCustomMedia={onDeleteCustomMedia}
            onBackspace={() => {
              playFeedback('backspace');
              handleBackspaceTap();
            }}
            onClose={() => setDrawerOpen('none')}
          />
        ) : mode === 'numpad' ? (
          <>
            {NUMPAD_ROWS.map((row, rIdx) => (
              <div key={`numpad-r${rIdx}`} className="flex items-center gap-1.5 sm:gap-2">
                {row.map((keyChar) => {
                  const isOp = ['+', '-', '*', '/', '='].includes(keyChar);
                  return (
                    <MechanicalKeycap
                      key={`np-${keyChar}`}
                      label={
                        <span className={isOp ? 'text-lg font-semibold' : 'text-xl font-semibold'}>
                          {keyChar}
                        </span>
                      }
                      popupText={keyChar}
                      theme={theme}
                      heightPx={effectiveKeyHeight}
                      variant={isOp ? 'modifier' : 'default'}
                      showPopup={showKeyPopup}
                      showAltHints={false}
                      highContrast={highContrast}
                      effectOverride={resolvedEffect}
                      motionOverride={resolvedMotion}
                      ariaLabel={`Numpad ${keyChar}`}
                      onPressStart={() => playFeedback('letter')}
                      onTrigger={() => onCommitText(keyChar)}
                    />
                  );
                })}
              </div>
            ))}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <MechanicalKeycap
                label={<span className="text-xs font-semibold">ABC</span>}
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="modifier"
                flexGrow={1.2}
                showPopup={false}
                highContrast={highContrast}
                ariaLabel="Return to letters"
                onPressStart={() => playFeedback('space')}
                onTrigger={() => setMode('letters')}
              />
              <MechanicalKeycap
                label={<span className="text-xs font-medium">Space</span>}
                theme={theme}
                heightPx={effectiveKeyHeight}
                flexGrow={1.6}
                showPopup={false}
                highContrast={highContrast}
                ariaLabel="Space"
                onPressStart={() => playFeedback('space')}
                onTrigger={() => onCommitText(' ')}
              />
              <MechanicalKeycap
                label={<Delete className="h-4.5 w-4.5" strokeWidth={1.9} />}
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="modifier"
                flexGrow={1}
                showPopup={false}
                highContrast={highContrast}
                ariaLabel="Backspace"
                onPressStart={() => playFeedback('backspace')}
                onTrigger={handleBackspaceTap}
                onSwipeLeft={handleBackspaceSwipeLeft}
                onLongPressRepeatStart={startBackspaceRepeat}
                onLongPressRepeatEnd={stopBackspaceRepeat}
              />
              <MechanicalKeycap
                label={renderEnterLabel()}
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="accent"
                flexGrow={1.2}
                showPopup={false}
                highContrast={highContrast}
                ariaLabel={`Enter (${enterAction})`}
                onPressStart={() => playFeedback('return')}
                onTrigger={onEnterAction}
              />
            </div>
          </>
        ) : (
          <>
            {/* Optional Dedicated Number Row (1–0) */}
            {showNumberRow && mode === 'letters' && (
              <div className="flex items-center gap-1 sm:gap-1.5">
                {renderSplitRowItems(
                  NUMBER_ROW.map((num) => (
                    <MechanicalKeycap
                      key={`num-${num}`}
                      dataKeyChar={num}
                      label={<span className="text-[14px] font-semibold sm:text-[15px]">{num}</span>}
                      popupText={num}
                      alternates={ACCENT_ALTERNATES[num]}
                      theme={theme}
                      heightPx={Math.max(36, Math.round(effectiveKeyHeight * 0.78))}
                      showPopup={showKeyPopup}
                      showAltHints={showAltHints}
                      longPressDelayMs={longPressDelayMs}
                      highContrast={highContrast}
                      effectOverride={resolvedEffect}
                      motionOverride={resolvedMotion}
                      ariaLabel={`Number ${num}`}
                      onPressStart={() => playFeedback('letter')}
                      onTrigger={(override) => onCommitText(override ?? num)}
                    />
                  )),
                )}
              </div>
            )}

            {/* Row 1 */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {renderCharRow(currentRows[0], 'r1')}
            </div>

            {/* Row 2 */}
            <div
              className={`flex items-center gap-1.5 sm:gap-2 ${
                mode === 'letters' && layoutVariant === 'qwerty' && displayMode !== 'split'
                  ? 'px-3 sm:px-5'
                  : ''
              }`}
            >
              {renderCharRow(currentRows[1], 'r2')}
            </div>

            {/* Row 3 */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {mode === 'letters' ? (
                <MechanicalKeycap
                  label={shiftIcon}
                  theme={theme}
                  heightPx={effectiveKeyHeight}
                  variant={shiftMode !== 'normal' ? 'accent' : 'modifier'}
                  flexGrow={1.45}
                  activeState={shiftMode !== 'normal'}
                  showPopup={false}
                  highContrast={highContrast}
                  effectOverride={resolvedEffect}
                  motionOverride={resolvedMotion}
                  ariaLabel={
                    shiftMode === 'caps'
                      ? 'Caps Lock active'
                      : shiftMode === 'single'
                        ? 'Shift active'
                        : 'Shift key'
                  }
                  onTrigger={handleShiftPress}
                />
              ) : (
                <MechanicalKeycap
                  label={
                    <span className="text-xs font-semibold tracking-tight">
                      {mode === 'symbols' ? '=\\<' : '?123'}
                    </span>
                  }
                  theme={theme}
                  heightPx={effectiveKeyHeight}
                  variant="modifier"
                  flexGrow={1.45}
                  showPopup={false}
                  highContrast={highContrast}
                  ariaLabel={mode === 'symbols' ? 'Extended symbols' : 'Numbers and basic symbols'}
                  onPressStart={() => playFeedback('space')}
                  onTrigger={() => setMode(mode === 'symbols' ? 'extended' : 'symbols')}
                />
              )}

              {renderCharRow(currentRows[2], 'r3')}

              <MechanicalKeycap
                label={<Delete className="h-4.5 w-4.5" strokeWidth={1.9} />}
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="modifier"
                flexGrow={1.45}
                showPopup={false}
                highContrast={highContrast}
                ariaLabel="Backspace"
                onPressStart={() => playFeedback('backspace')}
                onTrigger={handleBackspaceTap}
                onSwipeLeft={handleBackspaceSwipeLeft}
                onLongPressRepeatStart={startBackspaceRepeat}
                onLongPressRepeatEnd={stopBackspaceRepeat}
              />
            </div>

            {/* Row 4 */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <MechanicalKeycap
                label={
                  <span className="text-xs font-semibold tracking-wide">
                    {mode === 'letters' ? '?123' : 'ABC'}
                  </span>
                }
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="modifier"
                flexGrow={1.45}
                showPopup={false}
                showAltHints={settingsLongPressKey === 'symbols'}
                altHintOverride={settingsLongPressKey === 'symbols' ? '⚙' : undefined}
                longPressDelayMs={longPressDelayMs}
                highContrast={highContrast}
                ariaLabel={
                  mode === 'letters' ? 'Switch to numbers and symbols' : 'Switch to letters'
                }
                onPressStart={() => playFeedback('space')}
                onTrigger={() => setMode(mode === 'letters' ? 'symbols' : 'letters')}
                onCustomLongPress={
                  settingsLongPressKey === 'symbols'
                    ? () => setDrawerOpen((d) => (d === 'settings' ? 'none' : 'settings'))
                    : undefined
                }
              />

              <MechanicalKeycap
                label={<span className="text-lg font-medium">,</span>}
                popupText=","
                alternates={ACCENT_ALTERNATES[',']}
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="modifier"
                flexGrow={0.95}
                showPopup={showKeyPopup}
                showAltHints={
                  showAltHints || (commaLongPressEnabled && settingsLongPressKey === 'comma')
                }
                altHintOverride={
                  commaLongPressEnabled && settingsLongPressKey === 'comma' ? '⚙' : undefined
                }
                longPressDelayMs={longPressDelayMs}
                highContrast={highContrast}
                reduceMotion={reduceMotionEnabled}
                ariaLabel="Comma"
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => commitPunctuationSmart(override ?? ',')}
                onCustomLongPress={
                  commaLongPressEnabled && settingsLongPressKey === 'comma'
                    ? () => setDrawerOpen((d) => (d === 'settings' ? 'none' : 'settings'))
                    : undefined
                }
              />

              {/* Dedicated Gboard-Style Full Emoji Key on Bottom Row */}
              {emojiButtonEnabled && (
                <MechanicalKeycap
                  label={<Smile className="h-5 w-5" strokeWidth={1.9} />}
                  theme={theme}
                  heightPx={effectiveKeyHeight}
                  variant="modifier"
                  flexGrow={0.95}
                  activeState={false}
                  showPopup={false}
                  highContrast={highContrast}
                  reduceMotion={reduceMotionEnabled}
                  ariaLabel="Open Emoji keyboard"
                  onPressStart={() => playFeedback('space')}
                  onTrigger={() => toggleDrawer('emoji')}
                />
              )}

              <div className="relative select-none touch-none" style={{ flexGrow: emojiButtonEnabled ? 3.8 : 4.5, flexBasis: 0 }}>
                <button
                  type="button"
                  aria-label="Spacebar — drag horizontally to scrub cursor, hold for assigned action"
                  onPointerDown={handleSpacePointerDown}
                  onPointerMove={handleSpacePointerMove}
                  onPointerUp={() => handleSpacePointerUp(true)}
                  onPointerCancel={() => handleSpacePointerUp(false)}
                  onContextMenu={(e) => e.preventDefault()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      playFeedback('space');
                      onCommitText(' ');
                    }
                  }}
                  className="flex w-full cursor-ew-resize items-center justify-center text-xs font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B92B27]"
                  style={{
                    height: `${effectiveKeyHeight}px`,
                    borderRadius: `${theme.radiusPx ?? 10}px`,
                    backgroundColor: theme.keyFace,
                    color: isScrubbingSpace ? theme.accentFace : theme.toolbarMuted,
                    border: highContrast
                      ? `2px solid ${theme.keyText}`
                      : `1px solid ${isScrubbingSpace ? theme.accentFace : theme.keyBorder}`,
                    boxShadow: [
                      `0 ${spacePressed ? 1 : 4}px 0 0 ${theme.keyBevel}`,
                      spacePressed
                        ? '0 1px 2px rgba(0,0,0,0.2)'
                        : '0 4px 8px -2px rgba(0,0,0,0.22)',
                      theme.keyDishShadow,
                      theme.neonGlow ?? '',
                    ]
                      .filter(Boolean)
                      .join(', '),
                    transform: `translateY(${spacePressed ? 3 : 0}px)`,
                    transition: spacePressed
                      ? 'transform 40ms ease, box-shadow 40ms ease'
                      : 'transform 120ms cubic-bezier(0.22, 1.35, 0.36, 1), box-shadow 120ms ease',
                  }}
                >
                  <span className="pointer-events-none truncate px-2">
                    {isScrubbingSpace
                      ? '← Scrub cursor →'
                      : secondaryLang !== 'none'
                        ? `EN+${secondaryLang.toUpperCase()} · ${spaceActionHint}`
                        : `${layoutVariant.toUpperCase()} · ${spaceActionHint}`}
                  </span>
                </button>
              </div>

              <MechanicalKeycap
                label={<span className="text-lg font-medium">.</span>}
                popupText="."
                alternates={ACCENT_ALTERNATES['.']}
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="modifier"
                flexGrow={1}
                showPopup={showKeyPopup}
                showAltHints={showAltHints || settingsLongPressKey === 'period'}
                altHintOverride={settingsLongPressKey === 'period' ? '⚙' : undefined}
                longPressDelayMs={longPressDelayMs}
                highContrast={highContrast}
                ariaLabel="Period"
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => commitPunctuationSmart(override ?? '.')}
                onCustomLongPress={
                  settingsLongPressKey === 'period'
                    ? () => setDrawerOpen((d) => (d === 'settings' ? 'none' : 'settings'))
                    : undefined
                }
              />

              <MechanicalKeycap
                label={renderEnterLabel()}
                theme={theme}
                heightPx={effectiveKeyHeight}
                variant="accent"
                flexGrow={1.65}
                showPopup={false}
                highContrast={highContrast}
                ariaLabel={`Enter (${enterAction})`}
                onPressStart={() => playFeedback('return')}
                onTrigger={() => {
                  onEnterAction();
                  if (autoCapitalize && enterAction === 'newline') {
                    setShiftMode('single');
                  }
                }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );

  // One-Handed Mode side rail helper (Samsung / Gboard / SwiftKey)
  if (displayMode === 'one_hand_left' || displayMode === 'one_hand_right') {
    const isLeft = displayMode === 'one_hand_left';
    const rail = (
      <div className="flex w-[13%] min-w-[44px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#171717]/12 bg-[#171717]/6 p-2">
        <button
          type="button"
          onClick={() => onUpdateSetting('displayMode', 'standard' as KeyboardDisplayMode)}
          aria-label="Expand to full width keyboard"
          title="Expand to full width"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#171717]/15 bg-white text-[#171717] shadow-sm cursor-pointer hover:bg-[#FAF8F5]"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() =>
            onUpdateSetting('displayMode', isLeft ? 'one_hand_right' : 'one_hand_left')
          }
          aria-label={`Switch one-handed mode to ${isLeft ? 'right' : 'left'}`}
          title={`Switch to ${isLeft ? 'right' : 'left'} hand`}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#171717]/15 bg-white text-[#171717] shadow-sm cursor-pointer hover:bg-[#FAF8F5]"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
      </div>
    );

    return (
      <div className="flex w-full items-stretch gap-2.5">
        {!isLeft && rail}
        <div className="min-w-0 flex-1">{deckContent}</div>
        {isLeft && rail}
      </div>
    );
  }

  if (displayMode === 'floating') {
    return (
      <div className="mx-auto max-w-[680px] py-2">
        {deckContent}
      </div>
    );
  }

  return deckContent;
}

function ToolbarBtn({
  active,
  theme,
  onClick,
  ariaLabel,
  title,
  children,
}: {
  active: boolean;
  theme: KeyboardThemeSpec;
  onClick: () => void;
  ariaLabel: string;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      title={title}
      className="flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg px-1.5 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer shrink-0 whitespace-nowrap"
      style={{
        backgroundColor: active ? theme.accentFace : 'transparent',
        color: active ? theme.accentText : theme.toolbarText,
      }}
    >
      {children}
    </button>
  );
}
