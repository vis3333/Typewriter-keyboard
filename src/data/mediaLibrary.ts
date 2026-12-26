export type MediaItemType = 'gif' | 'sticker';

export type MediaAnimation = 'bounce' | 'pulse' | 'wiggle' | 'float' | 'pop';

export interface MediaItem {
  id: string;
  type: MediaItemType;
  title: string;
  tags: string[];
  /** Optional safe https:// URL or bounded data:image/*;base64, URI for uploaded/remote GIFs & stickers */
  url?: string;
  previewUrl?: string;
  emoji?: string;
  caption?: string;
  bg?: string;
  accent?: string;
  animation?: MediaAnimation;
  pack?: string;
  isCustom?: boolean;
  source?: 'builtin' | 'custom' | 'tenor' | 'giphy';
}

export const MEDIA_QUICK_TAGS = [
  'reactions',
  'happy',
  'love',
  'funny',
  'party',
  'sad',
  'thanks',
  'yes',
  'no',
  'india',
  'coffee',
  'work',
  'sleep',
];

const MEDIA_SYNONYMS: Record<string, string[]> = {
  reactions: ['funny', 'wow', 'ok', 'clap', 'yes', 'no', 'cool', 'facepalm'],
  happy: ['smile', 'dance', 'party', 'yay', 'star', 'good', 'vibe', 'rainbow'],
  'good morning': ['morning', 'coffee', 'chai', 'tea', 'sun', 'hi'],
  morning: ['coffee', 'chai', 'tea', 'hi', 'hello'],
  'good night': ['sleep', 'night', 'tired', 'bye'],
  'happy birthday': ['birthday', 'party', 'gift', 'celebrate'],
  'thank you': ['thanks', 'namaste', 'clap', 'respect', 'sparkle'],
  'miss you': ['miss', 'love', 'hug', 'heart'],
  'love you': ['love', 'heart', 'hug', 'cute'],
  'well done': ['clap', 'bravo', 'win', 'star', 'thumbs', 'good'],
  'thumbs up': ['ok', 'good', 'yes', 'nice', 'like'],
  'mind blown': ['wow', 'shock', 'crazy', 'mindblown'],
  'on my way': ['omw', 'ride', 'late', 'go'],
  cheers: ['party', 'celebrate', 'yay', 'win'],
  congrats: ['party', 'celebrate', 'clap', 'win', 'star'],
  lol: ['funny', 'laugh', 'rofl', 'cry'],
  lmao: ['funny', 'laugh', 'rofl'],
  rofl: ['funny', 'laugh', 'lol'],
  wtf: ['wow', 'shock', 'facepalm'],
  omg: ['wow', 'shock', 'facepalm'],
  bye: ['wave', 'sleep', 'night'],
  work: ['type', 'coding', 'keyboard', 'coffee', 'note'],
  hungry: ['food', 'biryani', 'pizza'],
  tea: ['chai', 'coffee', 'morning'],
  chai: ['tea', 'coffee', 'india', 'morning'],
};

const ALL_SUGGESTION_PHRASES = [
  'happy birthday',
  'good morning',
  'good night',
  'thank you',
  'love you',
  'miss you',
  'well done',
  'thumbs up',
  'mind blown',
  'on my way',
  'congrats',
  'reactions',
  'happy',
  'love',
  'funny',
  'party',
  'sad',
  'thanks',
  'yes',
  'no',
  'india',
  'namaste',
  'chai',
  'coffee',
  'cricket',
  'diwali',
  'work',
  'sleep',
  'cool',
  'sorry',
  'hug',
  'clap',
];

export function getMediaSuggestions(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return MEDIA_QUICK_TAGS.slice(0, 8);
  return ALL_SUGGESTION_PHRASES.filter((p) => p.includes(q)).slice(0, 8);
}

