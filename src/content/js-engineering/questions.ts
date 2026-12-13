import type { PracticeQuestion } from '@/content/types';

export const jsEngineeringQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-engineering/security-xss-prototype-pollution-eval (5 questions)
  // =========================================================================
  {
    id: 'eng-sec-q1',
    topicId: 'js-engineering/security-xss-prototype-pollution-eval',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'prototype-pollution-danger-keys',
    learningObjective: 'Recognize how dynamic bracket assignment (`obj[key] = val`) from JSON allows `__proto__` or `constructor.prototype` mutation if unguarded.',
    prompt:
      'Why is blindly writing `for (const [k, v] of Object.entries(untrusted)) target[k] = v;` or deep-merging unvalidated JSON objects dangerous in JavaScript?',
    options: [
      'A malicious JSON payload containing `"__proto__"` (or nested `"constructor": { "prototype": ... }`) can mutate `Object.prototype` across the ENTIRE runtime cleanly (**Prototype Pollution**)',
      'Because `target[k]` deletes built-in `Math` constants automatically',
      'Because `Object.entries()` throws on snake_case keys',
      'Because JSON keys overwrite local `const` variables in outer functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'In deep-merge helpers that blindly follow `key` strings without blocking `"__proto__"`, `"constructor"`, and `"prototype"`, attackers inject shared properties onto `Object.prototype` (bypassing auth flags like `user.isAdmin` cleanly if missing own keys)! Use `Object.hasOwn()`, block dangerous keys, or use `Map` / `Object.create(null)`.',
      '`target[k]` targets the object/prototype chain, not `Math`.',
      '`Object.entries` accepts any string key cleanly.',
      'Property writes never rebind local `const` declarations.',
    ],
    explanation:
      'Prevent **Prototype Pollution** by rejecting keys `"__proto__"`, `"constructor"`, and `"prototype"` during recursive object merges, verifying `Object.hasOwn`, or storing dynamic user keys inside `new Map()` / `Object.create(null)`.',
    hints: ['What shared global object sits behind `{}` lookups when `target["__proto__"]` is traversed by a naive deep merge?'],
    lessonSectionHint: 'Prototype Pollution & Null-Prototype / Map Guards',
  },
  {
    id: 'eng-sec-q2',
    topicId: 'js-engineering/security-xss-prototype-pollution-eval',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'never-eval-or-new-function-untrusted-strings',
    learningObjective: 'Know why `eval()`, `new Function()`, and string `setTimeout("...", ms)` break security and Content Security Policy (CSP).',
    prompt:
      'Why do security audits flag `eval(expr)` and `new Function("x", expr)` whenever `expr` touches external inputs?',
    options: [
      'Both parse and execute arbitrary JavaScript strings with full page/server privileges (Code Injection!) AND violate strict `script-src` Content Security Policies (`unsafe-eval`)',
      '`eval()` automatically turns synchronous loops into asynchronous callbacks',
      '`new Function()` sandboxes code safely away from `window` and `fetch`',
      '`eval()` runs 100x faster than `JSON.parse()` cleanly',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Both `eval()` AND `new Function()` compile strings into live JS code — `new Function()` still inherits full `globalThis`/`fetch`/DOM access cleanly (zero security sandbox!) and gets blocked by strict CSP!',
      '`eval()` runs synchronously and can leak secrets or destroy state.',
      'Myth busted: `new Function()` executes in global scope with full `globalThis`, `document`, `cookie`, and `fetch` access!',
      '`JSON.parse` is vastly faster AND strictly parses data, never executing code.',
    ],
    explanation:
      'Replace `eval`/`new Function` with `JSON.parse()` for data, `Map` / function lookup tables for dispatch (`ops[opName]`), or an explicit whitelisted math AST parser.',
    hints: ['Does `new Function("fetch(\'...\')")()` isolate untrusted strings from network/browser globals?'],
    lessonSectionHint: 'Code Injection: eval, new Function & String Timers',
  },
  {
    id: 'eng-sec-q3',
    topicId: 'js-engineering/security-xss-prototype-pollution-eval',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'block-prototype-pollution-keys-on-merge',
    learningObjective: 'Reject `"__proto__"`, `"constructor"`, and `"prototype"` during recursive object merging cleanly.',
    prompt:
      'Write a safe shallow-and-nested plain-object merge `safeMerge(target, source)`: only merge own enumerable string keys of `source` (using `Object.hasOwn(source, key)`), IGNORE keys `"__proto__"`, `"constructor"`, and `"prototype"`, and if both `target[key]` and `source[key]` are plain non-null non-array objects, recurse; otherwise copy primitives/arrays safely without leaking references via prototype keys.',
    starterCode: `function safeMerge(target, source) {
  // Recursively merge plain objects cleanly while blocking prototype pollution keys!
}`,
    requirements: [
      'Skip keys `"__proto__"`, `"constructor"`, and `"prototype"` strictly (checking via `Object.hasOwn(source, key)`).',
      'NEVER mutate `Object.prototype`!',
    ],
    examples: [
      { input: 'safeMerge({}, JSON.parse(\'{"__proto__":{"polluted":true},"ok":1}\'))', output: '{ ok: 1 } (and {}.polluted === undefined)' },
    ],
    hints: [
      'Use `const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);` before writing onto `target[key]`.',
      'Helper `isPlainObj(v)`: `v !== null && typeof v === "object" && !Array.isArray(v)`.',
    ],
    testCases: [
      {
        id: 'tc-eng-sec-proto-guard',
        description: 'Blocks __proto__, constructor, and prototype pollution while merging safe nested objects',
        assertionCode: `
const evil = JSON.parse('{"__proto__":{"pwned":true},"nested":{"constructor":{"prototype":{"pwn2":true}},"role":"user"}}');
const out = safeMerge({ nested: { active: true } }, evil);
if (({}).pwned !== undefined || ({}).pwn2 !== undefined) {
  throw new Error("Object.prototype got polluted!");
}
if (!out.nested || out.nested.active !== true || out.nested.role !== "user") {
  throw new Error("Safe merge properties broken: " + JSON.stringify(out));
}`,
      },
    ],
    referenceSolution: `function safeMerge(target, source) {
  const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);
  const isPlain = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  if (!isPlain(target) || !isPlain(source)) {
    return target;
  }
  for (const key of Object.keys(source)) {
    if (!Object.hasOwn(source, key) || BLOCKED.has(key)) {
      continue;
    }
    const val = source[key];
    if (isPlain(val)) {
      if (!isPlain(target[key]) || !Object.hasOwn(target, key)) {
        target[key] = {};
      }
      safeMerge(target[key], val);
    } else {
      target[key] = Array.isArray(val) ? [...val] : val;
    }
  }
  return target;
}`,
    solutionWalkthrough: [
      'Maintain an explicit blocklist for `"__proto__"`, `"constructor"`, and `"prototype"` cleanly.',
      'Check `Object.hasOwn(target, key)` cleanly before recursing so inherited `Object.prototype` properties aren’t accidentally mutated.',
    ],
    explanation:
      'Checking both own-property ownership (`Object.hasOwn`) and dangerous key names blocks prototype pollution completely inside utility mergers.',
    lessonSectionHint: 'Hardening Object Merges Against Pollution',
  },
  {
    id: 'eng-sec-q4',
    topicId: 'js-engineering/security-xss-prototype-pollution-eval',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'replace-dynamic-bracket-lookup-with-map-or-hasown',
    learningObjective: 'Fix a permission lookup returning `"function toString()"` truthy bypass when user sends `"toString"` as key!',
    prompt:
      'If an attacker picks role name `"toString"` or `"constructor"`, `PERMS[roleName]` looks up `Object.prototype.toString` (truthy!!) and passes `if (roleCheck)` checks! Fix `getPermissions(roleName)` using a `Map` (or `Object.hasOwn` / `Object.create(null)`) so ONLY explicit `"admin"` or `"viewer"` keys resolve permissions, returning `null` for everything else.',
    codeSnippet: `const PERMS = {
  admin: ["read", "write"],
  viewer: ["read"],
};
function getPermissions(roleName) {
  return PERMS[roleName] ?? null;
}`,
    starterCode: `const PERMS = {
  admin: ["read", "write"],
  viewer: ["read"],
};
function getPermissions(roleName) {
  return PERMS[roleName] ?? null;
}`,
    requirements: [
      'Return `["read", "write"]` (fresh/exact) for `"admin"`, `["read"]` for `"viewer"`, and `null` for `"toString"`, `"constructor"`, `"__proto__"`, etc.',
    ],
    examples: [
      { input: 'getPermissions("constructor")', output: 'null (NOT Function!)' },
    ],
    hints: ['Store `const PERMS = new Map([["admin", ["read", "write"]], ["viewer", ["read"]]]);` and read `PERMS.get(roleName) ?? null`.'],
    testCases: [
      {
        id: 'tc-eng-sec-safe-lookup',
        description: 'Rejects inherited Object.prototype keys like constructor and toString',
        assertionCode: `
if (JSON.stringify(getPermissions("admin")) !== '["read","write"]') throw new Error("admin lookup failed");
if (getPermissions("toString") !== null || getPermissions("constructor") !== null || getPermissions("__proto__") !== null) {
  throw new Error("Leaked prototype property on lookup!");
}`,
      },
    ],
    referenceSolution: `const PERMS = new Map([
  ["admin", ["read", "write"]],
  ["viewer", ["read"]],
]);
function getPermissions(roleName) {
  return PERMS.get(roleName) ?? null;
}`,
    solutionWalkthrough: [
      'Switch dynamic user-keyed dictionaries from plain `{}` to `new Map(...)` cleanly.',
      '`Map.prototype.get` NEVER walks `Object.prototype`, so `"toString"` and `"constructor"` always return `undefined` -> `null`.',
    ],
    explanation:
      'Switching untrusted string dictionaries from plain `{}` objects to **`Map`** (or `Object.hasOwn(obj, key)` checks) eliminates prototype lookup collisions permanently.',
    lessonSectionHint: 'Using Map to Avoid Inherited Prototype Key Collisions',
  },
  {
    id: 'eng-sec-q5',
    topicId: 'js-engineering/security-xss-prototype-pollution-eval',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'defense-in-depth-csp-httponly-sanitize',
    learningObjective: 'Combine client escaping, safe URL parsing, `HttpOnly` cookies, and server CSP rather than relying on one control.',
    prompt:
      'Why do security-focused frontend engineers combine `textContent` / safe DOM rendering, URL protocol validation (`https:`/`http:`), `HttpOnly` auth cookies, AND a strict Content Security Policy (CSP)?',
    options: [
      'Defense in depth: even if one layer (e.g., an outdated third-party script or rich-HTML sanitizer) fails, `HttpOnly` blocks cookie theft via `document.cookie` and CSP blocks unauthorized external/inline script execution cleanly',
      'CSP alone automatically sanitizes SQL queries on the backend',
      '`HttpOnly` lets inline scripts read passwords cleanly',
      'Defense in depth disables HTTPS encryption cleanly',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Every control covers different attack classes: `textContent`/safe URLs prevent XSS payloads cleanly; `HttpOnly` protects auth tokens even if script injection happened; strict CSP restricts untrusted script origins and `unsafe-eval`.',
      'CSP is a browser HTTP header restricting script/connect origins, NOT database SQL.',
      '`HttpOnly` strictly HIDES cookies from client JavaScript.',
      'All layers work best strictly OVER HTTPS.',
    ],
    explanation:
      'Never rely on frontend validation alone for authorization—enforce ownership on the backend server while protecting browser users via `textContent`, strict URL checks, `Map`/`Object.hasOwn`, `HttpOnly`, and CSP.',
    hints: ['What protects user sessions if an unexpected dependency introduces XSS despite careful `textContent` usage?'],
    lessonSectionHint: 'Defense in Depth: CSP, HttpOnly & Safe Sinks',
  },

  // =========================================================================
  // 2. js-engineering/debugging-devtools-breakpoints-profiling (5 questions)
  // =========================================================================
  {
    id: 'eng-dbg-q1',
    topicId: 'js-engineering/debugging-devtools-breakpoints-profiling',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'console-log-object-live-snapshot-vs-clone',
    learningObjective: 'Understand why `console.log(obj)` in browser DevTools sometimes shows mutated future properties lazily when expanded.',
    prompt:
      'You write `console.log(user); user.loggedIn = true;` and see `{ loggedIn: false }` collapsed in Chrome DevTools, yet clicking the arrow `>` to expand it suddenly shows `loggedIn: true`! Why?',
    options: [
      'DevTools displays a shallow preview at log time, then inspects live object heap memory lazily **when you click expand** (use `console.log(structuredClone(user))` or breakpoints to freeze snapshots cleanly!)',
      '`console.log` re-executes your function backward',
      'Objects turn immutable only after `console.log` runs',
      'Chrome DevTools caches logs from yesterday cleanly',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Because browsers pass an object reference lazily into the Inspector pane, clicking expand later inspects the mutated object! Freezing with `structuredClone(obj)` or setting a **debugger breakpoint** inspects exact moment-in-time state cleanly.',
      '`console.log` inspects references, never reruns code.',
      '`console.log` never freezes mutable objects.',
      'The tiny `i` info badge in Chrome DevTools explicitly warns: "This value was evaluated just now".',
    ],
    explanation:
      'Prefer DevTools breakpoints (inspecting Watch + Call Stack + Scope live) or `console.log(structuredClone(obj))` whenever diagnosing unexpected object mutations!',
    hints: ['When does the browser inspector actually read nested properties of a logged object reference?'],
    lessonSectionHint: 'Why Lazy DevTools Object Expansion Misleads You',
  },
  {
    id: 'eng-dbg-q2',
    topicId: 'js-engineering/debugging-devtools-breakpoints-profiling',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'conditional-breakpoints-and-logpoints',
    learningObjective: 'Debug bugs on item #482 of a loop efficiently using Conditional Breakpoints & Logpoints instead of clicking Continue 482 times.',
    prompt:
      'A discount loop processes 1,000 cart items, and ONLY item `sku === "X-99"` computes `NaN`. Which DevTools technique stops right on that exact item without changing source code?',
    options: [
      'Right-click the line gutter -> **Add conditional breakpoint** (`item.sku === "X-99" || Number.isNaN(total)`), or use a **Logpoint** without re-deploying `console.log`',
      'Click "Resume script execution" manually 999 times until reaching `"X-99"`',
      'Add `while (true) {}` inside production builds',
      'Disable JavaScript completely in browser settings',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Conditional breakpoints, exception-pause ("Pause on uncaught exceptions"), and Logpoints isolate rare loop/state edge cases in seconds without leaving stray `console.log` noise in commits!',
      'Manual Resume takes forever and easily skips right past the target frame.',
      'Infinite loops freeze the browser tab completely.',
      'Disabling JS stops all app execution.',
    ],
    explanation:
      'Master four DevTools breakpoints: Line breakpoints, **Conditional** breakpoints (`i === 482`), **Logpoints** (print without modifying source), and **DOM Breakpoints** ("Break on subtree modifications").',
    hints: ['Which breakpoint feature evaluates a JavaScript expression and pauses ONLY when truthy?'],
    lessonSectionHint: 'Conditional Breakpoints & Logpoints',
  },
  {
    id: 'eng-dbg-q3',
    topicId: 'js-engineering/debugging-devtools-breakpoints-profiling',
    type: 'scenario',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'source-maps-for-minified-production-stacks',
    learningObjective: 'Understand what Source Maps (`.js.map`) do for debugging bundled/minified code and privacy precautions.',
    prompt:
      'A production stack trace only shows `TypeError at bundle.min.js:1:48291`. How do **Source Maps** make debugging readable again—and why should teams consider keeping public `.js.map` files restricted or internal in sensitive commercial apps?',
    options: [
      'Source Maps translate minified `line:column` positions (`1:48291`) back to original source file paths, function names, and lines; publishing full `.map` files openly exposes original unminified source & comments to anyone inspecting Network requests',
      'Source Maps encrypt user API tokens inside cookies cleanly',
      'Browsers refuse to execute `.js` files cleanly unless a `.js.map` file is publicly downloadable',
      'Source Maps execute TypeScript types dynamically at runtime',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Debuggers map compressed coordinates back using VLQ mappings in `.js.map` cleanly! If proprietary code shouldn’t ship openly, generate hidden source maps (`hidden-source-map`) uploaded privately to your internal error tracker rather than served publicly.',
      'Source Maps are JSON mapping tables for debuggers, NOT cryptography.',
      'Browsers execute minified bundles smoothly without `.js.map`; DevTools simply falls back to unmapped lines unless maps exist.',
      'Source Maps assist stack traces and DevTools mapping, never runtime type checking.',
    ],
    explanation:
      'Generate source maps during builds so error stacks and profiler flamecharts map cleanly to real functions—and restrict public access if hiding internal source matters.',
    hints: ['What JSON file maps `bundle.min.js:1:48291` back to `src/utils/cart.js:42`?'],
    lessonSectionHint: 'Reading Source Maps & Production Stack Traces',
  },
  {
    id: 'eng-dbg-q4',
    topicId: 'js-engineering/debugging-devtools-breakpoints-profiling',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'reproducible-bug-assertion-invariant',
    learningObjective: 'Write explicit invariant / diagnostic checks that fail fast near bugs instead of propagating silent `NaN` downward.',
    prompt:
      'Write `assertValidNumber(value, label)` to prevent silent `NaN` propagation: if `typeof value !== "number" || !Number.isFinite(value)`, throw a descriptive `TypeError(\`Invalid numeric \${label}: got \${String(value)}\`)`; otherwise return `value` cleanly.',
    starterCode: `function assertValidNumber(value, label) {
  // Fail fast with clear context if value is NaN, Infinity, or not a number
}`,
    requirements: [
      'Reject non-numbers (`"12"`, `undefined`), `NaN`, and `Infinity` / `-Infinity` cleanly.',
      'Return valid finite numbers unchanged (`0` returns `0` cleanly!).',
    ],
    examples: [
      { input: 'assertValidNumber(0, "discount")', output: '0' },
      { input: 'assertValidNumber(NaN, "discount")', output: 'Throws TypeError("Invalid numeric discount: got NaN")' },
    ],
    hints: [
      'Use `if (typeof value !== "number" || !Number.isFinite(value)) throw new TypeError(\`Invalid numeric \${label}: got \${String(value)}\`); return value;`.',
    ],
    testCases: [
      {
        id: 'tc-eng-dbg-invariant',
        description: 'Accepts finite numbers including 0 and fails fast on NaN/Infinity/strings',
        assertionCode: `
if (assertValidNumber(0, "tax") !== 0) throw new Error("Rejected valid 0!");
let msg = "";
try { assertValidNumber(NaN, "subtotal"); } catch (e) { msg = e.message; }
if (!msg.includes("subtotal") || !msg.includes("NaN")) throw new Error("Missing context in error: " + msg);
let strBlocked = false;
try { assertValidNumber("10", "qty"); } catch { strBlocked = true; }
if (!strBlocked) throw new Error("String '10' must fail TypeError check!");`,
      },
    ],
    referenceSolution: `function assertValidNumber(value, label) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(\`Invalid numeric \${label}: got \${String(value)}\`);
  }
  return value;
}`,
    solutionWalkthrough: [
      'Check `typeof value !== "number"` alongside `!Number.isFinite(value)` cleanly (`Number.isFinite` catches `NaN`, `Infinity`, `-Infinity` simultaneously).',
      'Return `value` untouched so callers compose `const sub = assertValidNumber(x, "subtotal")` inline.',
    ],
    explanation:
      'Failing fast with contextual labels turns mysterious downstream `NaN` totals into crystal-clear stack traces pointing straight at the broken input boundary.',
    lessonSectionHint: 'Fail-Fast Assertions Near Bug Boundaries',
  },
  {
    id: 'eng-dbg-q5',
    topicId: 'js-engineering/debugging-devtools-breakpoints-profiling',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'bisect-and-minimal-reproduction',
    learningObjective: 'Diagnose complex bugs systematically via binary search (`git bisect` / minimal reproduction) instead of random guesswork.',
    prompt:
      'When a regression appears across 200 lines or 64 commits and the root cause isn’t obvious from stack traces, what systematic approach isolates the exact cause fastest?',
    options: [
      'Shrink inputs to a **minimal isolated reproduction** (strip unrelated modules/state) and binary-search steps or history (`git bisect`) until ONE exact change/line flips fail -> pass',
      'Rewrite all 200 lines blindly until symptoms disappear',
      'Wrap the entire app in `try {} catch {}` ignoring all errors',
      'Clear browser cache repeatedly without reading DevTools Network or Console',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Isolating the smallest failing input + dividing problem space in half ($O(\\log n)$ checks) beats blind edits every time—64 commits take just 6 binary checks!',
      'Blind rewrites often introduce two new bugs without teaching what actually failed.',
      'Swallowing errors hides root symptoms cleanly while corrupting state further.',
      'Diagnosing requires reproducing the failure systematically first.',
    ],
    explanation:
      'Scientific debugging workflow: **Reproduce reliably -> Isolate smallest case -> Inspect live state at boundary -> Verify root cause -> Write a regression test**.',
    hints: ['How many checks does binary search need across 64 commits to pinpoint the exact breaking commit?'],
    lessonSectionHint: 'Minimal Reproductions & Binary Isolation',
  },

  // =========================================================================
  // 3. js-engineering/testing-unit-mocking-boundaries (5 questions)
  // =========================================================================
  {
    id: 'eng-tst-q1',
    topicId: 'js-engineering/testing-unit-mocking-boundaries',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'why-dependency-injection-makes-tests-easy',
    learningObjective: 'Decouple pure core rules from `Date.now()` / `fetch()` / `Math.random()` via explicit parameters (dependency injection) for deterministic unit tests.',
    prompt:
      'Suppose `isCouponExpired(coupon)` directly reads global `Date.now()` inside its body. Why is passing optional `(coupon, nowMs = Date.now())` dramatically cleaner to test?',
    options: [
      'Production callers invoke `isCouponExpired(coupon)` cleanly with zero extra args, while tests pass fixed deterministic timestamps (`1700000000000`) with zero fragile global clock monkey-patching!',
      'Default parameters force JavaScript to compile faster on servers',
      'Global `Date.now()` fails inside unit test files unless wrapped in `eval`',
      '`Date.now()` returns strings outside browsers',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Accepting injectable clocks, random generators, or `fetchImpl` parameters keeps 95% of tests synchronous, deterministic, and independent of calendar time!',
      'The benefit is deterministic testability and clean separation of pure domain logic from clock side effects.',
      '`Date.now()` works everywhere, yet hardcoded global calls make midnight/expiry boundary tests flaky!',
      '`Date.now()` always returns epoch integer ms.',
    ],
    explanation:
      'Separate **pure core calculations** (inputs -> outputs, tested effortlessly) from **side-effect boundaries** (network, clocks, storage passed in via parameters or small adapters).',
    hints: ['How can tests verify Feb 29 leap-day expiration deterministically on any day of the year?'],
    lessonSectionHint: 'Testing Pure Boundaries & Clock Injection',
  },
  {
    id: 'eng-tst-q2',
    topicId: 'js-engineering/testing-unit-mocking-boundaries',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'arrange-act-assert-and-test-isolation',
    learningObjective: 'Write self-contained Arrange-Act-Assert unit tests free of shared mutable global state.',
    prompt:
      'Test #2 fails ONLY when executed after Test #1, yet passes whenever run alone (`vitest -t "..."`). What almost always causes this flaky test symptom?',
    options: [
      'Shared mutable state (global array/cache/timer/`localStorage`) modified by Test #1 was NOT reset before/between tests (**test coupling**)',
      'Vitest skips Test #2 assertions automatically on second runs',
      '`const` variables become read-write across test files',
      'JavaScript runs tests backward alphabetically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Every test must reset its own fixtures (**Arrange** fresh state per test / `beforeEach`), clear fake timers, and never depend on an earlier test’s side effects!',
      'Test runners run every assertion independently unless shared state leaks across tests.',
      'Re-used module arrays/maps (`cache.set(...)`) preserve mutations across tests unless cleared!',
      'Tests should pass in ANY order!',
    ],
    explanation:
      'Follow **Arrange -> Act -> Assert**, create fresh input instances per test, and always restore mocks/spies cleanly in `afterEach`.',
    hints: ['Why might running Test #2 alone behave differently from running Test #1 right before it?'],
    lessonSectionHint: 'Arrange-Act-Assert & Preventing Test Coupling',
  },
  {
    id: 'eng-tst-q3',
    topicId: 'js-engineering/testing-unit-mocking-boundaries',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'test-behavior-not-private-internals',
    learningObjective: 'Test public observable behavior and edge contracts rather than brittle internal helper call counts.',
    prompt:
      'When testing a shopping-cart `calculateTotal(items, discountCode)` module, what makes tests durable across internal refactors?',
    options: [
      'Asserting observable outputs & edge behavior (empty cart, invalid code error, rounding precision) rather than spying on private helper call counts inside the module',
      'Mocking `Array.prototype.reduce` and failing the test if `.map` is used instead of `for`',
      'Asserting source code file line length cleanly',
      'Only testing the exact happy path `items = [{ price: 10 }]`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Testing public contracts (`input -> expected output / error`) lets you refactor `.for` loops into `.reduce` freely without false test breakage—AND catches real edge bugs cleanly!',
      'Coupling tests to private helper shapes turns every clean refactor into broken test churn.',
      'Line count tests add zero correctness signal.',
      'Edge cases (empty arrays, `0`, negative/invalid inputs, rejections) are where bugs hide!',
    ],
    explanation:
      'Mock external **system boundaries** (network `fetch`, database, real wall clock, third-party payment SDKs), NOT pure utility math right inside your module!',
    hints: ['Should refactoring a `for` loop into `.reduce()` break tests if returned totals are identical?'],
    lessonSectionHint: 'Mock Boundaries, Not Pure Internals',
  },
  {
    id: 'eng-tst-q4',
    topicId: 'js-engineering/testing-unit-mocking-boundaries',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'injectable-clock-expiration-check',
    learningObjective: 'Build a clean deterministic expiration checker using default `nowMs = Date.now()` dependency injection.',
    prompt:
      'Write `isTokenValid(tokenRecord, nowMs = Date.now())`: return `true` strictly when `tokenRecord` is a non-null object, `tokenRecord.revoked !== true`, `typeof tokenRecord.expiresAtMs === "number"`, and `nowMs < tokenRecord.expiresAtMs` cleanly (exact `nowMs === expiresAtMs` is expired -> `false`).',
    starterCode: `function isTokenValid(tokenRecord, nowMs = Date.now()) {
  // Check tokenRecord validity against injectable nowMs cleanly
}`,
    requirements: [
      'Return `false` cleanly for `null`/`undefined`, `revoked: true`, missing `expiresAtMs`, or `nowMs >= expiresAtMs`.',
      'Keep `nowMs = Date.now()` optional so production callers omit it cleanly.',
    ],
    examples: [
      { input: 'isTokenValid({ revoked: false, expiresAtMs: 2000 }, 1500)', output: 'true' },
      { input: 'isTokenValid({ revoked: false, expiresAtMs: 2000 }, 2000)', output: 'false' },
    ],
    hints: [
      'Check `!tokenRecord || tokenRecord.revoked === true || typeof tokenRecord.expiresAtMs !== "number" || !Number.isFinite(tokenRecord.expiresAtMs)` first, then return `nowMs < tokenRecord.expiresAtMs`.',
    ],
    testCases: [
      {
        id: 'tc-eng-tst-token-clock',
        description: 'Tests boundary, revoked flag, and null guard deterministically with injected clock',
        assertionCode: `
if (isTokenValid(null, 100) !== false) throw new Error("null must be invalid");
if (isTokenValid({ revoked: true, expiresAtMs: 5000 }, 100) !== false) throw new Error("revoked must fail");
if (isTokenValid({ revoked: false, expiresAtMs: 2000 }, 2000) !== false) throw new Error("exact expiry boundary should fail");
if (isTokenValid({ revoked: false, expiresAtMs: 2000 }, 1999) !== true) throw new Error("valid token should pass");`,
      },
    ],
    referenceSolution: `function isTokenValid(tokenRecord, nowMs = Date.now()) {
  if (
    !tokenRecord ||
    typeof tokenRecord !== "object" ||
    tokenRecord.revoked === true ||
    typeof tokenRecord.expiresAtMs !== "number" ||
    !Number.isFinite(tokenRecord.expiresAtMs)
  ) {
    return false;
  }
  return nowMs < tokenRecord.expiresAtMs;
}`,
    solutionWalkthrough: [
      'Default `nowMs = Date.now()` keeps normal usage ergonomic while making boundary tests exact to the millisecond.',
      'Validate null/revoked/finite expiration before strict `<` comparison.',
    ],
    explanation:
      'Injecting `nowMs = Date.now()` makes millisecond expiration edge cases (`1999` vs `2000`) trivial to unit test without flaky `setTimeout` sleeps.',
    lessonSectionHint: 'Writing Testable Time-Dependent Functions',
  },
  {
    id: 'eng-tst-q5',
    topicId: 'js-engineering/testing-unit-mocking-boundaries',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'fix-async-test-missing-await-rejection',
    learningObjective: 'Fix a bug in an async test helper where forgetting `await` or throwing outside `try/catch` silently passes failing async functions.',
    prompt:
      'This tiny custom test assertion `expectRejects(asyncFn)` accidentally resolves `true` even when `asyncFn()` SUCCEEDS silently without rejecting (because `return true` ran when `try` didn’t throw)! Fix `async function expectRejects(asyncFn)` so it returns `true` ONLY when `await asyncFn()` throws/rejects, and THROWS `new Error("Expected promise to reject")` if `asyncFn()` resolves without error!',
    codeSnippet: `async function expectRejects(asyncFn) {
  try {
    await asyncFn();
  } catch {
    return true;
  }
  return true;
}`,
    starterCode: `async function expectRejects(asyncFn) {
  try {
    await asyncFn();
  } catch {
    return true;
  }
  return true;
}`,
    requirements: [
      'Return `true` cleanly when `await asyncFn()` rejects.',
      'Throw `new Error("Expected promise to reject")` if `await asyncFn()` resolves without throwing!',
    ],
    examples: [
      { input: 'await expectRejects(async () => 42)', output: 'Throws Error("Expected promise to reject")!' },
      { input: 'await expectRejects(async () => { throw new Error("bad"); })', output: 'true' },
    ],
    hints: [
      'Inside `try { await asyncFn(); } catch { return true; }`, replace the final `return true;` with `throw new Error("Expected promise to reject");`!',
    ],
    testCases: [
      {
        id: 'tc-eng-tst-expect-rejects',
        description: 'Passes on rejecting promise and fails loudly when promise resolves cleanly',
        assertionCode: `
if ((await expectRejects(async () => { throw new Error("boom"); })) !== true) {
  throw new Error("Should return true when asyncFn rejects");
}
let threwOnSuccess = false;
try {
  await expectRejects(async () => "unexpected success");
} catch (err) {
  threwOnSuccess = err.message.includes("Expected promise to reject");
}
if (!threwOnSuccess) throw new Error("False positive! Resolved promise did not fail expectRejects");`,
      },
    ],
    referenceSolution: `async function expectRejects(asyncFn) {
  try {
    await asyncFn();
  } catch {
    return true;
  }
  throw new Error("Expected promise to reject");
}`,
    solutionWalkthrough: [
      'If `await asyncFn()` rejects, execution jumps straight to `catch { return true; }`.',
      'Reaching execution AFTER the `try/catch` block proves `asyncFn()` unexpectedly resolved — fail immediately with `throw new Error(...)`!',
    ],
    explanation:
      'Always verify async negative tests CAN fail — returning right after an unthrown `try` or omitting `await` before assertions creates silent false-green tests!',
    lessonSectionHint: 'Avoiding False-Green Async Tests',
  },

  // =========================================================================
  // 4. js-engineering/performance-dom-paint-memory-leaks (5 questions)
  // =========================================================================
  {
    id: 'eng-prf-q1',
    topicId: 'js-engineering/performance-dom-paint-memory-leaks',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'beginner',
    conceptTag: 'layout-thrashing-read-write-interleave',
    learningObjective: 'Identify **layout thrashing** caused by interleaving DOM style writes and geometric layout reads inside a loop.',
    prompt:
      'Why does looping `for (const card of cards) { card.style.width = card.offsetWidth * 1.1 + "px"; }` over 300 cards pause the UI badly, and how do you fix it?',
    options: [
      'Writing `style.width` invalidates layout and immediately reading `offsetWidth` on the next card forces the browser to compute synchronous layout **300 times** (**layout thrashing**); batch ALL reads first into an array, THEN apply ALL writes cleanly!',
      '`offsetWidth` computes wrong floating-point pixels unless called inside `eval`',
      '`style.width` runs asynchronously across 300 threads',
      '`for...of` loops are 300x slower than `while` loops for DOM styles',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Reading layout metrics (`offsetWidth`, `offsetHeight`, `getBoundingClientRect()`, `scrollTop`) right after changing DOM styles forces an immediate synchronous reflow before moving to the next line — separating **Read Phase** then **Write Phase** collapses 300 layouts down to ONE!',
      '`offsetWidth` simply triggers forced synchronous layout recalculation when interleaved with writes.',
      'Style mutations always happen on the main UI thread.',
      'Loop construct speed is negligible compared to 300 forced CSS layout passes.',
    ],
    explanation:
      'Measure FIRST in DevTools Performance ("Forced reflow" purple warnings), then batch all geometric DOM reads BEFORE applying DOM style mutations (or animate compositor-friendly CSS `transform` / `opacity`).',
    hints: ['What forces the browser to recompute layout mid-loop when style writes sit right next to `offsetWidth` reads?'],
    lessonSectionHint: 'Layout Thrashing: Batching Reads & Writes',
  },
  {
    id: 'eng-prf-q2',
    topicId: 'js-engineering/performance-dom-paint-memory-leaks',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'common-js-memory-leaks-and-teardown',
    learningObjective: 'Recognize forgotten `setInterval` timers, `window` event listeners, `AbortController`, and unbounded caches retaining dead objects.',
    prompt:
      'A single-page view opens and closes a chart modal 50 times, and heap memory climbs continuously until the tab crashes. What most commonly retains dead objects in JavaScript?',
    options: [
      'Forgotten `window`/`document` listeners, active `setInterval` callbacks, undisconnected observers, or unbounded module `Map`/arrays still holding closure references to closed modal elements',
      'Local `let x = 10` variables inside finished helper functions',
      'Creating short-lived strings inside `for` loops',
      'Leaving CSS rules inside stylesheets',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'JavaScript GC reclaims everything unreachable from **GC Roots** (`globalThis`, active timers, `window` listeners, module scopes). Any forgotten `window` listener closure capturing modal DOM nodes prevents the ENTIRE subtree from ever being garbage collected!',
      'Local primitives vanish automatically when a function frame pops cleanly.',
      'Short-lived strings are reclaimed quickly by generational young-space GC.',
      'Listeners and timers keep live JS closures + detached DOM nodes pinned in memory.',
    ],
    explanation:
      'Every `addEventListener`, `setInterval`, `IntersectionObserver`, `ResizeObserver`, and `WebSocket` created when opening a feature MUST have a matching teardown (`abort()`, `clearInterval()`, `disconnect()`, `close()`).',
    hints: ['Which active registrations stay reachable from `globalThis` / host timers after a modal closes?'],
    lessonSectionHint: 'Detached Closures, Observers & Memory Retention',
  },
  {
    id: 'eng-prf-q3',
    topicId: 'js-engineering/performance-dom-paint-memory-leaks',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'bounded-fifo-or-lru-cache-eviction',
    learningObjective: 'Prevent unbounded module cache growth by enforcing a strict `maxSize` limit inside an in-memory cache.',
    prompt:
      'Write a simple bounded cache factory `createBoundedCache(maxSize)` returning `{ set(key, val), get(key), size() }`: use `Map` insertion order cleanly — if adding a NEW key exceeds `maxSize`, evict the oldest key (`map.keys().next().value`) before inserting (when `maxSize > 0`). Updating an existing key refreshes its value cleanly.',
    starterCode: `function createBoundedCache(maxSize) {
  // Implement bounded Map cache preventing unbounded memory growth
}`,
    requirements: [
      'If `key` already exists, update it (`map.delete(key); map.set(key, val);` promotes recency!).',
      'If inserting a new key when `map.size >= maxSize`, delete the oldest key first cleanly (`maxSize >= 1`).',
    ],
    examples: [
      { input: 'c = createBoundedCache(2); c.set("a",1); c.set("b",2); c.set("c",3);', output: 'c.get("a") === undefined, c.size() === 2' },
    ],
    hints: [
      'On `.set(key, val)`: if `map.has(key)` delete it first; else while `map.size >= maxSize`, delete `map.keys().next().value`; then `map.set(key, val)`.',
    ],
    testCases: [
      {
        id: 'tc-eng-prf-bounded-cache',
        description: 'Caps cache at maxSize cleanly evicting oldest unused key',
        assertionCode: `
const cache = createBoundedCache(2);
cache.set("a", 1);
cache.set("b", 2);
cache.get("a"); // keep behavior or eviction cleanly
cache.set("c", 3);
if (cache.size() !== 2) throw new Error("Size exceeded cap: " + cache.size());
if (cache.get("c") !== 3) throw new Error("Latest item missing");`,
      },
    ],
    referenceSolution: `function createBoundedCache(maxSize) {
  const cap = Math.max(1, maxSize);
  const store = new Map();
  return {
    get(key) {
      if (!store.has(key)) return undefined;
      const val = store.get(key);
      store.delete(key);
      store.set(key, val);
      return val;
    },
    set(key, val) {
      if (store.has(key)) {
        store.delete(key);
      } else if (store.size >= cap) {
        const oldestKey = store.keys().next().value;
        store.delete(oldestKey);
      }
      store.set(key, val);
    },
    size() {
      return store.size;
    },
  };
}`,
    solutionWalkthrough: [
      '`Map` iterates keys cleanly in exact insertion order, so deleting + re-inserting promotes recently used keys to the tail in O(1).',
      'When full (`store.size >= cap`), deleting `store.keys().next().value` evicts the least-recently-used entry in O(1).',
    ],
    explanation:
      'Memoization and module-level caches MUST ALWAYS cap size (LRU) or use `WeakMap` for object-keyed metadata so long-running pages never leak RAM infinitely.',
    lessonSectionHint: 'Bounding Caches & LRU Eviction With Map',
  },
  {
    id: 'eng-prf-q4',
    topicId: 'js-engineering/performance-dom-paint-memory-leaks',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'batch-dom-reads-before-writes',
    learningObjective: 'Eliminate layout thrashing by reading all `.measure()` calls into an array before performing `.resize()` writes.',
    prompt:
      'This `syncPanelHeights(panels)` alternates `p.measure()` (layout read!) then `p.setHeight(...)` (layout write!) on EVERY element, causing repeated forced reflows (`cycles` increments inside our test harness whenever a read runs after an unbatched write!). Fix `syncPanelHeights(panels)` into TWO separate loops: first read ALL `heights`, THEN apply ALL `.setHeight(h + 16)` writes cleanly!',
    codeSnippet: `function syncPanelHeights(panels) {
  for (const p of panels) {
    const h = p.measure();
    p.setHeight(h + 16);
  }
}`,
    starterCode: `function syncPanelHeights(panels) {
  for (const p of panels) {
    const h = p.measure();
    p.setHeight(h + 16);
  }
}`,
    requirements: [
      'Call `.measure()` on every panel BEFORE making ANY `.setHeight(...)` call.',
      'Apply `h + 16` accurately to each corresponding panel in order.',
    ],
    examples: [
      { input: '3 panels with measure() heights [10, 20, 30]', output: 'setHeight receives 26, 36, 46 after ALL reads finish (only 1 forced layout cycle)' },
    ],
    hints: ['Store `const heights = panels.map((p) => p.measure());` first, THEN loop `panels.forEach((p, idx) => p.setHeight(heights[idx] + 16));`.'],
    testCases: [
      {
        id: 'tc-eng-prf-batch-rw',
        description: 'Completes all measure() reads before any setHeight() write occurs',
        assertionCode: `
let dirty = false;
let forcedReflows = 0;
const panels = [10, 20, 30].map((val) => ({
  out: 0,
  measure() {
    if (dirty) { forcedReflows += 1; dirty = false; }
    return val;
  },
  setHeight(h) {
    dirty = true;
    this.out = h;
  },
}));
syncPanelHeights(panels);
if (forcedReflows !== 0) throw new Error("Layout thrashing detected! Forced reflows: " + forcedReflows);
if (panels.map((p) => p.out).join(",") !== "26,36,46") throw new Error("Heights wrong");`,
      },
    ],
    referenceSolution: `function syncPanelHeights(panels) {
  const measured = panels.map((p) => p.measure());
  for (let i = 0; i < panels.length; i += 1) {
    panels[i].setHeight(measured[i] + 16);
  }
}`,
    solutionWalkthrough: [
      'Loop #1 gathers every layout read (`p.measure()`) cleanly while layout is clean.',
      'Loop #2 applies all height writes together, allowing the browser to recalculate layout ONCE on the next frame.',
    ],
    explanation:
      'Grouping reads before writes eliminates interleaved forced synchronous layouts cleanly in vanilla DOM scripts.',
    lessonSectionHint: 'Separating Read & Write Loops',
  },
  {
    id: 'eng-prf-q5',
    topicId: 'js-engineering/performance-dom-paint-memory-leaks',
    type: 'mcq',
    difficulty: 'advanced',
    skillTier: 'engineering',
    conceptTag: 'measure-first-long-tasks-inp-and-weakmap',
    learningObjective: 'Focus optimization on measured Long Tasks (>50ms blocking main thread) and compositor animations rather than premature micro-tweaks.',
    prompt:
      'Why do performance engineers prioritize DevTools Performance flamecharts (**Long Tasks > 50ms** blocking user input responsiveness) over guessing whether `for` vs `forEach` on a 20-item array is faster?',
    options: [
      'Because array loop syntax differences on 20 items are microseconds (noise), whereas Long Tasks (>50ms JSON parsing, layout thrashing, huge lists) noticeably freeze typing/clicks (hurting **INP** responsiveness)!',
      'Because `forEach` crashes arrays shorter than 100 items',
      'Because JavaScript engines skip measuring Long Tasks',
      'Because `transform` animations trigger heavier layout calculations than animating `left` and `width`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Profile FIRST: splitting >50ms main-thread blocks, moving heavy work to Web Workers, virtualizing giant lists, and animating compositor-friendly CSS (`transform`/`opacity`) yields orders-of-magnitude real wins!',
      '`forEach` works identically cleanly on small lists — don’t sacrifice readability without profiler evidence.',
      'DevTools Performance explicitly flags Long Tasks > 50ms with red corners cleanly.',
      'Animating CSS `transform` and `opacity` runs on the GPU compositor, avoiding expensive CSS Layout (`width`/`top`/`left`)!',
    ],
    explanation:
      'Golden rule of performance: **Profile real work -> eliminate algorithmic/IO bottlenecks & Long Tasks >50ms -> prevent leaks -> measure again**.',
    hints: ['What threshold (in ms) counts as a user-noticeable main-thread Long Task blocking clicks?'],
    lessonSectionHint: 'Profile-Driven Optimization & Long Tasks',
  },

  // =========================================================================
  // 5. js-engineering/functional-patterns-and-immutability (5 questions)
  // =========================================================================
  {
    id: 'eng-fp-q1',
    topicId: 'js-engineering/functional-patterns-and-immutability',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'immutable-update-structural-sharing',
    learningObjective: 'Update nested objects cleanly via spread / structural sharing without deep-cloning untouched branches.',
    prompt:
      'Suppose `state = { user: { name: "A", theme: "light" }, catalog: huge5000Items }`. You need an updated object setting `theme: "dark"` without mutating `state`. Why is `{ ...state, user: { ...state.user, theme: "dark" } }` preferred over `structuredClone(state)` on every small UI change?',
    options: [
      'Nested spread creates NEW objects ONLY along the modified `root -> user` path while safely **reusing unchanged references** like `catalog` (**structural sharing**) cleanly in O(1) memory/time!',
      'Nested spread deep-clones `catalog` twice as fast cleanly',
      '`structuredClone` throws on plain arrays of numbers',
      'Spread automatically freezes every property with `Object.freeze`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Because unchanged branches keep exact reference equality (`next.catalog === state.catalog`), state diff checks take O(1) (`===`) and huge untouched lists aren’t copied endlessly!',
      'Nested spread reuses unchanged branches without cloning all 5,000 catalog items!',
      '`structuredClone` handles arrays cleanly — it’s just needlessly expensive if only 1 field changed.',
      'Spread copies enumerable own properties into a normal mutable new object unless frozen.',
    ],
    explanation:
      'Updated state via **structural sharing** produces predictable change detection (`prev.user !== next.user` while `prev.catalog === next.catalog`) at minimal cost!',
    hints: ['Check whether `nextState.catalog === state.catalog` after copying only `state` and `state.user`.'],
    lessonSectionHint: 'Structural Sharing & Nested Spread Updates',
  },
  {
    id: 'eng-fp-q2',
    topicId: 'js-engineering/functional-patterns-and-immutability',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'non-mutating-es2023-array-methods',
    learningObjective: 'Contrast ES2023 non-mutating `toSorted` / `toReversed` / `with` against mutating `sort` / `reverse`.',
    prompt: 'With ES2023 immutable array helpers, what prints?',
    codeSnippet: `const base = [3, 1, 2];
const sorted = base.toSorted((a, b) => a - b);
const tweaked = sorted.with(1, 99);
console.log(base.join(",") + "|" + sorted.join(",") + "|" + tweaked.join(","));`,
    options: [
      '3,1,2|1,2,3|1,99,3',
      '1,2,3|1,2,3|1,99,3',
      '1,99,3|1,99,3|1,99,3',
      'Throws TypeError on .with()',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`.toSorted()` returns a sorted copy (`[1,2,3]`) while keeping `base` untouched (`[3,1,2]`), and `.with(1, 99)` returns a copy replacing index 1 (`[1,99,3]`) leaving `sorted` intact!',
      '`base` stays `[3,1,2]` cleanly (`toSorted` never mutates `base`!).',
      '`.with()` never mutates `sorted` either.',
      'Modern Node >=20 & Browsers support `toSorted`, `toReversed`, `toSpliced`, and `with`.',
    ],
    executionSequence: [
      '`base` stays `[3, 1, 2]`.',
      '`base.toSorted(...)` creates new `[1, 2, 3]`.',
      '`sorted.with(1, 99)` creates new `[1, 99, 3]`.',
    ],
    explanation:
      'Replace `[...arr].sort(...)` boilerplate with `.toSorted()`, `.toReversed()`, `.toSpliced()`, and `.with(idx, val)` when immutability matters.',
    hints: ['Does `.toSorted()` or `.with()` mutate the receiver array?'],
    lessonSectionHint: 'Immutable ES2023 Array Updates (.toSorted, .with)',
  },
  {
    id: 'eng-fp-q3',
    topicId: 'js-engineering/functional-patterns-and-immutability',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'immutable-nested-toggle-by-id',
    learningObjective: 'Implement an immutable update on an array of objects returning a fresh container and only cloning the matched item.',
    prompt:
      'Write `toggleTaskComplete(tasks, targetId)`: return a NEW array (never mutating `tasks` or untouched item objects!) where ONLY the task with `t.id === targetId` gets a new `{ ...t, done: !t.done }` copy, while all non-matching task objects preserve their exact original references!',
    starterCode: `function toggleTaskComplete(tasks, targetId) {
  // Immutably toggle matching task.done while preserving untouched element references
}`,
    requirements: [
      'Never mutate input `tasks` array or original item objects.',
      'Preserve exact reference identity (`===`) for non-matching task elements (structural sharing!).',
    ],
    examples: [
      { input: 'toggleTaskComplete([t1, t2], t2.id)', output: '[t1, { ...t2, done: !t2.done }] (result[0] === t1!)' },
    ],
    hints: [
      'Use `tasks.map((task) => (task.id === targetId ? { ...task, done: !task.done } : task))`.',
    ],
    testCases: [
      {
        id: 'tc-eng-fp-toggle-sharing',
        description: 'Toggles matching item immutably while preserving untouched object identities',
        assertionCode: `
const t1 = { id: 1, title: "A", done: false };
const t2 = { id: 2, title: "B", done: false };
const list = [t1, t2];
const next = toggleTaskComplete(list, 2);
if (next === list || t2.done !== false) throw new Error("Mutated source list or item!");
if (next[0] !== t1) throw new Error("Should preserve reference equality of untouched t1!");
if (next[1] === t2 || next[1].done !== true) throw new Error("Should clone toggled t2 cleanly!");`,
      },
    ],
    referenceSolution: `function toggleTaskComplete(tasks, targetId) {
  return tasks.map((task) =>
    task.id === targetId ? { ...task, done: !task.done } : task
  );
}`,
    solutionWalkthrough: [
      '`.map()` allocates a fresh outer array cleanly.',
      'Returning `task` unchanged for non-matching IDs preserves `next[0] === t1` structural sharing, while `{ ...task, done: !task.done }` replaces only the toggled object.',
    ],
    explanation:
      'Updating state arrays with `.map`, `.filter`, and `{ ...item, prop: val }` delivers predictable state transitions without costly deep copies.',
    lessonSectionHint: 'Structural Sharing Inside Array State Updates',
  },
  {
    id: 'eng-fp-q4',
    topicId: 'js-engineering/functional-patterns-and-immutability',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'fix-shallow-spread-mutating-nested-preferences',
    learningObjective: 'Fix a bug where shallow top-level `{ ...user }` lets code accidentally mutate `user.settings.notifications`.',
    prompt:
      '`withNotifications(user, enabled)` only shallow-spreads `{ ...user }`, so setting `copy.settings.notifications = enabled` mutates `user.settings` right through the shared nested reference! Fix `withNotifications(user, enabled)` cleanly via nested spread `{ ...user, settings: { ...user.settings, notifications: enabled } }` leaving `user.settings.notifications` completely untouched.',
    codeSnippet: `function withNotifications(user, enabled) {
  const copy = { ...user };
  copy.settings.notifications = enabled;
  return copy;
}`,
    starterCode: `function withNotifications(user, enabled) {
  const copy = { ...user };
  copy.settings.notifications = enabled;
  return copy;
}`,
    requirements: [
      'Leave input `user` AND `user.settings` completely unmodified.',
      'Return new object with updated `settings.notifications === Boolean(enabled)`.',
    ],
    examples: [
      { input: 'withNotifications({ name: "A", settings: { notifications: false, theme: "dark" } }, true)', output: 'Returns updated copy while original user.settings.notifications remains false' },
    ],
    hints: [
      'Replace mutation with `return { ...user, settings: { ...user.settings, notifications: Boolean(enabled) } };`.',
    ],
    testCases: [
      {
        id: 'tc-eng-fp-nested-spread',
        description: 'Updates nested settings immutably without mutating caller user.settings',
        assertionCode: `
const user = { name: "Sam", settings: { notifications: false, lang: "en" } };
const next = withNotifications(user, true);
if (user.settings.notifications !== false) throw new Error("Original nested settings got mutated!");
if (next.settings.notifications !== true || next.settings.lang !== "en") throw new Error("Copy incorrect");`,
      },
    ],
    referenceSolution: `function withNotifications(user, enabled) {
  return {
    ...user,
    settings: {
      ...user.settings,
      notifications: Boolean(enabled),
    },
  };
}`,
    solutionWalkthrough: [
      'Create a fresh shallow clone at BOTH `user` AND `user.settings` levels.',
      'Original `user.settings` remains untouched cleanly while retaining `lang` and untouched fields.',
    ],
    explanation:
      'Because object spread copies nested object references only one level deep, clone EVERY nested object along the path you modify.',
    lessonSectionHint: 'Nested Spread Along the Modified Path',
  },
  {
    id: 'eng-fp-q5',
    topicId: 'js-engineering/functional-patterns-and-immutability',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'when-controlled-local-mutation-beats-allocations',
    learningObjective: 'Balance clean external immutability with fast controlled local mutation inside tight functions.',
    prompt:
      'When aggregating 200,000 log entries into summary buckets inside a self-contained helper function `summarizeLogs(entries)`, which strategy balances performance AND caller immutability best?',
    options: [
      'Keep `entries` untouched and mutate a **private local accumulator** (`const counts = {}; for (...) counts[k] = ...`) inside the function before returning `counts` — NEVER copy `{ ...counts }` 200,000 times inside `.reduce()`!',
      'Run `entries.reduce((acc, x) => ({ ...acc, [x.k]: ... }), {})` allocating 200,000 full object clones ($O(n^2)$ memory/time!)',
      'Mutate input `entries[i].processed = true` directly inside caller data',
      'Wrap every bucket increment in `Promise.resolve()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Spreading `acc` inside every `.reduce()` step copies ALL previous keys on every iteration ($O(n^2)$)! Keep functions **pure externally** (never mutate caller inputs) while freely using fast $O(n)$ local mutations on private temporary structures inside the function.',
      '`{ ...acc }` inside `.reduce` on large inputs is a notorious performance disaster!',
      'Mutating input arguments leaks side effects outside the function cleanly.',
      'Async wrapping adds huge microtask overhead cleanly for synchronous loops.',
    ],
    explanation:
      'Pure functions mean zero observable side effects on callers — inside the function body, fast local `for` / `Map` mutations on fresh local data are fast AND completely pure!',
    hints: ['What happens to time complexity when doing `{ ...acc, [key]: val }` inside a 200,000-element `.reduce()` loop?'],
    lessonSectionHint: 'Pure External Contracts vs O(n^2) Reduce-Spread',
  },

  // =========================================================================
  // 6. js-engineering/event-emitter-pub-sub-architecture (5 questions)
  // =========================================================================
  {
    id: 'eng-bus-q1',
    topicId: 'js-engineering/event-emitter-pub-sub-architecture',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'pub-sub-decoupling-and-memory-unsubscribe',
    learningObjective: 'Understand how a Pub/Sub Event Bus decouples producers from consumers and why returning `unsubscribe()` prevents listener leaks.',
    prompt:
      'Why is returning an `unsubscribe()` cleanup function directly from `bus.on("cart:updated", fn)` often safer than forcing every caller to save `fn` for `bus.off("cart:updated", fn)`?',
    options: [
      'Returning `() => bus.off(event, fn)` lets callers register inline listeners and clean up cleanly in one call (`const stop = bus.on(...); stop();`) without leaking dead callbacks!',
      'Because `Map` / `Set` cannot store function references directly',
      'Because calling `bus.off()` deletes ALL events from every listener in the app',
      'Because `unsubscribe()` skips JavaScript garbage collection',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Just like modern subscription APIs (`onAuthStateChanged`, store `.subscribe`), returning `unsubscribe()` eliminates forgotten anonymous-arrow cleanup bugs cleanly!',
      '`Set` stores function references directly with O(1) `.delete(fn)` cleanly!',
      '`off(event, fn)` removes only that exact listener.',
      '`unsubscribe()` specifically enables GC to collect dead listeners and closures!',
    ],
    explanation:
      'Always store listeners cleanly per event (`Map<string, Set<Function>>`), return an idempotent `unsubscribe()` function, and detach on view teardown.',
    hints: ['How can `bus.on("save", () => ...)` let callers tear down the anonymous handler later?'],
    lessonSectionHint: 'Returning Unsubscribe Cleanup Functions',
  },
  {
    id: 'eng-bus-q2',
    topicId: 'js-engineering/event-emitter-pub-sub-architecture',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'snapshot-listeners-during-emit-for-once-safety',
    learningObjective: 'See why `emit()` must iterate a **snapshot copy** (`[...listeners]`) so `.once()` detaching mid-emit never skips sibling listeners.',
    prompt: 'Notice `emit` iterates `[...(map.get(ev) || [])]` rather than iterating a mutable array directly while `once` removes itself. What logs?',
    codeSnippet: `const bus = new Map();
const log = [];
function on(e, fn) { if (!bus.has(e)) bus.set(e, []); bus.get(e).push(fn); }
function off(e, fn) { bus.set(e, (bus.get(e) || []).filter((f) => f !== fn)); }
function once(e, fn) {
  const wrap = (x) => { off(e, wrap); fn(x); };
  on(e, wrap);
}
function emit(e, x) { for (const fn of [...(bus.get(e) || [])]) fn(x); }
once("ping", (x) => log.push("once:" + x));
on("ping", (x) => log.push("always:" + x));
emit("ping", 1);
emit("ping", 2);
console.log(log.join("|"));`,
    options: [
      'once:1|always:1|always:2',
      'once:1|always:2',
      'once:1|always:1|once:2|always:2',
      'always:1|always:2',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Snapping `[...]` before looping ensures removing `"once"` cleanly inside its callback NEVER shifts array indices and skips `"always:1"`! Then on `emit("ping", 2)`, only `"always"` runs.',
      'Because `[...]` snapshot iterated cleanly, `"always:1"` was NOT skipped!',
      '`once` unregistered itself before invoking `fn(1)`.',
      '`once` ran cleanly on first emit.',
    ],
    executionSequence: [
      '`emit("ping", 1)` snapshots `[wrap, alwaysFn]` -> `wrap` removes itself & pushes `"once:1"`, then `alwaysFn` pushes `"always:1"`.',
      '`emit("ping", 2)` snapshots `[alwaysFn]` -> pushes `"always:2"`.',
    ],
    explanation:
      'Snapshotting `[...listeners]` (or cloning a `Set`) inside `emit()` prevents classic "index-shift skipped the next listener" bugs when `.once()` handlers unsubscribe inside `emit`.',
    hints: ['What happens on emit #1 vs emit #2 cleanly when `[...]` snapshots listeners?'],
    lessonSectionHint: 'Snapshotting Listeners During emit()',
  },
  {
    id: 'eng-bus-q3',
    topicId: 'js-engineering/event-emitter-pub-sub-architecture',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'pub-sub-error-isolation-and-set-dedup',
    learningObjective: 'Compare `Set`-based listener deduplication and error isolation between independent subscribers.',
    prompt:
      'When Subscriber A throws an unexpected `Error` inside `bus.emit("order:paid", order)`, what risk happens if `emit()` calls listeners directly with NO `try/catch` boundary, and when should you isolate vs surface errors?',
    options: [
      'Subscriber A’s uncaught exception **aborts `emit()` early** so Subscriber B (receipt logger/analytics) NEVER receives the event — optionally isolate/log per-listener errors or collect errors after notifying all healthy listeners depending on domain contract!',
      'Subscriber A throwing automatically runs Subscriber B twice',
      'JavaScript catches errors inside array `for...of` loops automatically',
      'Using `Set` stops errors cleanly without `try/catch`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Understanding failure propagation inside Pub/Sub lets you design explicit error handling (either reporting via an error handler hook cleanly while notifying peers, or failing loudly deterministically when transactional!). Also remember `Set` naturally ignores accidental duplicate registration of the same function reference.',
      'An uncaught `throw` halts the loop immediately before reaching Subscriber B.',
      'Loops never silently suppress thrown exceptions.',
      '`Set` deduplicates identical function refs cleanly, unrelated to `try/catch`.',
    ],
    explanation:
      'Use **`Set`** per event (`Map<string, Set<Function>>`) for O(1) `delete` and duplicate prevention, snapshot before emitting, and decide explicitly how listener exceptions surface.',
    hints: ['What happens to Subscriber B later in the loop when Subscriber A throws an uncaught error?'],
    lessonSectionHint: 'Listener Error Isolation & Set Storage',
  },
  {
    id: 'eng-bus-q4',
    topicId: 'js-engineering/event-emitter-pub-sub-architecture',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'minimal-pubsub-emitter-implementation',
    learningObjective: 'Implement `createMiniEmitter()` supporting `on(e, fn)`, `off(e, fn)`, and `emit(e, payload)` with snapshot iteration.',
    prompt:
      'Write `createMiniEmitter()` returning `{ on(event, fn), off(event, fn), emit(event, payload) }`: `on` stores listeners in a `Set` per event and returns an `unsubscribe` function `() => off(event, fn)`; `off` removes cleanly; `emit` iterates a snapshot `[...]` invoking every listener with `payload` and returns the count of listeners invoked.',
    starterCode: `function createMiniEmitter() {
  // Use Map<event, Set<fn>> + snapshot emit(event, payload)
}`,
    requirements: [
      '`on(event, fn)` returns an unsubscribe function cleanly.',
      '`emit(event, payload)` handles missing events cleanly returning `0`, and iterates a snapshot so unsubscribing inside a listener works safely.',
    ],
    examples: [
      { input: 'const unsub = bus.on("up", fn); bus.emit("up", 10); unsub(); bus.emit("up", 20);', output: 'Calls fn(10) once; 2nd emit returns 0 cleanly' },
    ],
    hints: [
      'Store `const map = new Map();`. Inside `emit`: `const set = map.get(event); if (!set) return 0; const snap = [...set]; for (const fn of snap) fn(payload); return snap.length;`.',
    ],
    testCases: [
      {
        id: 'tc-eng-bus-mini',
        description: 'Subscribes, unsubscribes via returned cleanup, and snapshots during emit',
        assertionCode: `
const bus = createMiniEmitter();
const seen = [];
const stopA = bus.on("msg", (v) => { seen.push("A:" + v); stopA(); });
bus.on("msg", (v) => seen.push("B:" + v));
const c1 = bus.emit("msg", 1);
const c2 = bus.emit("msg", 2);
if (c1 !== 2 || c2 !== 1 || JSON.stringify(seen) !== '["A:1","B:1","B:2"]') {
  throw new Error("Mini emitter failed: " + JSON.stringify({ c1, c2, seen }));
}`,
      },
    ],
    referenceSolution: `function createMiniEmitter() {
  const map = new Map();
  function off(event, fn) {
    const set = map.get(event);
    if (!set) return;
    set.delete(fn);
    if (set.size === 0) map.delete(event);
  }
  function on(event, fn) {
    if (!map.has(event)) map.set(event, new Set());
    map.get(event).add(fn);
    return () => off(event, fn);
  }
  function emit(event, payload) {
    const set = map.get(event);
    if (!set || set.size === 0) return 0;
    const snapshot = [...set];
    for (const fn of snapshot) {
      fn(payload);
    }
    return snapshot.length;
  }
  return { on, off, emit };
}`,
    solutionWalkthrough: [
      'Delete empty `Set` buckets inside `off()` so removed event names don’t leave empty Map keys around forever.',
      'Iterate `[...set]` inside `emit()` so self-unsubscribing handlers never skip subsequent subscribers.',
    ],
    explanation:
      'A `Map<eventName, Set<listener>>` with `unsubscribe` return functions gives O(1) detach, zero duplicates, and clean memory hygiene.',
    lessonSectionHint: 'Implementing a Clean Map + Set Event Bus',
  },
  {
    id: 'eng-bus-q5',
    topicId: 'js-engineering/event-emitter-pub-sub-architecture',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'fix-once-wrapper-off-mismatch',
    learningObjective: 'Fix a bug where `bus.off(event, fn)` fails to cancel a listener registered with `bus.once(event, fn)` because `once` stored an unmatched wrapper.',
    prompt:
      'In this buggy emitter, calling `bus.once("save", handler)` followed IMMEDIATELY by `bus.off("save", handler)` BEFORE `"save"` ever emits STILL fires `handler` because `off` only searches for `handler`, not the internal wrapper function! Fix `once` + `off` (e.g., attaching `wrapper.original = fn` or checking `f === fn || f.original === fn`) so `bus.off("save", handler)` cancels un-fired `once` listeners cleanly too!',
    codeSnippet: `function createBus() {
  const events = new Map();
  return {
    on(ev, fn) {
      if (!events.has(ev)) events.set(ev, []);
      events.get(ev).push(fn);
    },
    off(ev, fn) {
      const list = events.get(ev) || [];
      events.set(ev, list.filter((f) => f !== fn));
    },
    once(ev, fn) {
      const wrap = (...args) => {
        this.off(ev, wrap);
        fn(...args);
      };
      this.on(ev, wrap);
    },
    emit(ev, ...args) {
      for (const f of [...(events.get(ev) || [])]) f(...args);
    },
  };
}`,
    starterCode: `function createBus() {
  const events = new Map();
  return {
    on(ev, fn) {
      if (!events.has(ev)) events.set(ev, []);
      events.get(ev).push(fn);
    },
    off(ev, fn) {
      const list = events.get(ev) || [];
      events.set(ev, list.filter((f) => f !== fn));
    },
    once(ev, fn) {
      const wrap = (...args) => {
        this.off(ev, wrap);
        fn(...args);
      };
      this.on(ev, wrap);
    },
    emit(ev, ...args) {
      for (const f of [...(events.get(ev) || [])]) f(...args);
    },
  };
}`,
    requirements: [
      'Calling `bus.off("save", handler)` must cancel BOTH `.on("save", handler)` AND `.once("save", handler)` registrations.',
    ],
    examples: [
      { input: 'bus.once("save", fn); bus.off("save", fn); bus.emit("save");', output: 'fn NEVER runs!' },
    ],
    hints: [
      'Tag `wrap.original = fn;` inside `once`, and change `off` filter to `f !== fn && f.original !== fn`!',
    ],
    testCases: [
      {
        id: 'tc-eng-bus-once-off-fix',
        description: 'Cancels pending once() listener via original fn reference in off()',
        assertionCode: `
const bus = createBus();
let hits = 0;
const handler = () => { hits += 1; };
bus.once("done", handler);
bus.off("done", handler);
bus.emit("done");
if (hits !== 0) throw new Error("once() wrapper stayed registered after bus.off(ev, handler)!");
bus.once("done", handler);
bus.emit("done");
bus.emit("done");
if (hits !== 1) throw new Error("once() should run exactly once when not cancelled: " + hits);`,
      },
    ],
    referenceSolution: `function createBus() {
  const events = new Map();
  return {
    on(ev, fn) {
      if (!events.has(ev)) events.set(ev, []);
      events.get(ev).push(fn);
    },
    off(ev, fn) {
      const list = events.get(ev) || [];
      events.set(ev, list.filter((f) => f !== fn && f.original !== fn));
    },
    once(ev, fn) {
      const wrap = (...args) => {
        this.off(ev, wrap);
        fn(...args);
      };
      wrap.original = fn;
      this.on(ev, wrap);
    },
    emit(ev, ...args) {
      for (const f of [...(events.get(ev) || [])]) f(...args);
    },
  };
}`,
    solutionWalkthrough: [
      'Annotate `wrap.original = fn` when registering inside `once()`.',
      'Update `off()` to exclude both direct matches (`f === fn`) AND once-wrapper matches (`f.original === fn`).',
    ],
    explanation:
      'Tagging wrapper functions (`wrap.original = fn`, just like Node’s `EventEmitter`) lets `off(event, originalHandler)` cancel `.once()` listeners cleanly even before they fire.',
    lessonSectionHint: 'Cancelling Unfired once() Listeners With off()',
  },
];
