/**
 * Offline Word Suggestions, Spell Check Analyzer, Auto-Correction,
 * Bilingual Dictionary, Glide/Swipe Word Decoder & Writing Assist Transforms
 * (Samsung Galaxy Writing Assist / Gboard Proofread / SwiftKey Rewrite / QuillFlow Dictation).
 */

export type SecondaryLanguage = 'none' | 'es' | 'fr' | 'de' | 'pt';

export type DictationTone = 'natural' | 'casual' | 'professional' | 'concise';

export type WritingAssistAction =
  | 'proofread'
  | 'fix_grammar'
  | 'formal'
  | 'friendly'
  | 'confident'
  | 'polite'
  | 'witty'
  | 'emojify'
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
  isSafeAutoCorrect?: boolean;
  isLiteral?: boolean;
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
  { trigger: 'sig', expansion: "Best regards,\nLET'S TYPE User" },
];

export const EMOJI_KEYWORD_MAP: Record<string, string> = {
  // Emotions & Faces
  happy: '😊', joy: '😄', smile: '😀', smiling: '😊', glad: '😊', cheerful: '😁',
  lol: '😂', haha: '😂', hilarious: '🤣', funny: '🤣', laugh: '😂', laughing: '😂',
  lmao: '🤣', rofl: '🤣', giggle: '🤭', wink: '😉', blush: '😊', shy: '😳',
  love: '❤️', loved: '❤️', loving: '🥰', heart: '❤️', hearts: '💕', kiss: '😘',
  crush: '😍', adore: '🥰', romantic: '💖', miss: '🥹', cute: '🥹', sweet: '🥰',
  hug: '🤗', hugs: '🤗', care: '🤗', proud: '🥹', blessed: '🙏', grateful: '🙏',
  wow: '🤩', amazing: '🤩', incredible: '🤯', cool: '😎', swag: '😎', chill: '😌',
  awesome: '🔥', fire: '🔥', lit: '🔥', hot: '🔥', epic: '🔥', goat: '🐐',
  great: '👍', good: '👍', nice: '👍', ok: '👍', okay: '👌', perfect: '💯',
  yes: '✅', yup: '👍', yep: '👍', agree: '🤝', done: '✅', fixed: '✅',
  no: '❌', nope: '🙅', wrong: '❌', bad: '👎', sad: '😢', unhappy: '😔',
  cry: '😭', crying: '😭', tears: '😭', sorry: '🙏', oops: '😅', awkward: '😅',
  angry: '😡', mad: '😠', annoyed: '😒', tired: '😴', sleepy: '😴', sleep: '😴',
  exhausted: '😩', bored: '😑', sick: '🤒', fever: '🤒', dizzy: '😵',
  shocked: '😱', scared: '😨', nervous: '😬', worried: '😟', confused: '😕',
  think: '🤔', thinking: '🤔', hmm: '🤔', maybe: '🤷', idk: '🤷', shrug: '🤷',
  mindblown: '🤯', crazy: '🤪', silly: '😜', nerd: '🤓', party: '🎉',
  // Greetings & Reactions
  hello: '👋', hi: '👋', hey: '👋', hiya: '👋', welcome: '🤗', bye: '👋', goodbye: '👋',
  thanks: '🙏', thank: '🙏', thx: '🙏', please: '🙏', pls: '🙏', pray: '🙏',
  clap: '👏', bravo: '👏', congrats: '🎉', congratulations: '🎉', celebrate: '🥳',
  cheers: '🥂', toast: '🥂', yay: '🥳', woo: '🎉', strong: '💪', gym: '💪',
  muscle: '💪', power: '💪', respect: '🫡', salute: '🫡', wave: '👋',
  // India & Culture
  india: '🇮🇳', indian: '🇮🇳', namaste: '🙏', chai: '☕', diwali: '🪔', diya: '🪔',
  holi: '🎨', biryani: '🍛', curry: '🍛', samosa: '🥟', masala: '🌶️', cricket: '🏏',
  // Food & Drink
  coffee: '☕', tea: '🍵', matcha: '🍵', water: '💧', juice: '🧃', beer: '🍺',
  wine: '🍷', drink: '🥤', food: '🍕', pizza: '🍕', burger: '🍔', fries: '🍟',
  taco: '🌮', sushi: '🍣', pasta: '🍝', noodles: '🍜', rice: '🍚', bread: '🍞',
  cake: '🎂', birthday: '🎂', bday: '🎂', cookie: '🍪', chocolate: '🍫',
  icecream: '🍦', candy: '🍬', apple: '🍎', mango: '🥭', banana: '🍌', hungry: '🤤',
  // Nature, Weather & Time
  morning: '🌅', sunrise: '🌅', night: '🌙', midnight: '🌙', moon: '🌙',
  sun: '☀️', sunny: '☀️', rain: '🌧️', rainy: '🌧️', storm: '⛈️', thunder: '⚡',
  snow: '❄️', winter: '❄️', cold: '🥶', summer: '🏖️', beach: '🏖️', ocean: '🌊',
  cloud: '☁️', rainbow: '🌈', flower: '🌸', rose: '🌹', tree: '🌳', leaf: '🍃',
  earth: '🌍', world: '🌍', firecracker: '🎆', fireworks: '🎆', star: '⭐',
  // Animals
  dog: '🐶', puppy: '🐶', cat: '🐱', kitty: '🐱', lion: '🦁', tiger: '🐯',
  bear: '🐻', panda: '🐼', monkey: '🐵', rabbit: '🐰', bird: '🐦', fish: '🐟',
  butterfly: '🦋', bee: '🐝', unicorn: '🦄',
  // Work, Tech & Everyday
  idea: '💡', smart: '🧠', brain: '🧠', ai: '✨', magic: '✨', sparkle: '✨',
  fast: '⚡', speed: '⚡', rocket: '🚀', launch: '🚀', keyboard: '⌨️', type: '⌨️',
  typing: '⌨️', laptop: '💻', computer: '💻', code: '💻', coding: '💻', work: '💼',
  office: '🏢', phone: '📞', call: '📞', email: '📧', mail: '📧', message: '💬',
  chat: '💬', note: '📝', write: '✍️', book: '📚', study: '📚', exam: '📝',
  money: '💰', cash: '💵', pay: '💰', rupee: '₹', rich: '🤑', shopping: '🛍️',
  music: '🎵', song: '🎶', dance: '💃', movie: '🎬', film: '🎬', game: '🎮',
  gaming: '🎮', win: '🏆', winner: '🏆', champion: '🏆', trophy: '🏆', medal: '🥇',
  goal: '🎯', target: '🎯', football: '⚽', soccer: '⚽', basketball: '🏀',
  home: '🏠', house: '🏠', car: '🚗', bike: '🏍️', scooter: '🛵', bus: '🚌',
  train: '🚆', flight: '✈️', plane: '✈️', travel: '✈️', trip: '🧳', vacation: '🏖️',
  time: '⏰', clock: '⏰', late: '⏰', calendar: '📅', today: '📅', tomorrow: '📅',
  meeting: '🤝', deal: '🤝', team: '👥', friend: '🫂', friends: '👯', family: '👨‍👩‍👧‍👦',
  gift: '🎁', present: '🎁', crown: '👑', king: '👑', queen: '👑', theme: '🎨',
  art: '🎨', sound: '🔊', mic: '🎙️', voice: '🎙️', lock: '🔒', key: '🔑',
  check: '✔️', warn: '⚠️', warning: '⚠️', alert: '🚨', pin: '📌', link: '🔗',
  photo: '📷', camera: '📷', video: '🎥', doctor: '🩺', health: '❤️‍🩹', peace: '✌️',
  luck: '🍀', lucky: '🍀', hope: '🤞',
};

