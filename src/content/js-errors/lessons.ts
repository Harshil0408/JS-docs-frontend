import type { TopicContentBundle } from '@/content/types';
import { jsErrorsQuestions } from '@/content/js-errors/questions';

export const JS_ERRORS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-errors/built-in-errors-try-catch',
    guide: {
      sectionHeadings: {
        intro: 'Catching Runtime Failures Cleanly With Built-In Errors & `try / catch / finally`',
        internals: 'Error Subtypes, Sync Stack Unwinding & Why `finally` Guarantees Cleanup',
      },
      officialDefinition: {
        definition:
          'ECMAScript signals exceptional failures by throwing `Error` instances (`TypeError`, `ReferenceError`, `RangeError`, `SyntaxError`, `URIError`) that unwind synchronous Call Stack frames until matched by an enclosing `try { ... } catch (err) { ... }` block, executing optional `finally { ... }` unconditionally.',
        simpleExplanation:
          'When `JSON.parse()` sees bad input or a runtime check fails, JavaScript throws an `Error` carrying `.name`, `.message`, and `.stack`. Wrapping risky calls in `try/catch/finally` lets you recover gracefully and clean up resources like loading flags.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`TypeError` / `ReferenceError` / `RangeError` / `SyntaxError`',
          explanation:
            '`TypeError`: wrong type (`null.x`); `ReferenceError`: undeclared or TDZ binding; `RangeError`: bad bounds / stack overflow; `SyntaxError`: unparseable grammar or bad JSON.',
        },
        {
          term: '`finally` Cleanup Guarantee',
          explanation:
            'Always runs right after `try` or `catch` completes — EVEN when `try` executes an early `return` statement!',
        },
      ],
      basicSyntax: {
        title: 'Safe Parsing & Guaranteed Cleanup Using try / catch / finally',
        code: `function safeParse(raw, tracker) {
  tracker.busy = true;
  try {
    return JSON.parse(raw);
  } catch (err) {
    tracker.lastError = err instanceof Error ? err.message : String(err);
    return null;
  } finally {
    tracker.busy = false; // Runs EVEN right before return JSON.parse(raw)!
  }
}

const status = { busy: false, lastError: null };
console.log(safeParse("{oops", status), "| busy:", status.busy, "| err:", Boolean(status.lastError));`,
        output: 'null | busy: false | err: true',
        parts: [
          { token: 'try { return JSON.parse(raw); }', meaning: 'Attempts risky operation cleanly.' },
          { token: 'catch (err)', meaning: 'Captures diagnostics explicitly instead of swallowing silently into `{}`.' },
          { token: 'finally { tracker.busy = false; }', meaning: 'Guarantees `tracker.busy` resets regardless of return or throw.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Always pass `Error` instances (`throw new Error("...")`), never bare strings.',
          'Remember synchronous `try/catch` catches errors on the active Call Stack — NOT inside future `setTimeout` callbacks.',
        ],
        newSyntax: ['try { ... } catch (err) { ... } finally { ... }'],
        starterExplanation:
          'Handle bad inputs cleanly inside `catch`, preserve meaningful messages, and isolate cleanup flags inside `finally`.',
        expectedTask: 'Return clean parsed values or safe fallbacks without leaving broken loading states or masked errors.',
      },
      problemSolved:
        'Swallowing exceptions in empty `catch (e) {}` hides real bugs, forgetting `finally` leaves spinners stuck on error paths, and throwing plain strings destroys stack traces.',
      understanding: [
        '**Watch `try/catch` vs `setTimeout` callbacks:** Synchronous `try { setTimeout(() => { throw ... }); } catch {}` finishes BEFORE the timer runs, leaving the future callback completely uncaught unless wrapped INSIDE the callback or handled via Promises/async-await.',
        '**Don’t put `return` inside `finally`:** A `return` statement inside `finally` silently discards any error or return value coming from `try` or `catch`!',
      ],
      howItWorks: [
        'When `throw expr` fires, the engine aborts normal control flow, walks up active Call Stack frames checking exception handler tables until entering the nearest `catch (err)`, and runs `finally` blocks along every exited `try` statement.',
      ],
      practicalExamples: [
        {
          title: 'Distinguishing runtime error types dynamically',
          level: 'practical',
          context:
            'Classify incoming exceptions reliably using `.name` and `instanceof`.',
          code: `function runSafely(fn) {
  try {
    return { ok: true, value: fn() };
  } catch (err) {
    return {
      ok: false,
      errorName: err instanceof Error ? err.name : "UnknownError",
    };
  }
}

console.log(runSafely(() => JSON.parse("{bad")).errorName);
console.log(runSafely(() => new Array(-1)).errorName);`,
          output: 'SyntaxError\nRangeError',
          explanation:
            'Classifying `SyntaxError`, `RangeError`, and `TypeError` clarifies recovery strategies without blind string matching.',
        },
      ],
      commonMistakes: [
        {
          title: 'Swallowing errors silently in an empty `catch` block (`catch {}`)',
          brokenCode: `function readCache(raw) {
  try { return JSON.parse(raw); } catch (e) { return {}; }
}`,
          explanation: 'Returning `{}` silently masks corrupted payloads or bugs, making production debugging impossible.',
          fix: 'Log or surface diagnostics cleanly (`onError(err)`) and return an explicit failure signal or re-throw.',
          fixedCode: `function readCache(raw, onError) {
  try {
    return JSON.parse(raw);
  } catch (err) {
    if (typeof onError === "function") onError(err);
    return null;
  }
}`,
          whyFixWorks: 'Caller receives unambiguous `null` while diagnostic callback sees the exact error.',
        },
      ],
      thingsWorthRemembering: [
        'Always `throw new Error(...)` so `.stack` traces and `.message` remain intact.',
        'Put cleanup flags (`loading = false`) inside `finally` without adding `return` inside `finally`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Control Flow and Error Handling (try...catch & Error)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling#exception_handling_statements',
          source: 'MDN',
          note: 'Built-in Error types, finally execution semantics, and throwing Error objects.',
        },
      ],
      relatedTopicIds: [
        'js-errors/custom-errors-cause-propagation',
        'week-1/call-stack',
      ],
    },
    questions: jsErrorsQuestions.filter(
      (q) => q.topicId === 'js-errors/built-in-errors-try-catch'
    ),
  },
  {
    topicId: 'js-errors/custom-errors-cause-propagation',
    guide: {
      sectionHeadings: {
        intro: 'Custom Domain Errors, ES2022 `{ cause }` Chains & Clean Error Boundaries',
        internals: 'Extending `Error`, Selective Re-Throwing & Structured `{ ok, error }` vs `throw`',
      },
      officialDefinition: {
        definition:
          'Custom error classes extend built-in `Error` (`super(message, { cause })`, updating `this.name`) to attach structured metadata (`status`, `field`) and preserve wrapped lower-level failures via ES2022 **`Error.prototype.cause`**, enabling outer catch boundaries to distinguish expected domain errors cleanly.',
        simpleExplanation:
          'Generic `Error("Something broke")` gives callers nothing structured to inspect. Custom classes (`HttpError`, `ValidationError`) paired with `{ cause: originalErr }` let your app handle user/network errors gracefully without losing root stack traces.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`class CustomError extends Error`',
          explanation:
            'Always call `super(message, options)` first, set `this.name = this.constructor.name` (or explicit string), and attach domain fields like `.status` or `.field`.',
        },
        {
          term: 'ES2022 `{ cause }` Chaining',
          explanation:
            '`new Error("Checkout failed", { cause: rawErr })` preserves the full lower-level exception chain cleanly instead of hiding root failure diagnostics.',
        },
      ],
      basicSyntax: {
        title: 'Custom Domain Error With ES2022 `{ cause }` & Selective Re-Throw',
        code: `class ConfigError extends Error {
  constructor(message, key, options) {
    super(message, options);
    this.name = "ConfigError";
    this.key = key;
  }
}

try {
  try {
    JSON.parse("not-json");
  } catch (rawErr) {
    throw new ConfigError("Bad config", "settings", { cause: rawErr });
  }
} catch (err) {
  if (!(err instanceof ConfigError)) throw err; // Re-throw unexpected bugs!
  console.log(err.name, err.key, err.cause instanceof SyntaxError);
}`,
        output: 'ConfigError settings true',
        parts: [
          { token: 'super(message, options)', meaning: 'Wires native `.message`, `.stack`, and ES2022 `.cause`.' },
          { token: 'if (!(err instanceof ConfigError)) throw err;', meaning: 'Only handles known domain failures; unknown bugs propagate!' },
        ],
      },
      problemSolved:
        'Wrapping errors with `throw new Error("Load failed: " + err.message)` erases original stack frames and exception types, while overly broad `catch` blocks accidentally hide `TypeError` typos.',
      understanding: [
        '**Structured `{ ok, error }` vs Exceptions (`throw`):** Expected user scenarios (invalid email format, out-of-stock validation) often read cleanest as `{ ok: false, message }`; unexpected infrastructure failures (`missing token`, `broken JSON storage`) belong in `throw new CustomError(...)`.',
        '**Inspect nested `.cause` chains recursively when logging:** Walking `let cur = err; while (cur) { ...; cur = cur.cause; }` prints every layer from UI boundary down to raw socket/parse failure.',
      ],
      howItWorks: [
        'In ECMAScript 2022 (`InstallErrorCause`), passing `{ cause }` inside the `options` argument installs a non-enumerable `.cause` property on the `Error` instance, automatically printed by modern Node/Chrome DevTools stacks.',
      ],
      practicalExamples: [
        {
          title: 'HTTP response error wrapper carrying `.status` and root `.cause`',
          level: 'engineering',
          context:
            'Wrap low-level parser errors safely inside API service clients cleanly.',
          code: `class HttpResponseError extends Error {
  constructor(status, message, options) {
    super(message, options);
    this.name = "HttpResponseError";
    this.status = status;
  }
}

function handleApiText(status, rawBody) {
  if (status >= 400) {
    throw new HttpResponseError(status, "Server error status " + status);
  }
  try {
    return JSON.parse(rawBody);
  } catch (err) {
    throw new HttpResponseError(status, "Malformed JSON payload", { cause: err });
  }
}

try {
  handleApiText(200, "<html>");
} catch (err) {
  console.log(err.name, err.status, err.cause.name);
}`,
          output: 'HttpResponseError 200 SyntaxError',
          explanation:
            'Inspecting `.status` distinguishes HTTP errors from malformed 200 JSON responses while `.cause` preserves the `SyntaxError`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Forgetting `this.name` or wrapping errors without passing `{ cause: err }`',
          brokenCode: `class AuthError extends Error {}
try { runAuth(); } catch (err) {
  throw new AuthError("Failed: " + err.message); // Loses original stack & cause!
}`,
          explanation: '`new AuthError(...)` prints `"Error: ..."` by default and throws away original stack/subtype info.',
          fix: 'Assign `this.name = "AuthError"` and pass `options` (`{ cause: err }`) through `super(message, options)`.',
          fixedCode: `class AuthError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "AuthError";
  }
}`,
          whyFixWorks: 'Preserves full exception identity, readable `.name`, and root `.cause`.',
        },
      ],
      thingsWorthRemembering: [
        'Extend `Error`, forward `options` to `super(msg, options)`, and override `this.name`.',
        'Never catch errors too broadly without re-throwing unexpected error types.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Error.prototype.cause & Custom Error Subclasses',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause',
          source: 'MDN',
          note: 'ES2022 error chaining with cause and custom Error class construction.',
        },
      ],
      relatedTopicIds: [
        'js-errors/built-in-errors-try-catch',
        'week-2/constructors-classes-static',
      ],
    },
    questions: jsErrorsQuestions.filter(
      (q) => q.topicId === 'js-errors/custom-errors-cause-propagation'
    ),
  },
];
