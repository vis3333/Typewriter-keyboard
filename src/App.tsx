import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Check, Download, RotateCcw, Volume2 } from 'lucide-react';
import {
  ENTER_ACTION_OPTIONS,
  EnterActionType,
  KEYBOARD_THEMES,
  KeyboardThemeId,
  THEME_ORDER,
} from './data/keyboardData';
import {
  SWITCH_PROFILES,
  SwitchProfileId,
  generateAndroidRawWavAssets,
  soundEngine,
} from './engine/mechanicalAudio';
import { TypeCraftKeyboard } from './components/TypeCraftKeyboard';
import { SetupWizardPreview } from './components/SetupWizardPreview';
import { SourceCodeExplorer } from './components/SourceCodeExplorer';
import { ALL_ANDROID_FILES } from './androidProject';
import { buildZipBlob } from './utils/zipBuilder';

const INITIAL_SAMPLE =
  'TypeCraft brings crisp mechanical key travel and vintage typewriter acoustics to Android.\n\nTry holding "e" for accents, dragging across the spacebar to scrub the cursor, or double-tapping space for a period.';

export default function App() {
  // Persisted Studio Preferences (mirroring DataStore Preferences)
  const [themeId, setThemeId] = useState<KeyboardThemeId>('olivetti');
  const [soundProfile, setSoundProfile] = useState<SwitchProfileId>('remington');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const [hapticStrength, setHapticStrength] = useState(0.75);
  const [keyHeightPx, setKeyHeightPx] = useState(52);
  const [showKeyPopup, setShowKeyPopup] = useState(true);
  const [autoCapitalize, setAutoCapitalize] = useState(true);
  const [doubleSpacePeriod, setDoubleSpacePeriod] = useState(true);
  const [enterAction, setEnterAction] = useState<EnterActionType>('newline');

  // Playground Editor State
  const [text, setText] = useState(INITIAL_SAMPLE);
  const [cursorStart, setCursorStart] = useState(INITIAL_SAMPLE.length);
  const [cursorEnd, setCursorEnd] = useState(INITIAL_SAMPLE.length);
  const [clipboardHistory, setClipboardHistory] = useState<string[]>([
    'TypeCraft IME · Kotlin + Jetpack Compose',
    'Min SDK 26 · Target SDK 35',
  ]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedPaper, setCopiedPaper] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [wpm, setWpm] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const keystrokeTimesRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Sync programmatic cursor updates to the textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (document.activeElement === el) {
      el.setSelectionRange(cursorStart, cursorEnd);
    }
  }, [text, cursorStart, cursorEnd]);

  const recordKeystrokes = useCallback((count: number) => {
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
    setCursorStart(el.selectionStart ?? text.length);
    setCursorEnd(el.selectionEnd ?? text.length);
  };

  const handleCommitText = useCallback(
    (snippet: string) => {
      setText((prev) => {
        const s = Math.max(0, Math.min(prev.length, cursorStart));
        const e = Math.max(s, Math.min(prev.length, cursorEnd));
        return prev.slice(0, s) + snippet + prev.slice(e);
      });
      const nextPos = Math.max(0, cursorStart) + snippet.length;
      setCursorStart(nextPos);
      setCursorEnd(nextPos);
      recordKeystrokes(snippet.length);
    },
    [cursorStart, cursorEnd, recordKeystrokes],
  );

  const handleBackspace = useCallback(() => {
    setText((prev) => {
      const s = Math.max(0, Math.min(prev.length, cursorStart));
      const e = Math.max(s, Math.min(prev.length, cursorEnd));
      if (e > s) {
        return prev.slice(0, s) + prev.slice(e);
      }
      if (s === 0) return prev;
      return prev.slice(0, s - 1) + prev.slice(s);
    });
    setCursorStart((prevStart) => {
      if (cursorEnd > prevStart) return prevStart;
      return Math.max(0, prevStart - 1);
    });
    setCursorEnd((prevEnd) => {
      if (prevEnd > cursorStart) return cursorStart;
      return Math.max(0, prevEnd - 1);
    });
  }, [cursorStart, cursorEnd]);

  const handleMoveCursor = useCallback(
    (delta: number) => {
      setCursorStart((prev) => {
        const next = Math.max(0, Math.min(text.length, prev + delta));
        setCursorEnd(next);
        const el = textareaRef.current;
        if (el) {
          el.focus();
          el.setSelectionRange(next, next);
        }
        return next;
      });
    },
    [text.length],
  );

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

  const shouldAutoCap = useMemo(() => {
    const before = text.slice(0, cursorStart);
    if (before.length === 0) return true;
    return /(?:^|\n|[.!?]\s+)$/.test(before);
  }, [text, cursorStart]);

  const handleCopyPaper = async () => {
    const selected = text.slice(cursorStart, cursorEnd).trim();
    const payload = selected || text.trim();
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      // Fallback: still add to in-memory keyboard clipboard history
    }
    setClipboardHistory((prev) => {
      const deduped = prev.filter((item) => item !== payload);
      return [payload, ...deduped].slice(0, 10);
    });
    setCopiedPaper(true);
    showToast('Saved to keyboard clipboard history');
    window.setTimeout(() => setCopiedPaper(false), 1600);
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
        showToast(`Exported ${textEntries.length} source files + ${wavEntries.length} WAV assets`);
      } finally {
        setIsExporting(false);
      }
    }, 30);
  }, [showToast]);

  const activeTheme = KEYBOARD_THEMES[themeId];
  const activeSwitch = SWITCH_PROFILES.find((s) => s.id === soundProfile) ?? SWITCH_PROFILES[0];

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#171717]">
      {/* Strict 3-Zone Top Bar Contract */}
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
            <a href="#customize" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Customize
            </a>
            <a href="#setup" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Setup Guide
            </a>
            <a href="#source" className="transition-colors hover:text-[#171717] whitespace-nowrap shrink-0">
              Source Code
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
        {/* Hero + Interactive Typewriter Playground (Single Focal Anchor) */}
        <section id="playground" className="py-10 sm:py-14">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-[#57534E]">
                Native Android InputMethodService · Kotlin &amp; Jetpack Compose · Min SDK 26 / Target SDK 35
              </p>
              <h1
                className="mt-2.5 text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#171717]"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                Mechanical feel, forged for Android.
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#57534E]">
                A tactile custom IME with zero-latency SoundPool acoustics, VibrationEffect haptics,
                3D keycap spring travel, and four vintage hardware themes. Test the live keyboard below or export the full Android Studio &amp; GitHub Actions project.
              </p>
            </div>

            {/* Paper Playground + Live 3D Mechanical Keyboard */}
            <div className="mt-8 mx-auto max-w-[920px]">
              {/* Vintage Paper Sheet */}
              <div className="paper-sheet relative overflow-hidden rounded-t-[22px] border border-b-0 border-[#171717]/12 px-5 pb-5 pt-4 sm:px-8 sm:pt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#403A30]/12 pb-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#171717]">{activeTheme.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeSwitch.shortName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{text.length} chars</span>
                  </div>
                  <div className="flex items-center gap-2">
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
                        setText('');
                        setCursorStart(0);
                        setCursorEnd(0);
                        setWpm(0);
                        keystrokeTimesRef.current = [];
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#171717]/12 bg-white/70 px-2.5 text-xs font-medium text-[#44403C] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Clear</span>
                    </button>
                  </div>
                </div>

                <textarea
                  ref={textareaRef}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setCursorStart(e.target.selectionStart ?? e.target.value.length);
                    setCursorEnd(e.target.selectionEnd ?? e.target.value.length);
                  }}
                  onClick={syncSelectionFromEl}
                  onKeyUp={syncSelectionFromEl}
                  onSelect={syncSelectionFromEl}
                  rows={5}
                  placeholder="Tap the mechanical keys below to type..."
                  className="w-full resize-none bg-transparent text-[17px] leading-[32px] text-[#1D1B18] placeholder:text-[#78716C]/70 focus:outline-none sm:text-[18px]"
                  style={{ fontFamily: 'var(--font-display)' }}
                />

                {toastMessage && (
                  <div
                    role="status"
                    className="pointer-events-none absolute bottom-3 right-4 rounded-lg bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#F4F2EE] shadow-md"
                  >
                    {toastMessage}
                  </div>
                )}
              </div>

              {/* Interactive 3D Mechanical Keyboard */}
              <div className="-mt-1">
                <TypeCraftKeyboard
                  themeId={themeId}
                  onThemeChange={setThemeId}
                  soundProfile={soundProfile}
                  soundEnabled={soundEnabled}
                  onToggleSound={() => setSoundEnabled((prev) => !prev)}
                  volume={volume}
                  hapticEnabled={hapticEnabled}
                  hapticStrength={hapticStrength}
                  keyHeightPx={keyHeightPx}
                  showKeyPopup={showKeyPopup}
                  doubleSpacePeriod={doubleSpacePeriod}
                  autoCapitalize={autoCapitalize}
                  enterAction={enterAction}
                  wpm={wpm}
                  clipboardHistory={clipboardHistory}
                  onCommitText={handleCommitText}
                  onBackspace={handleBackspace}
                  onMoveCursor={handleMoveCursor}
                  onEnterAction={handleEnterAction}
                  onClearClipboard={() => setClipboardHistory([])}
                  shouldAutoCap={shouldAutoCap}
                />
              </div>

              {/* Quiet Interaction Hints */}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
                <span>Hold e, a, o, n for accents</span>
                <span aria-hidden="true">·</span>
                <span>Drag spacebar to scrub cursor</span>
                <span aria-hidden="true">·</span>
                <span>Double-tap Shift for Caps Lock</span>
                <span aria-hidden="true">·</span>
                <span>Hold Backspace for accelerating delete</span>
              </div>
            </div>
          </div>
        </section>

        {/* Customization Studio (Theme, Switch Acoustics, Haptics & Key Travel) */}
        <section id="customize" className="border-t border-[#171717]/10 py-16 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#57534E]">
                Companion studio · DataStore Preferences
              </p>
              <h2
                className="mt-2 text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                Tune Every Switch &amp; Keycap
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Column 1: Curated Hardware Themes */}
              <div className="lg:col-span-5">
                <h3 className="text-sm font-semibold text-[#171717]">01. Keycap Themes</h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {THEME_ORDER.map((id) => {
                    const spec = KEYBOARD_THEMES[id];
                    const active = id === themeId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setThemeId(id);
                          soundEngine.play(soundProfile, 'letter', volume, soundEnabled);
                        }}
                        className={`flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#B92B27] bg-white shadow-sm'
                            : 'border-[#171717]/10 bg-white/60 hover:bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                            <span className="truncate">{spec.name}</span>
                          </div>
                          <div className="mt-0.5 text-xs text-[#57534E]">{spec.era} · {spec.summary}</div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                          <span
                            className="h-6 w-6 rounded-md border border-black/15"
                            style={{ backgroundColor: spec.keyFace }}
                          />
                          <span
                            className="h-6 w-6 rounded-md border border-black/15"
                            style={{ backgroundColor: spec.accentFace }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Column 2: Mechanical Switch Profiles */}
              <div className="lg:col-span-4">
                <h3 className="text-sm font-semibold text-[#171717]">02. Switch Sound Profile</h3>
                <div className="mt-4 flex flex-col gap-3">
                  {SWITCH_PROFILES.map((profile) => {
                    const active = profile.id === soundProfile;
                    return (
                      <div
                        key={profile.id}
                        onClick={() => {
                          setSoundProfile(profile.id);
                          soundEngine.play(profile.id, 'letter', volume, soundEnabled);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSoundProfile(profile.id);
                            soundEngine.play(profile.id, 'letter', volume, soundEnabled);
                          }
                        }}
                        className={`rounded-xl border p-4 transition-all cursor-pointer ${
                          active
                            ? 'border-[#171717] bg-white shadow-sm'
                            : 'border-[#171717]/10 bg-white/60 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold text-[#171717]">{profile.name}</div>
                            <div className="mt-0.5 text-xs text-[#57534E]">
                              {profile.feel} · {profile.forceLabel} · {profile.travelLabel}
                            </div>
                          </div>
                          {profile.id !== 'silent' && (
                            <button
                              type="button"
                              aria-label={`Audition ${profile.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSoundProfile(profile.id);
                                soundEngine.play(
                                  profile.id,
                                  profile.id === 'remington' ? 'return' : 'space',
                                  volume,
                                  true,
                                );
                              }}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#171717]/12 bg-[#F4F2EE] text-[#171717] hover:bg-[#E7E3DB] cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{profile.acoustics}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Column 3: Sliders, Enter Action & Behavior Toggles */}
              <div className="lg:col-span-3">
                <h3 className="text-sm font-semibold text-[#171717]">03. Tuning &amp; Behavior</h3>
                <div className="mt-4 flex flex-col gap-5 rounded-xl border border-[#171717]/10 bg-white p-5">
                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#44403C]">Switch Volume</span>
                      <span className="font-mono tabular-nums text-[#171717]">{Math.round(volume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(volume * 100)}
                      onChange={(e) => setVolume(Number(e.target.value) / 100)}
                      className="studio-slider"
                      aria-label="Switch volume"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#44403C]">Haptic Strength</span>
                      <span className="font-mono tabular-nums text-[#171717]">{Math.round(hapticStrength * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(hapticStrength * 100)}
                      onChange={(e) => setHapticStrength(Number(e.target.value) / 100)}
                      className="studio-slider"
                      aria-label="Haptic strength"
                    />
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#44403C]">Key Height</span>
                      <span className="font-mono tabular-nums text-[#171717]">{keyHeightPx} dp</span>
                    </div>
                    <input
                      type="range"
                      min={42}
                      max={64}
                      value={keyHeightPx}
                      onChange={(e) => setKeyHeightPx(Number(e.target.value))}
                      className="studio-slider"
                      aria-label="Key height"
                    />
                  </div>

                  <div>
                    <div className="mb-2 text-xs font-medium text-[#44403C]">Enter Key Action</div>
                    <div className="flex flex-wrap gap-1.5">
                      {ENTER_ACTION_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setEnterAction(opt.id)}
                          className={`h-8 rounded-md px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            enterAction === opt.id
                              ? 'bg-[#171717] text-[#F4F2EE]'
                              : 'bg-[#F4F2EE] text-[#44403C] hover:bg-[#E7E3DB]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[#171717]/8 pt-4">
                    <ToggleRow label="Keystroke Audio" checked={soundEnabled} onToggle={() => setSoundEnabled((v) => !v)} />
                    <ToggleRow label="Tactile Haptics" checked={hapticEnabled} onToggle={() => setHapticEnabled((v) => !v)} />
                    <ToggleRow label="Floating Key Popup" checked={showKeyPopup} onToggle={() => setShowKeyPopup((v) => !v)} />
                    <ToggleRow label="Auto-Capitalization" checked={autoCapitalize} onToggle={() => setAutoCapitalize((v) => !v)} />
                    <ToggleRow label="Double-Space Period" checked={doubleSpacePeriod} onToggle={() => setDoubleSpacePeriod((v) => !v)} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 2-Step Setup Wizard & GitHub Actions CI/CD */}
        <SetupWizardPreview />

        {/* Complete Native Android Source Code Explorer & ZIP Exporter */}
        <SourceCodeExplorer onDownloadZip={handleDownloadZip} isExporting={isExporting} />
      </main>

      <footer className="border-t border-[#171717]/10 py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-3 px-4 text-xs text-[#57534E] sm:flex-row sm:px-6 lg:px-8">
          <span>TypeCraft IME · Kotlin 2.0 · Jetpack Compose · Min SDK 26 / Target SDK 35</span>
          <button
            type="button"
            onClick={handleDownloadZip}
            className="font-medium text-[#171717] underline underline-offset-4 hover:text-[#B92B27] cursor-pointer"
          >
            Export TypeCraftIME-Android-Project.zip
          </button>
        </div>
      </footer>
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