export const EMOJI_PHRASE_MAP: Record<string, string> = {
  'good morning': '🌅',
  'good night': '🌙',
  'sweet dreams': '😴',
  'happy birthday': '🎂',
  'thank you': '🙏',
  'miss you': '🥹',
  'love you': '❤️',
  'on my way': '🛵',
  'well done': '👏',
  'fingers crossed': '🤞',
  'mind blown': '🤯',
  'thumbs up': '👍',
  'thumbs down': '👎',
  'high five': '🙌',
  'good luck': '🍀',
  'take care': '🤗',
  'see you': '👋',
  'happy diwali': '🪔',
  'happy holi': '🎨',
  'jai hind': '🇮🇳',
  'no problem': '👌',
  'my bad': '😅',
  'so proud': '🥹',
  'lets go': '🚀',
  "let's go": '🚀',
  'breaking news': '🚨',
  'tea time': '🍵',
  'chai time': '☕',
  'coffee break': '☕',
};

function findEmojiForContext(
  activeWordLower: string,
  prevWordLower: string,
  beforeText: string,
): string | null {
  const trailingClean = beforeText
    .toLowerCase()
    .replace(/[!?.:,;]+$/g, '')
    .trim();
  if (trailingClean.includes(' ')) {
    const tokens = trailingClean.split(/\s+/);
    if (tokens.length >= 2) {
      const twoWord = `${tokens[tokens.length - 2]} ${tokens[tokens.length - 1]}`;
      if (EMOJI_PHRASE_MAP[twoWord]) return EMOJI_PHRASE_MAP[twoWord];
    }
    if (tokens.length >= 3) {
      const threeWord = `${tokens[tokens.length - 3]} ${tokens[tokens.length - 2]} ${tokens[tokens.length - 1]}`;
      if (EMOJI_PHRASE_MAP[threeWord]) return EMOJI_PHRASE_MAP[threeWord];
    }
  }
  if (activeWordLower) {
    if (EMOJI_KEYWORD_MAP[activeWordLower]) return EMOJI_KEYWORD_MAP[activeWordLower];
    if (activeWordLower.length >= 3) {
      for (const [key, emoji] of Object.entries(EMOJI_KEYWORD_MAP)) {
        if (key.startsWith(activeWordLower) && key.length - activeWordLower.length <= 5) {
          return emoji;
        }
      }
    }
  }
  if (prevWordLower && EMOJI_KEYWORD_MAP[prevWordLower]) {
    return EMOJI_KEYWORD_MAP[prevWordLower];
  }
  return null;
}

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

const RAW_CORE_ENGLISH_WORDS: string[] = [
  // Top frequency core English (ordered roughly by everyday usage)
  'the','be','to','of','and','a','in','that','have','i','it','for','not','on','with','he','as','you','do','at',
  'this','but','his','by','from','they','we','say','her','she','or','an','will','my','one','all','would','there',
  'their','what','so','up','out','if','about','who','get','which','go','me','when','make','can','like','time','no',
  'just','him','know','take','people','into','year','your','good','some','could','them','see','other','than','then',
  'now','look','only','come','its','over','think','also','back','after','use','two','how','our','work','first','well',
  'way','even','new','want','because','any','these','give','day','most','us','are','was','were','been','being','has',
  'had','did','does','done','very','much','more','many','such','should','must','might','may','here','where','while',
  'before','between','through','during','without','again','under','never','always','often','still','every','great',
  'little','right','left','long','short','high','low','fast','slow','true','false','real','best','better','next','last',
  'same','own','both','each','few','open','close','start','stop','help','need','feel','try','leave','call','ask','keep',
  'let','begin','seem','show','hear','play','run','move','live','believe','hold','bring','happen','write','provide',
  'sit','stand','lose','pay','meet','include','continue','set','learn','change','lead','understand','watch','follow',
  'create','speak','read','allow','add','spend','grow','walk','win','offer','remember','love','consider','appear',
  'buy','wait','serve','send','expect','build','stay','fall','cut','reach','remain','suggest','raise','pass','sell',
  'require','report','decide','pull','break','turn','plan','share','talk','tell','find','put','mean','become','end',
  'talk','place','case','point','hand','part','world','life','thing','man','woman','child','school','state','family',
  'student','group','country','problem','fact','number','system','program','question','government','company','money',
  'story','water','room','mother','father','brother','sister','area','book','eye','job','word','business','issue',
  'side','kind','head','house','service','friend','power','hour','game','line','member','law','car','city','community',
  'name','team','minute','idea','kid','body','information','nothing','ago','social','level','office','door','health',
  'person','art','history','party','result','morning','reason','research','girl','boy','guy','moment','air','teacher',
  'force','education','food','music','movie','photo','picture','camera','video','paper','plan','table','chair','light',
  'dark','color','sound','voice','phone','message','text','email','address','letter','note','notes','list','task',
  'meeting','schedule','calendar','today','tomorrow','yesterday','tonight','week','weekend','month','monday','tuesday',
  'wednesday','thursday','friday','saturday','sunday','january','february','march','april','june','july','august',
  'september','october','november','december','spring','summer','autumn','winter','weather','rain','snow','sunny','cold',
  'hot','warm','cool','nice','kind','happy','sad','glad','angry','tired','sleep','dream','wake','early','late','ready',
  'busy','free','easy','hard','simple','clear','clean','fresh','sweet','quiet','loud','big','small','large','huge',
  'tiny','old','young','pretty','beautiful','cute','funny','amazing','awesome','wonderful','excellent','perfect',
  'fantastic','brilliant','lovely','special','important','useful','helpful','popular','famous','safe','careful',
  'sure','certain','exact','quick','soon','later','already','almost','enough','really','actually','probably',
  'definitely','especially','usually','finally','suddenly','quickly','slowly','easily','maybe','perhaps','however',
  'therefore','instead','though','although','until','since','unless','whether','together','apart','around','across',
  'along','behind','above','below','inside','outside','toward','towards','near','away','home','work','sleep','eat',
  'drink','coffee','tea','breakfast','lunch','dinner','cook','travel','trip','flight','train','hotel','airport','map',
  'drive','ride','shop','store','market','order','price','cost','card','cash','bank','account','password','login',
  'sign','save','load','sync','backup','restore','install','update','upgrade','version','release','build','test','fix',
  'check','review','edit','copy','paste','cut','undo','redo','select','clear','reset','delete','remove','search',
  'filter','sort','view','hide','expand','collapse','print','export','import','upload','download','file','folder',
  'image','link','page','screen','window','button','menu','panel','bar','tab','icon','box','form','field','input',
  'output','error','warning','success','status','online','offline','local','cloud','data','cache','memory','speed',
  'battery','power','charge','wifi','bluetooth','network','server','client','code','script','app','apps','mobile',
  'android','iphone','apple','google','samsung','pixel','tablet','laptop','desktop','mouse','cursor','keyboard',
  'mechanical','typewriter','vintage','switch','haptic','theme','themes','skin','skins','studio','design','custom',
  'palette','accent','corner','radius','shadow','glow','glass','liquid','cyberpunk','pastel','neon','minimal','classic',
  'modern','retro','cream','ivory','black','white','gray','grey','blue','green','red','crimson','orange','yellow',
  'purple','lavender','pink','sakura','mint','matcha','gold','silver','titanium','slate','obsidian','amber','coral',
  'compose','kotlin','gradle','github','action','actions','workflow','project','settings','toggle','enabled','disabled',
  'active','layout','qwerty','azerty','qwertz','dvorak','colemak','number','numbers','numpad','symbol','symbols',
  'accent','accents','space','spacebar','backspace','enter','return','shift','caps','lock','clipboard','history',
  'dictation','whisper','swipe','glide','gesture','typing','accuracy','practice','sentence','hello','hey','hi','bye',
  'goodbye','welcome','thanks','thank','please','sorry','excuse','congrats','congratulations','cheers','regards',
  'sincerely','appreciate','attached','confirm','kindly','reply','forward','subject','draft','sent','inbox','urgent',
  'reminder','question','answer','detail','details','option','options','feature','features','auto','correct',
  'autocorrect','spell','spelling','suggestion','suggestions','prediction','predictions','dictionary','personal',
  'language','bilingual','translate','translation','tone','casual','professional','concise','natural','formal',
  'proofread','writing','assist','smart','replies','bubble','floating','split','handed','incognito','private',
  'accessibility','reader','emoji','emojis','kaomoji','trail','ripple','spark','fireworks','splatter','goodlock',
  'keyscafe','swiftkey','gboard','microsoft','galaxy','material','achieve','argument','complete','different',
  'experience','favorite','interesting','knowledge','library','necessary','occasion','opinion','possible','receive',
  'separate','several','thought','weather','friends','smooth','crisp','tactile','click','thock','volume','strength',
  'height','blends','rows','testing','jumps','brown','fox','lazy','looks','feels','works','mode','press','pinned',
  'unpin','pad','zero','one','two','three','four','five','six','seven','eight','nine','ten','twenty','thirty',
  'forty','fifty','hundred','thousand','million','half','quarter','double','triple','single','both','either','neither',
  'nobody','somebody','anybody','everyone','everything','something','anything','nothing','somewhere','anywhere',
  'everywhere','nowhere','myself','yourself','himself','herself','itself','ourselves','themselves',
  // Common contractions
  "i'm","i've","i'll","i'd","don't","can't","won't","didn't","isn't","aren't","wasn't","weren't","doesn't",
  "haven't","hasn't","hadn't","couldn't","wouldn't","shouldn't","that's","it's","what's","who's","where's",
  "there's","here's","let's","you're","you've","you'll","you'd","we're","we've","we'll","they're","they've",
  "they'll","he's","she's","ain't",
  // Common Hinglish vocabulary
  'kya','kaise','mujhe','nahi','aap','bahut','bohot','yaar','bhai','main','mera','meri','mere','thik','theek',
  'kal','abhi','chalo','milte','sab','accha','achha','tu','tum','hum','woh','haan','han','bas','phir','kuch',
  'sahi','hal','haal','kar','baat','hain','hai','bhi','pata','karna','kahan','kab','badiya','badhiya','shukriya',
  'naam','kaam','hoon','tha','thi','subah','shaam','raat','thoda','aur','bola','lag','raha','rahi','arre','dost',
  'ghar','samay','waqt','pyaar','dil','yaad','khush','mast','ekdum','bilkul','zaroor','jaldi','ab','par','lekin',
  'kyunki','matlab','dekho','suno','chalta','aaj','paani','khana','chai',
];

