export type SkinCategory =
  | 'Vintage & Mech'
  | 'iOS Inspired'
  | 'Android & Material'
  | 'Samsung Keys Cafe'
  | 'Studio & Cyber'
  | 'Custom';

export type KeysCafeEffect = 'none' | 'ripple' | 'splatter' | 'spark' | 'pulse';

export type KeyMotionEffect = 'classic' | 'bouncy' | 'jiggle' | 'pop';

export type KeyboardLayoutVariant = 'qwerty' | 'azerty' | 'qwertz' | 'dvorak' | 'colemak';

export type KeyboardDisplayMode = 'standard' | 'one_hand_left' | 'one_hand_right' | 'split' | 'floating';

export type SpaceLongPressAction =
  | 'voice'
  | 'writing_assist'
  | 'language'
  | 'cursor'
  | 'settings'
  | 'emoji';

export type SettingsLongPressKey = 'comma' | 'period' | 'symbols' | 'space' | 'none';

export type KeyboardMode = 'letters' | 'symbols' | 'extended' | 'numpad';

export type ShiftMode = 'normal' | 'single' | 'caps';

export type EnterActionType = 'newline' | 'send' | 'search' | 'done' | 'next';

export interface KeyboardThemeSpec {
  id: string;
  name: string;
  era: string;
  category: SkinCategory;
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
  keyFontFamily: string;
  legendItalic?: boolean;
  neonGlow?: string;
  glassBlur?: boolean;
  radiusPx?: number;
  effect?: KeysCafeEffect;
  motion?: KeyMotionEffect;
  trailColor?: string;
  isCustom?: boolean;
}

interface CompactSkinSeed {
  id: string;
  name: string;
  era: string;
  category: Exclude<SkinCategory, 'Custom'>;
  summary: string;
  deckBg: string;
  keyFace: string;
  keyBevel: string;
  keyText: string;
  modifierFace: string;
  accentFace: string;
  accentText?: string;
  font?: 'serif' | 'sans' | 'mono';
  italic?: boolean;
  glass?: boolean;
  glow?: string;
  effect?: KeysCafeEffect;
  motion?: KeyMotionEffect;
  trailColor?: string;
  radiusPx?: number;
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 < 135;
}

