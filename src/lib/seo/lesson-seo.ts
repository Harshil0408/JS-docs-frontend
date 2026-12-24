import type { DeepTopicGuide } from '@/content/types';
import type { TopicDefinition } from '@/types/curriculum';

export interface LessonFaqItem {
  question: string;
  answer: string;
}

export interface LessonSeoBundle {
  title: string;
  description: string;
  keywords: string[];
  faqs: LessonFaqItem[];
}

function stripMarkdown(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(input: string, maxLen: number): string {
  if (input.length <= maxLen) return input;
  const sliced = input.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

/**
 * High-intent, non-branded keyword overrides for top-searched JavaScript topics.
 * Every entry targets what developers actually search on Google (never brand-only).
 */
const CURATED_TOPIC_SEO: Record<
  string,
  {
    title?: string;
    extraKeywords: string[];
  }
> = {
  'closures-lexical-env': {
    title: 'JavaScript Closures Explained: Lexical Scope, Examples & Visualizer',
    extraKeywords: [
      'javascript closures explained',
      'what is a closure in javascript',
      'lexical environment javascript',
      'closure examples javascript',
      'stale closure bug',
    ],
  },
  'hoisting-tdz': {
    title: 'JavaScript Hoisting & Temporal Dead Zone (TDZ) Explained',
    extraKeywords: [
      'javascript hoisting explained',
      'temporal dead zone javascript',
      'var let const hoisting',
      'function hoisting javascript',
    ],
  },
  'event-loop-queues': {
    title: 'JavaScript Event Loop Explained: Microtasks, Macrotasks & Visualizer',
    extraKeywords: [
      'javascript event loop explained',
      'microtask vs macrotask queue',
      'call stack event loop javascript',
      'promise vs settimeout execution order',
    ],
  },
  'callbacks-promises-async-await': {
    title: 'JavaScript Callbacks, Promises & async/await Explained with Examples',
    extraKeywords: [
      'javascript promises explained',
      'async await javascript',
      'callback vs promise vs async await',
      'javascript asynchronous programming',
    ],
  },
  'object-creation-prototypes': {
    title: 'JavaScript Prototypes & Prototype Chain Explained with Examples',
    extraKeywords: [
      'javascript prototype chain',
      'prototypal inheritance javascript',
      'object.create javascript',
      '__proto__ vs prototype',
    ],
  },
  'getters-setters-this': {
    title: 'JavaScript this Keyword, Getters & Setters Explained',
    extraKeywords: [
      'javascript this keyword explained',
      'this binding rules javascript',
      'javascript getters and setters',
      'arrow function this binding',
    ],
  },
  'shallow-vs-deep-copy': {
    title: 'Shallow Copy vs Deep Copy in JavaScript: Reference Visualizer & Guide',
    extraKeywords: [
      'shallow copy vs deep copy javascript',
      'deep clone object javascript',
      'structuredClone javascript',
      'object spread operator reference bug',
    ],
  },
  'execution-context-call-stack': {
    title: 'JavaScript Execution Context & Call Stack Explained with Visualizer',
    extraKeywords: [
      'javascript execution context',
      'call stack javascript explained',
      'creation phase vs execution phase',
      'stack overflow javascript',
    ],
  },
  'what-is-javascript': {
    title: 'What Is JavaScript? How It Works in Browsers & Node.js',
    extraKeywords: ['what is javascript', 'how javascript works', 'javascript beginner guide'],
  },
  'let-and-const': {
    title: 'JavaScript let and const: Block Scope, Reassignment & Examples',
    extraKeywords: ['let vs const javascript', 'block scope javascript', 'const object mutation'],
  },
  'var-legacy-quirks': {
    title: 'JavaScript var Explained: Function Scope, Hoisting & Loop Bugs',
    extraKeywords: ['javascript var explained', 'why avoid var javascript', 'var function scope'],
  },
  'undefined-vs-null': {
    title: 'undefined vs null in JavaScript: Key Differences & Examples',
    extraKeywords: ['undefined vs null javascript', 'typeof null object bug'],
  },
  'comparison-and-equality': {
    title: '== vs === in JavaScript: Strict Equality & Type Coercion',
    extraKeywords: ['== vs === javascript', 'strict equality javascript', 'type coercion'],
  },
  'nullish-coalescing-and-assignment': {
    title: 'JavaScript Nullish Coalescing (??) vs Logical OR (||) Explained',
    extraKeywords: ['nullish coalescing javascript', '?? vs || javascript'],
  },
  'for-loop': {
    title: 'JavaScript for Loop Explained: Syntax, Flow & Examples',
    extraKeywords: ['javascript for loop', 'for loop examples javascript'],
  },
  'for-of-and-for-in': {
    title: 'for...of vs for...in in JavaScript: Differences & When to Use Each',
    extraKeywords: ['for of vs for in javascript', 'loop over object javascript'],
  },
  'destructuring-shorthand-computed': {
    title: 'JavaScript Object Destructuring Explained with Examples',
    extraKeywords: ['javascript object destructuring', 'nested destructuring javascript'],
  },
  'slice-splice-concat-flat': {
    title: 'JavaScript Array slice() vs splice(): Differences & Examples',
    extraKeywords: ['slice vs splice javascript', 'array flat concat javascript'],
  },
  'foreach-vs-map': {
    title: 'JavaScript forEach vs map: Differences, Return Values & Examples',
    extraKeywords: ['foreach vs map javascript', 'when to use map vs foreach'],
  },
  'filter-and-reduce': {
    title: 'JavaScript Array filter() and reduce() Explained with Examples',
    extraKeywords: ['javascript array filter', 'javascript array reduce examples'],
  },
  'map-vs-object': {
    title: 'JavaScript Map vs Object: Key Differences & When to Use Each',
    extraKeywords: ['javascript map vs object', 'es6 map javascript'],
  },
  'set-vs-array': {
    title: 'JavaScript Set vs Array: Unique Values & Lookup Performance',
    extraKeywords: ['javascript set vs array', 'remove duplicates array set javascript'],
  },
  'weakmap-and-weakset': {
    title: 'JavaScript WeakMap & WeakSet Explained: GC & Memory Use Cases',
    extraKeywords: ['weakmap javascript', 'weakmap vs map javascript'],
  },
  'es-modules-import-export': {
    title: 'JavaScript ES Modules: Named vs Default import/export Guide',
    extraKeywords: ['javascript es modules', 'import export javascript', 'dynamic import'],
  },
  'built-in-errors-try-catch': {
    title: 'JavaScript try...catch & Error Handling Explained with Examples',
    extraKeywords: ['javascript try catch', 'javascript error handling'],
  },
  'async-await-and-traps': {
    title: 'JavaScript async/await Explained: Error Handling & Common Traps',
    extraKeywords: ['async await javascript', 'async await error handling'],
  },
  'debounce-and-throttle': {
    title: 'JavaScript Debounce and Throttle: Implementation & Examples',
    extraKeywords: ['debounce javascript', 'throttle javascript', 'debounce vs throttle'],
  },
  'events-bubbling-capturing': {
    title: 'JavaScript Event Bubbling & Capturing Explained with Examples',
    extraKeywords: ['event bubbling javascript', 'event capturing', 'stopPropagation'],
  },
  'event-delegation-and-defaults': {
    title: 'JavaScript Event Delegation Explained: Dynamic Lists & preventDefault',
    extraKeywords: ['event delegation javascript', 'preventDefault javascript'],
  },
  'fetch-requests-responses-status': {
    title: 'JavaScript fetch() API Explained: GET, POST, JSON & Errors',
    extraKeywords: ['javascript fetch api', 'fetch post json javascript'],
  },
  'web-storage-and-cookies-limits': {
    title: 'localStorage vs sessionStorage vs Cookies in JavaScript',
    extraKeywords: ['localstorage vs sessionstorage vs cookies', 'web storage api javascript'],
  },
  'generators-yield-for-await': {
    title: 'JavaScript Generators & yield Explained with Practical Examples',
    extraKeywords: ['javascript generators', 'yield keyword javascript'],
  },
  'property-attributes-and-proxies': {
    title: 'JavaScript Proxy, Reflect & Property Descriptors Explained',
    extraKeywords: ['javascript proxy reflect', 'object.defineProperty javascript'],
  },
};

export function buildLessonSeoTitle(topic: TopicDefinition): string {
  const override = CURATED_TOPIC_SEO[topic.slug]?.title;
  if (override) return stripMarkdown(override);

  const cleanTitle = stripMarkdown(topic.title);
  const hasJs = /javascript|js\b|ecmascript/i.test(cleanTitle);
  const base = hasJs ? cleanTitle : `${cleanTitle} in JavaScript`;

  if (topic.labKind) {
    return `${base}: Examples & Visualizer`;
  }

  const isConceptual =
    /^what is|^how |programming|algorithm|pseudocode|engine|runtime|history|architecture|pattern/i.test(
      cleanTitle
    );
  if (isConceptual) {
    return `${base}: Explained Simply`;
  }

  return `${base}: Guide & Practical Examples`;
}

export function buildLessonSeoDescription(
  topic: TopicDefinition,
  guide?: DeepTopicGuide
): string {
  const coreAnswer = stripMarkdown(
    guide?.officialDefinition?.simpleExplanation ??
      guide?.story?.mentalModel?.summary ??
      topic.shortProblem
  );

  const suffix = topic.labKind
    ? 'Includes runnable code examples, step-through visualizer, and practice questions.'
    : 'Includes runnable code examples, common mistakes, and practice questions.';

  const combined = `${coreAnswer} ${suffix}`;
  return truncateText(combined, 158);
}

export function buildLessonKeywords(
  topic: TopicDefinition,
  groupTitle?: string
): string[] {
  const lowerTitle = topic.title.toLowerCase();
  const curated = CURATED_TOPIC_SEO[topic.slug]?.extraKeywords ?? [];
  const raw = [
    ...curated,
    `${topic.title} JavaScript`,
    `JavaScript ${lowerTitle}`,
    `what is ${lowerTitle} in JavaScript`,
    `${lowerTitle} examples`,
    ...topic.concepts.map((c) => `${c} JavaScript`),
    ...(groupTitle ? [`${groupTitle} JavaScript`] : []),
    'learn JavaScript',
    'JavaScript tutorial with examples',
  ];

  const seen = new Set<string>();
  const deduped: string[] = [];
  for (const kw of raw) {
    const clean = kw.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    deduped.push(clean);
    if (deduped.length >= 12) break;
  }
  return deduped;
}

export function buildLessonFaqs(
  topic: TopicDefinition,
  guide: DeepTopicGuide
): LessonFaqItem[] {
  const faqs: LessonFaqItem[] = [];
  const seenQuestions = new Set<string>();

  const pushFaq = (question: string, answer: string) => {
    const cleanQ = stripMarkdown(question);
    const cleanA = stripMarkdown(answer);
    if (!cleanQ || !cleanA || cleanA.length < 25) return;
    const key = cleanQ.toLowerCase();
    if (seenQuestions.has(key)) return;
    seenQuestions.add(key);
    faqs.push({ question: cleanQ, answer: cleanA });
  };

  const conceptName = topic.title.replace(/\s*\([^)]*\)\s*/g, '').trim();
  const hasJs = /javascript|js\b/i.test(conceptName);
  const conceptPhrase = hasJs ? conceptName : `${conceptName} in JavaScript`;

  // 1. Direct definition / "What is ...?"
  const whatAnswer =
    guide.officialDefinition?.simpleExplanation ||
    guide.officialDefinition?.definition ||
    guide.story?.mentalModel?.summary ||
    topic.shortProblem;
  pushFaq(`What is ${conceptPhrase}?`, whatAnswer);

  // 2. "Why do we use ... / What problem does it solve?"
  const whyAnswer =
    guide.story?.whyItExists?.scenario?.join(' ') || topic.shortProblem;
  if (whyAnswer && stripMarkdown(whyAnswer) !== stripMarkdown(whatAnswer)) {
    pushFaq(`Why is ${conceptPhrase} important in real code?`, whyAnswer);
  }

  // 3. "How does ... work under the hood?"
  const underHoodAnswer = guide.story?.underTheHood?.paragraphs?.join(' ');
  if (underHoodAnswer) {
    pushFaq(
      `How does ${conceptPhrase} work internally?`,
      underHoodAnswer
    );
  }

  // 4. "What is the most common mistake with ...?"
  const firstMistake = guide.story?.commonMistakes?.[0];
  if (firstMistake) {
    pushFaq(
      `What is a common mistake when using ${conceptPhrase}?`,
      `${firstMistake.title}: ${firstMistake.whyItBreaks}`
    );
  } else if (topic.thingsToNotice[0]) {
    pushFaq(
      `What should you watch out for with ${conceptPhrase}?`,
      `${topic.thingsToNotice[0].title}. ${topic.thingsToNotice[0].detail}`
    );
  }

  // 5. Real interview questions from the lesson story (up to 2)
  const interviewQs = guide.story?.interviewQuestions ?? [];
  for (const item of interviewQs.slice(0, 2)) {
    pushFaq(item.question, item.answer);
  }

  return faqs.slice(0, 5);
}
