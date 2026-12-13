import type { PracticeQuestion } from '@/content/types';

export const creationExecutionPhasesQuestions: PracticeQuestion[] = [
  {
    id: 'cep-q1',
    topicId: 'week-1/creation-execution-phases',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'creation-phase-memory',
    learningObjective: 'Identify what happens to `var` declarations during Creation Phase',
    prompt:
      'Before line 1 runs inside a Function Execution Context, how does the Creation Phase initialize a `var total = 50;` declaration?',
    explanation:
      'During the Creation Phase, JavaScript allocates memory for `var total` and initializes it to `undefined`. Assignment of `50` happens only during the Execution Phase.',
    hints: [
      'Remember the two-pass model: Creation allocates bindings first, Execution runs assignments.',
    ],
    options: [
      'It allocates `total` in the Variable Environment initialized to `undefined`',
      'It assigns `total = 50` immediately before line 1 begins',
      'It marks `total` as uninitialized in the Temporal Dead Zone',
      'It ignores `var total` until that exact line is reached',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `var` declarations are allocated and defaulted to `undefined` during Creation Phase.',
      'Expressions like `50` are only evaluated and assigned during Execution Phase.',
      'Only `let` and `const` stay uninitialized (TDZ) after Creation Phase.',
      'All variable and function declarations in scope are scanned during Creation Phase.',
    ],
  },
  {
    id: 'cep-q2',
    topicId: 'week-1/creation-execution-phases',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'function-declaration-phase',
    learningObjective: 'Contrast function declaration initialization with `var`',
    prompt:
      'Why can you invoke `function greet() { return "hi"; }` on line 1 even though its declaration appears on line 10?',
    explanation:
      'During Creation Phase, function declarations store the complete function object reference in memory right away, so they are callable before their line executes.',
    hints: [
      'Does a function declaration start as `undefined` during Creation Phase, or as a ready function object?',
    ],
    options: [
      'Creation Phase allocates the full function object binding before any line runs',
      'Execution Phase jumps ahead to line 10 and returns back automatically',
      '`function` declarations behave identically to `var` and start as `undefined`',
      'Strict mode auto-converts function declarations into arrow functions at compile time',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: function declarations are initialized with their full function value in Creation Phase.',
      'Execution flows line by line; declarations were already hoisted in Creation Phase.',
      'If they started as `undefined`, calling `greet()` on line 1 would throw `TypeError`.',
      'Strict mode does not convert function declarations into arrow functions.',
    ],
  },
  {
    id: 'cep-q3',
    topicId: 'week-1/creation-execution-phases',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'function-expression-phase',
    learningObjective: 'Distinguish function expression assignment phase behavior',
    prompt:
      'If you write `const run = function() { return 1; };`, what is the state of `run` during Creation Phase?',
    explanation:
      'Because `run` is declared with `const`, Creation Phase registers `run` as uninitialized (in TDZ). Assigning the function happens during Execution Phase.',
    hints: [
      'Look at the variable keyword (`const`) rather than the `function` keyword on the right side.',
    ],
    options: [
      '`run` is allocated in the Lexical Environment as `<uninitialized>` (TDZ)',
      '`run` is already callable before the `const` line executes',
      '`run` starts as `undefined` just like `var`',
      '`run` is skipped completely until Execution Phase reaches the line',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `const` binds `run` without a value during Creation Phase, triggering ReferenceError if touched early.',
      'Only function declarations—not function expressions assigned to `const`/`let`/`var`—are pre-initialized with the function object.',
      '`var` initializes to `undefined`; `const` and `let` remain uninitialized.',
      'All lexical bindings are registered during Creation Phase so shadowing is detected statically.',
    ],
  },
  {
    id: 'cep-q4',
    topicId: 'week-1/creation-execution-phases',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'phase-conflict-resolution',
    learningObjective: 'Understand identifier precedence when `var` and `function` share a name',
    prompt:
      'Inside one function scope, there is `function ping() { return 1; }` and `var ping = 2;`. Right after the Creation Phase (before line 1 executes), what value does `ping` hold?',
    explanation:
      'In Creation Phase, function declaration bindings initialize `ping` to the function; a duplicate `var ping` does not overwrite an already initialized binding until Execution Phase reaches `ping = 2`.',
    hints: [
      'Assignment `= 2` is Execution Phase work, not Creation Phase work.',
    ],
    options: [
      'The function object `ping` (assignment `= 2` waits for Execution Phase)',
      'The number `2` immediately',
      '`undefined`, because `var` erases the function binding',
      'SyntaxError before execution',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Creation Phase gives `ping` the function object, and `var ping` ignores re-declaring an existing binding until `= 2` executes.',
      '`= 2` is never evaluated in Creation Phase.',
      '`var` declarations do not overwrite an already-defined function binding during Creation Phase.',
      '`var` + `function` redeclaration is permitted in JS (unlike `let`/`const`).',
    ],
  },
  {
    id: 'cep-q5',
    topicId: 'week-1/creation-execution-phases',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'syntax-vs-creation',
    learningObjective: 'Distinguish early SyntaxError parsing errors from Execution errors',
    prompt:
      'If a function has valid top lines calling `console.log("start")` followed by `let x = ;` on line 8, why does `"start"` never print?',
    explanation:
      'Parsing happens before Creation Phase and Execution Phase begin. A malformed token causes an immediate SyntaxError before any context executes.',
    hints: [
      'Think about parsing/compiling versus Execution Context runtime phases.',
    ],
    options: [
      'Early syntax parsing rejects the script before the Global Execution Context begins running',
      'Creation Phase executes `console.log` backwards from line 8',
      'TDZ checks crash `console.log` even on unrelated lines',
      'JavaScript catches missing operands only after printing previous lines',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: JavaScript parses and validates grammar into an AST before entering Execution Phase.',
      'Execution Phase always starts top-to-bottom after parsing succeeds.',
      'TDZ only triggers when actually evaluating an uninitialized identifier.',
      'SyntaxErrors are early errors raised prior to execution.',
    ],
  },
  {
    id: 'cep-q6',
    topicId: 'week-1/creation-execution-phases',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'helper-ordering',
    learningObjective: 'Apply two-phase knowledge to organizing readable module code',
    prompt:
      'A senior engineer places high-level exported `initCheckout()` at the top of a file and places helper `function validateCart()` below it. A junior worries `initCheckout()` will fail because `validateCart` appears further down. Why does it work reliably?',
    explanation:
      'Both functions are `function` declarations registered during Creation Phase of the module, and `validateCart` isn’t even invoked until `initCheckout()` runs in Execution Phase.',
    hints: [
      'When are function declarations initialized relative to Execution Phase calls?',
    ],
    options: [
      'Creation Phase stores `validateCart`’s function object before `initCheckout()` runs in Execution Phase',
      'Modules execute bottom-to-top specifically for helper functions',
      'Exported functions postpone running until `DOMContentLoaded`',
      'Function declarations convert into global properties before parsing',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Creation Phase prepares every `function` declaration first, letting top-down readable files call helpers declared below.',
      'Modules execute top-to-bottom during Execution Phase.',
      'Calling a function runs whenever invoked, unrelated to DOM events.',
      'ES modules do not leak declarations to global `window`.',
    ],
  },
  {
    id: 'cep-q7',
    topicId: 'week-1/creation-execution-phases',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'dynamic-function-shadowing',
    learningObjective: 'Diagnose TDZ interactions caused by Creation Phase scanning inside functions',
    prompt:
      'You add debug logging `console.log(config)` at the very top of `bootApp()`, while another developer added `const config = loadLocalConfig()` near the bottom of `bootApp()`. Suddenly the top `console.log(config)` throws `ReferenceError` even though a global `config` exists. Why?',
    explanation:
      'Creation Phase of `bootApp()` registers the local `const config` as uninitialized throughout the entire function block, shadowing global `config` before line 1 runs.',
    hints: [
      'Does Creation Phase scan the whole body of `bootApp()`, or stop at `console.log(config)`?',
    ],
    options: [
      'Creation Phase binds local `const config` (uninitialized) for the whole function, shadowing the global `config` during Execution Phase line 1',
      '`const` removes the global variable whenever declared anywhere in a bundle',
      'Execution Phase refuses to read globals once a function has two or more statements',
      '`console.log` bypasses Lexical Environments',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: local `const config` exists from line 1 of `bootApp()` in TDZ, blocking fallback to global `config`.',
      '`const` creates a local binding; global `config` still exists outside `bootApp`.',
      'Statement count never restricts global lookup.',
      '`console.log` evaluates arguments through standard lexical lookup.',
    ],
  },
  {
    id: 'cep-q8',
    topicId: 'week-1/creation-execution-phases',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'var-before-assignment',
    learningObjective: 'Trace `var` reads before and after Execution Phase assignment',
    prompt: 'What does this script output?',
    codeSnippet: `console.log(statusText);
var statusText = "ready";
console.log(statusText);`,
    explanation:
      'Creation Phase sets `statusText` to `undefined`. Line 1 logs `undefined`, line 2 executes assignment `"ready"`, and line 3 logs `"ready"`.',
    hints: [
      'Separate Creation Phase allocation (`undefined`) from Execution Phase assignment (`"ready"`).',
    ],
    options: [
      'undefined then ready',
      'ready then ready',
      'ReferenceError on line 1',
      'undefined then undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Creation Phase initializes `var statusText = undefined`, then Execution Phase assigns `"ready"` on line 2.',
      'The value `"ready"` is not assigned until line 2 executes.',
      '`var` does not enter a Temporal Dead Zone; only `let`/`const` throw early.',
      'Line 2 mutates `statusText` to `"ready"` before line 3 runs.',
    ],
    executionSequence: [
      'Creation Phase allocates `statusText = undefined`.',
      'Execution Phase line 1 prints `undefined`.',
      'Line 2 assigns `"ready"` to `statusText`.',
      'Line 3 prints `"ready"`.',
    ],
  },
  {
    id: 'cep-q9',
    topicId: 'week-1/creation-execution-phases',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'decl-vs-var-order',
    learningObjective: 'Predict output when function declaration and `var` assignment interact',
    prompt: 'What is logged to the console?',
    codeSnippet: `console.log(typeof check);
var check = "done";
function check() {
  return true;
}
console.log(typeof check);`,
    explanation:
      'Creation Phase sets `check` to the function declaration (`typeof` is `"function"`). During Execution Phase, `check = "done"` overwrites it with a string (`"string"`).',
    hints: [
      'Remember `function` beats bare `var` in Creation Phase, and `var check = "done"` assigns during Execution Phase.',
    ],
    options: [
      'function then string',
      'undefined then function',
      'string then function',
      'function then function',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: line 1 sees the hoisted function (`"function"`), then line 2 reassigns `check = "done"` (`"string"`).',
      'Creation Phase prioritizes function declarations over uninitialized `var` bindings.',
      'Assignment `"done"` does not occur in Creation Phase.',
      'Line 2 overwrites `check` during Execution Phase even though `function check` sits below line 2.',
    ],
    executionSequence: [
      'Creation Phase creates `check` as `function check()`.',
      'Line 1 logs `typeof check` -> `"function"`.',
      'Line 2 executes `check = "done"`.',
      'Line 3 declaration was already processed in Creation Phase; line 6 logs `"string"`.',
    ],
  },
  {
    id: 'cep-q10',
    topicId: 'week-1/creation-execution-phases',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'call-before-decl',
    learningObjective: 'Verify Execution Phase order inside a hoisted function called early',
    prompt: 'What gets logged by this snippet?',
    codeSnippet: `var mode = "dev";
console.log(report());
var mode = "prod";
function report() {
  return mode;
}`,
    explanation:
      '`report` is callable on line 2 because of Creation Phase, and when invoked there `mode` has already become `"dev"` on line 1 (before line 3 changes it to `"prod"`).',
    hints: [
      'Trace each line chronologically in Execution Phase after Creation Phase finishes.',
    ],
    options: ['dev', 'prod', 'undefined', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: line 1 assigns `mode = "dev"`, line 2 calls `report()` which reads `"dev"`, then line 3 later changes `mode` to `"prod"`.',
      'Line 3 (`mode = "prod"`) has not run yet when `report()` executes on line 2.',
      'Line 1 assigned `"dev"` before `report()` ran.',
      '`report` is a function declaration, so calling it on line 2 succeeds.',
    ],
    executionSequence: [
      'Creation Phase sets `mode = undefined` and `report = function`.',
      'Execution Phase line 1 sets `mode = "dev"`.',
      'Line 2 calls `report()`, returning current `mode` (`"dev"`).',
      'Line 3 executes `mode = "prod"` after logging already completed.',
    ],
  },
  {
    id: 'cep-q11',
    topicId: 'week-1/creation-execution-phases',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'func-expr-typeerror',
    learningObjective: 'Distinguish TypeError (`undefined is not a function`) on `var` function expressions',
    prompt: 'What happens when this code runs?',
    codeSnippet: `try {
  console.log(build());
} catch (err) {
  console.log(err.name);
}
var build = function () {
  return "ok";
};`,
    explanation:
      'Creation Phase allocates `var build = undefined`. Calling `undefined()` inside the `try` block throws `TypeError`, which the `catch` block logs.',
    hints: [
      'Check whether `build` is a function declaration or a `var` function expression.',
    ],
    options: ['TypeError', 'ReferenceError', 'ok', 'undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `build` holds `undefined` during line 2, so invoking `build()` raises `TypeError` (not a function).',
      '`var` bindings are initialized to `undefined` rather than left in TDZ, so `ReferenceError` is not thrown.',
      'The function expression on line 6 isn’t assigned until line 6 executes.',
      '`build()` tries to call `undefined`, which throws rather than returning `undefined`.',
    ],
    executionSequence: [
      'Creation Phase sets `build = undefined`.',
      'Execution Phase enters `try` and evaluates `build()`.',
      'Invoking `undefined` throws `TypeError`.',
      '`catch (err)` logs `err.name` -> `"TypeError"`.',
    ],
  },
  {
    id: 'cep-q12',
    topicId: 'week-1/creation-execution-phases',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'var-expr-order',
    learningObjective: 'Diagnose why an early utility call fails when written as a `var` expression',
    prompt: 'Why does `start()` throw `TypeError: parseFlags is not a function`?',
    codeSnippet: `function start() {
  return parseFlags();
}
start();
var parseFlags = function () {
  return { beta: true };
};`,
    explanation:
      'On line 4 when `start()` executes, `var parseFlags` only holds `undefined` from Creation Phase; the function assignment sits on line 5.',
    hints: [
      'Compare when `start()` is invoked vs when `parseFlags` receives its function.',
    ],
    options: [
      '`start()` calls `parseFlags()` before Execution Phase reaches `var parseFlags = function ...`',
      '`var` variables are invisible inside `function start()`',
      'Returning an object literal is invalid inside function expressions',
      '`start()` itself was not hoisted in Creation Phase',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `parseFlags` starts as `undefined` in Creation Phase, so calling `start()` on line 4 calls `undefined()`.',
      'Global `var` bindings are accessible inside `start()`.',
      'Returning object literals works normally once assigned.',
      '`start` is a `function` declaration and was hoisted cleanly.',
    ],
  },
  {
    id: 'cep-q13',
    topicId: 'week-1/creation-execution-phases',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'early-const-init',
    learningObjective: 'Reorder declarations or convert expressions to fix phase initialization crashes',
    prompt:
      '`getConfig()` throws a `ReferenceError` or `TypeError` because `normalizePort` is accessed before initialization. Fix the code so `getConfig()` returns `{ host: "localhost", port: 8080 }`.',
    codeSnippet: `function getConfig() {
  const initialPort = normalizePort("8080");
  return { host: "localhost", port: initialPort };
}
const defaultEnv = getConfig();
const normalizePort = function (value) {
  return Number(value);
};`,
    starterCode: `function getConfig() {
  const initialPort = normalizePort("8080");
  return { host: "localhost", port: initialPort };
}
const defaultEnv = getConfig();
const normalizePort = function (value) {
  return Number(value);
};`,
    explanation:
      'Either converting `normalizePort` into a `function` declaration (initialized in Creation Phase) or moving its `const` definition above `getConfig()` resolves the TDZ crash.',
    hints: [
      '`defaultEnv = getConfig()` runs immediately before line 6 executes.',
      'Change `const normalizePort = function ...` to `function normalizePort(value) { ... }` or move it above `getConfig()`.',
    ],
    testCases: [
      {
        id: 'cep-fix-1',
        description: 'defaultEnv evaluates cleanly during top-level execution',
        assertionCode:
          'assert.deepEqual(defaultEnv, { host: "localhost", port: 8080 });',
      },
      {
        id: 'cep-fix-2',
        description: 'getConfig() works for direct calls as well',
        assertionCode:
          'assert.deepEqual(getConfig(), { host: "localhost", port: 8080 });',
      },
    ],
  },
  {
    id: 'cep-q14',
    topicId: 'week-1/creation-execution-phases',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'tdz-shadow-bug',
    learningObjective: 'Resolve a TDZ ReferenceError caused by same-named local declaration',
    prompt:
      '`applyTax(amount)` throws `ReferenceError` because local `const taxRate` shadows outer `taxRate` from the start of Creation Phase. Fix `applyTax` so it returns `amount * (1 + taxRate)` using the outer default (`0.1`) when no `extraRate` is provided, or `0.1 + extraRate` when provided.',
    codeSnippet: `const taxRate = 0.1;
function applyTax(amount, extraRate = 0) {
  const effective = taxRate + extraRate;
  const taxRate = effective;
  return amount * (1 + taxRate);
}`,
    starterCode: `const taxRate = 0.1;
function applyTax(amount, extraRate = 0) {
  const effective = taxRate + extraRate;
  const taxRate = effective;
  return amount * (1 + taxRate);
}`,
    explanation:
      'Naming the local variable `finalRate` instead of re-declaring `taxRate` allows `taxRate + extraRate` to resolve cleanly to the outer `taxRate`.',
    hints: [
      'Having `const taxRate = ...` anywhere inside `applyTax` puts `taxRate` in TDZ at the start of the function.',
    ],
    testCases: [
      {
        id: 'cep-fix2-1',
        description: 'computes tax with default rate',
        assertionCode: 'assert.equal(Math.round(applyTax(100)), 110);',
      },
      {
        id: 'cep-fix2-2',
        description: 'computes tax with extraRate added',
        assertionCode: 'assert.equal(Math.round(applyTax(100, 0.05)), 115);',
      },
    ],
  },
  {
    id: 'cep-q15',
    topicId: 'week-1/creation-execution-phases',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'phase-snapshot-model',
    learningObjective: 'Model Creation Phase binding defaults programmatically',
    prompt:
      'Implement `simulateCreationPhase(declarations)` which receives an array of `{ kind: "var" | "let" | "const" | "function", name: string }` items and returns an object mapping each `name` to its Creation Phase initial state: `"undefined"` for `"var"`, `"<uninitialized>"` for `"let"`/`"const"`, and `"<fn>"` for `"function"` (respecting `"function"` winning over a duplicate `"var"`).',
    requirements: [
      'Map `"var"` -> `"undefined"`, `"let"`/`"const"` -> `"<uninitialized>"`, `"function"` -> `"<fn>"`.',
      'If a `"function"` and `"var"` share the same name (in either order), the Creation Phase value must end up `"<fn>"`.',
      'Return a plain object of bindings.',
    ],
    examples: [
      {
        input:
          'simulateCreationPhase([{ kind: "var", name: "x" }, { kind: "let", name: "y" }, { kind: "function", name: "fn" }])',
        output: '{ x: "undefined", y: "<uninitialized>", fn: "<fn>" }',
      },
    ],
    starterCode: `function simulateCreationPhase(declarations) {
  // Your implementation here
}`,
    explanation:
      'In Creation Phase, `let` and `const` stay uninitialized, `var` starts as `undefined`, and `function` declarations store the function reference regardless of `var` order.',
    hints: [
      'Iterate declarations: assign `"<fn>"` unconditionally for `kind === "function"`, and for `"var"` only set `"undefined"` if `result[name]` is not already `"<fn>"`.',
    ],
    testCases: [
      {
        id: 'cep-code1-1',
        description: 'models basic var, let, const, and function creation bindings',
        assertionCode:
          'assert.deepEqual(simulateCreationPhase([{ kind: "var", name: "a" }, { kind: "let", name: "b" }, { kind: "const", name: "c" }, { kind: "function", name: "fn" }]), { a: "undefined", b: "<uninitialized>", c: "<uninitialized>", fn: "<fn>" });',
      },
      {
        id: 'cep-code1-2',
        description: 'keeps <fn> when var shares name before or after function',
        assertionCode:
          'assert.deepEqual(simulateCreationPhase([{ kind: "function", name: "x" }, { kind: "var", name: "x" }, { kind: "var", name: "y" }, { kind: "function", name: "y" }]), { x: "<fn>", y: "<fn>" });',
      },
    ],
  },
  {
    id: 'cep-q16',
    topicId: 'week-1/creation-execution-phases',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'safe-read-helper',
    learningObjective: 'Distinguish initialized vs uninitialized states in a mini environment lookup',
    prompt:
      'Implement `readBinding(env, name)` where `env` maps variable names to `{ initialized: boolean, value: unknown }`. If `name` does not exist or `initialized` is `false`, throw a `ReferenceError`. Otherwise return `entry.value`.',
    requirements: [
      'Use `Object.prototype.hasOwnProperty.call(env, name)` to check binding presence.',
      'Throw `ReferenceError` when missing or when `initialized === false` (simulating TDZ).',
      'Return `entry.value` (even if `entry.value` is `undefined`, `0`, or `false`) when `initialized === true`.',
    ],
    examples: [
      {
        input: 'readBinding({ a: { initialized: true, value: undefined } }, "a")',
        output: 'undefined',
      },
    ],
    starterCode: `function readBinding(env, name) {
  // Simulate Execution Phase identifier read
}`,
    explanation:
      'Reading a `var` initialized to `undefined` succeeds (`initialized: true`), whereas reading a TDZ `let`/`const` (`initialized: false`) throws `ReferenceError`.',
    hints: [
      'Check existence first, then check `!env[name].initialized`.',
    ],
    testCases: [
      {
        id: 'cep-code2-1',
        description: 'returns undefined for initialized var binding',
        assertionCode:
          'assert.equal(readBinding({ a: { initialized: true, value: undefined } }, "a"), undefined);',
      },
      {
        id: 'cep-code2-2',
        description: 'throws ReferenceError for uninitialized TDZ binding',
        assertionCode:
          'assert.throws(() => readBinding({ x: { initialized: false, value: undefined } }, "x"));',
      },
      {
        id: 'cep-code2-3',
        description: 'returns falsy initialized values like 0 accurately',
        assertionCode:
          'assert.equal(readBinding({ count: { initialized: true, value: 0 } }, "count"), 0);',
      },
    ],
  },
];