function darkenHex(hex: string, ratio = 0.22): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#1a1a1a';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - ratio)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - ratio)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - ratio)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function lightenHex(hex: string, ratio = 0.12): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) + (255 - parseInt(clean.slice(0, 2), 16)) * ratio));
  const g = Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) + (255 - parseInt(clean.slice(2, 4), 16)) * ratio));
  const b = Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) + (255 - parseInt(clean.slice(4, 6), 16)) * ratio));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(255,255,255,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function buildSkinFromSeed(seed: CompactSkinSeed): KeyboardThemeSpec {
  const darkDeck = isDarkHex(seed.deckBg);
  const keyFontFamily =
    seed.font === 'serif'
      ? '"Fraunces", Georgia, serif'
      : seed.font === 'mono'
        ? '"JetBrains Mono", monospace'
        : '"Plus Jakarta Sans", system-ui, sans-serif';

  const toolbarBg = darkDeck ? darkenHex(seed.deckBg, 0.16) : darkenHex(seed.deckBg, 0.06);
  const deckBorder = darkDeck ? lightenHex(seed.deckBg, 0.14) : darkenHex(seed.deckBg, 0.14);
  const accentText = seed.accentText ?? (isDarkHex(seed.accentFace) ? '#FAF9F6' : '#171717');
  const keyFace = seed.glass ? hexToRgba(seed.keyFace, 0.72) : seed.keyFace;
  const modifierFace = seed.glass ? hexToRgba(seed.modifierFace, 0.7) : seed.modifierFace;

  return {
    id: seed.id,
    name: seed.name,
    era: seed.era,
    category: seed.category,
    summary: seed.summary,
    deckBg: seed.deckBg,
    deckBorder,
    toolbarBg,
    toolbarText: darkDeck ? '#F2F4F8' : '#1E1C18',
    toolbarMuted: darkDeck ? '#9AA3B2' : '#5E5950',
    toolbarBorder: darkDeck ? 'rgba(255,255,255,0.1)' : 'rgba(23,23,23,0.1)',
    keyFace,
    keyBevel: seed.keyBevel,
    keyText: seed.keyText,
    keyBorder: seed.glow
      ? hexToRgba(seed.glow, 0.45)
      : darkDeck
        ? 'rgba(255,255,255,0.1)'
        : 'rgba(23,23,23,0.14)',
    keyDishShadow: darkDeck
      ? 'inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.4)'
      : 'inset 0 1px 2px rgba(255,255,255,0.85), inset 0 -2px 3px rgba(64,58,48,0.1)',
    modifierFace,
    modifierBevel: darkenHex(seed.modifierFace, 0.28),
    modifierText: isDarkHex(seed.modifierFace) ? '#E8EAED' : '#24221E',
    accentFace: seed.accentFace,
    accentBevel: darkenHex(seed.accentFace, 0.3),
    accentText,
    popupBg: seed.keyFace,
    popupText: seed.keyText,
    popupBorder: seed.glow ? seed.glow : deckBorder,
    keyFontFamily,
    legendItalic: seed.italic,
    neonGlow: seed.glow ? `0 0 12px ${hexToRgba(seed.glow, 0.24)}` : undefined,
    glassBlur: seed.glass,
    radiusPx: seed.radiusPx ?? 10,
    effect: seed.effect ?? 'none',
    motion: seed.motion ?? 'classic',
    trailColor: seed.trailColor ?? seed.accentFace,
  };
}

// 54 curated inbuilt skins inspired by Vintage Mechanical, iOS, Android Material You, Samsung Good Lock Keys Cafe, and Studio/Cyber themes.
const SKIN_SEEDS: CompactSkinSeed[] = [
  // Vintage & Mechanical (8)
  { id: 'olivetti', name: '1950s Olivetti Cream', era: 'Ivrea, 1954', category: 'Vintage & Mech', summary: 'Warm ivory caps, charcoal legends, crimson return accent.', deckBg: '#DFD9CC', keyFace: '#F6F2E8', keyBevel: '#BCB3A1', keyText: '#221F1A', modifierFace: '#CFC8B8', accentFace: '#C2312B', font: 'serif', effect: 'none', motion: 'classic' },
  { id: 'macintosh', name: 'Retro Macintosh 1984', era: 'Cupertino, 1984', category: 'Vintage & Mech', summary: 'Putty-beige caps with sculpted dish and italic legends.', deckBg: '#C8C5BA', keyFace: '#EAE6DA', keyBevel: '#9F9A8B', keyText: '#1E1E1D', modifierFace: '#D5D0C3', accentFace: '#3E4756', italic: true, effect: 'none', motion: 'classic' },
  { id: 'ibm_model_m', name: 'IBM Model M', era: 'Lexington, 1985', category: 'Vintage & Mech', summary: 'Buckling-spring pearl and pebble PBT industrial caps.', deckBg: '#CFCAC0', keyFace: '#E9E6DC', keyBevel: '#9E998E', keyText: '#1F1F1F', modifierFace: '#BEB9AF', accentFace: '#0062A3', font: 'mono', radiusPx: 7 },
  { id: 'leica_brass', name: 'Leica M3 Brass', era: 'Wetzlar, 1954', category: 'Vintage & Mech', summary: 'Vulcanite black frame with warm brass accents.', deckBg: '#1D1B18', keyFace: '#2E2B26', keyBevel: '#12100E', keyText: '#F0E6D2', modifierFace: '#25221E', accentFace: '#C79B42', accentText: '#191611', font: 'serif' },
  { id: 'polaroid_sx70', name: 'Polaroid SX-70', era: 'Cambridge, 1972', category: 'Vintage & Mech', summary: 'Instant-film cream shell with iconic rainbow stripe red.', deckBg: '#D8D1C5', keyFace: '#F8F5EE', keyBevel: '#B3AA9C', keyText: '#23201E', modifierFace: '#C6BEB0', accentFace: '#E03C31', radiusPx: 8 },
  { id: 'braun_et66', name: 'Braun ET66', era: 'Kronberg, 1987', category: 'Vintage & Mech', summary: 'Dieter Rams convex matte slate keys with signal yellow.', deckBg: '#27292C', keyFace: '#393C40', keyBevel: '#17191B', keyText: '#F4F4F2', modifierFace: '#2E3135', accentFace: '#E2B41A', accentText: '#1A1A1A', radiusPx: 14 },
  { id: 'commodore_64', name: 'Commodore 64', era: 'West Chester, 1982', category: 'Vintage & Mech', summary: 'Classic breadbox taupe with chocolate brown legends.', deckBg: '#9B9284', keyFace: '#4B3E33', keyBevel: '#2C231C', keyText: '#F0E7D8', modifierFace: '#3D3127', accentFace: '#6C5EB5', font: 'mono', radiusPx: 6 },
  { id: 'gameboy_dmg', name: 'Game Boy DMG-01', era: 'Kyoto, 1989', category: 'Vintage & Mech', summary: 'Retro grey housing with berry-magenta A/B accents.', deckBg: '#C4C4BC', keyFace: '#E2E1D9', keyBevel: '#96958D', keyText: '#2C2B3B', modifierFace: '#B6B6AD', accentFace: '#9D2256', font: 'mono', radiusPx: 9 },

  // iOS Inspired (10)
  { id: 'ios_light', name: 'iOS Classic Light', era: 'iOS Style', category: 'iOS Inspired', summary: 'Crisp cool silver tray with pure white rounded keys.', deckBg: '#D1D5DB', keyFace: '#FFFFFF', keyBevel: '#9CA3AF', keyText: '#111827', modifierFace: '#ADB5C2', accentFace: '#007AFF', radiusPx: 7 },
  { id: 'ios_dark', name: 'iOS Classic Dark', era: 'iOS Style', category: 'iOS Inspired', summary: 'Graphite frosted deck with crisp soft-white keys.', deckBg: '#1C1C1E', keyFace: '#4A4A4D', keyBevel: '#121213', keyText: '#FFFFFF', modifierFace: '#2C2C2E', accentFace: '#0A84FF', radiusPx: 7 },
  { id: 'ios_liquid_light', name: 'iOS Liquid Glass Light', era: 'Liquid Glass', category: 'iOS Inspired', summary: 'Translucent crystalline frosted keys with sky sheen.', deckBg: '#DDE8F5', keyFace: '#FFFFFF', keyBevel: '#A5B8D0', keyText: '#0F172A', modifierFace: '#CBD8EA', accentFace: '#007AFF', glass: true, radiusPx: 12, effect: 'ripple', motion: 'bouncy' },
  { id: 'ios_liquid_dark', name: 'iOS Liquid Glass Dark', era: 'Liquid Glass', category: 'iOS Inspired', summary: 'Smoked obsidian glass keys with luminous hairline edges.', deckBg: '#0E131F', keyFace: '#28344B', keyBevel: '#090D16', keyText: '#F1F5F9', modifierFace: '#1A2334', accentFace: '#38BDF8', accentText: '#0B1220', glass: true, glow: '#7DD3FC', radiusPx: 12, effect: 'ripple', motion: 'bouncy' },
  { id: 'imessage_frost', name: 'iMessage Blue Frost', era: 'iOS Style', category: 'iOS Inspired', summary: 'Clean porcelain keys inspired by classic message bubbles.', deckBg: '#DCEBFF', keyFace: '#FFFFFF', keyBevel: '#A4C3E8', keyText: '#0B2447', modifierFace: '#C2D9F5', accentFace: '#1A73E8', radiusPx: 11 },
  { id: 'titanium_desert', name: 'Desert Titanium', era: 'Pro Finish', category: 'iOS Inspired', summary: 'Warm anodized bronze-sand finish with espresso ink.', deckBg: '#C8B5A0', keyFace: '#EFE7DC', keyBevel: '#9A8670', keyText: '#2A221A', modifierFace: '#B8A28B', accentFace: '#7F5A3B', radiusPx: 9 },
  { id: 'titanium_natural', name: 'Natural Titanium', era: 'Pro Finish', category: 'iOS Inspired', summary: 'Brushed raw metal neutral tones with graphite keys.', deckBg: '#B8B6B1', keyFace: '#E8E6E1', keyBevel: '#8B8984', keyText: '#1F1F1D', modifierFace: '#A6A49F', accentFace: '#4B5563', radiusPx: 9 },
  { id: 'rose_gold_air', name: 'Rose Gold Air', era: 'iOS Style', category: 'iOS Inspired', summary: 'Blush anodized aluminum paired with ivory caps.', deckBg: '#E6CEC7', keyFace: '#FCF6F4', keyBevel: '#BE9F96', keyText: '#3A2320', modifierFace: '#D6B8B0', accentFace: '#B76E79', radiusPx: 10 },
  { id: 'midnight_velvet', name: 'Midnight Velvet', era: 'iOS Style', category: 'iOS Inspired', summary: 'Deep navy-black chassis with subtle indigo reflection.', deckBg: '#121622', keyFace: '#252B3B', keyBevel: '#0A0D14', keyText: '#E8ECF4', modifierFace: '#1B202E', accentFace: '#5E5CE6', radiusPx: 9 },
  { id: 'dynamic_obsidian', name: 'Dynamic Island', era: 'iOS Style', category: 'iOS Inspired', summary: 'Pure pill-rounded OLED keys with electric blue action.', deckBg: '#08080A', keyFace: '#1E1E22', keyBevel: '#020203', keyText: '#FFFFFF', modifierFace: '#141417', accentFace: '#0A84FF', radiusPx: 14 },

  // Android & Material You (10)
  { id: 'pixel_porcelain', name: 'Pixel Porcelain', era: 'Material You', category: 'Android & Material', summary: 'Airy warm-white pill caps with slate modifier bars.', deckBg: '#E6E2DA', keyFace: '#FAF9F6', keyBevel: '#BEB9AE', keyText: '#1F1F1F', modifierFace: '#D6D1C7', accentFace: '#3B5F41', radiusPx: 14 },
  { id: 'pixel_hazel', name: 'Pixel Hazel', era: 'Material You', category: 'Android & Material', summary: 'Soft olive-slate Material You tonal surfaces.', deckBg: '#232824', keyFace: '#343C36', keyBevel: '#151916', keyText: '#E6EFE7', modifierFace: '#2B322C', accentFace: '#89B890', accentText: '#142416', radiusPx: 14 },
  { id: 'material_sage', name: 'Material Sage', era: 'Dynamic Color', category: 'Android & Material', summary: 'Botanical eucalyptus palette from Android wallpaper themes.', deckBg: '#D4E1D6', keyFace: '#F2F7F3', keyBevel: '#A2B9A6', keyText: '#1B2E20', modifierFace: '#BED2C1', accentFace: '#2F6F4E', radiusPx: 14 },
  { id: 'material_terracotta', name: 'Material Clay', era: 'Dynamic Color', category: 'Android & Material', summary: 'Earthy sunlit clay keys inspired by Pixel Coral.', deckBg: '#E5CFC6', keyFace: '#FBF4F0', keyBevel: '#B89B8E', keyText: '#3A1F16', modifierFace: '#D5B8AC', accentFace: '#B84A2C', radiusPx: 14 },
  { id: 'material_cobalt', name: 'Material Cobalt', era: 'Dynamic Color', category: 'Android & Material', summary: 'Crisp Gboard-inspired tonal sky blue keys.', deckBg: '#D4E3FA', keyFace: '#F7FAFF', keyBevel: '#9AB6DE', keyText: '#0F2544', modifierFace: '#B8D0F2', accentFace: '#1B6EF3', radiusPx: 14 },
  { id: 'material_lavender', name: 'Material Iris', era: 'Dynamic Color', category: 'Android & Material', summary: 'Gentle periwinkle Material 3 surfaces with deep plum key.', deckBg: '#DFD9EC', keyFace: '#F8F6FC', keyBevel: '#AFA5C7', keyText: '#231938', modifierFace: '#CBC1DF', accentFace: '#6750A4', radiusPx: 14 },
  { id: 'amoled_pitch', name: 'AMOLED Pitch Black', era: 'Battery Saver', category: 'Android & Material', summary: 'True #000000 canvas with crisp hairline outlined keys.', deckBg: '#000000', keyFace: '#141414', keyBevel: '#000000', keyText: '#F5F5F5', modifierFace: '#0B0B0B', accentFace: '#22C55E', accentText: '#052E16', radiusPx: 10 },
  { id: 'android_slate', name: 'Android Slate', era: 'Gboard Dark', category: 'Android & Material', summary: 'Balanced cool charcoal with soft cyan Enter key.', deckBg: '#1E242B', keyFace: '#313943', keyBevel: '#12161B', keyText: '#EDF2F7', modifierFace: '#262D35', accentFace: '#4FC3F7', accentText: '#082F49', radiusPx: 10 },
  { id: 'oneplus_red', name: 'OnePlus Alert Red', era: 'OxygenOS', category: 'Android & Material', summary: 'Matte tungsten grey paired with unmistakable alert red.', deckBg: '#161618', keyFace: '#2B2B30', keyBevel: '#0B0B0D', keyText: '#F4F4F5', modifierFace: '#202024', accentFace: '#EB0028', radiusPx: 8 },
  { id: 'nothing_dot', name: 'Nothing Dot Matrix', era: 'London, 2024', category: 'Android & Material', summary: 'Stark monochrome minimal keys with red accent dot feel.', deckBg: '#EFEFED', keyFace: '#FFFFFF', keyBevel: '#BDBDB9', keyText: '#111111', modifierFace: '#DCDCDA', accentFace: '#D71920', font: 'mono', radiusPx: 16 },

  // Samsung Good Lock · Keys Cafe (12)
  { id: 'kc_neon_wave', name: 'Keys Cafe Neon Wave', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Electric cyan-pink splash with fireworks tap effect.', deckBg: '#101022', keyFace: '#1C1D3A', keyBevel: '#090914', keyText: '#7CEEFF', modifierFace: '#2A1842', accentFace: '#FF3E9D', glow: '#38F2FF', effect: 'spark', motion: 'bouncy', trailColor: '#38F2FF', radiusPx: 12 },
  { id: 'kc_mint_sorbet', name: 'Keys Cafe Mint Sorbet', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Cool pastel mint keys with rippling water effect.', deckBg: '#C8EFE6', keyFace: '#F2FCFA', keyBevel: '#86C9BA', keyText: '#11423A', modifierFace: '#ACE2D5', accentFace: '#0FA38A', effect: 'ripple', motion: 'pop', trailColor: '#0FA38A', radiusPx: 14 },
  { id: 'kc_bubblegum', name: 'Keys Cafe Bubblegum', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Playful pink pastel caps with jiggle tap motion.', deckBg: '#FFD3E3', keyFace: '#FFF2F7', keyBevel: '#DF95B0', keyText: '#57132D', modifierFace: '#F9B7CF', accentFace: '#E11D74', effect: 'splatter', motion: 'jiggle', trailColor: '#E11D74', radiusPx: 15 },
  { id: 'kc_sunset_glow', name: 'Keys Cafe Sunset Glow', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Warm apricot & coral twilight palette with pulse rings.', deckBg: '#2E1826', keyFace: '#482438', keyBevel: '#1A0D15', keyText: '#FFE4C4', modifierFace: '#391D2D', accentFace: '#FF6B4A', glow: '#FF8C69', effect: 'pulse', motion: 'bouncy', trailColor: '#FF8C69', radiusPx: 12 },
  { id: 'kc_lavender_fizz', name: 'Keys Cafe Lavender Fizz', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Dreamy lilac candy keycaps with soft splatter burst.', deckBg: '#E4D4FF', keyFace: '#F9F5FF', keyBevel: '#B398E6', keyText: '#2E1065', modifierFace: '#D0B8FB', accentFace: '#7C3AED', effect: 'splatter', motion: 'pop', trailColor: '#8B5CF6', radiusPx: 15 },
  { id: 'kc_matcha_cream', name: 'Keys Cafe Matcha Cream', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Soft Japanese matcha latte tones with calm ripple.', deckBg: '#D4DDC5', keyFace: '#F6F8F1', keyBevel: '#A2B08C', keyText: '#2C381F', modifierFace: '#C2CEA9', accentFace: '#65833F', effect: 'ripple', motion: 'classic', trailColor: '#65833F', radiusPx: 13 },
  { id: 'kc_cotton_candy', name: 'Keys Cafe Cotton Candy', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Sky blue & rose pastel harmony with sparkle burst.', deckBg: '#D5E8FF', keyFace: '#FFF5FA', keyBevel: '#9BBBE0', keyText: '#2B2B52', modifierFace: '#F6D0E4', accentFace: '#EC4899', effect: 'spark', motion: 'jiggle', trailColor: '#38BDF8', radiusPx: 15 },
  { id: 'kc_hologram_ice', name: 'Keys Cafe Hologram Ice', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Frosted iridescent polycarbonate with cyan edge light.', deckBg: '#DCEEF7', keyFace: '#FFFFFF', keyBevel: '#97C0D6', keyText: '#0C3B54', modifierFace: '#CBE2F0', accentFace: '#0284C7', glass: true, glow: '#38BDF8', effect: 'ripple', motion: 'pop', trailColor: '#0EA5E9', radiusPx: 13 },
  { id: 'kc_amber_gold', name: 'Keys Cafe Amber Gold', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Obsidian glass deck with sparkling honey-gold sparks.', deckBg: '#19140E', keyFace: '#2D2418', keyBevel: '#0E0B07', keyText: '#FDE68A', modifierFace: '#231C12', accentFace: '#F59E0B', accentText: '#1F1302', glow: '#FBBF24', effect: 'spark', motion: 'bouncy', trailColor: '#FBBF24', radiusPx: 11 },
  { id: 'kc_cherry_blossom', name: 'Keys Cafe Sakura', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Delicate Tokyo sakura petal pink with warm bark ink.', deckBg: '#F6DDE3', keyFace: '#FFF9FA', keyBevel: '#C99EA8', keyText: '#4A242D', modifierFace: '#EAC2CC', accentFace: '#D14D72', effect: 'pulse', motion: 'pop', trailColor: '#F472B6', radiusPx: 14 },
  { id: 'kc_aurora', name: 'Keys Cafe Aurora', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: 'Deep arctic night lit by emerald-teal northern ripples.', deckBg: '#0C1C22', keyFace: '#163038', keyBevel: '#071014', keyText: '#A7F3D0', modifierFace: '#12262D', accentFace: '#10B981', accentText: '#052E1E', glow: '#34D399', effect: 'ripple', motion: 'bouncy', trailColor: '#34D399', radiusPx: 12 },
  { id: 'kc_synthwave', name: 'Keys Cafe Synthwave', era: 'Good Lock', category: 'Samsung Keys Cafe', summary: '80s arcade purple keys with neon magenta fireworks.', deckBg: '#190E2E', keyFace: '#2B1650', keyBevel: '#0F081C', keyText: '#FFD6F7', modifierFace: '#22113F', accentFace: '#FF2A85', glow: '#C084FC', effect: 'spark', motion: 'jiggle', trailColor: '#FF2A85', font: 'mono', radiusPx: 10 },

  // Studio, Cyber & Cozy (14)
  { id: 'cyberpunk', name: 'Cyberpunk Translucent', era: 'Neo-Tokyo', category: 'Studio & Cyber', summary: 'Smoked polycarbonate keys with cyan & magenta edge glow.', deckBg: '#11141E', keyFace: '#1A2132', keyBevel: '#0A0F1A', keyText: '#A5F3FC', modifierFace: '#21162E', accentFace: '#0E7490', font: 'mono', glass: true, glow: '#22D3EE', effect: 'pulse', motion: 'classic' },
  { id: 'stealth', name: 'Matte Stealth', era: 'Obsidian Series', category: 'Studio & Cyber', summary: 'Low-sheen obsidian PBT caps with signal orange Enter.', deckBg: '#151517', keyFace: '#26262A', keyBevel: '#0C0C0E', keyText: '#FAFAFA', modifierFace: '#1C1C20', accentFace: '#E65C1C' },
  { id: 'dracula', name: 'Dracula Pro', era: 'Dev Classic', category: 'Studio & Cyber', summary: 'Iconic twilight purple palette with vivid orchid accents.', deckBg: '#21222C', keyFace: '#2D3040', keyBevel: '#15161D', keyText: '#F8F8F2', modifierFace: '#262835', accentFace: '#BD93F9', accentText: '#1E1F29', font: 'mono' },
  { id: 'nord_arctic', name: 'Nord Arctic', era: 'Scandi Minimal', category: 'Studio & Cyber', summary: 'Calm glacial blue-grey keys with frost cyan accent.', deckBg: '#2E3440', keyFace: '#3B4252', keyBevel: '#1F242C', keyText: '#ECEFF4', modifierFace: '#343A46', accentFace: '#88C0D0', accentText: '#1F242C' },
  { id: 'tokyo_night', name: 'Tokyo Night', era: 'Night Coding', category: 'Studio & Cyber', summary: 'Indigo twilight canvas with soft electric blue legends.', deckBg: '#16161E', keyFace: '#24283B', keyBevel: '#0E0E14', keyText: '#C0CAF5', modifierFace: '#1D202F', accentFace: '#7AA2F7', accentText: '#13141C', font: 'mono' },
  { id: 'catppuccin_mocha', name: 'Catppuccin Mocha', era: 'Soothing Dark', category: 'Studio & Cyber', summary: 'Warm dark cocoa with pastel mauve Return key.', deckBg: '#1E1E2E', keyFace: '#313244', keyBevel: '#11111B', keyText: '#CDD6F4', modifierFace: '#252637', accentFace: '#CBA6F7', accentText: '#1E1E2E', radiusPx: 12 },
  { id: 'catppuccin_latte', name: 'Catppuccin Latte', era: 'Soothing Light', category: 'Studio & Cyber', summary: 'Creamy sunlit café neutral with vibrant lavender key.', deckBg: '#DCE0E8', keyFace: '#EFF1F5', keyBevel: '#ACB0BE', keyText: '#4C4F69', modifierFace: '#CCD0DA', accentFace: '#8839EF', radiusPx: 12 },
  { id: 'solarized_sand', name: 'Solarized Sand', era: 'Precision Light', category: 'Studio & Cyber', summary: 'Low-glare warm parchment with teal Return accent.', deckBg: '#EEE8D5', keyFace: '#FDF6E3', keyBevel: '#C4BBA0', keyText: '#586E75', modifierFace: '#E2DBC6', accentFace: '#2AA198', font: 'mono' },
  { id: 'gruvbox_retro', name: 'Gruvbox Retro', era: 'Analog Warm', category: 'Studio & Cyber', summary: 'Warm sepia dark charcoal with burnt-amber accent.', deckBg: '#282828', keyFace: '#3C3836', keyBevel: '#1A1918', keyText: '#EBDBB2', modifierFace: '#32302F', accentFace: '#D65D0E', font: 'mono' },
  { id: 'monokai_carbon', name: 'Monokai Carbon', era: 'Editor Icon', category: 'Studio & Cyber', summary: 'Rich matte charcoal with crisp lime-green Enter.', deckBg: '#1D1E1A', keyFace: '#2E2F2A', keyBevel: '#11120F', keyText: '#F8F8F2', modifierFace: '#242521', accentFace: '#A6E22E', accentText: '#1A1B17', font: 'mono' },
  { id: 'emerald_forest', name: 'Emerald Forest', era: 'Botanical Dark', category: 'Studio & Cyber', summary: 'Deep pine keycaps with luminous moss-gold accent.', deckBg: '#12211C', keyFace: '#1E342D', keyBevel: '#0A1310', keyText: '#E6F4EE', modifierFace: '#172923', accentFace: '#34D399', accentText: '#06261B', font: 'serif' },
  { id: 'espresso_roast', name: 'Espresso Roast', era: 'Café Study', category: 'Studio & Cyber', summary: 'Roasted walnut tones with oat-milk legends.', deckBg: '#261C17', keyFace: '#3B2C24', keyBevel: '#160F0C', keyText: '#F4EAE0', modifierFace: '#2F221C', accentFace: '#C4814D', accentText: '#1F150E', font: 'serif' },
  { id: 'paper_ink', name: 'Paper & Ink Minimal', era: 'Editorial', category: 'Studio & Cyber', summary: 'Pure letterpress off-white with sharp black legends.', deckBg: '#EAEAE6', keyFace: '#FCFCFA', keyBevel: '#B8B8B2', keyText: '#141413', modifierFace: '#DCDCD6', accentFace: '#141413', font: 'serif', radiusPx: 6 },
  { id: 'kyoto_matcha', name: 'Kyoto Tea House', era: 'Artisan Desk', category: 'Studio & Cyber', summary: 'Muted stone ceramic deck with warm bamboo green key.', deckBg: '#CFD4C9', keyFace: '#F1F3ED', keyBevel: '#9EA695', keyText: '#23281F', modifierFace: '#BFC6B6', accentFace: '#4F6D48', font: 'serif', radiusPx: 10 },
];

export const BUILTIN_SKINS: KeyboardThemeSpec[] = SKIN_SEEDS.map(buildSkinFromSeed);

export const SKIN_CATEGORIES: SkinCategory[] = [
  'Vintage & Mech',
  'iOS Inspired',
  'Android & Material',
  'Samsung Keys Cafe',
  'Studio & Cyber',
  'Custom',
];

export const KEYBOARD_THEMES: Record<string, KeyboardThemeSpec> = Object.fromEntries(
  BUILTIN_SKINS.map((skin) => [skin.id, skin]),
);

export type AutoThemeMood = 'pastel' | 'neon' | 'vintage' | 'minimal' | 'dark_studio' | 'surprise';

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = Math.max(0, Math.min(100, s)) / 100;
  const lit = Math.max(0, Math.min(100, l)) / 100;
  const k = (n: number) => (n + hue / 30) % 12;
  const a = sat * Math.min(lit, 1 - lit);
  const f = (n: number) => lit - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

const ADJECTIVES = ['Velvet', 'Solar', 'Glacier', 'Amber', 'Moss', 'Prism', 'Cloud', 'Cinder', 'Opal', 'Saffron', 'Indigo', 'Drift'];
const NOUNS = ['Breeze', 'Deck', 'Keycap', 'Pulse', 'Studio', 'Wave', 'Mint', 'Quartz', 'Mist', 'Alloy', 'Loom', 'Spark'];

export function generateHarmoniousTheme(mood: AutoThemeMood = 'surprise'): KeyboardThemeSpec {
  const chosenMood: Exclude<AutoThemeMood, 'surprise'> =
    mood === 'surprise'
      ? (['pastel', 'neon', 'vintage', 'minimal', 'dark_studio'] as const)[
          Math.floor(Math.random() * 5)
        ]
      : mood;

  const baseHue = Math.floor(Math.random() * 360);
  const accentHue = (baseHue + (Math.random() > 0.5 ? 150 : 38)) % 360;
  const title = `${ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]} ${NOUNS[Math.floor(Math.random() * NOUNS.length)]}`;

  if (chosenMood === 'pastel') {
    return buildSkinFromSeed({
      id: `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      name: title,
      era: 'Auto Pastel',
      category: 'Samsung Keys Cafe',
      summary: 'Auto-generated soft pastel Keys Cafe palette.',
      deckBg: hslToHex(baseHue, 58, 86),
      keyFace: hslToHex(baseHue, 45, 98),
      keyBevel: hslToHex(baseHue, 36, 70),
      keyText: hslToHex(baseHue, 42, 18),
      modifierFace: hslToHex(baseHue, 48, 79),
      accentFace: hslToHex(accentHue, 74, 52),
      effect: (['ripple', 'splatter', 'pulse'] as KeysCafeEffect[])[Math.floor(Math.random() * 3)],
      motion: 'bouncy',
      trailColor: hslToHex(accentHue, 80, 56),
      radiusPx: 14,
    });
  }
  if (chosenMood === 'neon') {
    const glowHex = hslToHex(accentHue, 92, 62);
    return buildSkinFromSeed({
      id: `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      name: title,
      era: 'Auto Neon',
      category: 'Samsung Keys Cafe',
      summary: 'Auto-generated luminous cyberpunk deck.',
      deckBg: hslToHex(baseHue, 36, 9),
      keyFace: hslToHex(baseHue, 32, 17),
      keyBevel: hslToHex(baseHue, 38, 5),
      keyText: hslToHex(accentHue, 88, 84),
      modifierFace: hslToHex((baseHue + 35) % 360, 34, 14),
      accentFace: hslToHex(accentHue, 84, 48),
      font: 'mono',
      glass: true,
      glow: glowHex,
      effect: 'spark',
      motion: 'jiggle',
      trailColor: glowHex,
      radiusPx: 11,
    });
  }
  if (chosenMood === 'vintage') {
    const warmHue = 22 + Math.floor(Math.random() * 32);
    return buildSkinFromSeed({
      id: `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      name: title,
      era: 'Auto Vintage',
      category: 'Vintage & Mech',
      summary: 'Auto-generated warm retro typewriter finish.',
      deckBg: hslToHex(warmHue, 24, 80),
      keyFace: hslToHex(warmHue, 34, 94),
      keyBevel: hslToHex(warmHue, 20, 62),
      keyText: hslToHex(warmHue, 26, 15),
      modifierFace: hslToHex(warmHue, 20, 72),
      accentFace: hslToHex((warmHue + 185) % 360, 62, 42),
      font: 'serif',
      effect: 'none',
      motion: 'classic',
      radiusPx: 9,
    });
  }
  if (chosenMood === 'minimal') {
    const neutralHue = Math.floor(Math.random() * 360);
    return buildSkinFromSeed({
      id: `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      name: title,
      era: 'Auto Minimal',
      category: 'iOS Inspired',
      summary: 'Auto-generated balanced low-saturation minimalist skin.',
      deckBg: hslToHex(neutralHue, 10, 88),
      keyFace: hslToHex(neutralHue, 8, 99),
      keyBevel: hslToHex(neutralHue, 8, 70),
      keyText: hslToHex(neutralHue, 14, 12),
      modifierFace: hslToHex(neutralHue, 10, 80),
      accentFace: hslToHex(accentHue, 68, 44),
      font: 'sans',
      effect: 'ripple',
      motion: 'classic',
      radiusPx: 10,
    });
  }
  return buildSkinFromSeed({
    id: `custom_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    name: title,
    era: 'Auto Dark',
    category: 'Studio & Cyber',
    summary: 'Auto-generated deep matte studio palette.',
    deckBg: hslToHex(baseHue, 22, 11),
    keyFace: hslToHex(baseHue, 18, 20),
    keyBevel: hslToHex(baseHue, 20, 6),
    keyText: hslToHex(baseHue, 16, 94),
    modifierFace: hslToHex(baseHue, 18, 15),
    accentFace: hslToHex(accentHue, 74, 52),
    font: 'sans',
    effect: 'pulse',
    motion: 'pop',
    trailColor: hslToHex(accentHue, 78, 58),
    radiusPx: 10,
  });
}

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
  '0': ['°', '∅'],
  '1': ['¹', '½', '⅓'],
  '2': ['²', '⅔'],
  '3': ['³', '¾'],
  '.': ['…', '·', '•', '?', '!'],
  ',': [';', ':', '"', "'"],
  '-': ['—', '–', '_'],
  '"': ['“', '”', '«', '»'],
  "'": ['‘', '’', '`'],
  '$': ['€', '£', '¥', '₹'],
  '!': ['¡'],
  '?': ['¿'],
};

export const NUMBER_ROW: string[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export const LETTER_LAYOUTS: Record<KeyboardLayoutVariant, string[][]> = {
  qwerty: [
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  ],
  azerty: [
    ['a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
    ['q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm'],
    ['w', 'x', 'c', 'v', 'b', 'n'],
  ],
  qwertz: [
    ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
    ['y', 'x', 'c', 'v', 'b', 'n', 'm'],
  ],
  dvorak: [
    ['p', 'y', 'f', 'g', 'c', 'r', 'l'],
    ['a', 'o', 'e', 'u', 'i', 'd', 'h', 't', 'n', 's'],
    ['q', 'j', 'k', 'x', 'b', 'm', 'w', 'v', 'z'],
  ],
  colemak: [
    ['q', 'w', 'f', 'p', 'g', 'j', 'l', 'u', 'y'],
    ['a', 'r', 's', 't', 'd', 'h', 'n', 'e', 'i', 'o'],
    ['z', 'x', 'c', 'v', 'b', 'k', 'm'],
  ],
};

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

export const NUMPAD_ROWS: string[][] = [
  ['1', '2', '3', '+'],
  ['4', '5', '6', '-'],
  ['7', '8', '9', '*'],
  ['.', '0', '/', '='],
];

export const LAYOUT_OPTIONS: Array<{ id: KeyboardLayoutVariant; label: string }> = [
  { id: 'qwerty', label: 'QWERTY' },
  { id: 'azerty', label: 'AZERTY' },
  { id: 'qwertz', label: 'QWERTZ' },
  { id: 'dvorak', label: 'Dvorak' },
  { id: 'colemak', label: 'Colemak' },
];

export const DISPLAY_MODE_OPTIONS: Array<{ id: KeyboardDisplayMode; label: string }> = [
  { id: 'standard', label: 'Standard' },
  { id: 'one_hand_left', label: 'One-Hand L' },
  { id: 'one_hand_right', label: 'One-Hand R' },
  { id: 'split', label: 'Split' },
  { id: 'floating', label: 'Floating' },
];

export const SPACE_LONG_PRESS_OPTIONS: Array<{ id: SpaceLongPressAction; label: string }> = [
  { id: 'voice', label: 'Voice Typing' },
  { id: 'writing_assist', label: 'Writing Assist' },
  { id: 'cursor', label: 'Cursor Trackpad' },
  { id: 'language', label: 'Switch Language' },
  { id: 'emoji', label: 'Emoji Panel' },
  { id: 'settings', label: 'Open Settings' },
];

export const SETTINGS_KEY_OPTIONS: Array<{ id: SettingsLongPressKey; label: string }> = [
  { id: 'comma', label: 'Hold Comma (,)' },
  { id: 'period', label: 'Hold Period (.)' },
  { id: 'symbols', label: 'Hold ?123' },
  { id: 'space', label: 'Hold Spacebar' },
  { id: 'none', label: 'Toolbar Only' },
];

export const ENTER_ACTION_OPTIONS: Array<{ id: EnterActionType; label: string }> = [
  { id: 'newline', label: 'Newline' },
  { id: 'send', label: 'Send' },
  { id: 'search', label: 'Search' },
  { id: 'done', label: 'Done' },
  { id: 'next', label: 'Next' },
];

export const QUICK_EMOJIS: string[] = [
  '😀', '😂', '🥹', '😍', '🤔', '🔥', '✨', '👍', '❤️', '🙏',
  '🎉', '⚡', '💡', '⌨️', '🚀', '💯', '😎', '🥳', '✅', '🎯',
  '🤝', '📌', '📝', '🎙️', '☕', '🌟', '💎', '🎨', '🔊', '📱',
];

export type EmojiCategoryId =
  | 'recent'
  | 'smileys'
  | 'gestures'
  | 'hearts'
  | 'animals'
  | 'food'
  | 'travel'
  | 'objects';

export interface EmojiEntry {
  char: string;
  name: string;
  category: Exclude<EmojiCategoryId, 'recent'>;
  keywords: string[];
}

export const EMOJI_CATEGORIES: Array<{ id: EmojiCategoryId; label: string; icon: string }> = [
  { id: 'recent', label: 'Recent', icon: '🕒' },
  { id: 'smileys', label: 'Smileys', icon: '😀' },
  { id: 'gestures', label: 'People', icon: '👍' },
  { id: 'hearts', label: 'Hearts', icon: '❤️' },
  { id: 'animals', label: 'Nature', icon: '🌿' },
  { id: 'food', label: 'Food', icon: '☕' },
  { id: 'travel', label: 'Travel', icon: '🚀' },
  { id: 'objects', label: 'Objects', icon: '⌨️' },
];

export const EMOJI_CATALOG: EmojiEntry[] = [
  // Smileys
  { char: '😀', name: 'grinning face', category: 'smileys', keywords: ['happy', 'smile', 'grin', 'glad'] },
  { char: '😄', name: 'smiling eyes', category: 'smileys', keywords: ['happy', 'joy', 'smile'] },
  { char: '😁', name: 'beaming face', category: 'smileys', keywords: ['grin', 'happy', 'teeth'] },
  { char: '😂', name: 'tears of joy', category: 'smileys', keywords: ['laugh', 'lol', 'funny', 'haha'] },
  { char: '🤣', name: 'rofl', category: 'smileys', keywords: ['laugh', 'rofl', 'funny', 'lmao'] },
  { char: '😊', name: 'blushing smile', category: 'smileys', keywords: ['happy', 'warm', 'shy', 'thanks'] },
  { char: '🥹', name: 'holding tears', category: 'smileys', keywords: ['touched', 'aww', 'cute', 'proud'] },
  { char: '😍', name: 'heart eyes', category: 'smileys', keywords: ['love', 'crush', 'adore', 'wow'] },
  { char: '🥰', name: 'smiling with hearts', category: 'smileys', keywords: ['love', 'sweet', 'affection'] },
  { char: '😘', name: 'blowing kiss', category: 'smileys', keywords: ['kiss', 'love', 'xo'] },
  { char: '😎', name: 'cool sunglasses', category: 'smileys', keywords: ['cool', 'awesome', 'chill', 'swag'] },
  { char: '🥳', name: 'party face', category: 'smileys', keywords: ['party', 'celebrate', 'birthday', 'congrats'] },
  { char: '🤩', name: 'star struck', category: 'smileys', keywords: ['amazing', 'wow', 'star', 'excited'] },
  { char: '🤔', name: 'thinking face', category: 'smileys', keywords: ['think', 'hmm', 'wonder', 'question'] },
  { char: '🤗', name: 'hugging face', category: 'smileys', keywords: ['hug', 'warm', 'welcome'] },
  { char: '😏', name: 'smirk', category: 'smileys', keywords: ['smirk', 'sly', 'flirt'] },
  { char: '😌', name: 'relieved', category: 'smileys', keywords: ['calm', 'peace', 'relief'] },
  { char: '😴', name: 'sleeping', category: 'smileys', keywords: ['sleep', 'tired', 'zzz', 'night'] },
  { char: '😅', name: 'sweat smile', category: 'smileys', keywords: ['awkward', 'phew', 'nervous'] },
  { char: '😢', name: 'crying face', category: 'smileys', keywords: ['sad', 'cry', 'tear', 'sorry'] },
  { char: '😭', name: 'loudly crying', category: 'smileys', keywords: ['cry', 'sob', 'sad', 'dramatic'] },
  { char: '😤', name: 'triumph', category: 'smileys', keywords: ['huff', 'determined', 'frustrated'] },
  { char: '😡', name: 'angry face', category: 'smileys', keywords: ['angry', 'mad', 'rage'] },
  { char: '🤯', name: 'mind blown', category: 'smileys', keywords: ['shock', 'wow', 'crazy', 'mindblown'] },
  { char: '🫡', name: 'saluting face', category: 'smileys', keywords: ['salute', 'yes', 'sir', 'respect'] },
  { char: '🫠', name: 'melting face', category: 'smileys', keywords: ['melt', 'hot', 'embarrassed'] },
  { char: '🙄', name: 'eye roll', category: 'smileys', keywords: ['whatever', 'sigh', 'annoyed'] },
  { char: '😇', name: 'angel', category: 'smileys', keywords: ['innocent', 'halo', 'good'] },
  { char: '😬', name: 'grimace', category: 'smileys', keywords: ['oops', 'yikes', 'awkward'] },
  { char: '🤝', name: 'handshake', category: 'smileys', keywords: ['deal', 'agree', 'team', 'meeting'] },

  // Gestures
  { char: '👍', name: 'thumbs up', category: 'gestures', keywords: ['ok', 'yes', 'good', 'great', 'like'] },
  { char: '👎', name: 'thumbs down', category: 'gestures', keywords: ['no', 'bad', 'dislike'] },
  { char: '👏', name: 'clapping hands', category: 'gestures', keywords: ['clap', 'bravo', 'congrats', 'applause'] },
  { char: '🙏', name: 'folded hands', category: 'gestures', keywords: ['please', 'thanks', 'thank', 'pray', 'namaste'] },
  { char: '🙌', name: 'raised hands', category: 'gestures', keywords: ['yay', 'celebrate', 'hooray'] },
  { char: '👌', name: 'ok hand', category: 'gestures', keywords: ['ok', 'perfect', 'nice'] },
  { char: '✌️', name: 'victory hand', category: 'gestures', keywords: ['peace', 'win', 'two'] },
  { char: '🤞', name: 'crossed fingers', category: 'gestures', keywords: ['luck', 'hope', 'wish'] },
  { char: '🫶', name: 'heart hands', category: 'gestures', keywords: ['love', 'support', 'thanks'] },
  { char: '👋', name: 'waving hand', category: 'gestures', keywords: ['hi', 'hello', 'hey', 'bye'] },
  { char: '💪', name: 'flexed biceps', category: 'gestures', keywords: ['strong', 'gym', 'power', 'work'] },
  { char: '☝️', name: 'index up', category: 'gestures', keywords: ['one', 'point', 'note'] },
  { char: '👉', name: 'pointing right', category: 'gestures', keywords: ['next', 'this', 'right'] },
  { char: '👈', name: 'pointing left', category: 'gestures', keywords: ['back', 'left'] },
  { char: '🤙', name: 'call me hand', category: 'gestures', keywords: ['call', 'chill', 'hang'] },
  { char: '✍️', name: 'writing hand', category: 'gestures', keywords: ['write', 'note', 'draft'] },
  { char: '👀', name: 'eyes', category: 'gestures', keywords: ['look', 'see', 'watch', 'curious'] },
  { char: '🧠', name: 'brain', category: 'gestures', keywords: ['smart', 'idea', 'think', 'ai'] },
  { char: '🫂', name: 'hug', category: 'gestures', keywords: ['hug', 'comfort', 'care'] },
  { char: '🤦', name: 'facepalm', category: 'gestures', keywords: ['oops', 'sigh', 'smh'] },

  // Hearts & Symbols
  { char: '❤️', name: 'red heart', category: 'hearts', keywords: ['love', 'heart', 'miss'] },
  { char: '🧡', name: 'orange heart', category: 'hearts', keywords: ['love', 'orange'] },
  { char: '💛', name: 'yellow heart', category: 'hearts', keywords: ['love', 'yellow', 'friendship'] },
  { char: '💚', name: 'green heart', category: 'hearts', keywords: ['love', 'green'] },
  { char: '💙', name: 'blue heart', category: 'hearts', keywords: ['love', 'blue'] },
  { char: '💜', name: 'purple heart', category: 'hearts', keywords: ['love', 'purple'] },
  { char: '🖤', name: 'black heart', category: 'hearts', keywords: ['love', 'dark', 'black'] },
  { char: '🤍', name: 'white heart', category: 'hearts', keywords: ['love', 'pure', 'white'] },
  { char: '💖', name: 'sparkling heart', category: 'hearts', keywords: ['love', 'sparkle'] },
  { char: '💔', name: 'broken heart', category: 'hearts', keywords: ['sad', 'breakup'] },
  { char: '💯', name: 'hundred', category: 'hearts', keywords: ['100', 'perfect', 'true', 'real'] },
  { char: '✅', name: 'check mark', category: 'hearts', keywords: ['done', 'yes', 'verified', 'ok', 'fixed'] },
  { char: '❌', name: 'cross mark', category: 'hearts', keywords: ['no', 'wrong', 'cancel', 'error'] },
  { char: '⚠️', name: 'warning', category: 'hearts', keywords: ['alert', 'warning', 'caution'] },
  { char: '❓', name: 'question', category: 'hearts', keywords: ['question', 'why', 'what'] },
  { char: '❗', name: 'exclamation', category: 'hearts', keywords: ['important', 'alert', 'urgent'] },
  { char: '🔥', name: 'fire', category: 'hearts', keywords: ['fire', 'hot', 'lit', 'awesome'] },
  { char: '✨', name: 'sparkles', category: 'hearts', keywords: ['sparkle', 'magic', 'ai', 'clean', 'new'] },
  { char: '⚡', name: 'lightning', category: 'hearts', keywords: ['fast', 'power', 'energy', 'speed'] },
  { char: '🎉', name: 'party popper', category: 'hearts', keywords: ['party', 'congrats', 'celebrate', 'win'] },

  // Animals & Nature
  { char: '🐶', name: 'dog', category: 'animals', keywords: ['dog', 'puppy', 'pet'] },
  { char: '🐱', name: 'cat', category: 'animals', keywords: ['cat', 'kitty', 'pet'] },
  { char: '🐼', name: 'panda', category: 'animals', keywords: ['panda', 'cute'] },
  { char: '🦊', name: 'fox', category: 'animals', keywords: ['fox', 'clever'] },
  { char: '🦁', name: 'lion', category: 'animals', keywords: ['lion', 'king', 'brave'] },
  { char: '🦋', name: 'butterfly', category: 'animals', keywords: ['butterfly', 'pretty'] },
  { char: '🌸', name: 'sakura blossom', category: 'animals', keywords: ['flower', 'sakura', 'spring', 'pink'] },
  { char: '🌹', name: 'rose', category: 'animals', keywords: ['rose', 'flower', 'love'] },
  { char: '🌿', name: 'herb leaf', category: 'animals', keywords: ['leaf', 'green', 'plant', 'nature'] },
  { char: '🌴', name: 'palm tree', category: 'animals', keywords: ['beach', 'vacation', 'summer'] },
  { char: '☀️', name: 'sun', category: 'animals', keywords: ['sun', 'morning', 'sunny', 'day'] },
  { char: '🌙', name: 'crescent moon', category: 'animals', keywords: ['moon', 'night', 'sleep'] },
  { char: '⭐', name: 'star', category: 'animals', keywords: ['star', 'best', 'favorite'] },
  { char: '🌟', name: 'glowing star', category: 'animals', keywords: ['star', 'shine', 'amazing'] },
  { char: '🌈', name: 'rainbow', category: 'animals', keywords: ['rainbow', 'color', 'pride'] },
  { char: '🌧️', name: 'rain cloud', category: 'animals', keywords: ['rain', 'weather'] },
  { char: '❄️', name: 'snowflake', category: 'animals', keywords: ['snow', 'cold', 'winter'] },
  { char: '🌊', name: 'wave', category: 'animals', keywords: ['ocean', 'sea', 'wave'] },
  { char: '🍀', name: 'four leaf clover', category: 'animals', keywords: ['luck', 'lucky'] },
  { char: '🌵', name: 'cactus', category: 'animals', keywords: ['desert', 'plant'] },

  // Food & Drink
  { char: '☕', name: 'coffee', category: 'food', keywords: ['coffee', 'morning', 'cafe', 'tea'] },
  { char: '🍵', name: 'matcha tea', category: 'food', keywords: ['tea', 'matcha', 'green'] },
  { char: '🍕', name: 'pizza', category: 'food', keywords: ['pizza', 'food', 'dinner'] },
  { char: '🍔', name: 'burger', category: 'food', keywords: ['burger', 'food', 'lunch'] },
  { char: '🍟', name: 'fries', category: 'food', keywords: ['fries', 'snack'] },
  { char: '🍜', name: 'ramen', category: 'food', keywords: ['ramen', 'noodles', 'soup'] },
  { char: '🍣', name: 'sushi', category: 'food', keywords: ['sushi', 'japanese'] },
  { char: '🌮', name: 'taco', category: 'food', keywords: ['taco', 'mexican'] },
  { char: '🥗', name: 'salad', category: 'food', keywords: ['healthy', 'salad'] },
  { char: '🍰', name: 'cake', category: 'food', keywords: ['cake', 'birthday', 'sweet', 'dessert'] },
  { char: '🍩', name: 'donut', category: 'food', keywords: ['donut', 'sweet'] },
  { char: '🍫', name: 'chocolate', category: 'food', keywords: ['chocolate', 'candy'] },
  { char: '🍎', name: 'apple', category: 'food', keywords: ['apple', 'fruit'] },
  { char: '🍓', name: 'strawberry', category: 'food', keywords: ['berry', 'fruit'] },
  { char: '🥑', name: 'avocado', category: 'food', keywords: ['avocado', 'toast'] },
  { char: '💧', name: 'water', category: 'food', keywords: ['water', 'hydrate'] },
  { char: '🥤', name: 'drink', category: 'food', keywords: ['drink', 'soda', 'juice'] },
  { char: '🍿', name: 'popcorn', category: 'food', keywords: ['movie', 'popcorn'] },
  { char: '🍪', name: 'cookie', category: 'food', keywords: ['cookie', 'snack'] },
  { char: '🥐', name: 'croissant', category: 'food', keywords: ['breakfast', 'bakery'] },

  // Travel & Activities
  { char: '🚀', name: 'rocket', category: 'travel', keywords: ['rocket', 'launch', 'fast', 'ship'] },
  { char: '✈️', name: 'airplane', category: 'travel', keywords: ['flight', 'travel', 'trip'] },
  { char: '🚗', name: 'car', category: 'travel', keywords: ['car', 'drive', 'omw'] },
  { char: '🚆', name: 'train', category: 'travel', keywords: ['train', 'commute'] },
  { char: '🏠', name: 'home', category: 'travel', keywords: ['home', 'house'] },
  { char: '🏢', name: 'office', category: 'travel', keywords: ['office', 'work', 'building'] },
  { char: '🌍', name: 'earth', category: 'travel', keywords: ['world', 'earth', 'global'] },
  { char: '📍', name: 'location pin', category: 'travel', keywords: ['location', 'where', 'map', 'address'] },
  { char: '⏰', name: 'alarm clock', category: 'travel', keywords: ['time', 'late', 'morning', 'reminder'] },
  { char: '📅', name: 'calendar', category: 'travel', keywords: ['date', 'meeting', 'schedule', 'tomorrow'] },
  { char: '🏆', name: 'trophy', category: 'travel', keywords: ['win', 'award', 'champion', 'goal'] },
  { char: '🎯', name: 'bullseye', category: 'travel', keywords: ['goal', 'target', 'focus', 'accurate'] },
  { char: '🎮', name: 'game controller', category: 'travel', keywords: ['game', 'gaming', 'play'] },
  { char: '🎵', name: 'music note', category: 'travel', keywords: ['music', 'song', 'audio'] },
  { char: '🎬', name: 'clapper board', category: 'travel', keywords: ['movie', 'film', 'video'] },
  { char: '⚽', name: 'soccer', category: 'travel', keywords: ['football', 'soccer', 'sport'] },
  { char: '🏀', name: 'basketball', category: 'travel', keywords: ['basketball', 'sport'] },
  { char: '🏃', name: 'running', category: 'travel', keywords: ['run', 'omw', 'hurry', 'fitness'] },
  { char: '🏕️', name: 'camping', category: 'travel', keywords: ['camp', 'outdoors'] },
  { char: '🏖️', name: 'beach', category: 'travel', keywords: ['beach', 'vacation'] },

  // Objects & Tech
  { char: '⌨️', name: 'keyboard', category: 'objects', keywords: ['keyboard', 'type', 'typewriter', 'mechanical'] },
  { char: '📱', name: 'smartphone', category: 'objects', keywords: ['phone', 'mobile', 'android', 'app'] },
  { char: '💻', name: 'laptop', category: 'objects', keywords: ['laptop', 'computer', 'code', 'work'] },
  { char: '🎙️', name: 'microphone', category: 'objects', keywords: ['mic', 'voice', 'speak', 'dictate'] },
  { char: '🔊', name: 'speaker', category: 'objects', keywords: ['sound', 'volume', 'audio'] },
  { char: '💡', name: 'light bulb', category: 'objects', keywords: ['idea', 'tip', 'smart', 'bright'] },
  { char: '📝', name: 'memo', category: 'objects', keywords: ['note', 'write', 'text', 'list'] },
  { char: '📌', name: 'pushpin', category: 'objects', keywords: ['pin', 'clipboard', 'save'] },
  { char: '📎', name: 'paperclip', category: 'objects', keywords: ['attach', 'file', 'email'] },
  { char: '🔒', name: 'lock', category: 'objects', keywords: ['lock', 'private', 'security', 'password'] },
  { char: '🔑', name: 'key', category: 'objects', keywords: ['key', 'password', 'access'] },
  { char: '💰', name: 'money bag', category: 'objects', keywords: ['money', 'cash', 'pay', 'price'] },
  { char: '🎁', name: 'gift', category: 'objects', keywords: ['gift', 'present', 'birthday'] },
  { char: '🎨', name: 'palette', category: 'objects', keywords: ['theme', 'color', 'design', 'art'] },
  { char: '⚙️', name: 'gear', category: 'objects', keywords: ['settings', 'config', 'gear'] },
  { char: '🔍', name: 'magnifying glass', category: 'objects', keywords: ['search', 'find', 'look'] },
  { char: '📧', name: 'email', category: 'objects', keywords: ['email', 'mail', 'message'] },
  { char: '📞', name: 'telephone', category: 'objects', keywords: ['call', 'phone', 'ring'] },
  { char: '💎', name: 'gem', category: 'objects', keywords: ['gem', 'pro', 'premium', 'diamond'] },
  { char: '🛠️', name: 'tools', category: 'objects', keywords: ['fix', 'build', 'settings', 'tool'] },
];

export const KAOMOJI_LIST: string[] = [
  '¯\\_(ツ)_/¯', '(づ｡◕‿‿◕｡)づ', '(╯°□°）╯︵ ┻━┻', '(◕‿◕)', 'ʕ•ᴥ•ʔ',
  '(¬‿¬)', '(ಥ﹏ಥ)', '٩(◕‿◕｡)۶', '(ง •̀_•́)ง', '♥‿♥',
  '( •_•)>⌐■-■', '(☞ﾟ∀ﾟ)☞',
];

export const FANCY_SYMBOLS: string[] = [
  '★', '☆', '→', '←', '↑', '↓', '✓', '✕', '•', '—',
  '…', '§', '°', '™', '©', '®', '€', '£', '¥', '₹',
  '∞', '≈', '≠', '≤', '≥', '♪', '♫', '⌘', '⌥', '⇧',
];

export const PRACTICE_SENTENCES: string[] = [
  'The quick brown fox jumps over the lazy dog while testing every mechanical switch.',
  'Design is not just what it looks like and feels like; design is how it works.',
  "LET'S TYPE blends automated smart replies, Gboard text editing, and tactile mechanical feel.",
  'Remember to test numbers like 1954, 2026, and 1234567890 on both rows and the numpad.',
];