const CORE_ENGLISH_WORDS: string[] = [];
const CORE_FREQ_RANK = new Map<string, number>();
for (const w of RAW_CORE_ENGLISH_WORDS) {
  const lower = w.toLowerCase();
  if (!CORE_FREQ_RANK.has(lower)) {
    CORE_FREQ_RANK.set(lower, CORE_ENGLISH_WORDS.length);
    CORE_ENGLISH_WORDS.push(w);
  }
}

const SECONDARY_DICTIONARIES: Record<Exclude<SecondaryLanguage, 'none'>, string[]> = {
  es: ['hola', 'gracias', 'buenos', 'dias', 'amigo', 'tiempo', 'teclado', 'mensaje', 'ahora', 'siempre', 'bueno', 'bien', 'casa', 'trabajo', 'mañana', 'noche', 'mundo', 'porque', 'como', 'donde', 'quiero', 'puedo', 'por', 'favor', 'perfecto', 'genial', 'claro'],
  fr: ['bonjour', 'merci', 'bonsoir', 'clavier', 'temps', 'demain', 'toujours', 'ami', 'travail', 'maison', 'bien', 'très', 'avec', 'pour', 'dans', 'comment', 'oui', 'non', 'beaucoup', 'super', 'parfait', 'salut', 'demande', 'encore'],
  de: ['hallo', 'danke', 'guten', 'morgen', 'tastatur', 'zeit', 'heute', 'immer', 'freund', 'arbeit', 'haus', 'sehr', 'bitte', 'auch', 'nicht', 'aber', 'weil', 'oder', 'noch', 'schön', 'perfekt', 'alles', 'gut', 'super'],
  pt: ['olá', 'obrigado', 'obrigada', 'bom', 'dia', 'teclado', 'tempo', 'hoje', 'amanhã', 'sempre', 'amigo', 'trabalho', 'casa', 'muito', 'como', 'onde', 'quero', 'posso', 'tudo', 'bem', 'ótimo', 'legal', 'claro'],
};

const NEXT_WORD_MAP: Record<string, string[]> = {
  the: ['quick', 'best', 'new', 'next', 'first', 'same'],
  a: ['good', 'great', 'new', 'quick', 'little', 'lot'],
  an: ['amazing', 'easy', 'important', 'awesome', 'idea'],
  thank: ['you', 'goodness', 'everyone'],
  thanks: ['for', 'again', 'a', 'so'],
  good: ['morning', 'night', 'idea', 'job', 'evening', 'luck'],
  great: ['job', 'idea', 'work', 'day', 'time'],
  happy: ['birthday', 'to', 'friday', 'weekend'],
  how: ['are', 'to', 'about', 'is', 'do'],
  what: ['is', 'are', 'do', 'about', 'time'],
  where: ['are', 'is', 'did', 'can'],
  when: ['are', 'is', 'will', 'can'],
  i: ['am', 'think', 'want', 'have', 'will', 'need'],
  "i'm": ['on', 'going', 'sorry', 'happy', 'ready', 'not'],
  "i'll": ['be', 'send', 'check', 'call', 'let'],
  "i've": ['been', 'got', 'just', 'done'],
  you: ['can', 'are', 'should', 'want', 'have', 'know'],
  "you're": ['welcome', 'right', 'amazing', 'the'],
  we: ['can', 'need', 'have', 'should', 'are', 'will'],
  they: ['are', 'have', 'will', 'can'],
  it: ['is', 'works', 'feels', 'looks', 'was'],
  "it's": ['a', 'not', 'so', 'very', 'great'],
  that: ['is', 'was', 'would', 'sounds', 'works'],
  this: ['is', 'keyboard', 'theme', 'week', 'morning'],
  please: ['send', 'check', 'confirm', 'let', 'find'],
  can: ['you', 'we', 'i', 'help'],
  could: ['you', 'we', 'i', 'be'],
  would: ['you', 'like', 'be', 'love'],
  should: ['be', 'we', 'i', 'have'],
  let: ['me', 'us', 'know'],
  "let's": ['go', 'meet', 'try', 'check', 'start'],
  on: ['my', 'the', 'time', 'your'],
  in: ['the', 'a', 'my', 'android', 'github'],
  at: ['the', 'home', 'work', 'all'],
  for: ['the', 'your', 'you', 'me', 'this'],
  with: ['the', 'you', 'me', 'my', 'a'],
  from: ['the', 'my', 'you', 'home'],
  to: ['be', 'the', 'do', 'make', 'test', 'see'],
  have: ['a', 'to', 'been', 'the', 'not'],
  do: ['you', 'not', 'it', 'that'],
  "don't": ['worry', 'forget', 'know', 'want'],
  "can't": ['wait', 'believe', 'do', 'find'],
  so: ['much', 'good', 'cool', 'excited'],
  very: ['good', 'nice', 'happy', 'important', 'helpful'],
  my: ['name', 'friend', 'phone', 'way', 'favorite'],
  your: ['time', 'help', 'day', 'message'],
  just: ['checking', 'wanted', 'got', 'now'],
  see: ['you', 'the', 'it', 'what'],
  call: ['me', 'you', 'later', 'back'],
  send: ['me', 'it', 'the', 'you'],
  going: ['to', 'home', 'well', 'out'],
  want: ['to', 'a', 'you', 'some'],
  need: ['to', 'a', 'help', 'some'],
  love: ['it', 'this', 'you', 'the'],
  sorry: ['for', 'i', 'about', 'to'],
  hello: ['everyone', 'there', 'friend', 'how'],
  hey: ['there', 'how', 'what', 'everyone'],
  hi: ['there', 'everyone', 'how', 'team'],
  best: ['regards', 'wishes', 'thing', 'theme'],
  mechanical: ['keyboard', 'switch', 'feel'],
  typecraft: ['ime', 'brings', 'keyboard'],
  // Hinglish bigrams
  kya: ['hal', 'kar', 'baat', 'hua'],
  kaise: ['ho', 'hain', 'chal'],
  mujhe: ['bhi', 'nahi', 'pata', 'lag'],
  nahi: ['hai', 'ho', 'karna', 'pata'],
  aap: ['kaise', 'kahan', 'kab', 'theek'],
  bahut: ['accha', 'badiya', 'shukriya', 'mast'],
  bohot: ['accha', 'sahi', 'badiya'],
  yaar: ['kya', 'kal', 'abhi', 'bhai'],
  bhai: ['kya', 'kal', 'milte', 'theek'],
  main: ['abhi', 'thik', 'ghar', 'aa'],
  mera: ['naam', 'phone', 'kaam', 'ghar'],
  thik: ['hai', 'hoon', 'tha'],
  theek: ['hai', 'hoon', 'tha'],
  kal: ['milte', 'subah', 'shaam'],
  abhi: ['kya', 'nahi', 'kar', 'ghar'],
  chalo: ['phir', 'milte', 'chai'],
  milte: ['hain', 'kal', 'phir'],
  sab: ['thik', 'theek', 'badiya'],
  accha: ['hai', 'lag', 'theek'],
  tu: ['kahan', 'kab', 'thik'],
  tum: ['kahan', 'kaise', 'kab'],
  hum: ['sab', 'kal', 'milte'],
  woh: ['bhi', 'nahi', 'hai'],
  haan: ['bhai', 'yaar', 'thik', 'bilkul'],
  bas: ['thoda', 'abhi', 'kar'],
  phir: ['milte', 'se', 'baad'],
  kuch: ['nahi', 'bhi', 'aur'],
  sahi: ['hai', 'baat', 'bola'],
  aaj: ['kal', 'subah', 'raat', 'kya'],
};

