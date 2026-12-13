import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_9: WeekDefinition = {
  id: 'stage-9',
  number: 9,
  slug: 'stage-9',
  stageLabel: 'Stage 9',
  title: 'Stage 9: Production JS Engineering & ECMAScript Spec Internals',
  subtitle:
    'Round out professional engineering maturity across JS security, DevTools debugging, deterministic unit testing, performance/memory hygiene, Pub/Sub architecture, strict mode, Proxy/Reflect, Symbols, Realms/JIT, and TC39 governance.',
  status: 'available',
  modules: [
    {
      id: 'js-engineering',
      code: 'Group 20',
      title: 'JS Security, Debugging, Testing, Performance & Architecture',
      description:
        'Prevent prototype pollution and eval injection, isolate bugs systematically in DevTools, test boundary logic cleanly, avoid layout thrashing/leaks, update state with structural sharing, and build an Event Bus.',
      topics: [
        {
          id: 'js-engineering/security-xss-prototype-pollution-eval',
          weekSlug: 'js-engineering',
          moduleId: 'js-engineering',
          slug: 'security-xss-prototype-pollution-eval',
          title: 'Security: XSS Sinks, Prototype Pollution, `eval` & CSP',
          difficulty: 'intermediate',
          skillTier: 'engineering',
          specOrigin: 'engineering',
          prerequisites: ['js-dom/dom-creation-mutation-xss-safety', 'js-oop/getters-setters-and-descriptors'],
          publicationStatus: 'available',
          concepts: ['XSS Prevention', 'Prototype Pollution Guard', 'eval / new Function Risk', 'Map Over Plain Object Dictionaries'],
          shortProblem:
            'Merging untrusted JSON with `"__proto__"` keys pollutes `Object.prototype` globally, `PERMS["toString"]` returns a truthy prototype function, and `new Function` inherits full origin API access.',
          internalMechanism:
            'JSON objects containing `"__proto__"` invoke prototype setters unless blocked or inspected with `Object.hasOwn`; using `Map` or `Object.create(null)` severs prototype lookup risks completely.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Block `"__proto__"`, `"constructor"`, and `"prototype"` during recursive object merges.',
            'Switch user-keyed lookups from `{}` to `new Map()` and avoid `eval` / `new Function`.',
          ],
          thingsToNotice: [
            {
              title: '`new Function()` is NOT a sandbox',
              detail: 'Always isolate untrusted logic or replace dynamic evaluation with structured parsers/`Map` dispatch.',
            },
          ],
          commonMistakes: [
            {
              title: 'Checking dictionary roles directly on a plain `{}` object',
              brokenCode: `const ROLES = { viewer: 1 }; if (ROLES[userInput]) grantAccess(); // "toString" is truthy!`,
              explanation: '`ROLES["toString"]` resolves inherited `Object.prototype.toString`.',
              fix: 'Use `ROLES.get(userInput)` on a `new Map()` or verify `Object.hasOwn(ROLES, userInput)`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-engineering/debugging-devtools-breakpoints-profiling',
          weekSlug: 'js-engineering',
          moduleId: 'js-engineering',
          slug: 'debugging-devtools-breakpoints-profiling',
          title: 'Debugging Workflows, Source Maps & Conditional Breakpoints',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'tooling-foundations',
          prerequisites: ['js-errors/built-in-errors-try-catch'],
          publicationStatus: 'available',
          concepts: ['Lazy Object Console Preview', 'Conditional Breakpoints & Logpoints', 'Source Maps', 'Fail-Fast Invariants & Bisect'],
          shortProblem:
            'Expanding `console.log(obj)` reads *mutated* heap state lazily, manual stepping misses item #482 in loops, and minified stacks hide source context without Source Maps.',
          internalMechanism:
            'DevTools Inspector captures live references cleanly at log time and evaluates child keys upon click; conditional breakpoints evaluate JS predicates synchronously inside paused frames.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Freeze debug snapshots (`structuredClone` or live breakpoints) instead of trusting lazy console previews.',
            'Isolate elusive regressions systematically using minimal reproductions, conditional breakpoints, and fail-fast invariants.',
          ],
          thingsToNotice: [
            {
              title: 'Check the tiny `(i)` badge in DevTools console object logs',
              detail: 'Clicking `>` reads LIVE object properties right now rather than when `console.log` ran.',
            },
          ],
          commonMistakes: [
            {
              title: 'Silently ignoring NaN or bad input types until totals fail downstream',
              brokenCode: `function total(a, b) { return a + b; } // total("10", undefined) -> "10undefined"`,
              explanation: 'Delayed failures bury the real bug source 10 stack frames deeper.',
              fix: 'Fail fast at inputs (`assertFiniteNumber(val, label)`) and reproduce minimally before editing.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-engineering/testing-unit-mocking-boundaries',
          weekSlug: 'js-engineering',
          moduleId: 'js-engineering',
          slug: 'testing-unit-mocking-boundaries',
          title: 'Unit Testing, Clock/Network Injection & Test Isolation',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'engineering',
          prerequisites: ['week-1/pure-functions-side-effects', 'js-async/async-await-and-traps'],
          publicationStatus: 'available',
          concepts: ['Dependency Injection', 'Arrange-Act-Assert', 'Behavior vs Private Internals', 'False-Green Async Traps'],
          shortProblem:
            'Global shared test state makes CI order-dependent, mocking internal loops breaks clean refactors, and forgetting explicit failure after `try { await fn() }` passes broken rejections.',
          internalMechanism:
            'Injecting clocks (`nowMs = Date.now()`) and network boundaries (`fetchImpl = fetch`) keeps domain assertions deterministic cleanly without patching globals.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Structure isolated Arrange-Act-Assert unit tests free of shared global test mutation.',
            'Inject `nowMs` / external boundaries and catch false-green async rejection tests reliably.',
          ],
          thingsToNotice: [
            {
              title: 'Test contracts and edge boundaries, not private helper mechanics',
              detail: 'Always verify rejection assertions fail loudly when a tested promise resolves cleanly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Writing async catch assertions that return normally when try succeeds',
              brokenCode: `try { await runBad(); } catch { return true; } return true;`,
              explanation: 'If `runBad()` unexpectedly stops failing, execution hits the final `return true` silently.',
              fix: 'Throw `new Error("Expected rejection")` cleanly right after the `try/catch` block.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-engineering/performance-dom-paint-memory-leaks',
          weekSlug: 'js-engineering',
          moduleId: 'js-engineering',
          slug: 'performance-dom-paint-memory-leaks',
          title: 'Performance: Long Tasks, Layout Thrashing & Memory Retention',
          difficulty: 'advanced',
          skillTier: 'engineering',
          specOrigin: 'engineering',
          prerequisites: ['js-dom/timers-raf-and-web-workers', 'js-collections/weakmap-and-weakset'],
          publicationStatus: 'available',
          concepts: ['Forced Synchronous Reflow', 'Batching Reads Before Writes', 'Long Tasks >50ms', 'Bounded LRU Caches & Cleanup'],
          shortProblem:
            'Reading `.offsetWidth` right after setting `.style.width` forces repeated browser reflows mid-loop, while forgotten listeners/timers and unbounded module caches pin dead DOM subtrees in RAM.',
          internalMechanism:
            'Writing styles flags layout dirty so immediate geometric reads stall JS to recompute pixels synchronously; bounding `Map` LRU capacity and disconnecting listeners restores GC reachability.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Batch all DOM reads ahead of DOM style writes to prevent layout thrashing.',
            'Bound in-memory memoization caches cleanly (`LRU`/`WeakMap`) and pair every registration with cleanup.',
          ],
          thingsToNotice: [
            {
              title: 'Profile first—prioritize >50ms Long Tasks and forced reflows over tiny syntax guesses',
              detail: 'Animate CSS `transform` and `opacity` cleanly on the compositor rather than layout geometry.',
            },
          ],
          commonMistakes: [
            {
              title: 'Unbounded module Map cache growing indefinitely across session inputs',
              brokenCode: `const cache = new Map(); function calc(k) { if (!cache.has(k)) cache.set(k, heavy(k)); return cache.get(k); }`,
              explanation: 'Millions of unique keys fill heap RAM cleanly without bound until the process crashes.',
              fix: 'Cap entries (`LRU` eviction) or use `WeakMap` for object keys.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-engineering/functional-patterns-and-immutability',
          weekSlug: 'js-engineering',
          moduleId: 'js-engineering',
          slug: 'functional-patterns-and-immutability',
          title: 'Immutable Updates, Structural Sharing & ES2023 Copy Methods',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['week-1/shallow-copy', 'js-arrays/basics-indexing-mutability'],
          publicationStatus: 'available',
          concepts: ['Structural Sharing', 'Nested Spread Updates', 'toSorted / toReversed / with', 'Pure External vs Fast Local Loop'],
          shortProblem:
            'Top-level shallow spread `{ ...user }` leaks nested mutations into `user.settings`, legacy `.sort()` mutates arrays unexpectedly, and `{ ...acc }` inside giant `.reduce()` loops runs in $O(n^2)$ time.',
          internalMechanism:
            'Spreading only changed path nodes preserves reference identity (`===`) on untouched siblings cleanly; ES2023 `.toSorted()`/`.with()` return fresh arrays cleanly without mutating receivers.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Perform immutable updates with structural sharing cleanly along modified object/array paths.',
            'Adopt ES2023 `.toSorted`/`.with` while keeping tight reductions fast with pure external contracts.',
          ],
          thingsToNotice: [
            {
              title: 'Never spread `{ ...acc }` on every element inside huge `.reduce()` pipelines',
              detail: 'Local mutation inside a brand-new temporary object stays 100% pure cleanly to all callers!',
            },
          ],
          commonMistakes: [
            {
              title: 'Assuming one-level shallow spread isolates nested configuration objects',
              brokenCode: `const next = { ...state }; next.prefs.dark = true; // Mutated state.prefs.dark!`,
              explanation: 'Shallow spread copies only the `prefs` pointer.',
              fix: 'Clone along every modified level: `{ ...state, prefs: { ...state.prefs, dark: true } }`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-engineering/event-emitter-pub-sub-architecture',
          weekSlug: 'js-engineering',
          moduleId: 'js-engineering',
          slug: 'event-emitter-pub-sub-architecture',
          title: 'Pub/Sub Event Bus Architecture (`on`, `off`, `once`, `emit`)',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'engineering',
          prerequisites: ['week-1/closures-lexical-env', 'js-collections/map-vs-object'],
          publicationStatus: 'available',
          concepts: ['Map<event, Set<fn>>', 'Snapshot Emission', 'once() Wrapper Tagging', 'Returned Unsubscribe Cleanup'],
          shortProblem:
            'Iterating a mutable array directly during `emit()` skips listeners when `.once()` removes itself, `off(ev, handler)` misses unfired `.once()` wrappers, and unclosed listeners leak RAM.',
          internalMechanism:
            'Backing channels via `Map<string, Set<Function>>`, returning idempotent `() => off(ev, fn)` teardowns, snapshotting `[...set]` on `emit`, and tagging `wrap.original = fn` handles every edge case cleanly.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Build a decoupled Event Bus cleanly supporting `on`, `off`, `once`, `emit`, and unsubscribe return.',
            'Avoid mid-emit skipped handlers and orphaned `once()` wrapper registrations.',
          ],
          thingsToNotice: [
            {
              title: 'Always snapshot `[...listeners]` before calling handlers in `emit()`',
              detail: 'Prune empty channel `Set` buckets inside `off()` so deleted events free memory cleanly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Mutating the live listener list while emitting without snapshotting first',
              brokenCode: `for (const fn of list) fn(payload); // .once() filter/splice shifts or corrupts live traversal!`,
              explanation: 'Index shifts can silently skip adjacent listeners.',
              fix: 'Snapshot first via `for (const fn of [...set]) fn(payload)`.',
            },
          ],
          challengeIds: ['ch-js-event-bus'],
        },
      ],
    },
    {
      id: 'js-internals',
      code: 'Group 21',
      title: 'ECMAScript Internals, Proxies, Symbols, Engines & Spec Evolution',
      description:
        'Connect strict mode protections, `Proxy`/`Reflect` meta-programming, Well-Known Symbols, Realms & JIT engine models, and TC39/ECMA-262 specifications into a complete mental model.',
      topics: [
        {
          id: 'js-internals/strict-mode-and-sloppy-quirks',
          weekSlug: 'js-internals',
          moduleId: 'js-internals',
          slug: 'strict-mode-and-sloppy-quirks',
          title: 'Strict Mode Semantics vs Legacy Sloppy-Mode Quirks',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-syntax/strict-mode'],
          publicationStatus: 'available',
          concepts: ['Automatic ESM & Class Strictness', 'Standalone this === undefined', 'Frozen Write TypeError', 'Implicit Global Prevention'],
          shortProblem:
            'Legacy sloppy JS silently turns variable typos into `globalThis` keys, ignores writes to `Object.freeze` objects, and defaults standalone `this` to `window`—and putting `"use strict";` on line 2 ignores it silently.',
          internalMechanism:
            'ES Modules and `class` bodies enable strict semantics automatically; strict write/delete abstract operations convert failed silent booleans into `TypeError`/`ReferenceError`.',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'Recognize contexts where Strict Mode turns on automatically (ES Modules & `class` bodies).',
            'Understand concrete runtime safeguards strict mode adds against silent assignment bugs.',
          ],
          thingsToNotice: [
            {
              title: 'Directive `"use strict";` MUST precede all executable statements cleanly',
              detail: 'In ES Modules (`import`/`export`), Strict Mode is built in permanently.',
            },
          ],
          commonMistakes: [
            {
              title: 'Putting `"use strict";` after variable initialization in classic scripts',
              brokenCode: `let init = true; "use strict"; // Ignored as a plain string expression!`,
              explanation: 'Directive prologues only register before the first non-directive statement.',
              fix: 'Put `"use strict";` on line 1 cleanly or author code as ES Modules.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-internals/property-attributes-and-proxies',
          weekSlug: 'js-internals',
          moduleId: 'js-internals',
          slug: 'property-attributes-and-proxies',
          title: '`Proxy`, `Reflect`, Internal Slots & Proxy Invariants',
          difficulty: 'advanced',
          skillTier: 'advanced',
          specOrigin: 'ecmascript',
          prerequisites: ['js-oop/getters-setters-and-descriptors'],
          publicationStatus: 'available',
          concepts: ['Proxy Traps', 'Reflect Forwarding & receiver', 'Internal Slots (#private / Map)', 'Proxy Invariants'],
          shortProblem:
            'Returning `target[prop]` directly inside a Proxy breaks prototype getter `this`, returning `undefined` from `set()` throws in Strict Mode, and proxying `Map`/`#private` classes crashes on internal slots.',
          internalMechanism:
            '`Proxy` intercepts internal methods (`[[Get]]`, `[[Set]]`) via traps while `Reflect` preserves exact `receiver` context and boolean return invariants enforced by ECMA-262.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Pair `Proxy` traps with matching `Reflect` operations forwarding `receiver` accurately.',
            'Understand built-in internal slot errors (`Map`, `Date`, `#private`) and non-configurable Proxy invariants.',
          ],
          thingsToNotice: [
            {
              title: '`Map`/`Set`/`#private` check hidden internal slots directly on `this`',
              detail: 'Bind function methods to `target` cleanly (`val.bind(target)`) when proxying built-in slot objects.',
            },
          ],
          commonMistakes: [
            {
              title: 'Writing to `t[k] = v` inside a Proxy `set` trap without returning boolean `true`',
              brokenCode: `new Proxy({}, { set(t, k, v) { t[k] = v; } }); // Throws TypeError in Strict Mode!`,
              explanation: '`[[Set]]` traps must return truthy boolean (`Reflect.set(...)`) in Strict Mode.',
              fix: 'Return `Reflect.set(target, prop, value, receiver)` cleanly.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-internals/symbols-well-known-hooks',
          weekSlug: 'js-internals',
          moduleId: 'js-internals',
          slug: 'symbols-well-known-hooks',
          title: 'Well-Known Symbols (`Symbol.toPrimitive`, `toStringTag`, Registry)',
          difficulty: 'advanced',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/symbols-fundamentals', 'js-iterators/generators-yield-for-await'],
          publicationStatus: 'available',
          concepts: ['Unique Symbol vs Symbol.for Registry', 'Symbol.toPrimitive Hints', 'Symbol.toStringTag', 'Reflect.ownKeys vs Object.keys'],
          shortProblem:
            'Adding `.toStringTag` cleanly avoids polluting `Object.keys` / `JSON.stringify`, binary `+` sends `Symbol.toPrimitive("default")` (not `"string"`!), and Symbols stay visible to `{ ...obj }` & `Reflect.ownKeys`.',
          internalMechanism:
            'ECMAScript checks collision-free Symbol keys for language customization (`Symbol.iterator`, `Symbol.toPrimitive`, `Symbol.toStringTag`) skipped by `Object.keys` and `JSON.stringify` yet retained on `{ ...obj }`.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Differentiate unique `Symbol("x")` from shared `Symbol.for("x")` and implement `[Symbol.toPrimitive]` / `[Symbol.toStringTag]`.',
            'Predict cleanly which reflection/copy APIs include vs skip Symbol keys.',
          ],
          thingsToNotice: [
            {
              title: 'Symbols prevent collisions — use `#private` or closures for true secrecy',
              detail: '`Reflect.ownKeys()` and `Object.getOwnPropertySymbols()` still inspect Symbol keys directly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting `Symbol.toPrimitive` on `obj + ""` to receive hint `"string"`',
              brokenCode: `[Symbol.toPrimitive](hint) { if (hint === "string") return this.label; } // Binary + passes "default"!`,
              explanation: 'Only explicit string conversion / templates pass `"string"`; binary `+` always passes `"default"`.',
              fix: 'Handle `hint === "number"` separately and return string format on both `"string"` AND `"default"`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-internals/realms-engines-jit-hidden-classes',
          weekSlug: 'js-internals',
          moduleId: 'js-internals',
          slug: 'realms-engines-jit-hidden-classes',
          title: 'Realms, Engine Bytecode vs JIT & Consistent Object Shapes',
          difficulty: 'advanced',
          skillTier: 'advanced',
          specOrigin: 'ecmascript',
          prerequisites: ['js-runtime/engines-and-runtimes', 'js-arrays/basics-indexing-mutability'],
          publicationStatus: 'available',
          concepts: ['ECMAScript Realms', 'Array.isArray Cross-Realm Check', 'Bytecode + Speculative JIT + Deopt', 'Hidden Classes vs Spec Semantics'],
          shortProblem:
            '`iframeArray instanceof Array` silently returns `false` across frames because each Realm constructs separate intrinsic constructors, while mistaking V8 JIT Hidden Classes for language spec guarantees misleads developers.',
          internalMechanism:
            'ECMA-262 defines independent Realms (`globalThis` + distinct `Array`/`Object` prototypes) while JS engines execute bytecode initially, JIT-compile steady hot shapes speculatively, and deoptimize safely when types drift.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Use cross-realm safe `Array.isArray()` instead of `instanceof Array` on external/frame inputs.',
            'Clearly separate ECMAScript language guarantees from V8/SpiderMonkey/JavaScriptCore JIT heuristics.',
          ],
          thingsToNotice: [
            {
              title: 'Normalize ragged network payloads into uniform object shapes at API boundaries',
              detail: 'Consistent field initialization cleanly helps both Type safety and engine Inline Caches.',
            },
          ],
          commonMistakes: [
            {
              title: 'Testing array identity across iframes or Node vm via `x instanceof Array`',
              brokenCode: `if (data instanceof Array) renderRows(data); // False for cross-frame arrays!`,
              explanation: 'Cross-realm instances inherit a different realm’s `Array.prototype`.',
              fix: 'Always write `Array.isArray(data)`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-internals/ecmascript-spec-and-tc39-stages',
          weekSlug: 'js-internals',
          moduleId: 'js-internals',
          slug: 'ecmascript-spec-and-tc39-stages',
          title: 'ECMAScript Spec Operations, TC39 Stages 0–4 & Spec Boundaries',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-internals/realms-engines-jit-hidden-classes'],
          publicationStatus: 'available',
          concepts: ['TC39 Stages 0–4', 'Don’t Break the Web (SmooshGate)', 'Abstract Operation SameValueZero', 'ECMA-262 vs WHATWG vs Node.js'],
          shortProblem:
            'Shipping Stage 1 proposals breaks code when designs pivot, while memorizing random edge quirks ignores simple ECMA-262 Abstract Operations like `SameValueZero` that explain `Map`/`Set`/`.includes` cleanly.',
          internalMechanism:
            'TC39 evolves ECMA-262 through Stages 0–4 (`Stage 4` = Test262 + multi-engine consensus) preserving backward compatibility while specifying shared primitives apart from WHATWG/Node Host APIs.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Evaluate new JS features cleanly by TC39 stage (Stages 0–4) and official compatibility matrices.',
            'Read Abstract Operations (`SameValueZero`, `ToPrimitive`) and distinguish ECMA-262 from WHATWG DOM & Node.js.',
          ],
          thingsToNotice: [
            {
              title: '`SameValueZero` (`Set`/`Map`/`.includes`) matches `NaN === NaN` while treating `+0 === -0` cleanly',
              detail: 'Finished JavaScript mastery prepares you directly for React UI trees & Next.js server/client boundaries.',
            },
          ],
          commonMistakes: [
            {
              title: 'Adopting experimental Stage 0–2 syntax assuming its API will never change',
              brokenCode: `// Relying heavily on unstable Stage 1 proposal transforms in core modules`,
              explanation: 'Early stages routinely alter syntax or fail to advance.',
              fix: 'Verify Stage 4 status (or shipped engine support via MDN) cleanly before relying on new syntax in production.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
  ],
};
