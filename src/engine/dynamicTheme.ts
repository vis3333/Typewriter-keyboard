import { KeyboardThemeSpec } from '../data/keyboardData';

export type DynamicAppId =
  | 'auto_screen'
  | 'whatsapp'
  | 'instagram'
  | 'telegram'
  | 'youtube'
  | 'spotify'
  | 'slack'
  | 'discord'
  | 'gmail'
  | 'messages'
  | 'github'
  | 'notes'
  | 'chrome';

export interface DynamicAppProfile {
  id: DynamicAppId;
  label: string;
  lightAccent: string;
  darkAccent: string;
  lightTint: string;
  darkTint: string;
}

export const DYNAMIC_APP_PROFILES: DynamicAppProfile[] = [
  {
    id: 'auto_screen',
    label: 'Screen',
    lightAccent: '#2563EB',
    darkAccent: '#60A5FA',
    lightTint: '#F3F4F6',
    darkTint: '#111318',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    lightAccent: '#16A34A',
    darkAccent: '#25D366',
    lightTint: '#ECFDF3',
    darkTint: '#0C1F15',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    lightAccent: '#DB2777',
    darkAccent: '#F472B6',
    lightTint: '#FDF2F8',
    darkTint: '#23101D',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    lightAccent: '#0284C7',
    darkAccent: '#38BDF8',
    lightTint: '#EFF8FF',
    darkTint: '#0D1B2A',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    lightAccent: '#DC2626',
    darkAccent: '#EF4444',
    lightTint: '#FEF2F2',
    darkTint: '#1F1111',
  },
  {
    id: 'spotify',
    label: 'Spotify',
    lightAccent: '#15803D',
    darkAccent: '#1DB954',
    lightTint: '#F0FDF4',
    darkTint: '#101F16',
  },
  {
    id: 'slack',
    label: 'Slack',
    lightAccent: '#6D28D9',
    darkAccent: '#A78BFA',
    lightTint: '#F5F3FF',
    darkTint: '#1A1328',
  },
  {
    id: 'discord',
    label: 'Discord',
    lightAccent: '#4F46E5',
    darkAccent: '#818CF8',
    lightTint: '#EEF2FF',
    darkTint: '#16192C',
  },
  {
    id: 'gmail',
    label: 'Gmail',
    lightAccent: '#C5221F',
    darkAccent: '#F28B82',
    lightTint: '#FEF2F2',
    darkTint: '#221414',
  },
  {
    id: 'messages',
    label: 'Messages',
    lightAccent: '#1A73E8',
    darkAccent: '#60A5FA',
    lightTint: '#EFF6FF',
    darkTint: '#101B2D',
  },
  {
    id: 'github',
    label: 'GitHub',
    lightAccent: '#0969DA',
    darkAccent: '#58A6FF',
    lightTint: '#F0F6FC',
    darkTint: '#0D1117',
  },
  {
    id: 'notes',
    label: 'Notes',
    lightAccent: '#D97706',
    darkAccent: '#FBBF24',
    lightTint: '#FFFBEB',
    darkTint: '#1F1A10',
  },
  {
    id: 'chrome',
    label: 'Browser',
    lightAccent: '#2563EB',
    darkAccent: '#60A5FA',
    lightTint: '#EFF6FF',
    darkTint: '#111827',
  },
];

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [128, 128, 128];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`;
}

export function mixHex(hexA: string, hexB: string, ratio: number): string {
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const t = Math.max(0, Math.min(1, ratio));
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function isLightHex(hex: string): boolean {
  return relativeLuminance(hex) > 0.45;
}

function hexWithAlpha(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getDynamicAppProfile(appId: DynamicAppId): DynamicAppProfile {
  return DYNAMIC_APP_PROFILES.find((p) => p.id === appId) ?? DYNAMIC_APP_PROFILES[0];
}

export function resolveDynamicTheme(
  baseTheme: KeyboardThemeSpec,
  appId: DynamicAppId,
  isDarkScreen: boolean,
): KeyboardThemeSpec {
  const matched = appId === 'auto_screen' ? null : getDynamicAppProfile(appId);
  const accent = matched
    ? isDarkScreen
      ? matched.darkAccent
      : matched.lightAccent
    : baseTheme.accentFace;

  const tintBase = matched
    ? isDarkScreen
      ? matched.darkTint
      : matched.lightTint
    : isDarkScreen
      ? '#111318'
      : '#F3F4F6';

  const deckBg = mixHex(tintBase, accent, isDarkScreen ? 0.08 : 0.07);
  const toolbarBg = isDarkScreen ? mixHex(deckBg, '#000000', 0.18) : mixHex(deckBg, accent, 0.06);
  const deckBorder = isDarkScreen ? mixHex(deckBg, '#FFFFFF', 0.12) : mixHex(deckBg, '#000000', 0.12);

  const keyFace = isDarkScreen ? mixHex(deckBg, '#FFFFFF', 0.12) : mixHex('#FFFFFF', accent, 0.025);
  const keyBevel = isDarkScreen ? mixHex(deckBg, '#000000', 0.35) : mixHex(deckBg, accent, 0.16);
  const keyText = isDarkScreen ? '#F8FAFC' : '#14181F';
  const keyBorder = isDarkScreen ? 'rgba(255,255,255,0.16)' : 'rgba(20,24,31,0.11)';
  const keyDishShadow = isDarkScreen
    ? 'inset 0 1px 0 rgba(255,255,255,0.1)'
    : 'inset 0 1px 0 rgba(255,255,255,0.72)';

  const modifierFace = mixHex(deckBg, accent, isDarkScreen ? 0.18 : 0.14);
  const modifierBevel = mixHex(modifierFace, '#000000', isDarkScreen ? 0.36 : 0.18);
  const modifierText = isDarkScreen ? '#E2E8F0' : '#1E293B';

  const accentBevel = mixHex(accent, '#000000', isDarkScreen ? 0.32 : 0.25);
  const accentText = isLightHex(accent) ? '#111827' : '#FFFFFF';

  const toolbarText = isDarkScreen ? '#F1F5F9' : '#111827';
  const toolbarMuted = isDarkScreen ? '#94A3B8' : '#64748B';
  const toolbarBorder = isDarkScreen ? 'rgba(255,255,255,0.09)' : 'rgba(17,24,39,0.09)';

  const appLabel = matched ? matched.label : isDarkScreen ? 'Dark Screen' : 'Light Screen';

  return {
    ...baseTheme,
    id: `dynamic_${appLabel.toLowerCase().replace(/\s+/g, '_')}`,
    name: `Dynamic · ${appLabel}`,
    era: isDarkScreen ? 'Dark adaptive' : 'Light adaptive',
    deckBg,
    deckBorder,
    toolbarBg,
    toolbarText,
    toolbarMuted,
    toolbarBorder,
    keyFace,
    keyBevel,
    keyText,
    keyBorder,
    keyDishShadow,
    modifierFace,
    modifierBevel,
    modifierText,
    accentFace: accent,
    accentBevel,
    accentText,
    popupBg: keyFace,
    popupText: keyText,
    popupBorder: hexWithAlpha(accent, 0.45),
    neonGlow: isDarkScreen ? `0 0 0 1px ${hexWithAlpha(accent, 0.22)}` : undefined,
    trailColor: accent,
  };
}
