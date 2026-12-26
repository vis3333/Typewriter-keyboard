import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ClipboardCopy,
  ClipboardPaste,
  Delete,
  Languages,
  Loader2,
  Pin,
  PinOff,
  Plus,
  Redo2,
  Scissors,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  DISPLAY_MODE_OPTIONS,
  FANCY_SYMBOLS,
  KAOMOJI_LIST,
  KeyboardDisplayMode,
  KeyboardLayoutVariant,
  KeyboardThemeSpec,
  LAYOUT_OPTIONS,
  SETTINGS_KEY_OPTIONS,
  SPACE_LONG_PRESS_OPTIONS,
  SettingsLongPressKey,
  SpaceLongPressAction,
} from '../data/keyboardData';
import {
  EMOJI_CATEGORIES,
  EmojiCategoryId,
  FULL_EMOJI_CATALOG,
  SKIN_TONES,
  applySkinTone,
} from '../data/emojiLibrary';
import {
  BUILTIN_GIFS,
  BUILTIN_STICKERS,
  MEDIA_QUICK_TAGS,
  MediaItem,
  filterMediaCatalog,
  getMediaSuggestions,
  isSafeMediaUrl,
} from '../data/mediaLibrary';
import { WRITING_ASSIST_OPTIONS, WritingAssistAction } from '../engine/textIntelligence';
import { AiAssistMode } from '../engine/aiClient';

export interface ClipboardItem {
  id: string;
  text: string;
  pinned: boolean;
}

export interface KeyboardSettingsState {
  dynamicThemeEnabled: boolean;
  emojiButtonEnabled: boolean;
  voiceButtonEnabled: boolean;
  handsFreeVoiceEnabled: boolean;
  aiPredictionsEnabled: boolean;
  aiWritingAssistEnabled: boolean;
  emojiSuggestionsEnabled: boolean;
  smartWritingEnabled: boolean;
  inlineCalculatorEnabled: boolean;
  textShortcutsEnabled: boolean;
  reduceMotionEnabled: boolean;
  commaLongPressEnabled: boolean;
  settingsLongPressKey: SettingsLongPressKey;
  spaceLongPressAction: SpaceLongPressAction;
  spellCheckEnabled: boolean;
  autoCorrect: boolean;
  showSuggestions: boolean;
  showNumberRow: boolean;
  autoCapitalize: boolean;
  doubleSpacePeriod: boolean;
  autoSpaceAfterPunctuation: boolean;
  showKeyPopup: boolean;
  showAltHints: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  swipeTypingEnabled: boolean;
  cursorScrubEnabled: boolean;
  incognitoMode: boolean;
  highContrast: boolean;
  longPressDelayMs: number;
  keyHeightPx: number;
  layoutVariant: KeyboardLayoutVariant;
  displayMode: KeyboardDisplayMode;
  toolbarCollapsed: boolean;
}

interface SettingsPanelProps {
  theme: KeyboardThemeSpec;
  settings: KeyboardSettingsState;
  onUpdate: <K extends keyof KeyboardSettingsState>(key: K, val: KeyboardSettingsState[K]) => void;
  onClose: () => void;
  onOpenFullStudio?: () => void;
}

