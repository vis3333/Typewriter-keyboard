import React, { useEffect, useRef, useState } from 'react';
import { KeyboardThemeSpec, KeysCafeEffect, KeyMotionEffect } from '../data/keyboardData';

interface MechanicalKeycapProps {
  label: React.ReactNode;
  dataKeyChar?: string;
  popupText?: string;
  alternates?: string[];
  theme: KeyboardThemeSpec;
  heightPx: number;
  variant?: 'default' | 'modifier' | 'accent';
  flexGrow?: number;
  className?: string;
  activeState?: boolean;
  showPopup?: boolean;
  showAltHints?: boolean;
  altHintOverride?: string;
  longPressDigit?: string;
  longPressDelayMs?: number;
  highContrast?: boolean;
  reduceMotion?: boolean;
  effectOverride?: KeysCafeEffect;
  motionOverride?: KeyMotionEffect;
  ariaLabel: string;
  onPressStart?: () => void;
  onTrigger: (overrideChar?: string) => void;
  onSwipeLeft?: () => void;
  onCustomLongPress?: () => void;
  onLongPressRepeatStart?: () => void;
  onLongPressRepeatEnd?: () => void;
  disablePointerCapture?: boolean;
}

const SPARK_VECTORS = [
  { dx: '-26px', dy: '-24px' },
  { dx: '26px', dy: '-22px' },
  { dx: '-30px', dy: '6px' },
  { dx: '30px', dy: '8px' },
  { dx: '-10px', dy: '-34px' },
  { dx: '12px', dy: '26px' },
];

