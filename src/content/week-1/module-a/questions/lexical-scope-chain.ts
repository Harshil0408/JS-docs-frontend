import type { PracticeQuestion } from '@/content/types';

export const lexicalScopeChainQuestions: PracticeQuestion[] = [
  {
    id: 'lsc-q1',
    topicId: 'week-1/lexical-scope-chain',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'lexical-definition-rule',
    learningObjective: 'Distinguish lexical scoping from dynamic call-site scoping',
    prompt:
      'What determines which outer variables a JavaScript function can access along its Scope Chain?',
    explanation:
      'JavaScript uses lexical (static) scoping: outer references follow where the function was written in source code, not where it happened to be called from.',
    hints: ['Think "where is the function defined in the file?" vs "who invoked it?"'],
    options: [
      'Where the function is written (lexically nested) in source code',
      'Which function invokes it at runtime on the Call Stack',
      'The order in which files load over the network',
      'The runtime data type stored inside the variable',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: lexical means source-code nesting locks outer references when the function is created.',
      'Call-site lookup describes dynamic scoping (which JS uses only for `this`, not regular identifiers).',
      'File load timing does not alter lexical nesting inside a module or script.',
      'Scope resolution matches identifier names, regardless of runtime value type.',
    ],
  },
  {
    id: 'lsc-q2',
    topicId: 'week-1/lexical-scope-chain',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'one-way-lookup',
    learningObjective: 'Understand downward vs upward scope chain traversal',
    prompt:
      'If function `outer()` declares `const token = "abc"` and defines `inner()` inside it, can code inside `outer()` read `let secret = 1` declared inside `inner()`?',
    explanation:
      'Scope lookup only climbs outward from inner scopes to enclosing outer scopes (`inner` -> `outer` -> `Global`), never downward into child functions.',
    hints: ['Can an outer room see inside a nested private room, or vice versa?'],
    options: [
      'No — scope chains only point outward (`inner -> outer -> Global`), never inward',
      'Yes — after `inner()` returns, its variables float up into `outer()`',
      'Yes — if `secret` is declared with `var` instead of `let`',
      'Only when `outer()` uses strict mode',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `outer()` has no link pointing down into `inner()`.',
      'When `inner()` returns, its locals are discarded (unless closed over by something returned).',
      '`var` inside `inner()` stays scoped to `inner()`, never leaking to `outer()`.',
      'Strict mode enforces stricter checks; it never exposes child locals upward.',
    ],
  },
  {
    id: 'lsc-q3',
    topicId: 'week-1/lexical-scope-chain',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'nearest-shadowing',
    learningObjective: 'Trace when variable shadowing stops outer chain lookup',
    prompt:
      'Global scope declares `const limit = 100`. Function `process()` declares `const limit = 20`. Inside `process()`, `render()` references `limit`. Which `limit` does `render()` read (assuming `render` is defined inside `process`)?',
    explanation:
      'Scope lookup stops at the nearest matching binding along the chain: `render` checks itself (none) -> `process` (`limit = 20`), stopping before reaching Global.',
    hints: ['Trace `render` -> `process` -> `Global` and stop at the first match.'],
    options: [
      '`20` from `process()`, because lookup stops at the first matching binding',
      '`100` from Global, because Global overrides local bindings',
      '`SyntaxError` because reusing variable names across scopes is illegal',
      '`[20, 100]` as both match',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: nearest-match shadowing returns `20` from `process`.',
      'Local/enclosing bindings always shadow globals with the same name.',
      'Shadowing across distinct nested scopes is completely valid JavaScript.',
      'Identifier lookup resolves to a single nearest binding.',
    ],
  },
  {
    id: 'lsc-q4',
    topicId: 'week-1/lexical-scope-chain',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'undeclared-read-ref',
    learningObjective: 'Identify what happens when the chain hits Global with no match',
    prompt:
      'What happens when a function in strict mode (like an ES module) executes `console.log(unknownFlag)` and no scope on its Lexical Chain declares `unknownFlag`?',
    explanation:
      'Once scope traversal reaches the Global Environment without finding `unknownFlag`, reading it throws `ReferenceError: unknownFlag is not defined`.',
    hints: ['What does reading an identifier absent from every scope do?'],
    options: [
      'Throws `ReferenceError` immediately after checking Global',
      'Silently logs `undefined`',
      'Creates `globalThis.unknownFlag = undefined` and prints it',
      'Returns `null` only inside arrow functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: exhausting the entire scope chain without a binding throws `ReferenceError`.',
      'Reading an undeclared identifier throws `ReferenceError` (only declared-but-unassigned `var` or missing object properties return `undefined`).',
      'Reading never auto-creates globals (even sloppy-mode implicit globals only happen on *assignment*, and strict mode throws `ReferenceError` for assignment too).',
      'Arrow functions follow identical identifier lookup rules.',
    ],
  },
  {
    id: 'lsc-q5',
    topicId: 'week-1/lexical-scope-chain',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'with-eval-avoidance',
    learningObjective: 'Understand why lexical scope predictability enables JS engine optimization',
    prompt:
      'Why does strict mode forbid `with (...) {}` statements and isolate direct/indirect `eval`?',
    explanation:
      'Lexical scoping allows JS engines to compute exact scope slot offsets statically at parse/compile time; `with` would inject arbitrary dynamic object keys onto the scope chain at runtime.',
    hints: ['Think about how the engine knows which parent scope owns `x` before running the function.'],
    options: [
      'Dynamic scope injection breaks static lexical resolution and defeats compiler optimizations',
      'Because `with` automatically deletes `Object.prototype`',
      '`with` only runs inside Web Workers',
      'Lexical chains break whenever more than 2 scopes nest',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: predictable static lexical links let JIT compilers resolve identifiers directly instead of scanning dynamic objects.',
      '`with` never alters `Object.prototype`.',
      '`with` is disallowed anywhere in strict/ES module code.',
      'Arbitrary static nesting optimizes cleanly.',
    ],
  },
  {
    id: 'lsc-q6',
    topicId: 'week-1/lexical-scope-chain',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'callback-passed-elsewhere',
    learningObjective: 'Apply lexical scoping when callbacks run inside third-party helpers',
    prompt:
      'You pass a logger callback `() => sendMetric(userId)` defined inside `handleOrder(userId)` to a generic utility `runWithRetry(task)` written in another file where `userId` does not exist (and that file actually has its own `const userId = "system"`). Which `userId` does `task()` send?',
    explanation:
      'Because `() => sendMetric(userId)` was lexically defined inside `handleOrder`, its scope chain points to `handleOrder`’s `userId`, completely ignoring `runWithRetry`’s `userId = "system"`.',
    hints: ['Where was `() => sendMetric(userId)` written?'],
    options: [
      '`handleOrder`’s `userId`, because the arrow function captured its enclosing lexical environment where defined',
      '`"system"` from `runWithRetry`, because `runWithRetry` invokes `task()`',
      '`undefined`, because passing functions across files clears outer scope',
      '`ReferenceError`, because `userId` clashes across two files',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: lexical scoping binds outer lookup to `handleOrder` forever, making callbacks safe from caller variable collisions.',
      'Caller scope has zero effect on lexical identifier resolution.',
      'Functions carry their enclosing lexical environment link wherever passed.',
      'Variables in separate functions/files cleanly live in separate scopes.',
    ],
  },
  {
    id: 'lsc-q7',
    topicId: 'week-1/lexical-scope-chain',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'implicit-global-leak',
    learningObjective: 'Diagnose silent outer mutation when forgetting declaration keyword in non-strict script',
    prompt:
      'During refactoring, someone deletes `const` from `tax = 0.08` inside `computePrice()` inside an older sloppy-mode script, and top-level tests already read `tax`. What breaks in subsequent tests?',
    explanation:
      'Without `let`/`const`/`var`, assigning `tax = 0.08` climbs the Scope Chain looking for `tax`, finds top-level `tax` (or creates a global in sloppy mode), mutating shared state unexpectedly.',
    hints: ['What happens on `tax = 0.08` when no local `tax` declaration exists?'],
    options: [
      'Lookup walks outward and silently overwrites top-level `tax` instead of creating a local variable (strict mode catches undeclared globals immediately)',
      'JavaScript creates a local `const` implicitly in sloppy mode',
      'The property attaches to `computePrice.tax` automatically',
      'Loops inside `computePrice` stop running',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: omitting declaration keywords mutates outer matching bindings (or leaks to `globalThis` in sloppy mode). Strict mode / ES modules reject undeclared writes.',
      'Sloppy mode leaks to global rather than scoping locally.',
      'Assignments without `const`/`let`/`var` never target function properties.',
      'Control flow still runs with corrupted outer state.',
    ],
  },
  {
    id: 'lsc-q8',
    topicId: 'week-1/lexical-scope-chain',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'lexical-vs-caller',
    learningObjective: 'Verify caller scope variables do not leak into separately defined functions',
    prompt: 'What does `caller()` print?',
    codeSnippet: `const mode = "global";
function readMode() {
  return mode;
}
function caller() {
  const mode = "caller";
  return readMode();
}
console.log(caller());`,
    explanation:
      '`readMode` is defined in Global scope, so its outer reference points straight to Global (`mode = "global"`), ignoring `caller`’s local `mode = "caller"`.',
    hints: ['Check where `readMode` is *defined* vs where it is *called*.'],
    options: ['global', 'caller', 'undefined', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: lexical scope binds `readMode` to Global (`"global"`), regardless of `caller`’s local `mode`.',
      'Seeing `"caller"` would happen only under dynamic scoping (which JS does not use for variables).',
      'Global `mode` is initialized before `caller()` runs.',
      'No binding is missing.',
    ],
    executionSequence: [
      'Global binds `mode = "global"`, `readMode`, and `caller`.',
      '`caller()` creates local `mode = "caller"` and calls `readMode()`.',
      '`readMode()` walks its lexical outer link -> Global -> reads `"global"`.',
      'Returns `"global"`.',
    ],
  },
  {
    id: 'lsc-q9',
    topicId: 'week-1/lexical-scope-chain',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'block-and-function-chain',
    learningObjective: 'Trace a multi-level block + nested function lexical chain',
    prompt: 'What gets logged by this nested block & function chain?',
    codeSnippet: `const a = 1;
function outer() {
  const b = 2;
  if (true) {
    const c = 3;
    const fn = () => a + b + c;
    return fn();
  }
}
console.log(outer());`,
    explanation:
      '`fn` sits inside the `if` block (`c = 3`), which sits inside `outer` (`b = 2`), which sits inside Global (`a = 1`). All three sum to `6`.',
    hints: ['Follow `fn` -> `if block` -> `outer` -> `Global`.'],
    options: ['6', '3', '5', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `1 + 2 + 3 = 6`.',
      '`fn` resolves `a` and `b` up the lexical chain cleanly.',
      '`c` is inside the `if` block enclosing `fn`.',
      'All three identifiers are initialized before `fn()` executes.',
    ],
    executionSequence: [
      'Global binds `a = 1`.',
      '`outer()` binds `b = 2`.',
      'Entering `if` binds `c = 3` and defines `fn` pointing to the `if` block environment.',
      '`fn()` sums `a (1) + b (2) + c (3)` -> `6`.',
    ],
  },
  {
    id: 'lsc-q10',
    topicId: 'week-1/lexical-scope-chain',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'inner-shadow-preserved',
    learningObjective: 'Verify inner block shadowing leaves outer variable untouched',
    prompt: 'What values print in order?',
    codeSnippet: `let x = "one";
function test() {
  let x = "two";
  if (true) {
    let x = "three";
    console.log(x);
  }
  console.log(x);
}
test();
console.log(x);`,
    explanation:
      'Each `let x` belongs strictly to its own scope (`Global`, `test`, `if block`), so each `console.log(x)` reads its closest enclosing `x`: `three`, `two`, `one`.',
    hints: ['Notice all three scopes use `let x`, creating three independent bindings.'],
    options: [
      'three -> two -> one',
      'three -> three -> three',
      'three -> two -> two',
      'SyntaxError: duplicate x',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: three independent `let x` bindings at block, function, and global level.',
      'Re-declaring with `let` creates a new binding rather than mutating outer `x`.',
      'Global `x` remains `"one"`.',
      'Re-declaring the same name in *separate nested* scopes is valid (only re-declaring in the *same* scope fails).',
    ],
    executionSequence: [
      'Global `x = "one"`.',
      '`test()` binds `x = "two"`.',
      '`if` block binds `x = "three"`, logs `"three"`.',
      'After `if` block ends, `test()` logs its own `x` -> `"two"`.',
      'Back in Global, `console.log(x)` logs `"one"`.',
    ],
  },
  {
    id: 'lsc-q11',
    topicId: 'week-1/lexical-scope-chain',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'mutating-outer-binding',
    learningObjective: 'Distinguish closure capturing live binding vs copying value at creation',
    prompt: 'What is printed when `run()` executes after `step` changes?',
    codeSnippet: `function build() {
  let step = 10;
  const read = () => step;
  step = 25;
  return read;
}
const run = build();
console.log(run());`,
    explanation:
      'Lexical environments link variables by *binding reference*, not value snapshots. When `step = 25` runs inside `build()`, `read()` sees the updated `25`.',
    hints: ['Does `read` freeze `10` at creation time, or look up the live `step` binding when called?'],
    options: ['25', '10', 'undefined', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `read` walks its outer Lexical Environment link when called and reads current `step = 25`.',
      'Closures retain live bindings, not copied snapshots.',
      '`build`’s Lexical Environment remains alive via `read`’s outer reference.',
      '`step` was initialized cleanly inside `build`.',
    ],
    executionSequence: [
      '`build()` binds `step = 10` and creates `read` referencing `build`’s Lexical Environment.',
      '`build()` mutates `step` in that environment to `25` and returns `read`.',
      'Calling `run()` reads `step` from `build`’s preserved environment -> `25`.',
    ],
  },
  {
    id: 'lsc-q12',
    topicId: 'week-1/lexical-scope-chain',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'shadowed-update-bug',
    learningObjective: 'Spot accidental shadowing preventing an outer state update',
    prompt:
      'Why does calling `increment()` leave `total` equal to `0` instead of `1`?',
    codeSnippet: `let total = 0;
function increment(amount) {
  let total = total + amount;
  return total;
}`,
    explanation:
      'Writing `let total = ...` inside `increment` shadows the outer `total` (causing TDZ on the RHS!) rather than updating the outer `total`.',
    hints: ['Look at `let total = total + amount` — did the author intend assignment or re-declaration?'],
    options: [
      'Writing `let total` declares a new local binding in TDZ instead of updating the outer `total` binding',
      '`total` is a reserved keyword in function bodies',
      'Arrow syntax is required to update outer `let` bindings',
      'Returning `total` automatically resets outer `total` to 0',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `total += amount;` updates the outer binding; `let total = ...` shadows it and throws TDZ ReferenceError.',
      '`total` is a normal identifier.',
      'Regular functions read and mutate outer bindings via lexical chain just like arrow functions.',
      'Returning never resets outer variables.',
    ],
  },
  {
    id: 'lsc-q13',
    topicId: 'week-1/lexical-scope-chain',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'shadowed-flag-fix',
    learningObjective: 'Fix a shadowed variable bug in an accumulator closure',
    prompt:
      '`createAccumulator(start)` is supposed to increment its enclosed `value` each time `add(n)` is called, but `let value = ...` accidentally shadows and drops updates. Fix `createAccumulator` so repeated `add(n)` calls accumulate cleanly.',
    codeSnippet: `function createAccumulator(start) {
  let value = start;
  return {
    add(n) {
      const next = value + n;
      let value = next;
      return value;
    },
    current() {
      return value;
    },
  };
}`,
    starterCode: `function createAccumulator(start) {
  let value = start;
  return {
    add(n) {
      const next = value + n;
      let value = next;
      return value;
    },
    current() {
      return value;
    },
  };
}`,
    explanation:
      'Removing `let` and reassigning `value = value + n;` mutates the closed-over `value` binding inside `createAccumulator` instead of shadowing (which also triggered TDZ on `value + n`).',
    hints: ['Replace `const next = value + n; let value = next;` with `value += n;`.'],
    testCases: [
      {
        id: 'lsc-fix-1',
        description: 'accumulates successive add() calls cleanly',
        assertionCode:
          'const acc = createAccumulator(10); assert.equal(acc.add(5), 15); assert.equal(acc.add(3), 18); assert.equal(acc.current(), 18);',
      },
      {
        id: 'lsc-fix-2',
        description: 'keeps independent accumulators isolated',
        assertionCode:
          'const a = createAccumulator(0); const b = createAccumulator(100); a.add(7); assert.equal(a.current(), 7); assert.equal(b.current(), 100);',
      },
    ],
  },
  {
    id: 'lsc-q14',
    topicId: 'week-1/lexical-scope-chain',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'block-shadow-fix',
    learningObjective: 'Fix unintended block-scope isolation preventing conditional config updates',
    prompt:
      '`buildEndpoint(isProd)` creates a new `let url` inside `if (isProd)` instead of updating the outer `url`, so it always returns `"http://localhost:3000/api"`. Fix it cleanly.',
    codeSnippet: `function buildEndpoint(isProd) {
  let url = "http://localhost:3000";
  if (isProd) {
    let url = "https://api.example.com";
  }
  return url + "/api";
}`,
    starterCode: `function buildEndpoint(isProd) {
  let url = "http://localhost:3000";
  if (isProd) {
    let url = "https://api.example.com";
  }
  return url + "/api";
}`,
    explanation:
      'Removing `let` inside the `if` block updates the outer function-level `url` binding (or returning early via ternary).',
    hints: ['Drop `let` inside `if (isProd)` so it assigns `url = "https://api.example.com"`.'],
    testCases: [
      {
        id: 'lsc-fix2-1',
        description: 'returns prod URL when isProd is true',
        assertionCode:
          'assert.equal(buildEndpoint(true), "https://api.example.com/api");',
      },
      {
        id: 'lsc-fix2-2',
        description: 'returns localhost URL when isProd is false',
        assertionCode:
          'assert.equal(buildEndpoint(false), "http://localhost:3000/api");',
      },
    ],
  },
  {
    id: 'lsc-q15',
    topicId: 'week-1/lexical-scope-chain',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'scope-chain-lookup-sim',
    learningObjective: 'Implement lexical scope chain lookup walking from innermost to outermost scope',
    prompt:
      'Implement `resolveIdentifier(scopes, name)` where `scopes` is an array of plain scope objects ordered `[innermost, ..., global]`. Return the first value found along the chain (including falsy values like `0`, `false`, `""`, or `undefined` if explicitly declared as an own property), or throw `ReferenceError` if missing from all scopes.',
    requirements: [
      'Walk `scopes` sequentially starting from index `0`.',
      'Check own property (`Object.prototype.hasOwnProperty.call(scope, name)`) so shadowed `0`, `""`, `false`, `null`, or `undefined` values still resolve cleanly.',
      'Throw `ReferenceError` if `name` is missing from every scope.',
    ],
    examples: [
      {
        input: 'resolveIdentifier([{ x: 0 }, { x: 100 }], "x")',
        output: '0',
      },
    ],
    starterCode: `function resolveIdentifier(scopes, name) {
  // Walk scope chain from innermost to global
}`,
    explanation:
      'Scope resolution halts at the nearest scope that owns a binding—even if that binding’s value is falsy or `undefined`.',
    hints: [
      'Loop `for (const scope of scopes)` and check `Object.prototype.hasOwnProperty.call(scope, name)`.',
    ],
    testCases: [
      {
        id: 'lsc-code1-1',
        description: 'stops at nearest shadowed falsy binding (0)',
        assertionCode: 'assert.equal(resolveIdentifier([{ x: 0 }, { x: 100 }], "x"), 0);',
      },
      {
        id: 'lsc-code1-2',
        description: 'walks up to outer scope when inner misses',
        assertionCode:
          'assert.equal(resolveIdentifier([{ y: 2 }, { host: "local" }], "host"), "local");',
      },
      {
        id: 'lsc-code1-3',
        description: 'throws ReferenceError when missing everywhere',
        assertionCode: 'assert.throws(() => resolveIdentifier([{ a: 1 }, {}], "missing"));',
      },
    ],
  },
  {
    id: 'lsc-q16',
    topicId: 'week-1/lexical-scope-chain',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'nested-logger-factory',
    learningObjective: 'Use lexical scope layers to compose contextual log formatting',
    prompt:
      'Write `createScopedLogger(service)` returning a function `moduleLogger(moduleName)` that returns a function `log(message)` producing `"[<service>/<moduleName>] <message>"`.',
    requirements: [
      '`createScopedLogger(service)` captures `service`.',
      '`moduleLogger(moduleName)` captures `moduleName` inside `service`’s lexical scope.',
      '`log(message)` reads all three scopes to return `"[service/moduleName] message"`.',
    ],
    examples: [
      {
        input: 'createScopedLogger("auth")("token")("expired")',
        output: '"[auth/token] expired"',
      },
    ],
    starterCode: `function createScopedLogger(service) {
  // Return moduleLogger(moduleName) -> log(message)
}`,
    explanation:
      'Each returned function forms a deeper step in a clean lexical chain: `log -> moduleLogger -> createScopedLogger`.',
    hints: [
      'Nest `return (moduleName) => (message) => \`[\${service}/\${moduleName}] \${message}\`;`.',
    ],
    testCases: [
      {
        id: 'lsc-code2-1',
        description: 'combines service, module, and message along lexical chain',
        assertionCode:
          'assert.equal(createScopedLogger("auth")("token")("expired"), "[auth/token] expired");',
      },
      {
        id: 'lsc-code2-2',
        description: 'supports multiple independent module loggers sharing one service',
        assertionCode:
          'const billing = createScopedLogger("billing"); const stripe = billing("stripe"); const tax = billing("tax"); assert.equal(stripe("ok"), "[billing/stripe] ok"); assert.equal(tax("ready"), "[billing/tax] ready");',
      },
    ],
  },
];
