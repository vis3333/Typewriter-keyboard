/**
 * Offline Word Suggestions, Auto-Correction, Bilingual Dictionary,
 * Glide/Swipe Word Decoder & QuillFlow Smart Voice Cleanup Engine.
 */

export type SecondaryLanguage = 'none' | 'es' | 'fr' | 'de' | 'pt';

export type DictationTone = 'natural' | 'casual' | 'professional' | 'concise';

export interface SuggestionItem {
  word: string;
  isCorrection?: boolean;
  source?: 'dict' | 'personal' | 'bilingual' | 'next';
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
  'own','both','each','few','both','open','close','start','stop','help','need','feel','try','leave','call','ask','keep',
  'let','begin','seem','show','hear','play','run','move','live','believe','hold','bring','happen','write','provide',
  'sit','stand','lose','pay','meet','include','continue','set','learn','change','lead','understand','watch','follow',
  'create','speak','read','allow','add','spend','grow','walk','win','offer','remember','love','consider','appear',
  'buy','wait','serve','die','send','expect','build','stay','fall','cut','reach','kill','remain','suggest','raise',
  'pass','sell','require','report','decide','pull','keyboard','mechanical','typewriter','vintage','switch','sound',
  'haptic','theme','studio','android','compose','kotlin','gradle','design','custom','color','colors','glass','liquid',
  'cyberpunk','pastel','neon','smooth','crisp','tactile','click','thock','quiet','whisper','voice','dictation','swipe',
  'glide','gesture','layout','number','numbers','symbol','symbols','accent','accents','cursor','spacebar','backspace',
  'delete','enter','shift','caps','lock','clipboard','history','settings','toggle','enabled','active','install','update',
  'export','download','project','github','action','actions','workflow','script','audio','volume','strength','height',
  'speed','typing','accuracy','report','practice','sentence','hello','world','thanks','thank','please','sorry','morning',
  'afternoon','evening','night','today','tomorrow','yesterday','message','email','notes','meeting','schedule','project',
  'awesome','amazing','perfect','clean','modern','beautiful','simple','quick','ready','working','tested','fixed',
  'feature','features','auto','correct','autocorrect','suggestion','suggestions','dictionary','personal','language',
  'bilingual','translate','tone','casual','professional','concise','natural','bubble','floating','accessibility',
  'screen','reader','emoji','emojis','trail','ripple','spark','fireworks','splatter','samsung','goodlock','keyscafe',
  'galaxy','pixel','iphone','apple','google','material','dark','light','cream','ivory','black','white','blue','green',
  'red','crimson','orange','yellow','purple','lavender','pink','sakura','mint','matcha','gold','silver','titanium',
  'friend','friends','family','home','office','coffee','music','video','photo','camera','phone','screen','window',
  'because','really','actually','probably','definitely','receive','separate','occasion','calendar','tomorrow','necessary',
  'achieve','believe','address','argument','business','complete','different','excellent','experience','favorite',
  'finally','government','important','interesting','knowledge','language','library','minute','opinion','possible',
  'pretty','question','reason','remember','several','special','strength','success','thought','together','until','weather',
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
};

