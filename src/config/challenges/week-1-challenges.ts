import type { ChallengeDefinition } from '@/types/curriculum';

export const WEEK_1_CHALLENGES: ChallengeDefinition[] = [
  // BEGINNER
  {
    id: 'ch-a-hoist-predict',
    topicId: 'week-1/hoisting-tdz',
    title: 'Predict Hoisting & Temporal Dead Zone Output',
    difficulty: 'beginner',
    kind: 'prediction',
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
    kind: 'prediction',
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
    kind: 'prediction',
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
    title: 'Fix Loop Closure & Scope Shadowing Bug',
    difficulty: 'intermediate',
    kind: 'code',
    prompt:
      'Fix `createTaskHandlers(count)` so each returned handler returns its own 0-based index (`0, 1, 2...`) instead of all returning `count`, and ensure `label` does not collide across inner calls.',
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
    referenceInsight:
      'Block-scoped `let` bindings inside `for` headers create a new lexical environment per iteration, fixing the classic shared-`var` closure bug.',
  },
  {
    id: 'ch-b-deep-clone',
    topicId: 'week-1/deep-copy-structured-clone',
    title: 'Implement a Deep-Clone Utility (with Cycle Guard)',
    difficulty: 'intermediate',
    kind: 'code',
    prompt:
      'Implement `deepClone(value)` supporting primitives, plain objects, arrays, and circular references (using a `WeakMap` or `Map` cache). Throw a `TypeError` if a function is passed inside the cloned graph, matching structuredClone boundaries.',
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
  },
  {
    id: 'ch-c-bank-closure',
    topicId: 'week-1/closures-lexical-env',
    title: 'Implement a Private Bank Account via Closures',
    difficulty: 'intermediate',
    kind: 'code',
    prompt:
      'Implement `createBankAccount(initialBalance)` returning `{ deposit, withdraw, getBalance, getHistory }`. Keep `balance` and `history` completely private inside closure scope. `withdraw(amount)` must throw or return `false` without changing balance if `amount > balance` or `amount <= 0`. Return `true` on valid deposit/withdraw and push `{ type, amount, balance }` entries to `history` (returning a shallow copy from `getHistory()`).',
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
    referenceInsight:
      'Returning copies from `getHistory()` prevents callers from holding a shared reference to your private closure array.',
  },
  {
    id: 'ch-c-custom-map-filter',
    topicId: 'week-1/callbacks-hof',
    title: 'Implement Custom myMap and myFilter',
    difficulty: 'intermediate',
    kind: 'code',
    prompt:
      'Implement `myMap(arr, callback)` and `myFilter(arr, callback)` without calling `Array.prototype.map` or `Array.prototype.filter`. Both must pass `(item, index, arr)` to `callback` and never mutate `arr`.',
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
  },

  // ADVANCED
  {
    id: 'ch-b-debug-shared-mutation',
    topicId: 'week-1/shallow-copy',
    title: 'Debug Unexpected Shared-Reference Mutation',
    difficulty: 'advanced',
    kind: 'code',
    prompt:
      'This function is supposed to update a nested user city and append a tag immutably, but it corrupts the original state object. Fix `updateUserCity(state, nextCity, newTag)` so `state` and all its nested objects/arrays remain completely untouched while unchanged sibling branches (like `state.settings`) keep structural sharing.',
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
      'Structural sharing copies only the ancestors of the changed node—the exact principle behind React, Redux, and Immer immutable updates.',
  },
  {
    id: 'ch-c-state-store',
    topicId: 'week-1/pure-functions-side-effects',
    title: 'Build a Closure-Based State Store Utility',
    difficulty: 'advanced',
    kind: 'code',
    prompt:
      'Implement `createStore(initialState)` using closures. Return `{ getState, setState, subscribe }`. `setState(updater)` must accept either a partial object OR an updater function `(prevState) => nextPartialOrFull`, merge immutably (never mutating `prevState`), and notify active subscribers. `subscribe(listener)` must return an `unsubscribe()` function.',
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
      'This closure-based store mirrors Zustand’s core architecture: private state binding + Set of listeners + immutable updates.',
  },
  {
    id: 'ch-c-composition-system',
    topicId: 'week-1/currying-partial-application',
    title: 'Implement Configurable pipe() & compose() System',
    difficulty: 'advanced',
    kind: 'code',
    prompt:
      'Implement `pipe(...fns)` (left-to-right execution) and `compose(...fns)` (right-to-left execution). Both must handle 0 functions (returning an identity function `x => x`), 1 function, or N functions, and reject non-function arguments with a `TypeError`.',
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
  },
  {
    id: 'ch-c-user-pipeline',
    topicId: 'week-1/function-composition',
    title: 'Build a Reusable User Data Transformation Pipeline',
    difficulty: 'advanced',
    kind: 'code',
    prompt:
      'Implement `createUserPipeline(currentYear)` returning a unary function `(rawUser) => finalUser` that trims and Title-Cases `rawName` into `fullName`, normalizes `email` to trimmed lowercase with `isEmailValid` boolean, computes `age: currentYear - birthYear` (clamped `>= 0`), and returns `{ fullName, email, isEmailValid, age }` without mutating `rawUser`.',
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
  },
];

export function getChallengeById(id: string): ChallengeDefinition | undefined {
  return WEEK_1_CHALLENGES.find((c) => c.id === id);
}

export function getChallengesForTopic(topicId: string): ChallengeDefinition[] {
  return WEEK_1_CHALLENGES.filter((c) => c.topicId === topicId);
}
