import type { PracticeQuestion } from '@/content/types';

export const jsInternalsQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-internals/strict-mode-and-sloppy-quirks (5 questions)
  // =========================================================================
  {
    id: 'int-str-q1',
    topicId: 'js-internals/strict-mode-and-sloppy-quirks',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'es-modules-and-classes-are-always-strict',
    learningObjective: 'Know which JavaScript constructs enable Strict Mode automatically vs legacy sloppy scripts.',
    prompt:
      'Which two modern JavaScript contexts ALWAYS execute in Strict Mode automatically without needing `"use strict";` at line 1?',
    options: [
      '**ES Modules** (`export` / `import` / `<script type="module">`) AND every **`class` body** (both declarations and expressions)',
      'Only classic `<script>` tags loaded with `defer`',
      'Only `JSON.parse()` calls and arrow functions inside `.map()`',
      'Every `node` `.cjs` CommonJS file automatically runs strict without opting in',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'ECMAScript standardized ES Modules and ES6 `class` bodies as unconditionally strict—unlike classic `<script>` tags and `.cjs` files which default to sloppy mode unless `"use strict";` starts the script/function.',
      '`defer` changes HTML loading timing, NOT strictness (`<script type="module">` enables strict mode!).',
      'Arrow functions inherit strictness from enclosing code cleanly.',
      'CommonJS `.cjs` modules require `"use strict";` explicitly unless compiled with strict flags.',
    ],
    explanation:
      'Because ES Modules and `class` bodies enforce strict mode automatically, writing modern ESM eliminates silent accidental globals, `Object.freeze` silent failures, and sloppy `this` boxing cleanly.',
    hints: ['Check ECMA-262 strict code rules for module code and ClassDefinition bodies!'],
    lessonSectionHint: 'Where Strict Mode Turns On Automatically',
  },
  {
    id: 'int-str-q2',
    topicId: 'js-internals/strict-mode-and-sloppy-quirks',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'strict-this-undefined-and-freeze-throw',
    learningObjective: 'Trace how strict mode keeps unbound `this` as `undefined` AND throws `TypeError` when writing read-only frozen properties.',
    prompt: 'Running in Strict Mode (`"use strict";`), what prints from both checks?',
    codeSnippet: `"use strict";
function readThis() {
  return this;
}
const cfg = Object.freeze({ mode: "prod" });
let frozeErr = false;
try {
  cfg.mode = "dev";
} catch (err) {
  frozeErr = err instanceof TypeError;
}
console.log(String(readThis()) + "|" + frozeErr);`,
    options: [
      'undefined|true',
      '[object global]|false',
      'undefined|false',
      '[object Window]|true',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Strict mode keeps plain standalone function `this` as **`undefined`** (instead of substituting `globalThis`/`window`!) AND makes assignments to `Object.freeze`/non-writable properties **throw `TypeError`** instead of silently ignoring writes!',
      'That would be sloppy (non-strict) behavior!',
      'Non-writable assignment throws `TypeError` in strict mode cleanly.',
      'Strict standalone functions NEVER default `this` to `window` / `globalThis`.',
    ],
    executionSequence: [
      '`"use strict"` keeps standalone call `readThis()`’s `this === undefined`.',
      '`cfg.mode = "dev"` on a frozen object throws `TypeError` cleanly (`frozeErr = true`).',
    ],
    explanation:
      'Strict mode converts silent legacy bugs (accidental global leakage, ignored frozen writes, `delete obj.nonConfigurable`) into immediate explicit errors!',
    hints: ['Check standalone `this` and frozen property assignment inside `"use strict"`.'],
    lessonSectionHint: 'Strict Mode Turns Silent Quirks Into Explicit Errors',
  },
  {
    id: 'int-str-q3',
    topicId: 'js-internals/strict-mode-and-sloppy-quirks',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'strict-mode-blocks-accidental-global-typo',
    learningObjective: 'Know how strict mode catches undeclared variable assignment typos (`totl = 5`) with `ReferenceError`.',
    prompt:
      'If a developer accidentally writes a typo `usrCount = 10` inside a function without `let` / `const`, what differs between Sloppy Mode and Strict Mode?',
    options: [
      'Sloppy Mode silently creates/overwrites a property on `globalThis` (`window.usrCount = 10`!), whereas Strict Mode throws `ReferenceError: usrCount is not defined` immediately',
      'Sloppy Mode treats `usrCount` as a block-scoped `const` automatically',
      'Strict Mode coerces `usrCount` into `"10"` string quietly',
      'Both throw `SyntaxError` at parse time before executing line 1',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Accidental implicit globals polluted browser `window` cleanly in sloppy JS for decades — Strict Mode turns undeclared assignments into an instant **`ReferenceError`** at that exact broken line!',
      'Only explicit `let`/`const` declare block-scoped bindings.',
      'Strict Mode rejects undeclared assignments outright.',
      'Because another script could assign `globalThis.usrCount` before the call runs, the error throws at runtime assignment time (`ReferenceError`), not parse time!',
    ],
    explanation:
      'Never rely on sloppy implicit globals—always declare bindings with `const` or `let` in strict ES Modules.',
    hints: ['Does sloppy JS warn you if you misspell `userCount = 5` without `let`/`const`?'],
    lessonSectionHint: 'Eliminating Accidental Implicit Globals',
  },
  {
    id: 'int-str-q4',
    topicId: 'js-internals/strict-mode-and-sloppy-quirks',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'verify-strict-mode-runtime-helper',
    learningObjective: 'Write a strict-mode check demonstrating how an unbound strict inner function verifies runtime strictness.',
    prompt:
      'Write `isRunningStrict()`: define an inner function containing `"use strict";` (or relying on strict behavior) OR inspect `(function () { return this === undefined; })()` — return `true` when the enclosing/current context enforces Strict Mode and `false` otherwise! Note: make sure calling `(function () { "use strict"; return this === undefined; })()` vs checking caller strictness matches! Specifically, write `checkCallbackStrictness(fn)` which calls `fn()` cleanly and returns `false` if `fn` throws a `TypeError` (e.g., strict failed frozen write!) or `true` if `fn` succeeds cleanly WITHOUT swallowing non-TypeError errors!',
    starterCode: `function checkCallbackStrictness(fn) {
  // Run fn() cleanly: return false on TypeError only, true on normal completion, rethrow other errors
}`,
    requirements: [
      'Return `true` when `fn()` completes cleanly without throwing.',
      'Catch `TypeError` ONLY and return `false`; rethrow any other error type (`RangeError`, `Error`, etc.) cleanly!',
    ],
    examples: [
      { input: 'checkCallbackStrictness(() => { const x = Object.freeze({ a: 1 }); x.a = 2; })', output: 'false in strict mode (TypeError caught), throws nothing' },
    ],
    hints: [
      'Inside `try { fn(); return true; } catch (err) { if (err instanceof TypeError) return false; throw err; }`.',
    ],
    testCases: [
      {
        id: 'tc-int-strict-check',
        description: 'Catches strict TypeError cleanly while rethrowing unrelated error classes',
        assertionCode: `
const strictFail = checkCallbackStrictness(() => { "use strict"; const o = Object.freeze({ a: 1 }); o.a = 2; });
if (strictFail !== false) throw new Error("Strict frozen write must return false!");
if (checkCallbackStrictness(() => 123) !== true) throw new Error("Clean fn must return true");
let rethrew = false;
try { checkCallbackStrictness(() => { throw new RangeError("other"); }); } catch (e) { rethrew = e instanceof RangeError; }
if (!rethrew) throw new Error("Must rethrow non-TypeError errors!");`,
      },
    ],
    referenceSolution: `function checkCallbackStrictness(fn) {
  try {
    fn();
    return true;
  } catch (err) {
    if (err instanceof TypeError) {
      return false;
    }
    throw err;
  }
}`,
    solutionWalkthrough: [
      'In strict code, writing onto frozen properties raises `TypeError` rather than ignoring the assignment.',
      'Checking `err instanceof TypeError` avoids masking unrelated bugs cleanly.',
    ],
    explanation:
      'Selective exception filtering keeps strict-mode `TypeError` diagnostics visible without suppressing unrelated bugs.',
    lessonSectionHint: 'Handling Strict Mode TypeError Failures Cleanly',
  },
  {
    id: 'int-str-q5',
    topicId: 'js-internals/strict-mode-and-sloppy-quirks',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'strict-directive-position-and-eval-isolation',
    learningObjective: 'Know `"use strict";` must appear FIRST before statements AND isolates `eval` variables cleanly.',
    prompt:
      'What happens if you place `const a = 1; "use strict";` with `"use strict";` on line 2 instead of line 1 of a classic script?',
    options: [
      'It is treated as a harmless **no-op string expression** — `"use strict";` ONLY activates Strict Mode when placed as the very first statement (before code) of a script or function body!',
      'It activates Strict Mode cleanly from line 2 onward cleanly',
      'It throws `SyntaxError` immediately at line 2',
      'It freezes variable `a` automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Directive prologues MUST sit right at the top of a script or function body (comments/whitespace are fine before them, code statements are NOT!). Inside ES Modules (`type="module"`) you don’t even need the directive because modules are always strict!',
      'Directives placed after executable statements are silently ignored.',
      'Stray string literals (`"hello";`) are legal no-op expression statements.',
      'Stray strings never freeze bindings.',
    ],
    explanation:
      'In classic scripts or functions, put `"use strict";` cleanly at line 1—better yet, author all code inside ES Modules (`export`/`import`) where strictness is mandatory by default.',
    hints: ['What happens in ECMAScript directive prologue scanning once any statement like `const a = 1;` executes first?'],
    lessonSectionHint: 'Directive Prologue Placement Rules',
  },

  // =========================================================================
  // 2. js-internals/property-attributes-and-proxies (5 questions)
  // =========================================================================
  {
    id: 'int-prx-q1',
    topicId: 'js-internals/property-attributes-and-proxies',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'beginner',
    conceptTag: 'proxy-intercepts-internal-methods-with-reflect',
    learningObjective: 'Understand why `Proxy` traps intercept ECMAScript internal methods (`[[Get]]`, `[[Set]]`, `[[HasProperty]]`) and why handlers pair with `Reflect`.',
    prompt:
      'When wrapping `target` inside `new Proxy(target, { get(t, prop, receiver) { ... } })`, why do engines and the spec recommend delegating default reads/writes through `Reflect.get(t, prop, receiver)` instead of returning `t[prop]` directly?',
    options: [
      '`Reflect.get(t, prop, receiver)` forwards the exact **`receiver`** (`this` for prototype getters!) AND mirrors every Proxy trap signature 1-to-1 with safe boolean returns on `Reflect.set`',
      '`Reflect.get` automatically deletes non-enumerable properties',
      '`t[prop]` throws `SyntaxError` inside a `Proxy` handler',
      '`Reflect` makes properties read-only automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'If `t` inherits a getter `{ get fullName() { return this.first + " " + this.last; } }`, returning `t[prop]` runs the getter with `this === t` (BYPASSING nested proxy traps cleanly!!), whereas `Reflect.get(t, prop, receiver)` preserves `this === receiver` (the Proxy)!',
      '`Reflect` mirrors standard JS operations cleanly with zero deletion.',
      '`t[prop]` doesn’t throw syntax errors — it just breaks `receiver` forwarding on getters/setters and `super` inheritance!',
      '`Reflect.set` sets values cleanly and returns `true`/`false`.',
    ],
    explanation:
      'Every Proxy trap matches an exact `Reflect.*` method (`Reflect.get`, `Reflect.set`, `Reflect.has`, `Reflect.ownKeys`)—pairing `Proxy` + `Reflect` preserves prototype getters and strict-mode return invariants automatically!',
    hints: ['What happens to `this` inside an inherited `get prop()` getter if a Proxy returns `target[prop]` vs `Reflect.get(target, prop, receiver)`?'],
    lessonSectionHint: 'Pairing Proxy Traps With Reflect Forwarding',
  },
  {
    id: 'int-prx-q2',
    topicId: 'js-internals/property-attributes-and-proxies',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'proxy-get-and-set-interception',
    learningObjective: 'Trace read/write interception through `Proxy` traps.',
    prompt: 'What exact log sequence prints when reading and writing through this logging `Proxy`?',
    codeSnippet: `const ops = [];
const target = { count: 1 };
const proxy = new Proxy(target, {
  get(t, prop, receiver) {
    ops.push("get:" + String(prop));
    return Reflect.get(t, prop, receiver);
  },
  set(t, prop, val, receiver) {
    ops.push("set:" + String(prop) + "=" + val);
    return Reflect.set(t, prop, val, receiver);
  },
});
proxy.count += 2;
console.log(ops.join("|") + "|" + target.count);`,
    options: [
      'get:count|set:count=3|3',
      'set:count=3|3',
      'get:count|set:count=3|1',
      'set:count=2|2',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`proxy.count += 2` FIRST reads `proxy.count` (`get:count` -> `1`), computes `1 + 2 = 3`, THEN writes `proxy.count = 3` (`set:count=3`) straight into `target` via `Reflect.set` (`target.count === 3`)!',
      '`+=` reads current value BEFORE writing back.',
      '`Reflect.set` forwarded `3` into underlying `target`.',
      '`1 + 2 === 3`.',
    ],
    executionSequence: [
      '`proxy.count += 2` reads `proxy.count` -> triggers `get` trap (`"get:count"`), returning `1`.',
      'Computes `1 + 2 = 3` and assigns -> triggers `set` trap (`"set:count=3"`), writing `target.count = 3`.',
    ],
    explanation:
      'Remember `proxy.count += n` fires BOTH `get` and `set` traps cleanly, AND writing back through `Reflect.set` returns `true` so strict mode stays happy!',
    hints: ['Does `x += 2` only perform a `set`, or both a `get` and a `set`?'],
    lessonSectionHint: 'How Property Reads & Compound Writes Trigger Proxy Traps',
  },
  {
    id: 'int-prx-q3',
    topicId: 'js-internals/property-attributes-and-proxies',
    type: 'mcq',
    difficulty: 'advanced',
    skillTier: 'intermediate',
    conceptTag: 'proxy-invariants-and-private-field-slot-limit',
    learningObjective: 'Understand `Proxy` limitations: native `#private` class fields and internal slots (`Map`, `Date`) reject unproxied `this` unless bound carefully!',
    prompt:
      'What happens when you wrap `const map = new Map(); const p = new Proxy(map, {}); p.get("k");` without custom method binding inside the `get` trap?',
    options: [
      'It throws `TypeError: Method Map.prototype.get called on incompatible receiver [object Object]` because `Proxy` lacks `[[MapData]]` internal slots (same issue with class `#private` fields unless functions bind to original `target`!)!',
      'All `Map`, `Set`, and `#private` fields forward automatically with zero setup',
      '`Proxy` strips `[[Prototype]]` from `Map` at runtime',
      '`p.get("k")` silently returns `null`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'A `Proxy` is an **exotic wrapper** without the target’s hidden internal slots (`[[MapData]]`, `[[DateValue]]`, `#private` WeakMap slots): `p.get("k")` calls `Map.prototype.get` with **`this === p` (the Proxy)** instead of `map`! Fix inside `get(t, prop, rec)` cleanly via `typeof val === "function" ? val.bind(t) : val` when proxying Maps/Classes with `#private` fields.',
      'Internal slots NEVER delegate through Proxy receivers automatically!',
      'Prototype lookup works cleanly — the failing check is the internal slot check on `this`.',
      'Calling `Map.prototype.get` on a Proxy receiver throws `TypeError`.',
    ],
    explanation:
      'Proxies intercept property/meta operations (`get`, `set`, `has`, `deleteProperty`, `apply`, `construct`), NOT hidden internal slots (`[[MapData]]`, `[[PrivateElements]]`)—and `Proxy` traps must ALSO obey non-configurable/non-writable **invariants**.',
    hints: ['What is `this` inside `p.get("k")` when `p` wraps a `new Map()`?'],
    lessonSectionHint: 'Proxy Internal-Slot Quirk (#private & Map/Date)',
  },
  {
    id: 'int-prx-q4',
    topicId: 'js-internals/property-attributes-and-proxies',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'build-reactive-onchange-proxy',
    learningObjective: 'Create an observable validation/notification `Proxy` wrapper that rejects invalid types cleanly and notifies on real changes.',
    prompt:
      'Write `createObservedObject(initialObj, onChange)`: return a `Proxy` wrapping `initialObj` whose `set(target, prop, value, receiver)` trap reads `const prev = target[prop]; const ok = Reflect.set(target, prop, value, receiver);`, calls `onChange(prop, value, prev)` ONLY when `ok && !Object.is(prev, value)`, and returns `ok`.',
    starterCode: `function createObservedObject(initialObj, onChange) {
  // Return a Proxy triggering onChange(prop, nextVal, prevVal) only on actual updates
}`,
    requirements: [
      'Use `Reflect.set(target, prop, value, receiver)` cleanly and return its boolean result (`ok`).',
      'Do NOT invoke `onChange` if assigning the identical value (`Object.is(prev, value)` — handles `NaN === NaN` cleanly too!).',
    ],
    examples: [
      { input: 'obj.x = 1 (was 0) -> triggers onChange("x", 1, 0); obj.x = 1 -> skipped!', output: 'Single notification only' },
    ],
    hints: [
      'Capture `const prev = target[prop];`, perform `const ok = Reflect.set(target, prop, value, receiver);`, then `if (ok && !Object.is(prev, value)) onChange(prop, value, prev); return ok;`.',
    ],
    testCases: [
      {
        id: 'tc-int-prx-observed',
        description: 'Notifies on actual value change via Object.is and avoids duplicate same-value fires',
        assertionCode: `
const changes = [];
const state = createObservedObject({ count: 0, score: NaN }, (k, next, prev) => changes.push([k, next, prev]));
state.count = 0; // Same value -> skip!
state.score = NaN; // Object.is(NaN, NaN) === true -> skip!
state.count = 5;
if (changes.length !== 1 || changes[0][0] !== "count" || changes[0][1] !== 5 || changes[0][2] !== 0) {
  throw new Error("Unexpected proxy changes: " + JSON.stringify(changes));
}`,
      },
    ],
    referenceSolution: `function createObservedObject(initialObj, onChange) {
  return new Proxy(initialObj, {
    set(target, prop, value, receiver) {
      const prev = target[prop];
      const ok = Reflect.set(target, prop, value, receiver);
      if (ok && !Object.is(prev, value)) {
        onChange(prop, value, prev);
      }
      return ok;
    },
  });
}`,
    solutionWalkthrough: [
      'Compare previous and new values using `Object.is` so setting `NaN` to `NaN` doesn’t emit fake updates.',
      'Return `ok` cleanly from `Reflect.set` to obey Strict Mode proxy invariants.',
    ],
    explanation:
      'Lightweight reactivity systems build directly on `Proxy` `set`/`deleteProperty` traps paired with `Reflect` operations.',
    lessonSectionHint: 'Building an Observable Wrapper With Proxy + Reflect',
  },
  {
    id: 'int-prx-q5',
    topicId: 'js-internals/property-attributes-and-proxies',
    type: 'mcq',
    difficulty: 'advanced',
    skillTier: 'advanced',
    conceptTag: 'proxy-invariant-non-configurable-property',
    learningObjective: 'Know why returning a fake value on a `non-configurable`, `non-writable` property from a Proxy `get` trap throws `TypeError` (**Proxy Invariant**).',
    prompt:
      'Suppose `const obj = Object.freeze({ apiVersion: 2 });` (`writable: false, configurable: false`). If a `Proxy` wrapping `obj` tries to return `99` when reading `.apiVersion`, what does JavaScript do?',
    options: [
      'Throws `TypeError` immediately (**Proxy Invariant violation**): a `Proxy` CANNOT falsify the value of an existing non-configurable, non-writable property on `target`!',
      'Returns `99` silently anyway',
      'Unfreezes `obj` automatically so `99` works',
      'Coerces `99` back to `2` cleanly without throwing',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'ECMAScript enforces strict **Proxy Invariants** on every trap (`get`, `getOwnPropertyDescriptor`, `ownKeys`) so frozen/sealed security invariants cannot be broken invisibly by a Proxy wrapper!',
      'Engine verification checks return value vs non-configurable, non-writable target property and throws `TypeError`.',
      'Frozen properties stay frozen forever.',
      'Invariant violations always throw `TypeError`.',
    ],
    explanation:
      'Understanding `Proxy` traps, `Reflect` forwarding, internal slots, and Proxy Invariants completes your mental model of ECMAScript’s meta-object protocol.',
    hints: ['Check ECMA-262 `[[Get]]` invariant rule for non-writable non-configurable target properties!'],
    lessonSectionHint: 'Proxy Invariants & Engine Contract Rules',
  },

  // =========================================================================
  // 3. js-internals/symbols-well-known-hooks (5 questions)
  // =========================================================================
  {
    id: 'int-sym-q1',
    topicId: 'js-internals/symbols-well-known-hooks',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'beginner',
    conceptTag: 'why-well-known-symbols-customize-ecmascript-protocols',
    learningObjective: 'Understand how Built-in Well-Known Symbols (`Symbol.iterator`, `Symbol.toPrimitive`, `Symbol.toStringTag`) hook custom objects cleanly into JS syntax & built-ins.',
    prompt:
      'Why did ECMAScript introduce built-in symbols like `Symbol.iterator` and `Symbol.toPrimitive` instead of reserving plain string method names like `obj.iterator()`?',
    options: [
      'Because unique Symbol keys NEVER collide accidentally with any string field name in older existing codebases while giving JS syntax (`for...of`, `...spread`, `+`, `String()`) official extension hooks!',
      'Because `Symbol` methods execute 10x faster than string methods',
      'Because plain string methods cannot be defined inside `class` syntax',
      'Because symbols encrypt object properties from `Object.getOwnPropertySymbols()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Before ES6, adding `.iterator` or `.contains` on `Array.prototype` broke legacy sites (`MooTools` / custom `.iterator` fields!)—Symbol keys live in an isolated non-string key space hidden from `Object.keys` and `for...in` cleanly!',
      'Symbols solve **namespace collision safety**, not arithmetic speed.',
      'Classes support string, computed, and symbol method keys alike cleanly.',
      '`Object.getOwnPropertySymbols()` (and `Reflect.ownKeys()`) CAN inspect Symbols — they are non-colliding metadata hooks, NOT security privacy.',
    ],
    explanation:
      'Well-known Symbols (`Symbol.iterator`, `Symbol.asyncIterator`, `Symbol.toPrimitive`, `Symbol.toStringTag`) act as ECMAScript’s collision-free customization protocols.',
    hints: ['Why couldn’t ECMAScript safely reserve `"iterator"` as a normal string property on existing user objects?'],
    lessonSectionHint: 'Why Well-Known Symbols Solve Protocol Collisions',
  },
  {
    id: 'int-sym-q2',
    topicId: 'js-internals/symbols-well-known-hooks',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'symbol-toprimitive-hints-string-number-default',
    learningObjective: 'Trace how `Symbol.toPrimitive(hint)` receives `"number"`, `"string"`, or `"default"` across `+`, `Number()`, and template literals.',
    prompt: 'What exact string prints when coercing `money` across three operations?',
    codeSnippet: `const money = {
  amount: 50,
  currency: "INR",
  [Symbol.toPrimitive](hint) {
    if (hint === "number") return this.amount;
    if (hint === "string") return this.amount + " " + this.currency;
    return this.currency + ":" + this.amount;
  },
};
console.log(Number(money) + "|" + \`\${money}\` + "|" + (money + ""));`,
    options: [
      '50|50 INR|INR:50',
      '50|INR:50|INR:50',
      '50|50 INR|50 INR',
      '[object Object]|[object Object]|[object Object]',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Number(money)` passes `"number"` (`50`), template interpolation `` `${money}` `` passes `"string"` (`"50 INR"`), and binary `money + ""` passes **`"default"`** (`"INR:50"`) cleanly!',
      'Template literals coerce explicitly via hint `"string"`, unlike binary `+` which passes `"default"`.',
      'Binary `+` always passes hint `"default"`, NOT `"string"`.',
      'Defining `[Symbol.toPrimitive]` overrides `valueOf`/`toString` fallback.',
    ],
    executionSequence: [
      '`Number(money)` calls `Symbol.toPrimitive("number")` -> `50`.',
      '`` `${money}` `` calls `Symbol.toPrimitive("string")` -> `"50 INR"`.',
      '`money + ""` calls `Symbol.toPrimitive("default")` -> `"INR:50"`.',
    ],
    explanation:
      'Binary `+` passes hint `"default"` because `+` could mean numeric addition OR string concatenation, whereas template/alert contexts pass `"string"` and unary `+`/math pass `"number"`.',
    hints: ['Notice the difference between template literal `"${money}"` hint (`"string"`) vs binary `+` hint (`"default"`).'],
    lessonSectionHint: 'Custom Coercion With Symbol.toPrimitive',
  },
  {
    id: 'int-sym-q3',
    topicId: 'js-internals/symbols-well-known-hooks',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'symbol-for-global-registry-vs-symbol-and-tostringtag',
    learningObjective: 'Distinguish unique `Symbol("x")` from cross-realm global registry `Symbol.for("x")`, plus `Symbol.toStringTag`.',
    prompt:
      'Compare `Symbol("app.id") === Symbol("app.id")` vs `Symbol.for("app.id") === Symbol.for("app.id")`, AND what `Object.prototype.toString.call(obj)` reads when `obj[Symbol.toStringTag] = "Cache"` is defined.',
    options: [
      '`Symbol("app.id")` creates a brand-new unique identity (`false`), whereas `Symbol.for("app.id")` looks up/reuses the **global runtime Symbol registry** (`true`), and `toStringTag` prints `"[object Cache]"`',
      'Both `Symbol(...) === Symbol(...)` and `Symbol.for(...) === Symbol.for(...)` evaluate to `true`',
      '`Symbol.for("x")` can never match across two files/iframes',
      '`Symbol.toStringTag` sets `JSON.stringify(obj)` output cleanly',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Symbol("k")` is ALWAYS globally unique; `Symbol.for("k")` shares keys intentionally even across iframe realms! Meanwhile `[Symbol.toStringTag]: "Cache"` cleanly customizes `Object.prototype.toString.call(obj)` -> `"[object Cache]"`.',
      '`Symbol("x")` takes `"x"` purely as a debugging label — two calls are never `===`.',
      'The entire purpose of `Symbol.for` is global registry sharing across realms!',
      '`toStringTag` affects `Object.prototype.toString`, NOT `JSON.stringify` (`toJSON()` does!).',
    ],
    explanation:
      'Use `Symbol("desc")` for collision-free local keys, `Symbol.for("pkg.key")` ONLY when intentionally sharing symbols across files/realms, and `[Symbol.toStringTag]` to label custom container types cleanly.',
    hints: ['Which factory consults a shared global table by key string: `Symbol(k)` or `Symbol.for(k)`?'],
    lessonSectionHint: 'Symbol() vs Symbol.for() & Symbol.toStringTag',
  },
  {
    id: 'int-sym-q4',
    topicId: 'js-internals/symbols-well-known-hooks',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'make-class-spreadable-and-convertible-with-symbols',
    learningObjective: 'Attach BOTH `[Symbol.toPrimitive]` and `[Symbol.toStringTag]` cleanly to a custom value class.',
    prompt:
      'Write a `class ScoreBadge` initialized via `constructor(points, label)`: give it a getter `[Symbol.toStringTag]` returning `"ScoreBadge"` AND `[Symbol.toPrimitive](hint)` returning `this.points` when `hint === "number"`, or `\`\${this.label}: \${this.points}\`` for `"string"` or `"default"`.',
    starterCode: `class ScoreBadge {
  // Implement constructor(points, label), [Symbol.toStringTag], and [Symbol.toPrimitive](hint)
}`,
    requirements: [
      '`Object.prototype.toString.call(badge)` must return `"[object ScoreBadge]"`.',
      '`Number(badge)` returns numeric `points`; template literal `` `${badge}` `` and `badge + ""` return `label + ": " + points`.',
    ],
    examples: [
      { input: 'const b = new ScoreBadge(95, "JS"); [Number(b), `${b}`, Object.prototype.toString.call(b)]', output: '[95, "JS: 95", "[object ScoreBadge]"]' },
    ],
    hints: [
      'Write `get [Symbol.toStringTag]() { return "ScoreBadge"; }` and `[Symbol.toPrimitive](hint) { return hint === "number" ? this.points : \`\${this.label}: \${this.points}\`; }`.',
    ],
    testCases: [
      {
        id: 'tc-int-sym-badge',
        description: 'Supports Symbol.toStringTag and Symbol.toPrimitive number/string/default',
        assertionCode: `
const badge = new ScoreBadge(95, "JS");
if (Object.prototype.toString.call(badge) !== "[object ScoreBadge]") throw new Error("Wrong toStringTag");
if (Number(badge) !== 95 || badge * 2 !== 190) throw new Error("Number coercion failed");
if (\`\${badge}\` !== "JS: 95" || (badge + "") !== "JS: 95") throw new Error("String/default coercion failed");`,
      },
    ],
    referenceSolution: `class ScoreBadge {
  constructor(points, label) {
    this.points = points;
    this.label = label;
  }
  get [Symbol.toStringTag]() {
    return "ScoreBadge";
  }
  [Symbol.toPrimitive](hint) {
    if (hint === "number") {
      return this.points;
    }
    return \`\${this.label}: \${this.points}\`;
  }
}`,
    solutionWalkthrough: [
      '`get [Symbol.toStringTag]()` hooks `Object.prototype.toString.call(instance)` cleanly without colliding with user fields.',
      '`[Symbol.toPrimitive](hint)` unifies numeric arithmetic and formatted string conversion cleanly.',
    ],
    explanation:
      'Customizing built-in `Symbol` methods integrates domain classes directly with JavaScript operators cleanly.',
    lessonSectionHint: 'Implementing Symbol Protocols on Classes',
  },
  {
    id: 'int-sym-q5',
    topicId: 'js-internals/symbols-well-known-hooks',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'object-keys-ignores-symbols-json-ignores-symbols',
    learningObjective: 'Know how `Object.keys`, `for...in`, `JSON.stringify`, `Object.assign`, and `Reflect.ownKeys` treat Symbol keys differently!',
    prompt:
      'Given `const s = Symbol("meta"); const obj = { a: 1, [s]: "secret" };`, which built-in DOES copy or include the `[s]` symbol property?',
    options: [
      '`Object.assign({}, obj)`, object spread `{ ...obj }`, `Object.getOwnPropertySymbols(obj)`, and `Reflect.ownKeys(obj)` — whereas `Object.keys`, `for...in`, and `JSON.stringify` SKIP Symbols cleanly!',
      '`JSON.stringify(obj)` preserves Symbol keys as strings',
      '`Object.keys(obj)` lists `["a", s]`',
      'None — Symbol keys are never copied even by `{ ...obj }` or `Object.assign`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Knowing which operations ignore Symbols (`Object.keys`, `for...in`, `JSON.stringify`) vs copy/inspect them (`{ ...obj }`, `Object.assign`, `Reflect.ownKeys`, `Object.getOwnPropertySymbols`) prevents nasty surprises when tagging metadata with Symbols!',
      '`JSON.stringify` drops ALL symbol-keyed properties and symbol values cleanly.',
      '`Object.keys` strictly returns enumerable own **string** keys.',
      'Surprising to many: enumerable own Symbol properties ARE copied by `Object.assign` and `{ ...obj }`!',
    ],
    explanation:
      'Symbols hide metadata from `Object.keys()` and `JSON.stringify()`, yet remain inspectable via `Reflect.ownKeys` and copied via `{ ...obj }`.',
    hints: ['Carefully contrast `Object.keys`/`JSON.stringify` against `Object.assign`/`{ ...obj }` and `Reflect.ownKeys`.'],
    lessonSectionHint: 'Which Operations Inspect or Skip Symbol Keys',
  },

  // =========================================================================
  // 4. js-internals/realms-engines-jit-hidden-classes (5 questions)
  // =========================================================================
  {
    id: 'int-eng-q1',
    topicId: 'js-internals/realms-engines-jit-hidden-classes',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'beginner',
    conceptTag: 'cross-realm-instanceof-array-pitfall',
    learningObjective: 'Understand why `iframeArr instanceof Array` returns `false` across realms (`vm`/iframes) whereas `Array.isArray(iframeArr)` succeeds!',
    prompt:
      'An `<iframe>` (or separate Node `vm` realm) passes an array `remoteItems` into your main window. Why does `remoteItems instanceof Array` return `false`, while `Array.isArray(remoteItems)` returns `true`?',
    options: [
      'Each ECMAScript **Realm** constructs its own distinct `Array`, `Object`, and `Array.prototype` globals — `instanceof Array` checks ONLY the main realm’s `Array.prototype`, whereas `Array.isArray()` checks internal array slot identity across ALL realms!',
      '`Array.isArray()` guesses by checking `.length >= 0` on any object',
      '`instanceof` ignores arrays longer than 10 items',
      '`iframe` arrays aren’t real ECMAScript arrays',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Every `iframe`, Worker, or `vm` context owns an independent **Realm** with separate intrinsic constructors (`iframe.contentWindow.Array !== window.Array`)! Checking `Array.isArray()`, `Error.isError` / `err?.name`, or explicit structure beats fragile cross-realm `instanceof`.',
      '`Array.isArray({ length: 0 })` returns `false` cleanly because it verifies true exotic Array internal slots!',
      '`instanceof` checks prototype chain identity regardless of array length.',
      'They ARE real exotic arrays—simply instantiated inside a different Realm’s `Array` constructor!',
    ],
    explanation:
      'Always reach for `Array.isArray(val)` instead of `val instanceof Array` so code works accurately across iframes, Node `vm` sandboxes, and cross-realm utilities.',
    hints: ['Do an `<iframe>` and parent page share the exact same `window.Array` constructor identity (`===`)?'],
    lessonSectionHint: 'Realms & Why Array.isArray Beats instanceof',
  },
  {
    id: 'int-eng-q2',
    topicId: 'js-internals/realms-engines-jit-hidden-classes',
    type: 'mcq',
    difficulty: 'advanced',
    skillTier: 'intermediate',
    conceptTag: 'ignition-interpreter-and-jit-speculative-optimization',
    learningObjective: 'Distinguish V8-style Baseline Bytecode Interpretation from Hot JIT Optimization & Deoptimization conceptually (without mistaking engine details for ECMAScript rules).',
    prompt:
      'In modern engines (like V8 Ignition + TurboFan/Maglev, SpiderMonkey Warp), why do functions NOT get fully machine-compiled right on first execution, and what triggers "deoptimization"?',
    options: [
      'Engines execute cold code immediately as lightweight **bytecode** with inline type feedback; only hot repeated functions get **speculatively JIT-compiled** into fast machine code based on observed shapes/types—and fall back (**deoptimize**) cleanly to bytecode if an unexpected type later violates those assumptions!',
      'ECMAScript requires engines to deoptimize every function calling `Promise`',
      'Bytecode is sent back to the server to recompile in JavaScript',
      'Engines parse the entire internet at startup and forbid dynamic types after line 1',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'JIT compilation avoids slow cold startup by interpreting quickly FIRST, profiling hot loops/object shapes, compiling optimized native machine instructions for steady shapes, and falling back safely to bytecode whenever dynamic inputs change shape!',
      'Async/Promise works smoothly inside JIT; deoptimization triggers specifically on violated runtime type/shape guards or `debugger`/overflow exceptions.',
      'Bytecode and JIT compilation happen purely inside your local JS engine.',
      'JavaScript stays 100% dynamically typed; JIT simply optimizes observed patterns.',
    ],
    explanation:
      'Note the important boundary: ECMAScript guarantees identical semantic outputs everywhere—JIT tiers, hidden classes, and inline caches are purely smart **engine optimization layers**, not spec guarantees.',
    hints: ['Think: why balance fast initial startup (bytecode) against hot-loop peak speed (JIT)?'],
    lessonSectionHint: 'Engine Pipeline: Parser -> Bytecode -> Speculative JIT',
  },
  {
    id: 'int-eng-q3',
    topicId: 'js-internals/realms-engines-jit-hidden-classes',
    type: 'mcq',
    difficulty: 'advanced',
    skillTier: 'intermediate',
    conceptTag: 'object-hidden-classes-consistent-property-order',
    learningObjective: 'Understand why creating all instances with identical properties in consistent order keeps Inline Caches fast (without premature obsession).',
    prompt:
      'In tight hot-loop constructors handling hundreds of thousands of `{ x, y }` records, why do engines optimize `class Point` / consistent `{ x, y, z: null }` layouts better than adding dynamic keys in varying orders or running `delete obj.x`?',
    options: [
      'Consistent property sets added in the **exact same order** let engines share one internal **Shape / Hidden Class** descriptor (`monomorphic` Inline Cache offsets), whereas random key orders or `delete` force slower dictionary transitions',
      'Because `delete obj.x` changes `typeof obj` to `"undefined"`',
      'Because ECMAScript throws `RangeError` if keys aren’t added alphabetically',
      'Because setting `z = undefined` deletes `x` from memory cleanly',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'When every `Point` builds `{ x, y, z }` in constructor order (initializing optional keys to `null`/`undefined` cleanly upfront instead of deleting properties later!), hot property reads turn into single direct memory-offset loads!',
      '`delete` leaves an object (`typeof === "object"`), yet often transitions fast shape descriptors into slower hash/dictionary mode.',
      'Order doesn’t matter alphabetically—merely keeping consistent construction order across instances of the same type.',
      'Initializing `this.z = null` up front preserves a single consistent Shape nicely!',
    ],
    explanation:
      'Writing idiomatic constructors/`class` shapes naturally (`this.x = x; this.y = y; this.meta = null;`) gives JIT engines clean shape sharing with zero weird micro-hacks!',
    hints: ['What happens cleanly when a `class` initializes ALL its fields upfront in the constructor vs mutating arbitrary shapes or calling `delete`?'],
    lessonSectionHint: 'Consistent Shapes / Hidden Classes & Avoiding delete',
  },
  {
    id: 'int-eng-q4',
    topicId: 'js-internals/realms-engines-jit-hidden-classes',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'consistent-object-shape-normalizer',
    learningObjective: 'Normalize ragged network payloads into uniform predictable objects cleanly (avoiding mixed missing keys and `delete`).',
    prompt:
      'Write `normalizeRecord(raw)`: accept any partial/irregular object `raw` and ALWAYS return a clean new object declaring the exact keys in exact consistent order `{ id: ..., name: ..., tag: ... }` — defaulting `id` to `String(raw?.id ?? "")`, `name` to `String(raw?.name ?? "Unknown")`, and `tag` to `raw?.tag ?? null` (never omitting `tag` or calling `delete`!).',
    starterCode: `function normalizeRecord(raw) {
  // Always return uniform { id, name, tag } shape cleanly
}`,
    requirements: [
      'Always construct exact keys `["id", "name", "tag"]` in identical order on every return.',
      'Default missing `tag` to `null` instead of conditionally omitting the property.',
    ],
    examples: [
      { input: 'normalizeRecord({ tag: "vip", id: 7 })', output: '{ id: "7", name: "Unknown", tag: "vip" } (Object.keys === ["id","name","tag"])' },
    ],
    hints: [
      'Return `{ id: String(raw?.id ?? ""), name: String(raw?.name ?? "Unknown"), tag: raw?.tag ?? null }`.',
    ],
    testCases: [
      {
        id: 'tc-int-eng-uniform-shape',
        description: 'Produces identical key order and defaults regardless of input key ordering',
        assertionCode: `
const a = normalizeRecord({ tag: "pro", name: "A", id: 1 });
const b = normalizeRecord({ id: 2 });
if (JSON.stringify(Object.keys(a)) !== '["id","name","tag"]' || JSON.stringify(Object.keys(b)) !== '["id","name","tag"]') {
  throw new Error("Key order inconsistent!");
}
if (b.id !== "2" || b.name !== "Unknown" || b.tag !== null) {
  throw new Error("Wrong defaults: " + JSON.stringify(b));
}`,
      },
    ],
    referenceSolution: `function normalizeRecord(raw) {
  return {
    id: String(raw?.id ?? ""),
    name: String(raw?.name ?? "Unknown"),
    tag: raw?.tag ?? null,
  };
}`,
    solutionWalkthrough: [
      'Always return the fixed object literal shape `{ id, name, tag }` with explicit defaults.',
      'Uniform shape order helps BOTH human readability/TypeScript cleanliness AND JIT inline caches cleanly.',
    ],
    explanation:
      'Normalizing external JSON at API boundaries keeps every downstream array element uniformly shaped AND eliminates random `undefined` key checks.',
    lessonSectionHint: 'Normalizing Uniform Shapes at Boundaries',
  },
  {
    id: 'int-eng-q5',
    topicId: 'js-internals/realms-engines-jit-hidden-classes',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'distinguish-ecmascript-spec-from-v8-engine-details',
    learningObjective: 'Explicitly separate language-guaranteed semantics from engine-specific optimizations (V8 vs SpiderMonkey vs JavaScriptCore).',
    prompt:
      'Why is confusing "V8 hidden-class inline caches" with "the ECMAScript specification" misleading for application engineers?',
    options: [
      'Hidden classes, JIT tiers, and generational GC are **engine optimizations** (not required by ECMAScript!) — V8, SpiderMonkey, and Safari’s JavaScriptCore implement them differently while all guaranteeing identical ECMAScript runtime results',
      'Safari JavaScriptCore cannot run `async/await` or `Array.isArray` cleanly',
      'ECMAScript explicitly mandates that V8 runs inside Firefox too',
      'Engine updates never change JIT heuristics cleanly',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Code for **ECMAScript semantics** FIRST (readable objects, clean classes, `Array.isArray` across realms), and treat hidden-class/JIT patterns strictly as profiled optimization tools — since engine internals change every release across Chromium, Firefox, and WebKit!',
      'All three engines implement modern ECMAScript cleanly.',
      'Chromium uses V8, Firefox uses SpiderMonkey, and WebKit/Safari uses JavaScriptCore.',
      'Engines continuously evolve JIT compilers (like Maglev/TurboFan, Sparkplug, FTL JIT).',
    ],
    explanation:
      'Always verify whether a rule lives in the **ECMA-262 specification** (true everywhere forever) or inside a specific **engine’s JIT heuristic** (subject to profiling and engine upgrades).',
    hints: ['Check whether ECMA-262 mentions V8 hidden classes or leaves representation free to engines.'],
    lessonSectionHint: 'Language Specification vs Engine Implementation Details',
  },

  // =========================================================================
  // 5. js-internals/ecmascript-spec-and-tc39-stages (5 questions)
  // =========================================================================
  {
    id: 'int-spec-q1',
    topicId: 'js-internals/ecmascript-spec-and-tc39-stages',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'tc39-stages-0-through-4-meaning',
    learningObjective: 'Know what TC39 Stages 0–4 mean so you don’t ship unstable Stage 1 syntax into production!',
    prompt:
      'At which TC39 proposal stage are specification text, Test262 conformance tests, and **multiple independent production browser implementations** completed—meaning the feature is officially finished and safe as part of standard ECMAScript?',
    options: [
      '**Stage 4 (Finished)** — ready for inclusion in the next yearly ECMA-262 edition (whereas Stage 1–2 designs can still change dramatically or be withdrawn!)',
      'Stage 0 (Strawperson — guaranteed never to change)',
      'Stage 1 (Proposal — means Chrome, Firefox, and Safari all shipped it cleanly)',
      'Stage 2 (Draft — final immutable spec text with zero changes allowed)',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'TC39 stages protect the web cleanly: **Stage 0** (initial idea) -> **Stage 1** (worth exploring problem) -> **Stage 2** (initial spec solution) -> **Stage 2.7 / Stage 3** (tests + implementation candidate; browsers begin implementing!) -> **Stage 4** (shipped in >= 2 engines + Test262 complete)! Avoid non-standard Stage 0–2 syntax in production.',
      'Stage 0 proposals change completely or drop altogether frequently.',
      'Stage 1 only marks committee interest in exploring a problem area.',
      'Stage 2 proposals still undergo heavy syntax & semantic changes (remember early Decorators evolving across multiple versions!).',
    ],
    explanation:
      'Check **TC39 stage** + real browser support (MDN / Can I Use / Node LTS) before adopting brand-new proposals in production libraries.',
    hints: ['At which final stage is Test262 + two independent implementations complete?'],
    lessonSectionHint: 'TC39 Standardization Pipeline (Stages 0–4)',
  },
  {
    id: 'int-spec-q2',
    topicId: 'js-internals/ecmascript-spec-and-tc39-stages',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'backwards-compatibility-dont-break-the-web',
    learningObjective: 'Understand TC39’s core **"Don’t break the web"** principle explaining historical JS quirks (`typeof null`, `Array.prototype.flat` name choice).',
    prompt:
      'Why couldn’t TC39 name `[1, [2]].flatten()` in ES2019 (naming it `.flat()` instead!) or fix `typeof null === "object"`?',
    options: [
      'Because breaking existing live websites ("Don’t break the web") is unacceptable—old sites and libraries like MooTools overwrote `Array.prototype.flatten` or depended on `typeof null === "object"`, so ECMAScript stays strictly backwards-compatible!',
      'Because JavaScript keywords forbid the word `flatten` cleanly',
      'Because `typeof null` returned `"null"` inside Chrome cleanly already',
      'Because TC39 drops older syntax every 2 years cleanly',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Known famously as **"SmooshGate"**: Firefox tested `.flatten()` and old MooTools sites crashed cleanly—so TC39 named it `.flat()` to preserve every 1990s/2000s webpage alive today! Unlike some languages with breaking v2->v3 jumps, JS never removes features that live websites still rely on.',
      '`flatten` isn’t a keyword — old libraries added incompatible `.flatten()` methods on `Array.prototype`!',
      'All browsers still return `"object"` for `typeof null` strictly to avoid breaking legacy `typeof x === "object"` branches.',
      'ECMAScript keeps backward compatibility continuously ("Don’t break the web").',
    ],
    explanation:
      'Understanding "Don’t break the web" makes every odd historical JS corner (`typeof null`, `.flat()`, `Number.isNaN` alongside global `isNaN`) make total engineering sense!',
    hints: ['Remember SmooshGate (`flatten` vs `flat`)! Why did TC39 avoid renaming/breaking old APIs?'],
    lessonSectionHint: '"Don’t Break the Web" & Evolutionary Compatibility',
  },
  {
    id: 'int-spec-q3',
    topicId: 'js-internals/ecmascript-spec-and-tc39-stages',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'abstract-operations-to-boolean-samevaluezero',
    learningObjective: 'Read ECMAScript Abstract Operations (`SameValueZero`, `ToNumeric`, `Completion Record`) cleanly in spec docs.',
    prompt:
      'When ECMA-262 specifies how `Array.prototype.includes` and `Set`/`Map` compare keys using **Abstract Operation `SameValueZero(x, y)`** instead of `===`, what exact behaviors does that single spec rule explain?',
    options: [
      '`NaN` matches `NaN` cleanly (`[NaN].includes(NaN) === true` and `Set` stores only one `NaN`), while `+0` and `-0` are still treated as equal (unlike `Object.is(+0, -0) === false`)!',
      '`SameValueZero` uses loose `==` coercion (`1 == "1"`) cleanly',
      '`SameValueZero` treats `+0` and `-0` as different Map keys',
      '`SameValueZero` compares objects structurally by property values',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'ECMA-262 defines internal Abstract Operations like `IsStrictlyEqual` (`===`), `SameValue` (`Object.is`), and `SameValueZero` (`Map`/`Set`/`includes`) cleanly in one table—explaining why `[NaN].indexOf(NaN)` (`-1`, uses `===`) differs from `[NaN].includes(NaN)` (`true`, uses `SameValueZero`)!',
      'No type coercion occurs in `SameValueZero` (`Map` keeps `1` vs `"1"` distinct!).',
      '`SameValue` (`Object.is`) distinguishes `+0`/`-0`; `SameValueZero` merges `+0` and `-0`.',
      'Objects compare by reference identity (`SameObject`), not deep structural equality.',
    ],
    explanation:
      'Reading spec Abstract Operations like `SameValueZero`, `ToPropertyKey`, and `Completion Record` demystifies every edge case in JS cleanly without memorizing random trivia.',
    hints: ['Compare `===` vs `Object.is` (`SameValue`) vs `Map`/`Set`/`.includes` (`SameValueZero`) on `NaN` and `-0/+0`.'],
    lessonSectionHint: 'Reading Spec Abstract Operations (SameValueZero)',
  },
  {
    id: 'int-spec-q4',
    topicId: 'js-internals/ecmascript-spec-and-tc39-stages',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'implement-samevaluezero-comparison-spec',
    learningObjective: 'Translate the ECMA-262 `SameValueZero(x, y)` abstract operation directly into exact JavaScript code.',
    prompt:
      'Translate the ECMAScript `SameValueZero(x, y)` algorithm into `sameValueZero(x, y)`: return `true` when `x === y` (note: `+0 === -0` is ALREADY `true` cleanly!) OR when BOTH `Number.isNaN(x)` AND `Number.isNaN(y)` are `true`; return `false` otherwise.',
    starterCode: `function sameValueZero(x, y) {
  // Implement ECMA-262 SameValueZero(x, y): === OR both NaN!
}`,
    requirements: [
      'Treat `NaN` and `NaN` as equal (`true`), WITHOUT wrapping strings into `NaN` (`sameValueZero("abc", NaN)` MUST be `false`!).',
      'Treat `+0` and `-0` as equal (`true`) and avoid loose coercion (`sameValueZero(1, "1") === false`).',
    ],
    examples: [
      { input: 'sameValueZero(NaN, NaN), sameValueZero(+0, -0), sameValueZero(1, "1")', output: 'true, true, false' },
    ],
    hints: [
      'Wait: in JavaScript, `x === y || (Number.isNaN(x) && Number.isNaN(y))` (or `x === y || (x !== x && y !== y)`) matches ECMA-262 `SameValueZero` word-for-word!',
    ],
    testCases: [
      {
        id: 'tc-int-spec-samevaluezero',
        description: 'Matches NaN with NaN, merges +0/-0, and forbids coercion cleanly',
        assertionCode: `
if (sameValueZero(NaN, NaN) !== true) throw new Error("NaN should match NaN");
if (sameValueZero(+0, -0) !== true) throw new Error("+0 and -0 should match in SameValueZero");
if (sameValueZero(1, "1") !== false || sameValueZero("foo", NaN) !== false) throw new Error("Coercion leaked!");`,
      },
    ],
    referenceSolution: `function sameValueZero(x, y) {
  return x === y || (Number.isNaN(x) && Number.isNaN(y));
}`,
    solutionWalkthrough: [
      '`x === y` handles strict identity AND returns `true` for `+0 === -0`.',
      '`Number.isNaN(x) && Number.isNaN(y)` adds `NaN === NaN` equality cleanly without falsifying strings like legacy `isNaN("foo")`.',
    ],
    explanation:
      'Knowing spec algorithms lets you implement `Set`/`Map`-grade equality checks reliably in 1 clean line.',
    lessonSectionHint: 'Implementing Spec Rules Directly in Code',
  },
  {
    id: 'int-spec-q5',
    topicId: 'js-internals/ecmascript-spec-and-tc39-stages',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'distinguish-ecma262-vs-whatwg-vs-nodejs-specs',
    learningObjective: 'Verify where ANY JavaScript API lives (`ECMA-262` vs `WHATWG DOM/Fetch` vs `Node.js` stdlib) in documentation.',
    prompt:
      'Why does checking whether an identifier is defined in **ECMA-262** vs **WHATWG** vs **Node.js docs** tell you immediately where your code can run safely?',
    options: [
      '**ECMA-262** APIs (`Promise`, `Map`, `Intl`, `Proxy`, `JSON`) run in EVERY compliant JS engine; **WHATWG/W3C** APIs (`document`, `localStorage`, `requestAnimationFrame`) belong to browser hosts; **Node.js APIs** (`node:fs`, `process`) belong to Node/server runtimes (with `fetch`/`URL`/`crypto` bridging web-standard runtimes)!',
      'ECMA-262 specifies CSS styling rules alongside `Array.prototype.map`',
      'Browser Web APIs (`document.body`) are required inside ECMA-262',
      'Node.js cannot execute ECMAScript `Proxy` or `Symbol`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Knowing which standard owns an API (`ECMA-262` vs `WHATWG` vs `Node.js`) lets you reuse pure logic seamlessly across servers, workers, CLI tools, and browsers without unexpected `ReferenceError` crashes!',
      'CSS is specified by W3C CSSWG; ECMA-262 defines the core programming language.',
      'Core ECMAScript has zero knowledge of HTML or DOM windows.',
      'Node runs V8 implementing full ECMA-262 (`Proxy`, `Symbol`, `Intl`, `Map`, `Promise`, `WeakRef`).',
    ],
    explanation:
      'Completing the JS curriculum with clear spec-ownership awareness prepares you directly for React (pure UI component trees) and Next.js (strict Server vs Client Browser execution boundaries)!',
    hints: ['Check which standard owns `Promise`/`Map` vs `document`/`localStorage` vs `node:fs`.'],
    lessonSectionHint: 'Navigating ECMA-262, WHATWG & Node.js Boundaries',
  },
];
