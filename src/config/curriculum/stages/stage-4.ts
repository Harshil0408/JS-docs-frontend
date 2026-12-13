import {
  CALLBACKS_HOF_TOPIC,
  FUNCTION_FORMS_TOPIC,
  PURE_FUNCTIONS_TOPIC,
} from '@/config/weeks/week-1';
import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_4: WeekDefinition = {
  id: 'stage-4',
  number: 4,
  slug: 'stage-4',
  stageLabel: 'Stage 4',
  title: 'Stage 4: Objects, Arrays, Functions & Collections',
  subtitle:
    'Master dynamic objects and optional chaining, array pipelines (`map`/`filter`/`reduce`/`toSorted`), function design patterns, and modern `Map`/`Set`/`WeakMap` collections.',
  status: 'available',
  modules: [
    {
      id: 'js-objects',
      code: 'Group 08',
      title: 'Objects & Record Utilities',
      description:
        'Work confidently with dynamic bracket keys, nested optional chaining (`?.`), destructuring patterns, and `Object.entries`/`fromEntries`/`hasOwn`.',
      topics: [
        {
          id: 'js-objects/literals-and-properties',
          weekSlug: 'js-objects',
          moduleId: 'js-objects',
          slug: 'literals-and-properties',
          title: 'Object Literals, Dot vs Bracket Keys & Property Manipulation',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/dynamic-typing-and-typeof', 'js-variables/let-and-const'],
          publicationStatus: 'available',
          concepts: ['Object Literals', 'Dot vs Bracket', 'Const Reference Mutability', 'Rest Omit'],
          shortProblem:
            'Using `obj.varName` ignores variables while expecting `const obj = {}` to freeze properties causes subtle mutability bugs.',
          internalMechanism:
            'Dot access resolves literal identifiers only; bracket `obj[expr]` converts any dynamic expression via `ToPropertyKey`, and `const` secures the object reference rather than inner fields.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Choose dot vs bracket notation accurately for static vs variable/hyphenated keys.',
            'Omit properties immutably via rest destructuring (`const { secret, ...rest } = obj`).',
          ],
          thingsToNotice: [
            {
              title: '`obj.key` NEVER reads variable `key`',
              detail: 'Write `obj[key]` whenever a property name comes from a variable or parameter.',
            },
          ],
          commonMistakes: [
            {
              title: 'Accessing dynamic variable keys with dot syntax',
              brokenCode: `const field = "role";\nconsole.log(user.field); // reads literal "field", not "role"!`,
              explanation: 'Dot lookup bypasses variable evaluation completely.',
              fix: 'Use `user[field]`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-objects/nested-methods-optional-chaining',
          weekSlug: 'js-objects',
          moduleId: 'js-objects',
          slug: 'nested-methods-optional-chaining',
          title: 'Nested Objects, Methods & Optional Chaining (`?.`)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-objects/literals-and-properties', 'js-ops/nullish-coalescing-and-assignment'],
          publicationStatus: 'available',
          concepts: ['Nested Objects', 'Method Shorthand', 'Optional Chaining ?.', '?? Fallbacks'],
          shortProblem:
            'Deep API property chains crash UI code with `Cannot read properties of undefined` whenever an optional branch is omitted.',
          internalMechanism:
            '`a?.b`, `a?.[idx]`, and `a.fn?.()` test `lhs == null` at runtime and short-circuit the remaining chain expression cleanly to `undefined`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Use property `?.prop`, bracket `?.[idx]`, and call `?.()` forms accurately.',
            'Pair `?.` with `??` so valid `0` and `""` nested values stay intact.',
          ],
          thingsToNotice: [
            {
              title: 'Always include the dot inside `?.[0]` and `?.()`',
              detail: '`obj?[0]` is a `SyntaxError` because `?` starts a ternary operator without `.`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Placing `?.` on the left-hand side of assignment',
              brokenCode: `order?.shipping?.city = "Delhi"; // SyntaxError!`,
              explanation: 'Optional chaining works only for reading or calling, never assigning.',
              fix: 'Verify `if (order?.shipping) order.shipping.city = "Delhi";`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-objects/destructuring-shorthand-computed',
          weekSlug: 'js-objects',
          moduleId: 'js-objects',
          slug: 'destructuring-shorthand-computed',
          title: 'Object Destructuring, Shorthand & Computed Property Names',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-objects/literals-and-properties'],
          publicationStatus: 'available',
          concepts: ['Destructuring { k: alias }', 'Defaults (=)', 'Shorthand', 'Computed [key]'],
          shortProblem:
            'Mixing up `{ prop: alias }`, letting `setup({ retries })` crash on empty calls, and misreading computed `{ [key]: val }` clutter config helpers.',
          internalMechanism:
            'Property destructuring reads `sourceProp -> localAlias`, fires `= defaultVal` strictly on `=== undefined` (never `null`), and `{ [expr]: val }` evaluates dynamic keys inside literals.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Rename and default nested fields safely with trailing `= {}` option-bag guards.',
            'Combine rest omission with computed `[dynamicKey]` literals immutably.',
          ],
          thingsToNotice: [
            {
              title: '`null` bypasses destructuring defaults (`= 3`)',
              detail: 'Destructuring defaults check strictly `=== undefined`; use `??` when `null` must fall back.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting `{ prop: alias }` to also declare `prop`',
              brokenCode: `const { id: userId } = user;\nconsole.log(id); // ReferenceError: id is not defined`,
              explanation: '`id` identifies the key to read; only `userId` becomes a local variable.',
              fix: 'Reference `userId`, or keep `{ id }` without renaming.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-objects/utilities-keys-values-entries',
          weekSlug: 'js-objects',
          moduleId: 'js-objects',
          slug: 'utilities-keys-values-entries',
          title: '`Object.keys/values/entries`, `fromEntries`, `hasOwn` & `freeze`',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-objects/destructuring-shorthand-computed', 'js-flow/for-of-and-for-in'],
          publicationStatus: 'available',
          concepts: ['Object.entries', 'Object.fromEntries', 'Object.hasOwn', 'Shallow Object.freeze'],
          shortProblem:
            'Passing `defaults` straight to `Object.assign(defaults, overrides)` mutates defaults silently, while `Object.freeze` leaves nested sub-objects editable.',
          internalMechanism:
            '`Object.keys/values/entries` iterate own enumerable keys safely (ignoring prototypes), `Object.fromEntries` rebuilds plain objects from pairs, and `Object.hasOwn` works even on `Object.create(null)`.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Transform objects cleanly via `Object.entries` -> `.filter/.map` -> `Object.fromEntries`.',
            'Understand shallow freeze/seal boundaries and avoid first-arg `Object.assign` mutations.',
          ],
          thingsToNotice: [
            {
              title: '`Object.freeze` only freezes 1 level deep',
              detail: 'Nested `{ theme: { dark: true } }` objects inside a frozen parent remain mutable unless frozen recursively.',
            },
          ],
          commonMistakes: [
            {
              title: 'Passing a shared config directly as target #1 of `Object.assign`',
              brokenCode: `const cfg = Object.assign(DEFAULTS, overrides); // Mutates DEFAULTS!`,
              explanation: '`Object.assign` modifies its first argument in place.',
              fix: 'Use `Object.assign({}, DEFAULTS, overrides)` or `{ ...DEFAULTS, ...overrides }`.',
            },
          ],
          challengeIds: ['ch-js-object-report'],
        },
      ],
    },
    {
      id: 'js-arrays',
      code: 'Group 09',
      title: 'Arrays & Declarative Pipelines',
      description:
        'Master zero-based indexing, immutable array operations (`slice`, `flatMap`, `toSorted`, `with`), search short-circuiting, and `map`/`filter`/`reduce`.',
      topics: [
        {
          id: 'js-arrays/basics-indexing-mutability',
          weekSlug: 'js-arrays',
          moduleId: 'js-arrays',
          slug: 'basics-indexing-mutability',
          title: 'Arrays: Indexing, `.at(-1)`, Tail vs Front & Writability of `.length`',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-flow/for-loop'],
          publicationStatus: 'available',
          concepts: ['.at(-1)', 'push Returns Length', 'O(1) Tail vs O(n) Front', 'Writable length'],
          shortProblem:
            'Writing `const next = arr.push(x)` stores a number instead of an array, and shrinking `arr.length` truncates elements silently.',
          internalMechanism:
            'Tail operations (`push`/`pop`) adjust the last slot in amortized O(1), whereas `shift`/`unshift` re-index every element in O(n); `push` returns the updated numeric `.length`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Use `.at(-1)` cleanly and build immutable additions via `[...items, nextItem]`.',
            'Explain performance differences between tail `push`/`pop` and front `shift`/`unshift`.',
          ],
          thingsToNotice: [
            {
              title: '`arr.push(x)` returns the NEW length number, NOT the array',
              detail: 'Call `arr.push(x)` on its own line or copy with `[...arr, x]`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assigning the numeric return value of `.push()` as an array',
              brokenCode: `const list = ["a"].push("b"); // list === 2!`,
              explanation: '`push` returns length `2`, replacing your array reference.',
              fix: 'Use `[...list, "b"]` or mutate with `list.push("b");`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-arrays/destructuring-spread-like',
          weekSlug: 'js-arrays',
          moduleId: 'js-arrays',
          slug: 'destructuring-spread-like',
          title: 'Array Destructuring, Spread, Sparse Holes & `Array.from` / `isArray`',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-arrays/basics-indexing-mutability'],
          publicationStatus: 'available',
          concepts: ['Positional Destructuring', 'Array.isArray', 'Array.from', 'Sparse Array Trap'],
          shortProblem:
            '`typeof [] === "object"` fails to detect arrays, and `new Array(5).map(...)` leaves unmapped sparse holes full of `undefined`.',
          internalMechanism:
            '`new Array(n)` constructs empty slots without property keys that `.map`/`.forEach` skip; `Array.from({ length: n }, fn)` produces true dense indexed slots.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Detect arrays reliably across all values with `Array.isArray(val)`.',
            'Generate dense sequences cleanly via `Array.from({ length }, mapFn)`.',
          ],
          thingsToNotice: [
            {
              title: 'Array spread `[...items]` is 1 level shallow',
              detail: 'Inner object items still share memory references with `items` unless cloned individually.',
            },
          ],
          commonMistakes: [
            {
              title: 'Calling `.map()` on sparse `new Array(4)`',
              brokenCode: `const grid = new Array(4).map((_, i) => i); // [<4 empty>]!`,
              explanation: '`.map()` skips unset sparse keys completely.',
              fix: 'Use `Array.from({ length: 4 }, (_, i) => i)`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-arrays/slice-splice-concat-flat',
          weekSlug: 'js-arrays',
          moduleId: 'js-arrays',
          slug: 'slice-splice-concat-flat',
          title: 'Pure `slice`/`concat`/`flat`/`flatMap` vs Mutating `splice` & `fill`',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-arrays/destructuring-spread-like'],
          publicationStatus: 'available',
          concepts: ['slice vs splice', 'flat & flatMap', 'fill Object Trap', 'Spread Inserts'],
          shortProblem:
            'Confusing `slice` and `splice` mutates caller arrays unexpectedly, and `Array(3).fill({})` links every slot to one shared object.',
          internalMechanism:
            '`slice(start, end)` allocates an end-exclusive shallow copy; `splice` mutates in place and returns deleted items; `fill(val)` writes one shared reference into every slot.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Contrast pure `slice`/`flatMap` cleanly against mutating `splice`.',
            'Insert or remove elements cleanly without mutating inputs.',
          ],
          thingsToNotice: [
            {
              title: '`flatMap(fn)` maps + flattens 1 depth in one traversal',
              detail: 'Returning `[]` drops items and `[a, b]` expands them cleanly without intermediate allocations.',
            },
          ],
          commonMistakes: [
            {
              title: 'Passing an object literal `{}` into `.fill()`',
              brokenCode: `const rows = new Array(3).fill({ open: false });\nrows[0].open = true; // mutates rows[1] and rows[2] too!`,
              explanation: '`fill` copies the exact same object reference into every index.',
              fix: 'Use `Array.from({ length: 3 }, () => ({ open: false }))`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-arrays/searching-and-testing',
          weekSlug: 'js-arrays',
          moduleId: 'js-arrays',
          slug: 'searching-and-testing',
          title: 'Searching & Predicates (`includes`, `find`, `findLast`, `some`, `every`)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-arrays/basics-indexing-mutability', 'js-ops/comparison-and-equality'],
          publicationStatus: 'available',
          concepts: ['includes SameValueZero', 'find / findLast', 'some vs every', 'Vacuous Truth'],
          shortProblem:
            'Empty arrays return `true` for `.every(...)` silently, `.indexOf(NaN)` returns `-1`, and `.includes({ id: 1 })` checks reference identity.',
          internalMechanism:
            '`includes` uses `SameValueZero` (matching `NaN`), `find`/`some`/`every` short-circuit immediately on settlement, and `[].every()` resolves vacuously `true`.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Select `includes`, `find`, `findLast`, `some`, or `every` with minimal wasted iterations.',
            'Guard `.length > 0` wherever empty lists must fail `.every()` validation.',
          ],
          thingsToNotice: [
            {
              title: '`[].every(...)` is ALWAYS `true` in JavaScript',
              detail: 'Explicitly check `arr.length > 0 && arr.every(...)` when requiring non-empty valid lists.',
            },
          ],
          commonMistakes: [
            {
              title: 'Scanning entire arrays via `.filter(...)[0]` for one item',
              brokenCode: `const match = hugeUsers.filter((u) => u.id === targetId)[0];`,
              explanation: '`filter` traverses all elements even if the match was index 0.',
              fix: 'Use `hugeUsers.find((u) => u.id === targetId)`.',
            },
          ],
          challengeIds: ['ch-js-array-search-filter'],
        },
        {
          id: 'js-arrays/foreach-vs-map',
          weekSlug: 'js-arrays',
          moduleId: 'js-arrays',
          slug: 'foreach-vs-map',
          title: '`forEach` (Side Effects) vs `map` (Declarative 1-to-1 Transforms)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-arrays/searching-and-testing'],
          publicationStatus: 'available',
          concepts: ['forEach Returns undefined', 'map 1-to-1 Copy', 'Arrow ({ obj }) Return', 'Early break Limit'],
          shortProblem:
            'Assigning `arr.forEach(...)` returns `undefined`, `return` inside `forEach` does not `break`, and `x => { a: x }` parses as a block instead of an object.',
          internalMechanism:
            '`forEach` ignores callback return values and runs sequentially over all elements without breaking; `map` allocates an output array matching `arr.length`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Switch cleanly between `.map()` (value transform), `.filter()` (subset), and `for...of` (`break`/side effects).',
            'Wrap concise arrow object returns as `item => ({ id: item.id })`.',
          ],
          thingsToNotice: [
            {
              title: 'Never use `.forEach()` when `break` or step-by-step `await` is required',
              detail: 'Use a standard `for (const item of items)` loop for early exits or sequential async flows.',
            },
          ],
          commonMistakes: [
            {
              title: 'Storing `.forEach()` output expecting a transformed array',
              brokenCode: `const pricesWithTax = prices.forEach((p) => p * 1.18); // undefined!`,
              explanation: '`forEach` always returns `undefined`.',
              fix: 'Use `prices.map((p) => p * 1.18)`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-arrays/filter-and-reduce',
          weekSlug: 'js-arrays',
          moduleId: 'js-arrays',
          slug: 'filter-and-reduce',
          title: 'Subsetting (`filter`) & Folding (`reduce` / `reduceRight`) Safely',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-arrays/foreach-vs-map'],
          publicationStatus: 'available',
          concepts: ['filter(Boolean) Gotcha', 'Mandatory initialValue', 'Returning acc', 'O(n) Accumulators'],
          shortProblem:
            'Calling `.reduce()` on an empty array with no initial seed crashes with `TypeError`, and `{ ...acc, [k]: v }` inside loops causes $O(n^2)$ copying slowdowns.',
          internalMechanism:
            '`reduce(fn, initialValue)` threads `acc` sequentially through items from `initialValue`; mutating a freshly created local `acc` inside `.reduce` preserves caller immutability in O(n) time.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Always supply `initialValue` (`0`, `{}`, `[]`) and return `acc` on every path.',
            'Recognize when `.filter(Boolean)` accidentally removes valid `0` or `""` items.',
          ],
          thingsToNotice: [
            {
              title: 'Preserve valid `0` with `v != null` instead of `filter(Boolean)`',
              detail: '`[0, 1, null].filter(Boolean)` strips `0` silently!',
            },
          ],
          commonMistakes: [
            {
              title: 'Omitting `initialValue` on `.reduce()`',
              brokenCode: `const total = amounts.reduce((a, b) => a + b); // Throws TypeError when amounts = []!`,
              explanation: 'Empty arrays lack element 0 to seed `a`.',
              fix: 'Always write `.reduce((a, b) => a + b, 0)`.',
            },
          ],
          challengeIds: ['ch-js-reduce-group'],
        },
        {
          id: 'js-arrays/sorting-and-es2023-immutable',
          weekSlug: 'js-arrays',
          moduleId: 'js-arrays',
          slug: 'sorting-and-es2023-immutable',
          title: 'Sorting (`.sort` Traps) & ES2023 Copy-on-Write (`toSorted`, `toReversed`, `with`)',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-arrays/filter-and-reduce'],
          publicationStatus: 'available',
          concepts: ['Lexicographic Default Sort', 'Comparator Sign (<0, 0, >0)', 'toSorted / toReversed / with', 'localeCompare'],
          shortProblem:
            '`[10, 2].sort()` returns `[10, 2]` alphabetically AND silently mutates the source array, while boolean comparators `a < b` corrupt element ordering.',
          internalMechanism:
            'Default `.sort()` stringifies elements into UTF-16 order and sorts in place using stable TimSort; explicit comparators must return `< 0`, `0`, or `> 0`. ES2023 `toSorted`/`toReversed`/`toSpliced`/`with` allocate pure copies.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Sort numbers via `(a, b) => a - b` and UI names via `a.localeCompare(b)`.',
            'Prevent parent state mutation cleanly using `.toSorted()` or `[...arr].sort()`.',
          ],
          thingsToNotice: [
            {
              title: 'ES2023 immutable twins: `toSorted`, `toReversed`, `toSpliced`, `with`',
              detail: 'Safe for immutable UI state without manual spread cloning upfront.',
            },
          ],
          commonMistakes: [
            {
              title: 'Returning a boolean from a sort comparator (`a < b`)',
              brokenCode: `nums.sort((a, b) => a < b); // false === 0 breaks ties & reverses!`,
              explanation: '`false` coerces to `0` (equal) instead of negative `-1`.',
              fix: 'Return numeric subtraction `(a, b) => a - b` (or `b - a`).',
            },
          ],
          challengeIds: [],
        },
      ],
    },
    {
      id: 'js-functions',
      code: 'Group 10',
      title: 'Functions, Parameters & Pure Architecture',
      description:
        'Connect function fundamentals (`parameters`, `return`, defaults, `...rest`) with hoisted vs expression forms, Higher-Order callbacks, pure design, and recursion.',
      topics: [
        {
          id: 'js-functions/declaration-params-return',
          weekSlug: 'js-functions',
          moduleId: 'js-functions',
          slug: 'declaration-params-return',
          title: 'Functions: Declarations, Parameters, `return` vs `console.log` & Local Scope',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-flow/guard-clauses-early-return'],
          publicationStatus: 'available',
          concepts: ['Parameters vs Arguments', 'return Value', 'console.log vs return', 'ASI after return'],
          shortProblem:
            'Calling `console.log()` instead of `return` yields `undefined` at call sites, and adding a newline directly after `return` breaks `{ ... }` object returns.',
          internalMechanism:
            'Calling a function allocates a local parameter environment; executing `return expr` exits immediately passing `expr` to the caller (default `undefined`). Automatic Semicolon Insertion inserts `;` on a bare `return\\n{`.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Distinguish console logging from returning usable values to callers.',
            'Spot and fix bare-newline `return` ASI bugs and omitted-parameter `undefined` bugs.',
          ],
          thingsToNotice: [
            {
              title: 'Keep `{` on the same line right after `return`',
              detail: 'Write `return { total };` — never drop `{` onto the line below `return`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Breaking an object return with a newline after `return`',
              brokenCode: `function build() {\n  return\n  { ok: true };\n} // returns undefined!`,
              explanation: 'ASI inserts a semicolon immediately after `return`.',
              fix: 'Put `{` or `(` on the same line as `return`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-functions/default-and-rest-params',
          weekSlug: 'js-functions',
          moduleId: 'js-functions',
          slug: 'default-and-rest-params',
          title: 'Default Parameters (`=`) & Rest Parameters (`...args`)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-functions/declaration-params-return', 'js-arrays/basics-indexing-mutability'],
          publicationStatus: 'available',
          concepts: ['undefined-Only Defaults', 'Fresh Call Defaults', '...rest Array', 'vs Legacy arguments'],
          shortProblem:
            'Passing `null` does not fire default parameters, placing `...rest` anywhere except last fails syntax, and legacy `arguments` lacks array methods and breaks in arrows.',
          internalMechanism:
            'Default expressions evaluate freshly at call time ONLY when an arg is `=== undefined`; `...rest` gathers remaining trailing arguments into a real `Array`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Combine default leading config options cleanly with a trailing `...rest` array.',
            'Understand call-time evaluation of default `[]` / `{}` expressions in JavaScript.',
          ],
          thingsToNotice: [
            {
              title: 'Unlike Python, `items = []` creates a brand-new array on EVERY omitted call in JS',
              detail: 'JavaScript re-evaluates parameter default expressions on each invocation.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting `null` to trigger a default parameter',
              brokenCode: `function pad(n = 4) { return n; }\npad(null); // returns null, NOT 4!`,
              explanation: 'Only omitted args and explicit `undefined` trigger `= defaultVal`.',
              fix: 'Use `n ?? 4` inside the body if `null` must also fall back.',
            },
          ],
          challengeIds: ['ch-js-fn-defaults-rest'],
        },
        FUNCTION_FORMS_TOPIC,
        CALLBACKS_HOF_TOPIC,
        PURE_FUNCTIONS_TOPIC,
        {
          id: 'js-functions/recursion-fundamentals',
          weekSlug: 'js-functions',
          moduleId: 'js-functions',
          slug: 'recursion-fundamentals',
          title: 'Recursion: Base Case, Recursive Step & Tree Traversal',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-functions/declaration-params-return'],
          publicationStatus: 'available',
          concepts: ['Base Case', 'Shrinking Recursive Step', 'Stack Overflow', 'Tree Traversal'],
          shortProblem:
            'Missing or unreachable base cases exhaust the Call Stack, while forgetting `return` on recursive steps quietly drops nested results.',
          internalMechanism:
            'Each recursive call allocates a new Call Stack frame until hitting the base case (`return` without recursing); engines do not reliably elide tail frames on flat loops.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Write base guards (`<= 0`, `!node`) and shrinking recursive steps with explicit `return`.',
            'Know when trees favor recursion while flat sequences belong in `for`/`while` loops.',
          ],
          thingsToNotice: [
            {
              title: 'Use `for`/`while` loops for flat arrays — save recursion for nested trees',
              detail: 'V8 throws stack overflow around ~10k stacked frames on flat linear recursion.',
            },
          ],
          commonMistakes: [
            {
              title: 'Dropping `return` on the recursive call',
              brokenCode: `function sum(n) { if (n <= 0) return 0; n + sum(n - 1); }`,
              explanation: 'Returns `undefined` because the recursive result isn’t returned back up.',
              fix: 'Write `return n + sum(n - 1);`.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
    {
      id: 'js-collections',
      code: 'Group 11',
      title: 'Map, Set & Weak Collections',
      description:
        'Move beyond plain objects and arrays when storing non-string keys (`Map`), fast O(1) unique sets (`Set`), and garbage-collected weak metadata (`WeakMap`/`WeakSet`).',
      topics: [
        {
          id: 'js-collections/map-vs-object',
          weekSlug: 'js-collections',
          moduleId: 'js-collections',
          slug: 'map-vs-object',
          title: '`Map`: Non-String Keys, Prototype Safety & Choosing `Map` vs `{}`',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-objects/utilities-keys-values-entries'],
          publicationStatus: 'available',
          concepts: ['Any-Type Keys', 'Zero Prototype Keys', '.set/.get/.size', 'JSON Serialization'],
          shortProblem:
            'Using `{ [obj]: val }` turns objects into `"[object Object]"`, `dict["toString"]` collides with `Object.prototype`, and writing `map[k]` bypasses `.size`.',
          internalMechanism:
            '`Map` stores any key value (object identity, numbers vs strings, `NaN` via `SameValueZero`) in an ordered hash table completely free of `Object.prototype` inheritance.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Use `.set()`, `.get()`, `.has()`, `.delete()`, and `.size` cleanly instead of bracket `[key]`.',
            'Decide cleanly between plain `{}` (fixed records + JSON) and `Map` (dynamic/non-string keys).',
          ],
          thingsToNotice: [
            {
              title: '`JSON.stringify(new Map(...))` produces `"{}"`!',
              detail: 'Convert via `Object.fromEntries(map)` or `[...map]` before serializing to JSON.',
            },
          ],
          commonMistakes: [
            {
              title: 'Writing bracket assignment `map["id"] = 1` on a `Map`',
              brokenCode: `const m = new Map();\nm["id"] = 1;\nconsole.log(m.size); // 0!`,
              explanation: '`m["id"]` writes onto the object wrapper rather than inside internal Map storage.',
              fix: 'Always use `m.set("id", 1)` and `m.get("id")`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-collections/set-vs-array',
          weekSlug: 'js-collections',
          moduleId: 'js-collections',
          slug: 'set-vs-array',
          title: '`Set`: Unique Collections, O(1) `.has()` & Deduplicating Arrays',
          difficulty: 'intermediate',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-collections/map-vs-object', 'js-arrays/searching-and-testing'],
          publicationStatus: 'available',
          concepts: ['Set Uniqueness', '.size vs .length', 'O(1) Membership', 'Reference Deduplication'],
          shortProblem:
            'Nested `.includes()` checks scale poorly at $O(n^2)$, checking `set.length` returns `undefined`, and `new Set([{id:1},{id:1}])` keeps both objects.',
          internalMechanism:
            '`Set` enforces uniqueness via `SameValueZero` in average $O(1)$ lookup time and iterates in first-inserted order (`[...new Set(items)]`).',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Replace repeated array `.includes()` scans with fast `set.has()` lookups.',
            'Remember `.size` (not `.length`) and pair `Map` when deduplicating objects by `id`.',
          ],
          thingsToNotice: [
            {
              title: '`set.delete(val)` returns a boolean — do NOT chain `.delete(x).add(y)`',
              detail: 'Only `.add(v)` returns the `Set` itself for chaining.',
            },
          ],
          commonMistakes: [
            {
              title: 'Checking `set.length` instead of `set.size`',
              brokenCode: `const tags = new Set(["a", "b"]);\nconsole.log(tags.length); // undefined!`,
              explanation: '`Set` tracks item count on `.size`, never `.length`.',
              fix: 'Use `tags.size`.',
            },
          ],
          challengeIds: ['ch-js-set-unique'],
        },
        {
          id: 'js-collections/weakmap-and-weakset',
          weekSlug: 'js-collections',
          moduleId: 'js-collections',
          slug: 'weakmap-and-weakset',
          title: '`WeakMap` & `WeakSet`: Leak-Free Object Metadata & GC Cleanup',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-collections/map-vs-object', 'js-collections/set-vs-array'],
          publicationStatus: 'available',
          concepts: ['Weak References', 'GC Reclaimable Keys', 'Non-Iterable Design', 'External Caching'],
          shortProblem:
            'Caching per-element metadata inside a long-lived `Map` prevents garbage collection after nodes detach, while mutating `_cache` directly fails on frozen objects.',
          internalMechanism:
            '`WeakMap`/`WeakSet` hold weak object-key references that do not retain reachability during GC; iteration and `.size` are intentionally omitted to avoid exposing non-deterministic GC state.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Attach private caches or visited flags to object keys without memory leaks or object mutation.',
            'Understand why primitive strings fail (`TypeError`) and why `.size`/iteration do not exist.',
          ],
          thingsToNotice: [
            {
              title: 'Only use `WeakMap`/`WeakSet` for object/DOM keys when GC cleanup matters',
              detail: 'Use standard `Map` / `Set` whenever keys are strings/IDs or you need `.size` / iteration.',
            },
          ],
          commonMistakes: [
            {
              title: 'Passing a string key to `WeakMap.prototype.set`',
              brokenCode: `new WeakMap().set("session-1", {}); // TypeError: Invalid value used as weak map key`,
              explanation: 'Weak keys must be objects (or unregistered symbols in ES2023+), never primitive strings.',
              fix: 'Use `new Map()` for string keys, and `new WeakMap()` strictly for object references.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
  ],
};
