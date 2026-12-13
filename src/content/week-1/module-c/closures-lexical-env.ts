import type { TopicContentBundle } from '@/content/types';
import { closuresLexicalEnvQuestions } from '@/content/week-1/module-c/questions/closures-lexical-env';

export const closuresLexicalEnvBundle: TopicContentBundle = {
  topicId: 'week-1/closures-lexical-env',
  questionDistribution: {
    'predict-output': 1,
    'find-bug': 1,
    'fill-the-code': 1,
    'order-the-execution': 1,
    scenario: 1,
  },
  guide: {
    story: {
      whyItExists: {
        headline: 'How do you keep state alive without exposing it to the entire app?',
        scenario: [
          'Every time a function finishes running, JavaScript clears its local variables from the Call Stack. That is great for memory—until you need a piece of state to survive across multiple clicks, API requests, or timer ticks.',
          'Your first instinct might be to move that variable into global scope. But global variables can be overwritten by any script, collide across two widgets on the same page, and turn debugging into guesswork.',
          '**Closures** solve both problems at once: they let a function remember and update private variables from the scope where it was created, long after the outer function has returned.',
        ],
        brokenWithoutIt: {
          label: 'global-leak-problem.js',
          caption:
            'Without closures, two counters sharing a global variable overwrite each other and any code can corrupt the count:',
          code: `let count = 0; // Exposed to the entire file

function incrementLikes() {
  count += 1;
  return count;
}

console.log(incrementLikes());
count = -999; // Any unrelated code can corrupt state
console.log(incrementLikes());`,
          output: '1\n-998',
          tryChanging: [
            'Try adding a second button counter using the same `count` variable — notice both buttons collide.',
            'Try moving `let count = 0` inside `incrementLikes()` — notice it resets to 1 on every single call.',
          ],
        },
      },

      mentalModel: {
        headline: 'A closure is a function plus a live backpack of outer bindings',
        summary:
          'When a function is created inside another function, it quietly keeps a hidden reference (`[[Environment]]`) to the outer scope where it was born. Even after the outer function returns, that scope stays alive on the Heap as long as the inner function is still reachable.',
        paragraphs: [
          'Think of lexical scope as a set of nested rooms. When an inner function is returned and carried somewhere else in your program, it does **not** take a frozen photocopy of the outer variables—it carries a **live key** back to the exact bindings in that room.',
          'Because the binding is live, reading the variable sees the latest value, and mutating it updates that same shared variable for every sibling function created in the same outer call.',
        ],
        keyTakeaways: [
          'Closures capture **live variable bindings**, never frozen value copies.',
          'Each call to the outer function creates a **brand-new** independent environment.',
          'Captured variables stay in memory only while at least one inner function referencing them remains reachable.',
        ],
        diagram: {
          caption:
            'Even after `createCounter()` pops off the Call Stack, `inc` keeps its Lexical Environment alive on the Heap:',
          ascii: `Call Stack                       Heap (Captured Lexical Environment)
┌─────────────────────────┐      ┌──────────────────────────────────┐
│ createCounter(10)       │      │ createCounter Env #1 (ALIVE)     │
│ [POPPED after return]   │      │   let count = 11                 │
├─────────────────────────┤      └────────────────▲─────────────────┘
│ Global                  │                       │ [[Environment]]
│   inc ──────────────────┼────▶ function () { return ++count; }
└─────────────────────────┘`,
        },
        inlineLabKind: 'closure-bank',
      },

      syntaxAnatomy: {
        headline: 'Anatomy of a Closure',
        intro:
          'There is no `closure` keyword in JavaScript. Any function that references a variable from an outer lexical scope forms a closure automatically.',
        example: {
          label: 'closure-anatomy.js',
          code: `function createCounter(start = 0) {
  let count = start;
  return function increment() {
    count += 1;
    return count;
  };
}

const next = createCounter(10);
console.log(next(), next());`,
          output: '11 12',
          tryChanging: [
            'Change `createCounter(10)` to `createCounter(100)` and run again.',
            'Call `next()` a third time — notice `count` keeps climbing without any global variable.',
          ],
        },
        parts: [
          {
            token: 'function createCounter(start = 0)',
            meaning:
              'Outer factory function. Every call allocates a fresh Lexical Environment for `start` and `count`.',
          },
          {
            token: 'let count = start;',
            meaning:
              'Private local binding. Outside code cannot read or overwrite `count` directly.',
          },
          {
            token: 'return function increment() { ... }',
            meaning:
              'Inner function whose hidden `[[Environment]]` link retains access to `count` after `createCounter` returns.',
          },
          {
            token: 'const next = createCounter(10);',
            meaning:
              'Holds a reference to `increment`, keeping Environment #1 alive on the Heap until `next` is no longer reachable.',
          },
        ],
      },

      progression: [
        {
          id: 'step-1-basic-retention',
          title: 'Returning a function that remembers an outer variable',
          addsConcept: 'Lexical retention after return',
          tier: 'essentials',
          explanation: [
            'Start with the simplest closure possible: an outer function defines a local variable and returns an inner function that reads it.',
            'Even though `makeGreeter("Ada")` has already finished executing by line 7, calling `greetAda()` still finds `name`.',
          ],
          example: {
            label: '01-basic-closure.js',
            code: `function makeGreeter(name) {
  const greeting = "Hello, " + name + "!";
  return function () {
    return greeting;
  };
}

const greetAda = makeGreeter("Ada");
console.log(greetAda());`,
            output: 'Hello, Ada!',
            tryChanging: [
              'Create a second greeter `const greetGrace = makeGreeter("Grace")` and log both.',
            ],
          },
        },
        {
          id: 'step-2-live-binding',
          title: 'Closures capture live bindings, not snapshots',
          addsConcept: 'Live read/write reference',
          tier: 'essentials',
          explanation: [
            'A common misconception is that a closure freezes the value of an outer variable at the moment the function is defined.',
            'In reality, the closure points to the variable **container** itself. If the outer variable changes later, the closure sees the updated value.',
          ],
          example: {
            label: '02-live-binding.js',
            code: `let discount = 0.1;

function applyDiscount(price) {
  return price - price * discount;
}

console.log(applyDiscount(100));
discount = 0.25;
console.log(applyDiscount(100));`,
            output: '90\n75',
            predictPrompt:
              'After `discount` changes to `0.25`, does the second `applyDiscount(100)` print `90` or `75`?',
            tryChanging: [
              'Change `discount = 0.25` to `discount = 0.5` and run to confirm it reads the live value.',
            ],
          },
          whyOutput:
            '`applyDiscount` looks up the live `discount` binding at call time, so updating `discount` immediately affects subsequent calls.',
        },
        {
          id: 'step-3-independent-instances',
          title: 'Each outer call creates a separate private environment',
          addsConcept: 'Per-invocation isolation',
          tier: 'essentials',
          explanation: [
            'Calling the same factory function twice does **not** share state between the returned functions.',
            'Each invocation allocates its own Lexical Environment, so `counterA` and `counterB` evolve completely independently.',
          ],
          example: {
            label: '03-independent-instances.js',
            code: `function makeCounter(start = 0) {
  let count = start;
  return () => ++count;
}

const counterA = makeCounter(0);
const counterB = makeCounter(100);

console.log(counterA(), counterA(), counterB(), counterA());`,
            output: '1 2 101 3',
            tryChanging: [
              'Add `counterB()` once more at the end — verify `counterA` and `counterB` never interfere.',
            ],
          },
        },
        {
          id: 'step-4-shared-methods',
          title: 'Multiple sibling functions sharing one private state',
          addsConcept: 'Encapsulated object API',
          tier: 'essentials',
          explanation: [
            'When an outer function returns an object of methods, all of those methods point to the **same** enclosing Lexical Environment.',
            'That lets you expose controlled operations (`deposit`, `getBalance`) while making illegal direct mutations (`account.balance = 999999`) impossible.',
          ],
          example: {
            label: '04-shared-private-state.js',
            code: `function createAccount(initialBalance) {
  let balance = initialBalance;

  return {
    deposit(amount) {
      if (amount > 0) balance += amount;
    },
    getBalance() {
      return balance;
    },
  };
}

const account = createAccount(500);
account.deposit(250);
account.balance = 999999; // Only adds an unrelated public property
console.log(account.getBalance());`,
            output: '750',
            tryChanging: [
              'Try calling `account.deposit(-100)` — notice the guard protects `balance` from invalid writes.',
              'Log `account.balance` vs `account.getBalance()` to see they are completely separate.',
            ],
          },
        },
        {
          id: 'step-5-loop-bindings',
          title: 'Closures inside loops: why `var` fails and `let` works',
          addsConcept: 'Per-iteration lexical bindings',
          tier: 'deep-dive',
          explanation: [
            'In a `for (var i = 0; ...)` loop, `var` is function-scoped (or global). Every closure created during the loop points to the **single shared `i`**—which has already reached `3` by the time any callback runs.',
            'In a `for (let i = 0; ...)` loop, the ECMAScript spec allocates a **fresh Lexical Environment for every single iteration**, so each closure captures its own `i`.',
          ],
          example: {
            label: '05-loop-var-vs-let.js',
            code: `const varFns = [];
for (var i = 0; i < 3; i++) {
  varFns.push(() => i);
}

const letFns = [];
for (let j = 0; j < 3; j++) {
  letFns.push(() => j);
}

console.log("var:", varFns.map((fn) => fn()).join(", "));
console.log("let:", letFns.map((fn) => fn()).join(", "));`,
            output: 'var: 3, 3, 3\nlet: 0, 1, 2',
            predictPrompt:
              'What will the two lines log when all three callbacks in each array are invoked after the loops finish?',
            tryChanging: [
              'Change `i < 3` to `i < 5` — notice all `varFns` jump to `5`, while `letFns` print `0, 1, 2, 3, 4`.',
            ],
          },
          whyOutput:
            'All three `varFns` close over the single mutated `i` (which ended at `3`). Each function in `letFns` closes over its own per-iteration `j`.',
        },
        {
          id: 'step-6-function-factory',
          title: 'Configurable function factories (partial configuration)',
          addsConcept: 'Pre-configured reusable behaviour',
          tier: 'deep-dive',
          explanation: [
            'Closures are not just for mutable counters. Closing over read-only configuration lets you build specialized functions from one reusable template.',
          ],
          example: {
            label: '06-function-factory.js',
            code: `function createTaxCalculator(rate, currency = "USD") {
  return function calculate(subtotal) {
    const total = subtotal + subtotal * rate;
    return currency + " " + total.toFixed(2);
  };
}

const calcUS = createTaxCalculator(0.08, "USD");
const calcIN = createTaxCalculator(0.18, "INR");

console.log(calcUS(100));
console.log(calcIN(100));`,
            output: 'USD 108.00\nINR 118.00',
            tryChanging: [
              'Create a third calculator `calcEU = createTaxCalculator(0.2, "EUR")` and test it on `250`.',
            ],
          },
        },
      ],

      underTheHood: {
        headline: 'What the JavaScript Engine Actually Allocates (`[[Environment]]`)',
        tier: 'deep-dive',
        paragraphs: [
          'Every time a function is evaluated at runtime (not just when called), the engine creates a Function Object and stamps its internal `[[Environment]]` slot with a pointer to the **currently running Lexical Environment**.',
          'When that function is later invoked, JavaScript creates a new Execution Context whose outer environment pointer is copied directly from `fn.[[Environment]]`. Identifier lookup walks outward along this chain until it finds the binding or reaches `null`.',
          'Modern engines like V8 optimize closures aggressively: variables that are **not** referenced by any nested function stay on the fast Call Stack and are discarded on return. Only variables actually captured by an inner function are promoted to a heap-allocated Context object.',
        ],
        trace: {
          codeSnippet: `function createCounter() {
  let n = 0;
  return function inc() {
    n += 1;
    return n;
  };
}
const next = createCounter();
console.log(next(), next());`,
          steps: [
            {
              label: 'Invoke createCounter()',
              detail:
                'Pushes a frame onto the Call Stack, allocates Declarative Environment Record `{ n: 0 }`, and creates `inc` with `inc.[[Environment]] → Env#1`.',
            },
            {
              label: 'Return inc & pop stack frame',
              detail:
                '`createCounter()` leaves the Call Stack, but `Env#1` is NOT garbage-collected because `Global.next` points to `inc`, which points to `Env#1`.',
            },
            {
              label: 'First call next()',
              detail:
                '`inc` pushes onto the stack, resolves `n` through `inc.[[Environment]]` (`Env#1`), updates `n` from `0` to `1`, and returns `1`.',
            },
            {
              label: 'Second call next()',
              detail:
                'Resolves the exact same `Env#1.n` (`1`), increments it to `2`, and returns `2`.',
            },
          ],
        },
        specNote:
          'Defined in ECMA-262 §9.1 (Environment Records) and §10.2.3 (`OrdinaryFunctionCreate`, which sets the function’s `[[Environment]]` internal slot to the active Lexical Environment).',
      },

      variationsAndEdgeCases: [
        {
          id: 'edge-sibling-shared-env',
          title: 'Sibling closures share one context — even unused siblings can retain memory',
          tier: 'deep-dive',
          explanation:
            'In V8 and most engines, all inner functions created inside the same outer call share a single heap Context object. If one long-lived closure exists alongside another closure that captured a huge buffer, that buffer can remain in memory until the shared Context is unreachable.',
          example: {
            label: 'shared-context.js',
            code: `function createPair() {
  let shared = 1;
  return {
    add: () => { shared += 1; },
    read: () => shared,
  };
}

const pair = createPair();
pair.add();
pair.add();
console.log(pair.read());`,
            output: '3',
            tryChanging: [
              'Add a `reset: () => { shared = 0; }` method and confirm all three methods mutate the same binding.',
            ],
          },
        },
        {
          id: 'edge-param-vs-outer',
          title: 'Capturing a function parameter copies the argument value once',
          tier: 'essentials',
          explanation:
            'Passing a primitive (`current`) as an argument to a helper copies that primitive into the helper’s own parameter binding (`val`). Updating `current` later does NOT change `val`—which is the root cause of stale closures in UI callbacks.',
          example: {
            label: 'param-snapshot.js',
            code: `function makeLogger(val) {
  return () => console.log("Snapshot:", val);
}

let current = "v1";
const log = makeLogger(current);
current = "v2";
log();`,
            output: 'Snapshot: v1',
            predictPrompt:
              'Does `log()` print `"Snapshot: v1"` or `"Snapshot: v2"`?',
            tryChanging: [
              'Change `makeLogger` to accept a getter `() => current` instead of `current` and observe it print `v2`.',
            ],
          },
        },
        {
          id: 'edge-releasing-closures',
          title: 'Closures do NOT leak memory forever — clearing references frees them',
          tier: 'deep-dive',
          explanation:
            'A closure only retains its captured scope while a reference to the closure exists (such as a registered event listener or `setInterval`). Removing the listener or dropping the reference allows Garbage Collection to reclaim the entire captured environment.',
          example: {
            label: 'release-reference.js',
            code: `function createCache() {
  const store = new Map();
  return {
    set(k, v) { store.set(k, v); },
    size() { return store.size; },
    clear() { store.clear(); },
  };
}

let cache = createCache();
cache.set("user:1", { name: "Ada" });
console.log("Before clear:", cache.size());
cache.clear();
console.log("After clear:", cache.size());
cache = null; // Environment is now eligible for GC`,
            output: 'Before clear: 1\nAfter clear: 0',
          },
        },
      ],

      commonMistakes: [
        {
          id: 'mistake-var-loop',
          title: 'Using `var` inside a loop that creates callbacks',
          tier: 'essentials',
          brokenCode: `const buttons = [];
for (var i = 0; i < 3; i++) {
  buttons.push(() => "Clicked #" + i);
}
console.log(buttons[0](), "|", buttons[1]());`,
          brokenOutput: 'Clicked #3 | Clicked #3',
          whyItBreaks:
            '`var i` creates only one binding for the entire loop. By the time any button handler runs, the loop has finished and `i` is `3`.',
          fixedCode: `const buttons = [];
for (let i = 0; i < 3; i++) {
  buttons.push(() => "Clicked #" + i);
}
console.log(buttons[0](), "|", buttons[1]());`,
          fixedOutput: 'Clicked #0 | Clicked #1',
          whyFixWorks:
            '`let` creates a fresh per-iteration Lexical Environment, so each arrow function closes over its own `i`.',
        },
        {
          id: 'mistake-leaking-mutable-ref',
          title: 'Returning an internal array or object directly from a closure',
          tier: 'deep-dive',
          brokenCode: `function createCart() {
  const items = ["Book"];
  return {
    getItems: () => items, // Leaks live reference!
  };
}
const cart = createCart();
cart.getItems().push("FREE_LAPTOP");
console.log(cart.getItems().join(", "));`,
          brokenOutput: 'Book, FREE_LAPTOP',
          whyItBreaks:
            'Even though `items` is private in lexical scope, returning the array reference directly lets callers mutate it with `.push()`.',
          fixedCode: `function createCart() {
  const items = ["Book"];
  return {
    getItems: () => [...items], // Defensive copy
  };
}
const cart = createCart();
cart.getItems().push("FREE_LAPTOP");
console.log(cart.getItems().join(", "));`,
          fixedOutput: 'Book',
          whyFixWorks:
            'Returning `[...items]` hands out a shallow copy, keeping the internal `items` array protected inside the closure.',
        },
      ],

      realWorldUsage: [
        {
          id: 'rw-frontend-debounce',
          domain: 'frontend',
          title: 'Debouncing rapid search input keystrokes',
          scenario:
            'A search box should wait until the user pauses typing before firing an API call. `debounce` closes over `let lastArgs` and `let timerId` so each keystroke cancels the previous pending call.',
          example: {
            label: 'debounce-sim.js',
            code: `function createDebouncedCollector(fn) {
  let pendingArg = null;
  let callsCancelled = 0;

  return {
    trigger(arg) {
      if (pendingArg !== null) callsCancelled += 1;
      pendingArg = arg;
    },
    flush() {
      if (pendingArg !== null) {
        fn(pendingArg, callsCancelled);
        pendingArg = null;
      }
    },
  };
}

const search = createDebouncedCollector((query, skipped) => {
  console.log("Fetched:", query, "(skipped " + skipped + " drafts)");
});

search.trigger("j");
search.trigger("ja");
search.trigger("javascript");
search.flush();`,
            output: 'Fetched: javascript (skipped 2 drafts)',
            tryChanging: [
              'Call `search.flush()` after `"ja"` as well to see two separate fetches happen.',
            ],
          },
        },
        {
          id: 'rw-backend-rate-limiter',
          domain: 'backend',
          title: 'Per-client API rate limiter middleware',
          scenario:
            'On a Node.js API route, a factory closes over a private `hits` Map and request quota so each route gets isolated rate-limiting without exposing counters globally.',
          example: {
            label: 'rate-limiter.js',
            code: `function createRateLimiter(maxRequests) {
  const hits = new Map();

  return function allowRequest(clientId) {
    const count = (hits.get(clientId) ?? 0) + 1;
    hits.set(clientId, count);
    return count <= maxRequests;
  };
}

const allowLogin = createRateLimiter(2);
console.log(allowLogin("ip-1"), allowLogin("ip-1"), allowLogin("ip-1"));
console.log(allowLogin("ip-2"));`,
            output: 'true true false\ntrue',
            tryChanging: [
              'Increase `createRateLimiter(2)` to `createRateLimiter(3)` and check the third `ip-1` call.',
            ],
          },
        },
        {
          id: 'rw-shared-mini-store',
          domain: 'shared',
          title: 'Lightweight reactive state store (subscribe / setState)',
          scenario:
            'State libraries like Zustand and Redux use closures under the hood to keep `state` and `listeners` private while exposing a tiny predictable API.',
          example: {
            label: 'mini-store.js',
            code: `function createStore(initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState: () => state,
    setState(next) {
      state = { ...state, ...next };
      listeners.forEach((fn) => fn(state));
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

const store = createStore({ theme: "light" });
const unsub = store.subscribe((s) => console.log("Theme now:", s.theme));
store.setState({ theme: "dark" });
unsub();
store.setState({ theme: "system" }); // Unsubscribed, so no log`,
            output: 'Theme now: dark',
          },
        },
      ],

      comparisons: {
        headline: 'Closures vs. ES Classes (`#private`) vs. ES Modules',
        intro:
          'JavaScript offers three ways to encapsulate private state. Pick the simplest one that fits your instance count and memory profile:',
        tier: 'deep-dive',
        columns: ['Closure Factory', 'ES Class (`#private`)', 'ES Module Scope'],
        rows: [
          {
            criterion: 'How many instances?',
            values: [
              '1 to a few hundred instances',
              'Thousands of instances (shared prototype methods)',
              'Exactly 1 singleton per app',
            ],
          },
          {
            criterion: 'Memory per instance',
            values: [
              'Allocates new method closures per call',
              'Methods shared once on prototype (leanest)',
              'Single module environment',
            ],
          },
          {
            criterion: 'True runtime privacy',
            values: [
              'Yes — unreachable from outside',
              'Yes — enforced by `#field` syntax',
              'Yes — unexported bindings stay private',
            ],
          },
          {
            criterion: '`this` binding pitfalls',
            values: [
              'None — methods can be destructured safely',
              'Must bind methods if passed as detached callbacks',
              'None — plain module functions',
            ],
          },
        ],
        guidance:
          'Use **closures** for callbacks, hooks, middleware, debouncers, and small factories where safe method destructuring matters. Use **classes** when creating thousands of uniform objects. Use **ES modules** for app-wide singletons.',
      },

      interviewQuestions: [
        {
          id: 'iq-closure-definition',
          question: 'What is a closure in JavaScript, and how does it work under the hood?',
          answer:
            'A closure is a function paired with a reference to its enclosing Lexical Environment (`[[Environment]]`). When an inner function is created, JavaScript attaches a pointer to the outer scope where it was defined. Even after the outer function pops off the Call Stack, captured bindings remain heap-allocated as long as the inner function is reachable.',
          followUp:
            'Does a closure copy outer variable values or reference them? (It references the live bindings.)',
        },
        {
          id: 'iq-var-loop',
          question: 'Why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print `3, 3, 3`?',
          answer:
            '`var` is function-scoped, so all three timeout callbacks close over the exact same `i` binding. The synchronous loop finishes before any timer callback runs, leaving `i === 3`. Switching `var` to `let` fixes it because `for (let ...)` creates a fresh per-iteration Lexical Environment for each step.',
          followUp:
            'How did developers solve this before `let` existed in ES6? (With an IIFE or `.bind()` to create a per-iteration function scope.)',
        },
        {
          id: 'iq-stale-closure',
          question: 'What causes a "stale closure" bug in frontend event handlers or timers?',
          answer:
            'A stale closure happens when a long-lived callback (like a `setInterval` or effect listener) closes over a local variable or parameter from an older execution/render. When state updates later, a new variable is created elsewhere while the old callback still reads its original captured binding.',
          followUp:
            'How do you fix it? (Re-register the callback with fresh dependencies, use a functional state updater `prev => prev + 1`, or read from a shared mutable ref object.)',
        },
        {
          id: 'iq-memory-leak',
          question: 'Can closures cause memory leaks? When and how do you prevent them?',
          answer:
            'Closures themselves are not leaks, but a long-lived closure (like an unremoved `window` event listener or an unbounded memoization cache) keeps every binding in its shared outer Context alive. Prevent leaks by cleaning up listeners/timers, bounding cache sizes, and avoiding capturing large objects you do not need.',
        },
      ],

      cheatSheet: {
        rules: [
          'Every function captures its outer **Lexical Environment** at creation time (`[[Environment]]`), not at call time.',
          'Closures read and write **live bindings**—never frozen value copies.',
          'Each invocation of an outer function allocates a **new, isolated** closure environment.',
          'Use `let` (never `var`) in loops that create callbacks or timers.',
          'Return defensive copies (`[...arr]`, `{ ...obj }`) from closure getters so callers cannot mutate private references.',
          'Clean up long-lived listeners and cap closure caches so unused environments can be garbage-collected.',
        ],
        quickPatterns: [
          {
            label: 'Private counter factory',
            code: `const createCounter = (n = 0) => () => ++n;`,
          },
          {
            label: 'Run-once wrapper (`once`)',
            code: `function once(fn) {\n  let called = false, res;\n  return (...args) => (called ? res : (called = true, res = fn(...args)));\n}`,
          },
        ],
      },
    },

    // Legacy fields preserved for backward compatibility with search/tests/metadata
    sectionHeadings: {
      intro: 'How Functions Keep Private Memories After Returning',
      internals: 'Why Captured Variables Stay Alive in Memory',
      fitTitle: 'Where Closures Shine in Real Code',
      avoidTitle: 'Memory Traps to Avoid With Closures',
    },
    officialDefinition: {
      definition:
        'A **closure** is a function bundled with references to its enclosing **Lexical Environment**, retaining live read/write access to captured outer bindings even after the outer function has returned.',
      simpleExplanation:
        'When an outer function creates and returns an inner function, that inner function keeps a live link to the outer function’s variables—enabling private state, factories, and debouncers.',
      specOrigin: 'ecmascript',
    },
    problemSolved:
      'Local variables normally vanish when a function returns, while global variables can be corrupted by any script. Closures preserve private state across calls without leaking it globally.',
    understanding: [
      'A closure pairs a function with a live reference to the outer lexical bindings where it was created.',
      'Each outer function call allocates a separate private environment.',
    ],
    howItWorks: [
      'Every function stores an internal `[[Environment]]` pointer to the Lexical Environment active when the function was created.',
      'Captured variables stay on the Heap until no reachable closure references them.',
    ],
    practicalExamples: [
      {
        title: 'Private counter factory',
        context: 'Each call creates an isolated private count.',
        code: `function createCounter(start = 0) {\n  let count = start;\n  return () => ++count;\n}\nconst next = createCounter(10);\nconsole.log(next(), next());`,
        output: '11 12',
        explanation: 'The returned arrow function retains live access to `count` via `[[Environment]]`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `function createCounter() {\n  let n = 0;\n  return function inc() {\n    n += 1;\n    return n;\n  };\n}\nconst next = createCounter();\nconsole.log(next(), next());`,
      steps: [
        {
          label: '1. Invoke createCounter()',
          detail: 'Allocates `{ n: 0 }` and stamps `inc.[[Environment]] → Env#1`.',
        },
        {
          label: '2. Return inc & pop frame',
          detail: '`createCounter()` leaves the Call Stack, while `Env#1` stays alive on the Heap via `next`.',
        },
        {
          label: '3. Call next()',
          detail: '`inc()` mutates `Env#1.n` from `0` to `1` and returns `1`.',
        },
      ],
    },
    visualExplanation: {
      caption: 'Even after `createCounter()` pops off the Call Stack, `inc` keeps its Lexical Environment alive on the Heap.',
      diagram: `Call Stack (popped) -> Heap Env#1 { count: 11 } <- [[Environment]] inc()`,
    },
    realWorldUseCases: [
      {
        title: 'Debouncing rapid search input keystrokes',
        scenario: 'Closes over timer/pending state across keystrokes.',
      },
      {
        title: 'Per-client API rate limiter middleware',
        scenario: 'Closes over a private `Map` of client hits per route.',
      },
    ],
    whenToUse: [
      'When small factories, callbacks, or middleware need private state without global leaks.',
    ],
    whenToAvoid: [
      'When creating tens of thousands of uniform objects where ES class prototype methods save memory.',
    ],
    furtherExperimentation: [
      {
        title: 'Test independent environments',
        instruction: 'Create two bank accounts in the lab and deposit into only one.',
        whatToWatch: 'Confirm the second account’s private balance stays untouched.',
      },
    ],
    commonMistakes: [
      {
        title: 'Using `var` in a loop with callbacks',
        brokenCode: `const fns = [];\nfor (var i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns[0]());`,
        explanation: 'All callbacks share the single function-scoped `var i`.',
        fix: 'Use `let i` so each iteration allocates its own binding.',
      },
    ],
    thingsWorthRemembering: [
      'Closures capture live variable bindings, not value copies.',
      'Each outer function call creates an independent closure environment.',
      'Use `let` instead of `var` inside loops that create closures.',
    ],
    documentationLinks: [
      {
        label: 'Closures',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures',
        source: 'MDN',
        note: 'Official MDN guide to lexical scoping, closures, and practical patterns.',
      },
      {
        label: 'Environment Records & [[Environment]]',
        url: 'https://tc39.es/ecma262/#sec-environment-records',
        source: 'ECMA-262',
        note: 'ECMAScript specification defining Lexical Environments and function creation.',
      },
    ],
    relatedTopicIds: [
      'week-1/lexical-scope-chain',
      'week-1/execution-contexts',
      'week-1/garbage-collection',
      'week-1/iife-modules',
    ],
  },
  questions: closuresLexicalEnvQuestions,
};
