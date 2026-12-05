import type { PracticeQuestion } from '@/content/types';

export const hoistingTdzQuestions: PracticeQuestion[] = [
  {
    id: 'ht-q1',
    topicId: 'week-1/hoisting-tdz',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'tdz-definition',
    learningObjective: 'Define what the Temporal Dead Zone is',
    prompt:
      'When is a `let` or `const` variable inside its Temporal Dead Zone (TDZ)?',
    explanation:
      'The TDZ starts when execution enters the enclosing block or function (where Creation Phase registers the binding) and ends when Execution Phase evaluates the declaration line.',
    hints: [
      'Focus on time during execution: between entering the block and evaluating the `let`/`const` statement.',
    ],
    options: [
      'From entering the scope until the declaration statement executes and initializes the binding',
      'Only after the variable has been assigned `null`',
      'Inside `typeof` checks across unrelated modules',
      'Whenever a `var` binding is set to `undefined`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: TDZ is a runtime window between scope entry and variable initialization.',
      'Assigning `null` happens at or after initialization, after TDZ has already ended.',
      'Even `typeof x` throws `ReferenceError` if `x` is in its TDZ within the active scope.',
      '`var` starts initialized to `undefined` and has no TDZ.',
    ],
  },
  {
    id: 'ht-q2',
    topicId: 'week-1/hoisting-tdz',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'tdz-typeof-trap',
    learningObjective: 'Distinguish `typeof` behavior for undeclared names vs TDZ variables',
    prompt:
      'Running `typeof missingVar` returns `"undefined"` cleanly, yet `typeof x` followed by `let x = 1;` in the same block throws `ReferenceError`. Why?',
    explanation:
      '`missingVar` has no binding at all, so `typeof` safely returns `"undefined"`. In contrast, `let x` is hoisted into the block’s environment in TDZ, so reading it even via `typeof` throws `ReferenceError`.',
    hints: ['Does Creation Phase know `x` belongs to the block?'],
    options: [
      '`let x` was bound in TDZ during Creation Phase, so touching `x` with `typeof` throws `ReferenceError`',
      '`typeof` only accepts `var` bindings and rejects block syntax',
      '`let x = 1` converts `typeof` into `eval`',
      '`typeof` skips Global bindings when local code uses strict equality',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `let` IS hoisted to the block as uninitialized; TDZ forbids any read including `typeof`.',
      '`typeof x` works normally once `let x = 1` has executed.',
      '`typeof` never triggers `eval`.',
      'Global bindings do not affect a local `let x` TDZ error.',
    ],
  },
  {
    id: 'ht-q3',
    topicId: 'week-1/hoisting-tdz',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'hoisting-comparison',
    learningObjective: 'Compare Creation Phase initial values across declaration forms',
    prompt:
      'Compare how `var a = 1`, `let b = 2`, `function c() {}`, and `const d = () => {}` start right after Creation Phase.',
    explanation:
      '`a` is `undefined`; `c` holds its function object; both `b` and `d` stay `<uninitialized>` in TDZ.',
    hints: [
      'Notice `d` is a `const` variable holding an arrow function expression, NOT a function declaration.',
    ],
    options: [
      '`a: undefined`, `b: TDZ`, `c: function`, `d: TDZ`',
      '`a: TDZ`, `b: TDZ`, `c: function`, `d: function`',
      '`a: 1`, `b: undefined`, `c: function`, `d: undefined`',
      '`a: undefined`, `b: undefined`, `c: undefined`, `d: function`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: only `function c` gets its executable value in Creation Phase; `var` gets `undefined`; `let`/`const` stay in TDZ.',
      '`var a` gets `undefined`, and `const d = () => {}` is in TDZ until Execution Phase evaluates its arrow expression.',
      'Initializers (`1`, `2`) run in Execution Phase, not Creation Phase.',
      'Function declarations start ready to call; `let` starts uninitialized.',
    ],
  },
  {
    id: 'ht-q4',
    topicId: 'week-1/hoisting-tdz',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'default-param-tdz',
    learningObjective: 'Explain TDZ inside ES6 default function parameters',
    prompt:
      'Why does `function calc(a = b, b = 1) { return a + b; }` throw `ReferenceError` when called as `calc()` with no arguments?',
    explanation:
      'Default parameters evaluate strictly left-to-right in their parameter scope. When `a = b` runs, `b` is registered right beside `a` in TDZ and has not yet initialized.',
    hints: ['In what order do parameter default expressions evaluate?'],
    options: [
      'Parameters evaluate left-to-right, and `b` is still in its parameter TDZ while initializing `a`',
      'Default parameters only read `var` bindings from `window`',
      'Using `=` in a parameter triggers SyntaxError',
      'Passing zero arguments skips creating a Function Execution Context',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: reading `b` while evaluating `a` hits `b` before `b = 1` runs.',
      'Parameters live in the function parameter scope.',
      'Default parameter syntax is standard ES6.',
      'Calling `calc()` pushes a Function Execution Context as usual.',
    ],
  },
  {
    id: 'ht-q5',
    topicId: 'week-1/hoisting-tdz',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'class-tdz',
    learningObjective: 'Recognize that `class` declarations obey TDZ like `let`',
    prompt:
      'What happens when you run `new Service()` above `class Service {}` in the same scope?',
    explanation:
      'Unlike `function` declarations, `class` declarations are hoisted without initialization and remain in the TDZ until the `class` definition executes.',
    hints: ['Does `class` behave like `function` declaration or `let`/`const` regarding TDZ?'],
    options: [
      'It throws `ReferenceError` because `class` declarations sit in the TDZ prior to evaluation',
      'It creates an empty `Service` instance normally because `class` is sugar over `function`',
      'It creates `undefined` silently like `var Service`',
      'It works only if the class has no constructor',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: JavaScript leaves `class` bindings uninitialized until their `extends` and definition evaluate.',
      'Even though `typeof Service` is `"function"` after definition, `class` intentionally avoids pre-initialization due to dynamic `extends` expressions.',
      '`class` throws `ReferenceError`, never returning `undefined`.',
      'Having or omitting a constructor does not remove the class TDZ.',
    ],
  },
  {
    id: 'ht-q6',
    topicId: 'week-1/hoisting-tdz',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'circular-esm-tdz',
    learningObjective: 'Apply TDZ understanding to circular module initialization',
    prompt:
      'Module `auth.js` exports `export const AUTH_CONFIG = { retry: 3 };` after importing a helper from `api.js` that calls `logConfig()` synchronously at module top level reading `AUTH_CONFIG`. In ES modules, what error occurs?',
    explanation:
      'Because ES module imports create live lexical bindings subject to TDZ, reading `AUTH_CONFIG` before `auth.js` reaches `export const AUTH_CONFIG = ...` throws `ReferenceError`.',
    hints: ['Think about `const` live bindings before the module’s body finishes executing.'],
    options: [
      '`ReferenceError: Cannot access "AUTH_CONFIG" before initialization` because imported `const` bindings are in TDZ until evaluated',
      '`AUTH_CONFIG` silently arrives as `null`',
      'Circular imports compile into a single `var` file automatically',
      'JavaScript runs `auth.js` twice before entering `api.js`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: circular top-level reads of `const`/`let` exports before initialization fail loudly with TDZ `ReferenceError`.',
      'TDZ throws `ReferenceError`; only `var` or function declarations avoid TDZ.',
      'ES modules preserve strict binding semantics.',
      'ES modules evaluate each module once.',
    ],
  },
  {
    id: 'ht-q7',
    topicId: 'week-1/hoisting-tdz',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'safe-callback-tdz',
    learningObjective: 'Distinguish defining a closure that mentions a later `const` vs invoking it before initialization',
    prompt:
      'In a component setup, `const getStep = () => currentStep;` appears on line 2, while `const currentStep = 1;` sits on line 5. Why does line 2 NOT crash, whereas calling `getStep()` on line 3 crashes?',
    explanation:
      'TDZ is temporal (when execution reads the binding), not spatial (source position). Creating the arrow function on line 2 only stores its body; invoking `getStep()` on line 3 executes the body before line 5 initializes `currentStep`.',
    hints: ['Think about "temporal" = time of read, not line distance.'],
    options: [
      'Defining the arrow function does not read `currentStep`; invoking `getStep()` on line 3 executes the read while `currentStep` is still in TDZ',
      'Arrow functions skip TDZ rules inside blocks',
      '`const currentStep = 1` initializes after global compilation finishes',
      'Calling `getStep()` creates a new global `currentStep = undefined`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: if `getStep()` is called on line 6 (after line 5), it works perfectly! Calling it on line 3 triggers the TDZ read.',
      'Arrow functions enforce TDZ just like regular functions whenever a read executes.',
      '`const` initializes when execution crosses line 5.',
      'Calling `getStep()` does not create globals.',
    ],
  },
  {
    id: 'ht-q8',
    topicId: 'week-1/hoisting-tdz',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'tdz-let-read',
    learningObjective: 'Identify ReferenceError on reading `let` before declaration',
    prompt: 'What does the catch block log?',
    codeSnippet: `try {
  console.log(label);
} catch (err) {
  console.log(err.name);
}
let label = "alpha";`,
    explanation:
      '`let label` exists in the block’s Lexical Environment from Creation Phase in TDZ, so reading `label` in the `try` block throws `ReferenceError`.',
    hints: ['Does `let` start as `undefined` or throw `ReferenceError`?'],
    options: ['ReferenceError', 'undefined', 'alpha', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: accessing any `let` or `const` binding in TDZ raises `ReferenceError`.',
      'Only `var` initializes to `undefined` before assignment.',
      '`"alpha"` is only assigned on line 6.',
      '`TypeError` occurs on wrong-type operations (like calling `undefined()`), not TDZ reads.',
    ],
    executionSequence: [
      'Creation Phase puts `label` in TDZ (`<uninitialized>`).',
      'Execution Phase enters `try` and evaluates `label`.',
      'TDZ guard throws `ReferenceError`.',
      '`catch` logs `err.name` -> `"ReferenceError"`.',
    ],
  },
  {
    id: 'ht-q9',
    topicId: 'week-1/hoisting-tdz',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'tdz-closure-order',
    learningObjective: 'Trace temporal TDZ exit before calling a closure',
    prompt: 'Look closely at where `readTag()` is called vs where `tag` is initialized. What prints?',
    codeSnippet: `const readTag = () => tag;
let tag = "v2";
console.log(readTag());`,
    explanation:
      'Line 1 creates `readTag` without running its body. Line 2 initializes `tag = "v2"`, ending TDZ. Calling `readTag()` on line 3 succeeds and prints `"v2"`.',
    hints: ['Check the chronological order in which line 2 and line 3 execute.'],
    options: ['v2', 'ReferenceError', 'undefined', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: TDZ is about timing of execution (`readTag()` runs AFTER `let tag = "v2"`).',
      '`tag` is already initialized by line 3 when `readTag()` reads it.',
      '`tag` holds `"v2"` once line 2 runs.',
      'No type error occurs.',
    ],
    executionSequence: [
      'Creation Phase binds `readTag` and `tag` in TDZ.',
      'Line 1 binds arrow function to `readTag` (body not executed yet).',
      'Line 2 initializes `tag` to `"v2"`.',
      'Line 3 invokes `readTag()`, reading `"v2"` cleanly.',
    ],
  },
  {
    id: 'ht-q10',
    topicId: 'week-1/hoisting-tdz',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'shadow-tdz-block',
    learningObjective: 'Trace TDZ shadowing inside an `if` block',
    prompt: 'What gets printed when this snippet runs?',
    codeSnippet: `const env = "outer";
if (true) {
  try {
    console.log(env);
  } catch (e) {
    console.log("tdz:" + e.name);
  }
  const env = "inner";
}`,
    explanation:
      'Inside the `if` block, `const env = "inner"` creates a block-scoped binding in TDZ for the entire block. Reading `env` above it throws `ReferenceError` instead of falling back to `"outer"`.',
    hints: ['Does the inner `const env` shadow the outer `env` starting at line 3 or line 8?'],
    options: ['tdz:ReferenceError', 'outer', 'inner', 'tdz:TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: block Creation Phase registers inner `env` as TDZ before line 3 executes.',
      'Once `const env` exists in the block, inner code cannot see the shadowed outer `env`.',
      '`"inner"` is not assigned until line 8.',
      'TDZ always throws `ReferenceError`.',
    ],
    executionSequence: [
      'Outer `env` initializes to `"outer"`.',
      'Entering `if` block allocates inner `const env` in TDZ.',
      '`console.log(env)` inside `try` hits inner `env` TDZ and throws `ReferenceError`.',
      '`catch` logs `"tdz:ReferenceError"`.',
    ],
  },
  {
    id: 'ht-q11',
    topicId: 'week-1/hoisting-tdz',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'self-initializer-tdz',
    learningObjective: 'Trace `let x = x` self-initialization TDZ error',
    prompt: 'What happens inside this inner block?',
    codeSnippet: `let val = 10;
{
  try {
    let val = val + 5;
    console.log(val);
  } catch (e) {
    console.log(e.name);
  }
}`,
    explanation:
      'Right-hand side `val + 5` inside the `let val = ...` initializer looks up the new block-scoped `val`, which is still in TDZ until the initializer finishes evaluating, throwing `ReferenceError`.',
    hints: ['In `let val = val + 5`, which `val` does the right-hand side refer to?'],
    options: ['ReferenceError', '15', 'NaN', 'undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: inner `let val` already shadowed outer `val` during block creation, so evaluating `val + 5` reads TDZ.',
      'The RHS cannot reach outer `val = 10` once inner `let val` exists in the same block.',
      'Reading a TDZ binding throws immediately before `+ 5` runs.',
      'A `let` binding is uninitialized (TDZ), not `undefined`.',
    ],
    executionSequence: [
      'Outer `val = 10`.',
      'Entering `{ ... }` puts `try` block `let val` in TDZ.',
      'Evaluating `let val = val + 5` reads inner TDZ `val` on RHS -> throws `ReferenceError`.',
      '`catch` prints `"ReferenceError"`.',
    ],
  },
  {
    id: 'ht-q12',
    topicId: 'week-1/hoisting-tdz',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'const-arrow-hoist',
    learningObjective: 'Diagnose why calling a `const` arrow function above its declaration throws ReferenceError',
    prompt: 'Why does `formatId(42)` fail on line 1 instead of acting like a hoisted function?',
    codeSnippet: `const out = formatId(42);
const formatId = (id) => "USR-" + id;`,
    explanation:
      '`formatId` is declared with `const`, so during Creation Phase it stays uninitialized in TDZ rather than being pre-initialized like a `function` declaration.',
    hints: ['Look at `const formatId = ...`: it is a variable initialization, not a function declaration.'],
    options: [
      '`formatId` is a `const` variable still in its TDZ when line 1 executes',
      'Arrow functions cannot concatenate strings with numbers',
      '`out` needs to be declared with `var`',
      'Single-expression arrow functions require curly braces when hoisted',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: moving `formatId` above line 1 or converting it to `function formatId(id)` resolves the TDZ crash.',
      'String concatenation works normally once `formatId` is initialized.',
      'Changing `out` to `var` does not move `formatId` out of TDZ.',
      'Braces do not affect hoisting behavior.',
    ],
  },
  {
    id: 'ht-q13',
    topicId: 'week-1/hoisting-tdz',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'parameter-tdz-fix',
    learningObjective: 'Fix a left-to-right default parameter TDZ error',
    prompt:
      '`createRange()` throws `ReferenceError` when called with fewer than 2 arguments because parameter `start` reads `end` before `end` initializes. Fix `createRange(start, end)` so `createRange()` returns `[10, 10]`, `createRange(3)` returns `[3, 10]`, and `createRange(2, 5)` returns `[2, 5]`.',
    codeSnippet: `function createRange(start = end, end = 10) {
  return [start, end];
}`,
    starterCode: `function createRange(start = end, end = 10) {
  return [start, end];
}`,
    explanation:
      'Evaluating `start`’s default (`10`) independently (or placing `end` first without breaking positional `(start, end)` API—e.g. computing defaults after `end = 10`, or `start = 10, end = 10`) eliminates reading `end` while `end` is still in TDZ.',
    hints: [
      'Keep positional parameter order `(start = 10, end = 10)` or resolve inside body (`start = start === undefined ? end : start`).',
    ],
    testCases: [
      {
        id: 'ht-fix-1',
        description: 'returns [10, 10] when called with no arguments',
        assertionCode: 'assert.deepEqual(createRange(), [10, 10]);',
      },
      {
        id: 'ht-fix-2',
        description: 'uses default end = 10 when start is passed',
        assertionCode: 'assert.deepEqual(createRange(3), [3, 10]);',
      },
      {
        id: 'ht-fix-3',
        description: 'uses both explicit arguments when passed',
        assertionCode: 'assert.deepEqual(createRange(2, 5), [2, 5]);',
      },
    ],
  },
  {
    id: 'ht-q14',
    topicId: 'week-1/hoisting-tdz',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'early-handler-tdz',
    learningObjective: 'Fix an initialization-order TDZ bug inside a factory function',
    prompt:
      '`makeSession(user)` throws `ReferenceError` because `bootstrap()` reads `token` before `const token` initializes. Fix `makeSession` so it calls `bootstrap()` only after `token` initializes (or moves `token` before `bootstrap()`), returning `{ user, token: "tok-" + user }`.',
    codeSnippet: `function makeSession(user) {
  const initial = bootstrap();
  const token = "tok-" + user;
  function bootstrap() {
    return { user, token };
  }
  return initial;
}`,
    starterCode: `function makeSession(user) {
  const initial = bootstrap();
  const token = "tok-" + user;
  function bootstrap() {
    return { user, token };
  }
  return initial;
}`,
    explanation:
      'Initializing `const token = "tok-" + user;` before invoking `bootstrap()` ensures `token` has exited TDZ by the time `bootstrap()` reads it.',
    hints: ['Move `const token = "tok-" + user;` above `const initial = bootstrap();`.'],
    testCases: [
      {
        id: 'ht-fix2-1',
        description: 'returns populated user and token',
        assertionCode:
          'assert.deepEqual(makeSession("ada"), { user: "ada", token: "tok-ada" });',
      },
      {
        id: 'ht-fix2-2',
        description: 'isolates separate session calls',
        assertionCode:
          'assert.deepEqual(makeSession("grace"), { user: "grace", token: "tok-grace" });',
      },
    ],
  },
  {
    id: 'ht-q15',
    topicId: 'week-1/hoisting-tdz',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'check-tdz-access',
    learningObjective: 'Model which access positions inside a scope sit inside TDZ vs after initialization',
    prompt:
      'Implement `classifyReads(declarationsLine, readLines)` where `declarationsLine` is the 1-based line of a `let` variable and `readLines` is an array of line numbers attempting to read it in the same block. Return an array of `"TDZ"` (if `line <= declarationsLine`) or `"SAFE"` (if `line > declarationsLine`).',
    requirements: [
      'Compare each `line` against `declarationsLine`.',
      'Return `"TDZ"` when `line <= declarationsLine` and `"SAFE"` when `line > declarationsLine`.',
      'Do not mutate the input `readLines` array.',
    ],
    examples: [
      {
        input: 'classifyReads(5, [1, 5, 7])',
        output: '["TDZ", "TDZ", "SAFE"]',
      },
    ],
    starterCode: `function classifyReads(declarationsLine, readLines) {
  // Classify synchronous reads relative to declaration initialization line
}`,
    explanation:
      'Any synchronous read on or before the `let` declaration line occurs before initialization finishes and throws ReferenceError.',
    hints: ['Use `readLines.map((line) => (line <= declarationsLine ? "TDZ" : "SAFE"))`.'],
    testCases: [
      {
        id: 'ht-code1-1',
        description: 'flags earlier and same-line reads as TDZ',
        assertionCode:
          'assert.deepEqual(classifyReads(5, [1, 5, 7]), ["TDZ", "TDZ", "SAFE"]);',
      },
      {
        id: 'ht-code1-2',
        description: 'returns empty array for empty reads without throwing',
        assertionCode: 'assert.deepEqual(classifyReads(3, []), []);',
      },
    ],
  },
  {
    id: 'ht-q16',
    topicId: 'week-1/hoisting-tdz',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'hoist-classifier',
    learningObjective: 'Classify JavaScript statement shapes by their hoisting readiness',
    prompt:
      'Write `getPreInitBehavior(kind)` returning `"callable"` for `"function-declaration"`, `"undefined"` for `"var"`, and `"ReferenceError"` for `"let"`, `"const"`, `"class"`, or `"function-expression-const"`. Throw an `Error` for any unknown kind.',
    requirements: [
      'Return `"callable"` for `"function-declaration"`.',
      'Return `"undefined"` for `"var"`.',
      'Return `"ReferenceError"` for `"let"`, `"const"`, `"class"`, and `"function-expression-const"`.',
      'Throw an `Error` for unknown strings.',
    ],
    examples: [
      { input: 'getPreInitBehavior("function-declaration")', output: '"callable"' },
      { input: 'getPreInitBehavior("const")', output: '"ReferenceError"' },
    ],
    starterCode: `function getPreInitBehavior(kind) {
  // Return pre-initialization behavior by declaration type
}`,
    explanation:
      'Only `function` declarations are callable right after Creation Phase; `var` gives `undefined`; `let`, `const`, and `class` all stay in TDZ (`ReferenceError`).',
    hints: ['Use a clean lookup map (`Record`) instead of fragile branches.'],
    testCases: [
      {
        id: 'ht-code2-1',
        description: 'handles all standard declaration types',
        assertionCode:
          'assert.equal(getPreInitBehavior("function-declaration"), "callable"); assert.equal(getPreInitBehavior("var"), "undefined"); assert.equal(getPreInitBehavior("let"), "ReferenceError"); assert.equal(getPreInitBehavior("class"), "ReferenceError"); assert.equal(getPreInitBehavior("function-expression-const"), "ReferenceError");',
      },
      {
        id: 'ht-code2-2',
        description: 'throws on unknown declaration kind',
        assertionCode: 'assert.throws(() => getPreInitBehavior("import-magic"));',
      },
    ],
  },
];