const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function isSafeMediaUrl(raw?: string): boolean {
  if (!raw || !raw.trim()) return false;
  const trimmed = raw.trim();
  if (SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed.length <= 2_200_000;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export const BUILTIN_GIFS: MediaItem[] = [
  { id: 'gif-rofl', type: 'gif', title: 'Can’t Stop Laughing', emoji: '🤣', caption: 'HAHA!', tags: ['funny', 'laugh', 'lol', 'rofl', 'comedy'], bg: '#FEF3C7', accent: '#D97706', animation: 'wiggle', source: 'builtin' },
  { id: 'gif-fire', type: 'gif', title: 'Pure Fire', emoji: '🔥', caption: 'LIT', tags: ['fire', 'hot', 'awesome', 'lit', 'wow'], bg: '#FEE2E2', accent: '#DC2626', animation: 'pulse', source: 'builtin' },
  { id: 'gif-party', type: 'gif', title: 'Party Time', emoji: '🎉', caption: 'WOO!', tags: ['party', 'celebrate', 'birthday', 'yay', 'congrats'], bg: '#F3E8FF', accent: '#7C3AED', animation: 'bounce', source: 'builtin' },
  { id: 'gif-love', type: 'gif', title: 'Sending Love', emoji: '🥰', caption: 'LOVE U', tags: ['love', 'heart', 'cute', 'crush', 'miss'], bg: '#FCE7F3', accent: '#DB2777', animation: 'pulse', source: 'builtin' },
  { id: 'gif-mindblown', type: 'gif', title: 'Mind Blown', emoji: '🤯', caption: 'WHOA!', tags: ['wow', 'shock', 'mindblown', 'crazy', 'no way'], bg: '#E0F2FE', accent: '#0284C7', animation: 'pop', source: 'builtin' },
  { id: 'gif-clap', type: 'gif', title: 'Slow Clap', emoji: '👏', caption: 'BRAVO', tags: ['clap', 'bravo', 'thanks', 'respect', 'gg'], bg: '#DCFCE7', accent: '#16A34A', animation: 'bounce', source: 'builtin' },
  { id: 'gif-cry', type: 'gif', title: 'Tears of Joy', emoji: '😭', caption: 'DEAD', tags: ['funny', 'cry', 'sad', 'emotional', 'lol'], bg: '#DBEAFE', accent: '#2563EB', animation: 'wiggle', source: 'builtin' },
  { id: 'gif-namaste', type: 'gif', title: 'Namaste India', emoji: '🙏', caption: 'NAMASTE', tags: ['india', 'namaste', 'hi', 'hello', 'thanks', 'respect'], bg: '#FFEDD5', accent: '#EA580C', animation: 'pulse', source: 'builtin' },
  { id: 'gif-chai', type: 'gif', title: 'Chai Break', emoji: '☕', caption: 'CHAI TIME', tags: ['coffee', 'chai', 'tea', 'india', 'morning', 'break'], bg: '#FEF9C3', accent: '#92400E', animation: 'float', source: 'builtin' },
  { id: 'gif-yes', type: 'gif', title: 'Big Yes', emoji: '✅', caption: 'YES!!', tags: ['yes', 'ok', 'agree', 'done', 'good'], bg: '#D1FAE5', accent: '#059669', animation: 'pop', source: 'builtin' },
  { id: 'gif-no', type: 'gif', title: 'Nope', emoji: '🙅', caption: 'NOPE', tags: ['no', 'nope', 'stop', 'nah', 'funny'], bg: '#FFE4E6', accent: '#E11D48', animation: 'wiggle', source: 'builtin' },
  { id: 'gif-cool', type: 'gif', title: 'Too Cool', emoji: '😎', caption: 'COOL', tags: ['cool', 'swag', 'chill', 'boss', 'ok'], bg: '#E0E7FF', accent: '#4F46E5', animation: 'float', source: 'builtin' },
  { id: 'gif-dance', type: 'gif', title: 'Happy Dance', emoji: '💃', caption: 'VIBE', tags: ['dance', 'party', 'music', 'happy', 'vibe'], bg: '#FAE8FF', accent: '#C026D3', animation: 'bounce', source: 'builtin' },
  { id: 'gif-sorry', type: 'gif', title: 'My Bad', emoji: '😅', caption: 'SORRY!', tags: ['sorry', 'oops', 'late', 'funny', 'awkward'], bg: '#FEF3C7', accent: '#CA8A04', animation: 'wiggle', source: 'builtin' },
  { id: 'gif-think', type: 'gif', title: 'Hmm Thinking', emoji: '🤔', caption: 'HMMM', tags: ['think', 'hmm', 'question', 'wait', 'idea'], bg: '#F1F5F9', accent: '#475569', animation: 'float', source: 'builtin' },
  { id: 'gif-typing', type: 'gif', title: 'Clack Clack', emoji: '⌨️', caption: 'TYPING...', tags: ['type', 'work', 'coding', 'keyboard', 'coffee', 'fast'], bg: '#F5F5F4', accent: '#B92B27', animation: 'pulse', source: 'builtin' },
  { id: 'gif-wave', type: 'gif', title: 'Hello There', emoji: '👋', caption: 'HIYA!', tags: ['hi', 'hello', 'hey', 'welcome', 'bye'], bg: '#ECFEFF', accent: '#0891B2', animation: 'wiggle', source: 'builtin' },
  { id: 'gif-rocket', type: 'gif', title: 'Let’s Go', emoji: '🚀', caption: 'SHIP IT', tags: ['go', 'rocket', 'wow', 'launch', 'win', 'party'], bg: '#EDE9FE', accent: '#6D28D9', animation: 'float', source: 'builtin' },
  { id: 'gif-heart-eyes', type: 'gif', title: 'Obsessed', emoji: '😍', caption: 'AMAZING', tags: ['love', 'wow', 'pretty', 'food', 'cute'], bg: '#FFE4E6', accent: '#BE123C', animation: 'pop', source: 'builtin' },
  { id: 'gif-sleep', type: 'gif', title: 'Good Night', emoji: '😴', caption: 'ZZZ...', tags: ['sleep', 'night', 'tired', 'bye', 'good night'], bg: '#E0E7FF', accent: '#3730A3', animation: 'float', source: 'builtin' },
  { id: 'gif-india-flag', type: 'gif', title: 'Jai Hind', emoji: '🇮🇳', caption: 'INDIA!', tags: ['india', 'cricket', 'proud', 'win', 'party'], bg: '#FFEDD5', accent: '#15803D', animation: 'pulse', source: 'builtin' },
  { id: 'gif-facepalm', type: 'gif', title: 'Facepalm', emoji: '🤦', caption: 'OH NO', tags: ['facepalm', 'funny', 'fail', 'omg', 'smh'], bg: '#FEE2E2', accent: '#991B1B', animation: 'wiggle', source: 'builtin' },
  { id: 'gif-star', type: 'gif', title: 'Superstar', emoji: '🤩', caption: 'STAR!', tags: ['star', 'wow', 'amazing', 'thanks', 'fan'], bg: '#FEF9C3', accent: '#B45309', animation: 'pop', source: 'builtin' },
  { id: 'gif-hugs', type: 'gif', title: 'Big Hug', emoji: '🤗', caption: 'HUGS', tags: ['hug', 'love', 'care', 'miss', 'sweet'], bg: '#FCE7F3', accent: '#9D174D', animation: 'pulse', source: 'builtin' },
];

export const BUILTIN_STICKERS: MediaItem[] = [
  { id: 'stk-ok', type: 'sticker', title: 'OK Hand', emoji: '👌', caption: 'OK!', tags: ['ok', 'nice', 'yes', 'good'], bg: '#FEF9C3', accent: '#CA8A04', pack: 'Reactions', animation: 'pop', source: 'builtin' },
  { id: 'stk-thumbs', type: 'sticker', title: 'Thumbs Up', emoji: '👍', caption: 'NICE', tags: ['ok', 'good', 'yes', 'thanks', 'like'], bg: '#DCFCE7', accent: '#15803D', pack: 'Reactions', animation: 'bounce', source: 'builtin' },
  { id: 'stk-heart', type: 'sticker', title: 'Sparkle Heart', emoji: '💖', caption: 'LOVE', tags: ['love', 'heart', 'sweet', 'cute'], bg: '#FCE7F3', accent: '#DB2777', pack: 'Mood', animation: 'pulse', source: 'builtin' },
  { id: 'stk-100', type: 'sticker', title: '100 Percent', emoji: '💯', caption: 'FACTS', tags: ['wow', 'facts', 'fire', 'agree', 'true'], bg: '#FEE2E2', accent: '#DC2626', pack: 'Reactions', animation: 'pop', source: 'builtin' },
  { id: 'stk-namaste', type: 'sticker', title: 'Namaste', emoji: '🙏', caption: 'SHUKRIYA', tags: ['india', 'thanks', 'namaste', 'hi', 'please'], bg: '#FFEDD5', accent: '#EA580C', pack: 'Desi Vibes', animation: 'pulse', source: 'builtin' },
  { id: 'stk-chai', type: 'sticker', title: 'Cutting Chai', emoji: '☕', caption: 'CHAI?', tags: ['coffee', 'chai', 'tea', 'india', 'hi'], bg: '#FEF3C7', accent: '#92400E', pack: 'Desi Vibes', animation: 'float', source: 'builtin' },
  { id: 'stk-biryani', type: 'sticker', title: 'Biryani Time', emoji: '🍛', caption: 'HUNGRY', tags: ['food', 'india', 'biryani', 'dinner', 'yum'], bg: '#FFEDD5', accent: '#C2410C', pack: 'Desi Vibes', animation: 'bounce', source: 'builtin' },
  { id: 'stk-cricket', type: 'sticker', title: 'Sixer!', emoji: '🏏', caption: 'SIX!', tags: ['india', 'cricket', 'win', 'party', 'wow'], bg: '#E0F2FE', accent: '#0369A1', pack: 'Desi Vibes', animation: 'wiggle', source: 'builtin' },
  { id: 'stk-diya', type: 'sticker', title: 'Festive Diya', emoji: '🪔', caption: 'BLESSED', tags: ['india', 'diwali', 'party', 'love', 'festive'], bg: '#FEF3C7', accent: '#D97706', pack: 'Desi Vibes', animation: 'pulse', source: 'builtin' },
  { id: 'stk-lol', type: 'sticker', title: 'LOL', emoji: '😂', caption: 'LOL', tags: ['funny', 'laugh', 'lol', 'joke'], bg: '#FEF9C3', accent: '#A16207', pack: 'Reactions', animation: 'wiggle', source: 'builtin' },
  { id: 'stk-crown', type: 'sticker', title: 'Legend', emoji: '👑', caption: 'KING', tags: ['cool', 'boss', 'wow', 'win', 'party'], bg: '#F3E8FF', accent: '#7E22CE', pack: 'Mood', animation: 'float', source: 'builtin' },
  { id: 'stk-coffee', type: 'sticker', title: 'Need Coffee', emoji: '🧋', caption: 'SIP', tags: ['coffee', 'morning', 'tired', 'drink'], bg: '#F5F5F4', accent: '#78350F', pack: 'Daily', animation: 'float', source: 'builtin' },
  { id: 'stk-pizza', type: 'sticker', title: 'Pizza Night', emoji: '🍕', caption: 'SLICE', tags: ['food', 'party', 'hungry', 'yum'], bg: '#FEE2E2', accent: '#B91C1C', pack: 'Daily', animation: 'wiggle', source: 'builtin' },
  { id: 'stk-cat', type: 'sticker', title: 'Happy Cat', emoji: '😺', caption: 'MEOW', tags: ['cute', 'cat', 'hi', 'funny', 'love'], bg: '#ECFDF5', accent: '#047857', pack: 'Mood', animation: 'bounce', source: 'builtin' },
  { id: 'stk-ghost', type: 'sticker', title: 'Boo!', emoji: '👻', caption: 'BOO!', tags: ['funny', 'hi', 'cute', 'spooky'], bg: '#EEF2FF', accent: '#4338CA', pack: 'Mood', animation: 'float', source: 'builtin' },
  { id: 'stk-muscle', type: 'sticker', title: 'You Got This', emoji: '💪', caption: 'STRONG', tags: ['gym', 'power', 'ok', 'yes', 'hype'], bg: '#DBEAFE', accent: '#1D4ED8', pack: 'Reactions', animation: 'pop', source: 'builtin' },
  { id: 'stk-rainbow', type: 'sticker', title: 'Good Vibes', emoji: '🌈', caption: 'VIBES', tags: ['happy', 'love', 'hi', 'peace'], bg: '#F0FDF4', accent: '#16A34A', pack: 'Mood', animation: 'float', source: 'builtin' },
  { id: 'stk-sparkle', type: 'sticker', title: 'Fabulous', emoji: '✨', caption: 'SHINE', tags: ['wow', 'thanks', 'love', 'magic'], bg: '#FEFCE8', accent: '#CA8A04', pack: 'Mood', animation: 'pulse', source: 'builtin' },
  { id: 'stk-taco', type: 'sticker', title: 'OMW', emoji: '🛵', caption: 'OMW!', tags: ['hi', 'late', 'omw', 'india', 'ride'], bg: '#E0F2FE', accent: '#0284C7', pack: 'Daily', animation: 'wiggle', source: 'builtin' },
  { id: 'stk-gift', type: 'sticker', title: 'Surprise', emoji: '🎁', caption: 'FOR U', tags: ['party', 'birthday', 'gift', 'thanks', 'love'], bg: '#FAE8FF', accent: '#A21CAF', pack: 'Daily', animation: 'bounce', source: 'builtin' },
  { id: 'stk-music', type: 'sticker', title: 'Jamming', emoji: '🎧', caption: 'MUSIC', tags: ['music', 'chill', 'cool', 'party'], bg: '#F1F5F9', accent: '#334155', pack: 'Daily', animation: 'wiggle', source: 'builtin' },
  { id: 'stk-typewriter', type: 'sticker', title: 'Click Clack', emoji: '🖨️', caption: 'CLACK', tags: ['lets type', 'typecraft', 'vintage', 'keyboard', 'coffee'], bg: '#F8FAFC', accent: '#E63946', pack: "LET'S TYPE", animation: 'pop', source: 'builtin' },
  { id: 'stk-quill', type: 'sticker', title: 'Note It', emoji: '🖋️', caption: 'NOTED', tags: ['ok', 'thanks', 'note', 'lets type', 'typecraft'], bg: '#F5F6F8', accent: '#0F172A', pack: "LET'S TYPE", animation: 'float', source: 'builtin' },
  { id: 'stk-salute', type: 'sticker', title: 'Respect', emoji: '🫡', caption: 'BOSS', tags: ['ok', 'yes', 'thanks', 'respect', 'hi'], bg: '#ECFDF5', accent: '#0F766E', pack: 'Reactions', animation: 'pop', source: 'builtin' },
];

export function filterMediaCatalog(
  items: MediaItem[],
  query: string,
): MediaItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;

  const expanded = new Set<string>([q]);
  const directSynonyms = MEDIA_SYNONYMS[q];
  if (directSynonyms) {
    directSynonyms.forEach((s) => expanded.add(s));
  }
  const queryWords = q.split(/\s+/).filter((w) => w.length >= 2);
  for (const word of queryWords) {
    expanded.add(word);
    const syns = MEDIA_SYNONYMS[word];
    if (syns) syns.forEach((s) => expanded.add(s));
  }

  return items.filter((item) => {
    const titleL = item.title.toLowerCase();
    const captionL = item.caption?.toLowerCase() ?? '';
    const packL = item.pack?.toLowerCase() ?? '';
    for (const term of expanded) {
      if (
        titleL.includes(term) ||
        captionL.includes(term) ||
        packL.includes(term) ||
        (item.emoji && item.emoji.includes(term)) ||
        item.tags.some((tag) => tag.includes(term))
      ) {
        return true;
      }
    }
    return false;
  });
}
