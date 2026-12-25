export type KeyboardThemeId = 'olivetti' | 'macintosh' | 'cyberpunk' | 'stealth';

export type KeyboardLayoutId = 'qwerty' | 'symbols' | 'extended';

export type ShiftMode = 'normal' | 'single' | 'caps';

export type EnterActionType = 'newline' | 'send' | 'search' | 'done' | 'next';

export interface KeyboardThemeSpec {
  id: KeyboardThemeId;
  name: string;
  era: string;
  summary: string;
  deckBg: string;
  deckBorder: string;
  toolbarBg: string;
  toolbarText: string;
  toolbarMuted: string;
  toolbarBorder: string;
  keyFace: string;
  keyBevel: string;
  keyText: string;
  keyBorder: string;
  keyDishShadow: string;
  modifierFace: string;
  modifierBevel: string;
  modifierText: string;
  accentFace: string;
  accentBevel: string;
  accentText: string;
  popupBg: string;
  popupText: string;
  popupBorder: string;
  legendItalic?: boolean;
  neonGlow?: string;
  keyFontFamily: string;
}

export const KEYBOARD_THEMES: Record<KeyboardThemeId, KeyboardThemeSpec> = {
  olivetti: {
    id: 'olivetti',
    name: '1950s Olivetti Cream',
    era: 'Ivrea, 1954',
    summary: 'Warm ivory caps, charcoal legends, crimson return & utility accents.',
    deckBg: '#DFD9CC',
    deckBorder: '#C7BFAF',
    toolbarBg: '#D4CEC0',
    toolbarText: '#23201B',
    toolbarMuted: '#635C51',
    toolbarBorder: 'rgba(35, 32, 27, 0.12)',
    keyFace: '#F6F2E8',
    keyBevel: '#BCB3A1',
    keyText: '#221F1A',
    keyBorder: 'rgba(34, 31, 26, 0.14)',
    keyDishShadow: 'inset 0 1px 2px rgba(255,255,255,0.85), inset 0 -2px 3px rgba(96,86,70,0.09)',
    modifierFace: '#CFC8B8',
    modifierBevel: '#9A9180',
    modifierText: '#2A2620',
    accentFace: '#C2312B',
    accentBevel: '#811D18',
    accentText: '#FAF7F0',
    popupBg: '#F9F6EE',
    popupText: '#1F1C17',
    popupBorder: '#B3AA98',
    keyFontFamily: '"Fraunces", Georgia, serif',
  },
  macintosh: {
    id: 'macintosh',
    name: 'Retro Macintosh',
    era: 'Cupertino, 1984',
    summary: 'Putty-beige keycaps, sculpted inner keydish, italic neo-grotesque legends.',
    deckBg: '#C8C5BA',
    deckBorder: '#ABA79B',
    toolbarBg: '#BDBAAF',
    toolbarText: '#1F1E1C',
    toolbarMuted: '#58554E',
    toolbarBorder: 'rgba(31, 30, 28, 0.14)',
    keyFace: '#EAE6DA',
    keyBevel: '#9F9A8B',
    keyText: '#1E1E1D',
    keyBorder: 'rgba(30, 30, 29, 0.18)',
    keyDishShadow: 'inset 0 2px 3px rgba(255,255,255,0.75), inset 0 -3px 5px rgba(72,68,58,0.16)',
    modifierFace: '#D5D0C3',
    modifierBevel: '#8F8A7B',
    modifierText: '#262522',
    accentFace: '#3E4756',
    accentBevel: '#232934',
    accentText: '#F5F3EE',
    popupBg: '#F1EDE2',
    popupText: '#1C1B19',
    popupBorder: '#979284',
    legendItalic: true,
    keyFontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk Translucent',
    era: 'Neo-Tokyo Deck',
    summary: 'Smoked polycarbonate shells with cyan & magenta edge illumination.',
    deckBg: '#11141E',
    deckBorder: '#1E2A42',
    toolbarBg: '#0D1018',
    toolbarText: '#E2F6FF',
    toolbarMuted: '#7894B2',
    toolbarBorder: 'rgba(34, 211, 238, 0.22)',
    keyFace: 'rgba(26, 33, 50, 0.88)',
    keyBevel: '#0A0F1A',
    keyText: '#A5F3FC',
    keyBorder: 'rgba(34, 211, 238, 0.42)',
    keyDishShadow: 'inset 0 1px 1px rgba(103, 232, 249, 0.22), inset 0 -2px 6px rgba(15, 23, 42, 0.6)',
    modifierFace: 'rgba(33, 22, 46, 0.9)',
    modifierBevel: '#120A1E',
    modifierText: '#F0ABFC',
    accentFace: '#0E7490',
    accentBevel: '#083344',
    accentText: '#ECFEFF',
    popupBg: '#131B2E',
    popupText: '#67E8F9',
    popupBorder: '#22D3EE',
    neonGlow: '0 0 12px rgba(34, 211, 238, 0.16)',
    keyFontFamily: '"JetBrains Mono", monospace',
  },
  stealth: {
    id: 'stealth',
    name: 'Matte Stealth',
    era: 'Obsidian Series',
    summary: 'Low-sheen obsidian PBT caps, crisp white legends, signal orange Enter.',
    deckBg: '#151517',
    deckBorder: '#28282C',
    toolbarBg: '#101012',
    toolbarText: '#F4F4F5',
    toolbarMuted: '#8D8D96',
    toolbarBorder: 'rgba(255, 255, 255, 0.08)',
    keyFace: '#26262A',
    keyBevel: '#0C0C0E',
    keyText: '#FAFAFA',
    keyBorder: 'rgba(255, 255, 255, 0.08)',
    keyDishShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), inset 0 -2px 4px rgba(0,0,0,0.45)',
    modifierFace: '#1C1C20',
    modifierBevel: '#09090B',
    modifierText: '#D4D4D8',
    accentFace: '#E65C1C',
    accentBevel: '#9A370B',
    accentText: '#FFFFFF',
    popupBg: '#2F2F35',
    popupText: '#FFFFFF',
    popupBorder: '#52525B',
    keyFontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
};

