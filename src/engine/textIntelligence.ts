/**
 * Offline Word Suggestions, Spell Check Analyzer, Auto-Correction,
 * Bilingual Dictionary, Glide/Swipe Word Decoder & Writing Assist Transforms
 * (Samsung Galaxy Writing Assist / Gboard Proofread / SwiftKey Rewrite / QuillFlow Dictation).
 */

export type SecondaryLanguage = 'none' | 'es' | 'fr' | 'de' | 'pt';

export type DictationTone = 'natural' | 'casual' | 'professional' | 'concise';

export type WritingAssistAction =
  | 'proofread'
  | 'formal'
  | 'casual'
  | 'concise'
  | 'expand'
  | 'title_case'
  | 'upper'
  | 'lower'
  | 'bullet';

export interface SuggestionItem {
  word: string;
  isCorrection?: boolean;
  source?: 'dict' | 'personal' | 'bilingual' | 'next' | 'emoji' | 'math' | 'shortcut' | 'ai';
  replaceLen?: number;
}

export interface TextShortcut {
  trigger: string;
  expansion: string;
}

export interface SpellCheckIssue {
  word: string;
  suggestion: string;
  start: number;
  end: number;
}

export const DEFAULT_TEXT_SHORTCUTS: TextShortcut[] = [
  { trigger: 'omw', expansion: 'On my way!' },
  { trigger: 'brb', expansion: 'Be right back!' },
  { trigger: 'ty', expansion: 'Thank you so much!' },
  { trigger: 'np', expansion: 'No problem at all!' },
  { trigger: 'lmk', expansion: 'Let me know what works best.' },
  { trigger: 'tbh', expansion: 'To be honest,' },
  { trigger: 'sig', expansion: 'Best regards,\nTypeCraft User' },
];

export const EMOJI_KEYWORD_MAP: Record<string, string> = {
  happy: '😊', joy: '😄', smile: '😀', lol: '😂', haha: '😂', funny: '🤣',
  love: '❤️', heart: '❤️', miss: '🥹', cute: '🥹', wow: '🤩', cool: '😎',
  awesome: '🔥', fire: '🔥', lit: '🔥', great: '👍', good: '👍', ok: '👍', yes: '✅',
  done: '✅', fixed: '✅', no: '❌', wrong: '❌', thanks: '🙏', thank: '🙏', please: '🙏',
  party: '🎉', congrats: '🎉', celebrate: '🥳', birthday: '🎂', coffee: '☕', tea: '🍵',
  matcha: '🍵', food: '🍕', pizza: '🍕', burger: '🍔', morning: '☀️', night: '🌙',
  sleep: '😴', tired: '😴', sad: '😢', cry: '😭', sorry: '🙏', angry: '😡',
  idea: '💡', smart: '🧠', think: '🤔', ai: '✨', magic: '✨', sparkle: '✨',
  fast: '⚡', speed: '⚡', rocket: '🚀', launch: '🚀', keyboard: '⌨️', type: '⌨️',
  phone: '📱', call: '📞', email: '📧', note: '📝', write: '✍️', work: '💻',
  money: '💰', pay: '💰', music: '🎵', movie: '🎬', game: '🎮', win: '🏆',
  goal: '🎯', home: '🏠', car: '🚗', flight: '✈️', time: '⏰', calendar: '📅',
  meeting: '🤝', deal: '🤝', star: '⭐', theme: '🎨', sound: '🔊', mic: '🎙️',
  voice: '🎙️', lock: '🔒', rain: '🌧️', snow: '❄️', sun: '☀️', flower: '🌸',
};

/**
 * Safe recursive-descent arithmetic evaluator (no eval/Function).
 * Evaluates trailing expressions ending with '=' like "12+8=" or "25*4=".
 */
