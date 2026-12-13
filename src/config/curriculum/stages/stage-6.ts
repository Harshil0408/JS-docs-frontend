import {
  CALL_APPLY_BIND_TOPIC,
  CONSTRUCTORS_CLASSES_TOPIC,
  GETTERS_SETTERS_THIS_TOPIC,
  OBJECT_PROTOTYPES_TOPIC,
} from '@/config/weeks/week-2';
import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_6: WeekDefinition = {
  id: 'stage-6',
  number: 6,
  slug: 'stage-6',
  stageLabel: 'Stage 6',
  title: 'Stage 6: OOP, Prototypes, Modules, Iterators & Errors',
  subtitle:
    'Understand the prototype chain and ES6 classes, `this` binding rules and descriptors, composition vs. inheritance, ES Modules vs. CommonJS, generators/async iterators, and resilient error chains.',
  status: 'available',
  modules: [
    {
      id: 'js-oop',
      code: 'Group 15',
      title: 'Prototypes, `this`, Classes & Descriptors',
      description:
        'Connect prototype delegation, constructors/`extends`/`#private`, `Object.defineProperty` descriptors, call-site `this` (`call`/`apply`/`bind`), and factory composition.',
      topics: [
        OBJECT_PROTOTYPES_TOPIC,
        CONSTRUCTORS_CLASSES_TOPIC,
        {
          id: 'js-oop/getters-setters-and-descriptors',
          weekSlug: 'js-oop',
          moduleId: 'js-oop',
          slug: 'getters-setters-and-descriptors',
          title: 'Getters, Setters & Property Descriptors (`defineProperty`)',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['week-2/constructors-classes-static'],
          publicationStatus: 'available',
          concepts: ['Property Descriptors', 'writable / enumerable / configurable', 'Data vs Accessor', 'Object.getOwnPropertyDescriptor'],
          shortProblem:
            '`Object.defineProperty` silently defaults flags to `false`, hiding properties from `Object.keys` or blocking writes unexpectedly, while mixing `value` and `get()` throws `TypeError`.',
          internalMechanism:
            'Every property rests on an internal descriptor inspected by `Object.getOwnPropertyDescriptor` holding either Data fields (`value`, `writable`) OR Accessor fields (`get`, `set`) plus shared `enumerable` and `configurable` flags.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Contrast object literal default flags (`true`) against `Object.defineProperty` defaults (`false`).',
            'Hide metadata safely from `JSON.stringify` / `Object.keys` via `enumerable: false`.',
          ],
          thingsToNotice: [
            {
              title: 'Data and Accessor fields never mix in one descriptor',
              detail: 'Supplying both `value` and `get()` throws `TypeError: Invalid property descriptor`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Omitting `enumerable: true` on `Object.defineProperty` expecting keys to appear',
              brokenCode: `const u = {};\nObject.defineProperty(u, "id", { value: 1 });\nconsole.log(Object.keys(u)); // []!`,
              explanation: '`defineProperty` defaults `writable`, `enumerable`, and `configurable` to `false`.',
              fix: 'Explicitly set `{ value: 1, enumerable: true, writable: ... }`.',
            },
          ],
          challengeIds: [],
        },
        GETTERS_SETTERS_THIS_TOPIC,
        CALL_APPLY_BIND_TOPIC,
        {
          id: 'js-oop/composition-vs-inheritance',
          weekSlug: 'js-oop',
          moduleId: 'js-oop',
          slug: 'composition-vs-inheritance',
          title: 'Composition vs Inheritance & Shallow Architecture Trade-Offs',
          difficulty: 'intermediate',
          skillTier: 'engineering',
          specOrigin: 'engineering',
          prerequisites: ['week-2/call-apply-bind'],
          publicationStatus: 'available',
          concepts: ['Composition Over Inheritance', 'Single-Extends Limit', 'Dependency Injection', 'Factory Memory Trade-Off'],
          shortProblem:
            'Deep `A extends B extends C` hierarchies lock cross-cutting behaviors into rigid trees and multiply fragile `super` dependencies.',
          internalMechanism:
            'JavaScript supports single inheritance only (`extends OneClass`). Closure-based factory composition wires small capabilities safely without detached-`this` traps, while shallow classes optimize `.prototype` sharing across huge instance counts.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Decide cleanly between shallow classes (`Error`, 50k entities) vs closure/dependency-injected factories.',
            'Avoid flat mixin spread collisions (`{ ...a, ...b }`) via namespaced composition.',
          ],
          thingsToNotice: [
            {
              title: 'Destructuring closure factory methods never detaches `this`',
              detail: '`const { log } = createLogger(); log("ok");` works safely when methods close over lexical variables.',
            },
          ],
          commonMistakes: [
            {
              title: 'Overwriting sibling methods silently via flat object spread mixins',
              brokenCode: `const obj = { ...withTimer(), ...withScore() }; // Both have .reset() -> silent overwrite!`,
              explanation: 'Object spread applies right-most key wins cleanly without warning.',
              fix: 'Namespace capabilities (`{ timer: ..., score: ... }`) or compose explicitly.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
    {
      id: 'js-modules-iterators-errors',
      code: 'Group 16',
      title: 'Modules, Iterators, Generators & Error Handling',
      description:
        'Organize scalable files cleanly with ES Modules vs. CommonJS, stream data lazily via iterators/generators/`for await...of`, and isolate failures cleanly with `try/catch/finally` + `{ cause }`.',
      topics: [
        {
          id: 'js-modules/es-modules-import-export',
          weekSlug: 'js-modules',
          moduleId: 'js-modules-iterators-errors',
          slug: 'es-modules-import-export',
          title: 'ES Modules: Named vs Default Exports, Live Bindings & Dynamic `import()`',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['week-1/iife-modules'],
          publicationStatus: 'available',
          concepts: ['Named vs Default Exports', 'Live Bindings', 'Implicit Strict Scope', 'Dynamic import()'],
          shortProblem:
            'Confusing `{ named }` vs `default` import braces causes syntax/undefined bugs, while forgetting ESM live bindings causes unexpected reassignment errors.',
          internalMechanism:
            'Static ESM imports link read-only live references to exporting bindings across module scope under automatic strict mode; dynamic `import()` returns a Promise to the module namespace on demand.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Use named exports (`{ fn }`) for clear refactoring and bundler tree-shaking vs single `default`.',
            'Understand read-only live bindings and lazy Promise-based dynamic `await import(...)`.',
          ],
          thingsToNotice: [
            {
              title: 'Every ES Module file runs in Strict Mode with private top-level scope',
              detail: 'Top-level `const` stays scoped to the file, and top-level `this` is `undefined`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Importing a named export without `{ ... }` braces',
              brokenCode: `// Given: export function parse() {}\n// import parse from "./parser.js"; // expects default export!`,
              explanation: 'Bare default imports ignore named exports.',
              fix: 'Match named exports with `{ parse }` (rename with `{ parse as parseJson }`).',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-modules/commonjs-vs-esm-circular',
          weekSlug: 'js-modules',
          moduleId: 'js-modules-iterators-errors',
          slug: 'commonjs-vs-esm-circular',
          title: 'CommonJS vs ES Modules & Circular Dependency Resolution',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'host-comparison',
          prerequisites: ['js-modules/es-modules-import-export'],
          publicationStatus: 'available',
          concepts: ['CommonJS require()', 'ESM Static Graph', 'exports = Pitfall', 'Circular Cycles'],
          shortProblem:
            'Overwriting `exports = fn` leaves CommonJS callers with `{}`, while mutual circular `import` cycles expose uninitialized TDZ constants.',
          internalMechanism:
            'CJS runs synchronously returning copied `module.exports`; ESM parses static graphs first and links live bindings, while both cache evaluated modules once. Cycles read partial `module.exports` (CJS) or TDZ uninitialized errors (ESM).',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Maintain `module.exports = ...` safely in legacy CJS while preferring ESM in new packages.',
            'Eliminate circular imports cleanly by extracting shared leaf modules (`A -> C <- B`).',
          ],
          thingsToNotice: [
            {
              title: 'Modules execute ONCE and act as singletons',
              detail: 'Multiple files importing `./cache.js` receive the exact same cached export instance.',
            },
          ],
          commonMistakes: [
            {
              title: 'Reassigning bare `exports = myHelper` in CommonJS',
              brokenCode: `exports = function run() {}; // Broken! module.exports stays {}!`,
              explanation: '`exports` is just an alias parameter to `module.exports`.',
              fix: 'Assign `module.exports = function run() {};` directly.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-iterators/iterable-and-iterator-protocol',
          weekSlug: 'js-iterators',
          moduleId: 'js-modules-iterators-errors',
          slug: 'iterable-and-iterator-protocol',
          title: 'Iterable & Iterator Protocols (`Symbol.iterator` & Lazy Cursors)',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-flow/for-of-and-for-in', 'js-types/symbols-fundamentals'],
          publicationStatus: 'available',
          concepts: ['[Symbol.iterator]()', '.next() -> { value, done }', 'Plain Object Non-Iterable', 'Reusable vs One-Shot'],
          shortProblem:
            'Developers expect `[...plainObj]` to work like `{ ...plainObj }`, or reuse a one-shot `.values()` iterator twice expecting a full loop on pass 2.',
          internalMechanism:
            'An Iterable implements `[Symbol.iterator]()` returning an Iterator with `.next()` yielding `{ value, done }`. Resetting cursor state inside `[Symbol.iterator]()` enables multiple passes.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Build custom reusable iterables working natively with `for...of`, `[...]`, and `Set`.',
            'Distinguish reusable iterables from exhausted single-use iterator objects (`map.values()`).',
          ],
          thingsToNotice: [
            {
              title: 'Plain `{}` objects are NOT iterable with `for...of` or `[...obj]`',
              detail: 'Wrap with `Object.entries(obj)` first before iterating keys/values.',
            },
          ],
          commonMistakes: [
            {
              title: 'Looping a single-use iterator object twice',
              brokenCode: `const vals = new Map([["a", 1]]).values();\n[...vals]; // [1]\n[...vals]; // [] — exhausted cursor!`,
              explanation: '`map.values()` returns a cursor whose `[Symbol.iterator]()` returns itself.',
              fix: 'Call `map.values()` cleanly inside each `for...of` or `[...map.values()]` expression.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-iterators/generators-yield-for-await',
          weekSlug: 'js-iterators',
          moduleId: 'js-modules-iterators-errors',
          slug: 'generators-yield-for-await',
          title: 'Generators (`function*`, `yield`, `yield*`) & `for await...of`',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-iterators/iterable-and-iterator-protocol'],
          publicationStatus: 'available',
          concepts: ['function* Lazy Execution', 'yield vs return', 'yield* Delegation', 'async function* & for await...of'],
          shortProblem:
            'Confusing `yield` vs final `return` drops items in `for...of`, while fetching all paginated results upfront wastes memory and network calls.',
          internalMechanism:
            'Calling `function*` returns a paused coroutine suspending at each `yield` with O(1) memory; `async function*` wraps yielded chunks in Promises driven lazily by `for await...of` (halting on `break`).',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Trace lazy generator execution across `.next()`, `yield*` delegation, and infinite streams with `take`.',
            'Use `async function*` + `for await...of` for pull-based paginated APIs and readable streams.',
          ],
          thingsToNotice: [
            {
              title: '`for...of` skips final `return` inside a generator',
              detail: 'Always `yield` values intended for loops; reserve `return` strictly for closing the generator.',
            },
          ],
          commonMistakes: [
            {
              title: 'Putting `return` on the final item inside a generator',
              brokenCode: `function* pair() { yield 1; return 2; }\nconsole.log([...pair()]); // [1] (drops 2!)`,
              explanation: '`return 2` emits `{ value: 2, done: true }`, which terminates `for...of` immediately.',
              fix: 'Change `return 2` to `yield 2`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-errors/built-in-errors-try-catch',
          weekSlug: 'js-errors',
          moduleId: 'js-modules-iterators-errors',
          slug: 'built-in-errors-try-catch',
          title: 'Built-In Errors & Resilient `try / catch / finally` Boundaries',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-syntax/syntax-runtime-logic-errors', 'week-1/call-stack'],
          publicationStatus: 'available',
          concepts: ['TypeError / ReferenceError / RangeError / SyntaxError', 'finally Guarantee', 'Sync try/catch Scope', 'Avoid Silent Catch'],
          shortProblem:
            'Empty `catch` blocks mask real failures, loading flags stay stuck true when errors bypass them, and outer `try/catch` misses future `setTimeout` callback errors.',
          internalMechanism:
            '`throw new Error(...)` unwinds synchronous active Call Stack frames cleanly until caught; `finally` runs before any `try`/`catch` exit path (even `return`) completes.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Classify `TypeError`, `ReferenceError`, `RangeError`, and `SyntaxError` immediately from runtime behavior.',
            'Isolate `finally` cleanup reliably and avoid silent catch blocks or `setTimeout` sync-try myths.',
          ],
          thingsToNotice: [
            {
              title: 'Never put `return` inside `finally`',
              detail: 'A `return` inside `finally` silently suppresses exceptions thrown in `try`/`catch`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Wrapping `setTimeout` callbacks inside outer `try/catch`',
              brokenCode: `try { setTimeout(() => { throw new Error("fail"); }, 10); } catch (e) {} // UNCAUGHT!`,
              explanation: '`try/catch` pops off the stack synchronously long before the 10ms timer fires.',
              fix: 'Catch inside the timer callback directly or wrap async steps cleanly with Promises/`async` + `await`.',
            },
          ],
          challengeIds: ['ch-js-try-catch-parse'],
        },
        {
          id: 'js-errors/custom-errors-cause-propagation',
          weekSlug: 'js-errors',
          moduleId: 'js-modules-iterators-errors',
          slug: 'custom-errors-cause-propagation',
          title: 'Custom Error Classes, `{ cause }` Chaining & Propagation Design',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-errors/built-in-errors-try-catch', 'week-2/constructors-classes-static'],
          publicationStatus: 'available',
          concepts: ['class CustomError extends Error', 'ES2022 { cause }', 'Selective Re-Throw', 'Result Object vs throw'],
          shortProblem:
            'Re-throwing generic `new Error(msg)` deletes root stack causes, while blanket `catch` statements swallow unexpected programmer typos (`TypeError`) cleanly.',
          internalMechanism:
            'Custom subclasses call `super(msg, { cause })` to preserve the underlying root exception chain while adding structured fields (`.status`, `.field`) for outer `instanceof` checks.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Design `CustomError extends Error` setting `this.name` and forwarding `{ cause }`.',
            'Re-throw unknown errors cleanly and decide when `{ ok, error }` beats `throw`.',
          ],
          thingsToNotice: [
            {
              title: 'Forward `options` into `super(msg, options)`',
              detail: 'Automatically wires ES2022 `.cause` so DevTools displays the full wrapped root exception.',
            },
          ],
          commonMistakes: [
            {
              title: 'Swallowing unrelated `TypeError` bugs in a blanket domain `catch`',
              brokenCode: `try { parseAndRender(); } catch { return null; } // Hides typo bugs!`,
              explanation: 'Broad `catch` traps real code bugs alongside expected data failures.',
              fix: 'Verify `if (!(err instanceof DomainError)) throw err;` before handling gracefully.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
  ],
};