export const THEME_ORDER: KeyboardThemeId[] = ['olivetti', 'macintosh', 'cyberpunk', 'stealth'];

export const ACCENT_ALTERNATES: Record<string, string[]> = {
  a: ['á', 'à', 'â', 'ä', 'ã', 'å', 'æ'],
  c: ['ç', 'ć', 'č'],
  e: ['é', 'è', 'ê', 'ë', 'ē'],
  i: ['í', 'ì', 'î', 'ï', 'ī'],
  n: ['ñ', 'ń'],
  o: ['ó', 'ò', 'ô', 'ö', 'õ', 'ø'],
  s: ['ß', 'ś', 'š'],
  u: ['ú', 'ù', 'û', 'ü', 'ū'],
  y: ['ý', 'ÿ'],
  z: ['ž', 'ź', 'ż'],
  '.': ['…', '·', '•'],
  '-': ['—', '–', '_'],
  '"': ['“', '”', '«', '»'],
  "'": ['‘', '’', '`'],
  '$': ['€', '£', '¥', '₹'],
  '!': ['¡'],
  '?': ['¿'],
};

export const QWERTY_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export const SYMBOL_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

export const EXTENDED_ROWS: string[][] = [
  ['~', '`', '|', '•', '√', 'π', '÷', '×', '¶', '∆'],
  ['£', '¢', '€', '¥', '^', '°', '=', '{', '}', '\\'],
  ['%', '©', '®', '™', '✓', '[', ']'],
];

export const ENTER_ACTION_OPTIONS: Array<{ id: EnterActionType; label: string }> = [
  { id: 'newline', label: 'Newline' },
  { id: 'send', label: 'Send' },
  { id: 'search', label: 'Search' },
  { id: 'done', label: 'Done' },
  { id: 'next', label: 'Next' },
];
