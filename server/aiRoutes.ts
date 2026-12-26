import { Router, Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

const MODEL_ID = 'gemini-helium';
const MAX_INPUT_CHARS = 2400;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function clampText(value: unknown, maxLen = MAX_INPUT_CHARS): string {
  if (typeof value !== 'string') return '';
  return value.slice(0, maxLen).trim();
}

function extractJsonArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.map((v) => String(v).trim()).filter(Boolean).slice(0, 3);
    }
    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      const arr = obj.predictions ?? obj.replies ?? obj.suggestions ?? obj.items;
      if (Array.isArray(arr)) {
        return arr.map((v) => String(v).trim()).filter(Boolean).slice(0, 3);
      }
    }
  } catch {
    // Fall through to simple line split only on non-JSON format edge cases
  }
  return trimmed
    .split(/\n+/)
    .map((line) => line.replace(/^[-*\d.)\s"]+/, '').replace(/["']+$/, '').trim())
    .filter(Boolean)
    .slice(0, 3);
}

function handleAiError(res: Response, err: unknown, action: string): void {
  const status =
    typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 502;
  const message =
    err instanceof Error && err.message
      ? err.message
      : `AI ${action} request failed`;
  res.status(status >= 400 && status < 600 ? status : 502).json({ error: message });
}

export function createAiRouter(): Router {
  const router = Router();

  router.post('/predict', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }
    const textBefore = clampText(req.body?.textBefore, 600);
    const language = clampText(req.body?.language, 32) || 'English';
    if (!textBefore) {
      res.json({ predictions: [] });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        system_instruction:
          'You are a high-accuracy mobile keyboard prediction engine (like Gboard/SwiftKey). Return exactly 3 concise, context-aware next-word or short 2-word continuations that match grammar, casing, and intent. Never repeat the last typed word. Respond strictly with JSON matching the schema.',
        input: `Language context: ${language}\nText before cursor: "${textBefore}"\nSuggest 3 next-word or short phrase continuations.`,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'object',
          properties: {
            predictions: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['predictions'],
        },
        store: false,
      });

      const predictions = extractJsonArray(interaction.output_text ?? '');
      res.json({ predictions });
    } catch (err) {
      handleAiError(res, err, 'prediction');
    }
  });

  router.post('/assist', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }
    const text = clampText(req.body?.text, MAX_INPUT_CHARS);
    const mode = clampText(req.body?.mode, 40) || 'proofread';
    if (!text) {
      res.status(400).json({ error: 'Text is required for writing assist.' });
      return;
    }

    const modeInstructions: Record<string, string> = {
      proofread: 'Fix spelling, grammar, and punctuation while preserving the original voice and meaning.',
      formal: 'Rewrite in a polished, polite, professional tone suitable for workplace emails.',
      casual: 'Rewrite in a warm, natural, conversational casual tone.',
      concise: 'Shorten and tighten the message so it is crisp and clear without losing key meaning.',
      expand: 'Expand slightly with helpful, natural context while keeping it concise and well-written.',
      summarize: 'Summarize the main point in one clear sentence.',
      friendly: 'Rewrite in a friendly, encouraging, empathetic tone.',
      confident: 'Rewrite in a clear, direct, confident tone.',
      polite: 'Rewrite in an exceptionally polite, courteous, considerate tone.',
      witty: 'Rewrite in a clever, lighthearted, witty tone without losing the core message.',
      emojify: 'Keep the wording clear and add a few fitting, tasteful emojis that match the meaning.',
      bullet: 'Convert the key points into clean concise bullet lines starting with "• ".',
      fix_grammar: 'Fix only grammar and phrasing errors with minimal wording changes.',
    };

    const instruction = modeInstructions[mode] ?? modeInstructions.proofread;

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        system_instruction:
          'You are an expert mobile keyboard writing assistant. Preserve all facts, names, dates, numbers, and emojis accurately. Fix spelling, grammar, punctuation, and word choice with natural phrasing matching the requested tone. Output only the rewritten text with no quotes, markdown fences, or preamble.',
        input: `Task: ${instruction}\n\nText:\n${text}`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const result = (interaction.output_text ?? '').trim();
      if (!result) {
        res.status(502).json({ error: 'Empty response from AI writing assist.' });
        return;
      }
      res.json({ result });
    } catch (err) {
      handleAiError(res, err, 'assist');
    }
  });

  router.post('/smart-replies', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }
    const text = clampText(req.body?.text, 1000);
    if (!text) {
      res.status(400).json({ error: 'Context text is required.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        system_instruction:
          'You are a SwiftKey-style smart reply engine. Given a message or note, generate exactly 3 distinct, natural quick-reply options (under 10 words each): one affirmative, one concise question/follow-up, and one polite alternative. Respond strictly as JSON.',
        input: `Message:\n"${text}"`,
        generation_config: { thinking_level: 'minimal' },
        response_format: {
          type: 'object',
          properties: {
            replies: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['replies'],
        },
        store: false,
      });

      const replies = extractJsonArray(interaction.output_text ?? '');
      res.json({ replies });
    } catch (err) {
      handleAiError(res, err, 'smart-replies');
    }
  });

  router.post('/translate', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }
    const text = clampText(req.body?.text, MAX_INPUT_CHARS);
    const targetLanguage = clampText(req.body?.targetLanguage, 48) || 'Spanish';
    if (!text) {
      res.status(400).json({ error: 'Text is required for translation.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        system_instruction:
          'You are a precise mobile keyboard translator. Output only the translated text with no notes or quotation marks.',
        input: `Translate into ${targetLanguage}:\n${text}`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const result = (interaction.output_text ?? '').trim();
      if (!result) {
        res.status(502).json({ error: 'Empty response from translator.' });
        return;
      }
      res.json({ result });
    } catch (err) {
      handleAiError(res, err, 'translate');
    }
  });

  router.post('/cleanup-dictation', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }
    const transcript = clampText(req.body?.transcript, MAX_INPUT_CHARS);
    const tone = clampText(req.body?.tone, 32) || 'natural';
    if (!transcript) {
      res.status(400).json({ error: 'Transcript is required.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_ID,
        system_instruction:
          'Clean up raw speech-to-text dictation: remove filler words (um, uh, like, you know), add accurate punctuation and capitalization, fix obvious transcription slips, and match the requested tone. Output only the cleaned text.',
        input: `Tone: ${tone}\nRaw transcript:\n${transcript}`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });

      const result = (interaction.output_text ?? '').trim();
      if (!result) {
        res.status(502).json({ error: 'Empty response from dictation cleanup.' });
        return;
      }
      res.json({ result });
    } catch (err) {
      handleAiError(res, err, 'cleanup-dictation');
    }
  });

  return router;
}
