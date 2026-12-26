import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Pencil, Plus, RefreshCw, Search, Shuffle, Trash2, Upload } from 'lucide-react';
import {
  AutoThemeMood,
  KeyMotionEffect,
  KeyboardThemeSpec,
  KeysCafeEffect,
  SKIN_CATEGORIES,
  SkinCategory,
  buildSkinFromSeed,
  generateHarmoniousTheme,
} from '../data/keyboardData';

interface ThemeStudioProps {
  allSkins: KeyboardThemeSpec[];
  activeTheme: KeyboardThemeSpec;
  onSelectTheme: (id: string) => void;
  onSaveCustomTheme: (theme: KeyboardThemeSpec) => void;
  onDeleteCustomTheme: (id: string) => void;
  effectOverride: KeysCafeEffect | 'theme';
  onEffectOverrideChange: (eff: KeysCafeEffect | 'theme') => void;
  motionOverride: KeyMotionEffect | 'theme';
  onMotionOverrideChange: (m: KeyMotionEffect | 'theme') => void;
  swipeTrailWidth: number;
  onSwipeTrailWidthChange: (w: number) => void;
  swipeTrailColor: string;
  onSwipeTrailColorChange: (c: string) => void;
  onNotify: (msg: string) => void;
  openCreatorSignal?: number;
}

const MOOD_OPTIONS: Array<{ id: AutoThemeMood; label: string }> = [
  { id: 'surprise', label: 'Surprise' },
  { id: 'pastel', label: 'Pastel' },
  { id: 'neon', label: 'Neon' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'dark_studio', label: 'Dark Studio' },
];

const EFFECT_OPTIONS: Array<{ id: KeysCafeEffect | 'theme'; label: string }> = [
  { id: 'theme', label: 'From Skin' },
  { id: 'none', label: 'None' },
  { id: 'ripple', label: 'Ripple' },
  { id: 'splatter', label: 'Splatter' },
  { id: 'spark', label: 'Fireworks' },
  { id: 'pulse', label: 'Pulse Ring' },
];

const MOTION_OPTIONS: Array<{ id: KeyMotionEffect | 'theme'; label: string }> = [
  { id: 'theme', label: 'From Skin' },
  { id: 'classic', label: 'Classic' },
  { id: 'bouncy', label: 'Bouncy' },
  { id: 'jiggle', label: 'Jiggle' },
  { id: 'pop', label: 'Pop' },
];

