export type AiAssistMode =
  | 'proofread'
  | 'formal'
  | 'casual'
  | 'concise'
  | 'expand'
  | 'summarize'
  | 'friendly'
  | 'confident'
  | 'polite'
  | 'witty'
  | 'emojify'
  | 'bullet'
  | 'fix_grammar';

async function postAiJson<T>(
  endpoint: string,
  body: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`/api/ai/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `AI request failed (${response.status})`);
  }
  return data;
}

export async function fetchAiPredictions(
  textBefore: string,
  language: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const res = await postAiJson<{ predictions?: string[] }>(
    'predict',
    { textBefore, language },
    signal,
  );
  return Array.isArray(res.predictions) ? res.predictions.slice(0, 3) : [];
}

export async function fetchAiAssist(
  text: string,
  mode: AiAssistMode,
  signal?: AbortSignal,
): Promise<string> {
  const res = await postAiJson<{ result: string }>('assist', { text, mode }, signal);
  return res.result;
}

export async function fetchAiSmartReplies(
  text: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const res = await postAiJson<{ replies?: string[] }>('smart-replies', { text }, signal);
  return Array.isArray(res.replies) ? res.replies.slice(0, 3) : [];
}

export async function fetchAiTranslation(
  text: string,
  targetLanguage: string,
  signal?: AbortSignal,
): Promise<string> {
  const res = await postAiJson<{ result: string }>(
    'translate',
    { text, targetLanguage },
    signal,
  );
  return res.result;
}

export async function fetchAiCleanupDictation(
  transcript: string,
  tone: string,
  signal?: AbortSignal,
): Promise<string> {
  const res = await postAiJson<{ result: string }>(
    'cleanup-dictation',
    { transcript, tone },
    signal,
  );
  return res.result;
}
