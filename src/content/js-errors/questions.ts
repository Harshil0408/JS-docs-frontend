import type { PracticeQuestion } from '@/content/types';

export const jsErrorsQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-errors/built-in-errors-try-catch (5 questions)
  // =========================================================================
  {
    id: 'err-tc-q1',
    topicId: 'js-errors/built-in-errors-try-catch',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'built-in-error-classes',
    learningObjective: 'Match common JavaScript runtime mistakes (`ReferenceError`, `TypeError`, `RangeError`, `SyntaxError`) accurately.',
    prompt:
      'Which built-in Error type does JavaScript throw when code tries calling `null.trim()` or `(42)()`?',
    options: [
      '`TypeError` — operand has the wrong runtime type for property lookup or call',
      '`ReferenceError` — variable name does not exist in scope',
      '`SyntaxError` — invalid source text token before execution',
      '`RangeError` — numeric argument outside permitted bounds',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`TypeError` fires whenever a value’s type cannot perform the requested operation (`null.foo`, calling a non-function, reassigning a `const`).',
      '`ReferenceError` fires ONLY when reading an undeclared variable or accessing a TDZ `let`/`const` early.',
      '`SyntaxError` catches malformed JS source (like `JSON.parse("{bad")` or invalid brackets) before execution or during parse.',
      '`RangeError` covers invalid numeric bounds (like `new Array(-1)`, `(1.5).toFixed(200)`, or Call Stack overflow).',
    ],
    explanation:
      'Recognizing `TypeError` (wrong type / `null`), `ReferenceError` (missing/TDZ variable), `RangeError` (bad numeric bounds/overflow), and `SyntaxError` (bad grammar / bad JSON) points you straight to the root bug.',
    hints: ['Compare invalid `null.trim()` runtime value type vs an undeclared identifier.'],
    lessonSectionHint: 'Built-In Error Types',
  },
  {
    id: 'err-tc-q2',
    topicId: 'js-errors/built-in-errors-try-catch',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'finally-runs-even-on-return',
    learningObjective: 'Trace how `finally` executes unconditionally even after `return` or `catch`.',
    prompt: 'Notice `finally` runs whether `try` succeeds OR catches an error — what logs here?',
    codeSnippet: `const log = [];
function load() {
  try {
    log.push("try");
    return "done";
  } finally {
    log.push("finally");
  }
}
const res = load();
console.log(res, log.join("->"));`,
    options: [
      'done try->finally',
      'done try',
      'finally try->finally',
      'ReferenceError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Before `load()` actually hands `"done"` back to the caller, `finally` ALWAYS executes cleanup (`try->finally`) and preserves `return "done"`!',
      '`finally` runs BEFORE returning `"done"` even with an early `return` inside `try`.',
      'Notice putting a `return` directly INSIDE `finally` would override `"done"`, which this code avoids.',
      '`try / finally` with zero `catch` is completely valid syntax for resource cleanup.',
    ],
    executionSequence: [
      '`try` pushes `"try"` and evaluates `return "done"` (pauses return pending `finally`).',
      '`finally` pushes `"finally"` before completing return `"done"`.',
      'Logs `"done"` and `"try->finally"`.',
    ],
    explanation:
      'Use `finally` for guaranteed teardown (`hideSpinner()`, `lock = false`, closing handles) that must run whether code succeeds, returns early, or throws — and avoid placing `return` inside `finally`!',
    hints: ['Does an early `return` inside `try` skip the `finally` block?'],
    lessonSectionHint: 'try / catch / finally Control Flow',
  },
  {
    id: 'err-tc-q3',
    topicId: 'js-errors/built-in-errors-try-catch',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'try-catch-misses-async-callbacks',
    learningObjective: 'Know why synchronous `try/catch` cannot catch errors thrown inside async `setTimeout` callbacks.',
    prompt:
      'Why does wrapping `setTimeout(() => { throw new Error("boom"); }, 10)` inside a `try { ... } catch (err)` NOT catch `"boom"`?',
    options: [
      'Because `try/catch` already exited synchronously before `setTimeout`’s callback runs later on an empty Call Stack in a future event-loop turn',
      '`try/catch` ignores `new Error` instances specifically',
      '`setTimeout` converts errors into `false` automatically',
      'Arrow functions never propagate errors inside `try`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`setTimeout` only schedules the timer callback synchronously and returns right away; when the callback later runs, the outer `try/catch` frame has popped off the Call Stack! Wrap `try/catch` INSIDE the callback (or use `async/await`!).',
      '`try/catch` catches synchronous errors of any type inside its active stack frames.',
      'Uncaught callback errors bubble to global error handlers.',
      'Sync arrow functions inside `try` propagate exceptions normally.',
    ],
    explanation:
      'Synchronous `try/catch` catches only errors thrown while execution is still inside that `try` stack — place `try/catch` INSIDE deferred callbacks or `await` Promises directly inside `async` functions.',
    hints: ['Check what is on the Call Stack 10ms later when the timer callback fires!'],
    lessonSectionHint: 'Sync try/catch vs Deferred Callbacks',
  },
  {
    id: 'err-tc-q4',
    topicId: 'js-errors/built-in-errors-try-catch',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'swallowed-catch-and-flag-reset',
    learningObjective: 'Fix a bug that swallows JSON parse failures into `{}` silently and forgets cleanup in `finally`.',
    prompt:
      'Fix `parseUserPayload(rawJson, state)`: when `JSON.parse` fails, set `state.lastError = err.message` and return `null` (NEVER swallow silently into `{}`!), AND guarantee `state.loading = false` ALWAYS runs in `finally`!',
    codeSnippet: `function parseUserPayload(rawJson, state) {
  state.loading = true;
  try {
    const data = JSON.parse(rawJson);
    state.loading = false;
    return data;
  } catch (err) {
    return {};
  }
}`,
    starterCode: `function parseUserPayload(rawJson, state) {
  state.loading = true;
  try {
    const data = JSON.parse(rawJson);
    state.loading = false;
    return data;
  } catch (err) {
    return {};
  }
}`,
    requirements: [
      'On invalid JSON, store `state.lastError = err.message` (do not swallow silently!) and return `null`.',
      'Guarantee `state.loading = false` in `finally` regardless of success or error.',
    ],
    examples: [
      { input: 'parseUserPayload("bad json", state)', output: 'returns null, state.loading === false, state.lastError non-empty' },
    ],
    hints: ['Move `state.loading = false` into `finally { ... }`, record `state.lastError = err instanceof Error ? err.message : String(err);` in `catch`, and return `null`.'],
    testCases: [
      {
        id: 'tc-err-tc-parse',
        description: 'Records error message cleanly, returns null on failure, and clears loading via finally',
        assertionCode: `
const s1 = { loading: false, lastError: null };
const ok = parseUserPayload('{"name":"Ira"}', s1);
if (!ok || ok.name !== "Ira" || s1.loading !== false) throw new Error("Valid JSON parse failed");
const s2 = { loading: false, lastError: null };
const bad = parseUserPayload("{broken", s2);
if (bad !== null || s2.loading !== false || !s2.lastError) throw new Error("Failed error recording or loading cleanup");`,
      },
    ],
    referenceSolution: `function parseUserPayload(rawJson, state) {
  state.loading = true;
  state.lastError = null;
  try {
    return JSON.parse(rawJson);
  } catch (err) {
    state.lastError = err instanceof Error ? err.message : String(err);
    return null;
  } finally {
    state.loading = false;
  }
}`,
    solutionWalkthrough: [
      'Move `state.loading = false` to `finally` so every exit path resets loading cleanly.',
      'In `catch`, surface the failure reason onto `state.lastError` and return `null` cleanly instead of misleading `{}`.',
    ],
    explanation:
      'Silent `catch {}` blocks mask corruption bugs. Record actionable failure diagnostics (`err.message`) and clean up flags inside `finally`.',
    lessonSectionHint: 'Avoiding Empty Catch Blocks & Using finally',
  },
  {
    id: 'err-tc-q5',
    topicId: 'js-errors/built-in-errors-try-catch',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'throw-error-objects-not-strings',
    learningObjective: 'Always throw `Error` instances instead of raw string primitives.',
    prompt:
      'Why should you write `throw new Error("Invalid token")` rather than `throw "Invalid token"`?',
    options: [
      '`new Error(...)` captures a clean `.message`, `.name`, and `.stack` trace pointing to the failing line, whereas raw strings lose stack diagnostics and break `err instanceof Error` checks',
      'Throwing raw strings fails with a JavaScript `SyntaxError` immediately',
      'Strings cannot be caught by `catch (err)` blocks',
      '`new Error()` automatically prevents the exception from unwinding the Call Stack',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Technically `throw` accepts any expression in JS, yet throwing raw strings forfeits `.stack` traces and `.message` consistency (`err?.message` turns `undefined`!). Always throw `Error` subclasses.',
      'JavaScript allows `throw "str"` syntactically even though it is bad engineering practice.',
      '`catch (err)` receives whatever value was thrown.',
      '`new Error()` unwinds identically while carrying full diagnostic stack frames.',
    ],
    explanation:
      'Always `throw new Error(...)` (or a specific subclass like `RangeError` / custom `AppError`) so loggers and catch handlers receive structured `.message`, `.name`, and `.stack`!',
    hints: ['What properties exist on `err` inside `catch (err)` when someone threw a bare string `"oops"`?'],
    lessonSectionHint: 'Throwing Error Objects With Stack Traces',
  },

  // =========================================================================
  // 2. js-errors/custom-errors-cause-propagation (5 questions)
  // =========================================================================
  {
    id: 'err-cust-q1',
    topicId: 'js-errors/custom-errors-cause-propagation',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'custom-error-subclass-name',
    learningObjective: 'Build custom Error subclasses keeping `.name`, `.message`, and `instanceof` clean.',
    prompt:
      'When defining `class ValidationError extends Error`, why is setting `this.name = "ValidationError"` (or `this.name = new.target.name`) AND calling `super(message, options)` helpful?',
    options: [
      '`super(message, options)` sets `.message`, `.stack`, and optional `.cause`, while overriding `.name` ensures logs show `"ValidationError: ..."` instead of generic `"Error: ..."`',
      '`Error` subclasses cannot expose `instanceof` checks unless `this.name` matches the file name',
      'Calling `super()` is optional when extending `Error` in ES2015 classes',
      'Custom subclasses must call `throw this` inside their constructor',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'By default `Error.prototype.name` is `"Error"`, so explicit `this.name = "ValidationError"` makes stack logs and telemetry group by domain error cleanly alongside structured fields (`this.field = field`)!',
      '`instanceof ValidationError` works from prototype inheritance automatically; `.name` improves serialized log text.',
      'Subclasses MUST call `super(...)` before accessing `this` (`ReferenceError` otherwise).',
      'Throw at failure sites (`throw new ValidationError(...)`), never inside the error constructor itself.',
    ],
    explanation:
      'Domain Error classes (`HttpError`, `ValidationError`) attach structured metadata (`status`, `field`) cleanly checked with `err instanceof ValidationError`.',
    hints: ['What does `err.name` default to on `class CustomError extends Error` if omitted?'],
    lessonSectionHint: 'Extending Error Cleanly',
  },
  {
    id: 'err-cust-q2',
    topicId: 'js-errors/custom-errors-cause-propagation',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'es2022-error-cause-chain',
    learningObjective: 'Trace ES2022 `new Error(msg, { cause })` preserving low-level root exceptions across layers.',
    prompt: 'What does catching and rethrowing with ES2022 `{ cause }` retain?',
    codeSnippet: `class ConfigError extends Error {
  constructor(msg, options) {
    super(msg, options);
    this.name = "ConfigError";
  }
}
try {
  try { JSON.parse("{bad"); } catch (rawErr) {
    throw new ConfigError("Bad settings", { cause: rawErr });
  }
} catch (outer) {
  console.log(outer.name, outer.cause instanceof SyntaxError);
}`,
    options: [
      'ConfigError true',
      'SyntaxError false',
      'ConfigError false',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Passing `{ cause: rawErr }` into `super(msg, options)` links the original `SyntaxError` on `outer.cause`, giving callers a high-level `ConfigError` WITHOUT losing the original root stack/reason!',
      'Outer catch receives `ConfigError` with `.cause` referencing original `SyntaxError`.',
      '`outer.cause` retains the original `SyntaxError` instance (`true`).',
      'ES2022 standard `Error(msg, { cause })` forwards `{ cause }` cleanly through `super()`.',
    ],
    executionSequence: [
      'Inner `JSON.parse("{bad")` throws `SyntaxError`.',
      'Inner `catch` wraps into `new ConfigError("Bad settings", { cause: rawErr })`.',
      'Outer `catch` verifies `outer.name === "ConfigError"` and `outer.cause instanceof SyntaxError` (`true`).',
    ],
    explanation:
      'When wrapping low-level exceptions (`SyntaxError`, network timeouts) at domain boundaries, ALWAYS pass `{ cause: err }` so DevTools and production logs preserve the entire failure chain!',
    hints: ['Notice `super(msg, options)` forwards ES2022 `{ cause }` automatically!'],
    lessonSectionHint: 'Chaining Root Context With Error({ cause })',
  },
  {
    id: 'err-cust-q3',
    topicId: 'js-errors/custom-errors-cause-propagation',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'catch-only-what-you-can-handle',
    learningObjective: 'Re-throw unexpected errors cleanly instead of catching bugs too broadly.',
    prompt:
      'In a `parseOrderFile()` helper, why should a `catch (err)` handler check `if (err instanceof ValidationError)` and **re-throw** any unknown errors (`throw err;`)?',
    options: [
      'So expected business validation failures are handled gracefully without accidentally swallowing genuine developer bugs (`ReferenceError`, `TypeError`) inside overly broad `catch` blocks',
      'Because JavaScript forbids catching `TypeError` inside helper functions',
      'Because re-throwing converts `TypeError` into `null` automatically',
      'Because `throw err;` avoids unwinding to outer callers',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'JavaScript’s `catch (err)` catches EVERYTHING thrown inside `try`. Inspecting `err instanceof MyExpectedError` and re-throwing unknown errors preserves clean bug reporting at your top boundary!',
      'JS catches any exception; selective re-throwing is good boundary hygiene.',
      '`throw err;` propagates the exact untouched error object and stack trace.',
      'Re-throwing intentionally bubbles to outer error boundaries.',
    ],
    explanation:
      'Catch errors ONLY where you know how to recover or translate them into domain results — re-throw unexpected exceptions untouched (`throw err`).',
    hints: ['What happens if a typo like `confg.x` throws `ReferenceError` inside a blanket `catch` that returns `null`?'],
    lessonSectionHint: 'Selective Handling vs Re-Throwing',
  },
  {
    id: 'err-cust-q4',
    topicId: 'js-errors/custom-errors-cause-propagation',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'http-error-cause-wrapper',
    learningObjective: 'Implement a custom `StorageParseError` wrapping low-level `SyntaxError` via `{ cause }`.',
    prompt:
      'Define `class StorageParseError extends Error` (setting `this.name = "StorageParseError"` and `this.storageKey = key`, forwarding `{ cause }`) and write `loadJsonSetting(key, rawText)` that parses `rawText` with `JSON.parse`: on failure, wrap the underlying error into `new StorageParseError("Invalid setting for " + key, key, { cause: err })` and throw it.',
    starterCode: `class StorageParseError extends Error {
  // Accept (message, key, options) -> set name and storageKey
}

function loadJsonSetting(key, rawText) {
  // Parse rawText with JSON.parse; rethrow wrapped StorageParseError with { cause } on error
}`,
    requirements: [
      '`StorageParseError` extends `Error`, forwards `options` (`{ cause }`) to `super(message, options)`, sets `this.name = "StorageParseError"`, and exposes `this.storageKey = key`.',
      '`loadJsonSetting` returns parsed data on valid JSON and throws `StorageParseError` preserving `.cause` on malformed JSON.',
    ],
    examples: [
      { input: 'loadJsonSetting("prefs", "{bad")', output: 'throws StorageParseError with .storageKey === "prefs" & .cause' },
    ],
    hints: ['Inside `constructor(message, key, options)`: call `super(message, options); this.name = "StorageParseError"; this.storageKey = key;`.'],
    testCases: [
      {
        id: 'tc-err-cust-wrapper',
        description: 'Returns parsed object on valid input and wraps invalid JSON with cause',
        assertionCode: `
const ok = loadJsonSetting("theme", '{"mode":"dark"}');
if (!ok || ok.mode !== "dark") throw new Error("Expected parsed object");
let caught = null;
try {
  loadJsonSetting("theme", "{oops");
} catch (err) {
  caught = err;
}
if (!(caught instanceof StorageParseError) || caught.name !== "StorageParseError" || caught.storageKey !== "theme" || !(caught.cause instanceof SyntaxError)) {
  throw new Error("Custom error or cause chain missing");
}`,
      },
    ],
    referenceSolution: `class StorageParseError extends Error {
  constructor(message, key, options) {
    super(message, options);
    this.name = "StorageParseError";
    this.storageKey = key;
  }
}

function loadJsonSetting(key, rawText) {
  try {
    return JSON.parse(rawText);
  } catch (err) {
    throw new StorageParseError("Invalid setting for " + key, key, { cause: err });
  }
}`,
    solutionWalkthrough: [
      'Forward `options` into `super(message, options)` so native `.cause` wiring works identically to `Error`.',
      'Catch JSON failure, wrap into domain-specific `StorageParseError`, and keep the original `SyntaxError` linked on `.cause`.',
    ],
    explanation:
      'Custom Error subclasses paired with `{ cause }` give high-level UI handlers exact context (`storageKey`) while preserving low-level engine debugging evidence.',
    lessonSectionHint: 'Extending Error + Error({ cause })',
  },
  {
    id: 'err-cust-q5',
    topicId: 'js-errors/custom-errors-cause-propagation',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'validation-vs-exceptions-boundary',
    learningObjective: 'Choose cleanly between structured Result `{ ok, error }` vs throwing `Error` exceptions.',
    prompt:
      'When validating routine user form input (e.g. checking if a typed email contains `@`) vs hitting an unexpected infrastructure violation (`missing environment variable`, `corrupt database token`), which error strategy keeps caller code cleanest?',
    options: [
      'Return structured `{ ok: false, errors }` results for expected routine input validation, and reserve `throw` exceptions for unexpected failures or broken preconditions',
      'Throw exceptions for every empty input keystroke inside form validation loops',
      'Ignore missing environment secrets silently and return `0`',
      'Convert all exceptions into alert strings before throwing',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Returning `{ ok: true, data } | { ok: false, message }` turns expected validation failures into explicit typed flow control without `try/catch` clutter, while `throw` aborts broken invariants immediately!',
      'Using exceptions for normal user typing checks scatters ugly `try/catch` boilerplate across UI code.',
      'Failing loudly on missing critical config avoids silent production corruption.',
      'Throwing raw alert strings destroys stack diagnostic power.',
    ],
    explanation:
      'Great API boundaries distinguish **expected domain rejections** (often structured `{ ok, error }` objects) from **exceptional runtime failures** (`throw new CustomError(..., { cause })`).',
    hints: ['Is an empty form input an exceptional crash or a normal expected user state?'],
    lessonSectionHint: 'Structured Results vs Throwing Exceptions',
  },
];
