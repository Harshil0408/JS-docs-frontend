import type { PracticeQuestion } from '@/content/types';

export const pureFunctionsSideEffectsQuestions: PracticeQuestion[] = [
  {
    id: 'pf-q1',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'purity-two-rules',
    learningObjective: 'State the two strict rules defining a pure function',
    prompt:
      'Which two conditions must ALWAYS hold for a function to qualify as strictly **pure**?',
    explanation:
      'A pure function is (1) deterministic—same inputs always return the exact same output, and (2) side-effect free—it produces zero observable changes outside its local scope (no global/arg mutation, no I/O).',
    hints: ['Check both determinism on inputs AND effect on external state/args.'],
    options: [
      'Same inputs always produce identical output, AND it causes zero observable side effects (no mutating inputs/globals or I/O)',
      'It runs faster than 1ms AND accepts at least two parameters',
      'It only returns primitive strings AND uses arrow syntax',
      'It mutates input objects only when `const` is used',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: determinism + zero observable external side effects define functional purity.',
      'Speed and parameter count do not define purity.',
      'Pure functions can return objects/arrays cleanly as long as they are freshly constructed and inputs aren’t mutated.',
      'Mutating passed-in object arguments is a side effect and makes the function impure.',
    ],
  },
  {
    id: 'pf-q2',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'hidden-non-determinism',
    learningObjective: 'Identify hidden sources of impurity like `Date.now()`, `Math.random()`, and external config reads',
    prompt:
      'Suppose `function buildBadge(name) { return name + "-" + Date.now(); }` mutates zero variables and touches zero globals. Is `buildBadge` pure?',
    explanation:
      'No! Reading `Date.now()` or `Math.random()` breaks determinism: calling `buildBadge("dev")` twice returns different outputs, making testing flaky unless time/randomness is passed in as a parameter.',
    hints: ['Ask: if I call `buildBadge("dev")` now and 5ms later, do I get the identical string?'],
    options: [
      'No — reading `Date.now()` is non-deterministic, so identical arguments produce different results over time',
      'Yes — because it never mutated `name` or global variables',
      'Yes — reading built-in JS APIs never counts as impurity',
      'Only if called inside `setTimeout`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: inject dependencies like `buildBadge(name, timestamp = Date.now())` so deterministic tests can pass a fixed timestamp cleanly!',
      'Determinism fails even without writes.',
      '`Date.now()`, `Math.random()`, DOM reads, and env vars are all external hidden inputs breaking determinism.',
      'Every call reads system clock state regardless of wrapper.',
    ],
  },
  {
    id: 'pf-q3',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'local-mutation-still-pure',
    learningObjective: 'Distinguish observable external mutation from harmless internal scratch mutation',
    prompt:
      'If `function sumEven(nums)` creates a local `let total = 0` or a brand-new local array `const temp = []` inside itself, mutates `temp.push(...)` during its loop, and returns the final result without touching `nums` or outer variables, is `sumEven` pure?',
    explanation:
      'Yes! Mutating freshly created *local* variables inside a function call is completely unobservable outside `sumEven`. Purity requires zero *observable* side effects outside the function.',
    hints: ['Can any caller outside `sumEven` tell whether a local `let total = 0` or `const temp = []` mutated before returning?'],
    options: [
      'Yes — local scratch mutations invisible outside the call still preserve full external purity',
      'No — declaring `let` inside a function automatically makes it impure',
      'No — `.push()` is disallowed even on newly created local arrays',
      'Only when `Object.freeze(temp)` runs first',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: idiomatic V8 JS functions use local `let` accumulators/arrays for speed while remaining 100% pure to every caller.',
      '`let` scoped locally inside the function pops with the frame cleanly.',
      '`.push()` on an internal local array created during that call touches zero external state.',
      'Freezing local scratch variables isn’t needed for external purity.',
    ],
  },
  {
    id: 'pf-q4',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'referential-transparency-memoization',
    learningObjective: 'Connect purity to safe caching (memoization), parallelization, and zero-mock testing',
    prompt:
      'Why is **memoization** (`cache[input] = result`) completely safe ONLY for pure functions?',
    explanation:
      'Because a pure function guarantees identical return values for identical inputs and zero side effects! Caching an impure function skips needed side effects (like logging/saving) or serves stale time-dependent values.',
    hints: ['Think: what happens if you cache `chargeCard(order)` or `getCurrentTime()`?'],
    options: [
      'Pure functions depend solely on inputs and produce no side effects, so skipping duplicate calls via cache preserves identical program behavior',
      'Pure functions execute inside Web Workers automatically',
      'Impure functions return Symbols that break `Map` keys',
      '`cache` arrays cannot store values returned by regular functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: referential transparency means any `fn(x)` call can safely be replaced by its cached result.',
      'Execution context location is independent of purity.',
      'Caching breaks impurity semantically (missing side effects / stale results), not via `Map` key errors.',
      '`cache` handles any return value type.',
    ],
  },
  {
    id: 'pf-q5',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'functional-core-imperative-shell',
    learningObjective: 'Apply the "Functional Core, Imperative Shell" architecture in production apps',
    prompt:
      'Since real software *must* perform side effects (DOM updates, API requests, DB saves), how does the "Functional Core, Imperative Shell" pattern apply purity cleanly?',
    explanation:
      'Keep business calculations, validation, and state transitions pure ("Functional Core" — trivial to unit test with 0 mocks), and isolate network/DOM/time/storage side effects at thin outer boundaries ("Imperative Shell").',
    hints: ['Do we try to abolish side effects altogether, or push them to the edges?'],
    options: [
      'Keep business logic & transforms pure in the core, and push I/O, timers, and DOM writes to a thin outer shell',
      'Never use `fetch` or `localStorage` inside JavaScript applications',
      'Wrap every DOM write inside `.reduce()`',
      'Store all business logic inside `console.log` statements',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: separating pure calculations from imperative I/O boundaries makes 80%+ of your codebase easy to test and refactor.',
      'Apps obviously need I/O—good architecture simply isolates where I/O happens.',
      'Putting side effects inside `.reduce()` mixes core logic with I/O.',
      '`console.log` itself is an external I/O side effect.',
    ],
  },
  {
    id: 'pf-q6',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'double-invoke-idempotency-check',
    learningObjective: 'Explain why double-invoking pure render/reducer functions catches hidden external mutations',
    prompt:
      'A test harness runs a UI template/reducer function `buildBreadcrumbs(page)` twice in strict dev verification and discovers it pushes `"Header"` twice onto an outer array `let breadcrumbs = [];`, returning `"Header -> Header"`. Why did calling the helper twice expose a real bug?',
    explanation:
      'Template formatters and reducers should be pure (running twice with identical inputs must produce identical outputs without pushing into external mutable arrays). Impure mutations corrupt repeated evaluations!',
    hints: ['What happens if a helper function mutates an outer shared array directly during evaluation?'],
    options: [
      'The function pushed onto an external shared array (a side effect), violating purity; calling pure transformers twice in dev verification exposes hidden shared mutations',
      'Strict verification automatically duplicates every string value inside arrays',
      '`let` arrays always duplicate items when returned twice',
      'Calling a function twice clears `const` declarations',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: compute `[...baseBreadcrumbs, "Header"]` purely as derived output instead of mutating outer `breadcrumbs.push()` inside a pure helper.',
      'Verification simply runs the pure function twice without changing string values.',
      '`let` arrays don’t self-duplicate; the function body ran `.push()` twice!',
      'Pure re-invocation runs normally without clearing outer constants.',
    ],
  },
  {
    id: 'pf-q7',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'testing-impure-tax-helper',
    learningObjective: 'Refactor an impure function reading system clock / global currency rate into a pure testable function',
    prompt:
      'QA reports `computeInvoice(items)` fails intermittently around midnight or when currency config mutates globally during parallel tests because it reads `new Date().getDay()` (for Sunday 10% promo) and global `EXCHANGE_RATE`. How should you refactor `computeInvoice`?',
    explanation:
      'Pass dependencies explicitly as arguments (`computeInvoice(items, { dayOfWeek, exchangeRate })`) with thin wrappers providing defaults at the boundary—turning `computeInvoice` into a 100% deterministic pure function!',
    hints: ['How can you turn implicit global/clock reads into explicit inputs?'],
    options: [
      'Accept `dayOfWeek` and `exchangeRate` as explicit input parameters (dependency injection) so tests run deterministically with zero globals or clock mocks',
      'Move `EXCHANGE_RATE` from `let` to `var`',
      'Wrap `new Date()` inside `setTimeout(..., 10)`',
      'Use `Object.freeze(Date)` globally',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: explicit input parameters turn hidden external state into clean deterministic test cases.',
      '`var` still shares global mutable state across parallel tests.',
      '`setTimeout` adds async timing flakiness without fixing determinism.',
      'Freezing `Date` doesn’t make `new Date()` deterministic.',
    ],
  },
  {
    id: 'pf-q8',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'impure-vs-pure-sort',
    learningObjective: 'Trace side effects on caller arrays from impure in-place helper vs pure helper',
    prompt: 'What is logged by comparing `firstImpure` vs `firstPure`?',
    codeSnippet: `function firstImpure(arr) {
  return arr.sort((a, b) => a - b)[0];
}
function firstPure(arr) {
  return [...arr].sort((a, b) => a - b)[0];
}
const nums = [30, 10, 20];
const a = firstPure(nums);
const beforeImpure = nums[0];
const b = firstImpure(nums);
console.log(beforeImpure, nums[0], a === b);`,
    explanation:
      '`firstPure(nums)` sorted a fresh spread copy `[...nums]`, keeping `nums[0]` at `30` (`beforeImpure === 30`). Then `firstImpure(nums)` mutated `nums` in place so `nums[0]` became `10`!',
    hints: ['Check `nums[0]` right after `firstPure` vs right after `firstImpure`.'],
    options: ['30 10 true', '10 10 true', '30 30 true', '30 10 false'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `firstPure` left `nums[0] = 30`, then `firstImpure` mutated `nums[0]` to `10`, while both returned `10` (`true`).',
      '`beforeImpure` ran BEFORE `firstImpure`, right after `firstPure` left `nums` untouched.',
      '`firstImpure` sorted `nums` directly in place, switching `nums[0]` to `10`.',
      'Both functions returned the identical minimum value `10`.',
    ],
    executionSequence: [
      '`nums = [30, 10, 20]`.',
      '`a = firstPure(nums)` copies and returns `10` cleanly; `nums` stays `[30, 10, 20]`.',
      '`beforeImpure` captures `30`.',
      '`b = firstImpure(nums)` sorts `nums` in place to `[10, 20, 30]`, returning `10`.',
      'Logs `30 10 true`.',
    ],
  },
  {
    id: 'pf-q9',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'impure-global-counter',
    learningObjective: 'Observe non-deterministic repeated call outputs caused by reading/writing outer state',
    prompt: 'What does calling `calc(5)` twice log when external `offset` changes?',
    codeSnippet: `let offset = 1;
function calc(x) {
  offset += 1;
  return x + offset;
}
console.log(calc(5), calc(5));`,
    explanation:
      'Same argument `5` returns DIFFERENT results (`7` then `8`) because `calc` reads AND mutates external `offset` on every invocation!',
    hints: ['Trace `offset` before each `return x + offset`.'],
    options: ['7 8', '7 7', '6 7', '6 6'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: call 1 sets `offset = 2` -> returns `5 + 2 = 7`; call 2 sets `offset = 3` -> returns `5 + 3 = 8`.',
      'Only a pure function returns `7 7` on identical inputs.',
      '`offset += 1` executes BEFORE `return x + offset`.',
      'Impure mutation increments `offset` across calls.',
    ],
    executionSequence: [
      'Initial `offset = 1`.',
      'First `calc(5)`: `offset` -> `2`, returns `5 + 2 = 7`.',
      'Second `calc(5)`: `offset` -> `3`, returns `5 + 3 = 8`.',
    ],
  },
  {
    id: 'pf-q10',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'local-array-mutation-pure',
    learningObjective: 'Verify local temporary arrays stay isolated while preserving caller input',
    prompt: 'What logs to the console?',
    codeSnippet: `function doubleEvens(list) {
  const out = [];
  for (const n of list) {
    if (n % 2 === 0) out.push(n * 2);
  }
  return out;
}
const src = [1, 2, 3, 4];
const r1 = doubleEvens(src);
const r2 = doubleEvens(src);
console.log(src.length, r1.join(","), r1.join(",") === r2.join(","));`,
    explanation:
      'Although `doubleEvens` uses `out.push(...)` internally on its own local array, `src` stays length `4`, `r1` is `4,8`, and repeated identical calls match (`true`) cleanly.',
    hints: ['Notice `out` is freshly created inside each call and `src` is only read.'],
    options: [
      '4 4,8 true',
      '2 4,8 true',
      '4 2,4 false',
      '4 4,8,4,8 false',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `src` stays length 4, `r1` is `[4, 8]`, and determinism gives `r1 === r2` content (`true`).',
      '`src` was never mutated.',
      'Even elements `2, 4` are doubled to `4, 8`.',
      'Local `out` resets freshly on each call.',
    ],
    executionSequence: [
      '`doubleEvens(src)` builds local `out = [4, 8]`, leaving `src` length `4`.',
      'Second call returns identical `[4, 8]`.',
      'Prints `4 4,8 true`.',
    ],
  },
  {
    id: 'pf-q11',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'pure-vs-param-mutation-leak',
    learningObjective: 'Trace subtle parameter object mutation ruining idempotency across two passes',
    prompt: 'Notice what happens when applying `applyTax` twice on the SAME object! What logs?',
    codeSnippet: `function addFeeImpure(order) {
  order.total += 10;
  return order;
}
const myOrder = { total: 100 };
const first = addFeeImpure(myOrder);
const second = addFeeImpure(myOrder);
console.log(myOrder.total, first === second);`,
    explanation:
      '`addFeeImpure` mutates `myOrder.total` directly and returns the exact same object reference (`first === second === myOrder`), inflating `total` to `120`!',
    hints: ['Did `addFeeImpure` create `{ ...order, total: order.total + 10 }` or mutate `order.total` directly?'],
    options: ['120 true', '110 false', '110 true', '120 false'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: calling an impure mutator twice accumulated `+10` twice (`120`) on the identical object reference (`true`).',
      'A pure `{ ...order, total: order.total + 10 }` leaves `myOrder.total === 100`, `first.total === 110`, `second.total === 110`, and `first !== second`.',
      '`addFeeImpure` ran twice on the identical `myOrder` reference.',
      'It returned the exact mutated `order` parameter.',
    ],
    executionSequence: [
      '`myOrder = { total: 100 }`.',
      'First call mutates `myOrder.total` -> `110`, returns `myOrder`.',
      'Second call mutates `myOrder.total` -> `120`, returns `myOrder`.',
      '`myOrder.total` is `120`, `first === second` is `true`.',
    ],
  },
  {
    id: 'pf-q12',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'splice-mutates-input-diag',
    learningObjective: 'Spot in-place `.splice()` causing input corruption and skipped elements',
    prompt: 'Why is `withoutItem(arr, index)` breaking callers that still hold `arr`?',
    codeSnippet: `function withoutItem(arr, index) {
  arr.splice(index, 1);
  return arr;
}`,
    explanation:
      '`.splice()` mutates the passed-in array `arr` in place instead of creating a new filtered/sliced copy.',
    hints: ['Check whether `.splice()` creates a copy or edits `arr` directly.'],
    options: [
      '`.splice()` mutates the caller’s `arr` array directly in place; use `arr.filter((_, i) => i !== index)` instead',
      '`.splice()` requires `const` arrays only',
      'Returning `arr` reverses element order automatically',
      '`index` must be negative in `.splice()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.filter((_, i) => i !== index)` or `[...arr.slice(0, index), ...arr.slice(index + 1)]` returns a new array without touching `arr`.',
      'Declaration keyword of `arr` never stops `.splice()` mutation.',
      '`.splice()` doesn’t reverse items.',
      'Positive indices work cleanly for `.splice()`—mutation itself is the bug.',
    ],
  },
  {
    id: 'pf-q13',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'purify-cart-total-helper',
    learningObjective: 'Refactor an impure function mutating global totals and cart items into a pure function',
    prompt:
      '`checkoutSummary(cart, taxRate)` mutates every item object inside `cart` (adding `item.taxedPrice`) AND mutates outer `lastTotal`, breaking purity and test isolation! Rewrite `checkoutSummary(cart, taxRate)` as a strictly pure function returning `{ subtotal, total }` without mutating `cart` or any item inside it.',
    codeSnippet: `let lastTotal = 0;
function checkoutSummary(cart, taxRate) {
  let sub = 0;
  for (const item of cart) {
    item.taxedPrice = item.price * (1 + taxRate);
    sub += item.price;
  }
  lastTotal = Math.round(sub * (1 + taxRate) * 100) / 100;
  return { subtotal: sub, total: lastTotal };
}`,
    starterCode: `let lastTotal = 0;
function checkoutSummary(cart, taxRate) {
  let sub = 0;
  for (const item of cart) {
    item.taxedPrice = item.price * (1 + taxRate);
    sub += item.price;
  }
  lastTotal = Math.round(sub * (1 + taxRate) * 100) / 100;
  return { subtotal: sub, total: lastTotal };
}`,
    explanation:
      'Removing outer `lastTotal` mutation and not writing `item.taxedPrice = ...` keeps `cart` and items untouched while returning identical `{ subtotal, total }` deterministically.',
    hints: [
      'Compute `subtotal` cleanly via `.reduce((sum, item) => sum + item.price, 0)` and return `{ subtotal, total }`.',
    ],
    testCases: [
      {
        id: 'pf-fix-1',
        description: 'computes deterministic subtotal and total cleanly',
        assertionCode:
          'assert.deepEqual(checkoutSummary([{ price: 50 }, { price: 50 }], 0.1), { subtotal: 100, total: 110 });',
      },
      {
        id: 'pf-fix-2',
        description: 'does not mutate input item objects or leave extra keys on items',
        assertionCode:
          'const item = { price: 40 }; const cart = [item]; checkoutSummary(cart, 0.25); assert.deepEqual(item, { price: 40 });',
      },
    ],
  },
  {
    id: 'pf-q14',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'fix-non-deterministic-id-gen',
    learningObjective: 'Make a record builder deterministic by injecting dependencies cleanly',
    prompt:
      '`createAuditEvent(action, nowMs)` ignores `nowMs` and calls `Date.now()` directly AND mutates `action` if it’s an object! Wait: `action` is `{ type: string }` and should stay unmutated, and calling `createAuditEvent(action, nowMs)` twice with the same arguments must ALWAYS return deeply equal `{ type: action.type, timestamp: nowMs }`. Fix it!',
    codeSnippet: `function createAuditEvent(action, nowMs) {
  action.timestamp = Date.now();
  return action;
}`,
    starterCode: `function createAuditEvent(action, nowMs) {
  action.timestamp = Date.now();
  return action;
}`,
    explanation:
      'Returning a fresh `{ type: action.type, timestamp: nowMs }` without mutating `action` or reading system clock `Date.now()` makes it 100% deterministic and side-effect-free.',
    hints: ['Return `{ type: action.type, timestamp: nowMs }` directly without writing to `action`.'],
    testCases: [
      {
        id: 'pf-fix2-1',
        description: 'returns deterministic event matching injected nowMs',
        assertionCode:
          'const a = createAuditEvent({ type: "LOGIN" }, 170000); const b = createAuditEvent({ type: "LOGIN" }, 170000); assert.deepEqual(a, { type: "LOGIN", timestamp: 170000 }); assert.deepEqual(a, b);',
      },
      {
        id: 'pf-fix2-2',
        description: 'leaves caller action object untouched without timestamp property',
        assertionCode:
          'const input = { type: "LOGOUT" }; createAuditEvent(input, 999); assert.deepEqual(input, { type: "LOGOUT" });',
      },
    ],
  },
  {
    id: 'pf-q15',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'pure-remove-at-index',
    learningObjective: 'Write a pure non-mutating replacement for `arr.splice(index, 1)`',
    prompt:
      'Implement a pure function `removeAt(items, index)` returning a NEW array with the element at `index` removed (if `index` is out of bounds `index < 0 || index >= items.length`, return a shallow copy `[...items]`), never mutating `items`.',
    requirements: [
      'Return a new array reference (`result !== items`).',
      'Remove element at `index` cleanly without mutating `items`.',
      'Return a copy of `items` unchanged when `index` is out of bounds.',
    ],
    examples: [
      { input: 'removeAt(["a", "b", "c"], 1)', output: '["a", "c"]' },
    ],
    starterCode: `function removeAt(items, index) {
  // Implement pure non-mutating removal at index
}`,
    explanation:
      'Pure list updates (`filter` / `slice` / spread) let callers preserve previous versions for Undo, diffs, and time-travel debugging.',
    hints: [
      'Handle out-of-bounds cleanly, or `items.filter((_, i) => i !== index)` handles valid and out-of-bounds indices in one line!',
    ],
    testCases: [
      {
        id: 'pf-code1-1',
        description: 'removes target index purely without mutating input array',
        assertionCode:
          'const src = ["a", "b", "c"]; const out = removeAt(src, 1); assert.deepEqual(out, ["a", "c"]); assert.deepEqual(src, ["a", "b", "c"]);',
      },
      {
        id: 'pf-code1-2',
        description: 'returns fresh shallow copy when index is out of bounds',
        assertionCode:
          'const src = [1, 2]; const out = removeAt(src, 5); assert.deepEqual(out, [1, 2]); assert.notEqual(out, src);',
      },
    ],
  },
  {
    id: 'pf-q16',
    topicId: 'week-1/pure-functions-side-effects',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'pure-state-reducer',
    learningObjective: 'Implement an immutable pure Redux-style state reducer handling actions without mutations',
    prompt:
      'Implement a pure `cartReducer(state, action)` where `state` is `{ items: Array<{ id: string, qty: number }> }`. Handle `{ type: "ADD", id }` (increments `qty` by 1 if item already exists, or appends `{ id, qty: 1 }`) and `{ type: "CLEAR" }` (returns `{ items: [] }`), leaving prior `state` and nested objects completely unmutated.',
    requirements: [
      'Never mutate `state`, `state.items`, or any existing item object.',
      'For `"ADD"`, if `id` exists, return `{ ...item, qty: item.qty + 1 }`; otherwise append `{ id, qty: 1 }`.',
      'For `"CLEAR"`, return `{ items: [] }`. For unknown actions, return `state`.',
    ],
    examples: [
      {
        input: 'cartReducer({ items: [{ id: "pen", qty: 1 }] }, { type: "ADD", id: "pen" })',
        output: '{ items: [{ id: "pen", qty: 2 }] }',
      },
    ],
    starterCode: `function cartReducer(state, action) {
  // Implement pure state transitions for ADD and CLEAR
}`,
    explanation:
      'Pure reducers make state predictable, replayable, and completely safe across repeated idempotent test invocations.',
    hints: [
      'Check `const exists = state.items.some((i) => i.id === action.id);` then `.map(...)` or `[...state.items, { id: action.id, qty: 1 }]`.',
    ],
    testCases: [
      {
        id: 'pf-code2-1',
        description: 'adds new item and increments existing item immutably',
        assertionCode:
          'const s0 = { items: [{ id: "pen", qty: 1 }] }; const s1 = cartReducer(s0, { type: "ADD", id: "pen" }); assert.deepEqual(s1, { items: [{ id: "pen", qty: 2 }] }); assert.deepEqual(s0, { items: [{ id: "pen", qty: 1 }] }); const s2 = cartReducer(s1, { type: "ADD", id: "book" }); assert.deepEqual(s2, { items: [{ id: "pen", qty: 2 }, { id: "book", qty: 1 }] });',
      },
      {
        id: 'pf-code2-2',
        description: 'handles CLEAR and unknown actions purely',
        assertionCode:
          'const s0 = { items: [{ id: "x", qty: 3 }] }; assert.deepEqual(cartReducer(s0, { type: "CLEAR" }), { items: [] }); assert.equal(cartReducer(s0, { type: "NOOP" }), s0);',
      },
    ],
  },
];