const COMMON_TYPOS: Record<string, string> = {
  teh: 'the', hte: 'the', adn: 'and', nad: 'and', taht: 'that', waht: 'what',
  wiht: 'with', wtih: 'with', thier: 'their', theri: 'their', recieve: 'receive',
  seperate: 'separate', occured: 'occurred', becuase: 'because', beacuse: 'because',
  definately: 'definitely', definitly: 'definitely', wierd: 'weird', freind: 'friend',
  untill: 'until', tommorow: 'tomorrow', tommorrow: 'tomorrow', acheive: 'achieve',
  belive: 'believe', calender: 'calendar', langauge: 'language', keybord: 'keyboard',
  keybaord: 'keyboard', keboard: 'keyboard', typewritter: 'typewriter', mechnical: 'mechanical',
  dont: "don't", cant: "can't", wont: "won't", im: "I'm", ive: "I've", youre: "you're",
  didnt: "didn't", isnt: "isn't", doesnt: "doesn't", thats: "that's", whats: "what's",
  youll: "you'll", weve: "we've", theyre: "they're", lets: "let's", havent: "haven't",
  hasnt: "hasn't", couldnt: "couldn't", wouldnt: "wouldn't", shouldnt: "shouldn't",
  accomodate: 'accommodate', adress: 'address', bussiness: 'business', diffrent: 'different',
  excellant: 'excellent', favroite: 'favorite', goverment: 'government', intresting: 'interesting',
  knowlege: 'knowledge', libary: 'library', minite: 'minute', neccessary: 'necessary',
  oppinion: 'opinion', posible: 'possible', queston: 'question', realyl: 'really',
  remeber: 'remember', shoud: 'should', woudl: 'would', coudl: 'could',
  helllo: 'hello', helo: 'hello', thnaks: 'thanks', thx: 'thanks', thankyou: 'thank you',
  speling: 'spelling', writting: 'writing', mesage: 'message', settigns: 'settings',
  tiem: 'time', lvoe: 'love', jsut: 'just', wrok: 'work', hlep: 'help', tpye: 'type',
  godo: 'good', goood: 'good', niht: 'night', mroning: 'morning', tody: 'today',
  pkease: 'please', pleae: 'please', plese: 'please', sory: 'sorry', sorrry: 'sorry',
  abotu: 'about', aobut: 'about', bakc: 'back', fro: 'for', fo: 'of',
  hav: 'have', haev: 'have', kwno: 'know', konw: 'know', mkae: 'make', moer: 'more',
  mroe: 'more', ohter: 'other', ovre: 'over', peopel: 'people', poeple: 'people',
  shwo: 'show', smoe: 'some', thign: 'thing', thnig: 'thing', thsi: 'this',
  tihs: 'this', veyr: 'very', wnated: 'wanted', wnat: 'want', yera: 'year',
  yuor: 'your', yoru: 'your', sugesstion: 'suggestion', sugestions: 'suggestions',
  sugestion: 'suggestion', suggetions: 'suggestions', awsome: 'awesome', amzing: 'amazing',
  beutiful: 'beautiful', perfct: 'perfect', hapy: 'happy', happpy: 'happy',
  tomorow: 'tomorrow', yestreday: 'yesterday', wendsday: 'wednesday', febuary: 'february',
};

const QWERTY_COORDS: Record<string, [number, number]> = {
  q: [0, 0], w: [1, 0], e: [2, 0], r: [3, 0], t: [4, 0], y: [5, 0], u: [6, 0], i: [7, 0], o: [8, 0], p: [9, 0],
  a: [0.3, 1], s: [1.3, 1], d: [2.3, 1], f: [3.3, 1], g: [4.3, 1], h: [5.3, 1], j: [6.3, 1], k: [7.3, 1], l: [8.3, 1],
  z: [0.8, 2], x: [1.8, 2], c: [2.8, 2], v: [3.8, 2], b: [4.8, 2], n: [5.8, 2], m: [6.8, 2],
};

function isAdjacentKey(a: string, b: string): boolean {
  const ca = QWERTY_COORDS[a];
  const cb = QWERTY_COORDS[b];
  if (!ca || !cb) return false;
  const dx = ca[0] - cb[0];
  const dy = ca[1] - cb[1];
  return dx * dx + dy * dy <= 2.3;
}

/**
 * Optimal String Alignment (Damerau-Levenshtein) distance.
 * Scores single adjacent transpositions ("teh" -> "the", "tiem" -> "time") as distance 1.
 */
export function damerauLevenshtein(a: string, b: string): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 2) return 3;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;

  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[la][lb];
}

function substitutionIsAdjacent(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diffs = 0;
  let adj = false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      diffs += 1;
      if (diffs === 1) adj = isAdjacentKey(a[i], b[i]);
      if (diffs > 1) return false;
    }
  }
  return diffs === 1 && adj;
}

const TRIGRAM_NEXT_WORD_MAP: Record<string, string[]> = {
  'thank you': ['so', 'for', 'very'],
  'thanks for': ['the', 'your', 'letting'],
  'looking forward': ['to', 'for', 'hearing'],
  'happy birthday': ['to', 'hope', 'have'],
  'on my': ['way', 'own', 'phone'],
  'see you': ['soon', 'tomorrow', 'later'],
  'how are': ['you', 'things', 'they'],
  'what are': ['you', 'we', 'your'],
  'let me': ['know', 'check', 'help'],
  'i am': ['sorry', 'happy', 'working'],
  'i will': ['be', 'send', 'check'],
  'i would': ['love', 'like', 'be'],
  'i have': ['been', 'already', 'not'],
  'can you': ['please', 'send', 'check'],
  'could you': ['please', 'send', 'share'],
  'please let': ['me', 'us', 'him'],
  'good morning': ['everyone', 'have', 'how'],
  'good night': ['sleep', 'everyone', 'see'],
  'have a': ['great', 'good', 'wonderful'],
  'would love': ['to', 'that', 'it'],
  'as soon': ['as', 'possible', 'i'],
  'in the': ['morning', 'next', 'meantime'],
  'at the': ['moment', 'same', 'end'],
  'by the': ['way', 'end', 'time'],
  'made in': ['india', 'the', 'house'],
  'buy me': ['a', 'some', 'the'],
};