function extractHex(color: string, fallback: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;
  const rgba = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgba) {
    const r = Number(rgba[1]).toString(16).padStart(2, '0');
    const g = Number(rgba[2]).toString(16).padStart(2, '0');
    const b = Number(rgba[3]).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`;
  }
  return fallback;
}

export function ThemeStudio({
  allSkins,
  activeTheme,
  onSelectTheme,
  onSaveCustomTheme,
  onDeleteCustomTheme,
  effectOverride,
  onEffectOverrideChange,
  motionOverride,
  onMotionOverrideChange,
  swipeTrailWidth,
  onSwipeTrailWidthChange,
  swipeTrailColor,
  onSwipeTrailColorChange,
  onNotify,
  openCreatorSignal,
}: ThemeStudioProps) {
  const [tab, setTab] = useState<'gallery' | 'creator'>('gallery');
  const [category, setCategory] = useState<'All' | SkinCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoMood, setAutoMood] = useState<AutoThemeMood>('surprise');
  const [editingThemeId, setEditingThemeId] = useState<string | null>(null);

  // Theme Creator Draft State
  const [draftName, setDraftName] = useState('My Custom Skin');
  const [draftDeck, setDraftDeck] = useState(extractHex(activeTheme.deckBg, '#DFD9CC'));
  const [draftKeyFace, setDraftKeyFace] = useState(extractHex(activeTheme.keyFace, '#F6F2E8'));
  const [draftKeyBevel, setDraftKeyBevel] = useState(extractHex(activeTheme.keyBevel, '#BCB3A1'));
  const [draftKeyText, setDraftKeyText] = useState(extractHex(activeTheme.keyText, '#221F1A'));
  const [draftModifier, setDraftModifier] = useState(extractHex(activeTheme.modifierFace, '#CFC8B8'));
  const [draftAccent, setDraftAccent] = useState(extractHex(activeTheme.accentFace, '#C2312B'));
  const [draftFont, setDraftFont] = useState<'serif' | 'sans' | 'mono'>('sans');
  const [draftItalic, setDraftItalic] = useState(false);
  const [draftGlass, setDraftGlass] = useState(false);
  const [draftGlow, setDraftGlow] = useState(false);
  const [draftRadius, setDraftRadius] = useState(11);
  const [draftEffect, setDraftEffect] = useState<KeysCafeEffect>('ripple');
  const [draftMotion, setDraftMotion] = useState<KeyMotionEffect>('bouncy');

  const importInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (openCreatorSignal && openCreatorSignal > 0) {
      setTab('creator');
    }
  }, [openCreatorSignal]);

  const filteredSkins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allSkins.filter((s) => {
      const catMatch = category === 'All' || s.category === category;
      const qMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.era.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [allSkins, category, searchQuery]);

  const customSkins = useMemo(() => allSkins.filter((s) => s.isCustom), [allSkins]);
  const builtinCount = useMemo(() => allSkins.filter((s) => !s.isCustom).length, [allSkins]);
  const customCount = customSkins.length;

  const loadThemeIntoDraft = (spec: KeyboardThemeSpec, editExisting = false) => {
    setEditingThemeId(editExisting && spec.isCustom ? spec.id : null);
    setDraftName(editExisting && spec.isCustom ? spec.name : `${spec.name} Remix`);
    setDraftDeck(extractHex(spec.deckBg, '#DFD9CC'));
    setDraftKeyFace(extractHex(spec.keyFace, '#F6F2E8'));
    setDraftKeyBevel(extractHex(spec.keyBevel, '#BCB3A1'));
    setDraftKeyText(extractHex(spec.keyText, '#221F1A'));
    setDraftModifier(extractHex(spec.modifierFace, '#CFC8B8'));
    setDraftAccent(extractHex(spec.accentFace, '#C2312B'));
    setDraftFont(
      spec.keyFontFamily.includes('Fraunces')
        ? 'serif'
        : spec.keyFontFamily.includes('JetBrains')
          ? 'mono'
          : 'sans',
    );
    setDraftItalic(Boolean(spec.legendItalic));
    setDraftGlass(Boolean(spec.glassBlur));
    setDraftGlow(Boolean(spec.neonGlow));
    setDraftRadius(spec.radiusPx ?? 10);
    setDraftEffect(spec.effect ?? 'none');
    setDraftMotion(spec.motion ?? 'classic');
    setTab('creator');
  };

  const applyDraftFromTheme = (spec: KeyboardThemeSpec, keepName = false) => {
    if (!keepName) setDraftName(spec.name);
    setDraftDeck(extractHex(spec.deckBg, '#1e293b'));
    setDraftKeyFace(extractHex(spec.keyFace, '#334155'));
    setDraftKeyBevel(extractHex(spec.keyBevel, '#0f172a'));
    setDraftKeyText(extractHex(spec.keyText, '#f8fafc'));
    setDraftModifier(extractHex(spec.modifierFace, '#1e293b'));
    setDraftAccent(extractHex(spec.accentFace, '#38bdf8'));
    setDraftGlass(Boolean(spec.glassBlur));
    setDraftGlow(Boolean(spec.neonGlow));
    setDraftRadius(spec.radiusPx ?? 11);
    setDraftEffect(spec.effect ?? 'ripple');
    setDraftMotion(spec.motion ?? 'bouncy');
  };

  const handleStartNewTheme = () => {
    setEditingThemeId(null);
    const seed = generateHarmoniousTheme(autoMood);
    applyDraftFromTheme(seed);
    setDraftName(`Custom ${seed.name}`);
    setTab('creator');
  };

  const handleRandomizeDraft = () => {
    const seed = generateHarmoniousTheme(autoMood);
    applyDraftFromTheme(seed, editingThemeId !== null);
    onNotify(`Randomized draft palette (${autoMood})`);
  };

  const handleAutoGenerate = () => {
    const generated = generateHarmoniousTheme(autoMood);
    const saved: KeyboardThemeSpec = {
      ...generated,
      category: 'Custom',
      isCustom: true,
    };
    onSaveCustomTheme(saved);
    onSelectTheme(saved.id);
    setEditingThemeId(saved.id);
    applyDraftFromTheme(saved);
    onNotify(`Auto-generated "${saved.name}" (${autoMood})`);
  };

  const buildDraftSpec = (targetId: string): KeyboardThemeSpec => {
    const built = buildSkinFromSeed({
      id: targetId,
      name: draftName.trim() || 'Untitled Custom Skin',
      era: 'User Studio',
      category: 'Samsung Keys Cafe',
      summary: "Created in LET'S TYPE Theme Studio.",
      deckBg: draftDeck,
      keyFace: draftKeyFace,
      keyBevel: draftKeyBevel,
      keyText: draftKeyText,
      modifierFace: draftModifier,
      accentFace: draftAccent,
      font: draftFont,
      italic: draftItalic,
      glass: draftGlass,
      glow: draftGlow ? draftAccent : undefined,
      radiusPx: draftRadius,
      effect: draftEffect,
      motion: draftMotion,
      trailColor: draftAccent,
    });
    return { ...built, category: 'Custom', isCustom: true };
  };

  const handleSaveDraft = (asNew = false) => {
    const targetId = !asNew && editingThemeId ? editingThemeId : `custom_${Date.now()}`;
    const customSpec = buildDraftSpec(targetId);
    onSaveCustomTheme(customSpec);
    onSelectTheme(customSpec.id);
    setEditingThemeId(customSpec.id);
    onNotify(
      !asNew && editingThemeId
        ? `Updated theme "${customSpec.name}"`
        : `Saved new theme "${customSpec.name}"`,
    );
  };

  const handleExportThemeJson = () => {
    const payload = JSON.stringify(activeTheme, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTheme.id}.lets-type-theme.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${activeTheme.name} JSON`);
  };

  const handleImportThemeJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<KeyboardThemeSpec>;
        if (!parsed.deckBg || !parsed.keyFace || !parsed.accentFace) {
          onNotify('Invalid theme JSON file');
          return;
        }
        const imported: KeyboardThemeSpec = {
          ...(activeTheme as KeyboardThemeSpec),
          ...parsed,
          id: `custom_${Date.now()}`,
          name: parsed.name || 'Imported Skin',
          category: 'Custom',
          isCustom: true,
        };
        onSaveCustomTheme(imported);
        onSelectTheme(imported.id);
        onNotify(`Imported "${imported.name}"`);
      } catch {
        onNotify('Could not parse theme JSON');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="rounded-2xl border border-[#171717]/10 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#171717]/8 pb-4">
        <div>
          <h3 className="text-lg font-semibold text-[#171717]">
            Skin Gallery &amp; Theme Studio
          </h3>
          <p className="mt-0.5 text-xs text-[#57534E]">
            {builtinCount} inbuilt skins (iOS, Android Material You, Samsung Keys Cafe, Vintage)
            {customCount > 0 ? ` · ${customCount} custom saved` : ''}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-[#F4F2EE] p-1">
          <button
            type="button"
            onClick={() => setTab('gallery')}
            className={`h-8 rounded-md px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'gallery' ? 'bg-white text-[#171717] shadow-sm' : 'text-[#57534E] hover:text-[#171717]'
            }`}
          >
            {allSkins.length} Skins
          </button>
          <button
            type="button"
            onClick={() => setTab('creator')}
            className={`h-8 rounded-md px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'creator' ? 'bg-white text-[#171717] shadow-sm' : 'text-[#57534E] hover:text-[#171717]'
            }`}
          >
            Create Theme
          </button>
        </div>
      </div>

      {/* Auto-Generate & Quick Create Bar (always accessible in both tabs) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F4F2EE] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-[#44403C]">Mood:</span>
          {MOOD_OPTIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setAutoMood(m.id)}
              className={`h-7 rounded-md px-2.5 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                autoMood === m.id
                  ? 'bg-[#171717] text-[#F4F2EE]'
                  : 'bg-white text-[#44403C] hover:bg-[#EAE6DE]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStartNewTheme}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#171717]/15 bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:bg-[#EAE6DE] cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Theme</span>
          </button>
          <button
            type="button"
            onClick={handleAutoGenerate}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#B92B27] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#9E2320] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Auto-Generate</span>
          </button>
        </div>
      </div>

      {tab === 'gallery' ? (
        <div className="mt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...SKIN_CATEGORIES] as const).map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-8 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#171717] text-[#F4F2EE]'
                        : 'bg-[#F4F2EE] text-[#44403C] hover:bg-[#E7E3DB]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <label className="relative flex w-full items-center sm:w-60">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#78716C]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skins..."
                className="h-8 w-full rounded-lg border border-[#171717]/12 bg-[#F4F2EE] pl-8 pr-2.5 text-xs focus:border-[#B92B27] focus:outline-none"
              />
            </label>
          </div>

          <div className="studio-scroll mt-4 grid max-h-[340px] grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSkins.map((spec) => {
              const active = spec.id === activeTheme.id;
              return (
                <div
                  key={spec.id}
                  onClick={() => onSelectTheme(spec.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTheme(spec.id);
                    }
                  }}
                  className={`flex flex-col justify-between gap-2 rounded-xl border p-3 transition-all cursor-pointer ${
                    active
                      ? 'border-[#B92B27] bg-[#FAF8F5] shadow-sm'
                      : 'border-[#171717]/10 bg-white hover:bg-[#FAF8F5]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#171717]">{spec.name}</div>
                      <div className="truncate text-[11px] text-[#78716C]">
                        {spec.category} · {spec.era}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
                      <span
                        className="h-4 w-4 rounded border border-black/15"
                        style={{ backgroundColor: spec.deckBg }}
                      />
                      <span
                        className="h-4 w-4 rounded border border-black/15"
                        style={{ backgroundColor: spec.keyFace }}
                      />
                      <span
                        className="h-4 w-4 rounded border border-black/15"
                        style={{ backgroundColor: spec.accentFace }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[11px] text-[#57534E]">{spec.summary}</span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          loadThemeIntoDraft(spec, Boolean(spec.isCustom));
                        }}
                        className="text-[11px] font-medium text-[#57534E] underline-offset-2 hover:text-[#171717] hover:underline cursor-pointer"
                      >
                        {spec.isCustom ? 'Edit' : 'Remix'}
                      </button>
                      {spec.isCustom && (
                        <button
                          type="button"
                          aria-label={`Delete ${spec.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (editingThemeId === spec.id) setEditingThemeId(null);
                            onDeleteCustomTheme(spec.id);
                          }}
                          className="text-[#78716C] hover:text-[#B92B27] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredSkins.length === 0 && (
              <p className="col-span-full py-8 text-center text-xs text-[#78716C]">
                No skins match this filter yet.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {/* Creator Header Controls */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="block min-w-[220px] flex-1">
              <span className="text-xs font-medium text-[#44403C]">
                {editingThemeId ? 'Editing Custom Theme' : 'New Theme Name'}
              </span>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="e.g. Midnight Espresso"
                className="mt-1 h-9 w-full rounded-lg border border-[#171717]/15 bg-[#F4F2EE] px-3 text-sm focus:border-[#B92B27] focus:outline-none"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingThemeId(null);
                  applyDraftFromTheme(activeTheme);
                  setDraftName(`${activeTheme.name} Remix`);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#171717]/15 bg-[#F4F2EE] px-3 text-xs font-medium text-[#171717] hover:bg-[#EAE6DE] cursor-pointer"
              >
                <span>From Active</span>
              </button>
              <button
                type="button"
                onClick={handleRandomizeDraft}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#171717]/15 bg-[#F4F2EE] px-3 text-xs font-medium text-[#171717] hover:bg-[#EAE6DE] cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>Randomize Colors</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <ColorField label="Deck Background" value={draftDeck} onChange={setDraftDeck} />
            <ColorField label="Keycap Face" value={draftKeyFace} onChange={setDraftKeyFace} />
            <ColorField label="Keycap Bevel" value={draftKeyBevel} onChange={setDraftKeyBevel} />
            <ColorField label="Legend Text" value={draftKeyText} onChange={setDraftKeyText} />
            <ColorField label="Modifier Keys" value={draftModifier} onChange={setDraftModifier} />
            <ColorField label="Accent / Enter" value={draftAccent} onChange={setDraftAccent} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="text-xs font-medium text-[#44403C]">Typography</span>
              <div className="mt-1.5 flex gap-1">
                {(['sans', 'serif', 'mono'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setDraftFont(f)}
                    className={`h-8 flex-1 rounded-md text-xs font-medium capitalize cursor-pointer ${
                      draftFont === f ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-[#44403C]">Key Radius</span>
                <span className="font-mono tabular-nums text-[#171717]">{draftRadius}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={16}
                value={draftRadius}
                onChange={(e) => setDraftRadius(Number(e.target.value))}
                className="studio-slider mt-2"
              />
            </div>

            <div>
              <span className="text-xs font-medium text-[#44403C]">Theme Tap Effect</span>
              <select
                value={draftEffect}
                onChange={(e) => setDraftEffect(e.target.value as KeysCafeEffect)}
                className="mt-1.5 h-8 w-full rounded-md border border-[#171717]/15 bg-[#F4F2EE] px-2 text-xs text-[#171717] focus:border-[#B92B27] focus:outline-none"
              >
                <option value="none">None</option>
                <option value="ripple">Ripple</option>
                <option value="splatter">Splatter</option>
                <option value="spark">Fireworks</option>
                <option value="pulse">Pulse Ring</option>
              </select>
            </div>

            <div>
              <span className="text-xs font-medium text-[#44403C]">Theme Motion</span>
              <select
                value={draftMotion}
                onChange={(e) => setDraftMotion(e.target.value as KeyMotionEffect)}
                className="mt-1.5 h-8 w-full rounded-md border border-[#171717]/15 bg-[#F4F2EE] px-2 text-xs text-[#171717] focus:border-[#B92B27] focus:outline-none"
              >
                <option value="classic">Classic</option>
                <option value="bouncy">Bouncy</option>
                <option value="jiggle">Jiggle</option>
                <option value="pop">Pop</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-1.5 text-xs text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={draftItalic}
                onChange={(e) => setDraftItalic(e.target.checked)}
              />
              <span>Italic Legends</span>
            </label>
            <label className="flex items-center gap-1.5 text-xs text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={draftGlass}
                onChange={(e) => setDraftGlass(e.target.checked)}
              />
              <span>Frosted Glass Caps</span>
            </label>
            <label className="flex items-center gap-1.5 text-xs text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={draftGlow}
                onChange={(e) => setDraftGlow(e.target.checked)}
              />
              <span>Neon Edge Glow</span>
            </label>
          </div>

          {/* Full Live Mini-Keyboard Preview */}
          <div
            className="overflow-hidden rounded-2xl border p-3 sm:p-4"
            style={{
              backgroundColor: draftDeck,
              borderColor: draftKeyBevel,
              fontFamily:
                draftFont === 'serif'
                  ? 'var(--font-display)'
                  : draftFont === 'mono'
                    ? 'var(--font-mono)'
                    : 'var(--font-sans)',
            }}
          >
            <div
              className="mb-2.5 flex h-8 items-center justify-around rounded-lg px-2 text-[11px]"
              style={{
                backgroundColor: 'rgba(0,0,0,0.08)',
                color: draftKeyText,
              }}
            >
              <span className="opacity-70">suggest</span>
              <span className="font-semibold" style={{ color: draftAccent }}>
                {draftName.trim() || "LET'S TYPE"}
              </span>
              <span className="opacity-70">theme</span>
            </div>
            <div className="flex items-center justify-center gap-1.5">
              {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I'].map((k) => (
                <span
                  key={k}
                  className="flex h-10 flex-1 items-center justify-center text-sm font-medium sm:h-11 sm:text-base"
                  style={{
                    backgroundColor: draftGlass ? `${draftKeyFace}B8` : draftKeyFace,
                    color: draftKeyText,
                    borderRadius: `${draftRadius}px`,
                    boxShadow: `0 4px 0 0 ${draftKeyBevel}${draftGlow ? `, 0 0 12px ${draftAccent}55` : ''}`,
                    fontStyle: draftItalic ? 'italic' : 'normal',
                  }}
                >
                  {k}
                </span>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className="flex h-10 w-14 items-center justify-center text-[11px] font-semibold sm:h-11"
                style={{
                  backgroundColor: draftGlass ? `${draftModifier}B8` : draftModifier,
                  color: draftKeyText,
                  borderRadius: `${draftRadius}px`,
                  boxShadow: `0 4px 0 0 ${draftKeyBevel}`,
                }}
              >
                ?123
              </span>
              <span
                className="flex h-10 flex-1 items-center justify-center text-[11px] opacity-80 sm:h-11"
                style={{
                  backgroundColor: draftGlass ? `${draftKeyFace}B8` : draftKeyFace,
                  color: draftKeyText,
                  borderRadius: `${draftRadius}px`,
                  boxShadow: `0 4px 0 0 ${draftKeyBevel}${draftGlow ? `, 0 0 10px ${draftAccent}44` : ''}`,
                }}
              >
                Space
              </span>
              <span
                className="flex h-10 w-20 items-center justify-center text-xs font-semibold text-white sm:h-11"
                style={{
                  backgroundColor: draftAccent,
                  borderRadius: `${draftRadius}px`,
                  boxShadow: `0 4px 0 0 rgba(0,0,0,0.28)${draftGlow ? `, 0 0 14px ${draftAccent}66` : ''}`,
                }}
              >
                Return
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportThemeJson}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#171717]/15 bg-[#F4F2EE] px-3 text-xs font-medium text-[#171717] hover:bg-[#EAE6DE] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#171717]/15 bg-[#F4F2EE] px-3 text-xs font-medium text-[#171717] hover:bg-[#EAE6DE] cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import JSON</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportThemeJson}
                className="hidden"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {editingThemeId && (
                <button
                  type="button"
                  onClick={() => handleSaveDraft(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#171717]/15 bg-white px-3.5 text-xs font-medium text-[#171717] hover:bg-[#F4F2EE] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Save as New</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSaveDraft(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#171717] px-4 text-xs font-medium text-[#F4F2EE] hover:bg-[#2F2B28] cursor-pointer"
              >
                {editingThemeId ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                <span>{editingThemeId ? 'Update & Apply' : 'Save & Apply Theme'}</span>
              </button>
            </div>
          </div>

          {/* Saved Custom Themes Quick List */}
          {customSkins.length > 0 && (
            <div className="border-t border-[#171717]/8 pt-4">
              <div className="mb-2 text-xs font-semibold text-[#171717]">
                Your Saved Custom Themes ({customSkins.length})
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {customSkins.map((spec) => {
                  const isActive = spec.id === activeTheme.id;
                  return (
                    <div
                      key={spec.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                        isActive ? 'border-[#B92B27] bg-[#FAF8F5]' : 'border-[#171717]/10 bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTheme(spec.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded border border-black/15"
                          style={{ backgroundColor: spec.accentFace }}
                        />
                        <span className="truncate text-xs font-medium text-[#171717]">{spec.name}</span>
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${spec.name}`}
                          onClick={() => loadThemeIntoDraft(spec, true)}
                          className="flex h-6 w-6 items-center justify-center rounded text-[#57534E] hover:bg-[#F4F2EE] hover:text-[#171717] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${spec.name}`}
                          onClick={() => {
                            if (editingThemeId === spec.id) setEditingThemeId(null);
                            onDeleteCustomTheme(spec.id);
                          }}
                          className="flex h-6 w-6 items-center justify-center rounded text-[#57534E] hover:bg-[#FEE2E2] hover:text-[#B92B27] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Keys Cafe Visual Effects & Swipe Trail Controls */}
      <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#171717]/8 pt-5 sm:grid-cols-3">
        <div>
          <span className="text-xs font-medium text-[#44403C]">Keys Cafe Tap Effect</span>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {EFFECT_OPTIONS.map((eff) => (
              <button
                key={eff.id}
                type="button"
                onClick={() => onEffectOverrideChange(eff.id)}
                className={`h-7 rounded-md px-2 text-[11px] font-medium cursor-pointer ${
                  effectOverride === eff.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                }`}
              >
                {eff.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs font-medium text-[#44403C]">Keycap Motion</span>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {MOTION_OPTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onMotionOverrideChange(m.id)}
                className={`h-7 rounded-md px-2 text-[11px] font-medium cursor-pointer ${
                  motionOverride === m.id ? 'bg-[#171717] text-white' : 'bg-[#F4F2EE] text-[#44403C]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-[#44403C]">Swipe Trail</span>
            <span className="font-mono tabular-nums text-[#171717]">{swipeTrailWidth}px</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={extractHex(swipeTrailColor || activeTheme.accentFace, '#B92B27')}
              onChange={(e) => onSwipeTrailColorChange(e.target.value)}
              aria-label="Swipe trail color"
              className="h-8 w-10 shrink-0 cursor-pointer rounded border border-[#171717]/15 bg-transparent"
            />
            <input
              type="range"
              min={2}
              max={12}
              value={swipeTrailWidth}
              onChange={(e) => onSwipeTrailWidthChange(Number(e.target.value))}
              className="studio-slider"
              aria-label="Swipe trail thickness"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 rounded-lg border border-[#171717]/10 bg-[#FAF8F5] px-3 py-2">
      <span className="text-xs font-medium text-[#44403C]">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] uppercase text-[#78716C]">{value}</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 w-7 cursor-pointer rounded border border-[#171717]/15 bg-transparent"
        />
      </div>
    </label>
  );
}
