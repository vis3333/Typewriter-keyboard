import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Coffee, Copy, Download, Heart, Mic, Plus, RotateCcw, Volume2, X } from 'lucide-react';
import {
  BUILTIN_SKINS,
  DISPLAY_MODE_OPTIONS,
  ENTER_ACTION_OPTIONS,
  EnterActionType,
  KeyMotionEffect,
  KeyboardThemeSpec,
  KeysCafeEffect,
  LAYOUT_OPTIONS,
  PRACTICE_SENTENCES,
  SETTINGS_KEY_OPTIONS,
  SPACE_LONG_PRESS_OPTIONS,
} from './data/keyboardData';
import {
  SWITCH_PROFILES,
  SwitchProfileId,
  generateAndroidRawWavAssets,
  soundEngine,
} from './engine/mechanicalAudio';
import {
  DEFAULT_TEXT_SHORTCUTS,
  DictationTone,
  SecondaryLanguage,
  SpellCheckIssue,
  TextShortcut,
  WritingAssistAction,
  applyWritingAssist,
  checkSpelling,
  getActiveWordToken,
} from './engine/textIntelligence';
import {
  AiAssistMode,
  fetchAiAssist,
  fetchAiSmartReplies,
  fetchAiTranslation,
} from './engine/aiClient';
import {
  DYNAMIC_APP_PROFILES,
  DynamicAppId,
  getDynamicAppProfile,
  resolveDynamicTheme,
} from './engine/dynamicTheme';
import { ClipboardItem, KeyboardSettingsState } from './components/KeyboardPanels';
import { TypeCraftKeyboard } from './components/TypeCraftKeyboard';
import { MediaItem, isSafeMediaUrl } from './data/mediaLibrary';
import { ThemeStudio } from './components/ThemeStudio';
import { SetupWizardPreview } from './components/SetupWizardPreview';
import { SourceCodeExplorer } from './components/SourceCodeExplorer';
import { ALL_ANDROID_FILES } from './androidProject';
import { buildZipBlob } from './utils/zipBuilder';

const INITIAL_SAMPLE =
  'TypeCraft blends Gboard emoji, SwiftKey smart writing, and Samsung Keys Cafe.\n\nTry "teh" + Space, type "12+8=" for inline math, type "omw" for a shortcut, or tap the mic to speak.';

const CUSTOM_THEMES_STORAGE_KEY = 'typecraft_custom_themes_v1';
const PERSONAL_DICT_STORAGE_KEY = 'typecraft_personal_dict_v1';
const WORD_FREQ_STORAGE_KEY = 'typecraft_word_freq_v1';
const SETTINGS_STORAGE_KEY = 'typecraft_settings_v3';
const RECENT_EMOJIS_STORAGE_KEY = 'typecraft_recent_emojis_v1';
const CUSTOM_MEDIA_STORAGE_KEY = 'typecraft_custom_media_v1';
const RECENT_MEDIA_STORAGE_KEY = 'typecraft_recent_media_v1';
const SHORTCUTS_STORAGE_KEY = 'typecraft_shortcuts_v1';
const DEVELOPER_UPI_ID = 'vr.vishalrana33@okaxis';
const DEVELOPER_UPI_URI =
  'upi://pay?pa=vr.vishalrana33@okaxis&pn=Vishal%20Rana&tn=Support%20TypeCraft%20IME&cu=INR';

const BILINGUAL_OPTIONS: Array<{ id: SecondaryLanguage; label: string }> = [
  { id: 'none', label: 'Off' },
  { id: 'es', label: 'Spanish' },
  { id: 'fr', label: 'French' },
  { id: 'de', label: 'German' },
  { id: 'pt', label: 'Portuguese' },
];

const TONE_OPTIONS: Array<{ id: DictationTone; label: string }> = [
  { id: 'natural', label: 'Natural' },
  { id: 'casual', label: 'Casual' },
  { id: 'professional', label: 'Professional' },
  { id: 'concise', label: 'Concise' },
];

const DEFAULT_SETTINGS: KeyboardSettingsState = {
  dynamicThemeEnabled: true,
  emojiButtonEnabled: true,
  voiceButtonEnabled: true,
  handsFreeVoiceEnabled: true,
  aiPredictionsEnabled: true,
  aiWritingAssistEnabled: true,
  emojiSuggestionsEnabled: true,
  smartWritingEnabled: true,
  inlineCalculatorEnabled: true,
  textShortcutsEnabled: true,
  reduceMotionEnabled: false,
  commaLongPressEnabled: true,
  settingsLongPressKey: 'comma',
  spaceLongPressAction: 'voice',
  spellCheckEnabled: true,
  autoCorrect: true,
  showSuggestions: true,
  showNumberRow: true,
  autoCapitalize: true,
  doubleSpacePeriod: true,
  autoSpaceAfterPunctuation: false,
  showKeyPopup: true,
  showAltHints: true,
  soundEnabled: true,
  hapticEnabled: true,
  swipeTypingEnabled: true,
  cursorScrubEnabled: true,
  incognitoMode: false,
  highContrast: false,
  longPressDelayMs: 360,
  keyHeightPx: 50,
  layoutVariant: 'qwerty',
  displayMode: 'standard',
  toolbarCollapsed: false,
};

interface EditorState {
  text: string;
  start: number;
  end: number;
}

