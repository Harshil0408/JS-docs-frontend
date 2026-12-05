import type { PracticeQuestion } from '@/content/types';

export const functionCompositionQuestions: PracticeQuestion[] = [
  {
    id: 'fc-q1',
    topicId: 'week-1/function-composition',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'pipe-vs-compose-direction',
    learningObjective: 'Distinguish data flow direction between `pipe` and `compose`',
    prompt:
      'Given two unary functions `add1` and `double`, how do `pipe(add1, double)(x)` and `compose(add1, double)(x)` execute?',
    explanation:
      '`pipe(f, g)(x)` flows left-to-right like reading shell pipes (`g(f(x))`: first `add1`, then `double`). Mathematical `compose(f, g)(x)` flows right-to-left (`f(g(x))`: first `double`, then `add1`).',
    hints: ['Match `compose(f, g)(x)` visually to nested parentheses `f(g(x))`.'],
    options: [
      '`pipe` runs `add1` then `double` (left-to-right); `compose` runs `double` then `add1` (right-to-left)',
      'Both run left-to-right unconditionally',
      '`pipe` mutates arrays while `compose` mutates objects',
      '`compose` runs functions simultaneously on different threads',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `pipe` uses `reduce`, while `compose` uses `reduceRight`.',
      '`compose` reverses order (`f(g(x))`) so the call matches mathematical notation.',
      'Both compose transformations cleanly without preferring arrays vs objects.',
      'Both run synchronously in sequence.',
    ],
  },
  {
    id: 'fc-q2',
    topicId: 'week-1/function-composition',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'interface-shape-contract',
    learningObjective: 'Recognize output-to-input compatibility across pipeline stages',
    prompt:
      'In `pipe(stepA, stepB, stepC)(input)`, what requirement must hold between consecutive stages?',
    explanation:
      'Every step in a synchronous single-value pipeline receives the exact single return value from its predecessor—so `stepA`’s output type must match what `stepB` expects as input!',
    hints: ['What happens if `stepA` returns a number while `stepB` calls `.trim()`?'],
    options: [
      'Each stage outputs a single value matching the input type expected by the next stage',
      'Every stage must mutate `input` globally instead of returning values',
      'Stages must all have identical function names',
      'Each stage must return an array of two functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: type compatibility (`Input -> A -> B -> Output`) is why combining currying + composition feels seamless.',
      'Composition works purely through passing return values forward (`acc = fn(acc)`).',
      'Function names can be anything.',
      'Unary single-value return matches pipeline chaining.',
    ],
  },
  {
    id: 'fc-q3',
    topicId: 'week-1/function-composition',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'zero-arg-pipeline-identity',
    learningObjective: 'Understand what `pipe()(value)` or `compose()(value)` should return',
    prompt:
      'When `pipe(...fns)` runs with zero functions (`pipe()`), what should `pipe()(42)` return for mathematical identity consistency?',
    explanation:
      'With `fns.reduce((val, fn) => fn(val), initialValue)`, an empty `fns` array naturally returns `initialValue` (`42`)—acting as the clean identity function!',
    hints: ['Trace `[].reduce((acc, fn) => fn(acc), 42)`.'],
    options: [
      '`42` (returns input unchanged via `.reduce` identity)',
      '`undefined` always',
      '`SyntaxError` because `.reduce` has no functions',
      '`null`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: seeding `.reduce(..., initialValue)` handles zero stages gracefully as identity `x => x`.',
      '`reduce` with seed `initialValue` avoids returning `undefined` on empty function arrays.',
      '`[].reduce(fn, initialValue)` succeeds cleanly whenever `initialValue` is provided.',
      'Returns exact `initialValue` (`42`).',
    ],
  },
  {
    id: 'fc-q4',
    topicId: 'week-1/function-composition',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'debugging-pipe-with-tap',
    learningObjective: 'Inspect intermediate data flowing through a pipeline without breaking composition',
    prompt:
      'How do functional programmers inspect an intermediate value inside `pipe(parse, normalize, filterValid, summarize)` without breaking the chain?',
    explanation:
      'Drop in a tiny `tap(label)` helper: `const tap = (label) => (val) => { console.log(label, val); return val; };`—it logs cleanly and forwards `val` unchanged!',
    hints: ['Write a pass-through stage that inspects `val` then returns `val`.'],
    options: [
      'Insert a pass-through helper `tap(label)` that logs the intermediate value and returns `val` unchanged',
      'Use `.forEach` in the middle of `pipe(...)` returning `undefined`',
      'Convert every stage into `var` globals',
      'Replace `pipe` with `JSON.stringify`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `tap` keeps the pipeline’s data flow intact (`val -> val`) while logging/debugging anywhere.',
      '`.forEach` returns `undefined`, crashing the next stage.',
      'Globals pollute code and lose pipeline clarity.',
      '`JSON.stringify` alters types (`string` instead of object/array).',
    ],
  },
  {
    id: 'fc-q5',
    topicId: 'week-1/function-composition',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'point-free-tradeoffs',
    learningObjective: 'Evaluate point-free style (`pipe(trim, toLower)`) readability vs pitfalls (`parseInt`)',
    prompt:
      'When does passing a built-in method directly inside point-free composition/callbacks (e.g. `parseInt`) become dangerous compared to wrapping `(s) => parseInt(s, 10)`?',
    explanation:
      'Multi-parameter functions (especially optional defaults like `parseInt(str, radix)` or `Object.assign`) can interpret extra arguments if the first stage or caller supplies multiple args; explicit unary wrappers prevent subtle arity bugs.',
    hints: ['Check what happens if the initial stage in `pipe` supports `(a, b)` or `.map()` passes `(val, idx)`.'],
    options: [
      'When a multi-argument function receives unexpected extra positional arguments (like radix/index), breaking defaults silently',
      'Point-free style always prevents closures from working',
      'Arrows cannot appear inside `pipe()` arguments',
      'Built-in JS functions cannot be passed as references',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: keep composed stages strictly unary (or guard stage 0 explicitly) to avoid hidden extra-argument bugs.',
      'Point-free composes curried closures directly.',
      'Arrow functions work great inside `pipe(...)`.',
      'Built-ins pass by reference cleanly when arity matches.',
    ],
  },
  {
    id: 'fc-q6',
    topicId: 'week-1/function-composition',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'search-query-normalization-pipeline',
    learningObjective: 'Structure a readable multi-step validation/normalization flow with `pipe`',
    prompt:
      'A search bar currently does: `const q = collapseSpaces(stripPunctuation(toLower(trim(rawInput))));`. A teammate must insert `limitLength(80)` cleanly between `toLower` and `stripPunctuation` and remove `collapseSpaces` in tests. Why does `pipe(...)` improve maintainability here?',
    explanation:
      'Nested parentheses read inside-out (`d(c(b(a(x))))`) and obscure execution order; `pipe(trim, toLower, limitLength(80), stripPunctuation)` reads linearly top-to-bottom in exact execution order and makes reordering/inserting stages trivial.',
    hints: ['Compare editing deeply nested function calls vs editing an array/list of `pipe` stages.'],
    options: [
      '`pipe` expresses steps in exact top-to-bottom execution order so adding, reordering, or testing single stages is straightforward',
      '`pipe` automatically validates SQL injection',
      'Nested parentheses crash V8 beyond 3 function levels',
      '`pipe` runs each string transform asynchronously in background Workers',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: linear data-flow pipelines dramatically improve readability and safe stage reordering.',
      'Validation/sanitization still comes from your composed helper functions.',
      'Nesting 4 calls works fine synchronously, just reads poorly compared to `pipe`.',
      '`pipe` runs synchronously unless explicitly using `pipeAsync`.',
    ],
  },
  {
    id: 'fc-q7',
    topicId: 'week-1/function-composition',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'async-pipe-promises',
    learningObjective: 'Adapt composition for asynchronous Promise-returning pipeline steps',
    prompt:
      'Half of your workflow steps are synchronous (`normalizeOrder`), and half return Promises (`fetchTaxRate`, `saveReceipt`). Why does synchronous `fns.reduce((acc, fn) => fn(acc), val)` fail once async functions enter the pipeline?',
    explanation:
      'Synchronous `pipe` passes the raw unresolved `Promise` directly into the next synchronous function (`acc` is `[object Promise]`), instead of awaiting each stage (`fns.reduce((p, fn) => p.then(fn), Promise.resolve(val))`)!',
    hints: ['What does `fetchTaxRate(order)` immediately return before awaiting?'],
    options: [
      'A non-async `pipe` feeds an unresolved `Promise` directly into the next function instead of chaining `.then(fn)` per step',
      'JavaScript bans putting `async` functions inside arrays',
      '`Promise` objects cannot cross Lexical Environments',
      '`.reduce` converts Promises into `undefined`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `pipeAsync(...fns) = (val) => fns.reduce((p, fn) => p.then(fn), Promise.resolve(val))` seamlessly composes both sync and async stages!',
      'Async functions sit cleanly inside arrays like any function.',
      'Promises pass through scopes cleanly.',
      '`.reduce` simply hands the un-awaited Promise directly to the next `fn` unless chained with `.then`.',
    ],
  },
  {
    id: 'fc-q8',
    topicId: 'week-1/function-composition',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'pipe-math-order',
    learningObjective: 'Trace left-to-right arithmetic transformations through `pipe`',
    prompt: 'What is logged?',
    codeSnippet: `const pipe = (...fns) => (x) => fns.reduce((v, fn) => fn(v), x);
const add2 = (n) => n + 2;
const times3 = (n) => n * 3;
const square = (n) => n * n;
console.log(pipe(add2, times3, square)(1));`,
    explanation:
      'Left-to-right: `1 -> add2 -> 3 -> times3 -> 9 -> square -> 81`.',
    hints: ['Follow `1` sequentially through `add2`, then `times3`, then `square`.'],
    options: ['81', '9', '11', '5'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `((1 + 2) * 3)^2 = 9^2 = 81`.',
      '`9` stopped before `square`.',
      '`compose` (right-to-left) would yield `(1^2 * 3) + 2 = 5`, not `11` (`1 * 3 + 2` skips square).',
      'Wait: right-to-left `compose` yields `((1^2) * 3) + 2 = 5`, whereas `pipe` flows left-to-right -> `81`!',
    ],
    executionSequence: [
      'Seed `v = 1`.',
      '`add2(1)` -> `3`.',
      '`times3(3)` -> `9`.',
      '`square(9)` -> `81`.',
    ],
  },
  {
    id: 'fc-q9',
    topicId: 'week-1/function-composition',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'compose-vs-pipe-diff',
    learningObjective: 'Contrast `compose` (right-to-left) against `pipe` (left-to-right) on identical functions',
    prompt: 'What gets logged by comparing `pipe` and `compose` on the exact same string transforms?',
    codeSnippet: `const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);
const compose = (...fns) => (x) => fns.reduceRight((v, f) => f(v), x);
const addA = (s) => s + "A";
const wrap = (s) => "[" + s + "]";
console.log(pipe(addA, wrap)("x"), compose(addA, wrap)("x"));`,
    explanation:
      '`pipe(addA, wrap)("x")`: `"x" -> "xA" -> "[xA]"`. `compose(addA, wrap)("x")`: right-to-left runs `wrap("x")` -> `"[x]"` -> `addA("[x]")` -> `"[x]A"`.',
    hints: ['Remember `pipe` uses `.reduce` and `compose` uses `.reduceRight`.'],
    options: [
      '[xA] [x]A',
      '[x]A [xA]',
      '[xA] [xA]',
      '[x]A [x]A',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: order sensitivity! Non-commutative transforms give `[xA]` in `pipe` and `[x]A` in `compose`.',
      'Swapped `pipe` and `compose` directions.',
      'Wrapping then appending differs from appending then wrapping.',
      'Same mistake in reverse.',
    ],
    executionSequence: [
      '`pipe(addA, wrap)("x")`: `addA("x") = "xA"`, then `wrap("xA") = "[xA]"`.',
      '`compose(addA, wrap)("x")`: `wrap("x") = "[x]"`, then `addA("[x]") = "[x]A"`.',
      'Logs `[xA] [x]A`.',
    ],
  },
  {
    id: 'fc-q10',
    topicId: 'week-1/function-composition',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'slug-builder-pipeline',
    learningObjective: 'Trace string transformation stages cleanly through a URL slug pipeline',
    prompt: 'What slug prints?',
    codeSnippet: `const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);
const trim = (s) => s.trim();
const lower = (s) => s.toLowerCase();
const dash = (s) => s.replaceAll(" ", "-");
const slugify = pipe(trim, lower, dash);
console.log(slugify("  JS Scope  "));`,
    explanation:
      '`"  JS Scope  "` -> `trim` (`"JS Scope"`) -> `lower` (`"js scope"`) -> `dash` (`"js-scope"`).',
    hints: ['Check trimming BEFORE replacing spaces with dashes!'],
    options: ['js-scope', '--js-scope--', 'JS-Scope', 'js scope'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: trimming first removed leading/trailing spaces cleanly before turning internal space into `"-"`.',
      '`--js-scope--` would happen only if `dash` ran BEFORE `trim`!',
      '`lower` lowercases characters before `dash`.',
      '`dash` replaces `" "` with `"-"`.',
    ],
    executionSequence: [
      '`trim("  JS Scope  ")` -> `"JS Scope"`.',
      '`lower("JS Scope")` -> `"js scope"`.',
      '`dash("js scope")` -> `"js-scope"`.',
    ],
  },
  {
    id: 'fc-q11',
    topicId: 'week-1/function-composition',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'curried-pipe-combined',
    learningObjective: 'Combine curried helpers seamlessly inside a multi-stage array `pipe`',
    prompt: 'What is printed when curried stages compose cleanly?',
    codeSnippet: `const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);
const map = (fn) => (arr) => arr.map(fn);
const filter = (pred) => (arr) => arr.filter(pred);
const join = (sep) => (arr) => arr.join(sep);

const run = pipe(
  filter((n) => n > 2),
  map((n) => n * 2),
  join(":")
);
console.log(run([1, 2, 3, 4]));`,
    explanation:
      '`[1, 2, 3, 4]` filters to `[3, 4]`, maps to `[6, 8]`, and joins to `"6:8"`.',
    hints: ['Track `[1, 2, 3, 4]` through `n > 2`, then `* 2`, then `join(":")`.'],
    options: ['6:8', '4:6:8', '3:4', '2:4:6:8'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: strict `n > 2` yields `[3, 4]`, doubled to `[6, 8]`, joined as `"6:8"`.',
      '`2 > 2` is false, so `2` was excluded cleanly.',
      '`map(n * 2)` runs after `filter`.',
      'Numbers 1 and 2 were filtered out first.',
    ],
    executionSequence: [
      '`filter(n > 2)([1, 2, 3, 4])` -> `[3, 4]`.',
      '`map(n * 2)([3, 4])` -> `[6, 8]`.',
      '`join(":")([6, 8])` -> `"6:8"`.',
    ],
  },
  {
    id: 'fc-q12',
    topicId: 'week-1/function-composition',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'wrong-stage-order-bug',
    learningObjective: 'Spot pipeline stage-ordering bug (`replace` before `trim` or `map` breaking types)',
    prompt:
      'Why does `makeTitleCase` fail with `TypeError: x.split is not a function` at stage 2?',
    codeSnippet: `const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);
const countWords = (s) => s.trim().split(" ").length;
const upper = (s) => s.toUpperCase();
const run = pipe(countWords, (words) => words.split("-"));`,
    explanation:
      '`countWords` returned a **number** (the word count), and the very next stage tried calling `.split("-")` expecting a **string**!',
    hints: ['Check the return type of stage 1 (`countWords`) vs the expected input of stage 2.'],
    options: [
      'Stage 1 (`countWords`) outputs a `number`, breaking Stage 2 which calls `.split()` expecting a `string`',
      '`pipe` cannot take anonymous arrow functions',
      '`.split("-")` throws on empty strings',
      '`reduce` requires `compose` instead of `pipe`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: composition requires output-to-input type agreement between adjacent steps.',
      'Anonymous arrows work cleanly inside `pipe`.',
      '`.split("-")` works on strings; it threw because `words` was a `number`.',
      'Stage 1 output type broke Stage 2 regardless of `pipe` vs `compose`.',
    ],
  },
  {
    id: 'fc-q13',
    topicId: 'week-1/function-composition',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-compose-wrong-reduce-dir',
    learningObjective: 'Fix a broken `compose` function that iterated left-to-right instead of right-to-left',
    prompt:
      '`compose(...fns)` uses `.reduce(...)` instead of `.reduceRight(...)`, making `compose(addBang, toUpper)("hi")` act like `pipe` instead of mathematical right-to-left `addBang(toUpper("hi"))`! Fix `compose` so it executes right-to-left cleanly (and returns `x` untouched when given 0 functions).',
    codeSnippet: `function compose(...fns) {
  return function (initialValue) {
    return fns.reduce((acc, fn) => fn(acc), initialValue);
  };
}`,
    starterCode: `function compose(...fns) {
  return function (initialValue) {
    return fns.reduce((acc, fn) => fn(acc), initialValue);
  };
}`,
    explanation:
      'Replacing `.reduce` with `.reduceRight` executes the rightmost function first and threads results leftward (`f(g(x))`).',
    hints: ['Use `fns.reduceRight((acc, fn) => fn(acc), initialValue)`.'],
    testCases: [
      {
        id: 'fc-fix-1',
        description: 'runs functions right-to-left (compose(f, g)(x) === f(g(x)))',
        assertionCode:
          'const add1 = (n) => n + 1; const dbl = (n) => n * 2; assert.equal(compose(dbl, add1)(5), 12); assert.equal(compose(add1, dbl)(5), 11);',
      },
      {
        id: 'fc-fix-2',
        description: 'returns input unchanged for empty compose()',
        assertionCode: 'assert.equal(compose()(99), 99);',
      },
    ],
  },
  {
    id: 'fc-q14',
    topicId: 'week-1/function-composition',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'fix-missing-return-tap',
    learningObjective: 'Fix a broken `tap` middleware helper whose missing return value broke downstream `pipe` stages',
    prompt:
      '`withLogger(logArr)` creates a `tap` stage that logs to `logArr`, but forgets to return `value`, crashing downstream stages with `undefined`! Also fix `pipe(...fns)` if empty. Fix both `withLogger` and `pipe` cleanly.',
    codeSnippet: `function pipe(...fns) {
  return (x) => fns.reduce((v, fn) => fn(v), x);
}
function withLogger(logArr) {
  return (value) => {
    logArr.push(value);
  };
}`,
    starterCode: `function pipe(...fns) {
  return (x) => fns.reduce((v, fn) => fn(v), x);
}
function withLogger(logArr) {
  return (value) => {
    logArr.push(value);
  };
}`,
    explanation:
      'A `tap` stage MUST end with `return value;` so it observes the pipeline transparently without breaking the output -> input chain.',
    hints: ['Return `value` right after `logArr.push(value);`.'],
    testCases: [
      {
        id: 'fc-fix2-1',
        description: 'logs intermediate value while forwarding it untouched',
        assertionCode:
          'const logs = []; const fn = pipe((n) => n + 2, withLogger(logs), (n) => n * 10); assert.equal(fn(3), 50); assert.deepEqual(logs, [5]);',
      },
      {
        id: 'fc-fix2-2',
        description: 'handles multiple logger taps smoothly',
        assertionCode:
          'const logs = []; const fn = pipe(withLogger(logs), (s) => s.toUpperCase(), withLogger(logs)); assert.equal(fn("ok"), "OK"); assert.deepEqual(logs, ["ok", "OK"]);',
      },
    ],
  },
  {
    id: 'fc-q15',
    topicId: 'week-1/function-composition',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'implement-pipe',
    learningObjective: 'Implement reusable left-to-right `pipe` supporting multi-arg first function cleanly',
    prompt:
      'Implement `pipe(...fns)` returning a function `(...initialArgs)` that invokes `fns[0](...initialArgs)` (if `fns` is non-empty) and threads the result left-to-right through all remaining unary functions `fns[1..]`. If `fns.length === 0`, return `initialArgs[0]`.',
    requirements: [
      'Return `(...args) => ...`.',
      'Pass multi-argument `...args` into `fns[0]`, then thread single return values through subsequent stages.',
      'Return `args[0]` when `fns.length === 0`.',
    ],
    examples: [
      {
        input: 'pipe((a, b) => a + b, (sum) => sum * 2)(3, 4)',
        output: '14',
      },
    ],
    starterCode: `function pipe(...fns) {
  // Implement multi-arg-first left-to-right composition
}`,
    explanation:
      'Allowing `fns[0]` to receive `(...args)` lets `pipe` start directly from 2-arg functions like `add(a, b)` cleanly while keeping remaining stages unary!',
    hints: [
      'Handle `if (fns.length === 0) return (x) => x;`, then `const [first, ...rest] = fns; return (...args) => rest.reduce((v, fn) => fn(v), first(...args));`.',
    ],
    testCases: [
      {
        id: 'fc-code1-1',
        description: 'forwards multiple args to first stage and pipes remaining stages',
        assertionCode:
          'const calc = pipe((a, b) => a + b, (n) => n * 2, (n) => "val:" + n); assert.equal(calc(3, 4), "val:14");',
      },
      {
        id: 'fc-code1-2',
        description: 'returns first arg unchanged when zero functions supplied',
        assertionCode: 'assert.equal(pipe()(42), 42);',
      },
    ],
  },
  {
    id: 'fc-q16',
    topicId: 'week-1/function-composition',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'pipe-with-trace-impl',
    learningObjective: 'Build a debuggable `pipeWithTrace(...fns)` returning final value and intermediate step outputs',
    prompt:
      'Implement `pipeWithTrace(...fns)` returning a function `(initialValue) => { value, steps }` that executes each function left-to-right starting from `initialValue`, recording each intermediate result in `steps` (`steps[i]` = return value of stage `i`), and returning `{ value: finalValue, steps }`.',
    requirements: [
      'Execute each function in `fns` left-to-right.',
      'Record every intermediate returned value in `steps` in execution order.',
      'When `fns` is empty, return `{ value: initialValue, steps: [] }`.',
    ],
    examples: [
      {
        input: 'pipeWithTrace((n) => n + 2, (n) => n * 3)(4)',
        output: '{ value: 18, steps: [6, 18] }',
      },
    ],
    starterCode: `function pipeWithTrace(...fns) {
  // Run pipeline left-to-right and record each intermediate value in steps
}`,
    explanation:
      'Collecting intermediate values inside `steps` enables pipeline visualizers and debuggers without mutating inputs or breaking pure stages.',
    hints: [
      'Initialize `let current = initialValue; const steps = [];`, then loop `for (const fn of fns) { current = fn(current); steps.push(current); }`.',
    ],
    testCases: [
      {
        id: 'fc-code2-1',
        description: 'captures final value and intermediate step array cleanly',
        assertionCode:
          'assert.deepEqual(pipeWithTrace((n) => n + 2, (n) => n * 3, (n) => "[" + n + "]")(4), { value: "[18]", steps: [6, 18, "[18]"] });',
      },
      {
        id: 'fc-code2-2',
        description: 'handles empty pipeline cleanly',
        assertionCode:
          'assert.deepEqual(pipeWithTrace()("ok"), { value: "ok", steps: [] });',
      },
    ],
  },
];