export function getActiveWordToken(text: string, cursorPos: number): {
  word: string;
  start: number;
  end: number;
  prevWord: string;
  prevTwoWords: string;
} {
  const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
  const before = text.slice(0, safeCursor);
  const match = before.match(/([A-Za-zÀ-ÿ']+)$/);
  const word = match ? match[1] : '';
  const start = safeCursor - word.length;
  const priorText = before.slice(0, start).trimEnd();
  const prevTokens = priorText.match(/([A-Za-zÀ-ÿ']+)/g) ?? [];
  const prevWord = prevTokens.length > 0 ? prevTokens[prevTokens.length - 1].toLowerCase() : '';
  const prevTwoWords =
    prevTokens.length >= 2
      ? `${prevTokens[prevTokens.length - 2].toLowerCase()} ${prevWord}`
      : '';
  return {
    word,
    start,
    end: safeCursor,
    prevWord,
    prevTwoWords,
  };
}

function matchCase(source: string, target: string): string {
  if (!source) return target;
  if (target === "I'm" || target === "I've" || target === "I'll" || target === "I'd") {
    return source === source.toUpperCase() && source.length > 1 ? target.toUpperCase() : target;
  }
  if (source === source.toUpperCase() && source.length > 1) return target.toUpperCase();
  if (source[0] === source[0].toUpperCase()) return target[0].toUpperCase() + target.slice(1);
  return target;
}

export interface SmartSuggestionOptions {
  shortcuts?: TextShortcut[];
  emojiSuggestions?: boolean;
  inlineCalculator?: boolean;
  wordFrequencies?: Record<string, number>;
  capitalizeNext?: boolean;
}

function isKnownWord(lower: string, personalLower: Set<string>, bilingualSet: Set<string>): boolean {
  return personalLower.has(lower) || CORE_FREQ_RANK.has(lower) || bilingualSet.has(lower);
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

  const { word, prevWord, prevTwoWords } = getActiveWordToken(text, cursorPos);
  const lower = word.toLowerCase();
  const freq = options.wordFrequencies ?? {};
  const capNext = Boolean(options.capitalizeNext);

  if (!lower) {
    const trigramList = prevTwoWords ? TRIGRAM_NEXT_WORD_MAP[prevTwoWords] : undefined;
    const nextList =
      trigramList ??
      NEXT_WORD_MAP[prevWord] ??
      (capNext ? ['I', 'The', 'Good'] : ['the', 'to', 'and']);
    const ranked = [...nextList].sort((a, b) => (freq[b.toLowerCase()] ?? 0) - (freq[a.toLowerCase()] ?? 0));
    const base: SuggestionItem[] = ranked.slice(0, 3).map((w) => ({
      word: capNext ? w[0].toUpperCase() + w.slice(1) : w,
      source: 'next',
    }));
    if (options.emojiSuggestions) {
      const em = findEmojiForContext('', prevWord, before);
      if (em) {
        return [{ word: em, source: 'emoji' as const, replaceLen: 0 }, base[0], base[1]].filter(Boolean);
      }
    }
    return base;
  }

  const bilingualPool = secondaryLang === 'none' ? [] : SECONDARY_DICTIONARIES[secondaryLang];
  const bilingualSet = new Set(bilingualPool.map((w) => w.toLowerCase()));
  const personalLower = new Set(personalWords.map((w) => w.toLowerCase()));
  const wordKnown = isKnownWord(lower, personalLower, bilingualSet);

  const uniqueCandidates = new Map<string, { word: string; source: SuggestionItem['source'] }>();
  for (const w of personalWords) {
    const l = w.toLowerCase();
    if (!uniqueCandidates.has(l)) uniqueCandidates.set(l, { word: w, source: 'personal' });
  }
  for (const w of CORE_ENGLISH_WORDS) {
    const l = w.toLowerCase();
    if (!uniqueCandidates.has(l)) uniqueCandidates.set(l, { word: w, source: 'dict' });
  }
  for (const w of bilingualPool) {
    const l = w.toLowerCase();
    if (!uniqueCandidates.has(l)) uniqueCandidates.set(l, { word: w, source: 'bilingual' });
  }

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
    const em = findEmojiForContext(lower, '', before);
    if (em) {
      results.push({ word: em, source: 'emoji', replaceLen: 0 });
    }
  }

  const knownFix = !personalLower.has(lower) ? COMMON_TYPOS[lower] : undefined;
  if (knownFix && knownFix.toLowerCase() !== lower) {
    const fixedWord = matchCase(word, knownFix);
    results.push({
      word: fixedWord,
      isCorrection: true,
      isSafeAutoCorrect: true,
      source: 'dict',
    });
    uniqueSeen.add(knownFix.toLowerCase());
  }

  // Score ALL prefix matches across the full pool (no premature break!)
  const prefixScored: Array<{ item: SuggestionItem; score: number }> = [];
  for (const [cLower, entry] of uniqueCandidates) {
    if (uniqueSeen.has(cLower)) continue;
    if (cLower.startsWith(lower)) {
      const rank = CORE_FREQ_RANK.get(cLower) ?? 900;
      const userBoost = Math.min(850, (freq[cLower] ?? 0) * 140);
      const personalBoost = entry.source === 'personal' ? 220 : 0;
      const exactBoost = cLower === lower ? 500 : 0;
      const freqScore = Math.max(0, 700 - rank * 0.7);
      const lenPenalty = Math.max(0, cLower.length - lower.length) * 14;
      const score = exactBoost + userBoost + personalBoost + freqScore - lenPenalty;
      prefixScored.push({
        item: { word: matchCase(word, entry.word), source: entry.source },
        score,
      });
    }
  }
  prefixScored.sort((a, b) => b.score - a.score);

  for (const scored of prefixScored) {
    if (results.length >= 3) break;
    const key = scored.item.word.toLowerCase();
    if (!uniqueSeen.has(key)) {
      results.push(scored.item);
      uniqueSeen.add(key);
    }
  }

  // Damerau-Levenshtein fuzzy fallback when prefix matches are sparse or word is unknown
  if ((results.length < 3 || !wordKnown) && lower.length >= 3 && !personalLower.has(lower)) {
    const fuzzy: Array<{ word: string; dist: number; score: number; source: SuggestionItem['source'] }> = [];
    for (const [cLower, entry] of uniqueCandidates) {
      if (uniqueSeen.has(cLower)) continue;
      if (Math.abs(cLower.length - lower.length) > 2) continue;
      const dist = damerauLevenshtein(lower, cLower);
      if (dist === 0 || dist > (lower.length >= 5 ? 2 : 1)) continue;

      const rank = CORE_FREQ_RANK.get(cLower) ?? 900;
      const userBoost = (freq[cLower] ?? 0) * 45;
      const adjBonus = dist === 1 && substitutionIsAdjacent(lower, cLower) ? 140 : 0;
      const firstMatchBonus = cLower[0] === lower[0] ? 90 : 0;
      const score = (dist === 1 ? 600 : 280) + Math.max(0, 350 - rank * 0.4) + userBoost + adjBonus + firstMatchBonus;
      fuzzy.push({
        word: matchCase(word, entry.word),
        dist,
        score,
        source: entry.source,
      });
    }
    fuzzy.sort((a, b) => b.score - a.score);

    for (const f of fuzzy) {
      if (results.length >= 3) break;
      const key = f.word.toLowerCase();
      if (!uniqueSeen.has(key)) {
        const safeAuto = !wordKnown && lower.length >= 4 && f.dist === 1;
        results.push({
          word: f.word,
          isCorrection: f.dist === 1,
          isSafeAutoCorrect: safeAuto,
          source: f.source,
        });
        uniqueSeen.add(key);
      }
    }
  }

  // Ensure the user can always tap their literal typed word when top candidate differs
  const hasLiteral = results.some((r) => r.word.toLowerCase() === lower);
  const hasSpecial = results.some((r) => r.source === 'shortcut' || r.source === 'emoji' || r.source === 'math');
  if (!hasLiteral && !hasSpecial && lower.length >= 2) {
    const literalItem: SuggestionItem = {
      word,
      isLiteral: true,
      source: 'personal',
    };
    if (results.length >= 3) {
      // Preserve primary correction + best completion, put literal typed word in slot 2
      return [results[0], literalItem, results[1]];
    }
    results.push(literalItem);
  }

  // Make sure a strong safe correction moves to slot 0 (which TypeCraftKeyboard places in center!)
  if (results.length >= 2 && !results[0].isSafeAutoCorrect) {
    const corrIdx = results.findIndex((r) => r.isSafeAutoCorrect);
    if (corrIdx > 0) {
      const [corr] = results.splice(corrIdx, 1);
      results.unshift(corr);
    }
  }

  return results.slice(0, 3);
}

/**
 * Live Spell Check scanner returning misspelled words with one-tap fix suggestions.
 * Checks both known typos and clear unknown distance-1 Damerau-Levenshtein mistakes.
 */
export function checkSpelling(
  text: string,
  personalWords: string[],
  secondaryLang: SecondaryLanguage,
): SpellCheckIssue[] {
  const issues: SpellCheckIssue[] = [];
  const personalSet = new Set(personalWords.map((w) => w.toLowerCase()));
  const bilingualSet = new Set(
    (secondaryLang === 'none' ? [] : SECONDARY_DICTIONARIES[secondaryLang]).map((w) => w.toLowerCase()),
  );
  const regex = /\b([A-Za-z']{2,})\b/g;
  let match: RegExpExecArray | null;

  // Flag repeated duplicate words (e.g. "the the")
  const dupRegex = /\b([A-Za-z]+)\s+\1\b/gi;
  let dupMatch: RegExpExecArray | null;
  while ((dupMatch = dupRegex.exec(text)) !== null) {
    issues.push({
      word: dupMatch[0],
      suggestion: dupMatch[1],
      start: dupMatch.index,
      end: dupMatch.index + dupMatch[0].length,
    });
  }

  // Flag standalone lowercase "i"
  const lowerIRegex = /(^|[\s([{"'])i(?=[\s.,!?;:)\]}"']|$)/g;
  let iMatch: RegExpExecArray | null;
  while ((iMatch = lowerIRegex.exec(text)) !== null) {
    const pos = iMatch.index + iMatch[1].length;
    issues.push({
      word: 'i',
      suggestion: 'I',
      start: pos,
      end: pos + 1,
    });
  }

  while ((match = regex.exec(text)) !== null) {
    const word = match[1];
    const lower = word.toLowerCase();
    if (personalSet.has(lower) || bilingualSet.has(lower)) continue;

    const known = COMMON_TYPOS[lower];
    if (known && known.toLowerCase() !== lower) {
      issues.push({
        word,
        suggestion: matchCase(word, known),
        start: match.index,
        end: match.index + word.length,
      });
    } else if (lower.length >= 4 && !CORE_FREQ_RANK.has(lower) && word === word.toLowerCase()) {
      // Only flag lowercase unknown words with an unmistakable distance-1 fix
      let best: { word: string; rank: number } | null = null;
      for (const candidate of CORE_ENGLISH_WORDS) {
        const cLower = candidate.toLowerCase();
        if (Math.abs(cLower.length - lower.length) > 1) continue;
        if (damerauLevenshtein(lower, cLower) === 1) {
          const rank = CORE_FREQ_RANK.get(cLower) ?? 9999;
          if (!best || rank < best.rank) {
            best = { word: candidate, rank };
          }
        }
      }
      if (best && best.rank < 650) {
        issues.push({
          word,
          suggestion: matchCase(word, best.word),
          start: match.index,
          end: match.index + word.length,
        });
      }
    }
    if (issues.length >= 6) break;
  }

  return issues;
}

export function decodeSwipePath(
  visitedLetters: string[],
  personalWords: string[],
  secondaryLang: SecondaryLanguage,
  wordFrequencies: Record<string, number> = {},
): string | null {
  if (visitedLetters.length < 2) return null;
  const compressed: string[] = [];
  for (const ch of visitedLetters) {
    const l = ch.toLowerCase();
    if (!/[a-z]/.test(l)) continue;
    if (compressed[compressed.length - 1] !== l) compressed.push(l);
  }
  if (compressed.length < 2) return null;

  const first = compressed[0];
  const last = compressed[compressed.length - 1];
  const bilingualPool = secondaryLang === 'none' ? [] : SECONDARY_DICTIONARIES[secondaryLang];
  const personalSet = new Set(personalWords.map((w) => w.toLowerCase()));
  const pool = [...personalWords, ...CORE_ENGLISH_WORDS, ...bilingualPool];
  const seen = new Set<string>();

  let bestWord: string | null = null;
  let bestScore = -1;

  for (const candidate of pool) {
    const w = candidate.toLowerCase();
    if (seen.has(w) || w.length < 2 || !/^[a-z]+$/.test(w)) continue;
    seen.add(w);

    const firstExact = w[0] === first;
    const lastExact = w[w.length - 1] === last;
    if (!firstExact && !isAdjacentKey(w[0], first)) continue;
    if (!lastExact && !isAdjacentKey(w[w.length - 1], last)) continue;

    let pIdx = 0;
    let matched = 0;
    for (let i = 0; i < w.length; i++) {
      const target = w[i];
      if (i > 0 && target === w[i - 1]) {
        matched += 0.9;
        continue;
      }
      const found = compressed.indexOf(target, pIdx);
      if (found !== -1) {
        matched += 1;
        pIdx = found + 1;
      } else if (i > 0 && i < w.length - 1 && pIdx < compressed.length) {
        let adjIdx = -1;
        for (let k = pIdx; k < compressed.length; k++) {
          if (isAdjacentKey(compressed[k], target)) {
            adjIdx = k;
            break;
          }
        }
        if (adjIdx !== -1) {
          matched += 0.55;
          pIdx = adjIdx + 1;
        }
      }
    }

    const coverage = matched / w.length;
    if (coverage < 0.72) continue;
    const exactEndsBonus = (firstExact ? 0.25 : 0) + (lastExact ? 0.25 : 0);
    const lengthPenalty = Math.abs(w.length - compressed.length) * 0.08;
    const rank = CORE_FREQ_RANK.get(w) ?? 900;
    const freqBonus = Math.max(0, 0.22 - rank * 0.00022);
    const userBonus = Math.min(0.4, (wordFrequencies[w] ?? 0) * 0.06) + (personalSet.has(w) ? 0.16 : 0);
    const score = coverage + exactEndsBonus + freqBonus + userBonus - lengthPenalty;
    if (score > bestScore) {
      bestScore = score;
      bestWord = candidate;
    }
  }

  if (!bestWord && compressed.length === 2) {
    const pair = compressed.join('');
    if (CORE_FREQ_RANK.has(pair) || personalSet.has(pair)) {
      return pair;
    }
  }
  return bestWord;
}

export type VoiceCommand =
  | { type: 'stop' }
  | { type: 'newline' }
  | { type: 'paragraph' }
  | { type: 'delete_last_word' }
  | { type: 'clear_all' }
  | { type: 'send' }
  | { type: 'text'; text: string };

export function parseVoiceCommand(raw: string): VoiceCommand {
  const normalized = raw.trim().toLowerCase().replace(/[.!?]+$/, '').trim();
  if (
    normalized === 'stop listening' ||
    normalized === 'stop dictation' ||
    normalized === 'pause listening' ||
    normalized === 'hands free off'
  ) {
    return { type: 'stop' };
  }
  if (normalized === 'new line' || normalized === 'next line') {
    return { type: 'newline' };
  }
  if (normalized === 'new paragraph') {
    return { type: 'paragraph' };
  }
  if (
    normalized === 'scratch that' ||
    normalized === 'delete that' ||
    normalized === 'delete last word' ||
    normalized === 'undo that'
  ) {
    return { type: 'delete_last_word' };
  }
  if (normalized === 'clear all' || normalized === 'clear text') {
    return { type: 'clear_all' };
  }
  if (normalized === 'send message' || normalized === 'hit enter' || normalized === 'press enter') {
    return { type: 'send' };
  }
  return { type: 'text', text: raw.trim() };
}

export function cleanDictatedTranscript(raw: string, tone: DictationTone): string {
  let s = raw.trim();
  if (!s) return '';

  // Spoken punctuation conversion
  s = s
    .replace(/\b(new paragraph)\b/gi, '\n\n')
    .replace(/\b(new line|next line)\b/gi, '\n')
    .replace(/\b(full stop|period)\b/gi, '.')
    .replace(/\b(comma)\b/gi, ',')
    .replace(/\b(question mark)\b/gi, '?')
    .replace(/\b(exclamation mark|exclamation point)\b/gi, '!')
    .replace(/\b(semicolon)\b/gi, ';')
    .replace(/\b(colon)\b/gi, ':');

  s = s.replace(/\b(um+|uh+|er+|ah+|hmm+|you know|sort of like|kind of like|i mean)\b[,\s]*/gi, ' ');
  s = s.replace(/(^|[.!?]\s+)(so+|like|basically|actually)\s*,?\s+/gi, '$1');
  s = s.replace(/[ \t]+/g, ' ').replace(/\n /g, '\n').replace(/ \n/g, '\n').trim();
  s = s.replace(/\b([A-Za-z']+)\b/g, (w) => {
    const fix = COMMON_TYPOS[w.toLowerCase()];
    return fix ? matchCase(w, fix) : w;
  });
  s = s.replace(/\bi\b/g, 'I');
  s = s.replace(/\s+([.,!?;:])/g, '$1');
  s = s.replace(/(^|[.!?\n]\s*)([a-z])/g, (_, prefix: string, ch: string) => prefix + ch.toUpperCase());

  if (tone === 'casual') {
    s = s.replace(/\bhello\b/gi, 'Hey');
    s = s.replace(/\.$/, '');
  } else if (tone === 'professional') {
    s = s.replace(/\bhey\b/gi, 'Hello');
    s = s.replace(/\bthanks\b/gi, 'Thank you');
    s = s.replace(/\bgonna\b/gi, 'going to');
    s = s.replace(/\bwanna\b/gi, 'want to');
    if (!/[.!?\n]$/.test(s)) s += '.';
  } else if (tone === 'concise') {
    s = s.replace(/\b(just wanted to say that|in order to|at the moment)\b/gi, 'to');
    s = s.replace(/\b(very|really|extremely)\s+/gi, '');
    s = s.replace(/[ \t]+/g, ' ').trim();
    if (!/[.!?\n]$/.test(s)) s += '.';
  } else {
    if (!/[.!?\n]$/.test(s)) s += '.';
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

  if (action === 'proofread' || action === 'fix_grammar') {
    let out = text
      .replace(/[ \t]+/g, ' ')
      .replace(/\s+([.,!?;:])/g, '$1')
      .replace(/([.,!?;:])([A-Za-z])/g, '$1 $2')
      .replace(/\b([A-Za-z]+)\s+\1\b/gi, '$1');
    out = out.replace(/\b([A-Za-z']+)\b/g, (w) => {
      const fix = COMMON_TYPOS[w.toLowerCase()];
      return fix ? matchCase(w, fix) : w;
    });
    out = out.replace(/\bi\b/g, 'I');
    out = out.replace(/(^|[.!?\n]\s*)([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
    if (action === 'proofread' && !/[.!?]$/.test(out)) out += '.';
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

  if (action === 'friendly') {
    let out = applyWritingAssist(text, 'proofread');
    out = out
      .replace(/\bHello\b/g, 'Hi there')
      .replace(/\bPlease let me know\b/gi, 'Let me know whenever you can')
      .replace(/\.$/, '!');
    return out;
  }

  if (action === 'confident') {
    let out = applyWritingAssist(text, 'proofread');
    out = out
      .replace(/\b(just wanted to say that|i think that|maybe|perhaps|sort of|kind of|i guess)\s+/gi, '')
      .replace(/\bsorry to bother you,?\s*/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    out = out.replace(/(^|[.!?]\s+)([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
    if (!/[.!?]$/.test(out)) out += '.';
    return out;
  }

  if (action === 'polite') {
    const base = applyWritingAssist(text, 'proofread')
      .replace(/\bhey\b/gi, 'Hello')
      .replace(/\bthanks\b/gi, 'Thank you so much')
      .replace(/\bcan you\b/gi, 'Could you kindly')
      .replace(/\bsend me\b/gi, 'please share')
      .replace(/\bi need\b/gi, 'I would really appreciate');
    if (/\b(please|kindly|thank you|appreciate)\b/i.test(base)) {
      return base;
    }
    return `Kindly note: ${base[0].toLowerCase()}${base.slice(1)}`;
  }

  if (action === 'witty') {
    const base = applyWritingAssist(text, 'fix_grammar')
      .replace(/\bvery good\b/gi, "chef's kiss")
      .replace(/\bgreat\b/gi, 'awesome')
      .replace(/\bbusy\b/gi, 'juggling a hundred tabs')
      .replace(/\bsorry\b/gi, 'my bad')
      .replace(/[.!]+$/, '');
    return `${base} — not bad, right? 😉`;
  }

  if (action === 'emojify') {
    let out = applyWritingAssist(text, 'fix_grammar');
    const emojiPairs: Array<[RegExp, string]> = [
      [/\bhappy\b/gi, 'happy 😊'],
      [/\blove\b/gi, 'love ❤️'],
      [/\bthank you\b/gi, 'thank you 🙏'],
      [/\bthanks\b/gi, 'thanks 🙏'],
      [/\bgreat\b/gi, 'great 👍'],
      [/\bawesome\b/gi, 'awesome 🔥'],
      [/\bcoffee\b/gi, 'coffee ☕'],
      [/\bparty\b/gi, 'party 🎉'],
      [/\bgood morning\b/gi, 'good morning ☀️'],
      [/\bgood night\b/gi, 'good night 🌙'],
      [/\brocket\b/gi, 'rocket 🚀'],
      [/\bidea\b/gi, 'idea 💡'],
      [/\bwork\b/gi, 'work 💻'],
      [/\bfood\b/gi, 'food 🍕'],
    ];
    for (const [re, rep] of emojiPairs) {
      out = out.replace(re, rep);
    }
    return /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(out) ? out : `${out} ✨`;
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
      .replace(/\b([A-Za-z]+)\s+\1\b/gi, '$1')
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
  { id: 'fix_grammar', label: 'Fix Grammar' },
  { id: 'formal', label: 'Formal' },
  { id: 'friendly', label: 'Friendly' },
  { id: 'confident', label: 'Confident' },
  { id: 'polite', label: 'Polite' },
  { id: 'witty', label: 'Witty' },
  { id: 'emojify', label: 'Emoji' },
  { id: 'casual', label: 'Casual' },
  { id: 'concise', label: 'Concise' },
  { id: 'expand', label: 'Expand' },
  { id: 'bullet', label: 'Bullets' },
  { id: 'title_case', label: 'Title Case' },
  { id: 'upper', label: 'UPPER' },
  { id: 'lower', label: 'lower' },
];

export type ReplyTone = 'casual' | 'professional' | 'concise';

export interface IncomingMessagePreset {
  id: string;
  sender: string;
  text: string;
}

export const INCOMING_MESSAGE_PRESETS: IncomingMessagePreset[] = [
  { id: 'meet', sender: 'Aarav', text: 'Can we meet at 4 PM today?' },
  { id: 'late', sender: 'Priya', text: 'Are you running late or on the way?' },
  { id: 'bday', sender: 'Rohan', text: 'Happy birthday! Wishing you an amazing year 🎉' },
  { id: 'file', sender: 'Neha', text: 'Did you get a chance to send the report file?' },
  { id: 'dinner', sender: 'Kabir', text: 'Dinner tonight? Thinking biryani or pizza.' },
  { id: 'call', sender: 'Ananya', text: 'Are you free for a quick call?' },
];

/**
 * Instant, zero-latency automated reply generator modeled after Gboard / Messages Smart Reply.
 * Classifies incoming message intent and adapts replies to Casual, Professional, or Concise tone.
 */
export function generateAutoReplies(incomingRaw: string, tone: ReplyTone = 'casual'): string[] {
  const msg = incomingRaw.trim().toLowerCase();
  if (!msg) {
    if (tone === 'professional') {
      return ['Thank you for reaching out.', 'Noted, I will follow up shortly.', 'Sounds good—let us connect soon.'];
    }
    if (tone === 'concise') {
      return ['Sounds good!', 'On it.', 'Got it, thanks.'];
    }
    return ['Hey! Sounds good 😊', 'Got it, thanks!', 'Talk soon 👋'];
  }

  const has = (re: RegExp) => re.test(msg);

  let replies: string[];
  if (has(/\b(birthday|bday|congrats|congratulations|celebrat)/)) {
    replies =
      tone === 'professional'
        ? ['Thank you so much for your kind wishes!', 'Really appreciate the thoughtful message.', 'Thank you—wishing you the best as well!']
        : tone === 'concise'
          ? ['Thank you! 🎉', 'Means a lot!', 'Appreciate it 🙏']
          : ['Thank you so much!! 🥰🎉', 'Aww, that made my day! Thank you!', 'Appreciate it a ton! Let’s celebrate soon 🎂'];
  } else if (has(/\b(late|eta|where are you|on the way|omw|reach|arrive)/)) {
    replies =
      tone === 'professional'
        ? ['I am on my way and will arrive shortly.', 'Running a few minutes behind—thank you for waiting.', 'Almost there, will update you in 5 minutes.']
        : tone === 'concise'
          ? ['On my way!', '5 mins away.', 'Almost there!']
          : ['On my way! Be there in 10 mins 🛵', 'Just stepped out, almost there!', 'Traffic slowed me down a bit—reaching soon 😅'];
  } else if (has(/\b(meet|meeting|schedule|4 ?pm|3 ?pm|5 ?pm|tomorrow|today|time|reschedule)/)) {
    replies =
      tone === 'professional'
        ? ['Yes, that time works well for me.', 'Could we push it by 30 minutes?', 'Let me check my calendar and confirm shortly.']
        : tone === 'concise'
          ? ['Works for me!', 'Can we do later?', 'I’ll confirm soon.']
          : ['Yep, works great for me! 👍', 'Can we shift it by 30 mins?', 'Let me check and get right back to you!'];
  } else if (has(/\b(call|phone|ring|talk|zoom|speak)/)) {
    replies =
      tone === 'professional'
        ? ['I am available for a quick call now.', 'Could we speak in 15 minutes?', 'Please share a convenient time and I will call back.']
        : tone === 'concise'
          ? ['Sure, call now!', 'Give me 10 mins.', 'Can I text?']
          : ['Sure, free now! Give me a ring 📞', 'In a task right now—can I call in 15 mins?', 'Hey! Better to text for a bit if that works?'];
  } else if (has(/\b(file|report|doc|document|send|share|review|deck|pdf|update|finish|done)/)) {
    replies =
      tone === 'professional'
        ? ['I will share the updated file shortly.', 'Just wrapping up final checks and sending it over.', 'Yes, it is completed—sending now.']
        : tone === 'concise'
          ? ['Sending now!', 'Almost done.', 'Will share today.']
          : ['Just finishing up—sending it over soon! 📎', 'Yep, done! Dropping it in your inbox now.', 'On it! You’ll have it in a few mins 👍'];
  } else if (has(/\b(dinner|lunch|coffee|chai|pizza|biryani|food|eat|hangout|plan)/)) {
    replies =
      tone === 'professional'
        ? ['I would be glad to join—what time works best?', 'Thank you for the invite! Let me confirm shortly.', 'Sounds great, please share the location.']
        : tone === 'concise'
          ? ['I’m in!', 'Let’s do biryani!', 'Raincheck?']
          : ['Count me in! Let’s grab it 😋', 'Chai or dinner sounds amazing—what time?', 'Can’t make tonight, let’s plan tomorrow?'];
  } else if (has(/\b(thanks|thank you|thx|appreciate|grateful)/)) {
    replies =
      tone === 'professional'
        ? ['You are very welcome. Happy to help.', 'Glad I could assist—let me know if anything else arises.', 'My pleasure!']
        : tone === 'concise'
          ? ['Anytime!', 'You’re welcome!', 'No problem 👍']
          : ['Anytime! Happy to help 😊', 'You’re welcome! Always here 🙏', 'Of course! No worries at all ✨'];
  } else if (has(/\b(sorry|apologize|my bad|missed|forgot)/)) {
    replies =
      tone === 'professional'
        ? ['No problem at all—thank you for letting me know.', 'Completely understood. Let us continue from here.', 'Not an issue, appreciate the update.']
        : tone === 'concise'
          ? ['No worries!', 'All good.', 'Totally fine.']
          : ['No worries at all! Happens to everyone 😊', 'All good, thanks for letting me know!', 'Don’t sweat it—we’re good 👍'];
  } else if (has(/\b(good morning|morning|gm)\b/)) {
    replies =
      tone === 'professional'
        ? ['Good morning! Wishing you a productive day ahead.', 'Good morning—hope all is well on your end.', 'Morning! Ready when you are.']
        : tone === 'concise'
          ? ['Good morning! 🌅', 'Morning!', 'GM, coffee? ☕']
          : ['Good morning! Have an awesome day 🌅', 'Morning! Grabbed your chai/coffee yet? ☕', 'Hey, good morning! How’s today looking?'];
  } else if (has(/\b(good night|gn|sleep|night)\b/)) {
    replies =
      tone === 'professional'
        ? ['Good night, and speak tomorrow.', 'Have a restful evening—talk soon.', 'Good night!']
        : tone === 'concise'
          ? ['Good night! 🌙', 'Sleep well!', 'Talk tomorrow!']
          : ['Good night! Sweet dreams 🌙✨', 'Sleep well—catch up tomorrow!', 'Night! Take care 😊'];
  } else if (has(/\?$/)) {
    replies =
      tone === 'professional'
        ? ['Yes, that sounds good to me.', 'Let me verify and get back to you shortly.', 'Not at the moment—could we revisit later?']
        : tone === 'concise'
          ? ['Yes!', 'Not sure yet.', 'Maybe later.']
          : ['Yep, sounds good to me! 👍', 'Let me double-check and tell you soon!', 'Not right now, can we check later?'];
  } else {
    replies =
      tone === 'professional'
        ? ['Thank you for the update—noted.', 'Sounds good, I will keep this in mind.', 'Let me know how you would like to proceed.']
        : tone === 'concise'
          ? ['Got it!', 'Sounds good.', 'Nice!']
          : ['Got it, thanks for the update! 👍', 'Sounds awesome!', 'Nice! Let me know what’s next 😊'];
  }

  return replies.slice(0, 3);
}
