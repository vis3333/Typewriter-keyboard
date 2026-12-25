import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowBigUp,
  ArrowBigUpDash,
  ClipboardList,
  CornerDownLeft,
  Delete,
  Palette,
  Search,
  Send,
  Volume2,
  VolumeX,
  Check,
  ArrowRight,
  X,
} from 'lucide-react';
import {
  ACCENT_ALTERNATES,
  EXTENDED_ROWS,
  EnterActionType,
  KEYBOARD_THEMES,
  KeyboardLayoutId,
  KeyboardThemeId,
  QWERTY_ROWS,
  SYMBOL_ROWS,
  ShiftMode,
  THEME_ORDER,
} from '../data/keyboardData';
import { KeyAudioKind, SwitchProfileId, soundEngine } from '../engine/mechanicalAudio';
import { triggerHaptic } from '../engine/haptics';
import { MechanicalKeycap } from './MechanicalKeycap';

export interface TypeCraftKeyboardProps {
  themeId: KeyboardThemeId;
  onThemeChange: (id: KeyboardThemeId) => void;
  soundProfile: SwitchProfileId;
  soundEnabled: boolean;
  onToggleSound: () => void;
  volume: number;
  hapticEnabled: boolean;
  hapticStrength: number;
  keyHeightPx: number;
  showKeyPopup: boolean;
  doubleSpacePeriod: boolean;
  autoCapitalize: boolean;
  enterAction: EnterActionType;
  wpm: number;
  clipboardHistory: string[];
  onCommitText: (text: string) => void;
  onBackspace: () => void;
  onMoveCursor: (delta: number) => void;
  onEnterAction: () => void;
  onClearClipboard: () => void;
  shouldAutoCap: boolean;
}

