export interface BlogCodeExample {
  title: string;
  code: string;
  output: string;
  explanation: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  codeExample?: BlogCodeExample;
  comparisonTable?: {
    headers: string[];
    rows: string[][];
  };
}

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  directAnswer: string;
  category: 'Fundamentals' | 'Runtime Internals' | 'Async JavaScript' | 'Practical Patterns';
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  keywords: string[];
  relatedLessonSlugs: string[];
  relatedProjectIds?: string[];
  sections: BlogSection[];
  faqs: BlogFaq[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'var-vs-let-vs-const-javascript-hoisting-tdz',
    title: 'var vs let vs const in JavaScript: Scope, Hoisting, and the Temporal Dead Zone',
    seoTitle: 'var vs let vs const in JavaScript: Scope, Hoisting & TDZ Explained',
    metaDescription:
      'Learn the exact differences between var, let, and const in JavaScript: block scope, function scope, hoisting, and the Temporal Dead Zone with clear code examples.',
    directAnswer:
      'Use const by default, let when a binding must be reassigned, and avoid var in modern JavaScript. Both let and const are block-scoped and stay uninitialized in the Temporal Dead Zone (TDZ) until their declaration line executes, whereas var is function-scoped and initializes to undefined during creation phase.',
    category: 'Fundamentals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 7,
    keywords: [
      'var vs let vs const javascript',
      'javascript hoisting explained',
      'temporal dead zone javascript',
      'block scope vs function scope javascript',
      'when to use const vs let',
    ],
    relatedLessonSlugs: [
      'hoisting-tdz',
      'declaration-initialization-assignment',
      'execution-context-call-stack',
    ],
    sections: [
      {
        id: 'comparison-table',
        heading: 'Side-by-Side Comparison: var vs let vs const',
        paragraphs: [
          'Most bugs with JavaScript variables come from confusing scope rules with hoisting behavior. All three keywords are registered before code executes, but only var is initialized to undefined right away.',
        ],
        comparisonTable: {
          headers: ['Behavior', 'var', 'let', 'const'],
          rows: [
            ['Scope', 'Function or global', 'Block ({ ... })', 'Block ({ ... })'],
            ['Hoisted during creation phase?', 'Yes, initialized to undefined', 'Yes, left uninitialized (TDZ)', 'Yes, left uninitialized (TDZ)'],
            ['Access before declaration', 'Returns undefined', 'Throws ReferenceError', 'Throws ReferenceError'],
            ['Redeclaration in same scope', 'Allowed (silently overwrites)', 'SyntaxError', 'SyntaxError'],
            ['Reassignment allowed?', 'Yes', 'Yes', 'No (binding is constant)'],
          ],
        },
      },
      {
        id: 'temporal-dead-zone',
        heading: 'What Is the Temporal Dead Zone (TDZ) in JavaScript?',
        paragraphs: [
          'The Temporal Dead Zone is the time between entering a block scope and executing the let or const declaration line. During that window, the binding exists in the lexical environment, so JavaScript does not look up an outer variable of the same name—it throws a ReferenceError immediately.',
        ],
        codeExample: {
          title: 'TDZ behavior vs var hoisting',
          code: `console.log(legacyCount); // undefined (var initialized early)
var legacyCount = 10;

try {
  console.log(modernCount); // ReferenceError (inside TDZ)
} catch (err) {
  console.log(err.name);
}
let modernCount = 20;`,
          output: `undefined\nReferenceError`,
          explanation:
            'var silently hides ordering bugs by returning undefined. let and const fail fast with ReferenceError so mistakes are caught immediately.',
        },
      },
      {
        id: 'const-mutation',
        heading: 'Does const Make Objects and Arrays Immutable?',
        paragraphs: [
          'No. const locks the variable binding to a single memory reference, not the contents inside that object or array. You cannot reassign the variable to a new object, but you can mutate properties or push items unless you freeze or copy the object.',
        ],
        codeExample: {
          title: 'const prevents reassignment, not property mutation',
          code: `const user = { role: 'learner' };
user.role = 'engineer'; // Allowed: same object reference
console.log(user.role);

// user = { role: 'admin' }; // TypeError: Assignment to constant variable`,
          output: `engineer`,
          explanation:
            'Because const only protects the reference binding, use shallow/deep copies or Object.freeze when you need immutable data.',
        },
      },
    ],
    faqs: [
      {
        question: 'Are let and const hoisted in JavaScript?',
        answer:
          'Yes. The JavaScript engine registers let and const bindings when entering their block scope, but leaves them uninitialized in the Temporal Dead Zone until the declaration line runs.',
      },
      {
        question: 'Why does var inside a for loop cause bugs with setTimeout?',
        answer:
          'Because var is function-scoped, every iteration shares one single counter variable. By the time setTimeout callbacks run, the loop has finished and every callback reads the final value. Using let creates a fresh per-iteration binding.',
      },
      {
        question: 'Should I use const by default in JavaScript?',
        answer:
          'Yes. Default to const so readers immediately know a variable will never be reassigned, and switch to let only for counters, accumulators, or intentionally reassigned state.',
      },
    ],
  },
  {
    slug: 'javascript-closures-explained-stale-state-examples',
    title: 'Why Stale Closures Break Timers, Event Listeners, and React State',
    seoTitle: 'Why Stale Closures Break Timers and React State (With Fixes)',
    metaDescription:
      'Understand how JavaScript closures retain lexical environments, why stale state happens in timers and React hooks, and how to fix closure bugs cleanly.',
    directAnswer:
      'A closure is formed when a function retains a live reference to variables from its outer lexical scope even after the outer function has finished executing. Closures power private state, memoization, and debouncing—but capturing an outdated snapshot causes stale state bugs in timers and React effects.',
    category: 'Runtime Internals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 8,
    keywords: [
      'javascript closures explained',
      'what is a closure in javascript',
      'stale closure javascript',
      'closure examples javascript',
      'lexical scope javascript',
    ],
    relatedLessonSlugs: [
      'closures-lexical-env',
      'execution-context-call-stack',
      'hoisting-tdz',
    ],
    relatedProjectIds: ['rw-closure-state-store'],
    sections: [
      {
        id: 'how-closures-work',
        heading: 'How JavaScript Closures Work Under the Hood',
        paragraphs: [
          'Every function created in JavaScript stores an internal reference to the lexical environment where it was defined. When the outer function returns and its Call Stack frame pops off, any variable still referenced by an inner function stays alive on the heap instead of being garbage collected.',
        ],
        codeExample: {
          title: 'Private counter state using a closure',
          code: `function createCounter(start = 0) {
  let count = start;
  return {
    increment() {
      count += 1;
      return count;
    },
    value() {
      return count;
    },
  };
}

const counter = createCounter(10);
console.log(counter.increment());
console.log(counter.increment());`,
          output: `11\n12`,
          explanation:
            'Even though createCounter has already returned, increment() and value() share live access to the retained count binding.',
        },
      },
      {
        id: 'stale-closure-bug',
        heading: 'Why Stale Closures Happen in Timers and Event Handlers',
        paragraphs: [
          'A stale closure happens when a callback closes over a primitive variable value from an older render or older scope, and later runs after newer values exist. In plain JavaScript and React alike, the fix is either passing a functional updater or reading from a mutable container object.',
        ],
        codeExample: {
          title: 'Capturing a stale snapshot vs reading live state',
          code: `let activeUser = 'guest';

function scheduleGreeting(userSnapshot) {
  return () => console.log('Snapshot:', userSnapshot, '| Live:', activeUser);
}

const greet = scheduleGreeting(activeUser);
activeUser = 'harshit';
greet();`,
          output: `Snapshot: guest | Live: harshit`,
          explanation:
            'userSnapshot was copied as a parameter value at creation time, while activeUser is read live from the outer lexical binding.',
        },
      },
    ],
    faqs: [
      {
        question: 'Do closures copy variables or reference them?',
        answer:
          'Closures keep a live reference to the outer lexical environment binding, not a static copy. If the outer variable changes, the inner function sees the updated value.',
      },
      {
        question: 'Can closures cause memory leaks in JavaScript?',
        answer:
          'Yes, if a long-lived event listener, interval, or global cache holds a closure that references large objects or DOM nodes. Always remove listeners and clear timers when components unmount.',
      },
      {
        question: 'Where are closures used in real frontend applications?',
        answer:
          'Closures power React hooks, debounce and throttle utilities, function memoization, event handlers, private module state, and curried middleware functions.',
      },
    ],
  },
  {
    slug: 'javascript-event-loop-microtasks-macrotasks-promises',
    title: 'How to Predict JavaScript Event Loop Output: Microtasks vs Macrotasks',
    seoTitle: 'How to Predict JavaScript Event Loop Output Order (Promises vs setTimeout)',
    metaDescription:
      'Master the JavaScript Event Loop, Call Stack, Microtask Queue (Promise.then), and Task Queue (setTimeout) so you can predict async execution order accurately.',
    directAnswer:
      'JavaScript runs synchronous code on a single Call Stack. Once the stack clears, the Event Loop drains the entire Microtask Queue (Promise callbacks, queueMicrotask) before pulling the next Task/Macrotask (setTimeout, DOM events, I/O callbacks).',
    category: 'Async JavaScript',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 8,
    keywords: [
      'javascript event loop explained',
      'microtask vs macrotask javascript',
      'promise vs settimeout order',
      'javascript call stack and event loop',
      'how asynchronous javascript works',
    ],
    relatedLessonSlugs: [
      'event-loop-queues',
      'callbacks-promises-async-await',
      'execution-context-call-stack',
    ],
    sections: [
      {
        id: 'execution-priority',
        heading: 'The Exact Execution Order: Sync → Microtasks → Macrotasks',
        paragraphs: [
          'Even when setTimeout uses a 0ms delay, its callback always runs after Promise.then callbacks queued in the same tick. That is because the Event Loop flushes all queued microtasks completely before picking a single macrotask.',
        ],
        codeExample: {
          title: 'Predicting console output with Promise and setTimeout',
          code: `console.log('1: sync start');

setTimeout(() => {
  console.log('4: macrotask (setTimeout)');
}, 0);

Promise.resolve().then(() => {
  console.log('3: microtask (Promise.then)');
});

console.log('2: sync end');`,
          output: `1: sync start\n2: sync end\n3: microtask (Promise.then)\n4: macrotask (setTimeout)`,
          explanation:
            'Synchronous logs finish first, then the Microtask Queue drains Promise.then, and finally the Task Queue executes setTimeout.',
        },
      },
      {
        id: 'microtask-starvation',
        heading: 'Microtask Queue Starvation and UI Freezing',
        paragraphs: [
          'Because the browser cannot paint a new frame or handle clicks until the Microtask Queue is empty, recursively scheduling microtasks in an infinite loop freezes the entire tab. Use setTimeout or requestAnimationFrame when yielding work back to the browser.',
        ],
        comparisonTable: {
          headers: ['Queue', 'Examples', 'When It Runs'],
          rows: [
            ['Call Stack (Sync)', 'Function calls, loops, console.log', 'Immediately, blocking until empty'],
            ['Microtask Queue', 'Promise.then/catch/finally, queueMicrotask, await resume', 'Drained completely right after current stack clears'],
            ['Task / Macrotask Queue', 'setTimeout, setInterval, click/input events, fetch completion', 'One task per Event Loop turn after microtasks'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Why does Promise.resolve().then() run before setTimeout(fn, 0)?',
        answer:
          'Promise callbacks are placed in the Microtask Queue, while setTimeout callbacks go into the Task (Macrotask) Queue. The Event Loop always drains all microtasks before running the next macrotask.',
      },
      {
        question: 'Is setTimeout part of JavaScript (ECMAScript) or the browser?',
        answer:
          'setTimeout is a host API provided by browsers (Web APIs) and Node.js, not part of the core ECMAScript language specification. Promises and microtask jobs are defined by ECMAScript.',
      },
      {
        question: 'Where does code after await run?',
        answer:
          'Everything after an await expression is suspended and scheduled as a microtask continuation once the awaited Promise settles.',
      },
    ],
  },
  {
    slug: 'shallow-copy-vs-deep-copy-javascript-structuredclone',
    title: 'Why Object Spread Mutates Nested State in JavaScript (and When to Use structuredClone)',
    seoTitle: 'Why Spread Mutates Nested Objects in JavaScript & How to Deep Copy Safely',
    metaDescription:
      'Learn the difference between shallow copy and deep copy in JavaScript, why spread {...obj} mutates nested objects, and when to use structuredClone.',
    directAnswer:
      'A shallow copy ({ ...obj } or Object.assign) duplicates only top-level properties and keeps shared references to nested objects. A deep copy (structuredClone or a recursive clone function) duplicates every nested level so mutations never leak back to the original object.',
    category: 'Runtime Internals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 6,
    keywords: [
      'shallow copy vs deep copy javascript',
      'deep copy object javascript',
      'structuredClone javascript',
      'javascript spread operator nested object bug',
      'object.assign vs spread',
    ],
    relatedLessonSlugs: [
      'shallow-vs-deep-copy',
      'object-creation-prototypes',
    ],
    relatedProjectIds: ['rw-deep-clone-utility'],
    sections: [
      {
        id: 'shared-reference-trap',
        heading: 'The Shared Nested Reference Bug with Spread ({ ...obj })',
        paragraphs: [
          'The object spread syntax feels like a full copy until you modify a nested property. Because nested objects are copied by reference, mutating copy.profile.theme silently mutates original.profile.theme as well.',
        ],
        codeExample: {
          title: 'Shallow spread mutates nested objects; structuredClone isolates them',
          code: `const original = { name: 'Harshit', prefs: { theme: 'dark' } };

const shallow = { ...original };
shallow.prefs.theme = 'light';
console.log('After shallow edit:', original.prefs.theme);

const deep = structuredClone(original);
deep.prefs.theme = 'system';
console.log('After deep edit:', original.prefs.theme);`,
          output: `After shallow edit: light\nAfter deep edit: light`,
          explanation:
            'Modifying shallow.prefs mutated original.prefs directly, whereas modifying deep.prefs left original untouched.',
        },
      },
      {
        id: 'choosing-method',
        heading: 'Comparing Spread, JSON.parse/stringify, and structuredClone',
        paragraphs: [
          'JSON.parse(JSON.stringify(obj)) used to be the common deep-copy workaround, but it drops undefined values, converts Date objects into strings, turns NaN into null, and crashes on circular references. Modern browsers and Node.js provide structuredClone() natively.',
        ],
        comparisonTable: {
          headers: ['Method', 'Copy Depth', 'Handles Date/Map/Set/Circular?', 'Best Use Case'],
          rows: [
            ['{ ...obj } / [...arr]', 'Shallow (1 level)', 'No (copies references)', 'Flat objects or immutable React state updates'],
            ['JSON.parse(JSON.stringify(x))', 'Deep (JSON types only)', 'No (loses Date, Map, Set, undefined; throws on cycles)', 'Simple JSON-only payloads'],
            ['structuredClone(x)', 'Deep (native)', 'Yes (Date, Map, Set, RegExp, circular refs)', 'General deep cloning (throws on functions/DOM nodes)'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Does structuredClone copy functions in JavaScript?',
        answer:
          'No. structuredClone throws a DataCloneError if an object contains functions, Symbols, or DOM nodes. Use a custom recursive deepClone helper when you need to preserve or skip functions.',
      },
      {
        question: 'Why does React recommend shallow copying with spread instead of deep copying?',
        answer:
          'Shallow copying only the changed path keeps unchanged sibling object references identical, allowing React.memo and shallow equality checks to skip unnecessary re-renders.',
      },
    ],
  },
  {
    slug: 'javascript-promises-vs-async-await-error-handling',
    title: 'Promises vs async/await in JavaScript: Error Handling, Promise.all, and Race Conditions',
    seoTitle: 'JavaScript Promises vs async/await: Error Handling & Promise.all Guide',
    metaDescription:
      'Learn when to use Promises vs async/await in JavaScript, how to avoid sequential await waterfalls with Promise.all, and how to handle errors safely.',
    directAnswer:
      'async/await is syntactic sugar over JavaScript Promises that makes asynchronous flow read top-to-bottom. Use async/await with try/catch for readable logic, and combine it with Promise.all or Promise.allSettled whenever independent requests can run in parallel.',
    category: 'Async JavaScript',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 7,
    keywords: [
      'promises vs async await javascript',
      'javascript async await error handling',
      'promise.all vs sequential await',
      'promise.allsettled javascript',
      'javascript async pitfalls',
    ],
    relatedLessonSlugs: [
      'callbacks-promises-async-await',
      'event-loop-queues',
    ],
    sections: [
      {
        id: 'sequential-waterfall',
        heading: 'The #1 async/await Mistake: Accidental Request Waterfalls',
        paragraphs: [
          'Writing two independent await calls back to back forces the second request to wait until the first finishes. Starting both Promises together with Promise.all cuts total latency to the slowest single request.',
        ],
        codeExample: {
          title: 'Running independent Promises concurrently with Promise.all',
          code: `const fetchProfile = () => Promise.resolve({ name: 'Ada' });
const fetchBadges = () => Promise.resolve(['closures', 'async']);

async function loadDashboard() {
  const [profile, badges] = await Promise.all([
    fetchProfile(),
    fetchBadges(),
  ]);
  console.log(profile.name, badges.length);
}

loadDashboard();`,
          output: `Ada 2`,
          explanation:
            'Both Promises start immediately in parallel, and await resolves once both fulfill.',
        },
      },
      {
        id: 'promise-combinators',
        heading: 'Choosing Between Promise.all, Promise.allSettled, Promise.race, and Promise.any',
        paragraphs: [
          'Each Promise combinator handles rejection differently. Pick the one that matches whether partial failure is acceptable.',
        ],
        comparisonTable: {
          headers: ['Combinator', 'Resolves When', 'Rejects When'],
          rows: [
            ['Promise.all', 'All promises fulfill', 'Any single promise rejects (fail-fast)'],
            ['Promise.allSettled', 'All promises finish (fulfilled or rejected)', 'Never rejects'],
            ['Promise.race', 'First promise settles (fulfilled or rejected)', 'First settled promise rejects'],
            ['Promise.any', 'First promise fulfills', 'Every promise rejects (AggregateError)'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Does async/await replace Promises in JavaScript?',
        answer:
          'No. Every async function returns a Promise, and await pauses execution until a Promise settles. Understanding Promise states and combinators like Promise.all is still essential.',
      },
      {
        question: 'Why does try/catch not catch an error inside a .then() callback without return/await?',
        answer:
          'Synchronous try/catch only catches errors thrown inside its active execution frame. Unless you await the Promise inside the try block, rejections escape as unhandled promise rejections.',
      },
    ],
  },
  {
    slug: 'how-to-implement-debounce-and-throttle-javascript',
    title: 'How to Implement Debounce and Throttle in JavaScript (With Real UI Examples)',
    seoTitle: 'Debounce vs Throttle in JavaScript: Implementation & Examples',
    metaDescription:
      'Learn the difference between debounce and throttle in JavaScript, write both utilities from scratch using closures and timers, and see when to use each.',
    directAnswer:
      'Debounce delays executing a function until a burst of events stops for a specified wait time (ideal for search inputs). Throttle guarantees a function runs at most once per time interval while events keep firing (ideal for scroll and resize listeners).',
    category: 'Practical Patterns',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 7,
    keywords: [
      'debounce vs throttle javascript',
      'implement debounce in javascript',
      'javascript throttle function example',
      'frontend interview debounce javascript',
    ],
    relatedLessonSlugs: [
      'closures-lexical-env',
      'event-loop-queues',
    ],
    sections: [
      {
        id: 'debounce-implementation',
        heading: 'Implementing Debounce from Scratch in JavaScript',
        paragraphs: [
          'Debounce relies on a closure to store the pending timerId across calls. Each new call cancels the previous timer with clearTimeout and schedules a fresh timeout.',
        ],
        codeExample: {
          title: 'Production-ready debounce with cancel support',
          code: `function debounce(fn, delayMs) {
  let timerId = null;

  function debounced(...args) {
    if (timerId !== null) clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, delayMs);
  }

  debounced.cancel = () => {
    if (timerId !== null) clearTimeout(timerId);
    timerId = null;
  };

  return debounced;
}

const logSearch = debounce((q) => console.log('Fetch:', q), 200);
logSearch('j');
logSearch('js');`,
          output: `Fetch: js`,
          explanation:
            'The first call ("j") is cancelled before 200ms elapses, so only the final query ("js") triggers the network fetch.',
        },
      },
      {
        id: 'debounce-vs-throttle',
        heading: 'When to Use Debounce vs Throttle',
        paragraphs: [
          'Choosing the wrong one creates sluggish UIs or wasted API calls. Match the rate limiter to whether you want the final value after quiet time or steady updates during continuous motion.',
        ],
        comparisonTable: {
          headers: ['Use Case', 'Use Debounce or Throttle?', 'Why'],
          rows: [
            ['Search autocomplete input', 'Debounce (250–400ms)', 'Wait until the user pauses typing before calling the API'],
            ['Window resize layout calculation', 'Debounce (150ms)', 'Recalculate once dragging stops'],
            ['Infinite scroll position check', 'Throttle (100–200ms)', 'Check scroll depth steadily while scrolling'],
            ['Button rapid double-click guard', 'Leading-edge Throttle', 'Run immediately on first click, ignore rapid repeats'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'What is the main difference between debounce and throttle?',
        answer:
          'Debounce resets its timer on every call and fires only after calls stop for the delay period. Throttle fires at a steady maximum rate (once every N milliseconds) even while events continue nonstop.',
      },
      {
        question: 'Why should debounce preserve `this` and arguments?',
        answer:
          'Using fn.apply(this, args) ensures debounced methods still work when attached to objects or DOM elements that rely on dynamic `this` binding.',
      },
    ],
  },
  {
    slug: 'javascript-this-keyword-call-apply-bind-explained',
    title: 'The JavaScript `this` Keyword Explained: 4 Binding Rules, Arrow Functions, call, apply, and bind',
    seoTitle: 'JavaScript `this` Keyword Explained: 4 Rules, Arrow Functions & bind',
    metaDescription:
      'Master how JavaScript determines `this` at call time: implicit binding, explicit call/apply/bind, new binding, and lexical `this` in arrow functions.',
    directAnswer:
      'In regular JavaScript functions, `this` is determined by how the function is called—not where it is written. Arrow functions are the exception: they have no `this` of their own and instead inherit `this` lexically from their enclosing scope.',
    category: 'Runtime Internals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 7,
    keywords: [
      'javascript this keyword explained',
      'call apply bind javascript',
      'arrow function this javascript',
      'this binding rules javascript',
    ],
    relatedLessonSlugs: [
      'getters-setters-this',
      'object-creation-prototypes',
    ],
    sections: [
      {
        id: 'four-rules',
        heading: 'The 4 `this` Binding Rules (In Priority Order)',
        paragraphs: [
          'Whenever you read a regular function call, check these four rules from highest priority to lowest to know what `this` points to.',
        ],
        comparisonTable: {
          headers: ['Priority', 'Rule', 'Call Pattern', 'Value of `this`'],
          rows: [
            ['1 (Highest)', 'new binding', 'new User("Ada")', 'Newly constructed object instance'],
            ['2', 'Explicit binding', 'fn.call(ctx), fn.apply(ctx), fn.bind(ctx)', 'The passed ctx object'],
            ['3', 'Implicit binding', 'obj.method()', 'The object before the dot (obj)'],
            ['4 (Lowest)', 'Default binding', 'fn()', 'undefined in strict mode; globalThis in sloppy mode'],
          ],
        },
      },
      {
        id: 'lost-this',
        heading: 'Why Extracting a Method Loses `this` (And How `bind` Fixes It)',
        paragraphs: [
          'Passing obj.method directly as a callback strips the object before the dot, causing `this` to fall back to undefined in strict mode. Use .bind(obj) or wrap the call in an arrow function.',
        ],
        codeExample: {
          title: 'Fixing lost `this` with bind',
          code: `const timer = {
  label: 'Blitz',
  report() {
    console.log(this.label);
  },
};

const boundReport = timer.report.bind(timer);
boundReport();`,
          output: `Blitz`,
          explanation:
            'bind() returns a new function permanently bound to timer, even when invoked standalone.',
        },
      },
    ],
    faqs: [
      {
        question: 'Can you change `this` inside an arrow function using call, apply, or bind?',
        answer:
          'No. Arrow functions inherit `this` lexically from their surrounding scope and completely ignore the first context argument passed to call, apply, or bind.',
      },
      {
        question: 'What is the difference between call, apply, and bind in JavaScript?',
        answer:
          'call invokes the function immediately with comma-separated arguments, apply invokes it immediately with an array of arguments, and bind returns a new function with `this` permanently fixed for later execution.',
      },
    ],
  },
  {
    slug: 'javascript-array-map-filter-reduce-explained',
    title: 'JavaScript Array map, filter, and reduce Explained: When to Use Each (With Pitfalls)',
    seoTitle: 'JavaScript map, filter, and reduce Explained with Real Examples',
    metaDescription:
      'Learn how Array.prototype.map, filter, and reduce work in JavaScript, how they avoid mutating state, and the common mistakes developers make with each.',
    directAnswer:
      'Use map() to transform every item into a new array of the same length, filter() to keep only items matching a condition, and reduce() to fold an array into a single value such as a sum, count map, or grouped object—without mutating the original array.',
    category: 'Fundamentals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 6,
    keywords: [
      'javascript map filter reduce explained',
      'array.prototype.map javascript',
      'javascript reduce examples',
      'map vs foreach javascript',
    ],
    relatedLessonSlugs: [
      'closures-lexical-env',
      'shallow-vs-deep-copy',
    ],
    sections: [
      {
        id: 'pipeline-example',
        heading: 'Chaining filter, map, and reduce on Real Data',
        paragraphs: [
          'Because filter and map always return new arrays, you can chain them into readable, testable data pipelines that never mutate input state.',
        ],
        codeExample: {
          title: 'Calculating total price of in-stock items',
          code: `const items = [
  { name: 'Keyboard', price: 80, inStock: true },
  { name: 'Monitor', price: 300, inStock: false },
  { name: 'Mouse', price: 45, inStock: true },
];

const total = items
  .filter((item) => item.inStock)
  .map((item) => item.price)
  .reduce((sum, price) => sum + price, 0);

console.log(total);`,
          output: `125`,
          explanation:
            'filter removes out-of-stock items, map extracts numeric prices, and reduce sums them starting from initial value 0.',
        },
      },
      {
        id: 'common-reduce-mistake',
        heading: 'Always Pass an Initial Value to reduce()',
        paragraphs: [
          'Calling [].reduce(fn) without an initial value throws a TypeError on empty arrays. Passing an explicit initial value (0, {}, or []) makes reduce safe on every input length.',
        ],
        comparisonTable: {
          headers: ['Method', 'Return Value', 'Mutates Original?', 'Use When'],
          rows: [
            ['map()', 'New array (same length)', 'No', 'Transforming each element 1-to-1'],
            ['filter()', 'New array (≤ length)', 'No', 'Selecting elements that pass a boolean predicate'],
            ['reduce()', 'Any single value (number, object, array)', 'No', 'Aggregating, summing, or grouping items'],
            ['forEach()', 'undefined', 'No (unless callback mutates)', 'Running side effects (logging, DOM updates)'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'When should I use forEach instead of map in JavaScript?',
        answer:
          'Use map when you need the transformed return array (such as rendering JSX lists or extracting fields). Use forEach only when you are performing side effects and discarding the return value.',
      },
      {
        question: 'Does filter() modify the original JavaScript array?',
        answer:
          'No. filter() returns a new shallow-copied array containing only the elements for which your callback returned a truthy value.',
      },
    ],
  },
  {
    slug: 'what-is-javascript-beginners-guide',
    title: 'What Is JavaScript? A Complete Beginner Guide to How It Runs in Browsers and Node.js',
    seoTitle: 'What Is JavaScript? Beginner Guide to How It Works & Where It Runs',
    metaDescription:
      'A clear beginner guide explaining what JavaScript is, how browsers and Node.js run it, how it differs from HTML and CSS, and what to learn first.',
    directAnswer:
      'JavaScript is a high-level programming language originally built to make web pages interactive inside browsers, and now also used on servers via Node.js. While HTML defines page structure and CSS controls visual layout, JavaScript handles user events, data fetching, state changes, and application logic.',
    category: 'Fundamentals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 6,
    keywords: [
      'what is javascript',
      'javascript tutorial for beginners',
      'how javascript works in browser',
      'javascript vs html css',
      'javascript vs ecmascript',
    ],
    relatedLessonSlugs: [
      'what-is-programming',
      'languages-and-execution',
      'what-is-javascript',
      'javascript-vs-ecmascript',
    ],
    sections: [
      {
        id: 'html-css-js',
        heading: 'How JavaScript Works Alongside HTML and CSS',
        paragraphs: [
          'Every webpage combines three layers: HTML creates the elements (buttons, forms, headings), CSS styles their colors and layout, and JavaScript responds when users click, type, submit forms, or load live data from an API.',
        ],
        comparisonTable: {
          headers: ['Layer', 'Responsibility', 'Example'],
          rows: [
            ['HTML', 'Document structure and semantic elements', '<button id="save">Save</button>'],
            ['CSS', 'Visual styling, spacing, and responsive layout', 'button { background: teal; }'],
            ['JavaScript', 'Behavior, state updates, validation, and API calls', 'button.addEventListener("click", saveData)'],
          ],
        },
      },
      {
        id: 'browser-vs-nodejs',
        heading: 'Where JavaScript Runs: Browsers vs Node.js',
        paragraphs: [
          'JavaScript itself is standardized by ECMAScript (syntax, variables, functions, Promises). The environment that runs it adds extra APIs: browsers provide the DOM, fetch, and localStorage, whereas Node.js provides filesystem access and HTTP servers.',
        ],
        codeExample: {
          title: 'Core JavaScript runs identically in browsers and Node.js',
          code: `const lessons = ['variables', 'functions', 'closures'];
const upper = lessons.map((topic) => topic.toUpperCase());
console.log(upper.join(' -> '));`,
          output: `VARIABLES -> FUNCTIONS -> CLOSURES`,
          explanation:
            'Pure ECMAScript features like arrays, map, and arrow functions behave identically across Chrome, Firefox, Safari, and Node.js.',
        },
      },
    ],
    faqs: [
      {
        question: 'Is JavaScript the same language as Java?',
        answer:
          'No. Java and JavaScript are completely separate languages with different type systems, runtimes, and ecosystems. The similar name was a 1995 marketing decision.',
      },
      {
        question: 'Do I need to install software to start writing JavaScript?',
        answer:
          'No. Every modern browser includes a JavaScript engine and Developer Console, and Mastery Lab lets you edit and run JavaScript directly in isolated browser Web Workers.',
      },
    ],
  },
  {
    slug: 'javascript-roadmap-for-beginners',
    title: 'JavaScript Roadmap for Beginners: What to Learn First (And in What Order)',
    seoTitle: 'JavaScript Roadmap for Beginners: Step-by-Step Learning Order',
    metaDescription:
      'Follow a practical 9-stage JavaScript learning roadmap—from variables, loops, and functions to closures, prototypes, Promises, DOM events, and real builds.',
    directAnswer:
      'Learn JavaScript in three clear phases: first master core language mechanics (variables, data types, conditions, loops, functions, arrays, and objects), then learn runtime behavior (scope, closures, `this`, prototypes, Promises, and the Event Loop), and finally apply them in DOM and async utility builds.',
    category: 'Fundamentals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 7,
    keywords: [
      'javascript roadmap',
      'how to learn javascript from scratch',
      'javascript fundamentals',
      'javascript learning path',
      'how to master javascript',
    ],
    relatedLessonSlugs: [
      'what-is-programming',
      'declaration-initialization-assignment',
      'closures-lexical-env',
      'callbacks-promises-async-await',
    ],
    sections: [
      {
        id: 'three-phase-order',
        heading: 'The Right Order to Learn JavaScript Without Getting Stuck',
        paragraphs: [
          'Jumping straight into React or Next.js before understanding closures, array transformations, and Promises is the most common reason beginners feel stuck. Building fundamentals in dependency order makes frameworks dramatically easier.',
        ],
        comparisonTable: {
          headers: ['Phase', 'Core Topics', 'Milestone Goal'],
          rows: [
            ['1. Foundations (Stages 1–3)', 'Variables (let/const), data types, operators, if/switch, loops', 'Write small pure functions and trace output line by line'],
            ['2. Functions & Data (Stages 4–6)', 'Scope, hoisting, closures, map/filter/reduce, objects, prototypes, `this`', 'Build data pipelines and avoid shared mutation bugs'],
            ['3. Async & Browser (Stages 7–9)', 'Promises, async/await, Event Loop, DOM events, fetch, ES modules', 'Debug real UI widgets and pass automated utility tests'],
          ],
        },
      },
      {
        id: 'daily-practice-habit',
        heading: 'How to Practice Instead of Passively Watching Tutorials',
        paragraphs: [
          'For every 10 minutes you spend reading a concept, spend 10 minutes editing code, predicting console output before running it, and testing recall with short quizzes.',
        ],
      },
    ],
    faqs: [
      {
        question: 'How much JavaScript should I learn before starting React?',
        answer:
          'You should be comfortable with let/const, arrow functions, destructuring, spread/rest, array map/filter/reduce, closures, ES modules (import/export), and async/await before learning React.',
      },
      {
        question: 'Should beginners learn TypeScript before JavaScript?',
        answer:
          'Learn JavaScript fundamentals first. TypeScript adds a static type layer on top of JavaScript, so understanding JS runtime behavior makes TypeScript errors much easier to read.',
      },
    ],
  },
  {
    slug: 'javascript-interview-questions-and-output-challenges',
    title: 'JavaScript Interview Questions & Output-Based Challenges (With Explanations)',
    seoTitle: 'JavaScript Interview Questions & Output Challenges With Explanations',
    metaDescription:
      'Practice high-signal JavaScript interview questions covering hoisting, closures in loops, Promise vs setTimeout order, `this` binding, and equality coercion.',
    directAnswer:
      'Strong JavaScript interviews rarely test memorized trivia—they test whether you can predict output for hoisting, closures, Promise microtasks, object references, and `this` binding, and implement utilities like debounce or deepClone under edge cases.',
    category: 'Practical Patterns',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 8,
    keywords: [
      'javascript interview questions',
      'javascript output based questions',
      'javascript coding practice questions',
      'frontend interview javascript',
    ],
    relatedLessonSlugs: [
      'hoisting-tdz',
      'closures-lexical-env',
      'event-loop-queues',
      'getters-setters-this',
    ],
    sections: [
      {
        id: 'loop-closure-question',
        heading: 'Output Question 1: var vs let Inside a Loop with setTimeout',
        paragraphs: [
          'This classic question tests both block scoping and asynchronous timer scheduling. Because var creates one shared function-scoped binding, all three callbacks log 3 after the loop completes.',
        ],
        codeExample: {
          title: 'var shares one binding; let creates one per iteration',
          code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var:', i), 0);
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let:', j), 0);
}`,
          output: `var: 3\nvar: 3\nvar: 3\nlet: 0\nlet: 1\nlet: 2`,
          explanation:
            'Each iteration of the let loop allocates a fresh lexical environment binding captured by its callback.',
        },
      },
      {
        id: 'reference-equality',
        heading: 'Output Question 2: Object References and Strict Equality',
        paragraphs: [
          'Primitives compare by value, while objects and arrays compare by memory reference. Two identically shaped object literals are never strictly equal.',
        ],
        codeExample: {
          title: 'Comparing objects by reference vs value',
          code: `const a = { id: 1 };
const b = { id: 1 };
const c = a;
console.log(a === b, a === c);`,
          output: `false true`,
          explanation:
            'a and b point to two separate heap allocations, while c points to the exact same object reference as a.',
        },
      },
    ],
    faqs: [
      {
        question: 'What JavaScript coding utilities are asked most often in frontend interviews?',
        answer:
          'Interviewers frequently ask candidates to implement debounce, throttle, deepClone (handling cycles), EventEmitter, Promise.all, and memoize—all of which you can build and test in Mastery Lab Real-World Builds.',
      },
      {
        question: 'How should I prepare for JavaScript output-prediction questions?',
        answer:
          'Trace three things systematically: creation-phase hoisting/TDZ, active lexical scope for closures, and the Event Loop order (sync stack → microtasks → macrotasks).',
      },
    ],
  },
  {
    slug: 'how-javascript-executes-code-internally',
    title: 'How JavaScript Executes Code Internally: Parsing, Execution Context, and the Call Stack',
    seoTitle: 'How JavaScript Executes Code Internally: Call Stack & Execution Context',
    metaDescription:
      'Step inside the JavaScript engine: learn how parsing, Creation Phase, Execution Phase, Lexical Environments, and the Call Stack work together.',
    directAnswer:
      'Before running a single statement, the JavaScript engine parses source code into an Abstract Syntax Tree (AST) and creates a Global Execution Context in two phases: the Creation Phase allocates bindings and hoists declarations, and the Execution Phase evaluates expressions line by line on the Call Stack.',
    category: 'Runtime Internals',
    publishedAt: '2026-12-20',
    updatedAt: '2026-12-20',
    readingMinutes: 7,
    keywords: [
      'how javascript works internally',
      'javascript execution context',
      'javascript call stack explained',
      'creation phase vs execution phase javascript',
    ],
    relatedLessonSlugs: [
      'execution-context-call-stack',
      'hoisting-tdz',
      'closures-lexical-env',
    ],
    sections: [
      {
        id: 'two-phases',
        heading: 'Creation Phase vs Execution Phase',
        paragraphs: [
          'Every time the global script starts or a function is invoked, JavaScript pushes a new Execution Context onto the Call Stack. During Creation Phase, function declarations are stored complete with their bodies, var bindings initialize to undefined, and let/const bindings stay uninitialized in the TDZ.',
        ],
        codeExample: {
          title: 'Tracing Call Stack frames during nested function calls',
          code: `function multiply(a, b) {
  return a * b;
}

function square(n) {
  return multiply(n, n);
}

console.log(square(4));`,
          output: `16`,
          explanation:
            'Global pushes square(4), square pushes multiply(4, 4), multiply returns 16 and pops, square returns 16 and pops, and Global logs 16.',
        },
      },
      {
        id: 'stack-vs-heap',
        heading: 'Call Stack vs Memory Heap',
        paragraphs: [
          'The Call Stack tracks active execution frames in Last-In-First-Out order, while the Memory Heap stores objects, arrays, and retained closure environments until the Garbage Collector determines they are no longer reachable from root references.',
        ],
      },
    ],
    faqs: [
      {
        question: 'What causes a Maximum call stack size exceeded error in JavaScript?',
        answer:
          'A stack overflow occurs when recursive function calls keep pushing new frames onto the Call Stack without reaching a base case, exhausting the engine stack limit.',
      },
      {
        question: 'Is JavaScript interpreted or compiled?',
        answer:
          'Modern engines like V8 use Just-In-Time (JIT) compilation: they parse code into an AST, run bytecode quickly in an interpreter, and compile hot functions into optimized machine code at runtime.',
      },
    ],
  },
];

export function getAllBlogPosts(): BlogPost[] {
  return BLOG_POSTS;
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function getBlogPostsForLesson(lessonSlug: string): BlogPost[] {
  return BLOG_POSTS.filter((post) =>
    post.relatedLessonSlugs.includes(lessonSlug)
  );
}

export function getBlogPostsForLessonSlugs(lessonSlugs: string[]): BlogPost[] {
  const slugSet = new Set(lessonSlugs);
  return BLOG_POSTS.filter((post) =>
    post.relatedLessonSlugs.some((slug) => slugSet.has(slug))
  );
}
