import type { PracticeQuestion } from '@/content/types';

export const curryingPartialApplicationQuestions: PracticeQuestion[] = [
  {
    id: 'cp-q1',
    topicId: 'week-1/currying-partial-application',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'currying-vs-partial',
    learningObjective: 'Distinguish true currying from partial application precisely',
    prompt:
      'What is the exact difference between **currying** and **partial application**?',
    explanation:
      'Currying transforms `f(a, b, c)` into nested functions `f(a)(b)(c)`. Partial application pre-fills *one or more* arguments (`g = partial(f, a)`) and returns a function expecting the remaining arguments (`g(b, c)`).',
    hints: ['Count how many arguments each stage takes in currying vs partial application.'],
    options: [
      'Currying breaks an n-arg function into nested single/staged calls `f(a)(b)(c)`; partial application fixes some args upfront and waits for the remaining args together',
      'Currying works only on numbers; partial application works only on strings',
      'Currying mutates `this`; partial application never uses closures',
      'They are identical terms with no distinction',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: specialized helpers like `const withBearer = partial(request, "Bearer")` apply partial application; recursive `curry(fn)` supports both `fn(a)(b)(c)` and often `fn(a, b)(c)`.',
      'Both work with any JS types.',
      'Both patterns rely directly on closures.',
      'Distinguishing them clarifies API design (especially arity and composition).',
    ],
  },
  {
    id: 'cp-q2',
    topicId: 'week-1/currying-partial-application',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'config-specialization',
    learningObjective: 'Recognize the practical benefit of currying in configuration and reusable predicates',
    prompt:
      'Why would a frontend codebase define `const formatUsd = createCurrencyFormatter("en-US", "USD");` via currying instead of passing `"en-US"` and `"USD"` into every `.map()` call across 20 components?',
    explanation:
      'Currying / partial application captures stable configuration dependencies once (`locale`, `currency`), turning 3-arg helpers into clean unary `(amount) => string` functions ready for `.map(formatUsd)`!',
    hints: ['Notice how `.map()` passes a single `amount` element to its callback!'],
    options: [
      'It locks stable config once and produces a clean unary `(amount) => string` function usable directly in `.map(formatUsd)`',
      'Because `.map()` throws `SyntaxError` if an outer helper accepts more than 1 argument',
      'To execute formatting on `window` asynchronously',
      'Curried functions bypass garbage collection',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: specializing multi-arg utilities into unary callbacks eliminates repetitive boilerplate and enables composition.',
      'You could pass `(x) => fmt("en-US", "USD", x)` to `.map`, though currying keeps reuse clean and DRY.',
      'Currying is synchronous functional composition.',
      'Closures follow normal GC rules.',
    ],
  },
  {
    id: 'cp-q3',
    topicId: 'week-1/currying-partial-application',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'fn-length-arity-limit',
    learningObjective: 'Know why `curry(fn)` breaks when `fn` uses default parameters or `...rest` parameters',
    prompt:
      'Generic `curry(fn)` checks `if (args.length >= fn.length) return fn(...args)`. What happens if you pass `function sum(a, b = 0, ...more) {}` into `curry`?',
    explanation:
      '`Function.prototype.length` only counts parameters BEFORE the first parameter with a default value (`b = 0`) and excludes `...rest`! For `sum(a, b = 0, ...more)`, `sum.length` is `1`, so `curry(sum)(5)` evaluates immediately without waiting for `b`!',
    hints: ['What does `(function(a, b = 0, ...more) {}).length` return in JS?'],
    options: [
      '`fn.length` stops counting at default parameters and omits `...rest` (here `sum.length === 1`), causing premature invocation',
      '`fn.length` counts lines of code inside the function body',
      '`curry` automatically handles variadic functions infinitely',
      'Default parameters double `fn.length`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: always provide explicit target arity (`curryN(arity, fn)`) when currying variadic or defaulted functions.',
      '`fn.length` measures expected parameter count before the first default/rest parameter.',
      'Variadic functions have `.length` omitting `...rest`.',
      'Default params stop `.length` counting.',
    ],
  },
  {
    id: 'cp-q4',
    topicId: 'week-1/currying-partial-application',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'data-last-parameter-order',
    learningObjective: 'Understand why curried functional helpers put configuration FIRST and data LAST',
    prompt:
      'When designing a curried filter utility for arrays, which parameter signature composes best cleanly with `.filter(...)` and `pipe(...)`: `filter(predicate, array)` vs `filter(array, predicate)`?',
    explanation:
      'Placing configuration/behavior first and data last (`filter(predicate)(array)`) lets you pre-build reusable steps like `const onlyAdults = filter(u => u.age >= 18)` and snap them seamlessly into `pipe(...)`!',
    hints: ['Think: which argument do you usually already know BEFORE receiving the runtime dataset?'],
    options: [
      '`filter(predicate)(array)` ("data-last") lets you configure the predicate upfront and pass arrays later into `pipe`',
      '`filter(array)(predicate)` is preferred for pipelines',
      'Argument order makes zero difference for partial application',
      'Data must come first so `...rest` captures predicates',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: config-first, data-last is a core idiom of functional JavaScript (`Ramda`, `lodash/fp`).',
      'Fixing `array` first locks you to one fixed dataset instead of creating reusable transforms.',
      'Putting changing runtime data first defeats reusing pre-configured transforms.',
      'Callbacks rarely arrive as variadic trailing args.',
    ],
  },
  {
    id: 'cp-q5',
    topicId: 'week-1/currying-partial-application',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'curry-preserving-this',
    learningObjective: 'Preserve `this` context when currying methods via `fn.apply(this, args)`',
    prompt:
      'Why do production implementations of `curry(fn)` write `return fn.apply(this, args)` instead of bare `return fn(...args)`?',
    explanation:
      'Calling `fn(...args)` drops any `this` receiver when the curried function is attached as an object method (`obj.calc(1)(2)`). Passing `.apply(this, args)` forwards `this` if invoked as a method!',
    hints: ['Think about attaching a curried helper onto an object as `service.add(a)(b)`.'],
    options: [
      '`fn.apply(this, args)` forwards the receiver `this` if the curried function is used as a method',
      '`fn(...args)` cannot forward strings in strict mode',
      '`.apply` skips closure creation completely',
      'Arrow functions require `.apply` to resolve lexical scope',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: storing `this` inside `function curried(...args)` with `fn.apply(this, args)` keeps method calls working cleanly.',
      'Spread syntax `...args` passes all types cleanly; only `this` is dropped.',
      'Currying always relies on closures.',
      'Arrows resolve lexical scope automatically without `.apply`.',
    ],
  },
  {
    id: 'cp-q6',
    topicId: 'week-1/currying-partial-application',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'event-handler-factory-js',
    learningObjective: 'Apply currying cleanly in DOM input listener factories (`handleField("email")` returning `(event) => ...`)',
    prompt:
      'A form has 6 inputs (`name`, `email`, `city`, ...). You write `const handleField = (field) => (event) => updateField(field, event.target.value);` and wire `emailInput.addEventListener("input", handleField("email"))`. Why does updating happen ONLY when typing rather than immediately during setup?',
    explanation:
      '`handleField("email")` runs during setup to return the inner `(event) => ...` listener function—NOT calling `updateField` yet! The DOM attaches that returned listener to `"input"` and calls it when the user types.',
    hints: ['Check how many arrow layers `handleField` has: outer configures `field`, inner handles `event`.'],
    options: [
      '`handleField("email")` evaluates the outer stage once to return the inner `(event) => ...` callback for `addEventListener`',
      '`addEventListener` delays calling any function named `handleField` automatically',
      'Calling `handleField("email")` blocks execution until the user types',
      'Curried callbacks never run `updateField` until blur',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: curried event factories eliminate writing duplicate `handleName`, `handleEmail`, `handleCity` functions.',
      'JS invokes `handleField("email")` immediately during setup—which works specifically because stage 1 only returns the event listener function!',
      'Stage 1 returns synchronously in microseconds.',
      'Inner `(event) => ...` calls `updateField` on every `"input"` event.',
    ],
  },
  {
    id: 'cp-q7',
    topicId: 'week-1/currying-partial-application',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'bind-vs-closure-partial',
    learningObjective: 'Compare `Function.prototype.bind(null, arg)` vs arrow partial application for `this` safety',
    prompt:
      'An older codebase writes `const multiplyBy2 = multiply.bind(null, 2)`. Later `multiply` becomes a method needing `this` (`service.scale(factor, value)`). Calling `service.scaleBy2 = service.scale.bind(null, 2)` breaks! Why?',
    explanation:
      'The first parameter of `.bind(thisArg, ...args)` permanently locks `this = null`, breaking `this` on methods! A thin partial/curry wrapper or `.bind(service, 2)` is required instead.',
    hints: ['What is the very first argument passed into `fn.bind(firstArg, ...)`?'],
    options: [
      'Passing `null` as `.bind`’s first argument overwrote the method’s `this` binding to `null`, breaking `this` inside `scale`',
      '`.bind()` only supports string arguments',
      '`.bind()` only attaches one argument max',
      'ES6 modules forbid `.bind()` on object methods',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: either bind with the receiver (`service.scale.bind(service, 2)`) or use a `partial` wrapper that delegates `.apply(this, ...)` dynamically.',
      '`.bind` works for any argument types.',
      '`.bind(thisArg, a, b, c)` accepts arbitrary arguments.',
      '`.bind()` is valid everywhere; `null` simply destroyed `this`.',
    ],
  },
  {
    id: 'cp-q8',
    topicId: 'week-1/currying-partial-application',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'nested-arrow-curry-eval',
    learningObjective: 'Evaluate nested curried arrow expressions step by step',
    prompt: 'What does this nested arrow curried call output?',
    codeSnippet: `const compute = (a) => (b) => (c) => a * b + c;
const step1 = compute(3);
const step2 = step1(4);
console.log(typeof step2, step2(5));`,
    explanation:
      '`compute(3)` returns `(b) => (c) => 3 * b + c`. `step1(4)` returns `(c) => 12 + c` (`"function"`). `step2(5)` computes `3 * 4 + 5 = 17`.',
    hints: ['Notice `step2` still waits for argument `c`.'],
    options: ['function 17', 'number 17', 'function 27', '12 17'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: after passing 2 of 3 args, `step2` is still a unary `"function"`, and `step2(5)` returns `17`.',
      '`step2` itself is a function waiting for `c`.',
      '`3 * 4 + 5 = 17` (not `(3 + 4) * 5`).',
      '`typeof step2` returns `"function"`, not `12`.',
    ],
    executionSequence: [
      '`compute(3)` binds `a = 3` and returns `step1`.',
      '`step1(4)` binds `b = 4` and returns `step2` (`typeof === "function"`).',
      '`step2(5)` evaluates `3 * 4 + 5` -> `17`.',
    ],
  },
  {
    id: 'cp-q9',
    topicId: 'week-1/currying-partial-application',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'multi-arg-flex-curry',
    learningObjective: 'Trace a flexible `curry` supporting both `f(a)(b)(c)` and `f(a, b)(c)`',
    prompt: 'Trace how flexible `curry` collects arguments. What logs?',
    codeSnippet: `function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn(...args);
    return (...next) => curried(...args, ...next);
  };
}
const add3 = (a, b, c) => a + "-" + b + "-" + c;
const curried = curry(add3);
console.log(curried("A")("B", "C"), curried("X", "Y")("Z"));`,
    explanation:
      'On `curried("A")`, `args.length` (1) < `add3.length` (3), so it returns a collector expecting the rest. Calling `("B", "C")` combines `["A", "B", "C"]` -> `"A-B-C"`. Second call works symmetrically -> `"X-Y-Z"`.',
    hints: ['Check `add3.length` (`3`) vs accumulated `...args, ...next`.'],
    options: [
      'A-B-C X-Y-Z',
      'A-B-undefined X-Y-Z',
      'TypeError: curried(...) is not a function',
      'A-B-C X-undefined-Z',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: flexible currying accumulates args across any grouping (`(1)(2)` or `(2)(1)`) until reaching `fn.length`.',
      'Wait until `args.length >= 3` prevents undefined parameters.',
      'Collector returns a function cleanly until all 3 arguments arrive.',
      'All 3 args forward in exact left-to-right order.',
    ],
    executionSequence: [
      '`curried("A")` (`length 1 < 3`) captures `["A"]`.',
      'Calling `("B", "C")` merges `["A", "B", "C"]` (`length 3 >= 3`) -> `"A-B-C"`.',
      '`curried("X", "Y")("Z")` merges `["X", "Y", "Z"]` -> `"X-Y-Z"`.',
    ],
  },
  {
    id: 'cp-q10',
    topicId: 'week-1/currying-partial-application',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'partial-multiple-reuse',
    learningObjective: 'Verify reusing a partially applied function multiple times never mutates captured args',
    prompt: 'What is logged?',
    codeSnippet: `function partial(fn, ...fixed) {
  return (...rest) => fn(...fixed, ...rest);
}
const tag = (env, sev, msg) => \`[\${env}:\${sev}] \${msg}\`;
const prodLog = partial(tag, "PROD");
const prodErr = partial(prodLog, "ERR");
console.log(prodLog("INFO", "up"), "|", prodErr("down"));`,
    explanation:
      '`partial` spreads `...fixed` freshly into each invocation without mutating arrays, so `prodLog("INFO", "up")` stays clean even while `prodErr` chains another partial layer!',
    hints: ['Notice `prodErr` builds on top of `prodLog` cleanly without touching `"PROD"`.'],
    options: [
      '[PROD:INFO] up | [PROD:ERR] down',
      '[PROD:ERR] up | [PROD:ERR] down',
      '[PROD:INFO] down | [ERR:down] undefined',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: spreading `[...fixed, ...rest]` creates new argument lists each call without cross-call pollution.',
      '`prodErr` builds a nested wrapper around `prodLog` without mutating `prodLog`’s `fixed` array.',
      'Arguments stay ordered cleanly.',
      'Partial wrappers compose cleanly.',
    ],
    executionSequence: [
      '`prodLog` captures `fixed = ["PROD"]`.',
      '`prodErr` wraps `prodLog` with `fixed = ["ERR"]`.',
      '`prodLog("INFO", "up")` -> `"[PROD:INFO] up"`.',
      '`prodErr("down")` -> `prodLog("ERR", "down")` -> `"[PROD:ERR] down"`.',
    ],
  },
  {
    id: 'cp-q11',
    topicId: 'week-1/currying-partial-application',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'curried-stateful-vs-pure',
    learningObjective: 'Watch out for curried functions when each stage runs side setup once vs per inner call',
    prompt: 'Trace where `calls` increments once vs on each leaf invocation. What prints?',
    codeSnippet: `let setups = 0;
let runs = 0;
const withPrefix = (prefix) => {
  setups += 1;
  return (text) => {
    runs += 1;
    return prefix + text;
  };
};
const logWarn = withPrefix("WARN:");
logWarn("a");
logWarn("b");
console.log(setups, runs);`,
    explanation:
      'Outer `withPrefix("WARN:")` ran ONCE (`setups === 1`), while the returned `logWarn` closure ran TWICE (`runs === 2`).',
    hints: ['Separate stage-1 precomputation inside `withPrefix` from stage-2 invocation inside `logWarn`.'],
    options: ['1 2', '2 2', '1 1', '3 2'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: stage 1 sets up shared expensive precomputation once (`setups = 1`); stage 2 executes per item (`runs = 2`).',
      'Calling `logWarn("a")` and `logWarn("b")` does not re-run `withPrefix`.',
      '`logWarn` was called twice.',
      '`withPrefix` ran only once.',
    ],
    executionSequence: [
      '`withPrefix("WARN:")` increments `setups` to `1` and returns inner function.',
      '`logWarn("a")` increments `runs` to `1`.',
      '`logWarn("b")` increments `runs` to `2`.',
      'Logs `1 2`.',
    ],
  },
  {
    id: 'cp-q12',
    topicId: 'week-1/currying-partial-application',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'arity-mismatch-curry-hang',
    learningObjective: 'Diagnose why `curry(sumWithDefault)` returns the answer too early when default args exist',
    prompt:
      'Why does `curry(multiply)(2)` return `NaN` immediately instead of waiting for the second argument `b`?',
    codeSnippet: `function multiply(a, b = 1) {
  return a * b;
}
const c = curry(multiply);
console.log(c(2)); // Returns 2 immediately, so c(2)(5) throws TypeError: not a function!`,
    explanation:
      'In JavaScript, `multiply.length` is `1` because `b = 1` has a default value! Standard `curry` checks `args.length >= fn.length` (`1 >= 1`), triggering immediately on the first call.',
    hints: ['Check the value of `multiply.length` in JS when `b = 1` has a default.'],
    options: [
      '`multiply.length` is `1` (JS stops counting `.length` at default parameters), so `curry` fires after just 1 arg',
      'Multiplication cannot be curried in strict mode',
      '`curry` ignores the first argument `a`',
      '`b = 1` throws away any extra argument passed later',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: either omit default parameters when currying or specify explicit arity (`curry(fn, 2)`).',
      'Arithmetic curries normally when arity is tracked properly.',
      '`a` arrived cleanly (`2 * 1 = 2`).',
      'Calling `c(2)(5)` crashed because `c(2)` already returned `2` (a number, not a function).',
    ],
  },
  {
    id: 'cp-q13',
    topicId: 'week-1/currying-partial-application',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-mutating-shared-curry-args',
    learningObjective: 'Fix a broken `curry` implementation that mutated a shared `collected` array across branched calls',
    prompt:
      '`brokenCurry(fn)` keeps ONE shared `const collected = []` across multiple partial calls, so calling `const add10 = curriedAdd(10); add10(1); add10(2);` corrupts the second call with `[10, 1, 2]`! Fix `brokenCurry` so branches remain independent.',
    codeSnippet: `function brokenCurry(fn) {
  const collected = [];
  return function next(...args) {
    collected.push(...args);
    if (collected.length >= fn.length) {
      return fn(...collected);
    }
    return next;
  };
}`,
    starterCode: `function brokenCurry(fn) {
  const collected = [];
  return function next(...args) {
    collected.push(...args);
    if (collected.length >= fn.length) {
      return fn(...collected);
    }
    return next;
  };
}`,
    explanation:
      'Passing accumulated arguments down recursively (`makeCurried(prevArgs) => (...newArgs) => ...`) ensures each partial call creates a brand-new immutable slice without cross-branch mutation.',
    hints: [
      'Avoid pushing into one outer array; create `const nextArgs = [...prevArgs, ...args]` inside each step.',
    ],
    testCases: [
      {
        id: 'cp-fix-1',
        description: 'reuses partial application cleanly across multiple calls',
        assertionCode:
          'const add3 = brokenCurry((a, b, c) => a + b + c); const add10 = add3(10); assert.equal(add10(1, 2), 13); assert.equal(add10(5)(5), 20);',
      },
      {
        id: 'cp-fix-2',
        description: 'handles all arguments supplied at once and zero-arg calls cleanly',
        assertionCode:
          'const mul = brokenCurry((a, b) => a * b); assert.equal(mul(3, 4), 12); assert.equal(mul(3)()(4), 12);',
      },
    ],
  },
  {
    id: 'cp-q14',
    topicId: 'week-1/currying-partial-application',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'fix-placeholder-partial-order',
    learningObjective: 'Fix `partialRight` / placeholder argument ordering bug in partial application',
    prompt:
      '`partialLast(fn, ...fixedRight)` is supposed to pass runtime args BEFORE `fixedRight` (`fn(...runtimeArgs, ...fixedRight)`), e.g., clamping values after passing config `limit(val, max)`, but currently passes `fixedRight` first! Fix `partialLast`.',
    codeSnippet: `function partialLast(fn, ...fixedRight) {
  return function (...runtimeArgs) {
    return fn(...fixedRight, ...runtimeArgs);
  };
}`,
    starterCode: `function partialLast(fn, ...fixedRight) {
  return function (...runtimeArgs) {
    return fn(...fixedRight, ...runtimeArgs);
  };
}`,
    explanation:
      'Invoking `fn.apply(this, [...runtimeArgs, ...fixedRight])` puts runtime data arguments in front of fixed trailing configuration.',
    hints: ['Swap argument spread order inside `fn(...)` to `...runtimeArgs, ...fixedRight`.'],
    testCases: [
      {
        id: 'cp-fix2-1',
        description: 'applies trailing arguments after runtime arguments',
        assertionCode:
          'const divideBy = (num, denom) => num / denom; const half = partialLast(divideBy, 2); assert.equal(half(10), 5);',
      },
      {
        id: 'cp-fix2-2',
        description: 'works with multiple trailing fixed options',
        assertionCode:
          'const join = (a, b, c) => a + "-" + b + "-" + c; const endWithYZ = partialLast(join, "Y", "Z"); assert.equal(endWithYZ("X"), "X-Y-Z");',
      },
    ],
  },
  {
    id: 'cp-q15',
    topicId: 'week-1/currying-partial-application',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'curried-range-predicate',
    learningObjective: 'Author a practical data-last curried validation/filter predicate factory',
    prompt:
      'Implement `inRange(min, max)` using currying so calling `inRange(10, 20)` returns a function `(value) => boolean` returning `true` when `min <= value && value <= max` (inclusive), ready to pass directly into `.filter(inRange(10, 20))`.',
    requirements: [
      '`inRange(min, max)` returns a unary predicate `(value) => boolean`.',
      'Return `true` when `value >= min && value <= max`.',
    ],
    examples: [
      {
        input: '[5, 10, 15, 25].filter(inRange(10, 20))',
        output: '[10, 15]',
      },
    ],
    starterCode: `function inRange(min, max) {
  // Return unary predicate checking inclusive range
}`,
    explanation:
      'Curried predicate factories like `inRange`, `hasProp`, and `gt` eliminate anonymous inline callbacks in `.filter()` pipelines.',
    hints: ['Return `(value) => value >= min && value <= max;`.'],
    testCases: [
      {
        id: 'cp-code1-1',
        description: 'filters numbers within inclusive bounds cleanly',
        assertionCode:
          'assert.deepEqual([5, 10, 15, 20, 25].filter(inRange(10, 20)), [10, 15, 20]);',
      },
      {
        id: 'cp-code1-2',
        description: 'creates multiple independent range predicates cleanly',
        assertionCode:
          'const isTeen = inRange(13, 19); const isAdult = inRange(18, 120); assert.equal(isTeen(15), true); assert.equal(isAdult(15), false);',
      },
    ],
  },
  {
    id: 'cp-q16',
    topicId: 'week-1/currying-partial-application',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'curryN-explicit-arity',
    learningObjective: 'Implement explicit-arity `curryN(arity, fn)` handling default/rest functions cleanly',
    prompt:
      'Implement `curryN(arity, fn)` that collects arguments across staged calls (`f(a)(b, c)` or `f(a, b, c)`) without relying on `fn.length`, invoking `fn(...collectedArgs)` as soon as `collectedArgs.length >= arity` and branching safely across multiple calls.',
    requirements: [
      'Wait until `args.length >= arity` before calling `fn`.',
      'Do not mutate captured argument arrays across branched partial calls.',
      'Handle `arity === 0` immediately if called.',
    ],
    examples: [
      {
        input: 'curryN(3, (...xs) => xs.reduce((a, b) => a + b, 0))(1)(2)(3)',
        output: '6',
      },
    ],
    starterCode: `function curryN(arity, fn) {
  // Implement immutable recursive arity-based currying
}`,
    explanation:
      'Explicit `arity` makes `curryN` reliable even on rest/variadic (`...args`) or default-parameter functions where `fn.length` is misleading.',
    hints: [
      'Define inner `function step(prevArgs) { return function (...nextArgs) { const merged = [...prevArgs, ...nextArgs]; return merged.length >= arity ? fn(...merged) : step(merged); }; }` and return `step([])`.',
    ],
    testCases: [
      {
        id: 'cp-code2-1',
        description: 'curries variadic rest functions accurately up to explicit arity',
        assertionCode:
          'const sumVariadic = (...xs) => xs.reduce((a, b) => a + b, 0); const c = curryN(3, sumVariadic); const with10 = c(10); assert.equal(with10(2, 3), 15); assert.equal(with10(4)(6), 20);',
      },
      {
        id: 'cp-code2-2',
        description: 'supports arity 1 and preserves branches independently',
        assertionCode:
          'const dbl = curryN(1, (x) => x * 2); assert.equal(dbl(7), 14);',
      },
    ],
  },
];