export function TypeCraftKeyboard({
  themeId,
  onThemeChange,
  soundProfile,
  soundEnabled,
  onToggleSound,
  volume,
  hapticEnabled,
  hapticStrength,
  keyHeightPx,
  showKeyPopup,
  doubleSpacePeriod,
  autoCapitalize,
  enterAction,
  wpm,
  clipboardHistory,
  onCommitText,
  onBackspace,
  onMoveCursor,
  onEnterAction,
  onClearClipboard,
  shouldAutoCap,
}: TypeCraftKeyboardProps) {
  const theme = KEYBOARD_THEMES[themeId];
  const [layout, setLayout] = useState<KeyboardLayoutId>('qwerty');
  const [shiftMode, setShiftMode] = useState<ShiftMode>(autoCapitalize ? 'single' : 'normal');
  const [drawerOpen, setDrawerOpen] = useState<'none' | 'themes' | 'clipboard'>('none');
  const [isScrubbingSpace, setIsScrubbingSpace] = useState(false);

  const lastShiftTapRef = useRef<number>(0);
  const lastSpaceTapRef = useRef<number>(0);
  const spacePointerStartXRef = useRef<number | null>(null);
  const spaceScrubAccumRef = useRef<number>(0);
  const spaceMovedRef = useRef<boolean>(false);
  const backspaceTimerRef = useRef<number | null>(null);
  const backspaceRepeatCountRef = useRef<number>(0);
  const onBackspaceRef = useRef(onBackspace);
  onBackspaceRef.current = onBackspace;

  // Sync auto-capitalization whenever parent cursor context requires a capital letter
  useEffect(() => {
    if (autoCapitalize && shouldAutoCap && shiftMode === 'normal' && layout === 'qwerty') {
      setShiftMode('single');
    }
  }, [autoCapitalize, shouldAutoCap, shiftMode, layout]);

  const playFeedback = useCallback(
    (kind: KeyAudioKind) => {
      soundEngine.play(soundProfile, kind, volume, soundEnabled);
      triggerHaptic(kind === 'letter' ? 'click' : 'heavy', hapticEnabled, hapticStrength);
    },
    [soundProfile, volume, soundEnabled, hapticEnabled, hapticStrength],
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
    // Accelerating speed: 120ms -> 72ms -> 38ms
    const delay = count < 4 ? 120 : count < 10 ? 72 : 38;
    backspaceTimerRef.current = window.setTimeout(() => {
      backspaceRepeatCountRef.current += 1;
      onBackspaceRef.current();
      soundEngine.play(soundProfile, 'backspace', volume * 0.68, soundEnabled);
      triggerHaptic('click', hapticEnabled, hapticStrength * 0.65);
      scheduleNextBackspace();
    }, delay);
  }, [soundProfile, volume, soundEnabled, hapticEnabled, hapticStrength]);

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

  const handleCharCommit = (rawChar: string) => {
    const isShifted = shiftMode !== 'normal' && layout === 'qwerty';
    const out = isShifted ? rawChar.toUpperCase() : rawChar;
    onCommitText(out);
    if (shiftMode === 'single') {
      setShiftMode('normal');
    }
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
        triggerHaptic('click', hapticEnabled, hapticStrength * 0.45);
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

    const now = Date.now();
    if (doubleSpacePeriod && now - lastSpaceTapRef.current < 300) {
      lastSpaceTapRef.current = 0;
      onBackspace();
      onCommitText('. ');
      if (autoCapitalize) {
        setShiftMode('single');
      }
      return;
    }

    lastSpaceTapRef.current = now;
    onCommitText(' ');
  };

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

  const currentRows =
    layout === 'qwerty' ? QWERTY_ROWS : layout === 'symbols' ? SYMBOL_ROWS : EXTENDED_ROWS;

  const shiftIcon =
    shiftMode === 'caps' ? (
      <ArrowBigUpDash className="h-5 w-5 fill-current" strokeWidth={1.8} />
    ) : shiftMode === 'single' ? (
      <ArrowBigUp className="h-5 w-5 fill-current" strokeWidth={1.8} />
    ) : (
      <ArrowBigUp className="h-5 w-5" strokeWidth={1.8} />
    );

  return (
    <div
      className="w-full overflow-hidden rounded-[22px] transition-colors duration-200"
      style={{
        backgroundColor: theme.deckBg,
        border: `1px solid ${theme.deckBorder}`,
        boxShadow: '0 22px 44px -18px rgba(0, 0, 0, 0.28), 0 4px 12px -4px rgba(0, 0, 0, 0.14)',
      }}
    >
      {/* Integrated Keyboard Top Toolbar */}
      <div
        className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4"
        style={{
          backgroundColor: theme.toolbarBg,
          borderBottom: `1px solid ${theme.toolbarBorder}`,
          color: theme.toolbarText,
        }}
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => (prev === 'themes' ? 'none' : 'themes'))}
            aria-label="Toggle keyboard theme switcher"
            aria-expanded={drawerOpen === 'themes'}
            className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#B92B27] whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: drawerOpen === 'themes' ? theme.accentFace : 'transparent',
              color: drawerOpen === 'themes' ? theme.accentText : theme.toolbarText,
            }}
          >
            <Palette className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Themes</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => (prev === 'clipboard' ? 'none' : 'clipboard'))}
            aria-label="Open clipboard history"
            aria-expanded={drawerOpen === 'clipboard'}
            className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#B92B27] whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: drawerOpen === 'clipboard' ? theme.accentFace : 'transparent',
              color: drawerOpen === 'clipboard' ? theme.accentText : theme.toolbarText,
            }}
          >
            <ClipboardList className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Clipboard</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute key sounds' : 'Unmute key sounds'}
            aria-pressed={!soundEnabled}
            className="flex h-9 w-9 items-center justify-center rounded-lg transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-[#B92B27] shrink-0 cursor-pointer"
            style={{ color: theme.toolbarText }}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" strokeWidth={2} />
            ) : (
              <VolumeX className="h-4 w-4 opacity-55" strokeWidth={2} />
            )}
          </button>
        </div>

        <div
          className="flex items-center gap-2 text-xs tabular-nums whitespace-nowrap shrink-0"
          style={{ color: theme.toolbarMuted, fontFamily: '"JetBrains Mono", monospace' }}
        >
          <span>{wpm} WPM</span>
        </div>
      </div>

      {/* Expandable Theme Quick-Switcher */}
      {drawerOpen === 'themes' && (
        <div
          className="grid grid-cols-2 gap-2 px-3 py-3 sm:grid-cols-4 sm:px-4"
          style={{
            backgroundColor: theme.toolbarBg,
            borderBottom: `1px solid ${theme.toolbarBorder}`,
          }}
        >
          {THEME_ORDER.map((id) => {
            const spec = KEYBOARD_THEMES[id];
            const active = id === themeId;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onThemeChange(id);
                  playFeedback('letter');
                }}
                className="flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium transition-transform active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: spec.deckBg,
                  color: spec.toolbarText,
                  border: active ? `2px solid ${spec.accentFace}` : `1px solid ${spec.deckBorder}`,
                }}
              >
                <span className="truncate">{spec.name.replace('1950s ', '')}</span>
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{ backgroundColor: spec.accentFace }}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Expandable Clipboard History Drawer (last 10 items) */}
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

      {/* Keycap Matrix */}
      <div className="flex flex-col gap-2 px-2 pb-3.5 pt-3 sm:gap-2.5 sm:px-3.5 sm:pb-4 sm:pt-3.5">
        {/* Row 1 */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {currentRows[0].map((ch) => {
            const display =
              layout === 'qwerty' && shiftMode !== 'normal' ? ch.toUpperCase() : ch;
            const alts = ACCENT_ALTERNATES[ch]?.map((a) =>
              shiftMode !== 'normal' ? a.toUpperCase() : a,
            );
            return (
              <MechanicalKeycap
                key={`r1-${ch}`}
                label={<span className="text-[17px] font-medium sm:text-[19px]">{display}</span>}
                popupText={display}
                alternates={alts}
                theme={theme}
                heightPx={keyHeightPx}
                showPopup={showKeyPopup}
                ariaLabel={`Key ${display}`}
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => handleCharCommit(override ?? ch)}
              />
            );
          })}
        </div>

        {/* Row 2 */}
        <div className={`flex items-center gap-1.5 sm:gap-2 ${layout === 'qwerty' ? 'px-3 sm:px-5' : ''}`}>
          {currentRows[1].map((ch) => {
            const display =
              layout === 'qwerty' && shiftMode !== 'normal' ? ch.toUpperCase() : ch;
            const alts = ACCENT_ALTERNATES[ch]?.map((a) =>
              shiftMode !== 'normal' ? a.toUpperCase() : a,
            );
            return (
              <MechanicalKeycap
                key={`r2-${ch}`}
                label={<span className="text-[17px] font-medium sm:text-[19px]">{display}</span>}
                popupText={display}
                alternates={alts}
                theme={theme}
                heightPx={keyHeightPx}
                showPopup={showKeyPopup}
                ariaLabel={`Key ${display}`}
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => handleCharCommit(override ?? ch)}
              />
            );
          })}
        </div>

        {/* Row 3 */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {layout === 'qwerty' ? (
            <MechanicalKeycap
              label={shiftIcon}
              theme={theme}
              heightPx={keyHeightPx}
              variant={shiftMode !== 'normal' ? 'accent' : 'modifier'}
              flexGrow={1.45}
              activeState={shiftMode !== 'normal'}
              showPopup={false}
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
                  {layout === 'symbols' ? '=\\<' : '?123'}
                </span>
              }
              theme={theme}
              heightPx={keyHeightPx}
              variant="modifier"
              flexGrow={1.45}
              showPopup={false}
              ariaLabel={layout === 'symbols' ? 'Extended symbols' : 'Basic symbols'}
              onPressStart={() => playFeedback('space')}
              onTrigger={() => setLayout(layout === 'symbols' ? 'extended' : 'symbols')}
            />
          )}

          {currentRows[2].map((ch) => {
            const display =
              layout === 'qwerty' && shiftMode !== 'normal' ? ch.toUpperCase() : ch;
            const alts = ACCENT_ALTERNATES[ch]?.map((a) =>
              shiftMode !== 'normal' ? a.toUpperCase() : a,
            );
            return (
              <MechanicalKeycap
                key={`r3-${ch}`}
                label={<span className="text-[17px] font-medium sm:text-[19px]">{display}</span>}
                popupText={display}
                alternates={alts}
                theme={theme}
                heightPx={keyHeightPx}
                showPopup={showKeyPopup}
                ariaLabel={`Key ${display}`}
                onPressStart={() => playFeedback('letter')}
                onTrigger={(override) => handleCharCommit(override ?? ch)}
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
            ariaLabel="Backspace"
            onPressStart={() => playFeedback('backspace')}
            onTrigger={onBackspace}
            onLongPressRepeatStart={startBackspaceRepeat}
            onLongPressRepeatEnd={stopBackspaceRepeat}
          />
        </div>

        {/* Row 4: Mode Switch, Comma, Spacebar (cursor scrub), Period, Enter */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <MechanicalKeycap
            label={
              <span className="text-xs font-semibold tracking-wide">
                {layout === 'qwerty' ? '?123' : 'ABC'}
              </span>
            }
            theme={theme}
            heightPx={keyHeightPx}
            variant="modifier"
            flexGrow={1.45}
            showPopup={false}
            ariaLabel={layout === 'qwerty' ? 'Switch to numbers and symbols' : 'Switch to letters'}
            onPressStart={() => playFeedback('space')}
            onTrigger={() => setLayout(layout === 'qwerty' ? 'symbols' : 'qwerty')}
          />

          <MechanicalKeycap
            label={<span className="text-lg font-medium">,</span>}
            popupText=","
            theme={theme}
            heightPx={keyHeightPx}
            variant="modifier"
            flexGrow={1}
            showPopup={showKeyPopup}
            ariaLabel="Comma"
            onPressStart={() => playFeedback('letter')}
            onTrigger={() => onCommitText(',')}
          />

          {/* Spacebar with Horizontal Cursor Scrubbing */}
          <div className="relative select-none touch-none" style={{ flexGrow: 4.5, flexBasis: 0 }}>
            <button
              type="button"
              aria-label="Spacebar — drag left or right to move cursor"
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
              className="flex w-full cursor-ew-resize items-center justify-center rounded-[10px] text-xs font-medium tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B92B27]"
              style={{
                height: `${keyHeightPx}px`,
                backgroundColor: theme.keyFace,
                color: isScrubbingSpace ? theme.accentFace : theme.toolbarMuted,
                border: `1px solid ${isScrubbingSpace ? theme.accentFace : theme.keyBorder}`,
                boxShadow: [
                  `0 ${isScrubbingSpace ? 1 : 4}px 0 0 ${theme.keyBevel}`,
                  isScrubbingSpace
                    ? '0 1px 2px rgba(0,0,0,0.2)'
                    : '0 5px 8px -2px rgba(0,0,0,0.22)',
                  theme.keyDishShadow,
                  theme.neonGlow ?? '',
                ]
                  .filter(Boolean)
                  .join(', '),
                transform: `translateY(${isScrubbingSpace ? 3 : 0}px)`,
                transition: isScrubbingSpace
                  ? 'transform 45ms ease, box-shadow 45ms ease'
                  : 'transform 130ms cubic-bezier(0.22, 1.35, 0.36, 1), box-shadow 130ms cubic-bezier(0.22, 1.35, 0.36, 1)',
              }}
            >
              <span className="pointer-events-none truncate px-2">
                {isScrubbingSpace ? '← Scrub cursor →' : 'TypeCraft'}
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