export function evaluateInlineMath(textBeforeCursor: string): { expr: string; result: string } | null {
  const match = textBeforeCursor.match(/((?:\d+(?:\.\d+)?|\s*[+\-*/()]\s*)+)=$/);
  if (!match) return null;
  const rawExpr = match[1].trim();
  if (!/[+\-*/]/.test(rawExpr) || rawExpr.length > 48) return null;

  const tokens = rawExpr.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
  if (!tokens || tokens.length === 0) return null;

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parsePrimary(): number {
    const tok = peek();
    if (tok === '(') {
      consume();
      const val = parseExpr();
      if (peek() !== ')') throw new Error('Missing )');
      consume();
      return val;
    }
    if (tok === '-') {
      consume();
      return -parsePrimary();
    }
    if (tok === '+') {
      consume();
      return parsePrimary();
    }
    if (tok === undefined || !/^\d+(?:\.\d+)?$/.test(tok)) {
      throw new Error('Unexpected token');
    }
    consume();
    return Number(tok);
  }

  function parseTerm(): number {
    let val = parsePrimary();
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const rhs = parsePrimary();
      if (op === '*') val *= rhs;
      else {
        if (rhs === 0) throw new Error('Division by zero');
        val /= rhs;
      }
    }
    return val;
  }

  function parseExpr(): number {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  try {
    const num = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(num)) return null;
    const formatted = Number.isInteger(num) ? String(num) : String(Number(num.toFixed(4)));
    return { expr: `${rawExpr}=`, result: formatted };
  } catch {
    return null;
  }
}

export function detectClipboardChipKind(text: string): 'url' | 'email' | 'otp' | 'phone' | 'text' {
  const t = text.trim();
  if (/^https?:\/\/\S+$/i.test(t)) return 'url';
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return 'email';
  if (/^\d{4,8}$/.test(t)) return 'otp';
  if (/^\+?[\d\s\-()]{7,18}$/.test(t) && /\d{7,}/.test(t.replace(/\D/g, ''))) return 'phone';
  return 'text';
}

const CORE_ENGLISH_WORDS: string[] = [
  'the','be','to','of','and','a','in','that','have','it','for','not','on','with','he','as','you','do','at','this',
  'but','his','by','from','they','we','say','her','she','or','an','will','my','one','all','would','there','their',
  'what','so','up','out','if','about','who','get','which','go','me','when','make','can','like','time','no','just',
  'him','know','take','people','into','year','your','good','some','could','them','see','other','than','then','now',
  'look','only','come','its','over','think','also','back','after','use','two','how','our','work','first','well','way',
  'even','new','want','because','any','these','give','day','most','us','are','was','were','been','being','has','had',
  'did','does','done','very','much','more','many','such','should','must','might','may','here','where','while','before',
  'between','through','during','without','again','under','never','always','often','still','every','great','little',
  'right','left','long','short','high','low','fast','slow','true','false','real','best','better','next','last','same',
  'own','both','each','few','open','close','start','stop','help','need','feel','try','leave','call','ask','keep',
  'let','begin','seem','show','hear','play','run','move','live','believe','hold','bring','happen','write','provide',
  'sit','stand','lose','pay','meet','include','continue','set','learn','change','lead','understand','watch','follow',
  'create','speak','read','allow','add','spend','grow','walk','win','offer','remember','love','consider','appear',
  'buy','wait','serve','send','expect','build','stay','fall','cut','reach','remain','suggest','raise','pass','sell',
  'require','report','decide','pull','keyboard','mechanical','typewriter','vintage','switch','sound','haptic','theme',
  'studio','android','compose','kotlin','gradle','design','custom','color','colors','glass','liquid','cyberpunk',
  'pastel','neon','smooth','crisp','tactile','click','thock','quiet','whisper','voice','dictation','swipe','glide',
  'gesture','layout','number','numbers','numpad','symbol','symbols','accent','accents','cursor','spacebar','backspace',
  'delete','enter','shift','caps','lock','clipboard','history','settings','toggle','enabled','active','install','update',
  'export','download','project','github','action','actions','workflow','script','audio','volume','strength','height',
  'speed','typing','accuracy','practice','sentence','hello','hey','world','thanks','thank','please','sorry','morning',
  'afternoon','evening','night','today','tomorrow','yesterday','message','email','notes','meeting','schedule','awesome',
  'amazing','perfect','clean','modern','beautiful','simple','quick','ready','working','tested','fixed','feature',
  'features','auto','correct','autocorrect','spell','check','suggestion','suggestions','dictionary','personal','language',
  'bilingual','translate','tone','casual','professional','concise','natural','formal','proofread','writing','assist',
  'bubble','floating','split','handed','colemak','dvorak','azerty','qwertz','incognito','private','accessibility',
  'screen','reader','emoji','emojis','kaomoji','trail','ripple','spark','fireworks','splatter','samsung','goodlock',
  'keyscafe','swiftkey','gboard','microsoft','galaxy','pixel','iphone','apple','google','material','dark','light',
  'cream','ivory','black','white','blue','green','red','crimson','orange','yellow','purple','lavender','pink','sakura',
  'mint','matcha','gold','silver','titanium','friend','friends','family','home','office','coffee','music','video',
  'photo','camera','phone','window','really','actually','probably','definitely','receive','separate','occasion',
  'calendar','necessary','achieve','address','argument','business','complete','different','excellent','experience',
  'favorite','finally','government','important','interesting','knowledge','library','minute','opinion','possible',
  'pretty','question','reason','several','special','success','thought','together','until','weather','undo','redo',
  'copy','paste','select','reply','regards','best','hi','sincerely','appreciate','attached','confirm','follow',
  'kindly','let','us','know','soon','possible','blends','rows','both','try','testing','every','while','jumps',
  'brown','fox','lazy','dog','looks','feels','works','mode','long','press','pinned','pin','unpin','edit','pad',
  'kya','kaise','mujhe','nahi','aap','bahut','bohot','yaar','bhai','main','mera','thik','theek','kal','abhi',
  'chalo','milte','sab','accha','tu','tum','hum','woh','haan','bas','phir','kuch','sahi','hal','kar','baat',
  'hain','bhi','pata','hai','karna','kahan','kab','badiya','shukriya','naam','kaam','hoon','tha','subah','shaam',
  'thoda','aur','bola','lag',
];

