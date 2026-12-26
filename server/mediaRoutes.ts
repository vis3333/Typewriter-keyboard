import { Router, Request, Response } from 'express';

export type MediaKind = 'gif' | 'sticker';

export interface RemoteMediaItem {
  id: string;
  type: MediaKind;
  title: string;
  tags: string[];
  url: string;
  previewUrl: string;
  source: 'tenor' | 'giphy';
}

const ALLOWED_MEDIA_HOST_SUFFIXES = [
  '.tenor.com',
  '.tenor.googleapis.com',
  '.giphy.com',
];

const ALLOWED_EXACT_HOSTS = new Set([
  'media.tenor.com',
  'tenor.com',
  'i.giphy.com',
  'media.giphy.com',
]);

function isAllowedRemoteMediaUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string' || !raw.trim()) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (ALLOWED_EXACT_HOSTS.has(host)) return true;
    return ALLOWED_MEDIA_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
  } catch {
    return false;
  }
}

function clampQuery(value: unknown, maxLen = 80): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function clampLimit(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 24;
  return Math.max(1, Math.min(36, Math.round(num)));
}

function sanitizeId(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string' && typeof raw !== 'number') return fallback;
  const cleaned = String(raw).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || fallback;
}

async function searchTenor(
  apiKey: string,
  kind: MediaKind,
  query: string,
  limit: number,
): Promise<RemoteMediaItem[]> {
  const base = query
    ? 'https://tenor.googleapis.com/v2/search'
    : 'https://tenor.googleapis.com/v2/featured';
  const params = new URLSearchParams({
    key: apiKey,
    client_key: 'typecraft_ime',
    limit: String(limit),
    contentfilter: 'medium',
    media_filter: kind === 'sticker' ? 'tinywebp,webp,tinygif,gif' : 'tinygif,gif',
  });
  if (query) params.set('q', query);
  if (kind === 'sticker') params.set('searchfilter', 'sticker');

  const res = await fetch(`${base}?${params.toString()}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Tenor search returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    results?: Array<{
      id?: string;
      content_description?: string;
      tags?: string[];
      media_formats?: Record<string, { url?: string }>;
    }>;
  };

  const results = Array.isArray(data.results) ? data.results : [];
  const items: RemoteMediaItem[] = [];
  for (let i = 0; i < results.length; i++) {
    const entry = results[i];
    const formats = entry?.media_formats ?? {};
    const fullUrl =
      formats.gif?.url ?? formats.webp?.url ?? formats.tinygif?.url ?? formats.tinywebp?.url;
    const previewUrl =
      formats.tinygif?.url ?? formats.tinywebp?.url ?? fullUrl;
    if (!isAllowedRemoteMediaUrl(fullUrl) || !isAllowedRemoteMediaUrl(previewUrl)) {
      continue;
    }
    const title = clampQuery(entry?.content_description, 64) || (kind === 'sticker' ? 'Sticker' : 'GIF');
    const tags = Array.isArray(entry?.tags)
      ? entry.tags.map((t) => clampQuery(t, 28).toLowerCase()).filter(Boolean).slice(0, 8)
      : [];
    items.push({
      id: `tenor_${sanitizeId(entry?.id, String(i))}`,
      type: kind,
      title,
      tags,
      url: fullUrl,
      previewUrl,
      source: 'tenor',
    });
  }
  return items;
}

async function searchGiphy(
  apiKey: string,
  kind: MediaKind,
  query: string,
  limit: number,
): Promise<RemoteMediaItem[]> {
  const bucket = kind === 'sticker' ? 'stickers' : 'gifs';
  const base = query
    ? `https://api.giphy.com/v1/${bucket}/search`
    : `https://api.giphy.com/v1/${bucket}/trending`;
  const params = new URLSearchParams({
    api_key: apiKey,
    limit: String(limit),
    rating: 'pg-13',
  });
  if (query) params.set('q', query);

  const res = await fetch(`${base}?${params.toString()}`, {
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Giphy search returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    data?: Array<{
      id?: string;
      title?: string;
      images?: Record<string, { url?: string }>;
    }>;
  };

  const results = Array.isArray(data.data) ? data.data : [];
  const items: RemoteMediaItem[] = [];
  for (let i = 0; i < results.length; i++) {
    const entry = results[i];
    const imgs = entry?.images ?? {};
    const fullUrl =
      imgs.downsized?.url ?? imgs.fixed_height?.url ?? imgs.original?.url;
    const previewUrl =
      imgs.fixed_width_small?.url ?? imgs.fixed_height_small?.url ?? fullUrl;
    if (!isAllowedRemoteMediaUrl(fullUrl) || !isAllowedRemoteMediaUrl(previewUrl)) {
      continue;
    }
    const title = clampQuery(entry?.title, 64) || (kind === 'sticker' ? 'Sticker' : 'GIF');
    const tags = title
      .toLowerCase()
      .split(/\s+/)
      .map((w) => w.replace(/[^a-z0-9]/g, ''))
      .filter((w) => w.length >= 2)
      .slice(0, 6);
    items.push({
      id: `giphy_${sanitizeId(entry?.id, String(i))}`,
      type: kind,
      title,
      tags,
      url: fullUrl,
      previewUrl,
      source: 'giphy',
    });
  }
  return items;
}

const DEFAULT_TRENDING_TERMS = [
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
  'good morning',
  'good night',
  'birthday',
];

async function fetchTenorAutocomplete(apiKey: string, query: string): Promise<string[]> {
  const params = new URLSearchParams({
    key: apiKey,
    client_key: 'typecraft_ime',
    q: query,
    limit: '8',
  });
  const res = await fetch(`https://tenor.googleapis.com/v2/autocomplete?${params.toString()}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: unknown[] };
  return (Array.isArray(data.results) ? data.results : [])
    .map((item) => clampQuery(item, 32).toLowerCase())
    .filter(Boolean)
    .slice(0, 8);
}

async function fetchTenorTrendingTerms(apiKey: string): Promise<string[]> {
  const params = new URLSearchParams({
    key: apiKey,
    client_key: 'typecraft_ime',
    limit: '12',
  });
  const res = await fetch(`https://tenor.googleapis.com/v2/trending_terms?${params.toString()}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: unknown[] };
  return (Array.isArray(data.results) ? data.results : [])
    .map((item) => clampQuery(item, 32).toLowerCase())
    .filter(Boolean)
    .slice(0, 12);
}

function getLocalSuggestions(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return DEFAULT_TRENDING_TERMS.slice(0, 8);
  const catalog = [
    ...DEFAULT_TRENDING_TERMS,
    'happy birthday',
    'thank you',
    'miss you',
    'love you',
    'well done',
    'thumbs up',
    'mind blown',
    'good luck',
    'cheers',
    'congrats',
    'on my way',
    'namaste',
    'chai time',
    'cricket',
    'diwali',
    'sorry',
    'hug',
    'clap',
    'cool',
    'dance',
    'sleep',
    'work',
    'typing',
    'facepalm',
  ];
  const unique = Array.from(new Set(catalog));
  return unique.filter((term) => term.includes(q)).slice(0, 8);
}

function getConfiguredProvider(): {
  configured: boolean;
  provider: 'tenor' | 'giphy' | 'builtin';
  supportsLiveSearch: boolean;
} {
  const tenorKey = process.env.TENOR_API_KEY?.trim();
  const giphyKey = process.env.GIPHY_API_KEY?.trim();
  if (tenorKey) {
    return { configured: true, provider: 'tenor', supportsLiveSearch: true };
  }
  if (giphyKey) {
    return { configured: true, provider: 'giphy', supportsLiveSearch: true };
  }
  return { configured: false, provider: 'builtin', supportsLiveSearch: false };
}

export function createMediaRouter(): Router {
  const router = Router();

  router.get('/status', (_req: Request, res: Response) => {
    res.json(getConfiguredProvider());
  });

  router.get('/trending-terms', async (_req: Request, res: Response) => {
    const tenorKey = process.env.TENOR_API_KEY?.trim();
    if (tenorKey) {
      try {
        const terms = await fetchTenorTrendingTerms(tenorKey);
        if (terms.length > 0) {
          res.json({ source: 'tenor', terms });
          return;
        }
      } catch {
        // Fall through to curated terms
      }
    }
    res.json({ source: 'local', terms: DEFAULT_TRENDING_TERMS });
  });

  router.get('/suggestions', async (req: Request, res: Response) => {
    const query = clampQuery(req.query.q, 40);
    const tenorKey = process.env.TENOR_API_KEY?.trim();
    if (tenorKey && query.length >= 2) {
      try {
        const suggestions = await fetchTenorAutocomplete(tenorKey, query);
        if (suggestions.length > 0) {
          res.json({ source: 'tenor', suggestions });
          return;
        }
      } catch {
        // Fall through to local curated suggestions
      }
    }
    res.json({ source: 'local', suggestions: getLocalSuggestions(query) });
  });

  router.get('/search', async (req: Request, res: Response) => {
    const rawType = typeof req.query.type === 'string' ? req.query.type.toLowerCase() : 'gif';
    const kind: MediaKind = rawType === 'sticker' ? 'sticker' : 'gif';
    const query = clampQuery(req.query.q);
    const limit = clampLimit(req.query.limit);

    const tenorKey = process.env.TENOR_API_KEY?.trim();
    const giphyKey = process.env.GIPHY_API_KEY?.trim();

    if (!tenorKey && !giphyKey) {
      res.json({ source: 'local', configured: false, items: [] });
      return;
    }

    try {
      if (tenorKey) {
        const items = await searchTenor(tenorKey, kind, query, limit);
        res.json({ source: 'tenor', configured: true, items });
        return;
      }
      if (giphyKey) {
        const items = await searchGiphy(giphyKey, kind, query, limit);
        res.json({ source: 'giphy', configured: true, items });
        return;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Media search unavailable';
      res.status(502).json({ source: 'local', configured: true, items: [], error: message });
    }
  });

  return router;
}
