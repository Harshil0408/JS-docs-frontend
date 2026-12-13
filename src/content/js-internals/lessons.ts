import type { TopicContentBundle } from '@/content/types';
import { jsInternalsQuestions } from '@/content/js-internals/questions';

const qFor = (topicId: string) =>
  jsInternalsQuestions.filter((q) => q.topicId === topicId);

export const JS_INTERNALS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-internals/strict-mode-and-sloppy-quirks',
    guide: {
      officialDefinition: {
        definition:
          'Strict Mode (introduced in ES5) is a restricted variant of ECMAScript selected via `"use strict";` directive prologue OR entered automatically by ES Modules and `class` bodies that turns silent assignment failures and unsafe sloppy defaults into explicit runtime/syntax errors.',
        simpleExplanation:
          'Older JavaScript hid bugs quietly (creating global variables on typos, ignoring writes to frozen objects, defaulting `this` inside standalone functions to `window`). Modern ES Modules and `class` bodies turn **Strict Mode** on automatically so silent mistakes fail loudly immediately.',
        specOrigin: 'ecmascript',
        specNote: 'ECMA-262 Strict Mode Code (automatic for Module code & Class bodies).',
      },
      keyTerms: [
        { term: 'Automatic Strict Contexts', explanation: '**ES Modules** (`import`/`export`/`type="module"`) and **`class` bodies** ALWAYS run strictly—zero `"use strict";` line needed.' },
        { term: 'Silent Failure -> `TypeError`', explanation: 'Writing onto `Object.freeze` objects or deleting non-configurable props throws `TypeError` immediately instead of doing nothing silently.' },
        { term: 'Unbound `this === undefined`', explanation: 'Calling standalone `fn()` leaves `this === undefined` in strict code rather than exposing global `window`/`globalThis`.' },
      ],
      basicSyntax: {
        title: 'Directive Prologue vs Automatic ESM Strictness',
        code: `function runStrictCheck() {
  "use strict";
  return this === undefined;
}
console.log(runStrictCheck());`,
        output: 'true',
        parts: [
          { token: '"use strict";', meaning: 'Must appear BEFORE any executable statements in classic scripts/functions (ignored if put after code!).' },
        ],
      },
      problemSolved:
        'Sloppy mode allowed spelling errors (`userNmae = "Ada"`) to create stray global variables, muted `Object.freeze` violations without warning, and exposed `globalThis` when methods lost their receiver.',
      understanding: [
        'Strict mode doesn’t add new runtime features—it tightens language safety rules so bugs surface right where they occur. In a classic script without `"use strict";`, typing `countr = 1` creates `globalThis.countr` invisibly across unrelated files, whereas Strict Mode raises `ReferenceError: countr is not defined` on the exact faulty line.',
        'Remember two placement rules if working in non-module scripts: `"use strict";` MUST be the very first statement (placing even `let x = 1;` beforehand turns `"use strict";` into an ignored string literal!), and prefer authoring ES Modules cleanly where strictness cannot be turned off accidentally.',
      ],
      howItWorks: [
        'During script parsing/instantiation, the parser detects directive prologues, ES Module boundaries, or `class` bodies and sets the internal strictness flag cleanly.',
        'Write/delete abstract operations (`PutValue`, `DeletePropertyOrThrow`) inspect that strictness flag before deciding whether failed operations silently return `false` or throw `TypeError`/`ReferenceError`.',
      ],
      practicalExamples: [
        {
          title: 'Observing Strict Mode Protection on Frozen Config',
          level: 'practical',
          context: 'Verify frozen app configuration throws immediately when mutated accidentally.',
          fileName: 'strict-freeze.js',
          code: `export function attemptFrozenEdit(config) {
  try {
    config.port = 9999;
    return "muted-sloppy";
  } catch (err) {
    return err instanceof TypeError ? "caught-strict-typeerror" : "other";
  }
}

const cfg = Object.freeze({ port: 3000 });
console.log(attemptFrozenEdit(cfg));`,
          output: '"caught-strict-typeerror"',
          explanation: 'Inside ES Modules, Strict Mode is automatic so `Object.freeze` assignment failures never go undetected.',
        },
      ],
      commonMistakes: [
        {
          title: 'Placing "use strict"; AFTER a statement in a classic script',
          brokenCode: `var version = 1;
"use strict"; // Silently IGNORED! Still sloppy mode!`,
          explanation: 'Any statement prior to `"use strict";` terminates the directive prologue.',
          fix: 'Move `"use strict";` to line 1 (or better yet, use ES Modules cleanly).',
        },
      ],
      whenToUse: [
        'Write modern ES Modules and classes everywhere so Strict Mode enforces safety automatically.',
      ],
      whenToAvoid: [
        'Avoid concatenating sloppy third-party scripts into one global script wrapped blindly in top-level `"use strict";` without testing—isolate inside modules.',
      ],
      thingsWorthRemembering: [
        'ES Modules and `class` bodies are ALWAYS strictly checked automatically.',
        'Standalone `this === undefined`, `ReferenceError` on undeclared writes, and `TypeError` on frozen mutations protect you silently every day.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Strict Mode',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode',
          source: 'MDN',
          note: 'Complete catalog of sloppy quirks eliminated by strict mode.',
        },
      ],
      relatedTopicIds: ['js-modules/es-modules-import-export', 'js-internals/property-attributes-and-proxies'],
    },
    questions: qFor('js-internals/strict-mode-and-sloppy-quirks'),
  },

  {
    topicId: 'js-internals/property-attributes-and-proxies',
    guide: {
      officialDefinition: {
        definition:
          '`Proxy(target, handler)` wraps an object with custom traps overriding ECMAScript internal object methods (`[[Get]]`, `[[Set]]`, `[[HasProperty]]`), normally paired with `Reflect` methods that preserve `receiver` binding and exact boolean/descriptor semantics.',
        simpleExplanation:
          'A **`Proxy`** puts a programmable checkpoint in front of an object so reads (`get`), writes (`set`), and `in` checks pass through your handler functions first. Forwarding calls through **`Reflect`** keeps getters’ `this` working properly while obeying engine invariants.',
        specOrigin: 'ecmascript',
        specNote: 'ECMA-262 `Proxy` Objects & `Reflect` Namespace (Internal Methods `[[Get]]`, `[[Set]]`).',
      },
      keyTerms: [
        { term: '`Proxy` Traps', explanation: 'Handler hooks (`get`, `set`, `has`, `deleteProperty`, `ownKeys`) intercepting meta-operations transparently.' },
        { term: '`Reflect` Forwarding', explanation: 'Matches Proxy traps 1-to-1 (`Reflect.get(t, p, receiver)` / `Reflect.set(...)`) preserving `this === receiver` on inherited getters!' },
        { term: 'Internal Slot Limitation', explanation: '`Proxy` instances lack `[[MapData]]` or class `#private` slots—forward bound methods via `val.bind(target)` if wrapping native collections/private classes!' },
      ],
      basicSyntax: {
        title: 'Intercepting Reads & Writes With Proxy + Reflect',
        code: `const data = { count: 0 };
const tracked = new Proxy(data, {
  set(target, prop, value, receiver) {
    console.log("Setting", prop, "->", value);
    return Reflect.set(target, prop, value, receiver);
  },
});
tracked.count = 5;`,
        output: 'Setting count -> 5',
        parts: [
          { token: 'Reflect.set(...)', meaning: 'Applies write to `target` cleanly and returns `true`/`false` so Strict Mode never throws missing-boolean `TypeError`.' },
        ],
      },
      problemSolved:
        'Implementing fine-grained observable state, runtime validation guards, and negative-index wrappers previously required patching fixed properties upfront—`Proxy` intercepts even dynamically added properties cleanly.',
      understanding: [
        'Three rules separate safe `Proxy` code from subtle bugs: first, **always return via `Reflect.get(target, prop, receiver)` / `Reflect.set(...)`** cleanly so inherited getters compute with `this === receiver` (keeping nested proxies reactive!) and Strict Mode `set` returns proper booleans.',
        'Second, proxies cannot break **Proxy Invariants**: if `target` owns a `non-configurable` and `non-writable` property (`Object.freeze`), returning a contradictory value from `get` throws `TypeError`. Third, built-ins like `Map`, `Set`, `Date`, and `#private` class fields inspect hidden internal engine slots on `this` directly—if you call `proxiedMap.get("x")` where `get` didn’t bind `val.bind(target)`, `this` is the Proxy rather than the `Map`, throwing an incompatible receiver `TypeError`!',
      ],
      howItWorks: [
        'Property access (`proxy.x`) invokes the Proxy exotic `[[Get]](P, Receiver)` internal method, invoking `handler.get(target, P, Receiver)` if provided.',
        'Compound assignments (`proxy.x += 1`) execute BOTH `[[Get]]` first and `[[Set]]` afterward.',
      ],
      practicalExamples: [
        {
          title: 'Defensive Runtime Schema Guard Proxy With Reflect',
          level: 'engineering',
          context: 'Prevent assigning wrong primitive types onto configuration properties at runtime.',
          fileName: 'validated-proxy.js',
          code: `export function createTypedConfig(initial) {
  return new Proxy(initial, {
    set(target, prop, value, receiver) {
      if (prop === "retries" && (typeof value !== "number" || value < 0)) {
        throw new TypeError("retries must be a non-negative number");
      }
      return Reflect.set(target, prop, value, receiver);
    },
  });
}

const cfg = createTypedConfig({ retries: 2 });
cfg.retries = 5;
console.log(cfg.retries);`,
          output: '5',
          explanation: 'Enforces invariant checks dynamically on writes while passing clean valid writes via `Reflect.set`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Returning undefined/falsy instead of boolean true from a Proxy set() trap',
          brokenCode: `new Proxy({}, { set(t, k, v) { t[k] = v; /* forgot return true! */ } });`,
          explanation: 'Strict Mode throws `TypeError: \'set\' on proxy: trap returned falsy` on EVERY property assignment!',
          fix: 'Always `return Reflect.set(t, k, v, receiver);`.',
        },
      ],
      whenToUse: [
        'Use `Proxy` + `Reflect` cleanly for library state tracking, test spies, or validated dynamic config boundaries.',
      ],
      whenToAvoid: [
        'Avoid proxying hot inner tight loops or expecting native `Map`/`Date`/`#private` methods to forward without method `.bind(target)`.',
      ],
      thingsWorthRemembering: [
        'Pair `Proxy` traps with `Reflect` forwarding (`receiver` argument!) cleanly.',
        'Proxies obey frozen/non-configurable invariants and fail built-in internal slot checks (`Map`, `#private`) unless methods bind to `target`.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Proxy',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy',
          source: 'MDN',
          note: 'Covers all 13 handler traps, invariants, revocable proxies, and internal-slot gotchas.',
        },
        {
          label: 'MDN: Reflect',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect',
          source: 'MDN',
          note: 'Reference for meta-operations matching Proxy trap signatures cleanly.',
        },
      ],
      relatedTopicIds: ['js-oop/getters-setters-and-descriptors', 'js-internals/symbols-well-known-hooks'],
    },
    questions: qFor('js-internals/property-attributes-and-proxies'),
  },

  {
    topicId: 'js-internals/symbols-well-known-hooks',
    guide: {
      officialDefinition: {
        definition:
          '`Symbol` is an immutable primitive producing unique non-string property keys; Built-in Well-Known Symbols (`Symbol.iterator`, `Symbol.toPrimitive`, `Symbol.toStringTag`) standardize collision-free extension hooks across ECMAScript operators and protocols.',
        simpleExplanation:
          'Unlike strings, `Symbol("meta")` creates a guaranteed unique key that NEVER collides with anyone else’s object fields and stays hidden from `Object.keys()` and `JSON.stringify()`. Built-in hooks like **`Symbol.toPrimitive`** and **`Symbol.toStringTag`** plug your classes straight into JS operators.',
        specOrigin: 'ecmascript',
        specNote: 'ECMA-262 `Symbol` Objects, Global Symbol Registry (`Symbol.for`), & Well-Known Symbols.',
      },
      keyTerms: [
        { term: '`Symbol("x")` vs `Symbol.for("x")`', explanation: '`Symbol("x")` is always unique (`!==`); `Symbol.for("x")` retrieves a shared key from the cross-realm global Symbol registry.' },
        { term: '`Symbol.toPrimitive(hint)`', explanation: 'Overrides `+` (`"default"`), `` `${x}` `` (`"string"`), and `Number(x)` / `*` (`"number"`) cleanly.' },
        { term: '`Symbol.toStringTag`', explanation: 'Customizes `Object.prototype.toString.call(x)` -> `"[object MyTag]"`, hidden cleanly from `Object.keys` and `JSON.stringify`.' },
      ],
      basicSyntax: {
        title: 'Custom Coercion & Tag Hooks With Symbols',
        code: `const box = {
  value: 10,
  [Symbol.toStringTag]: "Box",
  [Symbol.toPrimitive](hint) { return hint === "number" ? this.value : \`Box(\${this.value})\`; },
};
console.log(Number(box), \`\${box}\`, Object.prototype.toString.call(box));`,
        output: '10 "Box(10)" "[object Box]"',
        parts: [
          { token: '[Symbol.toPrimitive]', meaning: 'Computed symbol key called directly by ECMAScript `ToPrimitive` coercion.' },
          { token: '[Symbol.toStringTag]', meaning: 'Tag returned inside `[object ...]` cleanly.' },
        ],
      },
      problemSolved:
        'Using string property names like `.type` or `.iterator` risks overwriting user data or getting serialized unexpectedly into JSON APIs—Symbols give libraries and ECMAScript specs safe, orthogonal extension channels.',
      understanding: [
        'Symbols bridge two distinct needs smoothly: **private-collision-safe metadata keys** (hidden from `Object.keys`, `for...in`, and `JSON.stringify`, though visible via `Reflect.ownKeys`, `Object.getOwnPropertySymbols`, and copied cleanly by `Object.assign` / `{ ...obj }`!) and **language protocols** (`Symbol.iterator`, `Symbol.asyncIterator`, `Symbol.toPrimitive`, `Symbol.toStringTag`).',
        'Remember that Symbols are **NOT** cryptographic security privacy (unlike `#private` fields or closures, anyone can list them with `Reflect.ownKeys(obj)`): use Symbols purely to prevent accidental name collisions cleanly.',
      ],
      howItWorks: [
        'Each `Symbol(desc)` invocation generates an internal unique symbol identity; `Symbol.for(key)` checks the runtime’s GlobalSymbolRegistry first.',
        'Engine coercion (`ToPrimitive`) inspects `input[@@toPrimitive]` BEFORE calling `.valueOf()` / `.toString()`.',
      ],
      practicalExamples: [
        {
          title: 'Symbol Keys Stay Hidden From JSON.stringify Yet Work With Reflect.ownKeys',
          level: 'practical',
          context: 'Attach non-serialized internal tracking IDs alongside clean API JSON payloads.',
          fileName: 'symbol-metadata.js',
          code: `const INTERNAL_TRACE = Symbol("traceId");

export function tagPayload(data, traceId) {
  return { ...data, [INTERNAL_TRACE]: traceId };
}

const tagged = tagPayload({ ok: true }, "req-99");
console.log(JSON.stringify(tagged), tagged[INTERNAL_TRACE]);`,
          output: '\'{"ok":true}\' "req-99"',
          explanation: '`JSON.stringify` cleanly omits Symbol-keyed fields while internal code reads `tagged[INTERNAL_TRACE]` effortlessly.',
        },
      ],
      commonMistakes: [
        {
          title: 'Assuming Symbol properties provide unbreakable security privacy',
          brokenCode: `const SECRET = Symbol("token"); const obj = { [SECRET]: "123" }; // Object.getOwnPropertySymbols(obj) reads it!`,
          explanation: 'Symbols prevent name collisions, NOT access isolation.',
          fix: 'Use `#private` class fields or lexical closures when callers must NOT inspect private state.',
        },
      ],
      whenToUse: [
        'Use well-known Symbols to make custom containers iterable/convertible cleanly and local `Symbol()` keys to tag metadata safely without polluting JSON or `Object.keys()`.',
      ],
      whenToAvoid: [
        'Avoid expecting `JSON.stringify` to keep Symbol properties or thinking `Symbol("k") === Symbol("k")`.',
      ],
      thingsWorthRemembering: [
        '`Object.keys()`, `for...in`, and `JSON.stringify()` skip Symbols; `Object.assign`, `{ ...obj }`, and `Reflect.ownKeys()` include them!',
        'Use `#private` fields/closures for true encapsulation; use `Symbol` for collision-free keys & spec hooks.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Symbol',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol',
          source: 'MDN',
          note: 'Covers Symbol.for, Symbol.iterator, Symbol.toPrimitive, Symbol.toStringTag, and reflection rules.',
        },
      ],
      relatedTopicIds: ['js-iterators/generators-yield-for-await', 'js-internals/property-attributes-and-proxies'],
    },
    questions: qFor('js-internals/symbols-well-known-hooks'),
  },

  {
    topicId: 'js-internals/realms-engines-jit-hidden-classes',
    guide: {
      officialDefinition: {
        definition:
          'Every browser frame, Worker, or VM context instantiates an isolated ECMAScript **Realm** with distinct global intrinsic constructors, while engines optimize execution through bytecode interpreters, speculative JIT compilers, and internal object Shapes (**Hidden Classes**).',
        simpleExplanation:
          'Two things demystify engine internals fast: first, every `<iframe>` / VM context owns its OWN separate `Array` constructor (**Realms**), which is why `Array.isArray(x)` works across frames while `x instanceof Array` fails! Second, engines compile hot code via **JIT** assuming steady object Shapes (engine optimization, NOT language spec!).',
        specOrigin: 'ecmascript',
        specNote: 'Distinguishes ECMA-262 Realms (spec behavior) cleanly from V8/SpiderMonkey/JSC JIT & Shape optimizations (engine details).',
      },
      keyTerms: [
        { term: 'ECMAScript Realm', explanation: 'An isolated global object + set of intrinsic objects (`Array`, `Object`, `Error`). Always prefer `Array.isArray()` over `instanceof Array` across frames!' },
        { term: 'Bytecode + Speculative JIT + Deopt', explanation: 'Engines interpret bytecode fast on startup, JIT-compile hot steady functions, and cleanly deoptimize back to bytecode if types/shapes change unexpectedly.' },
        { term: 'Object Shapes / Hidden Classes', explanation: 'Engine-internal property-offset descriptors shared when constructors build identical keys in consistent order cleanly (avoiding `delete`).' },
      ],
      basicSyntax: {
        title: 'Uniform Object Initialization & Cross-Realm Checking',
        code: `class Item {
  constructor(id, tag = null) {
    this.id = id;
    this.tag = tag; // Same shape whether tag is supplied or null!
  }
}
console.log(Array.isArray([]), new Item(1).tag);`,
        output: 'true null',
        parts: [
          { token: 'this.tag = tag', meaning: 'Declares all fields consistently up front so instances share one clean Shape.' },
          { token: 'Array.isArray(...)', meaning: 'Cross-realm safe check inspecting internal exotic array slot rather than local realm `Array.prototype`.' },
        ],
      },
      problemSolved:
        'Using `x instanceof Array` breaks subtly on data returned from `<iframe>`s or VM sandboxes, while chasing "micro-JIT tricks" without knowing spec vs engine boundaries creates brittle unreadable code.',
      understanding: [
        'Understanding **Realms** keeps shared utilities bug-free: an array instantiated inside an `<iframe>` or Node `vm` inherits from THAT realm’s `Array.prototype`, so parent-window `arr instanceof Array` returns `false`! Built-ins like `Array.isArray(x)` verify true internal exotic array identity across ANY realm cleanly.',
        'At the performance layer, always separate **what ECMAScript promises** from **how V8/SpiderMonkey/JavaScriptCore implement it**. All modern JS engines optimize fast startup via bytecode interpreters and compile hot repeated functions speculatively based on consistent object Shapes—simply writing clean uniform object shapes (initializing fields in consistent constructor order and avoiding `delete`) helps engines naturally without writing weird unreadable code.',
      ],
      howItWorks: [
        'Parser -> AST -> Bytecode interpreter executes code immediately while gathering inline property-type feedback.',
        'Hot loops trigger optimizing JIT compilation; shape assumptions (`Point { x, y }`) emit direct offset lookups and deoptimize cleanly back to bytecode if an unseen shape/type arrives.',
      ],
      practicalExamples: [
        {
          title: 'Normalizing Uniform Records at Module Boundaries',
          level: 'engineering',
          context: 'Keep irregular network data cleanly uniform for both human logic and engine shape predictability.',
          fileName: 'uniform-shapes.js',
          code: `export function toNormalizedUser(raw) {
  return {
    id: String(raw?.id ?? ""),
    role: String(raw?.role ?? "guest"),
    active: Boolean(raw?.active),
  };
}

console.log(Object.keys(toNormalizedUser({ active: 1, id: 9 })).join(","));`,
          output: '"id,role,active"',
          explanation: 'Every returned user object owns identical property slots in identical order—predictable for logic AND fast for inline caches.',
        },
      ],
      commonMistakes: [
        {
          title: 'Relying on x instanceof Array across iframes or Node vm contexts',
          brokenCode: `if (payload instanceof Array) processList(payload); // Fails for cross-iframe arrays!`,
          explanation: 'Different realms have distinct `Array.prototype` references.',
          fix: 'Always write `if (Array.isArray(payload)) ...`.',
        },
      ],
      whenToUse: [
        'Use `Array.isArray()` everywhere, normalize irregular objects into uniform shapes, and initialize `class` fields consistently in constructors.',
      ],
      whenToAvoid: [
        'Don’t contort application code around unmeasured V8 JIT rumors—profile hot paths first and keep ECMAScript semantics clean.',
      ],
      thingsWorthRemembering: [
        '`Array.isArray(x)` works across all Realms (`iframe`s / workers / VM); `x instanceof Array` does NOT.',
        'JIT tiers & Hidden Classes are engine-internal optimizations, never ECMAScript specification rules.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Array.isArray() & Cross-Realm Checking',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray',
          source: 'MDN',
          note: 'Explains why Array.isArray beats instanceof across iframes and realms.',
        },
      ],
      relatedTopicIds: ['js-internals/ecmascript-spec-and-tc39-stages', 'js-engineering/performance-dom-paint-memory-leaks'],
    },
    questions: qFor('js-internals/realms-engines-jit-hidden-classes'),
  },

  {
    topicId: 'js-internals/ecmascript-spec-and-tc39-stages',
    guide: {
      officialDefinition: {
        definition:
          'ECMA-262 defines JavaScript’s normative runtime algorithms using precise Abstract Operations (such as `SameValueZero`, `ToPrimitive`, `ToPropertyKey`), evolved through TC39’s 5-stage (Stages 0–4) consensus process preserving backwards web compatibility.',
        simpleExplanation:
          'Ever wonder why `[NaN].includes(NaN)` is `true` while `[NaN].indexOf(NaN)` is `-1`, why TC39 named `.flat()` instead of `.flatten()`, or whether a shiny new syntax feature is actually safe to use? The **TC39 Stage process** and **ECMA-262 spec operations** answer every question systematically.',
        specOrigin: 'ecmascript',
        specNote: 'ECMA-262 Specification Terminology, Abstract Operations, Test262, & TC39 Process.',
      },
      keyTerms: [
        { term: 'TC39 Stages 0–4', explanation: '0 Idea -> 1 Proposal -> 2 Draft Spec -> 3 Candidate (browsers start implementing) -> **4 Finished** (Test262 + >= 2 engines shipped!).' },
        { term: '"Don’t Break the Web"', explanation: 'TC39 avoids removing or breaking old live sites (`typeof null === "object"`, `.flat()` over `.flatten()`), maintaining continuity since 1995.' },
        { term: '`SameValueZero` vs `===` vs `Object.is`', explanation: '`===` differs on `NaN` (`false`) and `-0/+0` (`true`); `SameValue` (`Object.is`) distinguishes `-0/+0`; `SameValueZero` (`Set`/`Map`/`.includes`) matches `NaN` cleanly while merging `-0/+0`!' },
      ],
      basicSyntax: {
        title: 'Translating Spec Equality Rules Directly',
        code: `const sameValueZero = (x, y) => x === y || (Number.isNaN(x) && Number.isNaN(y));
console.log(sameValueZero(NaN, NaN), sameValueZero(+0, -0), Object.is(+0, -0));`,
        output: 'true true false',
        parts: [
          { token: 'SameValueZero', meaning: 'Used by `Map`, `Set`, and `Array.prototype.includes` across ECMAScript.' },
          { token: 'Object.is (SameValue)', meaning: 'Used for exact bit-level checks distinguishing `+0` vs `-0` AND matching `NaN`.' },
        ],
      },
      problemSolved:
        'Memorizing disconnected JavaScript edge cases ("why did `Set` match `NaN` when `indexOf` missed it?") leaves gaps—reading spec operations and knowing spec boundaries gives permanent clarity across all future ES releases.',
      understanding: [
        'First, understand how language evolution stays safe: NEVER treat a Stage 0–2 proposal blog post as finished JavaScript—many early drafts shift syntax or get withdrawn completely before **Stage 4** (where Test262 conformance tests + multiple shipping engine implementations complete). Verify browser/Node compatibility cleanly via MDN compatibility tables.',
        'Second, learning how ECMA-262 organizes behavior around tiny reusable **Abstract Operations** (`SameValueZero`, `ToPropertyKey`, `GetIterator`, `IsCallable`) lets you look up exact corner cases directly in official documentation (`ECMA-262` + `MDN`) AND distinguish core JavaScript from browser DOM (`WHATWG`) or server `Node.js` APIs confidently as you progress to **React** and **Next.js**!',
      ],
      howItWorks: [
        'TC39 meets regularly with browser vendors, framework authors, and educators to advance proposals strictly by consensus across Stages 0 -> 4.',
        'Test262 verifies thousands of specification edge cases cleanly across V8, SpiderMonkey, and JavaScriptCore before features earn Stage 4.',
      ],
      practicalExamples: [
        {
          title: 'Comparing ECMAScript Equality Primitives Side by Side',
          level: 'practical',
          context: 'Demonstrate `===`, `Object.is`, and `SameValueZero` on edge inputs cleanly.',
          fileName: 'spec-equality-ops.js',
          code: `export function inspectEquality(a, b) {
  return {
    strict: a === b,
    sameValue: Object.is(a, b),
    sameValueZero: a === b || (Number.isNaN(a) && Number.isNaN(b)),
  };
}

console.log(inspectEquality(NaN, NaN), inspectEquality(+0, -0));`,
          output: '{ strict: false, sameValue: true, sameValueZero: true } { strict: true, sameValue: false, sameValueZero: true }',
          explanation: 'Seeing all three rules in 6 lines explains `Array.indexOf` (`strict`), `Object.is` (`sameValue`), and `Set`/`Map`/`includes` (`sameValueZero`) forever.',
        },
      ],
      commonMistakes: [
        {
          title: 'Assuming Stage 1 syntax plugins are permanent finished JavaScript features',
          brokenCode: `// Relying on experimental Stage 1 transpiler proposals in long-lived codebases`,
          explanation: 'Early Stage 1–2 syntax often breaks or changes completely before reaching Stage 4.',
          fix: 'Stick to Stage 4 standard JavaScript (or carefully evaluated Stage 3 features only when strictly needed) verified in MDN/Node LTS.',
        },
      ],
      whenToUse: [
        'Consult official **MDN** first for everyday docs and **ECMA-262** / **WHATWG** / **Node.js docs** whenever pinpointing subtle host or language edge behavior.',
      ],
      whenToAvoid: [
        'Avoid unverified social-media "JS hacks" or assuming pre-Stage-3 syntax will stay unchanged.',
      ],
      thingsWorthRemembering: [
        'Stage 4 means finished spec + Test262 + multiple shipping engines.',
        'Separating **ECMA-262** (every JS engine) from **WHATWG Browser Web APIs** and **Node.js APIs** makes transitioning into full-stack React & Next.js crystal clear!',
      ],
      documentationLinks: [
        {
          label: 'ECMA-262 ECMAScript Specification',
          url: 'https://tc39.es/ecma262/',
          source: 'ECMA-262',
          note: 'Official living specification defining Abstract Operations, Realms, Promises, Proxies, and Syntax.',
        },
        {
          label: 'MDN JavaScript Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference',
          source: 'MDN',
          note: 'Comprehensive developer reference with live browser & Node compatibility matrices.',
        },
      ],
      relatedTopicIds: ['js-runtime/engines-and-runtimes', 'js-internals/realms-engines-jit-hidden-classes'],
    },
    questions: qFor('js-internals/ecmascript-spec-and-tc39-stages'),
  },
];