const SECONDARY_DICTIONARIES: Record<Exclude<SecondaryLanguage, 'none'>, string[]> = {
  es: ['hola', 'gracias', 'buenos', 'dias', 'amigo', 'tiempo', 'teclado', 'mensaje', 'ahora', 'siempre', 'bueno', 'bien', 'casa', 'trabajo', 'mañana', 'noche', 'mundo', 'porque', 'como', 'donde', 'quiero', 'puedo'],
  fr: ['bonjour', 'merci', 'bonsoir', 'clavier', 'temps', 'demain', 'toujours', 'ami', 'travail', 'maison', 'bien', 'très', 'avec', 'pour', 'dans', 'comment', 'oui', 'non', 'beaucoup', 'super', 'parfait'],
  de: ['hallo', 'danke', 'guten', 'morgen', 'tastatur', 'zeit', 'heute', 'immer', 'freund', 'arbeit', 'haus', 'sehr', 'bitte', 'auch', 'nicht', 'aber', 'weil', 'oder', 'noch', 'schön', 'perfekt'],
  pt: ['olá', 'obrigado', 'obrigada', 'bom', 'dia', 'teclado', 'tempo', 'hoje', 'amanhã', 'sempre', 'amigo', 'trabalho', 'casa', 'muito', 'como', 'onde', 'quero', 'posso', 'tudo', 'bem', 'ótimo'],
};