export function KeyboardSettingsPanel({
  theme,
  settings,
  onUpdate,
  onClose,
  onOpenFullStudio,
}: SettingsPanelProps) {
  const [section, setSection] = useState<'toggles' | 'gestures' | 'layout'>('toggles');

  const toggleItems: Array<{ key: keyof KeyboardSettingsState; label: string }> = [
    { key: 'dynamicThemeEnabled', label: 'Dynamic App Theme' },
    { key: 'emojiButtonEnabled', label: 'Gboard Emoji Key' },
    { key: 'voiceButtonEnabled', label: 'Speak to Type Mic' },
    { key: 'handsFreeVoiceEnabled', label: 'Hands-Free Typing' },
    { key: 'aiPredictionsEnabled', label: 'AI Predictions' },
    { key: 'aiWritingAssistEnabled', label: 'AI Writing Assist' },
    { key: 'smartWritingEnabled', label: 'Smart Replies' },
    { key: 'emojiSuggestionsEnabled', label: 'Emoji Suggestions' },
    { key: 'commaLongPressEnabled', label: 'Comma Long-Press' },
    { key: 'inlineCalculatorEnabled', label: 'Inline Calculator' },
    { key: 'textShortcutsEnabled', label: 'Text Shortcuts' },
    { key: 'spellCheckEnabled', label: 'Spell Check' },
    { key: 'autoCorrect', label: 'Auto-Correction' },
    { key: 'showSuggestions', label: 'Word Suggestions' },
    { key: 'showNumberRow', label: 'Number Row (1–0)' },
    { key: 'autoCapitalize', label: 'Auto-Capitalization' },
    { key: 'doubleSpacePeriod', label: 'Double-Space Period' },
    { key: 'autoSpaceAfterPunctuation', label: 'Auto-Space Punct.' },
    { key: 'showKeyPopup', label: 'Key Popup Preview' },
    { key: 'showAltHints', label: 'Alternate Hints' },
    { key: 'soundEnabled', label: 'Keystroke Sound' },
    { key: 'hapticEnabled', label: 'Haptic Feedback' },
    { key: 'swipeTypingEnabled', label: 'Glide Typing' },
    { key: 'cursorScrubEnabled', label: 'Spacebar Scrubbing' },
    { key: 'reduceMotionEnabled', label: 'Fast Typing Mode' },
    { key: 'incognitoMode', label: 'Incognito Mode' },
    { key: 'highContrast', label: 'High Contrast' },
    { key: 'toolbarCollapsed', label: 'Collapse Toolbar' },
  ];

  return (
    <div
      className="px-3 py-3 sm:px-4"
      style={{
        backgroundColor: theme.toolbarBg,
        borderBottom: `1px solid ${theme.toolbarBorder}`,
        color: theme.toolbarText,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b" style={{ borderColor: theme.toolbarBorder }}>
        <div className="flex items-center gap-1">
          {([
            { id: 'toggles', label: 'Toggles' },
            { id: 'gestures', label: 'Long-Press' },
            { id: 'layout', label: 'Layout & Size' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className="h-7 rounded-md px-2.5 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: section === tab.id ? theme.accentFace : 'rgba(128,128,128,0.14)',
                color: section === tab.id ? theme.accentText : theme.toolbarText,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {onOpenFullStudio && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullStudio();
              }}
              className="text-[11px] font-medium underline underline-offset-2 opacity-80 hover:opacity-100 cursor-pointer"
            >
              All Skins
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard settings"
            className="inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold cursor-pointer hover:opacity-90"
            style={{ backgroundColor: theme.accentFace, color: theme.accentText }}
          >
            <X className="h-3 w-3" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {section === 'toggles' && (
        <div className="studio-scroll mt-3 grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4">
          {toggleItems.map((item) => {
            const on = Boolean(settings[item.key]);
            return (
              <button
                key={item.key}
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => onUpdate(item.key, (!on) as KeyboardSettingsState[typeof item.key])}
                className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: on ? theme.accentFace : theme.keyFace,
                  color: on ? theme.accentText : theme.keyText,
                  border: `1px solid ${on ? theme.accentFace : theme.keyBorder}`,
                }}
              >
                <span className="truncate">{item.label}</span>
                <span className="shrink-0 font-mono text-[10px] opacity-85">{on ? 'ON' : 'OFF'}</span>
              </button>
            );
          })}
        </div>
      )}

      {section === 'gestures' && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold" style={{ color: theme.toolbarMuted }}>
              Long-Press Spacebar Action
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SPACE_LONG_PRESS_OPTIONS.map((opt) => {
                const active = settings.spaceLongPressAction === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate('spaceLongPressAction', opt.id)}
                    className="h-8 rounded-md px-2 text-[11px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? theme.accentFace : theme.keyFace,
                      color: active ? theme.accentText : theme.keyText,
                      border: `1px solid ${active ? theme.accentFace : theme.keyBorder}`,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold" style={{ color: theme.toolbarMuted }}>
              Long-Press Key to Open Settings
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SETTINGS_KEY_OPTIONS.map((opt) => {
                const active = settings.settingsLongPressKey === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate('settingsLongPressKey', opt.id)}
                    className="h-8 rounded-md px-2 text-[11px] font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? theme.accentFace : theme.keyFace,
                      color: active ? theme.accentText : theme.keyText,
                      border: `1px solid ${active ? theme.accentFace : theme.keyBorder}`,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[11px]">
                <span style={{ color: theme.toolbarMuted }}>Long-Press Delay</span>
                <span className="font-mono tabular-nums">{settings.longPressDelayMs} ms</span>
              </div>
              <input
                type="range"
                min={200}
                max={600}
                step={20}
                value={settings.longPressDelayMs}
                onChange={(e) => onUpdate('longPressDelayMs', Number(e.target.value))}
                className="studio-slider"
              />
            </div>
          </div>
        </div>
      )}

      {section === 'layout' && (
        <div className="mt-3 space-y-3">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold" style={{ color: theme.toolbarMuted }}>
              Keyboard Layout
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LAYOUT_OPTIONS.map((opt) => {
                const active = settings.layoutVariant === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate('layoutVariant', opt.id)}
                    className="h-8 rounded-md px-3 text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? theme.accentFace : theme.keyFace,
                      color: active ? theme.accentText : theme.keyText,
                      border: `1px solid ${active ? theme.accentFace : theme.keyBorder}`,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold" style={{ color: theme.toolbarMuted }}>
              Display Mode (Gboard / Samsung / SwiftKey)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DISPLAY_MODE_OPTIONS.map((opt) => {
                const active = settings.displayMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate('displayMode', opt.id)}
                    className="h-8 rounded-md px-3 text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: active ? theme.accentFace : theme.keyFace,
                      color: active ? theme.accentText : theme.keyText,
                      border: `1px solid ${active ? theme.accentFace : theme.keyBorder}`,
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span style={{ color: theme.toolbarMuted }}>Key Height</span>
              <span className="font-mono tabular-nums">{settings.keyHeightPx} px</span>
            </div>
            <input
              type="range"
              min={42}
              max={64}
              value={settings.keyHeightPx}
              onChange={(e) => onUpdate('keyHeightPx', Number(e.target.value))}
              className="studio-slider"
            />
          </div>
        </div>
      )}
    </div>
  );
}

const AI_ASSIST_MODES: Array<{ id: AiAssistMode; label: string }> = [
  { id: 'proofread', label: 'AI Proofread' },
  { id: 'fix_grammar', label: 'Fix Grammar' },
  { id: 'formal', label: 'Professional' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'confident', label: 'Confident' },
  { id: 'polite', label: 'Polite' },
  { id: 'witty', label: 'Witty' },
  { id: 'emojify', label: 'Emoji' },
  { id: 'casual', label: 'Casual' },
  { id: 'concise', label: 'Shorten' },
  { id: 'expand', label: 'Expand' },
  { id: 'summarize', label: 'Summarize' },
  { id: 'bullet', label: 'Bullets' },
];

const TRANSLATE_TARGETS = ['Spanish', 'French', 'German', 'Hindi', 'Portuguese', 'Japanese'];

export function WritingAssistPanel({
  theme,
  aiEnabled,
  aiLoading,
  aiError,
  sourcePreview,
  canUndo,
  onUndo,
  smartReplies,
  onApply,
  onApplyAi,
  onGenerateSmartReplies,
  onTranslateAi,
  onInsertTemplate,
  onClose,
}: {
  theme: KeyboardThemeSpec;
  aiEnabled: boolean;
  aiLoading: boolean;
  aiError: string | null;
  sourcePreview?: string;
  canUndo?: boolean;
  onUndo?: () => void;
  smartReplies: string[];
  onApply: (action: WritingAssistAction) => void;
  onApplyAi: (mode: AiAssistMode) => void;
  onGenerateSmartReplies: () => void;
  onTranslateAi: (lang: string) => void;
  onInsertTemplate: (text: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'ai' | 'offline' | 'translate'>(aiEnabled ? 'ai' : 'offline');
  const templates = [
    { label: 'On my way', text: "I'm on my way and will be there shortly." },
    { label: 'Follow up', text: 'Thanks for the update—I will follow up with you tomorrow.' },
    { label: 'Sign-off', text: '\n\nBest regards,\n' },
  ];

  return (
    <div
      className="px-3 py-3 sm:px-4"
      style={{
        backgroundColor: theme.toolbarBg,
        borderBottom: `1px solid ${theme.toolbarBorder}`,
        color: theme.toolbarText,
      }}
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {([
            { id: 'ai', label: 'AI Assist' },
            { id: 'offline', label: 'Offline Tones' },
            { id: 'translate', label: 'Translate' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium cursor-pointer"
              style={{
                backgroundColor: tab === item.id ? theme.accentFace : 'rgba(128,128,128,0.14)',
                color: tab === item.id ? theme.accentText : theme.toolbarText,
              }}
            >
              {item.id === 'ai' && <Sparkles className="h-3 w-3" />}
              {item.id === 'translate' && <Languages className="h-3 w-3" />}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {aiLoading && <Loader2 className="h-3.5 w-3.5 animate-spin opacity-80" />}
          {onUndo && (
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              aria-label="Undo last rewrite"
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium disabled:opacity-40 cursor-pointer"
              style={{
                backgroundColor: theme.keyFace,
                color: theme.keyText,
                border: `1px solid ${theme.keyBorder}`,
              }}
            >
              <Undo2 className="h-3 w-3" />
              <span>Undo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Writing Assist"
            className="inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold cursor-pointer hover:opacity-90"
            style={{ backgroundColor: theme.accentFace, color: theme.accentText }}
          >
            <X className="h-3 w-3" />
            <span>Close</span>
          </button>
        </div>
      </div>

      <div
        className="mb-2 rounded-lg border px-2.5 py-1.5 text-[11px]"
        style={{
          backgroundColor: theme.keyFace,
          borderColor: theme.keyBorder,
          color: sourcePreview?.trim() ? theme.keyText : theme.toolbarMuted,
        }}
      >
        <span className="mr-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-65">Reframing:</span>
        <span className="line-clamp-2">
          {sourcePreview?.trim() || 'Type or select text above to reframe into different tones'}
        </span>
      </div>

      {aiError && (
        <div className="mb-2 rounded-lg border border-red-500/35 bg-red-500/10 px-2.5 py-1.5 text-[11px] text-red-700">
          {aiError}
        </div>
      )}

      {tab === 'ai' && (
        <>
          {!aiEnabled ? (
            <p className="py-1.5 text-[11px]" style={{ color: theme.toolbarMuted }}>
              AI Writing Assist is turned off in Settings. Turn it on to rewrite, summarize, or generate smart replies.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {AI_ASSIST_MODES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => onApplyAi(opt.id)}
                  className="h-8 rounded-lg px-2.5 text-xs font-medium transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer"
                  style={{
                    backgroundColor: opt.id === 'proofread' ? theme.accentFace : theme.keyFace,
                    color: opt.id === 'proofread' ? theme.accentText : theme.keyText,
                    border: `1px solid ${opt.id === 'proofread' ? theme.accentFace : theme.keyBorder}`,
                  }}
                >
                  {opt.label}
                </button>
              ))}
              <button
                type="button"
                disabled={aiLoading}
                onClick={onGenerateSmartReplies}
                className="h-8 rounded-lg px-2.5 text-xs font-semibold transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor: 'rgba(128,128,128,0.18)',
                  color: theme.toolbarText,
                  border: `1px solid ${theme.toolbarBorder}`,
                }}
              >
                Smart Replies
              </button>
            </div>
          )}

          {smartReplies.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5 border-t pt-2.5" style={{ borderColor: theme.toolbarBorder }}>
              <span className="w-full text-[10px] font-semibold uppercase tracking-wide opacity-65">AI Smart Replies</span>
              {smartReplies.map((reply, idx) => (
                <button
                  key={`${idx}-${reply}`}
                  type="button"
                  onClick={() => onInsertTemplate(reply)}
                  className="rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: theme.keyFace,
                    color: theme.keyText,
                    border: `1px solid ${theme.accentFace}`,
                  }}
                >
                  {reply}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'offline' && (
        <div className="flex flex-wrap gap-1.5">
          {WRITING_ASSIST_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onApply(opt.id)}
              className="h-8 rounded-lg px-3 text-xs font-medium transition-opacity hover:opacity-85 cursor-pointer"
              style={{
                backgroundColor: opt.id === 'proofread' ? theme.accentFace : theme.keyFace,
                color: opt.id === 'proofread' ? theme.accentText : theme.keyText,
                border: `1px solid ${opt.id === 'proofread' ? theme.accentFace : theme.keyBorder}`,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {tab === 'translate' && (
        <>
          {!aiEnabled ? (
            <p className="py-1.5 text-[11px]" style={{ color: theme.toolbarMuted }}>
              Enable AI Writing Assist in Settings to translate text inline.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {TRANSLATE_TARGETS.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => onTranslateAi(lang)}
                  className="h-8 rounded-lg px-3 text-xs font-medium transition-opacity hover:opacity-85 disabled:opacity-50 cursor-pointer"
                  style={{
                    backgroundColor: theme.keyFace,
                    color: theme.keyText,
                    border: `1px solid ${theme.keyBorder}`,
                  }}
                >
                  → {lang}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t pt-2.5" style={{ borderColor: theme.toolbarBorder }}>
        <span className="text-[11px]" style={{ color: theme.toolbarMuted }}>Quick replies:</span>
        {templates.map((tpl) => (
          <button
            key={tpl.label}
            type="button"
            onClick={() => onInsertTemplate(tpl.text)}
            className="h-7 rounded-md px-2.5 text-[11px] font-medium cursor-pointer"
            style={{ backgroundColor: 'rgba(128,128,128,0.14)', color: theme.toolbarText }}
          >
            {tpl.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TextEditingPad({
  theme,
  onMoveCursor,
  onJumpEdge,
  onSelectAll,
  onCopy,
  onCut,
  onPaste,
  onUndo,
  onRedo,
  onClose,
}: {
  theme: KeyboardThemeSpec;
  onMoveCursor: (delta: number) => void;
  onJumpEdge: (edge: 'start' | 'end' | 'up' | 'down') => void;
  onSelectAll: () => void;
  onCopy: () => void;
  onCut: () => void;
  onPaste: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onClose: () => void;
}) {
  const btnStyle: React.CSSProperties = {
    backgroundColor: theme.keyFace,
    color: theme.keyText,
    border: `1px solid ${theme.keyBorder}`,
  };

  return (
    <div
      className="px-3 py-3 sm:px-4"
      style={{
        backgroundColor: theme.toolbarBg,
        borderBottom: `1px solid ${theme.toolbarBorder}`,
        color: theme.toolbarText,
      }}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold">Text Editing Pad (Gboard / Samsung Cursor Control)</span>
        <button type="button" onClick={onClose} aria-label="Close editing pad" className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75 cursor-pointer">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-12 gap-1.5">
        {/* Left: Home / End / Undo / Redo */}
        <div className="col-span-3 flex flex-col gap-1.5">
          <button type="button" onClick={() => onJumpEdge('start')} className="h-9 rounded-lg text-xs font-medium cursor-pointer" style={btnStyle}>Home</button>
          <button type="button" onClick={onUndo} className="flex h-9 items-center justify-center gap-1 rounded-lg text-xs font-medium cursor-pointer" style={btnStyle}>
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
          <button type="button" onClick={onSelectAll} className="h-9 rounded-lg text-xs font-medium cursor-pointer" style={btnStyle}>Select All</button>
        </div>

        {/* Center: D-Pad Arrows */}
        <div className="col-span-6 grid grid-cols-3 gap-1.5">
          <div />
          <button type="button" onClick={() => onJumpEdge('up')} aria-label="Cursor up" className="flex h-9 items-center justify-center rounded-lg cursor-pointer" style={btnStyle}>
            <ArrowUp className="h-4 w-4" />
          </button>
          <div />
          <button type="button" onClick={() => onMoveCursor(-1)} aria-label="Cursor left" className="flex h-9 items-center justify-center rounded-lg cursor-pointer" style={btnStyle}>
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onJumpEdge('down')} aria-label="Cursor down" className="flex h-9 items-center justify-center rounded-lg cursor-pointer" style={btnStyle}>
            <ArrowDown className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onMoveCursor(1)} aria-label="Cursor right" className="flex h-9 items-center justify-center rounded-lg cursor-pointer" style={btnStyle}>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => onMoveCursor(-5)} className="h-9 rounded-lg font-mono text-[11px] cursor-pointer" style={btnStyle}>−5</button>
          <button type="button" onClick={() => onJumpEdge('end')} className="h-9 rounded-lg text-xs font-medium cursor-pointer" style={btnStyle}>End</button>
          <button type="button" onClick={() => onMoveCursor(5)} className="h-9 rounded-lg font-mono text-[11px] cursor-pointer" style={btnStyle}>+5</button>
        </div>

        {/* Right: Cut / Copy / Paste / Redo */}
        <div className="col-span-3 flex flex-col gap-1.5">
          <button type="button" onClick={onCopy} className="flex h-9 items-center justify-center gap-1 rounded-lg text-xs font-medium cursor-pointer" style={btnStyle}>
            <ClipboardCopy className="h-3.5 w-3.5" /> Copy
          </button>
          <button type="button" onClick={onRedo} className="flex h-9 items-center justify-center gap-1 rounded-lg text-xs font-medium cursor-pointer" style={btnStyle}>
            <Redo2 className="h-3.5 w-3.5" /> Redo
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button type="button" onClick={onCut} aria-label="Cut" className="flex h-9 items-center justify-center rounded-lg cursor-pointer" style={btnStyle}>
              <Scissors className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={onPaste} aria-label="Paste" className="flex h-9 items-center justify-center rounded-lg cursor-pointer" style={btnStyle}>
              <ClipboardPaste className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const MEDIA_ANIM_CLASS: Record<NonNullable<MediaItem['animation']>, string> = {
  bounce: 'animate-tc-bounce',
  pulse: 'animate-tc-pulse',
  wiggle: 'animate-tc-wiggle',
  float: 'animate-tc-float',
  pop: 'animate-tc-pop',
};

const STICKER_PACKS = ['All', 'Reactions', 'Mood', 'Desi Vibes', 'Daily', 'TypeCraft', 'Custom'] as const;

export function EmojiKaomojiPanel({
  theme,
  recentEmojis,
  onPick,
  onClose,
  onBackspace,
  onPickMedia,
  customMedia = [],
  recentMedia = [],
  onAddCustomMedia,
  onDeleteCustomMedia,
  variant = 'drawer',
  minHeightPx,
}: {
  theme: KeyboardThemeSpec;
  recentEmojis: string[];
  onPick: (text: string, isEmoji?: boolean) => void;
  onClose: () => void;
  onBackspace?: () => void;
  onPickMedia?: (item: MediaItem) => void;
  customMedia?: MediaItem[];
  recentMedia?: MediaItem[];
  onAddCustomMedia?: (item: MediaItem) => void;
  onDeleteCustomMedia?: (id: string) => void;
  variant?: 'inPlace' | 'drawer';
  minHeightPx?: number;
}) {
  const [tab, setTab] = useState<'emoji' | 'gif' | 'sticker' | 'kaomoji' | 'symbols'>('emoji');
  const [category, setCategory] = useState<EmojiCategoryId>('smileys');
  const [stickerPack, setStickerPack] = useState<(typeof STICKER_PACKS)[number]>('All');
  const [query, setQuery] = useState('');
  const [skinTone, setSkinTone] = useState('');
  const [remoteMedia, setRemoteMedia] = useState<MediaItem[]>([]);
  const [remoteSource, setRemoteSource] = useState<'local' | 'tenor' | 'giphy'>('local');
  const [apiStatus, setApiStatus] = useState<{
    checked: boolean;
    configured: boolean;
    provider: 'tenor' | 'giphy' | 'builtin';
  }>({ checked: false, configured: false, provider: 'builtin' });
  const [mediaSuggestions, setMediaSuggestions] = useState<string[]>([]);
  const [showRecentMedia, setShowRecentMedia] = useState(false);
  const [mediaLoading, setMediaLoading] = useState(false);

  // Add custom GIF / Sticker inline form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTags, setNewTags] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newFileData, setNewFileData] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (tab !== 'gif' && tab !== 'sticker') return;
    if (apiStatus.checked) return;
    const controller = new AbortController();
    fetch('/api/media/status', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean; provider?: 'tenor' | 'giphy' | 'builtin' } | null) => {
        if (!data) {
          setApiStatus({ checked: true, configured: false, provider: 'builtin' });
          return;
        }
        setApiStatus({
          checked: true,
          configured: Boolean(data.configured),
          provider: data.provider ?? 'builtin',
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus({ checked: true, configured: false, provider: 'builtin' });
        }
      });
    return () => controller.abort();
  }, [tab, apiStatus.checked]);

  useEffect(() => {
    if (tab !== 'gif' && tab !== 'sticker') return;
    const trimmed = query.trim();
    if (!trimmed) {
      setMediaSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/media/suggestions?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        if (!res.ok) {
          setMediaSuggestions(getMediaSuggestions(trimmed));
          return;
        }
        const data = (await res.json()) as { suggestions?: string[] };
        setMediaSuggestions(
          Array.isArray(data.suggestions) && data.suggestions.length > 0
            ? data.suggestions
            : getMediaSuggestions(trimmed),
        );
      } catch {
        if (!controller.signal.aborted) {
          setMediaSuggestions(getMediaSuggestions(trimmed));
        }
      }
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [tab, query]);

  useEffect(() => {
    if (tab !== 'gif' && tab !== 'sticker') return;
    if (showRecentMedia && !query.trim()) {
      setRemoteMedia([]);
      setMediaLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setMediaLoading(true);
      try {
        const params = new URLSearchParams({
          type: tab,
          q: query.trim(),
          limit: '24',
        });
        const res = await fetch(`/api/media/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          setRemoteMedia([]);
          setRemoteSource('local');
          return;
        }
        const data = (await res.json()) as {
          source?: 'local' | 'tenor' | 'giphy';
          items?: MediaItem[];
        };
        const safeItems = (Array.isArray(data.items) ? data.items : []).filter(
          (i) => isSafeMediaUrl(i.previewUrl ?? i.url),
        );
        setRemoteSource(data.source ?? 'local');
        setRemoteMedia(safeItems);
      } catch {
        if (!controller.signal.aborted) {
          setRemoteMedia([]);
          setRemoteSource('local');
        }
      } finally {
        if (!controller.signal.aborted) {
          setMediaLoading(false);
        }
      }
    }, 240);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [tab, query, showRecentMedia]);

  const filteredEmojis = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return FULL_EMOJI_CATALOG.filter(
        (e) =>
          e.name.includes(q) ||
          e.category.includes(q) ||
          e.keywords.some((k) => k.includes(q)),
      ).map((e) => applySkinTone(e, skinTone));
    }
    if (category === 'recent') {
      return recentEmojis;
    }
    return FULL_EMOJI_CATALOG.filter((e) => e.category === category).map((e) =>
      applySkinTone(e, skinTone),
    );
  }, [category, query, recentEmojis, skinTone]);

  const filteredMedia = useMemo(() => {
    if (tab !== 'gif' && tab !== 'sticker') return [];
    if (showRecentMedia && !query.trim()) {
      return recentMedia.filter((m) => m.type === tab);
    }
    const customMatching = customMedia.filter((m) => m.type === tab);
    const builtinList = tab === 'gif' ? BUILTIN_GIFS : BUILTIN_STICKERS;
    let combined = [...customMatching, ...builtinList];
    if (tab === 'sticker' && stickerPack !== 'All') {
      combined = combined.filter((item) =>
        stickerPack === 'Custom' ? Boolean(item.isCustom) : item.pack === stickerPack,
      );
    }
    const localMatches = filterMediaCatalog(combined, query);
    return remoteMedia.length > 0
      ? [
          ...customMatching.filter((m) => filterMediaCatalog([m], query).length > 0),
          ...remoteMedia,
          ...localMatches.filter((m) => !m.isCustom),
        ]
      : localMatches;
  }, [tab, customMedia, recentMedia, showRecentMedia, stickerPack, query, remoteMedia]);

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(gif|png|webp|jpeg|jpg)$/i.test(file.type)) {
      setAddError('Choose a GIF, PNG, WebP, or JPG image.');
      return;
    }
    if (file.size > 1_500_000) {
      setAddError('Image must be under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeMediaUrl(reader.result)) {
        setNewFileData(reader.result);
        setNewFileName(file.name);
        if (!newTitle.trim()) {
          setNewTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 28));
        }
      } else {
        setAddError('Could not read image file.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitCustomMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if ((tab !== 'gif' && tab !== 'sticker') || !onAddCustomMedia) return;
    setAddError(null);
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) {
      setAddError('Enter a short title.');
      return;
    }
    const sourceUrl = (newFileData ?? newUrl.trim()) || '';
    if (!sourceUrl) {
      setAddError('Upload an image/GIF or paste an https:// URL.');
      return;
    }
    if (!isSafeMediaUrl(sourceUrl)) {
      setAddError('Use a valid https:// image URL or supported file upload.');
      return;
    }
    const tags = newTags
      .split(/[,\s]+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 8);
    const created: MediaItem = {
      id: `custom_${tab}_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      type: tab,
      title: cleanTitle,
      tags: tags.length > 0 ? tags : [cleanTitle.toLowerCase()],
      url: sourceUrl,
      previewUrl: sourceUrl,
      pack: tab === 'sticker' ? 'Custom' : undefined,
      isCustom: true,
      source: 'custom',
    };
    onAddCustomMedia(created);
    setNewTitle('');
    setNewTags('');
    setNewUrl('');
    setNewFileData(null);
    setNewFileName('');
    setShowAddForm(false);
    setQuery('');
    if (tab === 'sticker') setStickerPack('All');
  };

  const isInPlace = variant === 'inPlace';
  const isMediaTab = tab === 'gif' || tab === 'sticker';
  const quickTags = isMediaTab
    ? query.trim() && mediaSuggestions.length > 0
      ? mediaSuggestions
      : MEDIA_QUICK_TAGS
    : ['love', 'laugh', 'india', 'fire', 'party', 'sad', 'food', 'ok'];
  const providerLabel = apiStatus.configured
    ? `Live · ${apiStatus.provider === 'tenor' ? 'Tenor' : 'Giphy'}`
    : 'Built-in';

  return (
    <div
      className={isInPlace ? 'flex w-full flex-col gap-2' : 'px-3 py-2.5 sm:px-4'}
      style={
        isInPlace
          ? {
              height: minHeightPx ? `${minHeightPx}px` : '278px',
              color: theme.toolbarText,
            }
          : {
              backgroundColor: theme.toolbarBg,
              borderBottom: `1px solid ${theme.toolbarBorder}`,
              color: theme.toolbarText,
            }
      }
      role="region"
      aria-label="Emoji, GIF, and stickers palette"
    >
      {/* Top Search & Mode Strip */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-1.5">
        <div className="studio-scroll flex items-center gap-1 overflow-x-auto">
          {([
            { id: 'emoji', label: 'Emoji' },
            { id: 'gif', label: 'GIF' },
            { id: 'sticker', label: 'Stickers' },
            { id: 'kaomoji', label: 'Kaomoji' },
            { id: 'symbols', label: 'Symbols' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setShowAddForm(false);
                setShowRecentMedia(false);
                setAddError(null);
              }}
              className="h-7 shrink-0 rounded-md px-2.5 text-[11px] font-medium cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: tab === t.id ? theme.accentFace : 'rgba(128,128,128,0.14)',
                color: tab === t.id ? theme.accentText : theme.toolbarText,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {(tab === 'emoji' || isMediaTab) && (
          <div className="relative min-w-[130px] flex-1 max-w-[260px]">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-55" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.trim()) setShowRecentMedia(false);
              }}
              onKeyDown={(e) => e.stopPropagation()}
              placeholder={
                tab === 'gif'
                  ? 'Search GIFs...'
                  : tab === 'sticker'
                    ? 'Search stickers...'
                    : `Search ${FULL_EMOJI_CATALOG.length} emojis...`
              }
              aria-label={`Search ${tab}`}
              className="h-7 w-full rounded-lg border pl-7 pr-6 text-[11px] focus:outline-none"
              style={{
                backgroundColor: theme.keyFace,
                color: theme.keyText,
                borderColor: theme.toolbarBorder,
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full opacity-65 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        {isMediaTab && onAddCustomMedia && (
          <button
            type="button"
            onClick={() => {
              setShowAddForm((prev) => !prev);
              setAddError(null);
            }}
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: showAddForm ? theme.keyFace : theme.accentFace,
              color: showAddForm ? theme.keyText : theme.accentText,
              border: `1px solid ${showAddForm ? theme.keyBorder : theme.accentFace}`,
            }}
          >
            {showAddForm ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            <span>{showAddForm ? 'Cancel' : `Add ${tab === 'gif' ? 'GIF' : 'Sticker'}`}</span>
          </button>
        )}

        {tab === 'emoji' && (
          <div
            className="hidden shrink-0 items-center gap-0.5 rounded-lg px-1 py-0.5 sm:flex"
            style={{ backgroundColor: 'rgba(128,128,128,0.1)' }}
            aria-label="Skin tone selector"
          >
            {SKIN_TONES.map((tone) => {
              const active = skinTone === tone.modifier;
              return (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => setSkinTone(tone.modifier)}
                  title={`Skin tone: ${tone.label}`}
                  aria-label={`Skin tone ${tone.label}`}
                  className="flex h-6 w-6 items-center justify-center rounded text-sm transition-transform hover:scale-110 cursor-pointer"
                  style={{
                    backgroundColor: active ? `${theme.accentFace}30` : 'transparent',
                  }}
                >
                  {tone.sample}
                </button>
              );
            })}
          </div>
        )}

        {!isInPlace && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close emoji panel"
            className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold cursor-pointer hover:opacity-90"
            style={{ backgroundColor: theme.accentFace, color: theme.accentText }}
          >
            <span>Done</span>
          </button>
        )}
      </div>

      {/* Quick Search Tags / Gboard Autocomplete Suggestions */}
      {(tab === 'emoji' || (isMediaTab && !showAddForm)) && (
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="studio-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0.5">
            {isMediaTab && !query.trim() && (
              <button
                type="button"
                onClick={() => setShowRecentMedia((r) => !r)}
                className="shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: showRecentMedia ? theme.accentFace : theme.keyFace,
                  color: showRecentMedia ? theme.accentText : theme.toolbarMuted,
                  border: `1px solid ${showRecentMedia ? theme.accentFace : theme.keyBorder}`,
                }}
              >
                Recent
              </button>
            )}
            {quickTags.map((tag) => {
              const active = !showRecentMedia && query.trim().toLowerCase() === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setShowRecentMedia(false);
                    setQuery(active ? '' : tag);
                  }}
                  className="shrink-0 rounded-md px-2 py-0.5 text-[10px] font-medium cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.accentFace : theme.keyFace,
                    color: active ? theme.accentText : theme.toolbarMuted,
                    border: `1px solid ${active ? theme.accentFace : theme.keyBorder}`,
                  }}
                >
                  {tag}
                </button>
              );
            })}
          </div>
          {isMediaTab && mediaLoading ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin opacity-65" />
          ) : (
            <span className="shrink-0 text-[10px]" style={{ color: theme.toolbarMuted }}>
              {tab === 'emoji'
                ? query.trim()
                  ? `${filteredEmojis.length} found`
                  : ''
                : showRecentMedia && !query.trim()
                  ? `${filteredMedia.length} recent`
                  : remoteSource !== 'local'
                    ? `${filteredMedia.length} · Live ${remoteSource === 'tenor' ? 'Tenor' : 'Giphy'}`
                    : `${filteredMedia.length} · ${providerLabel}`}
            </span>
          )}
        </div>
      )}

      {/* Main Scrollable Grid or Inline Add Form */}
      <div className={isInPlace ? 'studio-scroll min-h-0 flex-1 overflow-y-auto pr-0.5' : ''}>
        {tab === 'emoji' && (
          <>
            {!isInPlace && !query && (
              <div className="studio-scroll mb-2 flex items-center gap-0.5 overflow-x-auto pb-0.5">
                {EMOJI_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      title={cat.label}
                      aria-label={cat.label}
                      className="flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-medium cursor-pointer"
                      style={{
                        backgroundColor: active ? `${theme.accentFace}24` : 'transparent',
                        color: active ? theme.accentFace : theme.toolbarMuted,
                        borderBottom: active ? `2px solid ${theme.accentFace}` : '2px solid transparent',
                      }}
                    >
                      <span className="text-sm">{cat.icon}</span>
                      <span className="hidden md:inline">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {filteredEmojis.length === 0 ? (
              <p className="py-8 text-center text-[11px]" style={{ color: theme.toolbarMuted }}>
                {category === 'recent' ? 'Tap any emoji to save it here in Recents.' : 'No matching emoji found.'}
              </p>
            ) : (
              <div
                className={`grid grid-cols-8 gap-1 sm:grid-cols-10 md:grid-cols-12 ${
                  isInPlace ? '' : 'studio-scroll max-h-52 overflow-y-auto pr-0.5'
                }`}
              >
                {filteredEmojis.map((em, idx) => (
                  <button
                    key={`${category}-${idx}-${em}`}
                    type="button"
                    onClick={() => onPick(em, true)}
                    className="flex h-9 items-center justify-center rounded-lg text-[21px] leading-none transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                    style={{ backgroundColor: 'rgba(128,128,128,0.08)' }}
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {isMediaTab && showAddForm && (
          <form
            onSubmit={handleSubmitCustomMedia}
            className="flex flex-col gap-2 rounded-xl border p-2.5"
            style={{ backgroundColor: theme.keyFace, borderColor: theme.keyBorder, color: theme.keyText }}
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder={`Title (e.g., ${tab === 'gif' ? 'Happy Dance' : 'My Logo'})`}
                className="h-8 rounded-lg border px-2.5 text-xs focus:outline-none"
                style={{ backgroundColor: theme.deckBg, borderColor: theme.toolbarBorder, color: theme.keyText }}
              />
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                onKeyDown={(e) => e.stopPropagation()}
                placeholder="Tags (comma separated: love, funny)"
                className="h-8 rounded-lg border px-2.5 text-xs focus:outline-none"
                style={{ backgroundColor: theme.deckBg, borderColor: theme.toolbarBorder, color: theme.keyText }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/gif,image/png,image/webp,image/jpeg"
                onChange={handleFilePicked}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold cursor-pointer"
                style={{ backgroundColor: theme.modifierFace, borderColor: theme.keyBorder, color: theme.modifierText }}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{newFileName ? 'Change File' : 'Upload GIF / Image'}</span>
              </button>

              {newFileName ? (
                <span className="min-w-0 flex-1 truncate text-[11px]" style={{ color: theme.toolbarMuted }}>
                  {newFileName}
                </span>
              ) : (
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  onKeyDown={(e) => e.stopPropagation()}
                  placeholder="Or paste https:// GIF / sticker URL..."
                  className="h-8 min-w-[160px] flex-1 rounded-lg border px-2.5 text-xs focus:outline-none"
                  style={{ backgroundColor: theme.deckBg, borderColor: theme.toolbarBorder, color: theme.keyText }}
                />
              )}

              <button
                type="submit"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-3 text-[11px] font-semibold cursor-pointer"
                style={{ backgroundColor: theme.accentFace, color: theme.accentText }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
            </div>

            {addError && <p className="text-[11px] font-medium text-red-600">{addError}</p>}
          </form>
        )}

        {isMediaTab && !showAddForm && (
          <>
            {filteredMedia.length === 0 ? (
              <p className="py-8 text-center text-[11px]" style={{ color: theme.toolbarMuted }}>
                {showRecentMedia && !query.trim()
                  ? `No recent ${tab === 'gif' ? 'GIFs' : 'stickers'} yet. Tap any item to keep it here.`
                  : `No matching ${tab === 'gif' ? 'GIFs' : 'stickers'} found. Try another keyword or tap Add.`}
              </p>
            ) : tab === 'gif' ? (
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 md:grid-cols-6">
                {filteredMedia.map((item) => {
                  const hasSafeImg = isSafeMediaUrl(item.previewUrl ?? item.url);
                  const animClass = item.animation ? MEDIA_ANIM_CLASS[item.animation] : '';
                  return (
                    <div key={item.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => {
                          if (onPickMedia) onPickMedia(item);
                          else onPick(`[GIF: ${item.title}]`, false);
                        }}
                        className="relative flex h-[72px] w-full flex-col items-center justify-center overflow-hidden rounded-xl border p-1.5 text-center transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer"
                        style={{
                          backgroundColor: item.bg ?? theme.keyFace,
                          borderColor: item.accent ? `${item.accent}55` : theme.keyBorder,
                        }}
                        title={item.title}
                      >
                        {hasSafeImg ? (
                          <img
                            src={item.previewUrl ?? item.url}
                            alt={item.title}
                            loading="lazy"
                            className="h-full w-full rounded-lg object-cover"
                          />
                        ) : (
                          <>
                            <span className={`text-2xl leading-none ${animClass}`}>{item.emoji ?? '🎞️'}</span>
                            <span
                              className="mt-1 truncate px-1 text-[10px] font-extrabold tracking-wide"
                              style={{ color: item.accent ?? theme.keyText }}
                            >
                              {item.caption ?? item.title}
                            </span>
                          </>
                        )}
                        <span
                          aria-hidden="true"
                          className="absolute left-1 top-1 rounded bg-black/65 px-1 py-px text-[8px] font-bold text-white"
                        >
                          GIF
                        </span>
                      </button>
                      {item.isCustom && onDeleteCustomMedia && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCustomMedia(item.id);
                          }}
                          aria-label={`Remove ${item.title}`}
                          className="absolute right-1 top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-black/70 text-white opacity-85 hover:opacity-100 cursor-pointer"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 md:grid-cols-8">
                {filteredMedia.map((item) => {
                  const hasSafeImg = isSafeMediaUrl(item.previewUrl ?? item.url);
                  const animClass = item.animation ? MEDIA_ANIM_CLASS[item.animation] : '';
                  return (
                    <div key={item.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => {
                          if (onPickMedia) onPickMedia(item);
                          else onPick(`[Sticker: ${item.title}]`, false);
                        }}
                        className="flex h-[72px] w-full flex-col items-center justify-center rounded-2xl border-2 p-1 text-center shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                        style={{
                          backgroundColor: item.bg ?? theme.keyFace,
                          borderColor: '#FFFFFF',
                          boxShadow: `0 2px 6px rgba(0,0,0,0.12), inset 0 0 0 1px ${item.accent ? `${item.accent}35` : theme.keyBorder}`,
                        }}
                        title={item.title}
                      >
                        {hasSafeImg ? (
                          <img
                            src={item.previewUrl ?? item.url}
                            alt={item.title}
                            loading="lazy"
                            className="h-12 w-12 rounded-lg object-contain"
                          />
                        ) : (
                          <>
                            <span className={`text-[28px] leading-none ${animClass}`}>{item.emoji ?? '✨'}</span>
                            <span
                              className="mt-0.5 max-w-full truncate px-1 text-[9px] font-extrabold tracking-tight"
                              style={{ color: item.accent ?? theme.keyText }}
                            >
                              {item.caption ?? item.title}
                            </span>
                          </>
                        )}
                      </button>
                      {item.isCustom && onDeleteCustomMedia && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCustomMedia(item.id);
                          }}
                          aria-label={`Remove ${item.title}`}
                          className="absolute right-1 top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-black/70 text-white opacity-85 hover:opacity-100 cursor-pointer"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === 'kaomoji' && (
          <div className={`grid grid-cols-2 gap-1.5 sm:grid-cols-4 ${isInPlace ? '' : 'studio-scroll max-h-48 overflow-y-auto'}`}>
            {KAOMOJI_LIST.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onPick(k, false)}
                className="h-9 truncate rounded-lg px-2 text-xs font-medium cursor-pointer"
                style={{ backgroundColor: theme.keyFace, color: theme.keyText, border: `1px solid ${theme.keyBorder}` }}
              >
                {k}
              </button>
            ))}
          </div>
        )}

        {tab === 'symbols' && (
          <div className={`grid grid-cols-8 gap-1 sm:grid-cols-10 ${isInPlace ? '' : 'studio-scroll max-h-48 overflow-y-auto'}`}>
            {FANCY_SYMBOLS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => onPick(sym, false)}
                className="flex h-9 items-center justify-center rounded-lg text-base font-medium cursor-pointer"
                style={{ backgroundColor: theme.keyFace, color: theme.keyText, border: `1px solid ${theme.keyBorder}` }}
              >
                {sym}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Samsung-Style Bottom Bar: ABC | Category / Pack Tabs | Backspace */}
      {isInPlace && (
        <div
          className="flex shrink-0 items-center gap-1.5 border-t pt-2"
          style={{ borderColor: theme.toolbarBorder }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Return to letters keyboard"
            className="flex h-10 shrink-0 items-center justify-center rounded-lg px-3.5 text-xs font-bold tracking-wide transition-transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: theme.modifierFace,
              color: theme.modifierText,
              border: `1px solid ${theme.keyBorder}`,
              boxShadow: `0 2px 0 0 ${theme.modifierBevel}`,
            }}
          >
            ABC
          </button>

          <div className="studio-scroll flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto px-0.5">
            {tab === 'sticker' ? (
              STICKER_PACKS.map((pack) => {
                const active = stickerPack === pack && !query;
                return (
                  <button
                    key={pack}
                    type="button"
                    onClick={() => {
                      setStickerPack(pack);
                      setQuery('');
                      setShowAddForm(false);
                    }}
                    className="flex h-9 shrink-0 items-center justify-center rounded-lg px-2.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? `${theme.accentFace}22` : 'transparent',
                      color: active ? theme.accentFace : theme.toolbarMuted,
                      borderBottom: active ? `2.5px solid ${theme.accentFace}` : '2.5px solid transparent',
                    }}
                  >
                    {pack}
                  </button>
                );
              })
            ) : tab === 'gif' ? (
              ['Recent', 'Trending', 'Reactions', 'Happy', 'Love', 'Funny', 'Party', 'India', 'Thanks', 'Work', 'Sleep'].map((label) => {
                const isRecentTab = label === 'Recent';
                const target = label === 'Trending' || isRecentTab ? '' : label.toLowerCase();
                const active = isRecentTab
                  ? showRecentMedia && !query.trim()
                  : !showRecentMedia && query.trim().toLowerCase() === target;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      if (isRecentTab) {
                        setShowRecentMedia(true);
                        setQuery('');
                      } else {
                        setShowRecentMedia(false);
                        setQuery(target);
                      }
                      setShowAddForm(false);
                    }}
                    className="flex h-9 shrink-0 items-center justify-center rounded-lg px-2.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? `${theme.accentFace}22` : 'transparent',
                      color: active ? theme.accentFace : theme.toolbarMuted,
                      borderBottom: active ? `2.5px solid ${theme.accentFace}` : '2.5px solid transparent',
                    }}
                  >
                    {label}
                  </button>
                );
              })
            ) : (
              EMOJI_CATEGORIES.map((cat) => {
                const active = tab === 'emoji' && !query && category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setTab('emoji');
                      setQuery('');
                      setCategory(cat.id);
                    }}
                    title={cat.label}
                    aria-label={cat.label}
                    aria-pressed={active}
                    className="flex h-10 min-w-9 shrink-0 flex-1 items-center justify-center rounded-lg text-[18px] transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? `${theme.accentFace}22` : 'transparent',
                      borderBottom: active ? `2.5px solid ${theme.accentFace}` : '2.5px solid transparent',
                    }}
                  >
                    {cat.icon}
                  </button>
                );
              })
            )}
          </div>

          {onBackspace && (
            <button
              type="button"
              onClick={onBackspace}
              aria-label="Backspace"
              className="flex h-10 w-11 shrink-0 items-center justify-center rounded-lg transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: theme.modifierFace,
                color: theme.modifierText,
                border: `1px solid ${theme.keyBorder}`,
                boxShadow: `0 2px 0 0 ${theme.modifierBevel}`,
              }}
            >
              <Delete className="h-4.5 w-4.5" strokeWidth={1.9} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function PinnedClipboardPanel({
  theme,
  items,
  incognitoMode,
  onPaste,
  onTogglePin,
  onDelete,
  onClearUnpinned,
  onClose,
}: {
  theme: KeyboardThemeSpec;
  items: ClipboardItem[];
  incognitoMode: boolean;
  onPaste: (text: string) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  onClearUnpinned: () => void;
  onClose: () => void;
}) {
  const sorted = [...items].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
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
          Clipboard Manager ({items.length}/15){incognitoMode ? ' · Incognito paused' : ''}
        </span>
        <div className="flex items-center gap-2">
          {items.some((i) => !i.pinned) && (
            <button type="button" onClick={onClearUnpinned} className="text-xs underline-offset-2 hover:underline cursor-pointer" style={{ color: theme.toolbarMuted }}>
              Clear unpinned
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close clipboard" className="flex h-6 w-6 items-center justify-center rounded hover:opacity-75 cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="py-2 text-xs" style={{ color: theme.toolbarMuted }}>
          Copy text from the playground above to store &amp; pin snippets here.
        </p>
      ) : (
        <div className="studio-scroll flex max-h-40 flex-col gap-1.5 overflow-y-auto pr-1">
          {sorted.map((clip) => (
            <div
              key={clip.id}
              className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5"
              style={{ backgroundColor: theme.keyFace, color: theme.keyText, border: `1px solid ${clip.pinned ? theme.accentFace : theme.keyBorder}` }}
            >
              <button type="button" onClick={() => onPaste(clip.text)} className="min-w-0 flex-1 truncate text-left text-xs cursor-pointer">
                {clip.text}
              </button>
              <button type="button" onClick={() => onTogglePin(clip.id)} aria-label={clip.pinned ? 'Unpin clip' : 'Pin clip'} className="flex h-6 w-6 shrink-0 items-center justify-center rounded opacity-80 hover:opacity-100 cursor-pointer" style={{ color: clip.pinned ? theme.accentFace : theme.keyText }}>
                {clip.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
              </button>
              <button type="button" onClick={() => onDelete(clip.id)} aria-label="Delete clip" className="flex h-6 w-6 shrink-0 items-center justify-center rounded opacity-70 hover:opacity-100 cursor-pointer">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
