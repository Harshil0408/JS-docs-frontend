import type { PracticeQuestion } from '@/content/types';

export const callbacksHofQuestions: PracticeQuestion[] = [
  {
    id: 'hof-q1',
    topicId: 'week-1/callbacks-hof',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'first-class-functions',
    learningObjective: 'Define why functions can act as callbacks and return values',
    prompt:
      'What makes Higher-Order Functions possible in JavaScript?',
    explanation:
      'JavaScript treats functions as first-class values: they are objects that can be stored in variables, passed as arguments (callbacks), and returned from other functions.',
    hints: ['Compare functions to numbers or objects regarding variables and parameters.'],
    options: [
      'Functions are first-class values that can be stored, passed as arguments, and returned like any data value',
      'Callbacks must be registered on `window` globally first',
      'Functions convert into JSON automatically before passing',
      'Only built-in Array methods are allowed to accept callbacks',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: passing behavior as a value lets a HOF separate traversal/control logic from per-item decisions.',
      'Anonymous/local functions pass directly without touching `window`.',
      'Functions remain live executable objects.',
      'Any custom function can accept callbacks or return functions.',
    ],
  },
  {
    id: 'hof-q2',
    topicId: 'week-1/callbacks-hof',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'callback-vs-invocation',
    learningObjective: 'Spot accidental immediate invocation `onClick={save()}` vs passing function reference `save`',
    prompt:
      'When writing `setTimeout(handleSave(), 500)` instead of `setTimeout(handleSave, 500)`, what mistake happens?',
    explanation:
      'Adding `()` invokes `handleSave()` immediately right when `setTimeout` is called, passing `handleSave`’s return value (often `undefined`) instead of the function itself!',
    hints: ['Notice the `()` parentheses inside the first argument of `setTimeout`.'],
    options: [
      '`handleSave()` executes immediately before 500ms elapses and passes its return value into `setTimeout` instead of the callback function',
      '`handleSave()` delays execution by 1000ms instead of 500ms',
      '`setTimeout` strips `()` automatically',
      'JavaScript throws `SyntaxError` on `handleSave()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: pass `handleSave` (function reference) or `() => handleSave(arg)`, unless `handleSave()` intentionally returns a callback function (factory pattern).',
      'It runs immediately at 0ms during argument evaluation.',
      'Argument expressions always evaluate before `setTimeout` starts.',
      'Syntactically valid, just logically broken unless `handleSave` returns a function.',
    ],
  },
  {
    id: 'hof-q3',
    topicId: 'week-1/callbacks-hof',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'map-vs-foreach',
    learningObjective: 'Choose `.map()`, `.filter()`, `.reduce()` vs `.forEach()` appropriately',
    prompt:
      'You want to build a new array containing discounted prices from `prices` without mutating `prices`. Why should you use `.map()` rather than `.forEach()`?',
    explanation:
      '`.map()` expresses a pure 1-to-1 value transformation and returns the new array directly; `.forEach()` always returns `undefined` and encourages imperative external pushing/side effects.',
    hints: ['What does `prices.forEach(...)` evaluate to?'],
    options: [
      '`.map()` returns the new transformed array directly; `.forEach()` always returns `undefined`',
      '`.forEach()` refuses to visit negative numbers',
      '`.map()` skips empty strings inside arrays',
      '`.forEach()` runs callbacks asynchronously in parallel threads',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: use `.map()` when returning a transformed array, `.filter()` when selecting elements, `.reduce()` when summarizing, and `.forEach()` only for explicit side effects (logging, DOM writes).',
      'Both visit every populated element synchronously.',
      '`.map()` transforms every element evenly.',
      'Both run synchronously on the main Call Stack.',
    ],
  },
  {
    id: 'hof-q4',
    topicId: 'week-1/callbacks-hof',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'reduce-initial-value-safety',
    learningObjective: 'Know why omitting `initialValue` in `arr.reduce(fn)` fails on empty arrays or objects',
    prompt:
      'What happens when calling `[].reduce((acc, n) => acc + n)` WITHOUT passing the second `initialValue` argument (`0`)?',
    explanation:
      'Without an `initialValue`, `.reduce()` uses element `[0]` as `acc`—so on an empty array it has no seed value and immediately throws `TypeError: Reduce of empty array with no initial value`!',
    hints: ['What does `.reduce()` try to grab for `acc` when you omit `initialValue`?'],
    options: [
      'It throws `TypeError: Reduce of empty array with no initial value`',
      'It safely returns `0` automatically',
      'It returns `undefined` without error',
      'It returns `[]`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: always provide `initialValue` (e.g., `, 0` or `, {}`) so empty lists and type conversions behave predictably.',
      '`.reduce` cannot know if you wanted `0`, `""`, `{}` or `1` without `initialValue`.',
      'It throws a fatal `TypeError`.',
      '`.reduce` throws on empty arrays without an initial seed.',
    ],
  },
  {
    id: 'hof-q5',
    topicId: 'week-1/callbacks-hof',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'parseInt-map-arity-trap',
    learningObjective: 'Diagnose why `["1", "2", "3"].map(parseInt)` produces `[1, NaN, NaN]`',
    prompt:
      'Why does `["1", "2", "3"].map(parseInt)` evaluate to `[1, NaN, NaN]` instead of `[1, 2, 3]`?',
    explanation:
      '`Array.prototype.map` invokes its callback with 3 arguments: `(element, index, array)`. `parseInt(string, radix)` reads that `index` (`0, 1, 2`) as the base/radix (`radix 1` is invalid -> `NaN`, `"3"` in base `2` binary is invalid -> `NaN`)!',
    hints: ['Check how many arguments `.map()` passes to `callback` vs how many parameters `parseInt` takes.'],
    options: [
      '`.map()` passes `(value, index, array)`, so `parseInt` receives the array index `1, 2` as its radix argument',
      '`parseInt` throws away strings shorter than 2 digits',
      '`.map()` only handles floats, not integer parsing',
      'Indices over 0 are converted to `NaN` by strict mode',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: wrap callbacks cleanly: `.map((s) => parseInt(s, 10))` or `.map(Number)` so stray `.map()` `(index, array)` args never collide.',
      '`parseInt("2", 10)` parses `"2"` effortlessly.',
      '`parseInt` works cleanly when wrapped properly.',
      'Index `1` and `2` became radix bases 1 and 2 (`parseInt("2", 1)` and `parseInt("3", 2)` -> `NaN`).',
    ],
  },
  {
    id: 'hof-q6',
    topicId: 'week-1/callbacks-hof',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'sync-vs-async-callback',
    learningObjective: 'Distinguish synchronous HOF callbacks (`.map`, custom `retrySync`) from deferred async callbacks',
    prompt:
      'A teammate says "all callbacks in JavaScript run asynchronously in the Event Loop." You point to `[1, 2, 3].forEach(cb)` vs `button.addEventListener("click", cb)`. What is accurate?',
    explanation:
      'Callbacks are just functions passed as arguments—whether they execute immediately synchronously (like `.map`, `.filter`, `.sort`) or later asynchronously (like `setTimeout`, DOM events, Promises) depends completely on the Higher-Order Function calling them.',
    hints: ['Does `.filter()` return after running all predicate calls, or later after top-level code ends?'],
    options: [
      'Sync vs async timing belongs to the HOF invoking the callback: `.map`/`.filter` run callbacks synchronously before returning, while `setTimeout` runs its callback later',
      'Every callback waits in the microtask queue first',
      'Arrow callbacks run synchronously while `function` callbacks run asynchronously',
      'Only network callbacks are Higher-Order Functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: "callback" is just the role of a passed function, not inherently asynchronous.',
      '`.map`, `.filter`, `.reduce`, and `.sort` invoke every callback synchronously during the loop.',
      'Function syntax never alters synchronous vs asynchronous scheduling.',
      'Any function taking or returning functions is a Higher-Order Function.',
    ],
  },
  {
    id: 'hof-q7',
    topicId: 'week-1/callbacks-hof',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'once-decorator-idempotency',
    learningObjective: 'Design a Higher-Order wrapper (`withRetry` / `once`) to add cross-cutting behavior cleanly',
    prompt:
      'Payment confirmation can be accidentally double-clicked before navigation finishes, calling `submitCharge(order)`. Rather than scattering global `let submitted = false` flags across modules, what HOF pattern solves this cleanly per action?',
    explanation:
      'A `once(fn)` Higher-Order decorator encloses a private `called` flag and cached result, returning a wrapped function that runs `fn` only on the first call and reuses the result afterward.',
    hints: ['Wrap the action inside a HOF returning a guarded function.'],
    options: [
      'Return a closure wrapper `once(fn)` that tracks `called = true` privately inside its HOF scope and returns the cached result on duplicate clicks',
      'Read `submitCharge.length` inside `reduce`',
      'Convert `submitCharge` into an IIFE that runs on page load',
      'Pass `submitCharge()` directly with `()` inside JSX `onClick`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: decorator HOFs (`once`, `debounce`, `memoize`) encapsulate timing/call policies cleanly outside business logic.',
      '`.length` only reports declared parameter count.',
      'An IIFE executes immediately on load instead of on user submit.',
      'Adding `()` invokes on render before any click happens.',
    ],
  },
  {
    id: 'hof-q8',
    topicId: 'week-1/callbacks-hof',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'filter-map-reduce-chain',
    learningObjective: 'Trace values passing through a `.filter().map().reduce()` chain',
    prompt: 'What does this pipeline log?',
    codeSnippet: `const result = [1, 2, 3, 4]
  .filter((n) => n % 2 === 0)
  .map((n) => n * 10)
  .reduce((sum, n) => sum + n, 0);
console.log(result);`,
    explanation:
      '`.filter` keeps even numbers `[2, 4]`; `.map` turns them into `[20, 40]`; `.reduce` sums `0 + 20 + 40 = 60`.',
    hints: ['Trace intermediate arrays after `.filter` and `.map`.'],
    options: ['60', '100', '30', '40'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: evens `[2, 4]` -> `[20, 40]` -> `60`.',
      '`100` would sum all 4 elements `[10, 20, 30, 40]`.',
      '`30` is `1 + 2 + 3 + 4` scaled wrongly.',
      '`40` forgets to add `20`.',
    ],
    executionSequence: [
      '`.filter` keeps `[2, 4]`.',
      '`.map` produces `[20, 40]`.',
      '`.reduce` starts at `0`, adds `20` then `40` -> returns `60`.',
    ],
  },
  {
    id: 'hof-q9',
    topicId: 'week-1/callbacks-hof',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'parseInt-map-output',
    learningObjective: 'Trace exact `[1, NaN, NaN]` result from `.map(parseInt)`',
    prompt: 'What logs to the console?',
    codeSnippet: `const parsed = ["10", "10", "10"].map(parseInt);
console.log(parsed.join(","));`,
    explanation:
      'Index 0 runs `parseInt("10", 0)` (radix `0` defaults to base `10` -> `10`), index 1 runs `parseInt("10", 1)` (invalid base `1` -> `NaN`), index 2 runs `parseInt("10", 2)` (binary `"10"` -> `2`)!',
    hints: ['Check radix `0` (auto base 10), `1` (invalid), and `2` (binary `"10"` = 2!).'],
    options: [
      '10,NaN,2',
      '10,10,10',
      '10,NaN,NaN',
      'NaN,NaN,NaN',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `parseInt("10", 0)` = `10`, `parseInt("10", 1)` = `NaN`, and binary `parseInt("10", 2)` = `2`!',
      'Only `.map((s) => parseInt(s, 10))` or `.map(Number)` produces `10,10,10`.',
      'In base 2, `"10"` IS valid binary (`1*2 + 0 = 2`)!',
      'Radix `0` defaults to decimal `10`.',
    ],
    executionSequence: [
      'Idx 0: `parseInt("10", 0)` -> `10`.',
      'Idx 1: `parseInt("10", 1)` -> `NaN` (radix 1 invalid).',
      'Idx 2: `parseInt("10", 2)` -> `2` (binary 10).',
      'Joined: `"10,NaN,2"`.',
    ],
  },
  {
    id: 'hof-q10',
    topicId: 'week-1/callbacks-hof',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'returning-function-factory',
    learningObjective: 'Trace a HOF returning customized predicate functions',
    prompt: 'What gets logged?',
    codeSnippet: `function minLength(min) {
  return (str) => str.length >= min;
}
const words = ["hi", "code", "a", "scale"];
console.log(words.filter(minLength(4)).join("-"));`,
    explanation:
      '`minLength(4)` executes once, returning a predicate `(str) => str.length >= 4`. `.filter()` runs that predicate over each word, keeping `"code"` and `"scale"`.',
    hints: ['Notice `minLength(4)` has `()`—because it IS a factory returning the predicate function `.filter()` needs!'],
    options: ['code-scale', 'hi-a', 'scale', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: words with length >= 4 are `"code"` (4) and `"scale"` (5).',
      'Those are the words with length < 4.',
      '`>= 4` includes `"code"` (length 4).',
      '`minLength(4)` returns a function, which `.filter` expects.',
    ],
    executionSequence: [
      '`minLength(4)` returns `(str) => str.length >= 4`.',
      '`.filter` checks `"hi"` (false), `"code"` (true), `"a"` (false), `"scale"` (true).',
      'Joins `["code", "scale"]` -> `"code-scale"`.',
    ],
  },
  {
    id: 'hof-q11',
    topicId: 'week-1/callbacks-hof',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'reduce-grouping-count',
    learningObjective: 'Trace frequency aggregation via `Array.prototype.reduce`',
    prompt: 'What is printed?',
    codeSnippet: `const tags = ["ui", "api", "ui", "db", "api", "ui"];
const counts = tags.reduce((acc, tag) => {
  acc[tag] = (acc[tag] ?? 0) + 1;
  return acc;
}, {});
console.log(counts.ui, counts.api, counts.db);`,
    explanation:
      '`reduce` seeds `acc` with `{}`, increments count per tag (`ui`: 3, `api`: 2, `db`: 1), and always returns `acc` for the next iteration.',
    hints: ['Remember `return acc;` inside `.reduce` passes the accumulator object to the next item.'],
    options: ['3 2 1', '1 1 1', '3 2 undefined', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `"ui"` appears 3 times, `"api"` twice, `"db"` once.',
      '`?? 0` increments previous counts rather than resetting to `1`.',
      '`"db"` executes `0 + 1 = 1`.',
      '`initialValue = {}` prevents empty/undefined accumulator errors.',
    ],
    executionSequence: [
      '`acc` starts `{}`.',
      'Each step sets `acc[tag] = (acc[tag] ?? 0) + 1` and returns `acc`.',
      'Final object `{ ui: 3, api: 2, db: 1 }` -> logs `3 2 1`.',
    ],
  },
  {
    id: 'hof-q12',
    topicId: 'week-1/callbacks-hof',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'missing-return-map-reduce',
    learningObjective: 'Spot forgetting `return acc;` inside a multi-line `.reduce()` callback',
    prompt: 'Why does this `.reduce()` throw `TypeError: Cannot read properties of undefined` on item #2?',
    codeSnippet: `const totals = [{ p: 10 }, { p: 20 }].reduce((acc, item) => {
  acc.sum += item.p;
}, { sum: 0 });`,
    explanation:
      'On iteration 1, omitting `return acc;` makes the callback return `undefined`, so on iteration 2 `acc` is `undefined`, throwing on `acc.sum`!',
    hints: ['What does iteration 1 pass as the new `acc` into iteration 2?'],
    options: [
      'Missing `return acc;` inside the block callback makes `acc` become `undefined` on the second iteration',
      '`{ sum: 0 }` initial value must go BEFORE the callback',
      'Objects inside arrays cannot be reduced',
      '`+=` does not work inside `.reduce()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: multi-line curly-brace `.reduce()` callbacks MUST end with `return acc;`!',
      '`initialValue` is always the second argument to `.reduce(fn, initialValue)`.',
      'Arrays of objects are `.reduce`’s most common real-world input.',
      '`acc.sum += item.p` works fine once `acc` is returned.',
    ],
  },
  {
    id: 'hof-q13',
    topicId: 'week-1/callbacks-hof',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-reduce-missing-seed-return',
    learningObjective: 'Fix a `.reduce()` pipeline missing both `initialValue` and accumulator `return`',
    prompt:
      '`totalCartCents(items)` crashes on empty carts AND returns `NaN` or throws on multi-item carts because `{ return acc; }` and initial `0` are missing! Fix `totalCartCents` cleanly.',
    codeSnippet: `function totalCartCents(items) {
  return items.reduce((sum, item) => {
    sum + item.cents * item.qty;
  });
}`,
    starterCode: `function totalCartCents(items) {
  return items.reduce((sum, item) => {
    sum + item.cents * item.qty;
  });
}`,
    explanation:
      'Adding `return` (or using concise arrow syntax) AND supplying initial value `, 0` handles both non-empty and empty arrays cleanly.',
    hints: [
      'Return `sum + item.cents * item.qty` and pass `, 0` as the initial accumulator.',
    ],
    testCases: [
      {
        id: 'hof-fix-1',
        description: 'sums item cents * qty accurately',
        assertionCode:
          'assert.equal(totalCartCents([{ cents: 500, qty: 2 }, { cents: 250, qty: 1 }]), 1250);',
      },
      {
        id: 'hof-fix-2',
        description: 'handles empty cart safely returning 0',
        assertionCode: 'assert.equal(totalCartCents([]), 0);',
      },
    ],
  },
  {
    id: 'hof-q14',
    topicId: 'week-1/callbacks-hof',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'fix-callback-invocation-factory',
    learningObjective: 'Fix an accidental immediate call instead of returning a deferred callback wrapper',
    prompt:
      '`scheduleDelayedCalls(tasks, runner)` calls `runner(runTask(task))`, executing `runTask` immediately before `runner` ever receives it! Fix it so `runner` receives deferred 0-arg thunks (`() => runTask(task)`), and returns the array of results produced when `runner` executes them later.',
    codeSnippet: `function scheduleDelayedCalls(tasks, runner) {
  const results = [];
  for (const task of tasks) {
    results.push(runner(console.log ? task.toUpperCase() : task));
  }
  return results;
}`,
    starterCode: `function scheduleDelayedCalls(tasks, runner) {
  // runner expects a function () => string and returns whatever callback returns
  const results = [];
  for (const task of tasks) {
    results.push(runner(task.toUpperCase()));
  }
  return results;
}`,
    explanation:
      'Passing `() => task.toUpperCase()` wraps the work in a deferred callback instead of eagerly calling `.toUpperCase()` before `runner` invokes it.',
    hints: ['Wrap each task action as `() => task.toUpperCase()` when calling `runner(...)`.'],
    testCases: [
      {
        id: 'hof-fix2-1',
        description: 'passes callable thunks (typeof === "function") into runner',
        assertionCode:
          'const seenTypes = []; const out = scheduleDelayedCalls(["a", "b"], (fn) => { seenTypes.push(typeof fn); return fn(); }); assert.deepEqual(seenTypes, ["function", "function"]); assert.deepEqual(out, ["A", "B"]);',
      },
      {
        id: 'hof-fix2-2',
        description: 'defers execution until runner decides to invoke callback',
        assertionCode:
          'const captured = scheduleDelayedCalls(["go"], (fn) => fn); assert.equal(typeof captured[0], "function"); assert.equal(captured[0](), "GO");',
      },
    ],
  },
  {
    id: 'hof-q15',
    topicId: 'week-1/callbacks-hof',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'custom-filter-impl',
    learningObjective: 'Implement `customFilter(arr, predicate)` from scratch with index arg support',
    prompt:
      'Implement `customFilter(arr, predicate)` without calling `Array.prototype.filter`. Invoke `predicate(arr[i], i, arr)` for each index `0..arr.length - 1` and push elements where `predicate` returns truthy into a new array.',
    requirements: [
      'Do NOT call `arr.filter`.',
      'Pass `(element, index, array)` to `predicate` matching native JS `Array.prototype.filter`.',
      'Return a new array leaving `arr` unmutated.',
    ],
    examples: [
      {
        input: 'customFilter([10, 25, 30], (val, idx) => val > 15 && idx > 0)',
        output: '[25, 30]',
      },
    ],
    starterCode: `function customFilter(arr, predicate) {
  // Implement filter from scratch passing (item, index, arr)
}`,
    explanation:
      'Writing `customFilter` demystifies Higher-Order Array methods completely: it’s simply a loop delegating the keep/drop decision to a callback function.',
    hints: [
      'Loop `for (let i = 0; i < arr.length; i += 1)` and check `if (predicate(arr[i], i, arr)) out.push(arr[i])`.',
    ],
    testCases: [
      {
        id: 'hof-code1-1',
        description: 'filters items using value and index predicates',
        assertionCode:
          'assert.deepEqual(customFilter([10, 25, 30], (v, i) => v > 15 && i >= 1), [25, 30]);',
      },
      {
        id: 'hof-code1-2',
        description: 'handles truthy coercion cleanly and does not mutate original array',
        assertionCode:
          'const src = [0, "", "ok", 5]; const res = customFilter(src, Boolean); assert.deepEqual(res, ["ok", 5]); assert.deepEqual(src, [0, "", "ok", 5]);',
      },
    ],
  },
  {
    id: 'hof-q16',
    topicId: 'week-1/callbacks-hof',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'group-by-hof',
    learningObjective: 'Build a reusable `groupBy(items, keySelector)` Higher-Order utility',
    prompt:
      'Implement `groupBy(items, keySelector)` taking an array `items` and a callback `keySelector(item, index)` returning a group key string, and returning `{ [key]: item[] }` without mutating `items`.',
    requirements: [
      'Invoke `keySelector(item, index)` per item to compute its bucket key.',
      'Initialize missing bucket arrays safely cleanly (`acc[key] ??= []`).',
      'Do not mutate `items` or individual item objects.',
    ],
    examples: [
      {
        input: 'groupBy(["ant", "ape", "bat"], (w) => w[0])',
        output: '{ a: ["ant", "ape"], b: ["bat"] }',
      },
    ],
    starterCode: `function groupBy(items, keySelector) {
  // Group items into an object keyed by keySelector(item, index)
}`,
    explanation:
      '`groupBy` shows why passing a key-selector callback makes one small utility work for grouping users by role, logs by date, or words by first letter.',
    hints: [
      'Watch out for prototype key collisions or initialize cleanly using `if (!Object.prototype.hasOwnProperty.call(groups, key)) groups[key] = []`.',
    ],
    testCases: [
      {
        id: 'hof-code2-1',
        description: 'groups strings by selector cleanly',
        assertionCode:
          'assert.deepEqual(groupBy(["ant", "ape", "bat"], (w) => w[0]), { a: ["ant", "ape"], b: ["bat"] });',
      },
      {
        id: 'hof-code2-2',
        description: 'groups objects by property and passes index',
        assertionCode:
          'assert.deepEqual(groupBy([{ r: "admin" }, { r: "user" }, { r: "admin" }], (u) => u.r), { admin: [{ r: "admin" }, { r: "admin" }], user: [{ r: "user" }] });',
      },
    ],
  },
];