const NEXT_WORD_MAP: Record<string, string[]> = {
  the: ['quick', 'best', 'new', 'next'],
  thank: ['you', 'goodness', 'everyone'],
  thanks: ['for', 'again', 'everyone'],
  good: ['morning', 'night', 'idea'],
  how: ['are', 'to', 'about'],
  i: ['am', 'think', 'want'],
  you: ['can', 'are', 'should'],
  we: ['can', 'need', 'have'],
  please: ['send', 'check', 'confirm'],
  mechanical: ['keyboard', 'switch', 'feel'],
  typecraft: ['ime', 'brings', 'keyboard'],
  this: ['is', 'keyboard', 'theme'],
  it: ['is', 'works', 'feels'],
  to: ['test', 'type', 'make'],
  in: ['the', 'android', 'github'],
  kya: ['hal', 'kar', 'baat'],
  kaise: ['ho', 'hain', 'chal'],
  mujhe: ['bhi', 'nahi', 'pata'],
  nahi: ['hai', 'ho', 'karna'],
  aap: ['kaise', 'kahan', 'kab'],
  bahut: ['accha', 'badiya', 'shukriya'],
  bohot: ['accha', 'sahi', 'badiya'],
  yaar: ['kya', 'kal', 'abhi'],
  bhai: ['kya', 'kal', 'milte'],
  main: ['abhi', 'thik', 'aa'],
  mera: ['naam', 'phone', 'kaam'],
  thik: ['hai', 'hoon', 'tha'],
  theek: ['hai', 'hoon', 'tha'],
  kal: ['milte', 'subah', 'shaam'],
  abhi: ['kya', 'nahi', 'kar'],
  chalo: ['phir', 'milte', 'chal'],
  milte: ['hain', 'kal', 'phir'],
  sab: ['thik', 'theek', 'badiya'],
  accha: ['hai', 'lag', 'theek'],
  tu: ['kahan', 'kab', 'thik'],
  tum: ['kahan', 'kaise', 'kab'],
  hum: ['sab', 'kal', 'milte'],
  woh: ['bhi', 'nahi', 'hai'],
  haan: ['bhai', 'yaar', 'thik'],
  bas: ['thoda', 'abhi', 'kar'],
  phir: ['milte', 'se', 'baad'],
  kuch: ['nahi', 'bhi', 'aur'],
  sahi: ['hai', 'baat', 'bola'],
};

const COMMON_TYPOS: Record<string, string> = {
  teh: 'the', hte: 'the', adn: 'and', nad: 'and', taht: 'that', waht: 'what',
  wiht: 'with', wtih: 'with', thier: 'their', recieve: 'receive', seperate: 'separate',
  occured: 'occurred', becuase: 'because', beacuse: 'because', definately: 'definitely',
  definitly: 'definitely', wierd: 'weird', freind: 'friend', untill: 'until',
  tommorow: 'tomorrow', tommorrow: 'tomorrow', acheive: 'achieve', belive: 'believe',
  calender: 'calendar', langauge: 'language', keybord: 'keyboard', keybaord: 'keyboard',
  keboard: 'keyboard', typewritter: 'typewriter', mechnical: 'mechanical',
  dont: "don't", cant: "can't", wont: "won't", im: "I'm", ive: "I've", youre: "you're",
  didnt: "didn't", isnt: "isn't", doesnt: "doesn't", thats: "that's",
  accomodate: 'accommodate', adress: 'address', bussiness: 'business', diffrent: 'different',
  excellant: 'excellent', favroite: 'favorite', goverment: 'government', intresting: 'interesting',
  knowlege: 'knowledge', libary: 'library', minite: 'minute', neccessary: 'necessary',
  oppinion: 'opinion', posible: 'possible', queston: 'question', realyl: 'really',
  remeber: 'remember', shoud: 'should', woudl: 'would', coudl: 'could',
  helllo: 'hello', helo: 'hello', thnaks: 'thanks', thx: 'thanks',
  speling: 'spelling', writting: 'writing', mesage: 'message', settigns: 'settings',
};

