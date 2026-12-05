import type { PracticeQuestion } from '@/content/types';

export const iifeModulesQuestions: PracticeQuestion[] = [
  {
    id: 'iife-q1',
    topicId: 'week-1/iife-modules',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'iife-purpose',
    learningObjective: 'Explain the historical and modern problem solved by IIFEs',
    prompt:
      'What primary problem did the Immediately Invoked Function Expression (`(function() { ... })()`) solve in classic JavaScript?',
    explanation:
      'Before ES Modules (`import`/`export`) and `let`/`const`, wrapping code in an IIFE created an isolated function scope that executed once and prevented helper variables from polluting global `window`.',
    hints: ['Think about `<script>` tags sharing one `window` global scope before ES Modules existed.'],
    options: [
      'It created an isolated private function scope to execute initialization code without leaking variables onto `window`',
      'It compiled JavaScript into WebAssembly binaries automatically',
      'It converted every `const` inside it into a global `var`',
      'It prevented loops from throwing `TypeError`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: IIFEs isolated private state while allowing a public API object to be returned (the Module Pattern).',
      'IIFEs execute standard JavaScript inside the normal Call Stack.',
      'IIFEs trap declarations *inside* their own local function scope, the exact opposite of leaking globally.',
      'Runtime errors behave normally inside IIFEs.',
    ],
  },
  {
    id: 'iife-q2',
    topicId: 'week-1/iife-modules',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'grouping-parens-syntax',
    learningObjective: 'Understand why `function() {}()` fails without wrapping parentheses',
    prompt:
      'Why does writing `function () { console.log("hi"); }()` directly as a standalone statement throw `SyntaxError` unless wrapped as `(function () { ... })()`?',
    explanation:
      'When a statement begins with the keyword `function`, JavaScript parses it as a Function Declaration (which requires a name and cannot be followed immediately by `()`). Wrapping in `(...)` turns it into an expression first!',
    hints: ['Think about Statement vs Expression parsing when a line starts with `function`.'],
    options: [
      'Starting a statement with `function` triggers Declaration parsing, where trailing `()` is illegal; `(...)` converts it into a Function Expression',
      'JavaScript bans anonymous functions everywhere without TypeScript',
      'Arrow functions were required to invoke functions immediately',
      'Parentheses allocate a second Call Stack thread',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: unary operators (`!`, `+`, `void`) or grouping parentheses `( ... )` force Expression context.',
      'Anonymous function expressions work anywhere in expression position (callbacks, assignments, grouped IIFEs).',
      'Both `(() => ...)()` and `(function () ...)()` require grouping parentheses around arrow/function expressions.',
      'Everything executes synchronously on the single JS Call Stack.',
    ],
  },
  {
    id: 'iife-q3',
    topicId: 'week-1/iife-modules',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'revealing-module-pattern',
    learningObjective: 'Identify how the Revealing Module Pattern exposes a clean public API over private state',
    prompt:
      'When `const AuthModule = (() => { let token = null; function login(t) { token = t; } function isAuthed() { return token !== null; } return { login, isAuthed }; })();` runs, what is encapsulated?',
    explanation:
      'The IIFE runs once on initialization, trapping `token` in a closure Lexical Environment, and assigns only the public `{ login, isAuthed }` API object to `AuthModule`.',
    hints: ['Compare what lives inside the closure vs what appears on `AuthModule`.'],
    options: [
      '`token` stays private inside the closure, while `AuthModule.login` and `AuthModule.isAuthed` expose controlled access',
      '`token` becomes writable via `AuthModule.token = "abc"` directly',
      '`login` re-initializes the entire IIFE every time `login()` is called',
      'Nothing returns from `AuthModule` until `export default` runs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: only returned methods share access to closed-over `token`.',
      'Assigning `AuthModule.token = "abc"` creates an unrelated property; `isAuthed()` still checks the private `token` variable.',
      'The IIFE ran ONCE during setup; `AuthModule.login` only runs the inner `login` function.',
      'The IIFE synchronously returned `{ login, isAuthed }` into `AuthModule`.',
    ],
  },
  {
    id: 'iife-q4',
    topicId: 'week-1/iife-modules',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'es-modules-vs-iife',
    learningObjective: 'Know why modern ES Modules replace most IIFE wrapper boilerplate except async init or scope expressions',
    prompt:
      'In modern codebase files loaded via ES Modules (`<script type="module">` or `import`/`export`), when do developers still genuinely reach for an IIFE?',
    explanation:
      'ES Modules already isolate top-level variables natively per file! However, inline async IIFEs (`(async () => { ... })()` in environments without top-level await) or single-expression initialization switches inside `const` still cleanly leverage IIFEs.',
    hints: ['ES Modules give file-level privacy automatically—what use cases remain inside a function or expression?'],
    options: [
      'Running an inline `async` flow without top-level await, or encapsulating complex multi-branch initialization logic into a single `const` value',
      'Avoiding all file imports in modern React applications',
      'Making `var` declarations leak onto `window` cleanly',
      'Sharing `let` variables across separate `.js` files automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: inline `const tier = (() => { ... })()` or `(async () => { ... })()` remains genuinely useful even inside ES Modules.',
      'ES Modules use `import`/`export` for cross-file boundaries.',
      'IIFEs prevent global leaking; they don’t cause it.',
      'IIFEs isolate scopes rather than sharing across files.',
    ],
  },
  {
    id: 'iife-q5',
    topicId: 'week-1/iife-modules',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'arrow-iife-asi-trap',
    learningObjective: 'Prevent Automatic Semicolon Insertion (ASI) traps between statements and `(function(){})()`',
    prompt:
      'Why does omitting a trailing semicolon on `const a = 1` right before `(function () { ... })()` cause `TypeError: 1 is not a function` at runtime?',
    explanation:
      'Without a semicolon after `const a = 1`, JavaScript treats the opening `(` of the IIFE as an attempt to *call* `1(...)` (`const a = 1(function(){})()`), throwing `TypeError: 1 is not a function`!',
    hints: ['Imagine removing line breaks: `const a = 1(function(){})()`.'],
    options: [
      'Without a semicolon after `1`, JavaScript parses the opening `(` as calling `1(...)` (`1 is not a function`)',
      'IIFEs require `;` inside their argument list',
      'Arrow functions cannot follow numeric constants',
      'Strict mode disables semicolon insertion everywhere',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: that’s why older JS libraries sometimes wrote `;(function() { ... })();` defensively at the start of concatenated bundles.',
      'The bug happens before the IIFE even executes, due to the missing `;` on the prior line.',
      'Expressions like `(() => {})()` share the exact same ASI `( )` call continuation issue after `const a = 1`.',
      'ASI rules apply identically in strict and sloppy mode.',
    ],
  },
  {
    id: 'iife-q6',
    topicId: 'week-1/iife-modules',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'third-party-embed-widget',
    learningObjective: 'Choose an IIFE wrapper for standalone third-party script snippets pasted onto customer sites',
    prompt:
      'You are shipping a tiny `embed-chat.js` classic `<script>` snippet that customers drop onto arbitrary WordPress or Shopify sites. Several customer sites already define global variables like `var config = ...` or `function init() {}`. How should `embed-chat.js` avoid colliding with host globals?',
    explanation:
      'Classic non-module `<script>` tags share one `window` global scope. Wrapping the entire embed bundle inside an IIFE `(function (global) { ... })(window)` hides all internal helpers (`config`, `init`) from the customer site’s globals!',
    hints: ['You cannot assume customers load your snippet with `type="module"`.'],
    options: [
      'Wrap the snippet in an IIFE `(function () { ... })()` so internal `config` and helpers never collide with host page `window` globals',
      'Prefix every variable with `var _` directly at top level',
      'Declare internal variables with `window.init = ...`',
      'Hope customer scripts load after yours',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: an IIFE wrapper protects both your widget and the customer’s site from global namespace collisions.',
      'Even `var _` still leaks onto `window._` and can clash with Lodash/Underscore!',
      'Attaching onto `window.init` directly causes the collision you wanted to prevent.',
      'Load order alone fails if any page script uses the same global variable name.',
    ],
  },
  {
    id: 'iife-q7',
    topicId: 'week-1/iife-modules',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'async-iife-useeffect',
    learningObjective: 'Recognize clean async-IIFE patterns inside synchronous hook callbacks like React `useEffect`',
    prompt:
      'React’s `useEffect` warns if you make the effect callback itself `async` (`useEffect(async () => ...)`), because `async` functions return a Promise instead of an optional cleanup function! Why do engineers write an inner async IIFE `(async () => { ... })()` inside `useEffect`?',
    explanation:
      'Keeping the outer `useEffect` callback synchronous preserves `return () => cleanup()`, while an inner `(async () => { ... })()` executes `await` logic immediately in an isolated scope!',
    hints: ['What does `useEffect` expect its callback to return vs what does an `async` function return?'],
    options: [
      'An inner `(async () => { ... })()` runs `await` immediately while allowing the outer synchronous callback to return a cleanup function instead of a Promise',
      '`useEffect` forbids calling `fetch` anywhere except IIFEs',
      'Inner async IIFEs auto-cancel HTTP requests synchronously on return',
      'Arrow functions without IIFEs cannot hold `try/catch`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: synchronous outer effect + inner async IIFE (with cancellation flag / `AbortController`) handles both `await` and sync teardown.',
      '`fetch` works via `.then` or named async helper functions too; the async-IIFE pattern cleanly preserves sync cleanup return.',
      'You still manage cancellation (`AbortController` / `cancelled = true`) inside the cleanup returned by `useEffect`.',
      'Regular functions handle `try/catch` normally.',
    ],
  },
  {
    id: 'iife-q8',
    topicId: 'week-1/iife-modules',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'iife-return-value',
    learningObjective: 'Distinguish a function value vs the value returned by calling an IIFE immediately',
    prompt: 'What gets logged by `result` and `typeof counter`?',
    codeSnippet: `const counter = ((start) => {
  let n = start;
  return () => ++n;
})(10);
console.log(counter(), counter(), typeof counter);`,
    explanation:
      'The outer arrow IIFE runs ONCE with `start = 10` and immediately returns the inner closure `() => ++n`, which becomes `counter` (`"function"`). Calling it twice returns `11`, `12`.',
    hints: ['Follow what the trailing `(10)` produces and assigns to `counter`.'],
    options: [
      '11 12 function',
      '10 11 function',
      '10 10 number',
      'TypeError: counter is not a function',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: outer IIFE ran immediately returning `() => ++n`; `++n` increments `10 -> 11 -> 12`.',
      '`++n` is pre-increment (returns new value `11`, `12`).',
      '`counter` received the returned inner arrow function (`typeof === "function"`), not a number.',
      'The outer IIFE returns a callable arrow function cleanly.',
    ],
    executionSequence: [
      'Outer arrow IIFE runs immediately with `start = 10`, initializing `n = 10`.',
      'Returns inner `() => ++n` into `counter` (`typeof counter === "function"`).',
      'First `counter()` returns `11`, second returns `12`.',
    ],
  },
  {
    id: 'iife-q9',
    topicId: 'week-1/iife-modules',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'iife-global-shadow-isolation',
    learningObjective: 'Verify same-named variables inside an IIFE never overwrite outer variables',
    prompt: 'What is logged?',
    codeSnippet: `const version = "1.0";
(function () {
  const version = "2.0-beta";
  console.log("inside:" + version);
})();
console.log("outside:" + version);`,
    explanation:
      'The IIFE’s function scope traps its inner `version = "2.0-beta"`, leaving the outer `version` completely untouched as `"1.0"`.',
    hints: ['Compare `version` inside the IIFE function vs outside.'],
    options: [
      'inside:2.0-beta then outside:1.0',
      'inside:2.0-beta then outside:2.0-beta',
      'SyntaxError: duplicate version',
      'inside:1.0 then outside:1.0',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: IIFE isolates internal bindings from the surrounding scope.',
      'Inner `const version` creates a separate local binding, never reassigning outer `version`.',
      'Nested function scope permits same-named shadowing cleanly.',
      'Inner `console.log` reads the inner shadowed `"2.0-beta"`.',
    ],
    executionSequence: [
      'Outer binds `version = "1.0"`.',
      'IIFE enters its own Function Execution Context, binds local `version = "2.0-beta"`, logs `"inside:2.0-beta"`.',
      'IIFE frame pops; outer logs `"outside:1.0"`.',
    ],
  },
  {
    id: 'iife-q10',
    topicId: 'week-1/iife-modules',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'iife-var-loop-closure-fix',
    learningObjective: 'Trace how pre-ES6 code fixed `var` loop closures using an IIFE per iteration',
    prompt: 'Even using `var i`, what does this classic pre-ES6 IIFE-inside-loop snippet output?',
    codeSnippet: `const callbacks = [];
for (var i = 0; i < 3; i++) {
  ((captured) => {
    callbacks.push(() => captured);
  })(i);
}
console.log(callbacks.map((fn) => fn()).join("-"));`,
    explanation:
      'Passing `i` immediately into an IIFE’s parameter `captured` copies primitive `0`, `1`, `2` into a brand-new Function Execution Context per iteration—preserving `0-1-2` before `let` existed!',
    hints: ['Every iteration executes `((captured) => ...)(i)` right away with the current number `i`.'],
    options: ['0-1-2', '3-3-3', '2-2-2', '0-0-0'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: each iteration creates an isolated IIFE parameter `captured` holding `0`, `1`, `2`.',
      'Without the IIFE wrapper around `push`, `var i` would have returned `3-3-3`.',
      'Each invocation captured its own numeric argument.',
      '`i` changed across `0`, `1`, `2` before passing into each IIFE.',
    ],
    executionSequence: [
      'Iteration 0: IIFE runs with `captured = 0`, pushes `() => 0`.',
      'Iteration 1: IIFE runs with `captured = 1`, pushes `() => 1`.',
      'Iteration 2: IIFE runs with `captured = 2`, pushes `() => 2`.',
      '`callbacks.map` joins to `"0-1-2"`.',
    ],
  },
  {
    id: 'iife-q11',
    topicId: 'week-1/iife-modules',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'revealing-module-stale-primitive-export',
    learningObjective: 'Catch exporting a primitive value snapshot vs getter method from a Module IIFE',
    prompt: 'Look carefully at `{ count, inc }` returned from this Module IIFE! What logs?',
    codeSnippet: `const mod = (() => {
  let count = 0;
  function inc() {
    count += 1;
  }
  return { count, inc };
})();
mod.inc();
mod.inc();
console.log(mod.count);`,
    explanation:
      'Classic Module Pattern gotcha! `return { count, inc }` copied the *primitive snapshot* `0` into property `mod.count` when the IIFE finished. `mod.inc()` updates the private closure `count` variable (`2`), NOT property `mod.count` (`0`)!',
    hints: ['Does `{ count }` copy a live variable link into a plain object property, or copy `0` at creation time?'],
    options: ['0', '2', '1', 'undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: object properties evaluate values once (`count` was `0`); use a method `getCount() { return count; }` or getter `get count() { return count; }` to expose live private closure state!',
      '`inc()` mutates closure `count` inside the IIFE scope, not `mod.count` property.',
      '`mod.count` never moved from `0`.',
      '`count` was initialized to `0` before `{ count, inc }` ran.',
    ],
    executionSequence: [
      'IIFE binds `count = 0`.',
      'Returns object `{ count: 0, inc: fn }` (copied primitive `0`).',
      '`mod.inc()` twice updates internal closure `count` to `2`, leaving `mod.count` at `0`.',
      'Logs `0`.',
    ],
  },
  {
    id: 'iife-q12',
    topicId: 'week-1/iife-modules',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'statement-function-iife-syntax',
    learningObjective: 'Spot why `function(){...}()` fails without wrapping expression parentheses',
    prompt: 'Why does JavaScript throw `SyntaxError` parsing this standalone IIFE snippet?',
    codeSnippet: `function setup() {
  console.log("ready");
}();`,
    explanation:
      'JavaScript parses `function setup() { ... }` at statement start as a Function Declaration, and empty `()` right after a declaration block is a SyntaxError!',
    hints: ['Notice nothing wraps `function setup() { ... }` in an expression context.'],
    options: [
      'It parses as a Function Declaration followed by invalid empty grouping `()`; wrap it as `(function setup() { ... })();`',
      'Named functions cannot be immediately invoked',
      '`console.log` cannot run inside an IIFE',
      'IIFEs must take at least one argument',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: wrapping `(function setup() { ... })()` switches the parser into Function Expression mode cleanly.',
      'Named IIFEs are actually encouraged for readable debugger stack traces once parenthesized.',
      '`console.log` runs normally.',
      'Zero-arg IIFEs are standard.',
    ],
  },
  {
    id: 'iife-q13',
    topicId: 'week-1/iife-modules',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-stale-primitive-module-export',
    learningObjective: 'Fix stale exported primitive state in a Module Pattern object using a getter/method',
    prompt:
      '`makeFlagModule()` initializes a Revealing Module via IIFE returning `{ active, toggle }`, so `mod.active` stays stuck at `false` even after calling `mod.toggle()`! Fix it (using a `get active()` getter so callers can read `mod.active` live, plus `toggle()`) while keeping underlying private state unreachable from arbitrary overrides like `mod.active = "broken"`.',
    codeSnippet: `function makeFlagModule() {
  return (() => {
    let active = false;
    function toggle() {
      active = !active;
      return active;
    }
    return { active, toggle };
  })();
}`,
    starterCode: `function makeFlagModule() {
  return (() => {
    let active = false;
    function toggle() {
      active = !active;
      return active;
    }
    return { active, toggle };
  })();
}`,
    explanation:
      'Replacing property `active` with `get active() { return active; }` evaluates the closure variable live on every read and ignores direct writes without a setter.',
    hints: ['Replace `active,` in the returned object with `get active() { return active; },`.'],
    testCases: [
      {
        id: 'iife-fix-1',
        description: 'reflects live toggled state on mod.active',
        assertionCode:
          'const m = makeFlagModule(); assert.equal(m.active, false); assert.equal(m.toggle(), true); assert.equal(m.active, true); assert.equal(m.toggle(), false); assert.equal(m.active, false);',
      },
      {
        id: 'iife-fix-2',
        description: 'isolates independent module instances',
        assertionCode:
          'const a = makeFlagModule(); const b = makeFlagModule(); a.toggle(); assert.equal(a.active, true); assert.equal(b.active, false);',
      },
    ],
  },
  {
    id: 'iife-q14',
    topicId: 'week-1/iife-modules',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'fix-double-wrapped-uninvoked-iife',
    learningObjective: 'Fix a bug where an IIFE was defined cleanly yet never invoked (`return () => ...` without trailing `()`) or leaked private cache',
    prompt:
      '`getNextId` was intended to be an immediately initialized counter function created by an IIFE (`const nextId = createSequence();`), but `nextId` accidentally leaks `secretSeed` if called via a broken wrapper AND wasn’t invoked properly! Fix `buildIdGenerator(prefix)` using an IIFE internally so `gen = buildIdGenerator("ORD")` is immediately callable (`gen()` -> `"ORD-1"`, `"ORD-2"`...) without exposing `seq` on `gen`.',
    codeSnippet: `function buildIdGenerator(prefix) {
  let seq = 0;
  const api = {
    seq,
    next() {
      seq += 1;
      return prefix + "-" + seq;
    },
  };
  return api.next;
}`,
    starterCode: `function buildIdGenerator(prefix) {
  // Currently returns an unused wrapper instead of an IIFE-initialized generator function
  return function () {
    let seq = 0;
    seq += 1;
    return prefix + "-" + seq;
  };
}`,
    explanation:
      'Moving `let seq = 0` into an inner IIFE that immediately runs and returns `() => { seq += 1; return prefix + "-" + seq; }` initializes `seq` once cleanly per generator instead of resetting `seq = 0` on every call.',
    hints: [
      'Wrap `let seq = 0` inside `(() => { let seq = 0; return () => { ... }; })()` (or directly in `buildIdGenerator`).',
    ],
    testCases: [
      {
        id: 'iife-fix2-1',
        description: 'generates monotonically increasing prefixed IDs',
        assertionCode:
          'const gen = buildIdGenerator("ORD"); assert.equal(gen(), "ORD-1"); assert.equal(gen(), "ORD-2"); assert.equal(gen(), "ORD-3");',
      },
      {
        id: 'iife-fix2-2',
        description: 'keeps independent prefix generators isolated',
        assertionCode:
          'const ord = buildIdGenerator("ORD"); const usr = buildIdGenerator("USR"); assert.equal(ord(), "ORD-1"); assert.equal(usr(), "USR-1"); assert.equal(ord(), "ORD-2");',
      },
    ],
  },
  {
    id: 'iife-q15',
    topicId: 'week-1/iife-modules',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'module-pattern-registry',
    learningObjective: 'Implement a Revealing Module helper keeping internal array private',
    prompt:
      'Implement `createSecretStore()` wrapping private storage in a closure/IIFE and returning `{ add(item), has(item), count() }`—without storing the internal `Set` or array as an enumerable property on the returned object.',
    requirements: [
      '`add(item)` adds unique string items (ignoring duplicates).',
      '`has(item)` returns boolean whether item exists.',
      '`count()` returns number of stored unique items.',
      'No enumerable array/Set property exposed directly on the returned API object (`Object.keys(store)` contains only `add`, `has`, `count`).',
    ],
    examples: [
      {
        input: 'const s = createSecretStore(); s.add("k1"); s.has("k1"); s.count()',
        output: 'true, 1',
      },
    ],
    starterCode: `function createSecretStore() {
  // Implement private Set/store inside module scope returning { add, has, count }
}`,
    explanation:
      'Restricting `Object.keys(store)` to public methods ensures external code cannot bypass `add()` validation or accidentally clear the internal `Set`.',
    hints: ['Keep `const items = new Set();` inside `(() => { ... })()` returning `{ add, has, count }`.'],
    testCases: [
      {
        id: 'iife-code1-1',
        description: 'adds unique items and reports has/count accurately',
        assertionCode:
          'const s = createSecretStore(); assert.equal(s.count(), 0); s.add("a"); s.add("a"); s.add("b"); assert.equal(s.count(), 2); assert.equal(s.has("a"), true); assert.equal(s.has("c"), false);',
      },
      {
        id: 'iife-code1-2',
        description: 'exposes only public API keys without leaking internal storage',
        assertionCode:
          'const s = createSecretStore(); assert.deepEqual(Object.keys(s).sort(), ["add", "count", "has"]);',
      },
    ],
  },
  {
    id: 'iife-q16',
    topicId: 'week-1/iife-modules',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'inline-iife-config-switch',
    learningObjective: 'Use a clean inline IIFE expression to compute derived config without temporary outer variables',
    prompt:
      'Implement `resolvePlanConfig(planName)` using an inline IIFE expression internally (so zero temporary helper variables pollute outer scope inside the function if needed) that returns `{ name, maxSeats, rateLimit }` for `"free"` (`{ name: "free", maxSeats: 1, rateLimit: 30 }`), `"pro"` (`{ name: "pro", maxSeats: 10, rateLimit: 300 }`), and `"enterprise"` (`{ name: "enterprise", maxSeats: 100, rateLimit: 5000 }`), throwing `Error` for unknown plans.',
    requirements: [
      'Handle `"free"`, `"pro"`, `"enterprise"` cleanly.',
      'Throw an `Error` for any unknown `planName`.',
    ],
    examples: [
      {
        input: 'resolvePlanConfig("pro")',
        output: '{ name: "pro", maxSeats: 10, rateLimit: 300 }',
      },
    ],
    starterCode: `function resolvePlanConfig(planName) {
  // Compute single immutable config via inline IIFE or clean lookup
}`,
    explanation:
      'Inline IIFEs let developers group multi-branch selection logic cleanly into a single `const config = (() => { ... })();` expression without mutable `let config;` leaks.',
    hints: ['Inside `return (() => { switch (planName) { ... } })();` handle all three tiers plus default throw.'],
    testCases: [
      {
        id: 'iife-code2-1',
        description: 'resolves free, pro, and enterprise configs',
        assertionCode:
          'assert.deepEqual(resolvePlanConfig("free"), { name: "free", maxSeats: 1, rateLimit: 30 }); assert.deepEqual(resolvePlanConfig("pro"), { name: "pro", maxSeats: 10, rateLimit: 300 }); assert.deepEqual(resolvePlanConfig("enterprise"), { name: "enterprise", maxSeats: 100, rateLimit: 5000 });',
      },
      {
        id: 'iife-code2-2',
        description: 'throws on unsupported tier names',
        assertionCode: 'assert.throws(() => resolvePlanConfig("trial"));',
      },
    ],
  },
];
