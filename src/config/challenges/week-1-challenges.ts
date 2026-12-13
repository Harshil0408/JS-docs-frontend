import type { ChallengeDefinition } from '@/types/curriculum';

export const WEEK_1_CHALLENGES: ChallengeDefinition[] = [
  // BEGINNER
  {
    id: 'ch-a-hoist-predict',
    topicId: 'week-1/hoisting-tdz',
    title: 'Predict Hoisting & Temporal Dead Zone Output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    kind: 'prediction',
    whyMatters:
      'Knowing how JS binds local variables during Creation Phase prevents subtle `ReferenceError` crashes and silent outer-variable shadowing bugs.',
    requiredConcepts: ['Hoisting', 'Creation Phase vs Execution Phase', 'Temporal Dead Zone (TDZ)'],
    constraints: ['Trace local bindings inside check() from line 1 of the function body.'],
    prompt: `What is logged to the console when this snippet executes?

\`\`\`js
var status = "ready";
let mode = "light";

function check() {
  console.log(status);
  console.log(mode);
  var status = "busy";
  let mode = "dark";
}

check();
\`\`\``,
    options: [
      '"ready", then "light"',
      'undefined, then "light"',
      'undefined, then throws ReferenceError on line 6',
      '"ready", then throws ReferenceError on line 6',
    ],
    correctOptionIndex: 2,
    predictionExplanation:
      'Inside check(), var status is hoisted to undefined (shadowing global "ready"), and let mode is hoisted into check()’s Temporal Dead Zone (<uninitialized>), so reading mode on line 6 throws ReferenceError before reaching line 8.',
    hints: [
      'Both `var status` and `let mode` inside `check()` shadow the outer global variables from the very start of `check()`’s Creation Phase.',
      'Hoisted `var` initializes to `undefined`. Hoisted `let` stays `<uninitialized>` until its declaration line runs.',
    ],
    referenceInsight:
      'TDZ proves that `let` and `const` are hoisted into scope during Creation Phase—otherwise `console.log(mode)` would have resolved outer `"light"` instead of throwing.',
  },
  {
    id: 'ch-a-ec-identify',
    topicId: 'week-1/execution-contexts',
    title: 'Identify Active Call Stack Frames at Pause Point',
    difficulty: 'beginner',
    skillTier: 'beginner',
    kind: 'prediction',
    whyMatters:
      'Reading Call Stack frames top-to-bottom lets you trace browser DevTools error stack traces and nested return control flow effortlessly.',
    requiredConcepts: ['Global Execution Context', 'Function Execution Context', 'Call Stack LIFO Order'],
    constraints: ['Remember a caller frame remains on the stack until its invoked callee returns.'],
    prompt: `When execution reaches the \`console.log(total)\` line inside \`applyTax\`, which Call Stack frames exist from bottom to top?

\`\`\`js
function applyTax(price) {
  const total = price * 1.18;
  console.log(total);
  return total;
}

function checkout(itemPrice) {
  return applyTax(itemPrice);
}

checkout(500);
\`\`\``,
    options: [
      '[Global, applyTax()]',
      '[Global, checkout(), applyTax()]',
      '[checkout(), applyTax()]',
      '[Global, checkout()] — applyTax() replaces checkout() immediately',
    ],
    correctOptionIndex: 1,
    predictionExplanation:
      'Global starts at the bottom, checkout(500) pushes a frame and pauses at `return applyTax(itemPrice)`, and applyTax(500) pushes above checkout().',
    hints: [
      'Global Execution Context stays at the bottom of the stack for the entire script lifetime.',
      'A caller frame (`checkout`) only pops AFTER the inner call (`applyTax`) returns a value.',
    ],
    referenceInsight:
      'Because `checkout` waits for `applyTax` to return before executing its `return`, all three frames coexist on the Call Stack at `console.log(total)`.',
  },
  {
    id: 'ch-b-ref-explain',
    topicId: 'week-1/object-references-mutation',
    title: 'Diagnose Shared Object References & Equality',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'prediction',
    whyMatters:
      'Understanding why `{ ...a }` only copies top-level keys stops unexpected nested object mutations from corrupting shared UI/app state.',
    requiredConcepts: ['Shallow Copy (Object Spread)', 'Reference Equality (===)', 'Shared Heap Objects'],
    constraints: ['Track `a === b` separately from `a.profile === b.profile`.'],
    prompt: `Analyze this snippet and select the exact final output:

\`\`\`js
const a = { profile: { city: "Surat" } };
const b = { ...a };
b.profile.city = "Mumbai";
console.log(a.profile.city, a === b, a.profile === b.profile);
\`\`\``,
    options: [
      '"Surat" false false',
      '"Mumbai" false true',
      '"Mumbai" true true',
      '"Surat" false true',
    ],
    correctOptionIndex: 1,
    predictionExplanation:
      'Object spread `{ ...a }` creates a new top-level Heap object (`a === b` is false), but copies `profile` by reference (`a.profile === b.profile` is true), so mutating `b.profile.city` updates `a.profile.city` to "Mumbai".',
    hints: [
      'Spread syntax `{ ...a }` performs a shallow copy—only one level deep.',
      'Check top-level reference equality (`a === b`) separately from nested reference equality (`a.profile === b.profile`).',
    ],
    referenceInsight:
      'Whenever you mutate nested properties on a shallow copy, you mutate the shared nested Heap object seen by the original object.',
  },

  // INTERMEDIATE
  {
    id: 'ch-a-scope-debug',
    topicId: 'week-1/var-let-const',
    title: 'Fix Loop Closure & Scope Binding Bug',
    difficulty: 'intermediate',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Converting loop counters from function-scoped `var` to block-scoped `let` stops delayed callbacks from sharing the final end-of-loop index.',
    requiredConcepts: ['Block Scope (`let`) vs Function Scope (`var`)', 'Closures in Loops'],
    prompt:
      'Fix `createTaskHandlers(count)` so each returned handler returns its own 0-based index (`0, 1, 2...`) instead of all returning `count`.',
    examples: [
      { input: 'createTaskHandlers(3).map(fn => fn())', output: '[0, 1, 2]' },
    ],
    constraints: [
      'Do not rely on modifying returned functions externally.',
      'Return `[]` cleanly when `count <= 0`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Inspect why every closure created under `var i` reads the same shared `i` variable after the loop finishes (`i === count`).',
        'Switch the loop counter declaration to `let i = 0` so each iteration allocates a fresh per-iteration lexical binding.',
      ],
      newSyntax: ['for (let i = 0; i < count; i++) { ... }'],
      starterExplanation:
        'Each pushed closure captures `i`; changing `var i` to block-scoped `let i` makes every iteration bind its own frozen index value.',
      expectedTask: 'Return an array of `count` functions returning `0` through `count - 1`.',
    },
    starterCode: `function createTaskHandlers(count) {
  const handlers = [];
  for (var i = 0; i < count; i++) {
    handlers.push(function () {
      return i;
    });
  }
  return handlers;
}`,
    hints: [
      'Why do all pushed functions return `count`? Look at the loop variable declaration `var i`.',
      'Replacing `var i` with `let i` allocates a fresh lexical environment per loop iteration so each closure captures its own `i`.',
    ],
    testCases: [
      {
        id: 'tc-handlers-count',
        description: 'Returns exact number of handlers',
        assertionCode: `
          const list = createTaskHandlers(4);
          assert.equal(list.length, 4);
        `,
      },
      {
        id: 'tc-handlers-indices',
        description: 'Each handler captures its own iteration index (0..3)',
        assertionCode: `
          const list = createTaskHandlers(4);
          assert.deepEqual(list.map(fn => fn()), [0, 1, 2, 3]);
        `,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-handlers-zero',
        description: 'Returns empty array when count is 0',
        assertionCode: `
          const list = createTaskHandlers(0);
          assert.deepEqual(list, []);
        `,
      },
    ],
    referenceInsight:
      'Block-scoped `let` bindings inside `for` headers create a new lexical environment per iteration, fixing the classic shared-`var` closure bug.',
    referenceSolution: `function createTaskHandlers(count) {
  const handlers = [];
  for (let i = 0; i < count; i++) {
    handlers.push(function () {
      return i;
    });
  }
  return handlers;
}`,
    solutionExplanation: [
      'Changing `var i` to block-scoped `let i` tells JavaScript to create a brand-new `i` binding for every single iteration of the `for` loop.',
      'Each closure pushed into `handlers` preserves a reference to that iteration’s own `i` value.',
    ],
  },
  {
    id: 'ch-b-deep-clone',
    topicId: 'week-1/deep-copy-structured-clone',
    title: 'Implement a Deep-Clone Utility (with Cycle Guard)',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'Writing recursive cloning with a `WeakMap` visited cache shows internally how `structuredClone()` copies nested graphs without looping infinitely on circular links.',
    requiredConcepts: ['Recursion', 'Primitives vs Object References', 'WeakMap Visited Cache'],
    prompt:
      'Implement `deepClone(value)` supporting primitives, plain objects, arrays, and circular references (using a `WeakMap` or `Map` cache). Throw a `TypeError` if a function is passed inside the cloned graph, matching structuredClone boundaries.',
    examples: [
      { input: 'deepClone({ user: { name: "Ada" }, tags: ["js"] })', output: 'Independent deep clone where modifying nested properties leaves source untouched' },
      { input: 'const n = {}; n.self = n; deepClone(n)', output: 'Clone where copy !== n and copy.self === copy' },
    ],
    constraints: [
      'Throw `TypeError` if encountering any `typeof v === "function"`.',
      'Store `seen.set(value, clone)` BEFORE recursing so circular references resolve safely.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Handle base cases first: throw `TypeError` for functions; return primitives (`value === null || typeof value !== "object"`) as-is.',
        'Check `if (seen.has(value)) return seen.get(value);` BEFORE allocating `const clone = Array.isArray(value) ? [] : {};` and registering `seen.set(value, clone);`.',
      ],
      newSyntax: ['const seen = new WeakMap();', 'seen.set(value, clone);'],
      starterExplanation:
        'Guard base types first, short-circuit cycles via `seen`, record the newly allocated container right away, then copy each enumerable key recursively.',
      expectedTask: 'Return a completely independent deep clone (or throw `TypeError` on functions).',
    },
    starterCode: `function deepClone(value, seen = new WeakMap()) {
  // TODO: return primitives as-is, throw TypeError for functions,
  // handle circular refs with \`seen\`, and recursively clone arrays & objects.
  return value;
}`,
    hints: [
      'If `typeof value === "function"`, throw `new TypeError("Functions cannot be cloned")`. If `value === null || typeof value !== "object"`, return `value`.',
      'Check `if (seen.has(value)) return seen.get(value);` BEFORE recursing into keys/items, and store the new clone in `seen.set(value, clone)` right after creating the empty container.',
    ],
    testCases: [
      {
        id: 'tc-nested-clone',
        description: 'Clones nested objects and arrays without sharing references',
        assertionCode: `
          const src = { user: { name: "Ada" }, tags: ["js", { level: 1 }] };
          const copy = deepClone(src);
          copy.user.name = "Grace";
          copy.tags[1].level = 99;
          assert.equal(src.user.name, "Ada");
          assert.equal(src.tags[1].level, 1);
          assert.ok(copy !== src && copy.user !== src.user && copy.tags !== src.tags);
        `,
      },
      {
        id: 'tc-cycle-clone',
        description: 'Handles circular object references safely without stack overflow',
        assertionCode: `
          const node = { name: "root" };
          node.self = node;
          const cloned = deepClone(node);
          assert.ok(cloned !== node);
          assert.ok(cloned.self === cloned);
        `,
      },
      {
        id: 'tc-fn-limit',
        description: 'Throws TypeError when encountering unsupported function values',
        assertionCode: `
          assert.throws(() => deepClone({ run: () => 1 }));
        `,
      },
    ],
    referenceInsight:
      'Tracking visited objects in a `WeakMap` solves circular references; explicitly rejecting functions documents why general JSON/structured cloning cannot serialize arbitrary closures.',
    referenceSolution: `function deepClone(value, seen = new WeakMap()) {
  if (typeof value === "function") {
    throw new TypeError("Functions cannot be cloned");
  }
  if (value === null || typeof value !== "object") {
    return value;
  }
  if (seen.has(value)) {
    return seen.get(value);
  }
  const clone = Array.isArray(value) ? [] : {};
  seen.set(value, clone);
  for (const key of Object.keys(value)) {
    clone[key] = deepClone(value[key], seen);
  }
  return clone;
}`,
    solutionExplanation: [
      'Primitives copy by value directly; functions reject explicitly with `TypeError` matching `structuredClone`.',
      'Saving `seen.set(value, clone)` immediately after creating `[]` or `{}` breaks self-referential cycles cleanly.',
    ],
  },
  {
    id: 'ch-closures-warmup',
    topicId: 'week-1/closures-lexical-env',
    title: 'Step Counter With Reset',
    difficulty: 'beginner',
    skillTier: 'easy',
    ladderTier: 'warm-up',
    kind: 'code',
    whyMatters:
      'Modifying an existing closure factory builds intuition for how sibling methods share and update the exact same private binding.',
    requiredConcepts: ['Closures', 'Shared Lexical Environment', 'Default Parameters'],
    prompt:
      'Modify `createStepCounter(start = 0, step = 1)` so it returns `{ next, reset, value }`. Calling `next()` adds `step` to the private count and returns the new count. Calling `reset()` restores the count back to `start` and returns `start`. `value()` returns the current count without changing it.',
    examples: [
      {
        input: 'const c = createStepCounter(10, 5); [c.next(), c.next(), c.reset(), c.value()]',
        output: '[15, 20, 10, 10]',
      },
    ],
    constraints: [
      'Keep `count` completely private inside closure scope.',
      'Two separate counters must never share state.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Keep `let count = start` private inside `createStepCounter`.',
        'All returned methods close over the same `count` and `start` bindings.',
      ],
      newSyntax: ['count += step;', 'count = start;'],
      starterExplanation:
        'Update `next()` to add `step` and implement `reset()` to restore `count` back to `start`.',
      expectedTask: 'Return `{ next, reset, value }` sharing private closure state.',
    },
    starterCode: `function createStepCounter(start = 0, step = 1) {
  let count = start;
  return {
    next() {
      count += 1; // Modify to add step
      return count;
    },
    reset() {
      // Restore count to start and return it
      return 0;
    },
    value() {
      return count;
    },
  };
}`,
    hints: [
      'In `next()`, replace `count += 1` with `count += step`.',
      'In `reset()`, assign `count = start;` and return `count`.',
    ],
    testCases: [
      {
        id: 'tc-cw-1',
        description: 'Increments by custom step and resets cleanly to start',
        assertionCode: `
          const c = createStepCounter(10, 5);
          assert.equal(c.value(), 10);
          assert.equal(c.next(), 15);
          assert.equal(c.next(), 20);
          assert.equal(c.reset(), 10);
          assert.equal(c.value(), 10);
        `,
      },
      {
        id: 'tc-cw-2',
        description: 'Isolates state across independent counters',
        assertionCode: `
          const a = createStepCounter(0, 2);
          const b = createStepCounter(100, 10);
          assert.equal(a.next(), 2);
          assert.equal(b.next(), 110);
          assert.equal(a.value(), 2);
        `,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-cw-h1',
        description: 'Supports negative steps and default arguments',
        assertionCode: `
          const down = createStepCounter(5, -2);
          assert.equal(down.next(), 3);
          assert.equal(down.next(), 1);
          assert.equal(down.reset(), 5);
          const def = createStepCounter();
          assert.equal(def.next(), 1);
        `,
      },
    ],
    referenceInsight:
      'All three methods (`next`, `reset`, `value`) close over the same `count` and `start` bindings allocated when `createStepCounter` ran.',
    referenceSolution: `function createStepCounter(start = 0, step = 1) {
  let count = start;
  return {
    next() {
      count += step;
      return count;
    },
    reset() {
      count = start;
      return count;
    },
    value() {
      return count;
    },
  };
}`,
    solutionExplanation: [
      '`count += step` mutates the private `count` binding inside the retained Lexical Environment.',
      '`reset()` reassigns `count = start` using the captured `start` parameter, leaving other counter instances unaffected.',
    ],
  },
  {
    id: 'ch-closures-fix',
    topicId: 'week-1/closures-lexical-env',
    title: 'Fix Broken Tab Click Handlers & Stale Active Index',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    ladderTier: 'fix',
    kind: 'code',
    whyMatters:
      'Two of the most frequent closure bugs in real UIs—shared `var` loop variables and stale snapshots—often appear side by side.',
    requiredConcepts: ['Per-iteration let bindings', 'Live closure reads'],
    prompt:
      'The broken `createTabController(labels)` below has TWO closure bugs: (1) every handler in `handlers` activates index `labels.length` because of `var`, and (2) `getActiveLabel()` returns a stale initial string instead of reflecting the latest active tab. Fix both bugs without changing the returned API `{ handlers, getActiveIndex, getActiveLabel }`.',
    examples: [
      {
        input: 'const tabs = createTabController(["Docs", "Lab", "Quiz"]); tabs.handlers[2](); [tabs.getActiveIndex(), tabs.getActiveLabel()]',
        output: '[2, "Quiz"]',
      },
    ],
    beforeYouCode: {
      prerequisites: [
        'Use `let` in `for` loops so each handler gets its own iteration index.',
        'Compute derived values like `labels[activeIndex]` on read rather than caching a stale initial snapshot.',
      ],
      newSyntax: ['for (let i = 0; i < labels.length; i++)', 'return labels[activeIndex];'],
      starterExplanation:
        'Fix the `var` loop variable and remove the stale `initialLabel` snapshot.',
      expectedTask: 'Ensure each tab handler activates its own index and `getActiveLabel()` reflects live state.',
    },
    starterCode: `function createTabController(labels) {
  let activeIndex = 0;
  const initialLabel = labels[activeIndex];
  const handlers = [];

  for (var i = 0; i < labels.length; i++) {
    handlers.push(function () {
      activeIndex = i;
    });
  }

  return {
    handlers,
    getActiveIndex() {
      return activeIndex;
    },
    getActiveLabel() {
      return initialLabel;
    },
  };
}`,
    hints: [
      'Change `var i` to `let i` so each handler captures its own iteration index.',
      'In `getActiveLabel()`, read `labels[activeIndex]` dynamically instead of returning the stale `initialLabel` snapshot.',
    ],
    testCases: [
      {
        id: 'tc-cf-1',
        description: 'Each handler activates its own index and updates the live label',
        assertionCode: `
          const tabs = createTabController(["Docs", "Lab", "Quiz"]);
          assert.equal(tabs.getActiveIndex(), 0);
          assert.equal(tabs.getActiveLabel(), "Docs");
          tabs.handlers[2]();
          assert.equal(tabs.getActiveIndex(), 2);
          assert.equal(tabs.getActiveLabel(), "Quiz");
          tabs.handlers[1]();
          assert.equal(tabs.getActiveIndex(), 1);
          assert.equal(tabs.getActiveLabel(), "Lab");
        `,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-cf-h1',
        description: 'Handles single-item tab list cleanly',
        assertionCode: `
          const single = createTabController(["Only"]);
          single.handlers[0]();
          assert.equal(single.getActiveIndex(), 0);
          assert.equal(single.getActiveLabel(), "Only");
        `,
      },
    ],
    referenceInsight:
      'Using `let` gives every handler its own index binding, while computing `labels[activeIndex]` on read eliminates the stale snapshot.',
    referenceSolution: `function createTabController(labels) {
  let activeIndex = 0;
  const handlers = [];

  for (let i = 0; i < labels.length; i++) {
    handlers.push(function () {
      activeIndex = i;
    });
  }

  return {
    handlers,
    getActiveIndex() {
      return activeIndex;
    },
    getActiveLabel() {
      return labels[activeIndex];
    },
  };
}`,
    solutionExplanation: [
      'Switching `var i` to `let i` allocates a fresh per-iteration binding so `handlers[k]()` always assigns `k`.',
      'Reading `labels[activeIndex]` inside `getActiveLabel()` reads the live binding instead of a stale initial copy.',
    ],
  },
  {
    id: 'ch-c-bank-closure',
    topicId: 'week-1/closures-lexical-env',
    title: 'Implement a Private Bank Account via Closures',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Encapsulating mutable balances and transaction logs inside lexical scope prevents external code from corrupting balances directly (`acc.balance = 999999`).',
    requiredConcepts: ['Closures & Lexical Environment', 'Input Validation', 'Defensive Shallow Array Copies'],
    prompt:
      'Implement `createBankAccount(initialBalance)` returning `{ deposit, withdraw, getBalance, getHistory }`. Keep `balance` and `history` completely private inside closure scope. `withdraw(amount)` must return `false` without changing balance if `amount > balance` or `amount <= 0` (or non-finite). Return `true` on valid deposit/withdraw and push `{ type, amount, balance }` entries to `history` (returning a fresh copy from `getHistory()`).',
    examples: [
      { input: 'const a = createBankAccount(500); a.deposit(250); a.withdraw(1000); a.withdraw(200); a.getBalance()', output: '550 (overdraft returned false!)' },
    ],
    constraints: [
      'Never expose mutable `balance` or raw internal `history` reference on the returned object.',
      'Reject `amount <= 0`, `NaN`, or `Infinity` returning `false` cleanly.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Declare `let balance = initialBalance;` and `const history = [];` inside `createBankAccount`, NOT on `return { ... }`.',
        'Return `history.map(entry => ({ ...entry }))` inside `getHistory()` so caller `.push()` mutates only the copy.',
      ],
      newSyntax: ['let balance = initialBalance;', 'return history.map(item => ({ ...item }));'],
      starterExplanation:
        'Keep `balance` and `history` hidden in closure bindings, validate finite positive amounts before mutating state, and clone history entries on read.',
      expectedTask: 'Return `{ deposit, withdraw, getBalance, getHistory }` protecting invariants cleanly.',
    },
    starterCode: `function createBankAccount(initialBalance = 0) {
  // TODO: keep balance & history private inside closure
  return {
    deposit(amount) {
      return false;
    },
    withdraw(amount) {
      return false;
    },
    getBalance() {
      return 0;
    },
    getHistory() {
      return [];
    },
  };
}`,
    hints: [
      'Declare `let balance = initialBalance;` and `const history = [];` inside `createBankAccount` rather than as properties on the returned object.',
      'Guard `amount <= 0 || !Number.isFinite(amount)` in both `deposit` and `withdraw`, and return `history.map(item => ({ ...item }))` from `getHistory()` so callers cannot mutate your internal array.',
    ],
    testCases: [
      {
        id: 'tc-bank-ops',
        description: 'Handles deposits, valid withdrawals, and overdraft protection',
        assertionCode: `
          const acc = createBankAccount(500);
          assert.equal(acc.getBalance(), 500);
          assert.equal(acc.deposit(250), true);
          assert.equal(acc.getBalance(), 750);
          assert.equal(acc.withdraw(1000), false);
          assert.equal(acc.getBalance(), 750);
          assert.equal(acc.withdraw(200), true);
          assert.equal(acc.getBalance(), 550);
        `,
      },
      {
        id: 'tc-bank-privacy',
        description: 'Keeps balance private and protects internal history from external push/mutation',
        assertionCode: `
          const acc = createBankAccount(100);
          acc.balance = 999999;
          assert.equal(acc.getBalance(), 100);
          acc.deposit(50);
          const hist = acc.getHistory();
          assert.equal(hist.length, 1);
          hist.push({ type: "hack", amount: 999 });
          assert.equal(acc.getHistory().length, 1);
        `,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-bank-invalid-amounts',
        description: 'Rejects negative, zero, and NaN amounts safely',
        assertionCode: `
          const acc = createBankAccount(100);
          assert.equal(acc.deposit(0), false);
          assert.equal(acc.deposit(-10), false);
          assert.equal(acc.withdraw(NaN), false);
          assert.equal(acc.getBalance(), 100);
        `,
      },
    ],
    referenceInsight:
      'Returning copies from `getHistory()` prevents callers from holding a shared reference to your private closure array.',
    referenceSolution: `function createBankAccount(initialBalance = 0) {
  let balance = initialBalance;
  const history = [];
  return {
    deposit(amount) {
      if (!Number.isFinite(amount) || amount <= 0) return false;
      balance += amount;
      history.push({ type: "deposit", amount, balance });
      return true;
    },
    withdraw(amount) {
      if (!Number.isFinite(amount) || amount <= 0 || amount > balance) return false;
      balance -= amount;
      history.push({ type: "withdraw", amount, balance });
      return true;
    },
    getBalance() {
      return balance;
    },
    getHistory() {
      return history.map((item) => ({ ...item }));
    },
  };
}`,
    solutionExplanation: [
      '`let balance` and `const history` live strictly inside `createBankAccount`’s retained lexical environment, unreachable from outside properties.',
      'Checking `!Number.isFinite(amount) || amount <= 0` blocks `0`, negatives, and `NaN` cleanly; `history.map(item => ({ ...item }))` prevents external array/entry mutation.',
    ],
  },
  {
    id: 'ch-closures-stretch',
    topicId: 'week-1/closures-lexical-env',
    title: 'Bounded Memoizer (Prevent Unbounded Closure Memory Growth)',
    difficulty: 'advanced',
    skillTier: 'engineering',
    ladderTier: 'stretch',
    kind: 'code',
    whyMatters:
      'Unbounded memoization caches are one of the most common production closure memory leaks. Bounding the cache with FIFO eviction keeps memory constant.',
    requiredConcepts: ['Closures', 'Map insertion order', 'Memory bounding'],
    prompt:
      'Implement `createBoundedMemo(fn, maxEntries)` returning a memoized function `(arg) => result` with a `.size()` method. Cache results keyed by `arg` inside a private `Map`. If `arg` is already cached, return the cached value without calling `fn`. When inserting a new key would exceed `maxEntries`, evict the oldest inserted key first.',
    examples: [
      {
        input: 'const m = createBoundedMemo(x => x * 2, 2); m(1); m(2); m(3); m.size()',
        output: '2 (key 1 was evicted when key 3 was added)',
      },
    ],
    constraints: [
      'Use a private `Map` inside closure scope.',
      'Handle falsy cached return values like `0`, `false`, `""`, and `undefined` using `cache.has(arg)`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Use `Map.prototype.has(key)` so falsy cached results (`0`, `undefined`) are recognized as cache hits.',
        'Use `cache.keys().next().value` to read the oldest inserted key in FIFO order.',
      ],
      newSyntax: ['cache.has(arg)', 'cache.keys().next().value'],
      starterExplanation:
        'Check the private `Map` before calling `fn(arg)`, and evict the oldest key when `cache.size >= maxEntries`.',
      expectedTask: 'Return a bounded memoized function with `.size()` that never exceeds `maxEntries`.',
    },
    starterCode: `function createBoundedMemo(fn, maxEntries = 2) {
  const cache = new Map();

  function memoized(arg) {
    // Return cached value if present; otherwise compute, evict oldest if full, and store
    return fn(arg);
  }

  memoized.size = () => cache.size;
  return memoized;
}`,
    hints: [
      'Always check `if (cache.has(arg)) return cache.get(arg);` so falsy return values like `0` or `undefined` are still cached.',
      'Before `cache.set(arg, value)`, if `cache.size >= maxEntries`, delete the oldest key via `cache.keys().next().value`.',
    ],
    testCases: [
      {
        id: 'tc-cs-1',
        description: 'Caches repeated calls and evicts the oldest key when exceeding maxEntries',
        assertionCode: `
          let calls = 0;
          const memo = createBoundedMemo((x) => { calls += 1; return x * 10; }, 2);
          assert.equal(memo(1), 10);
          assert.equal(memo(1), 10);
          assert.equal(calls, 1);
          assert.equal(memo(2), 20);
          assert.equal(memo.size(), 2);
          assert.equal(memo(3), 30);
          assert.equal(memo.size(), 2);
          assert.equal(calls, 3);
          // Key 1 was evicted, so calling memo(1) recomputes
          assert.equal(memo(1), 10);
          assert.equal(calls, 4);
        `,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-cs-h1',
        description: 'Caches falsy results (0, false, undefined) without recomputing',
        assertionCode: `
          let calls = 0;
          const memo = createBoundedMemo((x) => { calls += 1; return x === "zero" ? 0 : undefined; }, 3);
          assert.equal(memo("zero"), 0);
          assert.equal(memo("zero"), 0);
          assert.equal(memo("undef"), undefined);
          assert.equal(memo("undef"), undefined);
          assert.equal(calls, 2);
        `,
      },
    ],
    referenceInsight:
      'Using `Map.prototype.has` handles falsy results cleanly, and `cache.keys().next().value` gives O(1) access to the oldest key for FIFO eviction.',
    referenceSolution: `function createBoundedMemo(fn, maxEntries = 2) {
  const cache = new Map();

  function memoized(arg) {
    if (cache.has(arg)) return cache.get(arg);
    const value = fn(arg);
    if (maxEntries > 0) {
      if (cache.size >= maxEntries) {
        const oldestKey = cache.keys().next().value;
        cache.delete(oldestKey);
      }
      cache.set(arg, value);
    }
    return value;
  }

  memoized.size = () => cache.size;
  return memoized;
}`,
    solutionExplanation: [
      '`cache.has(arg)` distinguishes a missing key from a cached falsy result like `0` or `undefined`.',
      'Evicting `cache.keys().next().value` whenever `cache.size >= maxEntries` caps memory usage in O(1) time.',
    ],
  },
  {
    id: 'ch-c-custom-map-filter',
    topicId: 'week-1/callbacks-hof',
    title: 'Implement Custom myMap and myFilter',
    difficulty: 'intermediate',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Rebuilding `Array.prototype.map` and `.filter` shows first-hand how higher-order functions invoke your callback with `(element, index, array)` without mutating source arrays.',
    requiredConcepts: ['Higher-Order Functions', 'Callbacks', 'Array Immutability'],
    prompt:
      'Implement `myMap(arr, callback)` and `myFilter(arr, callback)` without calling `Array.prototype.map` or `Array.prototype.filter`. Both must pass `(item, index, arr)` to `callback` and never mutate `arr`.',
    examples: [
      { input: 'myMap([10, 20], (v, i) => v + i)', output: '[10, 21]' },
      { input: 'myFilter([3, 8, 12], v => v >= 8)', output: '[8, 12]' },
    ],
    constraints: [
      'Pass all 3 positional callback arguments: `callback(arr[i], i, arr)`.',
      'Return brand-new arrays without modifying `arr`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Allocate `const result = [];` at the start of both `myMap` and `myFilter`.',
        'Loop `0 .. arr.length - 1` and invoke `callback(arr[i], i, arr)`.',
      ],
      newSyntax: ['result.push(callback(arr[i], i, arr));'],
      starterExplanation:
        '`myMap` always pushes the transformed return value; `myFilter` checks truthiness and pushes original `arr[i]` unchanged.',
      expectedTask: 'Implement pure `myMap` and `myFilter` passing `(item, index, arr)`.',
    },
    starterCode: `function myMap(arr, callback) {
  // TODO
  return [];
}

function myFilter(arr, callback) {
  // TODO
  return [];
}`,
    hints: [
      'Create a fresh `const result = []` inside each function and iterate with `for (let i = 0; i < arr.length; i++)`.',
      'Pass all 3 arguments `callback(arr[i], i, arr)`. For `myFilter`, push `arr[i]` only when `Boolean(callback(arr[i], i, arr))` is true.',
    ],
    testCases: [
      {
        id: 'tc-mymap',
        description: 'myMap transforms elements with (item, index, arr) without mutating input',
        assertionCode: `
          const src = [10, 20, 30];
          const mapped = myMap(src, (val, idx, whole) => val + idx + whole.length);
          assert.deepEqual(mapped, [13, 24, 35]);
          assert.deepEqual(src, [10, 20, 30]);
        `,
      },
      {
        id: 'tc-myfilter',
        description: 'myFilter selects matching elements without mutating input',
        assertionCode: `
          const src = [3, 8, 12, 5, 20];
          const filtered = myFilter(src, (val, idx) => val >= 8 && idx > 1);
          assert.deepEqual(filtered, [12, 20]);
          assert.deepEqual(src, [3, 8, 12, 5, 20]);
        `,
      },
    ],
    referenceInsight:
      'Explicitly passing `(arr[i], i, arr)` mirrors the native ECMAScript callback contract while returning a brand-new Heap array.',
    referenceSolution: `function myMap(arr, callback) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    result.push(callback(arr[i], i, arr));
  }
  return result;
}

function myFilter(arr, callback) {
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    if (callback(arr[i], i, arr)) {
      result.push(arr[i]);
    }
  }
  return result;
}`,
    solutionExplanation: [
      'Pre-allocating fresh `result = []` arrays ensures source array `arr` stays 100% untouched.',
      '`myMap` captures every transformed result 1-to-1, while `myFilter` pushes raw elements whose callback result is truthy.',
    ],
  },

  // ADVANCED
  {
    id: 'ch-b-debug-shared-mutation',
    topicId: 'week-1/shallow-copy',
    title: 'Debug Unexpected Shared-Reference Mutation',
    difficulty: 'advanced',
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'Real frontend stores clone only the ancestors along a modified nested path (structural sharing) so updates stay bug-free without copying untouched branches.',
    requiredConcepts: ['Shallow vs Deep Copy', 'Nested Spread Updates', 'Structural Sharing (===)'],
    prompt:
      'This function is supposed to update a nested user city and append a tag immutably, but it corrupts the original state object. Fix `updateUserCity(state, nextCity, newTag)` so `state` and all its nested objects/arrays remain completely untouched while unchanged sibling branches (like `state.settings`) keep structural sharing.',
    examples: [
      { input: 'updateUserCity(state, "Mumbai", "ts")', output: 'Original state stays intact while result.settings === state.settings' },
    ],
    constraints: [
      'Never call `.push()` or mutate properties on `state.user`, `address`, or `tags`.',
      'Leave `updated.settings === state.settings` intact (`true`).',
    ],
    beforeYouCode: {
      prerequisites: [
        'Clone EVERY ancestor along `state -> user -> address` AND `[...state.user.tags, newTag]`.',
        'Leave `settings` referenced directly via top-level `...state`.',
      ],
      newSyntax: ['address: { ...state.user.address, city: nextCity }', 'tags: [...state.user.tags, newTag]'],
      starterExplanation:
        'Spread every modified level (`state`, `user`, `address`, `tags`) while leaving unmodified sibling `settings` shared by reference.',
      expectedTask: 'Return a new immutable state object preserving structural sharing on untouched branches.',
    },
    starterCode: `function updateUserCity(state, nextCity, newTag) {
  const next = { ...state };
  next.user.address.city = nextCity;
  next.user.tags.push(newTag);
  return next;
}`,
    hints: [
      'Look at `{ ...state }`: `next.user`, `next.user.address`, and `next.user.tags` still point to the original Heap objects.',
      'Clone every branch along the modified path (`user`, `address`, and `tags` array), while leaving `state.settings` untouched (`next.settings === state.settings`).',
    ],
    testCases: [
      {
        id: 'tc-immutable-path',
        description: 'Updates city & tag without mutating original state or nested objects',
        assertionCode: `
          const state = {
            user: { name: "Asha", address: { city: "Surat" }, tags: ["react"] },
            settings: { theme: "dark" },
          };
          const updated = updateUserCity(state, "Mumbai", "nextjs");
          assert.equal(state.user.address.city, "Surat");
          assert.deepEqual(state.user.tags, ["react"]);
          assert.equal(updated.user.address.city, "Mumbai");
          assert.deepEqual(updated.user.tags, ["react", "nextjs"]);
        `,
      },
      {
        id: 'tc-structural-sharing',
        description: 'Preserves reference identity on unmodified sibling branches (settings)',
        assertionCode: `
          const state = {
            user: { name: "Asha", address: { city: "Surat" }, tags: ["react"] },
            settings: { theme: "dark" },
          };
          const updated = updateUserCity(state, "Pune", "ts");
          assert.ok(updated !== state);
          assert.ok(updated.user !== state.user);
          assert.ok(updated.user.address !== state.user.address);
          assert.ok(updated.user.tags !== state.user.tags);
          assert.ok(updated.settings === state.settings);
        `,
      },
    ],
    referenceInsight:
      'Structural sharing copies only the ancestors of the changed node—the foundation behind clean immutable state management in JavaScript applications.',
    referenceSolution: `function updateUserCity(state, nextCity, newTag) {
  return {
    ...state,
    user: {
      ...state.user,
      address: { ...state.user.address, city: nextCity },
      tags: [...state.user.tags, newTag],
    },
  };
}`,
    solutionExplanation: [
      'Cloning `state`, `user`, `address`, and `[...state.user.tags, newTag]` guarantees zero mutation leaks on any changed path.',
      'Reusing `...state` leaves `state.settings` untouched cleanly so `updated.settings === state.settings`.',
    ],
  },
  {
    id: 'ch-c-state-store',
    topicId: 'week-1/pure-functions-side-effects',
    title: 'Build a Closure-Based State Store Utility',
    difficulty: 'advanced',
    skillTier: 'advanced',
    kind: 'code',
    whyMatters:
      'Lightweight closure state stores combine private state bindings, immutable updates, and subscriber cleanup cleanly without third-party boilerplate.',
    requiredConcepts: ['Closures', 'Set Listeners & Unsubscribe', 'Immutable State Updates', 'Functional Updaters'],
    prompt:
      'Implement `createStore(initialState)` using closures. Return `{ getState, setState, subscribe }`. `setState(updater)` must accept either a partial object OR an updater function `(prevState) => nextPartialOrFull`, merge immutably (never mutating `prevState`), and notify active subscribers. `subscribe(listener)` must return an `unsubscribe()` function.',
    examples: [
      { input: 'store.setState({ count: 1 }); store.setState(s => ({ count: s.count + 4 }));', output: 'store.getState().count === 5 cleanly' },
    ],
    constraints: [
      'Support BOTH plain object patches (`{ count: 1 }`) AND updater callbacks (`prev => ...`).',
      'Never mutate previous state references.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Store `let state = { ...initialState };` and `const listeners = new Set();` in closure scope.',
        'Compute `const prev = state; const patch = typeof updater === "function" ? updater(prev) : updater; state = { ...prev, ...patch };` then notify `[...listeners]`.',
      ],
      newSyntax: ['const patch = typeof updater === "function" ? updater(state) : updater;'],
      starterExplanation:
        'Unify partial object patches and updater functions into one immutable spread transition before notifying subscribers.',
      expectedTask: 'Return `{ getState, setState, subscribe }` with clean unsubscribe cleanup.',
    },
    starterCode: `function createStore(initialState) {
  // TODO: keep state & listeners private via closure
  return {
    getState() {},
    setState(updater) {},
    subscribe(listener) {
      return () => {};
    },
  };
}`,
    hints: [
      'Hold `let state = { ...initialState };` and `const listeners = new Set();` inside `createStore`.',
      'Inside `setState(updater)`, compute `const patch = typeof updater === "function" ? updater(state) : updater;`, set `state = { ...state, ...patch };`, then invoke every listener with `(state, prevState)`.',
    ],
    testCases: [
      {
        id: 'tc-store-updates',
        description: 'Supports partial object patches and functional updaters immutably',
        assertionCode: `
          const store = createStore({ count: 0, user: "Asha" });
          const firstRef = store.getState();
          store.setState({ count: 1 });
          assert.deepEqual(store.getState(), { count: 1, user: "Asha" });
          assert.equal(firstRef.count, 0);
          store.setState((prev) => ({ count: prev.count + 4 }));
          assert.deepEqual(store.getState(), { count: 5, user: "Asha" });
        `,
      },
      {
        id: 'tc-store-subscribe',
        description: 'Notifies subscribers and honors unsubscribe()',
        assertionCode: `
          const store = createStore({ count: 0 });
          const seen = [];
          const unsub = store.subscribe((next) => seen.push(next.count));
          store.setState({ count: 10 });
          unsub();
          store.setState({ count: 20 });
          assert.deepEqual(seen, [10]);
        `,
      },
    ],
    referenceInsight:
      'This closure-based store demonstrates minimalist observable state management: a private state binding, a `Set` of subscribers, and clean immutable updates.',
    referenceSolution: `function createStore(initialState) {
  let state = { ...initialState };
  const listeners = new Set();
  return {
    getState() {
      return state;
    },
    setState(updater) {
      const prev = state;
      const patch = typeof updater === "function" ? updater(state) : updater;
      state = { ...state, ...patch };
      for (const listener of [...listeners]) {
        listener(state, prev);
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}`,
    solutionExplanation: [
      'Normalizing functional updaters (`updater(state)`) and object patches (`updater`) keeps state updates consistent.',
      '`listeners.add(listener)` paired with `() => listeners.delete(listener)` provides clean O(1) teardown.',
    ],
  },
  {
    id: 'ch-c-composition-system',
    topicId: 'week-1/currying-partial-application',
    title: 'Implement Configurable pipe() & compose() System',
    difficulty: 'advanced',
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'Composable data-processing helpers let developers assemble small single-purpose functions cleanly into readable left-to-right (`pipe`) or mathematical right-to-left (`compose`) workflows.',
    requiredConcepts: ['Array.prototype.reduce / reduceRight', 'Rest Parameters (...fns)', 'Type Validation'],
    prompt:
      'Implement `pipe(...fns)` (left-to-right execution) and `compose(...fns)` (right-to-left execution). Both must handle 0 functions (returning an identity function `x => x`), 1 function, or N functions, and reject non-function arguments with a `TypeError`.',
    examples: [
      { input: 'pipe(x => x + 2, x => x * 3)(4)', output: '18' },
      { input: 'compose(x => x + 2, x => x * 3)(4)', output: '14' },
    ],
    constraints: [
      'Validate every element of `fns` immediately (`if (typeof fn !== "function") throw new TypeError(...)`) when creating the pipeline.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Loop `for (const fn of fns)` first and throw `TypeError` for non-functions.',
        'Return `(x) => fns.reduce((acc, fn) => fn(acc), x)` for `pipe` and `reduceRight` for `compose`.',
      ],
      newSyntax: ['fns.reduceRight((acc, fn) => fn(acc), x)'],
      starterExplanation:
        'Check argument types eagerly at creation time, then return a single unary runner chaining each stage via `reduce` / `reduceRight`.',
      expectedTask: 'Implement validating `pipe(...fns)` and `compose(...fns)`.',
    },
    starterCode: `function pipe(...fns) {
  // TODO
  return (x) => x;
}

function compose(...fns) {
  // TODO
  return (x) => x;
}`,
    hints: [
      'Validate every element of `fns` upfront (`if (typeof fn !== "function") throw new TypeError(...)`).',
      'Use `fns.reduce((acc, fn) => fn(acc), initial)` for `pipe`, and `fns.reduceRight((acc, fn) => fn(acc), initial)` for `compose`.',
    ],
    testCases: [
      {
        id: 'tc-pipe-compose-order',
        description: 'Executes pipe left-to-right and compose right-to-left',
        assertionCode: `
          const add2 = (x) => x + 2;
          const mul3 = (x) => x * 3;
          const sub1 = (x) => x - 1;
          assert.equal(pipe(add2, mul3, sub1)(4), 17);
          assert.equal(compose(add2, mul3, sub1)(4), 11);
        `,
      },
      {
        id: 'tc-identity-validation',
        description: 'Handles empty pipelines as identity and validates function arguments',
        assertionCode: `
          assert.equal(pipe()(42), 42);
          assert.equal(compose()("ok"), "ok");
          assert.throws(() => pipe(123));
          assert.throws(() => compose(null));
        `,
      },
    ],
    referenceInsight:
      'Eagerly validating function arguments at composition time surfaces configuration errors immediately rather than waiting until the pipeline runs.',
    referenceSolution: `function pipe(...fns) {
  for (const fn of fns) {
    if (typeof fn !== "function") throw new TypeError("Expected function");
  }
  return (x) => fns.reduce((acc, fn) => fn(acc), x);
}

function compose(...fns) {
  for (const fn of fns) {
    if (typeof fn !== "function") throw new TypeError("Expected function");
  }
  return (x) => fns.reduceRight((acc, fn) => fn(acc), x);
}`,
    solutionExplanation: [
      'Checking all functions upfront fails fast before returning the pipeline closure.',
      '`reduce` with initial value `x` handles 0, 1, or N functions seamlessly.',
    ],
  },
  {
    id: 'ch-c-user-pipeline',
    topicId: 'week-1/function-composition',
    title: 'Build a Reusable User Data Transformation Pipeline',
    difficulty: 'advanced',
    skillTier: 'advanced',
    kind: 'code',
    whyMatters:
      'Normalizing messy user signup payloads into verified, immutable domain objects cleanly prevents formatting and case mismatches from leaking across the app.',
    requiredConcepts: ['Pure Transformation Functions', 'String Trim / Split / Title Case', 'Deterministic Closure Configuration'],
    prompt:
      'Implement `createUserPipeline(currentYear)` returning a unary function `(rawUser) => finalUser` that trims and Title-Cases `rawName` into `fullName`, normalizes `email` to trimmed lowercase with `isEmailValid` boolean, computes `age: currentYear - birthYear` (clamped `>= 0`), and returns `{ fullName, email, isEmailValid, age }` without mutating `rawUser`.',
    examples: [
      { input: 'createUserPipeline(2026)({ rawName: "  asha PATEL ", email: " A@B.CO ", birthYear: 2000 })', output: '{ fullName: "Asha Patel", email: "a@b.co", isEmailValid: true, age: 26 }' },
    ],
    constraints: [
      'Collapse repeated spaces inside `rawName` cleanly (`"  asha   PATEL " -> "Asha Patel"`).',
      'Never mutate input object `rawUser`; clamp negative ages to `0`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Write tiny helper stages: `normalizeName` (`.trim().split(/\\s+/).filter(Boolean)` + capitalize), lowercase trimmed `email` + `/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`, and `Math.max(0, currentYear - rawUser.birthYear)`.',
      ],
      newSyntax: ['raw.trim().split(/\\s+/).filter(Boolean)'],
      starterExplanation:
        'Capture `currentYear` inside the returned transformer closure so tests stay deterministic with zero hidden `Date()` calls.',
      expectedTask: 'Return `(rawUser) => { fullName, email, isEmailValid, age }` cleanly.',
    },
    starterCode: `function createUserPipeline(currentYear = 2026) {
  // TODO: compose small single-purpose stages without mutating rawUser
  return (rawUser) => rawUser;
}`,
    hints: [
      'Compose pure steps: `normalizeName`, `normalizeAndValidateEmail`, `computeAge`, and `shapeOutput`.',
      'Remember `String.prototype.trim().split(/\\s+/)` handles multiple internal spaces cleanly; verify email with `/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`.',
    ],
    testCases: [
      {
        id: 'tc-user-pipeline-valid',
        description: 'Normalizes name, validates email, computes age, and avoids mutating input',
        assertionCode: `
          const run = createUserPipeline(2026);
          const raw = { rawName: "  asha   PATEL ", email: " ASHA@MAIL.COM ", birthYear: 2000 };
          const out = run(raw);
          assert.deepEqual(out, {
            fullName: "Asha Patel",
            email: "asha@mail.com",
            isEmailValid: true,
            age: 26,
          });
          assert.equal(raw.rawName, "  asha   PATEL ");
        `,
      },
      {
        id: 'tc-user-pipeline-invalid',
        description: 'Flags invalid email and clamps negative age to 0',
        assertionCode: `
          const run = createUserPipeline(2026);
          const out = run({ rawName: "dev", email: "not-an-email", birthYear: 2030 });
          assert.deepEqual(out, {
            fullName: "Dev",
            email: "not-an-email",
            isEmailValid: false,
            age: 0,
          });
        `,
      },
    ],
    referenceInsight:
      'Parameterizing `currentYear` via closure keeps the entire pipeline deterministic and pure—no hidden `new Date().getFullYear()` dependency.',
    referenceSolution: `function createUserPipeline(currentYear = 2026) {
  const normalizeName = (raw) =>
    raw
      .trim()
      .split(/\\s+/)
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  return (rawUser) => {
    const email = rawUser.email.trim().toLowerCase();
    const isEmailValid = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);
    const age = Math.max(0, currentYear - rawUser.birthYear);
    return {
      fullName: normalizeName(rawUser.rawName),
      email,
      isEmailValid,
      age,
    };
  };
}`,
    solutionExplanation: [
      'Capturing `currentYear` in closure scope keeps outputs reproducible across any calendar year.',
      'Chaining pure `.trim().split(/\\s+/).filter(Boolean).map(...)` normalizes irregular whitespace without mutating `rawUser`.',
    ],
  },
];

export function getChallengeById(id: string): ChallengeDefinition | undefined {
  return WEEK_1_CHALLENGES.find((c) => c.id === id);
}

export function getChallengesForTopic(topicId: string): ChallengeDefinition[] {
  return WEEK_1_CHALLENGES.filter((c) => c.topicId === topicId);
}