function levenshtein(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

export function getActiveWordToken(text: string, cursorPos: number): {
  word: string;
  start: number;
  end: number;
  prevWord: string;
} {
  const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
  const before = text.slice(0, safeCursor);
  const match = before.match(/([A-Za-zÀ-ÿ']+)$/);
  const word = match ? match[1] : '';
  const start = safeCursor - word.length;
  const priorText = before.slice(0, start).trimEnd();
  const prevMatch = priorText.match(/([A-Za-zÀ-ÿ']+)$/);
  return {
    word,
    start,
    end: safeCursor,
    prevWord: prevMatch ? prevMatch[1].toLowerCase() : '',
  };
}

function matchCase(source: string, target: string): string {
  if (!source) return target;
  if (source === source.toUpperCase() && source.length > 1) return target.toUpperCase();
  if (source[0] === source[0].toUpperCase()) return target[0].toUpperCase() + target.slice(1);
  return target;
}

export interface SmartSuggestionOptions {
  shortcuts?: TextShortcut[];
  emojiSuggestions?: boolean;
  inlineCalculator?: boolean;
}

export function getWordSuggestions(
  text: string,
  cursorPos: number,
  personalWords: string[],
  secondaryLang: SecondaryLanguage,
  options: SmartSuggestionOptions = {},
): SuggestionItem[] {
  const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
  const before = text.slice(0, safeCursor);

  if (options.inlineCalculator !== false) {
    const math = evaluateInlineMath(before);
    if (math) {
      return [
        { word: `${math.result}`, source: 'math', replaceLen: 0 },
        { word: `${math.expr}${math.result}`, source: 'math', replaceLen: math.expr.length },
      ];
    }
  }

  const { word, prevWord } = getActiveWordToken(text, cursorPos);
  const lower = word.toLowerCase();

  if (!lower) {
    const nextList = NEXT_WORD_MAP[prevWord] ?? ['the', 'to', 'and'];
    const base: SuggestionItem[] = nextList.slice(0, 3).map((w) => ({ word: w, source: 'next' }));
    if (options.emojiSuggestions && prevWord) {
      const em = EMOJI_KEYWORD_MAP[prevWord];
      if (em) {
        return [{ word: em, source: 'emoji' as const, replaceLen: 0 }, base[0], base[1]].filter(Boolean);
      }
    }
    return base;
  }

  const bilingualPool = secondaryLang === 'none' ? [] : SECONDARY_DICTIONARIES[secondaryLang];
  const personalLower = new Set(personalWords.map((w) => w.toLowerCase()));
  const pool = [...personalWords, ...CORE_ENGLISH_WORDS, ...bilingualPool];
  const uniqueSeen = new Set<string>();
  const results: SuggestionItem[] = [];

  if (options.shortcuts && options.shortcuts.length > 0) {
    const sc = options.shortcuts.find((s) => s.trigger.toLowerCase() === lower);
    if (sc) {
      results.push({ word: sc.expansion, source: 'shortcut', replaceLen: word.length });
      uniqueSeen.add(sc.expansion.toLowerCase());
    }
  }

  if (options.emojiSuggestions) {
    const em = EMOJI_KEYWORD_MAP[lower];
    if (em) {
      results.push({ word: em, source: 'emoji', replaceLen: 0 });
    }
  }

  const knownFix = !personalLower.has(lower) ? COMMON_TYPOS[lower] : undefined;
  if (knownFix && knownFix.toLowerCase() !== lower) {
    results.push({ word: matchCase(word, knownFix), isCorrection: true, source: 'dict' });
    uniqueSeen.add(knownFix.toLowerCase());
  }

  const prefixMatches: SuggestionItem[] = [];
  for (const candidate of pool) {
    const cLower = candidate.toLowerCase();
    if (uniqueSeen.has(cLower)) continue;
    if (cLower.startsWith(lower)) {
      const source: SuggestionItem['source'] = personalLower.has(cLower)
        ? 'personal'
        : bilingualPool.includes(candidate)
          ? 'bilingual'
          : 'dict';
      prefixMatches.push({ word: matchCase(word, candidate), source });
      uniqueSeen.add(cLower);
    }
    if (prefixMatches.length >= 6) break;
  }

  for (const item of prefixMatches) {
    if (results.length >= 3) break;
    results.push(item);
  }

  if (results.length < 3 && lower.length >= 3 && !personalLower.has(lower)) {
    const fuzzy: Array<{ word: string; dist: number; source: SuggestionItem['source'] }> = [];
    for (const candidate of pool) {
      const cLower = candidate.toLowerCase();
      if (uniqueSeen.has(cLower)) continue;
      if (cLower[0] !== lower[0] && Math.abs(cLower.length - lower.length) > 1) continue;
      const dist = levenshtein(lower, cLower);
      if (dist > 0 && dist <= 2) {
        fuzzy.push({
          word: matchCase(word, candidate),
          dist,
          source: personalLower.has(cLower) ? 'personal' : 'dict',
        });
      }
    }
    fuzzy.sort((a, b) => a.dist - b.dist);
    for (const f of fuzzy) {
      if (results.length >= 3) break;
      if (!uniqueSeen.has(f.word.toLowerCase())) {
        results.push({ word: f.word, isCorrection: f.dist === 1, source: f.source });
        uniqueSeen.add(f.word.toLowerCase());
      }
    }
  }

  if (results.length === 3 && results[0].isCorrection) {
    const [corr, first, third] = results;
    return [first, corr, third];
  }

  return results.slice(0, 3);
}

/**
 * Live Spell Check scanner returning misspelled words with one-tap fix suggestions.
 */
export function checkSpelling(
  text: string,
  personalWords: string[],
  secondaryLang: SecondaryLanguage,
): SpellCheckIssue[] {
  const issues: SpellCheckIssue[] = [];
  const personalSet = new Set(personalWords.map((w) => w.toLowerCase()));
  const regex = /\b([A-Za-z']{2,})\b/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const word = match[1];
    const lower = word.toLowerCase();
    if (personalSet.has(lower)) continue;

    const known = COMMON_TYPOS[lower];
    if (known && known.toLowerCase() !== lower) {
      issues.push({
        word,
        suggestion: matchCase(word, known),
        start: match.index,
        end: match.index + word.length,
      });
    }
    if (issues.length >= 6) break;
  }

  // Note: secondaryLang reserved for future extended spell-check dictionary lookups
  void secondaryLang;
  return issues;
}

export function decodeSwipePath(
  visitedLetters: string[],
  personalWords: string[],
  secondaryLang: SecondaryLanguage,
): string | null {
  if (visitedLetters.length < 2) return null;
  const compressed: string[] = [];
  for (const ch of visitedLetters) {
    const l = ch.toLowerCase();
    if (compressed[compressed.length - 1] !== l) compressed.push(l);
  }
  if (compressed.length < 2) return null;

  const first = compressed[0];
  const last = compressed[compressed.length - 1];
  const bilingualPool = secondaryLang === 'none' ? [] : SECONDARY_DICTIONARIES[secondaryLang];
  const pool = [...personalWords, ...CORE_ENGLISH_WORDS, ...bilingualPool];

  let bestWord: string | null = null;
  let bestScore = -1;

  for (const candidate of pool) {
    const w = candidate.toLowerCase();
    if (w.length < 2 || w[0] !== first || w[w.length - 1] !== last) continue;

    let pIdx = 0;
    let matched = 0;
    for (let i = 0; i < w.length; i++) {
      const target = w[i];
      if (i > 0 && target === w[i - 1]) {
        matched += 0.85;
        continue;
      }
      const found = compressed.indexOf(target, pIdx);
      if (found !== -1) {
        matched += 1;
        pIdx = found + 1;
      }
    }

    const coverage = matched / w.length;
    if (coverage < 0.72) continue;
    const lengthPenalty = Math.abs(w.length - compressed.length) * 0.08;
    const bonus = personalWords.includes(candidate) ? 0.15 : 0;
    const score = coverage - lengthPenalty + bonus;
    if (score > bestScore) {
      bestScore = score;
      bestWord = candidate;
    }
  }
  return bestWord;
}

export function cleanDictatedTranscript(raw: string, tone: DictationTone): string {
  let s = raw.trim();
  if (!s) return '';

  s = s.replace(/\b(um+|uh+|er+|ah+|hmm+|you know|sort of like|kind of like|i mean)\b[,\s]*/gi, ' ');
  s = s.replace(/(^|[.!?]\s+)(so+|like|basically|actually)\s*,?\s+/gi, '$1');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/\bi\b/g, 'I');
  s = s.replace(/\bim\b/gi, "I'm");
  s = s.replace(/\bdont\b/gi, "don't");
  s = s.replace(/\bcant\b/gi, "can't");
  s = s.replace(/\bwont\b/gi, "won't");
  s = s.replace(/\s+([.,!?;:])/g, '$1');
  s = s.replace(/(^|[.!?]\s+)([a-z])/g, (_, prefix: string, ch: string) => prefix + ch.toUpperCase());

  if (tone === 'casual') {
    s = s.replace(/\bhello\b/gi, 'Hey');
    s = s.replace(/\.$/, '');
  } else if (tone === 'professional') {
    s = s.replace(/\bhey\b/gi, 'Hello');
    s = s.replace(/\bthanks\b/gi, 'Thank you');
    s = s.replace(/\bgonna\b/gi, 'going to');
    s = s.replace(/\bwanna\b/gi, 'want to');
    if (!/[.!?]$/.test(s)) s += '.';
  } else if (tone === 'concise') {
    s = s.replace(/\b(just wanted to say that|in order to|at the moment)\b/gi, 'to');
    s = s.replace(/\b(very|really|extremely)\s+/gi, '');
    s = s.replace(/\s+/g, ' ').trim();
    if (!/[.!?]$/.test(s)) s += '.';
  } else {
    if (!/[.!?]$/.test(s)) s += '.';
  }
  return s.trim();
}

/**
 * Offline Writing Assist transforms (Samsung Galaxy Writing Assist / Gboard Proofread / SwiftKey Rewrite).
 */
export function applyWritingAssist(input: string, action: WritingAssistAction): string {
  const text = input.trim();
  if (!text) return input;

  if (action === 'upper') return text.toUpperCase();
  if (action === 'lower') return text.toLowerCase();
  if (action === 'title_case') {
    return text.replace(/\b([a-z])([a-z']*)/gi, (_, a: string, b: string) => a.toUpperCase() + b.toLowerCase());
  }

  if (action === 'bullet') {
    const parts = text
      .split(/(?:\n+|(?<=[.!?])\s+)/)
      .map((p) => p.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean);
    return parts.map((p) => `• ${p}`).join('\n');
  }

  if (action === 'proofread') {
    let out = text.replace(/[ \t]+/g, ' ').replace(/\s+([.,!?;:])/g, '$1');
    out = out.replace(/\b([A-Za-z']+)\b/g, (w) => {
      const fix = COMMON_TYPOS[w.toLowerCase()];
      return fix ? matchCase(w, fix) : w;
    });
    out = out.replace(/\bi\b/g, 'I');
    out = out.replace(/(^|[.!?\n]\s*)([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
    if (!/[.!?]$/.test(out)) out += '.';
    return out;
  }

  if (action === 'formal') {
    let out = applyWritingAssist(text, 'proofread');
    out = out
      .replace(/\bhey\b/gi, 'Hello')
      .replace(/\bhi\b/gi, 'Hello')
      .replace(/\bthanks\b/gi, 'Thank you')
      .replace(/\bthx\b/gi, 'Thank you')
      .replace(/\bgonna\b/gi, 'going to')
      .replace(/\bwanna\b/gi, 'want to')
      .replace(/\bdon't\b/gi, 'do not')
      .replace(/\bcan't\b/gi, 'cannot')
      .replace(/\bwon't\b/gi, 'will not')
      .replace(/\bI'm\b/g, 'I am')
      .replace(/\bawesome\b/gi, 'excellent')
      .replace(/\bcool\b/gi, 'great')
      .replace(/!+/g, '.');
    return out;
  }

  if (action === 'casual') {
    let out = text
      .replace(/\bHello\b/g, 'Hey')
      .replace(/\bThank you\b/gi, 'Thanks')
      .replace(/\bdo not\b/gi, "don't")
      .replace(/\bcannot\b/gi, "can't")
      .replace(/\bwill not\b/gi, "won't")
      .replace(/\bI am\b/g, "I'm")
      .replace(/\.$/, '');
    return out;
  }

  if (action === 'concise') {
    let out = text
      .replace(/\b(very|really|actually|basically|definitely|just wanted to say that|please note that|in order to)\s+/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    out = out.replace(/(^|[.!?]\s+)([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
    if (!/[.!?]$/.test(out)) out += '.';
    return out;
  }

  // expand
  const polished = applyWritingAssist(text, 'proofread');
  if (/^hello|^hi|^dear/i.test(polished)) {
    return `${polished} Please let me know if you have any questions or need further details.`;
  }
  return `${polished} Thank you for your time—please let me know what works best for you.`;
}

export const WRITING_ASSIST_OPTIONS: Array<{ id: WritingAssistAction; label: string }> = [
  { id: 'proofread', label: 'Proofread' },
  { id: 'formal', label: 'Formal' },
  { id: 'casual', label: 'Casual' },
  { id: 'concise', label: 'Concise' },
  { id: 'expand', label: 'Expand' },
  { id: 'bullet', label: 'Bullets' },
  { id: 'title_case', label: 'Title Case' },
  { id: 'upper', label: 'UPPER' },
  { id: 'lower', label: 'lower' },
];