export default function App() {
  const [customThemes, setCustomThemes] = useState<KeyboardThemeSpec[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as KeyboardThemeSpec[]) : [];
    } catch {
      return [];
    }
  });

  const [personalDictionary, setPersonalDictionary] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(PERSONAL_DICT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['TypeCraft', 'QuillFlow', 'KeysCafe'];
    } catch {
      return ['TypeCraft', 'QuillFlow', 'KeysCafe'];
    }
  });
  const [newDictWord, setNewDictWord] = useState('');
  const [wordFrequencies, setWordFrequencies] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(WORD_FREQ_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });
  const [openCreatorSignal, setOpenCreatorSignal] = useState(0);

  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_EMOJIS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['😂', '❤️', '🔥', '👍', '✨', '🙏'];
    } catch {
      return ['😂', '❤️', '🔥', '👍', '✨', '🙏'];
    }
  });

  const [customMedia, setCustomMedia] = useState<MediaItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_MEDIA_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as MediaItem[]) : [];
      return Array.isArray(parsed)
        ? parsed.filter((m) => m && m.id && m.title && (!m.url || isSafeMediaUrl(m.url)))
        : [];
    } catch {
      return [];
    }
  });
  const [recentMedia, setRecentMedia] = useState<MediaItem[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_MEDIA_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as MediaItem[]) : [];
      return Array.isArray(parsed)
        ? parsed.filter((m) => m && m.id && m.title && (!m.url || isSafeMediaUrl(m.url)))
        : [];
    } catch {
      return [];
    }
  });
  const [attachedMedia, setAttachedMedia] = useState<MediaItem[]>([]);

  const [textShortcuts, setTextShortcuts] = useState<TextShortcut[]>(() => {
    try {
      const raw = localStorage.getItem(SHORTCUTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as TextShortcut[]) : DEFAULT_TEXT_SHORTCUTS;
    } catch {
      return DEFAULT_TEXT_SHORTCUTS;
    }
  });
  const [newShortcutTrigger, setNewShortcutTrigger] = useState('');
  const [newShortcutExpansion, setNewShortcutExpansion] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [smartReplies, setSmartReplies] = useState<string[]>([]);
  const [debouncedSpellText, setDebouncedSpellText] = useState(INITIAL_SAMPLE);

  const [settings, setSettings] = useState<KeyboardSettingsState>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      return raw ? { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<KeyboardSettingsState>) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [coffeeModalOpen, setCoffeeModalOpen] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(customThemes));
    } catch {
      // ignore quota errors
    }
  }, [customThemes]);

  useEffect(() => {
    try {
      localStorage.setItem(PERSONAL_DICT_STORAGE_KEY, JSON.stringify(personalDictionary));
    } catch {
      // ignore quota errors
    }
  }, [personalDictionary]);

  useEffect(() => {
    try {
      localStorage.setItem(WORD_FREQ_STORAGE_KEY, JSON.stringify(wordFrequencies));
    } catch {
      // ignore quota errors
    }
  }, [wordFrequencies]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_EMOJIS_STORAGE_KEY, JSON.stringify(recentEmojis));
    } catch {
      // ignore quota errors
    }
  }, [recentEmojis]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_MEDIA_STORAGE_KEY, JSON.stringify(customMedia));
    } catch {
      // ignore quota errors
    }
  }, [customMedia]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_MEDIA_STORAGE_KEY, JSON.stringify(recentMedia));
    } catch {
      // ignore quota errors
    }
  }, [recentMedia]);

  useEffect(() => {
    try {
      localStorage.setItem(SHORTCUTS_STORAGE_KEY, JSON.stringify(textShortcuts));
    } catch {
      // ignore quota errors
    }
  }, [textShortcuts]);

  const updateSetting = useCallback(
    <K extends keyof KeyboardSettingsState>(key: K, val: KeyboardSettingsState[K]) => {
      setSettings((prev) => ({ ...prev, [key]: val }));
    },
    [],
  );

  const allSkins = useMemo(() => [...customThemes, ...BUILTIN_SKINS], [customThemes]);

  // Core Non-Keyboard-Panel Preferences
  const [themeId, setThemeId] = useState<string>('olivetti');
  const [soundProfile, setSoundProfile] = useState<SwitchProfileId>('remington');
  const [volume, setVolume] = useState(0.85);
  const [hapticStrength, setHapticStrength] = useState(0.75);
  const [enterAction, setEnterAction] = useState<EnterActionType>('newline');
  const [effectOverride, setEffectOverride] = useState<KeysCafeEffect | 'theme'>('theme');
  const [motionOverride, setMotionOverride] = useState<KeyMotionEffect | 'theme'>('theme');
  const [swipeTrailWidth, setSwipeTrailWidth] = useState(5);
  const [swipeTrailColor, setSwipeTrailColor] = useState('#B92B27');
  const [secondaryLang, setSecondaryLang] = useState<SecondaryLanguage>('none');
  const [dictationTone, setDictationTone] = useState<DictationTone>('natural');
  const [whisperMode, setWhisperMode] = useState(false);
  const [floatingBubble, setFloatingBubble] = useState(false);

  // Atomic Playground Editor State + Undo/Redo Stacks
  const [editor, setEditor] = useState<EditorState>({
    text: INITIAL_SAMPLE,
    start: INITIAL_SAMPLE.length,
    end: INITIAL_SAMPLE.length,
  });
  const [undoCount, setUndoCount] = useState(0);
  const [redoCount, setRedoCount] = useState(0);
  const undoStackRef = useRef<EditorState[]>([]);
  const redoStackRef = useRef<EditorState[]>([]);

  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>([
    { id: 'seed-1', text: 'TypeCraft IME · 54+ Skins + Hybrid Settings Mode', pinned: true },
    { id: 'seed-2', text: 'Min SDK 26 · Target SDK 35 · Kotlin + Compose', pinned: false },
  ]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedPaper, setCopiedPaper] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [typoCounts, setTypoCounts] = useState<Record<string, number>>({});
  const [practiceIdx, setPracticeIdx] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const keystrokeTimesRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const [dynamicAppId, setDynamicAppId] = useState<DynamicAppId>('auto_screen');
  const [screenTone, setScreenTone] = useState<'auto' | 'light' | 'dark'>('auto');
  const [osPrefersDark, setOsPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (ev: MediaQueryListEvent) => setOsPrefersDark(ev.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const isDarkScreen = screenTone === 'auto' ? osPrefersDark : screenTone === 'dark';
  const activeDynamicApp = getDynamicAppProfile(dynamicAppId);

  const baseTheme = useMemo(
    () => allSkins.find((s) => s.id === themeId) ?? BUILTIN_SKINS[0],
    [allSkins, themeId],
  );
  const activeTheme = useMemo(
    () =>
      settings.dynamicThemeEnabled
        ? resolveDynamicTheme(baseTheme, dynamicAppId, isDarkScreen)
        : baseTheme,
    [baseTheme, settings.dynamicThemeEnabled, dynamicAppId, isDarkScreen],
  );
  const activeSwitch = SWITCH_PROFILES.find((s) => s.id === soundProfile) ?? SWITCH_PROFILES[0];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (el && document.activeElement === el) {
      el.setSelectionRange(editor.start, editor.end);
    }
  }, [editor]);

  const pushUndoSnapshot = useCallback((snapshot: EditorState) => {
    undoStackRef.current.push(snapshot);
    if (undoStackRef.current.length > 40) undoStackRef.current.shift();
    redoStackRef.current = [];
    setUndoCount(undoStackRef.current.length);
    setRedoCount(0);
  }, []);

  const applyEditorMutation = useCallback(
    (mutator: (prev: EditorState) => EditorState, saveUndo = true) => {
      setEditor((prev) => {
        const next = mutator(prev);
        if (saveUndo && next.text !== prev.text) {
          pushUndoSnapshot(prev);
        }
        return next;
      });
    },
    [pushUndoSnapshot],
  );

  const handleUndo = useCallback(() => {
    const previous = undoStackRef.current.pop();
    if (!previous) return;
    setEditor((current) => {
      redoStackRef.current.push(current);
      setUndoCount(undoStackRef.current.length);
      setRedoCount(redoStackRef.current.length);
      return previous;
    });
    showToast('Undid last edit');
  }, [showToast]);

  const handleRedo = useCallback(() => {
    const next = redoStackRef.current.pop();
    if (!next) return;
    setEditor((current) => {
      undoStackRef.current.push(current);
      setUndoCount(undoStackRef.current.length);
      setRedoCount(redoStackRef.current.length);
      return next;
    });
    showToast('Redid edit');
  }, [showToast]);

  const recordKeystrokes = useCallback((count: number) => {
    setTotalKeystrokes((n) => n + count);
    const now = performance.now();
    for (let i = 0; i < Math.min(count, 4); i++) {
      keystrokeTimesRef.current.push(now);
    }
    const cutoff = now - 15000;
    keystrokeTimesRef.current = keystrokeTimesRef.current.filter((t) => t >= cutoff);
    const arr = keystrokeTimesRef.current;
    if (arr.length >= 2) {
      const elapsedMin = Math.max(1500, now - arr[0]) / 60000;
      setWpm(Math.min(240, Math.round(arr.length / 5 / elapsedMin)));
    }
  }, []);

  const syncSelectionFromEl = () => {
    const el = textareaRef.current;
    if (!el) return;
    setEditor((prev) => ({
      ...prev,
      start: el.selectionStart ?? prev.text.length,
      end: el.selectionEnd ?? prev.text.length,
    }));
  };

  const handleCommitText = useCallback(
    (snippet: string) => {
      applyEditorMutation((prev) => {
        const s = Math.max(0, Math.min(prev.text.length, prev.start));
        const e = Math.max(s, Math.min(prev.text.length, prev.end));
        const nextText = prev.text.slice(0, s) + snippet + prev.text.slice(e);
        const nextPos = s + snippet.length;
        return { text: nextText, start: nextPos, end: nextPos };
      });
      recordKeystrokes(snippet.length);
    },
    [applyEditorMutation, recordKeystrokes],
  );

  const handleReplaceActiveWord = useCallback(
    (replacement: string, appendSpace = true, replaceLenOverride?: number) => {
      applyEditorMutation((prev) => {
        const suffix = appendSpace ? ' ' : '';
        if (replaceLenOverride !== undefined && replaceLenOverride > 0) {
          const start = Math.max(0, prev.start - replaceLenOverride);
          const nextText = prev.text.slice(0, start) + replacement + suffix + prev.text.slice(prev.end);
          const nextPos = start + replacement.length + suffix.length;
          return { text: nextText, start: nextPos, end: nextPos };
        }
        const token = getActiveWordToken(prev.text, prev.start);
        const nextText =
          prev.text.slice(0, token.start) + replacement + suffix + prev.text.slice(token.end);
        const nextPos = token.start + replacement.length + suffix.length;
        return { text: nextText, start: nextPos, end: nextPos };
      });
      recordKeystrokes(replacement.length);
    },
    [applyEditorMutation, recordKeystrokes],
  );

  const handleRecordRecentEmoji = useCallback((emoji: string) => {
    setRecentEmojis((prev) => [emoji, ...prev.filter((e) => e !== emoji)].slice(0, 24));
  }, []);

  const handlePickMedia = useCallback(
    (item: MediaItem) => {
      setAttachedMedia((prev) => [...prev, { ...item, id: `${item.id}_${Date.now()}` }].slice(-8));
      setRecentMedia((prev) => [item, ...prev.filter((m) => m.id !== item.id)].slice(0, 24));
      showToast(`Added ${item.type === 'gif' ? 'GIF' : 'sticker'}: ${item.title}`);
    },
    [showToast],
  );

  const handleAddCustomMedia = useCallback(
    (item: MediaItem) => {
      setCustomMedia((prev) => [item, ...prev.filter((m) => m.id !== item.id)].slice(0, 30));
      showToast(`Saved custom ${item.type === 'gif' ? 'GIF' : 'sticker'}: ${item.title}`);
    },
    [showToast],
  );

  const handleDeleteCustomMedia = useCallback(
    (id: string) => {
      setCustomMedia((prev) => prev.filter((m) => m.id !== id));
      showToast('Removed custom item');
    },
    [showToast],
  );

  const handleLearnWord = useCallback(
    (rawWord: string) => {
      if (settings.incognitoMode) return;
      const clean = rawWord.trim();
      if (clean.length < 2 || !/^[A-Za-zÀ-ÿ']+$/.test(clean)) return;
      const key = clean.toLowerCase();
      setWordFrequencies((prev) => ({
        ...prev,
        [key]: Math.min(200, (prev[key] ?? 0) + 1),
      }));
    },
    [settings.incognitoMode],
  );

  const handleBackspace = useCallback(() => {
    applyEditorMutation((prev) => {
      const s = Math.max(0, Math.min(prev.text.length, prev.start));
      const e = Math.max(s, Math.min(prev.text.length, prev.end));
      if (e > s) {
        return { text: prev.text.slice(0, s) + prev.text.slice(e), start: s, end: s };
      }
      if (s === 0) return prev;
      return {
        text: prev.text.slice(0, s - 1) + prev.text.slice(s),
        start: s - 1,
        end: s - 1,
      };
    });
  }, [applyEditorMutation]);

  const handleMoveCursor = useCallback((delta: number) => {
    setEditor((prev) => {
      const next = Math.max(0, Math.min(prev.text.length, prev.start + delta));
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(next, next);
      }
      return { ...prev, start: next, end: next };
    });
  }, []);

  const handleJumpEdge = useCallback((edge: 'start' | 'end' | 'up' | 'down') => {
    setEditor((prev) => {
      let next = prev.start;
      if (edge === 'start') {
        next = 0;
      } else if (edge === 'end') {
        next = prev.text.length;
      } else if (edge === 'up') {
        const lineStart = prev.text.lastIndexOf('\n', Math.max(0, prev.start - 1));
        if (lineStart <= 0) next = 0;
        else {
          const prevLineStart = prev.text.lastIndexOf('\n', lineStart - 1);
          const col = prev.start - (lineStart + 1);
          const prevLen = lineStart - (prevLineStart + 1);
          next = prevLineStart + 1 + Math.min(col, Math.max(0, prevLen));
        }
      } else if (edge === 'down') {
        const lineStart = prev.text.lastIndexOf('\n', Math.max(0, prev.start - 1));
        const col = prev.start - (lineStart + 1);
        const lineEnd = prev.text.indexOf('\n', prev.start);
        if (lineEnd === -1) next = prev.text.length;
        else {
          const nextLineEnd = prev.text.indexOf('\n', lineEnd + 1);
          const targetEnd = nextLineEnd === -1 ? prev.text.length : nextLineEnd;
          next = Math.min(targetEnd, lineEnd + 1 + col);
        }
      }
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(next, next);
      }
      return { ...prev, start: next, end: next };
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setEditor((prev) => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(0, prev.text.length);
      }
      return { ...prev, start: 0, end: prev.text.length };
    });
    showToast('Selected all text');
  }, [showToast]);

  const addClip = useCallback(
    (payload: string) => {
      const clean = payload.trim();
      if (!clean) return;
      if (settings.incognitoMode) {
        showToast('Incognito active — clipboard history paused');
        return;
      }
      setClipboardItems((prev) => {
        const existing = prev.find((i) => i.text === clean);
        if (existing) return prev;
        const pinned = prev.filter((i) => i.pinned);
        const unpinned = prev.filter((i) => !i.pinned);
        const nextUnpinned = [
          { id: `clip-${Date.now()}-${Math.floor(Math.random() * 999)}`, text: clean, pinned: false },
          ...unpinned,
        ].slice(0, Math.max(0, 15 - pinned.length));
        return [...pinned, ...nextUnpinned];
      });
    },
    [settings.incognitoMode, showToast],
  );

  const handleCopySelection = useCallback(async () => {
    const selected = editor.text.slice(editor.start, editor.end);
    const payload = selected || editor.text;
    if (!payload.trim()) return;
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // keep local clipboard
    }
    addClip(payload);
    showToast(selected ? 'Copied selection' : 'Copied full text');
  }, [editor, addClip, showToast]);

  const handleCutSelection = useCallback(async () => {
    const selected = editor.text.slice(editor.start, editor.end);
    const payload = selected || editor.text;
    if (!payload.trim()) return;
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // keep local clipboard
    }
    addClip(payload);
    applyEditorMutation((prev) => {
      if (prev.end > prev.start) {
        return {
          text: prev.text.slice(0, prev.start) + prev.text.slice(prev.end),
          start: prev.start,
          end: prev.start,
        };
      }
      return { text: '', start: 0, end: 0 };
    });
    showToast('Cut text to clipboard');
  }, [editor, addClip, applyEditorMutation, showToast]);

  const handlePasteClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        handleCommitText(text);
        showToast('Pasted from clipboard');
        return;
      }
    } catch {
      // Fallback to top saved clip
    }
    const fallback = clipboardItems[0]?.text;
    if (fallback) {
      handleCommitText(fallback);
      showToast('Pasted latest saved snippet');
    } else {
      showToast('Clipboard is empty');
    }
  }, [clipboardItems, handleCommitText, showToast]);

  const handleTogglePinClip = useCallback((id: string) => {
    setClipboardItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)),
    );
  }, []);

  const handleDeleteClip = useCallback((id: string) => {
    setClipboardItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearUnpinnedClips = useCallback(() => {
    setClipboardItems((prev) => prev.filter((item) => item.pinned));
    showToast('Cleared unpinned snippets');
  }, [showToast]);

  const handleEnterAction = useCallback(() => {
    if (enterAction === 'newline') {
      handleCommitText('\n');
    } else if (enterAction === 'send') {
      showToast('IME_ACTION_SEND triggered');
    } else if (enterAction === 'search') {
      showToast('IME_ACTION_SEARCH triggered');
    } else if (enterAction === 'done') {
      showToast('IME_ACTION_DONE triggered');
    } else if (enterAction === 'next') {
      showToast('IME_ACTION_NEXT triggered');
    }
  }, [enterAction, handleCommitText, showToast]);

  const handleCycleLanguage = useCallback(() => {
    const order: SecondaryLanguage[] = ['none', 'es', 'fr', 'de', 'pt'];
    const next = order[(order.indexOf(secondaryLang) + 1) % order.length];
    setSecondaryLang(next);
    const label = BILINGUAL_OPTIONS.find((o) => o.id === next)?.label ?? 'Off';
    showToast(`Bilingual dictionary: ${label}`);
  }, [secondaryLang, showToast]);

  const handleCycleSoundProfile = useCallback(() => {
    const idx = SWITCH_PROFILES.findIndex((p) => p.id === soundProfile);
    const nextProfile = SWITCH_PROFILES[(idx + 1) % SWITCH_PROFILES.length];
    setSoundProfile(nextProfile.id);
    const nextEnabled = nextProfile.id !== 'silent';
    updateSetting('soundEnabled', nextEnabled);
    if (nextEnabled) {
      soundEngine.play(nextProfile.id, 'letter', volume, true);
    }
    showToast(`Switch profile: ${nextProfile.shortName}`);
  }, [soundProfile, updateSetting, volume, showToast]);

  const handleTypoBackspaced = useCallback((ch: string) => {
    setTypoCounts((prev) => ({ ...prev, [ch]: (prev[ch] ?? 0) + 1 }));
  }, []);

  // Debounce spell check so typing stays instantaneous
  useEffect(() => {
    if (!settings.spellCheckEnabled || settings.incognitoMode) return;
    const t = window.setTimeout(() => setDebouncedSpellText(editor.text), 220);
    return () => window.clearTimeout(t);
  }, [editor.text, settings.spellCheckEnabled, settings.incognitoMode]);

  // Live Spell Check Scanner
  const spellIssues: SpellCheckIssue[] = useMemo(() => {
    if (!settings.spellCheckEnabled || settings.incognitoMode) return [];
    return checkSpelling(debouncedSpellText, personalDictionary, secondaryLang);
  }, [settings.spellCheckEnabled, settings.incognitoMode, debouncedSpellText, personalDictionary, secondaryLang]);

  const handleFixSpelling = useCallback(
    (issue: SpellCheckIssue) => {
      applyEditorMutation((prev) => {
        if (prev.text.slice(issue.start, issue.end) !== issue.word) return prev;
        const nextText =
          prev.text.slice(0, issue.start) + issue.suggestion + prev.text.slice(issue.end);
        const delta = issue.suggestion.length - issue.word.length;
        const nextStart = prev.start >= issue.end ? prev.start + delta : prev.start;
        return { text: nextText, start: nextStart, end: nextStart };
      });
      showToast(`Fixed "${issue.word}" → "${issue.suggestion}"`);
    },
    [applyEditorMutation, showToast],
  );

  const handleApplyWritingAssist = useCallback(
    (action: WritingAssistAction) => {
      applyEditorMutation((prev) => {
        const hasSelection = prev.end > prev.start;
        const target = hasSelection ? prev.text.slice(prev.start, prev.end) : prev.text;
        const transformed = applyWritingAssist(target, action);
        if (hasSelection) {
          const nextText = prev.text.slice(0, prev.start) + transformed + prev.text.slice(prev.end);
          return { text: nextText, start: prev.start, end: prev.start + transformed.length };
        }
        return { text: transformed, start: transformed.length, end: transformed.length };
      });
      showToast(`Applied Writing Assist: ${action.replace('_', ' ')}`);
    },
    [applyEditorMutation, showToast],
  );

  const handleApplyAiAssist = useCallback(
    async (mode: AiAssistMode) => {
      const hasSelection = editor.end > editor.start;
      const target = (hasSelection ? editor.text.slice(editor.start, editor.end) : editor.text).trim();
      if (!target) {
        showToast('Type or select text first');
        return;
      }
      setAiLoading(true);
      setAiError(null);
      try {
        const result = await fetchAiAssist(target, mode);
        applyEditorMutation((prev) => {
          const sel = prev.end > prev.start;
          if (sel) {
            const nextText = prev.text.slice(0, prev.start) + result + prev.text.slice(prev.end);
            return { text: nextText, start: prev.start, end: prev.start + result.length };
          }
          return { text: result, start: result.length, end: result.length };
        });
        showToast(`AI Assist applied (${mode.replace('_', ' ')})`);
      } catch (err) {
        setAiError(err instanceof Error ? err.message : 'AI request failed');
      } finally {
        setAiLoading(false);
      }
    },
    [editor, applyEditorMutation, showToast],
  );

  const handleGenerateSmartReplies = useCallback(async () => {
    const target = editor.text.trim();
    if (!target) {
      showToast('Enter a message first to generate smart replies');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const replies = await fetchAiSmartReplies(target);
      setSmartReplies(replies);
      if (replies.length === 0) setAiError('No replies returned. Try again.');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Smart replies failed');
    } finally {
      setAiLoading(false);
    }
  }, [editor.text, showToast]);

  const handleTranslateAi = useCallback(
    async (lang: string) => {
      const hasSelection = editor.end > editor.start;
      const target = (hasSelection ? editor.text.slice(editor.start, editor.end) : editor.text).trim();
      if (!target) {
        showToast('Type text first to translate');
        return;
      }
      setAiLoading(true);
      setAiError(null);
      try {
        const result = await fetchAiTranslation(target, lang);
        applyEditorMutation((prev) => {
          const sel = prev.end > prev.start;
          if (sel) {
            const nextText = prev.text.slice(0, prev.start) + result + prev.text.slice(prev.end);
            return { text: nextText, start: prev.start, end: prev.start + result.length };
          }
          return { text: result, start: result.length, end: result.length };
        });
        showToast(`Translated to ${lang}`);
      } catch (err) {
        setAiError(err instanceof Error ? err.message : 'Translation failed');
      } finally {
        setAiLoading(false);
      }
    },
    [editor, applyEditorMutation, showToast],
  );

  const handleAddShortcut = (e: React.FormEvent) => {
    e.preventDefault();
    const trig = newShortcutTrigger.trim().toLowerCase().replace(/\s+/g, '');
    const exp = newShortcutExpansion.trim();
    if (!trig || !exp) return;
    setTextShortcuts((prev) => [{ trigger: trig, expansion: exp }, ...prev.filter((s) => s.trigger !== trig)]);
    setNewShortcutTrigger('');
    setNewShortcutExpansion('');
    showToast(`Added shortcut "${trig}"`);
  };

  const shouldAutoCap = useMemo(() => {
    const before = editor.text.slice(0, editor.start);
    if (before.length === 0) return true;
    return /(?:^|\n|[.!?]\s+)$/.test(before);
  }, [editor.text, editor.start]);

  const handleCopyPaper = async () => {
    const selected = editor.text.slice(editor.start, editor.end).trim();
    const payload = selected || editor.text.trim();
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // Fallback: keep local history
    }
    addClip(payload);
    setCopiedPaper(true);
    if (!settings.incognitoMode) showToast('Saved to keyboard clipboard manager');
    window.setTimeout(() => setCopiedPaper(false), 1600);
  };

  const handleSaveCustomTheme = (newTheme: KeyboardThemeSpec) => {
    setCustomThemes((prev) => [newTheme, ...prev.filter((t) => t.id !== newTheme.id)]);
  };

  const handleDeleteCustomTheme = (id: string) => {
    setCustomThemes((prev) => prev.filter((t) => t.id !== id));
    if (themeId === id) setThemeId('olivetti');
    showToast('Deleted custom theme');
  };

  const handleAddPersonalWord = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newDictWord.trim();
    if (!clean) return;
    setPersonalDictionary((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setNewDictWord('');
    showToast(`Added "${clean}" to personal dictionary`);
  };

  const handleDownloadZip = useCallback(() => {
    setIsExporting(true);
    window.setTimeout(() => {
      try {
        const textEntries = ALL_ANDROID_FILES.map((file) => ({
          path: `TypeCraftIME/${file.path}`,
          content: file.content,
        }));
        const wavEntries = generateAndroidRawWavAssets().map((wav) => ({
          path: `TypeCraftIME/${wav.path}`,
          content: wav.data,
        }));
        const blob = buildZipBlob([...textEntries, ...wavEntries]);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'TypeCraftIME-Android-Project.zip';
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported ${textEntries.length} files + ${wavEntries.length} WAV assets`);
      } finally {
        setIsExporting(false);
      }
    }, 30);
  }, [showToast]);

  const totalTypos = useMemo(
    () => Object.values(typoCounts).reduce((sum, v) => sum + v, 0),
    [typoCounts],
  );
  const accuracyPct = useMemo(() => {
    if (totalKeystrokes === 0) return 100;
    return Math.max(
      0,
      Math.min(100, Math.round(((totalKeystrokes - totalTypos) / totalKeystrokes) * 100)),
    );
  }, [totalKeystrokes, totalTypos]);
  const topTypos = useMemo(
    () =>
      Object.entries(typoCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4),
    [typoCounts],
  );

  const handleCopyUpi = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_UPI_ID);
    } catch {
      // ignore clipboard errors in restricted frames
    }
    setCopiedUpi(true);
    showToast(`Copied UPI ID: ${DEVELOPER_UPI_ID}`);
    window.setTimeout(() => setCopiedUpi(false), 1800);
  }, [showToast]);

  const handleQuickDictateBubble = () => {
    document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth' });
    showToast('Tap the mic button on the keyboard toolbar to speak to type');
  };

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#171717]">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#171717]/10 bg-[#F4F2EE]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="text-lg font-semibold tracking-tight text-[#171717] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            TypeCraft IME
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#57534E] md:flex">
            <a href="#playground" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Playground
            </a>
            <a href="#settings" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Settings
            </a>
            <a href="#theme-studio" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Theme Studio
            </a>
            <a href="#setup" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Setup Guide
            </a>
            <a href="#source" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Source Code
            </a>
            <a href="#about" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              About
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#B92B27] px-4 text-xs font-medium text-white transition-colors hover:bg-[#9E2320] disabled:opacity-65 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>{isExporting ? 'Exporting...' : 'Download Project'}</span>
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero + Interactive Hybrid Keyboard */}
        <section id="playground" className="py-10 sm:py-12">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-[#57534E]">
                Hybrid Android IME · {allSkins.length} skins · Settings Mode · Writing Assist · Gboard / Samsung / SwiftKey
              </p>
              <h1
                className="mt-2 text-[clamp(2.15rem,3.8vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#171717]"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                Mechanical feel, forged for Android.
              </h1>
              <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-[#57534E]">
                Switch between 5 layouts (incl. Colemak), One-Handed / Split / Floating modes,
                offline Writing Assist, Text Editing Pad, Numpad, pinned clipboard, and inline Settings Mode.
              </p>
            </div>

            <div className="mx-auto mt-7 max-w-[940px]">
              {/* Vintage Paper Playground Sheet */}
              <div className="paper-sheet relative overflow-hidden rounded-t-[22px] border border-b-0 border-[#171717]/12 px-5 pb-4 pt-4 sm:px-8 sm:pt-5">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#403A30]/12 pb-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#171717]">{activeTheme.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeSwitch.shortName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{editor.text.length} chars</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{accuracyPct}% acc</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const next = (practiceIdx + 1) % PRACTICE_SENTENCES.length;
                        setPracticeIdx(next);
                        const s = PRACTICE_SENTENCES[next];
                        applyEditorMutation(() => ({ text: s, start: s.length, end: s.length }));
                        showToast('Loaded typing practice sentence');
                      }}
                      className="inline-flex h-8 items-center rounded-md border border-[#171717]/12 bg-white/70 px-2.5 text-xs font-medium text-[#44403C] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
                    >
                      Practice
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyPaper}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#171717]/12 bg-white/70 px-2.5 text-xs font-medium text-[#171717] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
                    >
                      {copiedPaper ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#1F6E43]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        applyEditorMutation(() => ({ text: '', start: 0, end: 0 }));
                        setWpm(0);
                        setTotalKeystrokes(0);
                        setTypoCounts({});
                        keystrokeTimesRef.current = [];
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#171717]/12 bg-white/70 px-2.5 text-xs font-medium text-[#44403C] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>

                {/* Live Active App & Screen Mode Preview Strip for Dynamic Theme */}
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#403A30]/10 pb-2">
                  <div className="studio-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0.5">
                    <span className="mr-1 shrink-0 text-[10px] font-semibold uppercase tracking-wide text-[#78716C]">
                      Active App
                    </span>
                    {DYNAMIC_APP_PROFILES.slice(0, 10).map((profile) => {
                      const active = settings.dynamicThemeEnabled && dynamicAppId === profile.id;
                      const dotColor = isDarkScreen ? profile.darkAccent : profile.lightAccent;
                      return (
                        <button
                          key={profile.id}
                          type="button"
                          onClick={() => {
                            setDynamicAppId(profile.id);
                            if (!settings.dynamicThemeEnabled) {
                              updateSetting('dynamicThemeEnabled', true);
                            }
                          }}
                          className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#171717] text-white'
                              : 'bg-white/65 text-[#44403C] hover:bg-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                          <span>{profile.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5 rounded-md border border-[#171717]/10 bg-white/65 p-0.5">
                    {(['auto', 'light', 'dark'] as const).map((tone) => {
                      const active = screenTone === tone;
                      return (
                        <button
                          key={tone}
                          type="button"
                          onClick={() => {
                            setScreenTone(tone);
                            if (!settings.dynamicThemeEnabled) {
                              updateSetting('dynamicThemeEnabled', true);
                            }
                          }}
                          className={`h-5 rounded px-2 text-[10px] font-semibold capitalize cursor-pointer ${
                            active ? 'bg-[#171717] text-white' : 'text-[#57534E] hover:text-[#171717]'
                          }`}
                        >
                          {tone}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <textarea
                  ref={textareaRef}
                  value={editor.text}
                  onChange={(e) => {
                    const v = e.target.value;
                    applyEditorMutation(
                      () => ({
                        text: v,
                        start: e.target.selectionStart ?? v.length,
                        end: e.target.selectionEnd ?? v.length,
                      }),
                      false,
                    );
                  }}
                  onKeyDown={(e) => {
                    if (e.key.length === 1) {
                      soundEngine.play(
                        soundProfile,
                        e.key === ' ' ? 'space' : 'letter',
                        whisperMode ? volume * 0.25 : volume,
                        settings.soundEnabled,
                      );
                      recordKeystrokes(1);
                    } else if (e.key === 'Backspace') {
                      soundEngine.play(soundProfile, 'backspace', volume * 0.8, settings.soundEnabled);
                    } else if (e.key === 'Enter') {
                      soundEngine.play(soundProfile, 'return', volume, settings.soundEnabled);
                    }
                  }}
                  onClick={syncSelectionFromEl}
                  onKeyUp={syncSelectionFromEl}
                  onSelect={syncSelectionFromEl}
                  rows={4}
                  placeholder="Tap the mechanical keys or type on your keyboard..."
                  className="w-full resize-none bg-transparent text-[17px] leading-[32px] text-[#1D1B18] placeholder:text-[#78716C]/70 focus:outline-none sm:text-[18px]"
                  style={{ fontFamily: 'var(--font-display)' }}
                />

                {attachedMedia.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#403A30]/12 pt-2.5">
                    {attachedMedia.map((item) => {
                      const hasSafeImg = isSafeMediaUrl(item.previewUrl ?? item.url);
                      return (
                        <div
                          key={item.id}
                          className="relative flex items-center gap-2 rounded-xl border px-2.5 py-1.5 shadow-xs"
                          style={{
                            backgroundColor: item.bg ?? '#FFFFFF',
                            borderColor: item.accent ? `${item.accent}44` : 'rgba(23,23,23,0.14)',
                          }}
                        >
                          {hasSafeImg ? (
                            <img
                              src={item.previewUrl ?? item.url}
                              alt={item.title}
                              className="h-11 w-11 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="text-2xl leading-none">{item.emoji ?? '🎞️'}</span>
                          )}
                          <div className="min-w-0 pr-3">
                            <div
                              className="truncate text-[11px] font-bold"
                              style={{ color: item.accent ?? '#171717' }}
                            >
                              {item.caption ?? item.title}
                            </div>
                            <div className="text-[9px] font-semibold uppercase tracking-wide text-[#57534E]">
                              {item.type}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachedMedia((prev) => prev.filter((m) => m.id !== item.id))
                            }
                            aria-label={`Remove attached ${item.title}`}
                            className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black cursor-pointer"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {toastMessage && (
                  <div
                    role="status"
                    className="pointer-events-none absolute bottom-3 right-4 rounded-lg bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#F4F2EE] shadow-md"
                  >
                    {toastMessage}
                  </div>
                )}
              </div>

              {/* Interactive 3D Hybrid Keyboard */}
              <div className="-mt-1">
                <TypeCraftKeyboard
                  theme={activeTheme}
                  allSkins={allSkins}
                  dynamicAppLabel={activeDynamicApp.label}
                  onThemeChange={(id) => {
                    setThemeId(id);
                    updateSetting('dynamicThemeEnabled', false);
                    const picked = allSkins.find((s) => s.id === id);
                    if (picked?.trailColor) setSwipeTrailColor(picked.trailColor);
                  }}
                  soundProfile={soundProfile}
                  onCycleSoundProfile={handleCycleSoundProfile}
                  volume={volume}
                  hapticStrength={hapticStrength}
                  settings={settings}
                  onUpdateSetting={updateSetting}
                  swipeTrailWidth={swipeTrailWidth}
                  swipeTrailColor={swipeTrailColor}
                  effectOverride={effectOverride}
                  motionOverride={motionOverride}
                  enterAction={enterAction}
                  whisperMode={whisperMode}
                  dictationTone={dictationTone}
                  secondaryLang={secondaryLang}
                  onCycleLanguage={handleCycleLanguage}
                  personalDictionary={personalDictionary}
                  wordFrequencies={wordFrequencies}
                  onLearnWord={handleLearnWord}
                  wpm={wpm}
                  currentText={editor.text}
                  cursorPos={editor.start}
                  spellIssues={spellIssues}
                  onFixSpelling={handleFixSpelling}
                  clipboardItems={clipboardItems}
                  onTogglePinClip={handleTogglePinClip}
                  onDeleteClip={handleDeleteClip}
                  onClearUnpinnedClips={handleClearUnpinnedClips}
                  onApplyWritingAssist={handleApplyWritingAssist}
                  onApplyAiAssist={handleApplyAiAssist}
                  onGenerateSmartReplies={handleGenerateSmartReplies}
                  onTranslateAi={handleTranslateAi}
                  aiLoading={aiLoading}
                  aiError={aiError}
                  smartReplies={smartReplies}
                  recentEmojis={recentEmojis}
                  onRecordRecentEmoji={handleRecordRecentEmoji}
                  onPickMedia={handlePickMedia}
                  customMedia={customMedia}
                  recentMedia={recentMedia}
                  onAddCustomMedia={handleAddCustomMedia}
                  onDeleteCustomMedia={handleDeleteCustomMedia}
                  textShortcuts={textShortcuts}
                  onCommitText={handleCommitText}
                  onReplaceActiveWord={handleReplaceActiveWord}
                  onBackspace={handleBackspace}
                  onMoveCursor={handleMoveCursor}
                  onJumpEdge={handleJumpEdge}
                  onSelectAll={handleSelectAll}
                  onCopySelection={handleCopySelection}
                  onCutSelection={handleCutSelection}
                  onPasteClipboard={handlePasteClipboard}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={undoCount > 0}
                  canRedo={redoCount > 0}
                  onEnterAction={handleEnterAction}
                  onNotify={showToast}
                  onOpenStudio={() => {
                    setOpenCreatorSignal((n) => n + 1);
                    document.getElementById('theme-studio')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onTypoBackspaced={handleTypoBackspaced}
                  shouldAutoCap={shouldAutoCap}
                />
              </div>

              {/* Typing Analytics Strip */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#57534E]">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono tabular-nums">{totalKeystrokes} keys</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{wpm} WPM</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{accuracyPct}% accuracy</span>
                  {topTypos.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Top backspaced:{' '}
                        {topTypos.map(([k, n]) => `${k.toUpperCase()}(${n})`).join(', ')}
                      </span>
                    </>
                  )}
                </div>
                <span>Hold assigned key for Settings · Hold Spacebar for assigned action</span>
              </div>
            </div>
          </div>
        </section>

        {/* Main App Settings — Every Feature Toggleable */}
        <section id="settings" className="border-t border-[#171717]/10 py-14 sm:py-18">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-wide text-[#57534E]">
                  Main App Settings · DataStore Preferences
                </p>
                <h2
                  className="mt-2 text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl"
                  style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
                >
                  Keyboard Controls &amp; Feature Toggles
                </h2>
              </div>
              <a
                href="#theme-studio"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#171717]/15 bg-white px-4 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#FAF8F5]"
              >
                Open Theme Studio →
              </a>
            </div>

            {/* 3-Column Hybrid Studio Grid */}
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Acoustics, Tactile & Gestures */}
              <div className="flex flex-col gap-4 rounded-2xl border border-[#171717]/10 bg-white p-5">
                <h3 className="text-sm font-semibold text-[#171717]">01. Switch Sound &amp; Haptics</h3>
                <div className="flex flex-col gap-2">
                  {SWITCH_PROFILES.map((profile) => {
                    const active = profile.id === soundProfile;
                    return (
                      <div
                        key={profile.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setSoundProfile(profile.id);
                          soundEngine.play(profile.id, 'letter', volume, settings.soundEnabled);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSoundProfile(profile.id);
                            soundEngine.play(profile.id, 'letter', volume, settings.soundEnabled);
                          }
                        }}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors cursor-pointer ${
                          active ? 'border-[#171717] bg-[#F4F2EE]' : 'border-[#171717]/10 hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-[#171717]">{profile.name}</div>
                          <div className="truncate text-[11px] text-[#57534E]">{profile.feel} · {profile.forceLabel}</div>
                        </div>
                        {profile.id !== 'silent' && (
                          <button
                            type="button"
                            aria-label={`Audition ${profile.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.play(
                                profile.id,
                                profile.id === 'remington' ? 'return' : 'space',
                                volume,
                                true,
                              );
                            }}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#171717]/12 bg-white text-[#171717] cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-3 border-t border-[#171717]/8 pt-3">
                  <SliderRow label="Switch Volume" value={Math.round(volume * 100)} unit="%" min={0} max={100} onChange={(v) => setVolume(v / 100)} />
                  <SliderRow label="Haptic Strength" value={Math.round(hapticStrength * 100)} unit="%" min={0} max={100} onChange={(v) => setHapticStrength(v / 100)} />
                  <SliderRow label="Key Height" value={settings.keyHeightPx} unit=" dp" min={42} max={64} onChange={(v) => updateSetting('keyHeightPx', v)} />
                  <SliderRow label="Long-Press Delay" value={settings.longPressDelayMs} unit=" ms" min={200} max={600} onChange={(v) => updateSetting('longPressDelayMs', v)} />
                </div>

                <div className="space-y-2.5 border-t border-[#171717]/8 pt-3">
                  <ToggleRow label="Keystroke Audio" checked={settings.soundEnabled} onToggle={() => updateSetting('soundEnabled', !settings.soundEnabled)} />
                  <ToggleRow label="Tactile Haptics" checked={settings.hapticEnabled} onToggle={() => updateSetting('hapticEnabled', !settings.hapticEnabled)} />
                  <ToggleRow label="Floating Key Popup" checked={settings.showKeyPopup} onToggle={() => updateSetting('showKeyPopup', !settings.showKeyPopup)} />
                  <ToggleRow label="Alternate Character Hints" checked={settings.showAltHints} onToggle={() => updateSetting('showAltHints', !settings.showAltHints)} />
                  <ToggleRow label="Fast Typing / Reduce Motion" checked={settings.reduceMotionEnabled} onToggle={() => updateSetting('reduceMotionEnabled', !settings.reduceMotionEnabled)} />
                </div>
              </div>

              {/* All Feature Toggles, Layouts & Display Modes */}
              <div className="flex flex-col gap-4 rounded-2xl border border-[#171717]/10 bg-white p-5">
                <h3 className="text-sm font-semibold text-[#171717]">02. Smart Features, AI &amp; Layouts</h3>

                <div className="space-y-2.5">
                  <ToggleRow label="Dynamic App & Screen Theme" checked={settings.dynamicThemeEnabled} onToggle={() => updateSetting('dynamicThemeEnabled', !settings.dynamicThemeEnabled)} />
                  <ToggleRow label="Gboard Full Emoji Button" checked={settings.emojiButtonEnabled} onToggle={() => updateSetting('emojiButtonEnabled', !settings.emojiButtonEnabled)} />
                  <ToggleRow label="Speak-to-Type Mic Button" checked={settings.voiceButtonEnabled} onToggle={() => updateSetting('voiceButtonEnabled', !settings.voiceButtonEnabled)} />
                  <ToggleRow label="Hands-Free Continuous Voice Typing" checked={settings.handsFreeVoiceEnabled} onToggle={() => updateSetting('handsFreeVoiceEnabled', !settings.handsFreeVoiceEnabled)} />
                  <ToggleRow label="AI Text Predictions" checked={settings.aiPredictionsEnabled} onToggle={() => updateSetting('aiPredictionsEnabled', !settings.aiPredictionsEnabled)} />
                  <ToggleRow label="AI Writing Assist &amp; Translate" checked={settings.aiWritingAssistEnabled} onToggle={() => updateSetting('aiWritingAssistEnabled', !settings.aiWritingAssistEnabled)} />
                  <ToggleRow label="Smart Replies (SwiftKey Style)" checked={settings.smartWritingEnabled} onToggle={() => updateSetting('smartWritingEnabled', !settings.smartWritingEnabled)} />
                  <ToggleRow label="Emoji Keyword Suggestions" checked={settings.emojiSuggestionsEnabled} onToggle={() => updateSetting('emojiSuggestionsEnabled', !settings.emojiSuggestionsEnabled)} />
                  <ToggleRow label="Comma Long-Press Quick Access" checked={settings.commaLongPressEnabled} onToggle={() => updateSetting('commaLongPressEnabled', !settings.commaLongPressEnabled)} />
                  <ToggleRow label="Inline Math Calculator (12+8=)" checked={settings.inlineCalculatorEnabled} onToggle={() => updateSetting('inlineCalculatorEnabled', !settings.inlineCalculatorEnabled)} />
                  <ToggleRow label="Expandable Text Shortcuts" checked={settings.textShortcutsEnabled} onToggle={() => updateSetting('textShortcutsEnabled', !settings.textShortcutsEnabled)} />
                  <ToggleRow label="Live Spell Check" checked={settings.spellCheckEnabled} onToggle={() => updateSetting('spellCheckEnabled', !settings.spellCheckEnabled)} />
                  <ToggleRow label="Word Suggestions (Top Bar)" checked={settings.showSuggestions} onToggle={() => updateSetting('showSuggestions', !settings.showSuggestions)} />
                  <ToggleRow label="Collapse Top Toolbar (10dp Pill)" checked={settings.toolbarCollapsed} onToggle={() => updateSetting('toolbarCollapsed', !settings.toolbarCollapsed)} />
                  <ToggleRow label="Auto-Correction on Space" checked={settings.autoCorrect} onToggle={() => updateSetting('autoCorrect', !settings.autoCorrect)} />
                  <ToggleRow label="Dedicated Number Row (1–0)" checked={settings.showNumberRow} onToggle={() => updateSetting('showNumberRow', !settings.showNumberRow)} />
                  <ToggleRow label="Glide / Swipe-to-Type" checked={settings.swipeTypingEnabled} onToggle={() => updateSetting('swipeTypingEnabled', !settings.swipeTypingEnabled)} />
                  <ToggleRow label="Spacebar Cursor Scrubbing" checked={settings.cursorScrubEnabled} onToggle={() => updateSetting('cursorScrubEnabled', !settings.cursorScrubEnabled)} />
                  <ToggleRow label="Auto-Capitalization" checked={settings.autoCapitalize} onToggle={() => updateSetting('autoCapitalize', !settings.autoCapitalize)} />
                  <ToggleRow label="Double-Space Period" checked={settings.doubleSpacePeriod} onToggle={() => updateSetting('doubleSpacePeriod', !settings.doubleSpacePeriod)} />
                  <ToggleRow label="Auto-Space After Punctuation" checked={settings.autoSpaceAfterPunctuation} onToggle={() => updateSetting('autoSpaceAfterPunctuation', !settings.autoSpaceAfterPunctuation)} />
                  <ToggleRow label="Incognito Privacy Mode" checked={settings.incognitoMode} onToggle={() => updateSetting('incognitoMode', !settings.incognitoMode)} />
                  <ToggleRow label="High-Contrast Accessibility" checked={settings.highContrast} onToggle={() => updateSetting('highContrast', !settings.highContrast)} />
                </div>

                <div className="border-t border-[#171717]/8 pt-3">
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Keyboard Layout</div>
                  <div className="flex flex-wrap gap-1.5">
                    {LAYOUT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSetting('layoutVariant', opt.id)}
                        className={`h-8 rounded-md px-2.5 text-xs font-medium cursor-pointer ${
                          settings.layoutVariant === opt.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Display Mode</div>
                  <div className="flex flex-wrap gap-1.5">
                    {DISPLAY_MODE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSetting('displayMode', opt.id)}
                        className={`h-8 rounded-md px-2.5 text-xs font-medium cursor-pointer ${
                          settings.displayMode === opt.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Long-Press Assignments, Dictation & Dictionary */}
              <div className="flex flex-col gap-4 rounded-2xl border border-[#171717]/10 bg-white p-5">
                <h3 className="text-sm font-semibold text-[#171717]">03. Long-Press, Assist &amp; Dictation</h3>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Long-Press Spacebar Action</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SPACE_LONG_PRESS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSetting('spaceLongPressAction', opt.id)}
                        className={`h-8 rounded-md px-2 text-xs font-medium cursor-pointer ${
                          settings.spaceLongPressAction === opt.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Long-Press Key to Open Settings</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SETTINGS_KEY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateSetting('settingsLongPressKey', opt.id)}
                        className={`h-8 rounded-md px-2 text-xs font-medium cursor-pointer ${
                          settings.settingsLongPressKey === opt.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Enter Key Action</div>
                  <div className="flex flex-wrap gap-1.5">
                    {ENTER_ACTION_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEnterAction(opt.id)}
                        className={`h-8 rounded-md px-2.5 text-xs font-medium cursor-pointer ${
                          enterAction === opt.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Dictation Tone</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TONE_OPTIONS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDictationTone(t.id)}
                        className={`h-8 rounded-md text-xs font-medium cursor-pointer ${
                          dictationTone === t.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Bilingual Dual-Dictionary</div>
                  <div className="flex flex-wrap gap-1.5">
                    {BILINGUAL_OPTIONS.map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => setSecondaryLang(lang.id)}
                        className={`h-8 rounded-md px-2.5 text-xs font-medium cursor-pointer ${
                          secondaryLang === lang.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-[#171717]/8 pt-3">
                  <ToggleRow label="Whisper Mode (Quiet Dictation)" checked={whisperMode} onToggle={() => setWhisperMode((v) => !v)} />
                  <ToggleRow label="Floating Dictation Bubble" checked={floatingBubble} onToggle={() => setFloatingBubble((v) => !v)} />
                </div>

                <div className="border-t border-[#171717]/8 pt-3">
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Personal Dictionary</div>
                  <form onSubmit={handleAddPersonalWord} className="flex gap-1.5">
                    <input
                      type="text"
                      value={newDictWord}
                      onChange={(e) => setNewDictWord(e.target.value)}
                      placeholder="Add word or acronym..."
                      className="h-8 flex-1 rounded-md border border-[#171717]/15 bg-[#F4F2EE] px-2.5 text-xs focus:border-[#B92B27] focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Add word"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#171717] text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </form>
                  <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#44403C]">
                    {personalDictionary.map((word) => (
                      <span key={word} className="inline-flex items-center gap-1">
                        <span>{word}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${word}`}
                          onClick={() =>
                            setPersonalDictionary((prev) => prev.filter((w) => w !== word))
                          }
                          className="text-[#78716C] hover:text-[#B92B27] cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="border-t border-[#171717]/8 pt-3">
                  <div className="mb-1.5 text-xs font-medium text-[#44403C]">Text Shortcuts (e.g. omw → On my way!)</div>
                  <form onSubmit={handleAddShortcut} className="flex flex-col gap-1.5">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newShortcutTrigger}
                        onChange={(e) => setNewShortcutTrigger(e.target.value)}
                        placeholder="Trigger (e.g. addr)"
                        className="h-8 w-28 rounded-md border border-[#171717]/15 bg-[#F4F2EE] px-2 text-xs focus:border-[#B92B27] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={newShortcutExpansion}
                        onChange={(e) => setNewShortcutExpansion(e.target.value)}
                        placeholder="Expanded phrase..."
                        className="h-8 flex-1 rounded-md border border-[#171717]/15 bg-[#F4F2EE] px-2 text-xs focus:border-[#B92B27] focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label="Add shortcut"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#171717] text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </form>
                  <div className="mt-2 max-h-24 space-y-1 overflow-y-auto text-[11px]">
                    {textShortcuts.map((sc) => (
                      <div key={sc.trigger} className="flex items-center justify-between gap-2 rounded bg-[#F4F2EE] px-2 py-1">
                        <span className="truncate">
                          <span className="font-mono font-semibold text-[#171717]">{sc.trigger}</span>
                          <span className="mx-1 text-[#78716C]">→</span>
                          <span className="text-[#44403C]">{sc.expansion}</span>
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove shortcut ${sc.trigger}`}
                          onClick={() => setTextShortcuts((prev) => prev.filter((item) => item.trigger !== sc.trigger))}
                          className="shrink-0 text-[#78716C] hover:text-[#B92B27] cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated Separate Theme Studio Section */}
        <section id="theme-studio" className="border-t border-[#171717]/10 bg-[#ECE8E0]/60 py-14 sm:py-18">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#57534E]">
                Dedicated Theme Studio · {allSkins.length} Skins &amp; Auto-Generator
              </p>
              <h2
                className="mt-2 text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                Keys Cafe Skin Studio
              </h2>
            </div>

            <div className="mt-8">
              <ThemeStudio
                allSkins={allSkins}
                activeTheme={activeTheme}
                onSelectTheme={(id) => {
                  setThemeId(id);
                  const picked = allSkins.find((s) => s.id === id);
                  if (picked?.trailColor) setSwipeTrailColor(picked.trailColor);
                  soundEngine.play(soundProfile, 'letter', volume, settings.soundEnabled);
                }}
                onSaveCustomTheme={handleSaveCustomTheme}
                onDeleteCustomTheme={handleDeleteCustomTheme}
                effectOverride={effectOverride}
                onEffectOverrideChange={setEffectOverride}
                motionOverride={motionOverride}
                onMotionOverrideChange={setMotionOverride}
                swipeTrailWidth={swipeTrailWidth}
                onSwipeTrailWidthChange={setSwipeTrailWidth}
                swipeTrailColor={swipeTrailColor}
                onSwipeTrailColorChange={setSwipeTrailColor}
                onNotify={showToast}
                openCreatorSignal={openCreatorSignal}
              />
            </div>
          </div>
        </section>

        <SetupWizardPreview />
        <SourceCodeExplorer onDownloadZip={handleDownloadZip} isExporting={isExporting} />

        {/* About & Support Section */}
        <section id="about" className="border-t border-[#171717]/10 bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#171717]/10 bg-[#FAF8F5] p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-wide text-[#57534E]">
                  About TypeCraft IME · v2.0
                </p>
                <h2
                  className="mt-1.5 text-2xl font-semibold tracking-tight text-[#171717] sm:text-3xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Crafted by Vishal Rana
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                  A tactile mechanical typewriter &amp; smart hybrid keyboard built for Android with
                  full emoji search, hands-free voice typing, accurate predictions, and writing assistance.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#171717]">
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className="h-3.5 w-3.5 text-[#B92B27]" strokeWidth={2.2} />
                    <span>Developer: Vishal Rana</span>
                  </span>
                  <span aria-hidden="true" className="text-[#171717]/25">|</span>
                  <span>Made in India 🇮🇳</span>
                </div>
              </div>

              <div className="flex flex-col items-start gap-2 sm:items-end">
                <button
                  type="button"
                  onClick={() => setCoffeeModalOpen(true)}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FFDD00] px-5 text-sm font-semibold text-[#171717] shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  <Coffee className="h-4 w-4" strokeWidth={2.2} />
                  <span>Buy Me a Coffee</span>
                </button>
                <div className="flex items-center gap-2 text-[11px] text-[#57534E]">
                  <span>UPI:</span>
                  <span className="font-mono font-semibold text-[#171717]">{DEVELOPER_UPI_ID}</span>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="inline-flex items-center gap-1 font-semibold text-[#B92B27] hover:underline cursor-pointer"
                  >
                    {copiedUpi ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {coffeeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coffee-modal-title"
          onClick={() => setCoffeeModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#171717]/10 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFDD00] text-[#171717]">
                  <Coffee className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <div>
                  <h3 id="coffee-modal-title" className="text-base font-semibold text-[#171717]">
                    Buy Me a Coffee
                  </h3>
                  <p className="text-xs text-[#57534E]">Support Vishal Rana · Made in India 🇮🇳</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCoffeeModalOpen(false)}
                aria-label="Close Buy Me a Coffee dialog"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#F4F2EE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#44403C]">
              Thank you for supporting TypeCraft IME! Send a coffee directly via UPI:
            </p>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[#171717]/12 bg-[#FAF8F5] px-3.5 py-2.5">
              <span className="truncate font-mono text-sm font-semibold text-[#171717]">
                {DEVELOPER_UPI_ID}
              </span>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-white px-2.5 text-xs font-semibold text-[#171717] border border-[#171717]/12 hover:bg-[#F4F2EE] cursor-pointer"
              >
                {copiedUpi ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1F6E43]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCoffeeModalOpen(false)}
                className="h-9 rounded-lg border border-[#171717]/15 bg-white px-4 text-xs font-semibold text-[#171717] hover:bg-[#F4F2EE] cursor-pointer"
              >
                Close
              </button>
              <a
                href={DEVELOPER_UPI_URI}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#FFDD00] px-4 text-xs font-semibold text-[#171717] hover:brightness-95"
              >
                <Coffee className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Pay via UPI</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {floatingBubble && (
        <button
          type="button"
          onClick={handleQuickDictateBubble}
          aria-label="Floating dictation bubble"
          title="Hands-Free Dictation Bubble — click to speak to type"
          className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#B92B27] text-white shadow-xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <Mic className="h-5 w-5" strokeWidth={2.2} />
        </button>
      )}

      <footer className="border-t border-[#171717]/10 py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 text-xs text-[#57534E] sm:flex-row sm:px-6 lg:px-8">
          <span>TypeCraft IME · Built by Vishal Rana · Made in India 🇮🇳</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setCoffeeModalOpen(true)}
              className="inline-flex items-center gap-1.5 font-medium text-[#171717] hover:text-[#B92B27] cursor-pointer"
            >
              <Coffee className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>Buy Me a Coffee</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="font-medium text-[#171717] underline underline-offset-4 hover:text-[#B92B27] cursor-pointer"
            >
              Export TypeCraftIME-Android-Project.zip
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SliderRow({
  label,
  value,
  unit,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  onChange: (val: number) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-[#44403C]">{label}</span>
        <span className="font-mono tabular-nums text-[#171717]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider"
        aria-label={label}
      />
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
    >
      <span className="text-xs font-medium text-[#44403C]">{label}</span>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-[#171717]' : 'bg-[#D6D3CD]'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}