export const MechanicalKeycap = React.memo(function MechanicalKeycap({
  label,
  dataKeyChar,
  popupText,
  alternates,
  theme,
  heightPx,
  variant = 'default',
  flexGrow = 1,
  className = '',
  activeState = false,
  showPopup = true,
  showAltHints = true,
  altHintOverride,
  longPressDigit,
  longPressDelayMs = 360,
  highContrast = false,
  reduceMotion = false,
  effectOverride,
  motionOverride,
  ariaLabel,
  onPressStart,
  onTrigger,
  onSwipeLeft,
  onCustomLongPress,
  onLongPressRepeatStart,
  onLongPressRepeatEnd,
  disablePointerCapture = false,
}: MechanicalKeycapProps) {
  const [pressed, setPressed] = useState(false);
  const [showAltMenu, setShowAltMenu] = useState(false);
  const [longPressDigitActive, setLongPressDigitActive] = useState(false);
  const [activeAltIndex, setActiveAltIndex] = useState(0);
  const [burstId, setBurstId] = useState(0);
  const [motionClass, setMotionClass] = useState('');

  const longPressTimerRef = useRef<number | null>(null);
  const motionTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const repeatActiveRef = useRef(false);
  const pressStartXRef = useRef<number>(0);
  const swipedLeftRef = useRef(false);
  const altContainerRef = useRef<HTMLDivElement | null>(null);

  const onTriggerRef = useRef(onTrigger);
  const onPressStartRef = useRef(onPressStart);
  const onSwipeLeftRef = useRef(onSwipeLeft);
  const onCustomLongPressRef = useRef(onCustomLongPress);
  const onLongPressRepeatStartRef = useRef(onLongPressRepeatStart);
  const onLongPressRepeatEndRef = useRef(onLongPressRepeatEnd);
  onTriggerRef.current = onTrigger;
  onPressStartRef.current = onPressStart;
  onSwipeLeftRef.current = onSwipeLeft;
  onCustomLongPressRef.current = onCustomLongPress;
  onLongPressRepeatStartRef.current = onLongPressRepeatStart;
  onLongPressRepeatEndRef.current = onLongPressRepeatEnd;

  const clearTimers = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      if (motionTimerRef.current !== null) window.clearTimeout(motionTimerRef.current);
      if (repeatActiveRef.current) {
        onLongPressRepeatEndRef.current?.();
      }
    };
  }, []);

  const activeEffect = reduceMotion ? 'none' : (effectOverride ?? theme.effect ?? 'none');
  const activeMotion = reduceMotion ? 'classic' : (motionOverride ?? theme.motion ?? 'classic');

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

  const radius = theme.radiusPx ?? 10;
  const lipHeight = pressed ? 1 : 4;
  const translateY = pressed ? 3 : 0;

  const fireEffect = () => {
    if (reduceMotion) return;
    if (activeEffect !== 'none') setBurstId((id) => id + 1);
    if (activeMotion === 'jiggle' || activeMotion === 'pop') {
      if (motionTimerRef.current !== null) window.clearTimeout(motionTimerRef.current);
      setMotionClass(activeMotion === 'jiggle' ? 'animate-kc-jiggle' : 'animate-kc-pop');
      motionTimerRef.current = window.setTimeout(() => setMotionClass(''), 230);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!disablePointerCapture) {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore synthetic event capture errors
      }
    }

    setPressed(true);
    longPressTriggeredRef.current = false;
    setLongPressDigitActive(false);
    swipedLeftRef.current = false;
    pressStartXRef.current = e.clientX;
    setActiveAltIndex(0);
    onPressStartRef.current?.();
    fireEffect();

    clearTimers();
    if (onLongPressRepeatStartRef.current) {
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = true;
        repeatActiveRef.current = true;
        onLongPressRepeatStartRef.current?.();
      }, longPressDelayMs);
    } else if (onCustomLongPressRef.current) {
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = true;
        onCustomLongPressRef.current?.();
      }, longPressDelayMs);
    } else if (longPressDigit) {
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = true;
        setLongPressDigitActive(true);
      }, longPressDelayMs);
    } else if (alternates && alternates.length > 0 && !disablePointerCapture) {
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTriggeredRef.current = true;
        setShowAltMenu(true);
      }, longPressDelayMs);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (
      onSwipeLeftRef.current &&
      !swipedLeftRef.current &&
      pressed &&
      pressStartXRef.current - e.clientX >= 28
    ) {
      swipedLeftRef.current = true;
      longPressTriggeredRef.current = true;
      clearTimers();
      if (repeatActiveRef.current) {
        repeatActiveRef.current = false;
        onLongPressRepeatEndRef.current?.();
      }
      onSwipeLeftRef.current();
      return;
    }

    if (!showAltMenu || !alternates || alternates.length === 0 || !altContainerRef.current) return;
    const rect = altContainerRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const slotWidth = rect.width / alternates.length;
    setActiveAltIndex(Math.max(0, Math.min(alternates.length - 1, Math.floor(relX / slotWidth))));
  };

  const releasePointer = (commit: boolean) => {
    clearTimers();
    if (swipedLeftRef.current) {
      swipedLeftRef.current = false;
      setPressed(false);
      return;
    }

    if (repeatActiveRef.current) {
      repeatActiveRef.current = false;
      onLongPressRepeatEndRef.current?.();
      setPressed(false);
      return;
    }

    if (longPressDigitActive && longPressDigit) {
      setLongPressDigitActive(false);
      setPressed(false);
      if (commit) onTriggerRef.current(longPressDigit);
      return;
    }

    if (showAltMenu && alternates && alternates.length > 0) {
      const selected = alternates[activeAltIndex];
      setShowAltMenu(false);
      setPressed(false);
      if (commit && selected) onTriggerRef.current(selected);
      return;
    }

    const wasPressed = pressed;
    setPressed(false);
    if (commit && wasPressed && !longPressTriggeredRef.current) {
      onTriggerRef.current();
    }
  };

  const transitionCss =
    activeMotion === 'bouncy'
      ? 'transform 160ms cubic-bezier(0.22, 1.65, 0.36, 1), box-shadow 140ms ease'
      : pressed
        ? 'transform 40ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 40ms cubic-bezier(0.2, 0.8, 0.2, 1)'
        : 'transform 120ms cubic-bezier(0.22, 1.35, 0.36, 1), box-shadow 120ms cubic-bezier(0.22, 1.35, 0.36, 1)';

  const hintLabel =
    altHintOverride ?? longPressDigit ?? (alternates && alternates.length > 0 ? alternates[0] : '');
  const activePopupText = longPressDigitActive && longPressDigit ? longPressDigit : popupText;

  return (
    <div
      className={`relative select-none touch-none ${className}`}
      style={{ flexGrow, flexBasis: 0, minWidth: 0 }}
    >
      {pressed && (showPopup || longPressDigitActive) && activePopupText && !showAltMenu && (
        <div
          aria-hidden="true"
          className="animate-key-popup pointer-events-none absolute -top-14 left-1/2 z-40 flex h-12 min-w-[44px] items-center justify-center rounded-xl px-3 text-xl font-semibold shadow-lg"
          style={{
            backgroundColor: theme.popupBg,
            color: longPressDigitActive ? theme.accentFace : theme.popupText,
            border: `1px solid ${longPressDigitActive ? theme.accentFace : theme.popupBorder}`,
            fontFamily: theme.keyFontFamily,
          }}
        >
          {activePopupText}
        </div>
      )}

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

      {burstId > 0 && activeEffect === 'pulse' && (
        <span
          key={`pulse-${burstId}`}
          aria-hidden="true"
          className="animate-kc-pulse pointer-events-none absolute inset-0 z-10"
          style={{
            borderRadius: `${radius}px`,
            border: `2px solid ${theme.trailColor ?? theme.accentFace}`,
          }}
        />
      )}

      {burstId > 0 && (activeEffect === 'spark' || activeEffect === 'splatter') && (
        <span
          key={`spark-${burstId}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-0 w-0"
        >
          {SPARK_VECTORS.map((vec, i) => (
            <span
              key={i}
              className="animate-kc-spark absolute left-0 top-0 rounded-full"
              style={
                {
                  width: activeEffect === 'splatter' ? '7px' : '5px',
                  height: activeEffect === 'splatter' ? '7px' : '5px',
                  backgroundColor: i % 2 === 0 ? theme.accentFace : theme.trailColor ?? theme.popupBorder,
                  '--dx': vec.dx,
                  '--dy': vec.dy,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      )}

      <button
        type="button"
        data-key-char={dataKeyChar}
        aria-label={ariaLabel}
        aria-pressed={activeState || pressed}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => releasePointer(true)}
        onPointerLeave={() => {
          if (pressed && !disablePointerCapture) releasePointer(false);
        }}
        onPointerCancel={() => releasePointer(false)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPressStartRef.current?.();
            fireEffect();
            onTriggerRef.current();
          }
        }}
        className={`group relative flex w-full cursor-pointer items-center justify-center overflow-hidden text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B92B27] ${motionClass}`}
        style={{
          height: `${heightPx}px`,
          borderRadius: `${radius}px`,
          backgroundColor: faceColor,
          color: textColor,
          backdropFilter: !reduceMotion && theme.glassBlur ? 'blur(6px)' : undefined,
          WebkitBackdropFilter: !reduceMotion && theme.glassBlur ? 'blur(6px)' : undefined,
          border: highContrast
            ? `2px solid ${theme.keyText}`
            : `1px solid ${activeState ? theme.accentFace : theme.keyBorder}`,
          boxShadow: [
            `0 ${lipHeight}px 0 0 ${bevelColor}`,
            pressed ? '0 1px 2px rgba(0,0,0,0.2)' : '0 3px 6px -2px rgba(0,0,0,0.2)',
            theme.keyDishShadow,
            !reduceMotion && theme.neonGlow ? theme.neonGlow : '',
          ]
            .filter(Boolean)
            .join(', '),
          transform: `translateY(${translateY}px)`,
          willChange: 'transform',
          transition: reduceMotion ? 'none' : transitionCss,
          fontFamily: variant === 'default' ? theme.keyFontFamily : undefined,
          fontStyle: variant === 'default' && theme.legendItalic ? 'italic' : 'normal',
        }}
      >
        {burstId > 0 && activeEffect === 'ripple' && (
          <span
            key={`ripple-${burstId}`}
            aria-hidden="true"
            className="animate-kc-ripple pointer-events-none absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ backgroundColor: theme.trailColor ?? theme.accentFace, opacity: 0.35 }}
          />
        )}

        <span className="pointer-events-none relative z-10 flex items-center justify-center leading-none">
          {label}
        </span>

        {showAltHints && hintLabel && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-1.5 top-1 text-[9px] leading-none opacity-55"
          >
            {hintLabel}
          </span>
        )}
      </button>
    </div>
  );
});
