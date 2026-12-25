import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowBigUp,
  ArrowBigUpDash,
  ArrowRight,
  Check,
  ClipboardList,
  CornerDownLeft,
  Delete,
  Mic,
  MicOff,
  Palette,
  Search,
  Send,
  Smile,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ACCENT_ALTERNATES,
  EXTENDED_ROWS,
  EnterActionType,
  KeyMotionEffect,
  KeyboardLayoutVariant,
  KeyboardMode,
  KeyboardThemeSpec,
  KeysCafeEffect,
  LETTER_LAYOUTS,
  NUMBER_ROW,
  QUICK_EMOJIS,
  SKIN_CATEGORIES,
  SYMBOL_ROWS,
  ShiftMode,
  SkinCategory,
} from '../data/keyboardData';
import { KeyAudioKind, SwitchProfileId, soundEngine } from '../engine/mechanicalAudio';
import { triggerHaptic } from '../engine/haptics';
import {
  DictationTone,
  SecondaryLanguage,
  SuggestionItem,
  cleanDictatedTranscript,
  decodeSwipePath,
  getWordSuggestions,
} from '../engine/textIntelligence';
import { MechanicalKeycap } from './MechanicalKeycap';

export interface TypeCraftKeyboardProps {
  theme: KeyboardThemeSpec;
  allSkins: KeyboardThemeSpec[];
  onThemeChange: (id: string) => void;
  soundProfile: SwitchProfileId;
  soundEnabled: boolean;
  onToggleSound: () => void;
  volume: number;
  hapticEnabled: boolean;
  hapticStrength: number;
  keyHeightPx: number;
  showKeyPopup: boolean;
  showNumberRow: boolean;
  showSuggestions: boolean;
  autoCorrect: boolean;
  onToggleAutoCorrect: () => void;
  swipeTypingEnabled: boolean;
  swipeTrailWidth: number;
  swipeTrailColor: string;
  effectOverride: KeysCafeEffect | 'theme';
  motionOverride: KeyMotionEffect | 'theme';
  layoutVariant: KeyboardLayoutVariant;
  doubleSpacePeriod: boolean;
  autoCapitalize: boolean;
  enterAction: EnterActionType;
  whisperMode: boolean;
  dictationTone: DictationTone;
  secondaryLang: SecondaryLanguage;
  personalDictionary: string[];
  highContrast: boolean;
  wpm: number;
  currentText: string;
  cursorPos: number;
  clipboardHistory: string[];
  onCommitText: (text: string) => void;
  onReplaceActiveWord: (word: string, appendSpace?: boolean) => void;
  onBackspace: () => void;
  onMoveCursor: (delta: number) => void;
  onEnterAction: () => void;
  onClearClipboard: () => void;
  onNotify: (msg: string) => void;
  onOpenStudio?: () => void;
  onTypoBackspaced?: (char: string) => void;
  shouldAutoCap: boolean;
}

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
  onThemeChange,
  soundProfile,
  soundEnabled,
  onToggleSound,
  volume,
  hapticEnabled,
  hapticStrength,
  keyHeightPx,
  showKeyPopup,
  showNumberRow,
  showSuggestions,
  autoCorrect,
  onToggleAutoCorrect,
  swipeTypingEnabled,
  swipeTrailWidth,
  swipeTrailColor,
  effectOverride,
  motionOverride,
  layoutVariant,
  doubleSpacePeriod,
  autoCapitalize,
  enterAction,
  whisperMode,
  dictationTone,
  secondaryLang,
  personalDictionary,
  highContrast,
  wpm,
  currentText,
  cursorPos,
  clipboardHistory,
  onCommitText,
  onReplaceActiveWord,
  onBackspace,
  onMoveCursor,
  onEnterAction,
  onClearClipboard,
  onNotify,
  onOpenStudio,
  onTypoBackspaced,
  shouldAutoCap,
}: TypeCraftKeyboardProps) {
  const [mode, setMode] = useState<KeyboardMode>('letters');
  const [shiftMode, setShiftMode] = useState<ShiftMode>(autoCapitalize ? 'single' : 'normal');
  const [drawerOpen, setDrawerOpen] = useState<'none' | 'themes' | 'clipboard' | 'emoji'>('none');
  const [themeCategoryFilter, setThemeCategoryFilter] = useState<'All' | SkinCategory>('All');
  const [themeSearch, setThemeSearch] = useState('');
  const [isScrubbingSpace, setIsScrubbingSpace] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [trailPoints, setTrailPoints] = useState<TrailPoint[]>([]);

  const lastShiftTapRef = useRef<number>(0);
  const lastSpaceTapRef = useRef<number>(0);
  const lastAutoCapBoundaryRef = useRef<number>(-1);
  const spacePointerStartXRef = useRef<number | null>(null);
  const spaceScrubAccumRef = useRef<number>(0);
  const spaceMovedRef = useRef<boolean>(false);
  const backspaceTimerRef = useRef<number | null>(null);
  const backspaceRepeatCountRef = useRef<number>(0);
  const recognitionRef = useRef<ReturnType<() => { stop: () => void }> | null>(null);
  const matrixRef = useRef<HTMLDivElement | null>(null);
  const swipeActiveRef = useRef(false);
  const swipeLettersRef = useRef<string[]>([]);
  const onBackspaceRef = useRef(onBackspace);
  onBackspaceRef.current = onBackspace;

  // Smart auto-capitalization: triggers once per sentence boundary so users can manually toggle Shift off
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

  const suggestions: SuggestionItem[] = useMemo(() => {
    if (!showSuggestions) return [];
    return getWordSuggestions(currentText, cursorPos, personalDictionary, secondaryLang);
  }, [showSuggestions, currentText, cursorPos, personalDictionary, secondaryLang]);

  const autoCorrectionCandidate = useMemo(
    () => (autoCorrect ? suggestions.find((s) => s.isCorrection)?.word ?? null : null),
    [autoCorrect, suggestions],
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

  useEffect(() => () => stopBackspaceRepeat(), [stopBackspaceRepeat]);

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

  const handleKeyCommit = (rawChar: string) => {
    if (mode === 'letters') {
      // If user glided across 2+ letters, let the glide decoder handle commit on release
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
    // In symbols/extended mode (including numbers 0-9), ALWAYS commit exact character
    onCommitText(rawChar);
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
    setIsScrubbingSpace(true);
    playFeedback('space');
  };

  const handleSpacePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (spacePointerStartXRef.current === null) return;
    const dx = e.clientX - spacePointerStartXRef.current;
    spacePointerStartXRef.current = e.clientX;
    spaceScrubAccumRef.current += dx;
    const thresholdPx = 11;
    if (Math.abs(spaceScrubAccumRef.current) >= thresholdPx) {
      const steps = Math.trunc(spaceScrubAccumRef.current / thresholdPx);
      if (steps !== 0) {
        spaceMovedRef.current = true;
        spaceScrubAccumRef.current -= steps * thresholdPx;
        onMoveCursor(steps);
        triggerHaptic('click', hapticEnabled, hapticStrength * 0.4);
      }
    }
  };

  const handleSpacePointerUp = (commit: boolean) => {
    const didScrub = spaceMovedRef.current;
    spacePointerStartXRef.current = null;
    spaceScrubAccumRef.current = 0;
    spaceMovedRef.current = false;
    setIsScrubbingSpace(false);

    if (!commit || didScrub) return;

    // Auto-correction on Space if enabled and an exact/fuzzy fix is queued
    if (autoCorrect && autoCorrectionCandidate) {
      onReplaceActiveWord(autoCorrectionCandidate, true);
      onNotify(`Auto-corrected to "${autoCorrectionCandidate}"`);
      return;
    }

    const now = Date.now();
    if (doubleSpacePeriod && now - lastSpaceTapRef.current < 300 && cursorPos >= 2) {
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
    if (!swipeTypingEnabled || mode !== 'letters') return;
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
    if (!swipeActiveRef.current || !swipeTypingEnabled || mode !== 'letters') return;
    const rect = matrixRef.current?.getBoundingClientRect();
    if (!rect) return;
    const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    setTrailPoints((prev) => (prev.length > 48 ? [...prev.slice(1), point] : [...prev, point]));

    const el = document.elementFromPoint(e.clientX, e.clientY);
    const keyBtn = el?.closest<HTMLElement>('[data-key-char]');
    const ch = keyBtn?.dataset.keyChar;
    if (ch && /[a-zA-Z]/.test(ch)) {
      const lower = ch.toLowerCase();
      const arr = swipeLettersRef.current;
      if (arr[arr.length - 1] !== lower) {
        arr.push(lower);
      }
    }
  };

  const handleMatrixPointerEnd = () => {
    if (!swipeActiveRef.current) return;
    swipeActiveRef.current = false;
    const visited = [...swipeLettersRef.current];
    swipeLettersRef.current = [];
    setTrailPoints([]);

    // Only commit glide word if the user actually glided across 3+ distinct letters
    if (visited.length >= 3) {
      const decoded = decodeSwipePath(visited, personalDictionary, secondaryLang);
      if (decoded) {
        const needsLeadingSpace = cursorPos > 0 && !/[\s\n]/.test(currentText[cursorPos - 1]);
        const cased =
          shiftMode !== 'normal' ? decoded[0].toUpperCase() + decoded.slice(1) : decoded;
        onCommitText(`${needsLeadingSpace ? ' ' : ''}${cased} `);
        if (shiftMode === 'single') setShiftMode('normal');
        playFeedback('space');
        onNotify(`Glide typed: "${cased}"`);
      }
    }
  };

  // Real Web Speech API Dictation with QuillFlow Smart Cleanup + Tone Formatting
  const toggleVoiceDictation = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      // Honest graceful fallback: run a sample smart-cleanup demo so users can still inspect the tone formatter
      const demoRaw = 'um hello uh just wanted to say that typecraft dictation is really working great';
      const cleaned = cleanDictatedTranscript(demoRaw, dictationTone);
      const prefix = cursorPos > 0 && !/[\s\n]/.test(currentText[cursorPos - 1]) ? ' ' : '';
      onCommitText(prefix + cleaned + ' ');
      onNotify(`Mic unavailable here — ran Smart Cleanup (${dictationTone})`);
      return;
    }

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
                : 'en-US';
      rec.interimResults = false;
      rec.continuous = false;
      rec.onresult = (ev) => {
        const raw = ev.results?.[0]?.[0]?.transcript ?? '';
        if (raw) {
          const cleaned = cleanDictatedTranscript(raw, dictationTone);
          const prefix = cursorPos > 0 && !/[\s\n]/.test(currentText[cursorPos - 1]) ? ' ' : '';
          onCommitText(prefix + cleaned + ' ');
          onNotify(`Dictated (${dictationTone} · fillers removed)`);
        }
      };
      rec.onerror = (ev) => {
        setIsListening(false);
        onNotify(`Dictation error: ${ev.error ?? 'mic unavailable'}`);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
      onNotify(whisperMode ? 'Whisper dictation listening...' : 'Listening for voice dictation...');
    } catch {
      setIsListening(false);
      onNotify('Unable to start microphone in this browser');
    }
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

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

  return (
    <div
      className="w-full overflow-hidden rounded-[22px] transition-colors duration-200"
      style={{
        backgroundColor: theme.deckBg,
        border: `1px solid ${theme.deckBorder}`,
        boxShadow: '0 22px 44px -18px rgba(0, 0, 0, 0.28), 0 4px 12px -4px rgba(0, 0, 0, 0.14)',
      }}
    >
      {/* Top Utility Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-1.5 sm:px-3.5"
        style={{
          backgroundColor: theme.toolbarBg,
          borderBottom: `1px solid ${theme.toolbarBorder}`,
          color: theme.toolbarText,
        }}
      >
        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => (prev === 'themes' ? 'none' : 'themes'))}
            aria-label="Browse 50+ keyboard skins"
            aria-expanded={drawerOpen === 'themes'}
            className="flex h-8.5 items-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: drawerOpen === 'themes' ? theme.accentFace : 'transparent',
              color: drawerOpen === 'themes' ? theme.accentText : theme.toolbarText,
            }}
          >
            <Palette className="h-3.5 w-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">Skins ({allSkins.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => (prev === 'emoji' ? 'none' : 'emoji'))}
            aria-label="Open emoji picker"
            aria-expanded={drawerOpen === 'emoji'}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-lg transition-opacity hover:opacity-80 cursor-pointer shrink-0"
            style={{
              backgroundColor: drawerOpen === 'emoji' ? theme.accentFace : 'transparent',
              color: drawerOpen === 'emoji' ? theme.accentText : theme.toolbarText,
            }}
          >
            <Smile className="h-4 w-4" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => (prev === 'clipboard' ? 'none' : 'clipboard'))}
            aria-label="Open clipboard history"
            aria-expanded={drawerOpen === 'clipboard'}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-lg transition-opacity hover:opacity-80 cursor-pointer shrink-0"
            style={{
              backgroundColor: drawerOpen === 'clipboard' ? theme.accentFace : 'transparent',
              color: drawerOpen === 'clipboard' ? theme.accentText : theme.toolbarText,
            }}
          >
            <ClipboardList className="h-4 w-4" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={onToggleAutoCorrect}
            aria-label="Toggle auto-correction"
            aria-pressed={autoCorrect}
            className="flex h-8.5 items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap"
            style={{
              color: autoCorrect ? theme.accentFace : theme.toolbarMuted,
              border: autoCorrect ? `1px solid ${theme.accentFace}` : '1px solid transparent',
            }}
          >
            <span>AC {autoCorrect ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute key sounds' : 'Unmute key sounds'}
            aria-pressed={!soundEnabled}
            className="flex h-8.5 w-8.5 items-center justify-center rounded-lg transition-opacity hover:opacity-80 cursor-pointer shrink-0"
            style={{ color: theme.toolbarText }}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" strokeWidth={2} />
            ) : (
              <VolumeX className="h-4 w-4 opacity-55" strokeWidth={2} />
            )}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {/* QuillFlow Smart Voice Dictation Trigger */}
          <button
            type="button"
            onClick={toggleVoiceDictation}
            aria-label={isListening ? 'Stop voice dictation' : 'Start smart voice dictation'}
            className="flex h-8.5 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: isListening ? '#DC2626' : theme.accentFace,
              color: isListening ? '#FFFFFF' : theme.accentText,
            }}
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span>{isListening ? 'Stop' : whisperMode ? 'Whisper' : 'Dictate'}</span>
          </button>

          <div
            className="pl-1 text-xs tabular-nums whitespace-nowrap shrink-0"
            style={{ color: theme.toolbarMuted, fontFamily: '"JetBrains Mono", monospace' }}
          >
            {wpm} WPM
          </div>
        </div>
      </div>

      {/* Word Suggestions & Auto-Correction Strip */}
      {showSuggestions && drawerOpen === 'none' && (
        <div
          className="grid grid-cols-3 divide-x px-1 py-1"
          style={{
            backgroundColor: theme.toolbarBg,
            borderBottom: `1px solid ${theme.toolbarBorder}`,
            borderColor: theme.toolbarBorder,
          }}
          role="region"
          aria-label="Word suggestions"
        >
          {suggestions.length > 0 ? (
            suggestions.map((item, idx) => (
              <button
                key={`${item.word}-${idx}`}
                type="button"
                onClick={() => {
                  playFeedback('letter');
                  if (item.source === 'next') {
                    const pad = cursorPos > 0 && !/[\s\n]/.test(currentText[cursorPos - 1]) ? ' ' : '';
                    onCommitText(`${pad}${item.word} `);
                  } else {
                    onReplaceActiveWord(item.word, true);
                  }
                }}
                className="flex h-8 items-center justify-center truncate px-2 text-xs transition-opacity hover:opacity-75 cursor-pointer sm:text-[13px]"
                style={{
                  color: item.isCorrection ? theme.accentFace : theme.toolbarText,
                  fontWeight: item.isCorrection || idx === 1 ? 600 : 400,
                }}
              >
                <span className="truncate">{item.word}</span>
              </button>
            ))
          ) : (
            <div className="col-span-3 flex h-8 items-center justify-center text-[11px]" style={{ color: theme.toolbarMuted }}>
              Type or glide across letters for suggestions
            </div>
          )}
        </div>
      )}

      {/* Expandable 54+ Skin Browser */}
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
            {filteredSkins.map((spec) => {
              const active = spec.id === theme.id;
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

      {/* Expandable Emoji Drawer */}
      {drawerOpen === 'emoji' && (
        <div
          className="px-3 py-2.5 sm:px-4"
          style={{
            backgroundColor: theme.toolbarBg,
            borderBottom: `1px solid ${theme.toolbarBorder}`,
          }}
        >
          <div className="grid grid-cols-10 gap-1">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  playFeedback('letter');
                  onCommitText(em);
                }}
                className="flex h-9 items-center justify-center rounded-lg text-lg transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                style={{ backgroundColor: 'rgba(128,128,128,0.08)' }}
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Expandable Clipboard History Drawer */}
      {drawerOpen === 'clipboard' && (
        <div
          className="px-3 py-3 sm:px-4"
          style={{
            backgroundColor: theme.toolbarBg,
            borderBottom: `1px solid ${theme.toolbarBorder}`,
            color: theme.toolbarText,
          }}
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: theme.toolbarMuted }}>
              Local clipboard history ({clipboardHistory.length}/10)
            </span>
            <div className="flex items-center gap-2">
              {clipboardHistory.length > 0 && (
                <button
                  type="button"
                  onClick={onClearClipboard}
                  className="text-xs underline-offset-2 hover:underline cursor-pointer"
                  style={{ color: theme.toolbarMuted }}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setDrawerOpen('none')}
                aria-label="Close clipboard drawer"
                className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          {clipboardHistory.length === 0 ? (
            <p className="py-2 text-xs" style={{ color: theme.toolbarMuted }}>
              Copy text from the playground above to pin snippets here.
            </p>
          ) : (
            <div className="studio-scroll flex max-h-36 flex-col gap-1.5 overflow-y-auto pr-1">
              {clipboardHistory.map((clip, i) => (
                <button
                  key={`${i}-${clip.slice(0, 12)}`}
                  type="button"
                  onClick={() => {
                    playFeedback('letter');
                    onCommitText(clip);
                    setDrawerOpen('none');
                  }}
                  className="truncate rounded-lg px-3 py-2 text-left text-xs transition-opacity hover:opacity-85 cursor-pointer"
                  style={{
                    backgroundColor: theme.keyFace,
                    color: theme.keyText,
                    border: `1px solid ${theme.keyBorder}`,
                  }}
                >
                  {clip}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Keycap Matrix with Glide/Swipe Trail Overlay */}
      <div
        ref={matrixRef}
        className="relative flex flex-col gap-2 px-2 pb-3.5 pt-2.5 sm:gap-2.5 sm:px-3.5 sm:pb-4 sm:pt-3"
        onPointerDown={handleMatrixPointerDown}
        onPointerMove={handleMatrixPointerMove}
        onPointerUp={handleMatrixPointerEnd}
        onPointerCancel={handleMatrixPointerEnd}
        onPointerLeave={handleMatrixPointerEnd}
      >
        {/* Keys Cafe Customizable Swipe Trail SVG Overlay */}
        {swipePathD && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 h-full w-full"
          >
            <path
              d={swipePathD}
              fill="none"
              stroke={swipeTrailColor || theme.trailColor || theme.accentFace}
              strokeWidth={swipeTrailWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.78}
            />
          </svg>
        )}

        {/* Optional Dedicated Number Row (1–0) on Letter Layouts */}
        {showNumberRow && mode === 'letters' && (
          <div className="flex items-center gap-1 sm:gap-1.5">
            {NUMBER_ROW.map((num) => (
              <MechanicalKeycap
                key={`num-${num}`}
                dataKeyChar={num}
                label={<span className="text-[14px] font-semibold sm:text-[15px]">{num}</span>}
                popupText={num}
                alternates={ACCENT_ALTERNATES[num]}
                theme={theme}
                heightPx={Math.max(36, Math.round(keyHeightPx * 0.78))}
                showPopup={showKeyPopup}
                highContrast={highContrast}
                effectOverride={resolvedEffect}
                motionOverride={resolvedMotion}
                ariaLabel={`Number ${num}`}
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => onCommitText(override ?? num)}
              />
            ))}
          </div>
        )}

        {/* Row 1 */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {currentRows[0].map((ch) => {
            const display = mode === 'letters' && shiftMode !== 'normal' ? ch.toUpperCase() : ch;
            const alts = ACCENT_ALTERNATES[ch]?.map((a) =>
              mode === 'letters' && shiftMode !== 'normal' ? a.toUpperCase() : a,
            );
            return (
              <MechanicalKeycap
                key={`${mode}-${layoutVariant}-r1-${ch}`}
                dataKeyChar={ch}
                label={<span className="text-[17px] font-medium sm:text-[19px]">{display}</span>}
                popupText={display}
                alternates={alts}
                theme={theme}
                heightPx={keyHeightPx}
                showPopup={showKeyPopup}
                highContrast={highContrast}
                effectOverride={resolvedEffect}
                motionOverride={resolvedMotion}
                ariaLabel={`Key ${display}`}
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => handleKeyCommit(override ?? ch)}
              />
            );
          })}
        </div>

        {/* Row 2 */}
        <div
          className={`flex items-center gap-1.5 sm:gap-2 ${
            mode === 'letters' && layoutVariant === 'qwerty' ? 'px-3 sm:px-5' : ''
          }`}
        >
          {currentRows[1].map((ch) => {
            const display = mode === 'letters' && shiftMode !== 'normal' ? ch.toUpperCase() : ch;
            const alts = ACCENT_ALTERNATES[ch]?.map((a) =>
              mode === 'letters' && shiftMode !== 'normal' ? a.toUpperCase() : a,
            );
            return (
              <MechanicalKeycap
                key={`${mode}-${layoutVariant}-r2-${ch}`}
                dataKeyChar={ch}
                label={<span className="text-[17px] font-medium sm:text-[19px]">{display}</span>}
                popupText={display}
                alternates={alts}
                theme={theme}
                heightPx={keyHeightPx}
                showPopup={showKeyPopup}
                highContrast={highContrast}
                effectOverride={resolvedEffect}
                motionOverride={resolvedMotion}
                ariaLabel={`Key ${display}`}
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => handleKeyCommit(override ?? ch)}
              />
            );
          })}
        </div>

        {/* Row 3 */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {mode === 'letters' ? (
            <MechanicalKeycap
              label={shiftIcon}
              theme={theme}
              heightPx={keyHeightPx}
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
              heightPx={keyHeightPx}
              variant="modifier"
              flexGrow={1.45}
              showPopup={false}
              highContrast={highContrast}
              ariaLabel={mode === 'symbols' ? 'Extended symbols' : 'Numbers and basic symbols'}
              onPressStart={() => playFeedback('space')}
              onTrigger={() => setMode(mode === 'symbols' ? 'extended' : 'symbols')}
            />
          )}

          {currentRows[2].map((ch) => {
            const display = mode === 'letters' && shiftMode !== 'normal' ? ch.toUpperCase() : ch;
            const alts = ACCENT_ALTERNATES[ch]?.map((a) =>
              mode === 'letters' && shiftMode !== 'normal' ? a.toUpperCase() : a,
            );
            return (
              <MechanicalKeycap
                key={`${mode}-${layoutVariant}-r3-${ch}`}
                dataKeyChar={ch}
                label={<span className="text-[17px] font-medium sm:text-[19px]">{display}</span>}
                popupText={display}
                alternates={alts}
                theme={theme}
                heightPx={keyHeightPx}
                showPopup={showKeyPopup}
                highContrast={highContrast}
                effectOverride={resolvedEffect}
                motionOverride={resolvedMotion}
                ariaLabel={`Key ${display}`}
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => handleKeyCommit(override ?? ch)}
              />
            );
          })}

          <MechanicalKeycap
            label={<Delete className="h-4.5 w-4.5" strokeWidth={1.9} />}
            theme={theme}
            heightPx={keyHeightPx}
            variant="modifier"
            flexGrow={1.45}
            showPopup={false}
            highContrast={highContrast}
            ariaLabel="Backspace"
            onPressStart={() => playFeedback('backspace')}
            onTrigger={handleBackspaceTap}
            onLongPressRepeatStart={startBackspaceRepeat}
            onLongPressRepeatEnd={stopBackspaceRepeat}
          />
        </div>

        {/* Row 4: Mode Switch, Comma, Spacebar (scrub + double-space), Period, Dynamic Enter */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <MechanicalKeycap
            label={
              <span className="text-xs font-semibold tracking-wide">
                {mode === 'letters' ? '?123' : 'ABC'}
              </span>
            }
            theme={theme}
            heightPx={keyHeightPx}
            variant="modifier"
            flexGrow={1.45}
            showPopup={false}
            highContrast={highContrast}
            ariaLabel={mode === 'letters' ? 'Switch to numbers and symbols' : 'Switch to letters'}
            onPressStart={() => playFeedback('space')}
            onTrigger={() => setMode(mode === 'letters' ? 'symbols' : 'letters')}
          />

          <MechanicalKeycap
            label={<span className="text-lg font-medium">,</span>}
            popupText=","
            theme={theme}
            heightPx={keyHeightPx}
            variant="modifier"
            flexGrow={1}
            showPopup={showKeyPopup}
            highContrast={highContrast}
            ariaLabel="Comma"
            onPressStart={() => playFeedback('letter')}
            onTrigger={() => onCommitText(',')}
          />

          <div className="relative select-none touch-none" style={{ flexGrow: 4.5, flexBasis: 0 }}>
            <button
              type="button"
              aria-label="Spacebar — drag horizontally to move cursor"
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
                height: `${keyHeightPx}px`,
                borderRadius: `${theme.radiusPx ?? 10}px`,
                backgroundColor: theme.keyFace,
                color: isScrubbingSpace ? theme.accentFace : theme.toolbarMuted,
                border: highContrast
                  ? `2px solid ${theme.keyText}`
                  : `1px solid ${isScrubbingSpace ? theme.accentFace : theme.keyBorder}`,
                boxShadow: [
                  `0 ${isScrubbingSpace ? 1 : 4}px 0 0 ${theme.keyBevel}`,
                  isScrubbingSpace
                    ? '0 1px 2px rgba(0,0,0,0.2)'
                    : '0 4px 8px -2px rgba(0,0,0,0.22)',
                  theme.keyDishShadow,
                  theme.neonGlow ?? '',
                ]
                  .filter(Boolean)
                  .join(', '),
                transform: `translateY(${isScrubbingSpace ? 3 : 0}px)`,
                transition: isScrubbingSpace
                  ? 'transform 40ms ease, box-shadow 40ms ease'
                  : 'transform 120ms cubic-bezier(0.22, 1.35, 0.36, 1), box-shadow 120ms ease',
              }}
            >
              <span className="pointer-events-none truncate px-2">
                {isScrubbingSpace
                  ? '← Scrub cursor →'
                  : secondaryLang !== 'none'
                    ? `TypeCraft · EN+${secondaryLang.toUpperCase()}`
                    : `TypeCraft · ${layoutVariant.toUpperCase()}`}
              </span>
            </button>
          </div>

          <MechanicalKeycap
            label={<span className="text-lg font-medium">.</span>}
            popupText="."
            alternates={ACCENT_ALTERNATES['.']}
            theme={theme}
            heightPx={keyHeightPx}
            variant="modifier"
            flexGrow={1}
            showPopup={showKeyPopup}
            highContrast={highContrast}
            ariaLabel="Period"
            onPressStart={() => playFeedback('letter')}
            onTrigger={(override) => onCommitText(override ?? '.')}
          />

          <MechanicalKeycap
            label={renderEnterLabel()}
            theme={theme}
            heightPx={keyHeightPx}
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
      </div>
    </div>
  );
}