const COMMON_TYPOS: Record<string, string> = {
  teh: 'the',
  hte: 'the',
  adn: 'and',
  nad: 'and',
  taht: 'that',
  waht: 'what',
  wiht: 'with',
  wtih: 'with',
  thier: 'their',
  recieve: 'receive',
  seperate: 'separate',
  occured: 'occurred',
  becuase: 'because',
  beacuse: 'because',
  definately: 'definitely',
  definitly: 'definitely',
  wierd: 'weird',
  freind: 'friend',
  untill: 'until',
  tommorow: 'tomorrow',
  tommorrow: 'tomorrow',
  acheive: 'achieve',
  belive: 'believe',
  calender: 'calendar',
  langauge: 'language',
  keybord: 'keyboard',
  keybaord: 'keyboard',
  keboard: 'keyboard',
  typewritter: 'typewriter',
  mechnical: 'mechanical',
  dont: "don't",
  cant: "can't",
  wont: "won't",
  im: "I'm",
  ive: "I've",
  youre: "you're",
  didnt: "didn't",
  isnt: "isn't",
  doesnt: "doesn't",
  thats: "that's",
  its: 'its',
  accomodate: 'accommodate',
  adress: 'address',
  bussiness: 'business',
  diffrent: 'different',
  excellant: 'excellent',
  favroite: 'favorite',
  goverment: 'government',
  intresting: 'interesting',
  knowlege: 'knowledge',
  libary: 'library',
  minite: 'minute',
  neccessary: 'necessary',
  oppinion: 'opinion',
  posible: 'possible',
  queston: 'question',
  realyl: 'really',
  remeber: 'remember',
  shoud: 'should',
  woudl: 'would',
  coudl: 'could',
  helllo: 'hello',
  helo: 'hello',
  thnaks: 'thanks',
  thx: 'thanks',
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

export function getWordSuggestions(
  text: string,
  cursorPos: number,
  personalWords: string[],
  secondaryLang: SecondaryLanguage,
): SuggestionItem[] {
  const { word, prevWord } = getActiveWordToken(text, cursorPos);
  const lower = word.toLowerCase();

  // If no current word, predict next word from previous word bigram
  if (!lower) {
    const nextList = NEXT_WORD_MAP[prevWord] ?? ['the', 'to', 'and'];
    return nextList.slice(0, 3).map((w) => ({ word: w, source: 'next' }));
  }

  const bilingualPool = secondaryLang === 'none' ? [] : SECONDARY_DICTIONARIES[secondaryLang];
  const personalLower = new Set(personalWords.map((w) => w.toLowerCase()));
  const pool = [...personalWords, ...CORE_ENGLISH_WORDS, ...bilingualPool];
  const uniqueSeen = new Set<string>();
  const results: SuggestionItem[] = [];

  // 1. Exact known typo correction gets highest priority if not in personal dictionary
  const knownFix = !personalLower.has(lower) ? COMMON_TYPOS[lower] : undefined;
  if (knownFix && knownFix.toLowerCase() !== lower) {
    const cased = matchCase(word, knownFix);
    results.push({ word: cased, isCorrection: true, source: 'dict' });
    uniqueSeen.add(knownFix.toLowerCase());
  }

  // 2. Prefix matches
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

  // 3. Fuzzy edit-distance correction if fewer than 3 suggestions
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

  // Put correction in center slot (iOS/Gboard muscle memory) when 3 items exist
  if (results.length === 3 && results[0].isCorrection) {
    const [corr, first, third] = results;
    return [first, corr, third];
  }

  return results.slice(0, 3);
}

/**
 * Decodes a glide/swipe sequence of letters across the keyboard into the closest dictionary word.
 */
export function decodeSwipePath(
  visitedLetters: string[],
  personalWords: string[],
  secondaryLang: SecondaryLanguage,
): string | null {
  if (visitedLetters.length < 2) return null;
  // Collapse consecutive duplicates while preserving path order
  const compressed: string[] = [];
  for (const ch of visitedLetters) {
    const l = ch.toLowerCase();
    if (compressed[compressed.length - 1] !== l) {
      compressed.push(l);
    }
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
    if (w.length < 2) continue;
    if (w[0] !== first) continue;
    if (w[w.length - 1] !== last) continue;

    // Score how many word characters appear in order along the swiped path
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

/**
 * QuillFlow Smart Voice Cleanup:
 * Strips filler words ("um", "uh", "er", "so like", "you know"), fixes punctuation,
 * applies contextual tone formatting, and formats sentences cleanly.
 */
export function cleanDictatedTranscript(raw: string, tone: DictationTone): string {
  let s = raw.trim();
  if (!s) return '';

  // Remove common spoken fillers
  s = s.replace(/\b(um+|uh+|er+|ah+|hmm+|you know|sort of like|kind of like|i mean)\b[,\s]*/gi, ' ');
  s = s.replace(/(^|[.!?]\s+)(so+|like|basically|actually)\s*,?\s+/gi, '$1');
  s = s.replace(/\s+/g, ' ').trim();

  // Capitalize standalone "i"
  s = s.replace(/\bi\b/g, 'I');
  s = s.replace(/\bim\b/gi, "I'm");
  s = s.replace(/\bdont\b/gi, "don't");
  s = s.replace(/\bcant\b/gi, "can't");
  s = s.replace(/\bwont\b/gi, "won't");

  // Fix spacing before punctuation
  s = s.replace(/\s+([.,!?;:])/g, '$1');

  // Capitalize first letter of sentences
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
