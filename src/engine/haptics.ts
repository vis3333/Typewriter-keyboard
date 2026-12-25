export type HapticKind = 'click' | 'heavy';

/**
 * Triggers tactile feedback via the browser Vibration API where supported,
 * mirroring HapticFeedbackManager (EFFECT_CLICK / EFFECT_HEAVY_CLICK).
 */
export function triggerHaptic(kind: HapticKind, enabled: boolean, strength: number): void {
  if (!enabled || strength <= 0.02) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;

  const baseMs = kind === 'heavy' ? 16 : 9;
  const scaledMs = Math.max(4, Math.round(baseMs * (0.45 + strength * 0.8)));
  try {
    navigator.vibrate(scaledMs);
  } catch {
    // Some browsers disallow vibrate before user gesture or on desktop
  }
}
