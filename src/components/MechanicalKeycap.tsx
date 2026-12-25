import React, { useEffect, useRef, useState } from 'react';
import { KeyboardThemeSpec } from '../data/keyboardData';

interface MechanicalKeycapProps {
  label: React.ReactNode;
  popupText?: string;
  alternates?: string[];
  theme: KeyboardThemeSpec;
  heightPx: number;
  variant?: 'default' | 'modifier' | 'accent';
  flexGrow?: number;
  className?: string;
  activeState?: boolean;
  showPopup?: boolean;
  ariaLabel: string;
  onPressStart?: () => void;
  onTrigger: (overrideChar?: string) => void;
  onLongPressRepeatStart?: () => void;
  onLongPressRepeatEnd?: () => void;
  children?: React.ReactNode;
}

export function MechanicalKeycap({
  label,
  popupText,
  alternates,
  theme,
  heightPx,
  variant = 'default',
  flexGrow = 1,
  className = '',
  activeState = false,
  showPopup = true,
  ariaLabel,
  onPressStart,
  onTrigger,
  onLongPressRepeatStart,
  onLongPressRepeatEnd,
}: MechanicalKeycapProps) {
  const [pressed, setPressed] = useState(false);
  const [showAltMenu, setShowAltMenu] = useState(false);
  const [activeAltIndex, setActiveAltIndex] = useState(0);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const repeatActiveRef = useRef(false);
  const altContainerRef = useRef<HTMLDivElement | null>(null);

  const clearTimers = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      if (repeatActiveRef.current) {
        onLongPressRepeatEnd?.();
      }
    };
  }, [onLongPressRepeatEnd]);

  const faceColor =
    variant === 'accent'
      ? theme.accentFace
      : variant === 'modifier'
        ? theme.modifierFace
        : theme.keyFace;
  const bevelColor =
    variant === 'accent'
      ? theme.accentBevel
      : variant === 'modifier'
        ? theme.modifierBevel
        : theme.keyBevel;
  const textColor =
    variant === 'accent'
      ? theme.accentText
      : variant === 'modifier'
        ? theme.modifierText
        : theme.keyText;

  const lipHeight = pressed ? 1 : 4;
  const translateY = pressed ? 3 : 0;

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture issues on synthetic events
    }

    setPressed(true);
    longPressTriggeredRef.current = false;
    setActiveAltIndex(0);
    onPressStart?.();

    if (onLongPressRepeatStart) {
      clearTimers();
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = true;
        repeatActiveRef.current = true;
        onLongPressRepeatStart();
      }, 380);
    } else if (alternates && alternates.length > 0) {
      clearTimers();
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = true;
        setShowAltMenu(true);
      }, 380);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!showAltMenu || !alternates || alternates.length === 0 || !altContainerRef.current) return;
    const rect = altContainerRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const slotWidth = rect.width / alternates.length;
    const idx = Math.max(0, Math.min(alternates.length - 1, Math.floor(relX / slotWidth)));
    setActiveAltIndex(idx);
  };

  const releasePointer = (commit: boolean) => {
    clearTimers();
    if (repeatActiveRef.current) {
      repeatActiveRef.current = false;
      onLongPressRepeatEnd?.();
      setPressed(false);
      return;
    }

    if (showAltMenu && alternates && alternates.length > 0) {
      const selected = alternates[activeAltIndex];
      setShowAltMenu(false);
      setPressed(false);
      if (commit && selected) {
        onTrigger(selected);
      }
      return;
    }

    setPressed(false);
    if (commit && !longPressTriggeredRef.current) {
      onTrigger();
    }
  };

  return (
    <div
      className={`relative select-none touch-none ${className}`}
      style={{ flexGrow, flexBasis: 0, minWidth: 0 }}
    >
      {/* Floating Key Popup Preview (when pressed and not showing alt strip) */}
      {pressed && showPopup && popupText && !showAltMenu && (
        <div
          aria-hidden="true"
          className="animate-key-popup pointer-events-none absolute -top-14 left-1/2 z-40 flex h-12 min-w-[44px] items-center justify-center rounded-xl px-3 text-xl font-semibold shadow-lg"
          style={{
            backgroundColor: theme.popupBg,
            color: theme.popupText,
            border: `1px solid ${theme.popupBorder}`,
            fontFamily: theme.keyFontFamily,
          }}
        >
          {popupText}
        </div>
      )}

      {/* Long-press Alternate Characters Strip */}
      {showAltMenu && alternates && alternates.length > 0 && (
        <div
          ref={altContainerRef}
          role="listbox"
          aria-label={`Alternate characters for ${ariaLabel}`}
          className="animate-key-popup absolute -top-14 left-1/2 z-50 flex items-center gap-0.5 rounded-xl p-1 shadow-xl"
          style={{
            backgroundColor: theme.popupBg,
            border: `1px solid ${theme.popupBorder}`,
            fontFamily: theme.keyFontFamily,
          }}
        >
          {alternates.map((alt, idx) => {
            const isSelected = idx === activeAltIndex;
            return (
              <span
                key={alt}
                role="option"
                aria-selected={isSelected}
                className="flex h-10 min-w-[34px] items-center justify-center rounded-lg px-2 text-lg font-medium transition-colors"
                style={{
                  backgroundColor: isSelected ? theme.accentFace : 'transparent',
                  color: isSelected ? theme.accentText : theme.popupText,
                }}
              >
                {alt}
              </span>
            );
          })}
        </div>
      )}

      <button
        type="button"
        aria-label={ariaLabel}
        aria-pressed={activeState || pressed}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => releasePointer(true)}
        onPointerCancel={() => releasePointer(false)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPressStart?.();
            onTrigger();
          }
        }}
        className="group relative flex w-full cursor-pointer items-center justify-center rounded-[10px] text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B92B27]"
        style={{
          height: `${heightPx}px`,
          backgroundColor: faceColor,
          color: textColor,
          border: `1px solid ${activeState ? theme.accentFace : theme.keyBorder}`,
          boxShadow: [
            `0 ${lipHeight}px 0 0 ${bevelColor}`,
            pressed ? '0 1px 2px rgba(0,0,0,0.2)' : '0 5px 8px -2px rgba(0,0,0,0.22)',
            theme.keyDishShadow,
            theme.neonGlow ?? '',
          ]
            .filter(Boolean)
            .join(', '),
          transform: `translateY(${translateY}px)`,
          transition: pressed
            ? 'transform 45ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 45ms cubic-bezier(0.2, 0.8, 0.2, 1)'
            : 'transform 130ms cubic-bezier(0.22, 1.35, 0.36, 1), box-shadow 130ms cubic-bezier(0.22, 1.35, 0.36, 1)',
          fontFamily: variant === 'default' ? theme.keyFontFamily : undefined,
          fontStyle: variant === 'default' && theme.legendItalic ? 'italic' : 'normal',
        }}
      >
        <span className="pointer-events-none flex items-center justify-center leading-none">
          {label}
        </span>

        {/* Tiny alternate-character indicator dot on long-pressable keys */}
        {alternates && alternates.length > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1.5 top-1 text-[9px] leading-none opacity-45"
          >
            {alternates[0]}
          </span>
        )}
      </button>
    </div>
  );
}
