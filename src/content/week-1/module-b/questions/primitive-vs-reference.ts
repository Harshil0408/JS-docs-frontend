import type { PracticeQuestion } from '@/content/types';

export const primitiveVsReferenceQuestions: PracticeQuestion[] = [
  {
    id: 'pvr-q1',
    topicId: 'week-1/primitive-vs-reference',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'primitive-immutability',
    learningObjective: 'Distinguish primitive value copying from reference pointer copying',
    prompt:
      'When you execute `let a = 42; let b = a; b = 99;`, why does `a` remain `42`?',
    explanation:
      'Numbers are primitives copied directly by value into `b`’s own slot; reassigning `b` never touches `a`.',
    hints: ['Does `42` live in a shared mutable heap box or as an independent immutable value?'],
    options: [
      '`b = a` copies the primitive value `42` into an independent binding for `b`',
      '`b` locks `a` read-only until `b` changes',
      '`42` lives in the Heap, and `b = 99` allocates `a` back on the Stack',
      '`let` automatically clones numbers deeply while `const` shares them',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: primitives (`number`, `string`, `boolean`, `undefined`, `null`, `symbol`, `bigint`) copy their actual value independently.',
      'Reassigning `b` has zero side effect on `a`.',
      'Primitive assignments are independent value copies.',
      '`const` vs `let` never changes value-copy semantics.',
    ],
  },
  {
    id: 'pvr-q2',
    topicId: 'week-1/primitive-vs-reference',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'string-method-return',
    learningObjective: 'Remember string methods return new primitives instead of mutating in place',
    prompt:
      'Why does calling `title.trim()` on `let title = "  hello  "` leave `title` still containing leading and trailing spaces?',
    explanation:
      'Strings are immutable primitives. `.trim()` returns a brand-new trimmed string without changing the original `title` binding unless reassigned.',
    hints: ['Check what happens to the return value of `title.trim()`.'],
    options: [
      'Strings are immutable primitives; `.trim()` returns a new string rather than mutating `title`',
      '`.trim()` only removes spaces when called on `var` strings',
      '`.trim()` requires `{ mutable: true }`',
      'Strings mutate in place only inside functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: you must capture the result (`title = title.trim();`).',
      'String immutability applies identically across `var`, `let`, and `const`.',
      'String.prototype.trim takes no options object.',
      'Strings cannot be mutated in place anywhere in JavaScript.',
    ],
  },
  {
    id: 'pvr-q3',
    topicId: 'week-1/primitive-vs-reference',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'strict-equality-identity',
    learningObjective: 'Contrast value comparison vs identity comparison with `===`',
    prompt:
      'Why does `"hi" === "hi"` evaluate to `true` while `{ a: 1 } === { a: 1 }` evaluates to `false`?',
    explanation:
      'Primitives compare by content/value (`"hi"` equals `"hi"`). Object literals allocate two distinct heap objects at different addresses, and `===` checks reference identity on objects.',
    hints: ['What does `===` compare when given two objects?'],
    options: [
      '`===` compares value for primitives, but compares heap reference identity for objects',
      'Object comparison always checks property insertion timestamps',
      'Keys inside objects become private symbols after creation',
      '`===` converts `{ a: 1 }` to `"[object Object]"` and increments one of them',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `{ a: 1 } === { a: 1 }` creates two separate heap references, so identity differs.',
      'JavaScript compares object pointers/addresses, not timestamps.',
      'Normal keys stay regular string properties.',
      'Strict equality `===` never coerces objects to strings.',
    ],
  },
  {
    id: 'pvr-q4',
    topicId: 'week-1/primitive-vs-reference',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'typeof-null-legacy',
    learningObjective: 'Identify all 7 primitives vs object types including `typeof null`',
    prompt:
      'Which group lists ONLY JavaScript primitive values (noting which check handles `null` properly)?',
    explanation:
      'The 7 JS primitives are `string`, `number`, `bigint`, `boolean`, `undefined`, `symbol`, and `null` (even though `typeof null === "object"` is a legacy JS quirk). Functions and arrays are objects.',
    hints: ['Remember arrays, plain objects, Maps, and functions are all reference types (objects).'],
    options: [
      '`"ok"`, `42`, `true`, `null`, `undefined`, `Symbol("id")`, `10n`',
      '`"ok"`, `42`, `[1, 2]`, `null`',
      '`42`, `false`, `{ id: 1 }`, `undefined`',
      '`"ok"`, `() => {}`, `Symbol("s")`, `null`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: those are the exact 7 JavaScript primitive types.',
      'Arrays (`[1, 2]`) are mutable heap objects.',
      'Plain objects (`{ id: 1 }`) are heap objects.',
      'Functions (`() => {}`) are callable heap objects.',
    ],
  },
  {
    id: 'pvr-q5',
    topicId: 'week-1/primitive-vs-reference',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'autoboxing-primitives',
    learningObjective: 'Explain why writing custom properties on primitives silently fails or throws',
    prompt:
      'In sloppy mode, why does `let name = "ada"; name.role = "dev"; console.log(name.role);` log `undefined` (and throw `TypeError` in strict mode)?',
    explanation:
      'Accessing a property on a primitive temporarily creates a transient String wrapper object for that single expression and immediately discards it, so attached properties vanish (and fail loudly in strict mode).',
    hints: ['Think about autoboxing String wrapper objects temporarily around primitive property access.'],
    options: [
      'Property access wraps the primitive in a temporary wrapper object that is discarded right after the statement (strict mode throws `TypeError`)',
      'Primitives secretly store properties inside `globalThis.role`',
      '`name.role = "dev"` converts `name` into `{ value: "ada", role: "dev" }`',
      'String properties require uppercase key names',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: autoboxing only borrows `String.prototype` methods; a primitive itself cannot hold persistent custom properties.',
      'Wrapper objects are discarded immediately without polluting `globalThis`.',
      '`name` stays a primitive `"ada"`.',
      'Key casing makes no difference.',
    ],
  },
  {
    id: 'pvr-q6',
    topicId: 'week-1/primitive-vs-reference',
    type: 'scenario',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'memo-object-identity',
    learningObjective: 'Explain why fresh object literals fail shallow reference checks in memoized helpers',
    prompt:
      'A developer stores `filters = { page: 1 }` in app state, compares `prevFilters === nextFilters` to skip recalculating expensive metrics, then updates state with `commitFilters({ page: 1 })`. Why does recalculation still trigger every click?',
    explanation:
      '`{ page: 1 }` creates a brand-new heap reference on each click, so `prevFilters === nextFilters` is `false` even though every property inside matches.',
    hints: ['Does `===` compare object keys or object identity?'],
    options: [
      'Each `{ page: 1 }` allocates a new heap object address, so `prevFilters === nextFilters` evaluates to `false`',
      'JavaScript ignores `===` comparisons when `page` equals `1`',
      'Numbers inside objects convert to strings during state updates',
      '`===` returns `true` only for arrays, not objects',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: shallow equality (`Object.is`/`===`) checks pointer identity rather than deep key contents.',
      'Numeric value `1` triggers normal reference comparison.',
      'Numbers stay numeric inside objects.',
      'Arrays follow the exact same reference-identity rule as plain objects.',
    ],
  },
  {
    id: 'pvr-q7',
    topicId: 'week-1/primitive-vs-reference',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'map-object-key-lookup',
    learningObjective: 'Apply reference-identity knowledge to `Map.get()` lookups with object keys',
    prompt:
      'A caching layer writes `cache.set({ id: 5 }, userData)` and later calls `cache.get({ id: 5 })`, receiving `undefined`. Why did the lookup miss?',
    explanation:
      '`Map` keys compare objects using SameValueZero (reference equality for objects). Passing a second literal `{ id: 5 }` looks up a different heap reference than the key inserted originally.',
    hints: ['Compare `cache.set(keyObj, val); cache.get(keyObj)` vs passing two separate `{ id: 5 }` literals.'],
    options: [
      'The `{ id: 5 }` passed to `.get()` is a distinct heap object reference from the `{ id: 5 }` passed to `.set()`',
      '`Map` automatically clears entries after 1 microtask',
      '`Map` only accepts string keys like plain objects',
      'Numeric property `id: 5` converts to `NaN` inside `Map`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: use either the exact key object reference or a primitive key such as `5` or `"user:5"`.',
      '`Map` holds entries strongly until deleted (`WeakMap` drops keys only when unreachable).',
      '`Map` supports object keys natively, matched by reference identity.',
      'Property values inside key objects do not coerce.',
    ],
  },
  {
    id: 'pvr-q8',
    topicId: 'week-1/primitive-vs-reference',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'copy-vs-alias',
    learningObjective: 'Trace independent primitive copy vs shared object reference',
    prompt: 'What is logged to the console?',
    codeSnippet: `let x = 5;
let y = x;
y = 20;

const a = { n: 5 };
const b = a;
b.n = 20;

console.log(x, a.n);`,
    explanation:
      '`y = x` copied primitive `5` cleanly (`x` stays `5`). `b = a` copied the reference pointer to `{ n: 5 }`, so `b.n = 20` updated `a.n` too.',
    hints: ['Contrast `y = 20` (reassignment of primitive slot) vs `b.n = 20` (mutation of shared heap object).'],
    options: ['5 20', '20 20', '5 5', '20 5'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `x` stayed `5` (independent primitive copy), while `a.n` changed to `20` via shared heap reference.',
      'Reassigning primitive `y` never changes `x`.',
      '`b = a` aliases the same object, so `b.n = 20` mutates `a.n`.',
      'Exact reverse of JS primitive vs reference rules.',
    ],
    executionSequence: [
      '`x = 5`, `y = 5`, then `y` becomes `20` (`x` remains `5`).',
      '`a` points to heap `{ n: 5 }`.',
      '`b = a` points `b` to that same heap object.',
      '`b.n = 20` mutates `{ n: 20 }`, so `a.n === 20`.',
    ],
  },
  {
    id: 'pvr-q9',
    topicId: 'week-1/primitive-vs-reference',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'array-alias-vs-rebind',
    learningObjective: 'Distinguish mutating a shared array vs rebinding one pointer variable',
    prompt: 'Follow both mutations carefully. What gets logged?',
    codeSnippet: `let listA = [1, 2];
let listB = listA;
listB.push(3);
listB = [9];
console.log(listA.length, listB.length);`,
    explanation:
      '`listB.push(3)` mutates the shared array `[1, 2]` to `[1, 2, 3]` (length 3). Then `listB = [9]` merely moves `listB` to a brand-new array `[9]` (length 1) without affecting `listA`.',
    hints: ['Reassigning `listB = [9]` moves the pointer on `listB`; it never replaces `listA`’s array.'],
    options: ['3 1', '1 1', '2 1', '3 3'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `listA` has `[1, 2, 3]` (length 3) and `listB` points to `[9]` (length 1).',
      '`listB = [9]` only rebinds `listB`, leaving `listA` untouched.',
      '`listB.push(3)` already mutated the original array before `listB` was reassigned.',
      'After `listB = [9]`, `listB` points to `[9]` (length 1).',
    ],
    executionSequence: [
      '`listA` and `listB` both point to `[1, 2]`.',
      '`listB.push(3)` mutates shared array to `[1, 2, 3]`.',
      '`listB = [9]` creates a new `[9]` array and points `listB` there.',
      '`listA.length` is `3` and `listB.length` is `1`.',
    ],
  },
  {
    id: 'pvr-q10',
    topicId: 'week-1/primitive-vs-reference',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'object-equality-vs-alias',
    learningObjective: 'Verify `===` outcomes across aliases vs identical shapes',
    prompt: 'What does `console.log` print?',
    codeSnippet: `const p1 = { x: 1 };
const p2 = p1;
const p3 = { x: 1 };
console.log(p1 === p2, p1 === p3, p1.x === p3.x);`,
    explanation:
      '`p1` and `p2` hold the exact same reference (`true`). `p3` is a distinct object literal (`p1 === p3` is `false`), while their primitive `.x` values both equal `1` (`true`).',
    hints: ['Evaluate each comparison independently: ref vs ref, ref vs new literal, primitive vs primitive.'],
    options: [
      'true false true',
      'true true true',
      'true false false',
      'false false true',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: alias equality is `true`, distinct object literals are `false`, and primitive `.x === .x` is `true`.',
      '`p1 === p3` compares references, not structure.',
      '`p1.x` and `p3.x` are primitive `1 === 1`, which is `true`.',
      '`p1` and `p2` share the identical object reference.',
    ],
    executionSequence: [
      '`p1` points to Heap#1 `{ x: 1 }`; `p2` copies reference Heap#1.',
      '`p3` allocates distinct Heap#2 `{ x: 1 }`.',
      '`p1 === p2` -> `true`; `p1 === p3` -> `false`; `1 === 1` -> `true`.',
    ],
  },
  {
    id: 'pvr-q11',
    topicId: 'week-1/primitive-vs-reference',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'nan-object-is',
    learningObjective: 'Compare primitive quirks (`NaN === NaN` vs `Object.is`)',
    prompt: 'What does this script print?',
    codeSnippet: `const a = NaN;
const b = NaN;
console.log(a === b, Object.is(a, b), typeof null);`,
    explanation:
      'IEEE 754 defines `NaN === NaN` as `false`, `Object.is(NaN, NaN)` corrects that edge case to `true`, and `typeof null` famously returns `"object"`.',
    hints: ['Recall both IEEE NaN inequality and JavaScript’s historic `typeof null` tag quirk.'],
    options: [
      'false true object',
      'true true null',
      'false false object',
      'false true undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `NaN === NaN` is `false`, `Object.is(NaN, NaN)` is `true`, and `typeof null` is `"object"`.',
      '`===` never considers `NaN` equal to itself, and `typeof null` is never `"null"`.',
      '`Object.is` intentionally handles `NaN` equality as `true`.',
      '`typeof null` returns `"object"`, not `"undefined"`.',
    ],
    executionSequence: [
      '`a === b` (`NaN === NaN`) -> `false`.',
      '`Object.is(NaN, NaN)` -> `true`.',
      '`typeof null` -> `"object"`.',
    ],
  },
  {
    id: 'pvr-q12',
    topicId: 'week-1/primitive-vs-reference',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'ignored-string-return',
    learningObjective: 'Spot ignored return value from an immutable string method',
    prompt:
      'Why does `normalizeEmail("  USER@MAIL.COM ")` return `"  USER@MAIL.COM "` unchanged?',
    codeSnippet: `function normalizeEmail(raw) {
  raw.trim().toLowerCase();
  return raw;
}`,
    explanation:
      'Strings are immutable primitives; `.trim()` and `.toLowerCase()` return a new string without modifying `raw`.',
    hints: ['Check whether line 2 saves the transformed string back into anything.'],
    options: [
      'String methods return a new primitive instead of mutating `raw` in place',
      '`toLowerCase()` fails after `.trim()`',
      '`raw` must be declared inside the function with `let`',
      'Strings longer than 10 characters cannot mutate',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: return `raw.trim().toLowerCase();` directly.',
      'Method chaining `.trim().toLowerCase()` works cleanly when returned or assigned.',
      'No string length or declaration keyword allows string mutation.',
      'All JS strings are strictly immutable.',
    ],
  },
  {
    id: 'pvr-q13',
    topicId: 'week-1/primitive-vs-reference',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'object-vs-null-check',
    learningObjective: 'Fix a broken primitive-vs-reference classifier tripped up by `typeof null === "object"`',
    prompt:
      '`isReferenceType(value)` incorrectly returns `true` for `null`, and `false` for functions (`() => {}`). Fix `isReferenceType(value)` so it returns `true` for plain objects, arrays, and functions, and `false` for `null` and all 6 other primitives.',
    codeSnippet: `function isReferenceType(value) {
  return typeof value === "object";
}`,
    starterCode: `function isReferenceType(value) {
  return typeof value === "object";
}`,
    explanation:
      'Guard `(value !== null && typeof value === "object") || typeof value === "function"`.',
    hints: [
      'Exclude `null` explicitly and include `typeof value === "function"`.',
    ],
    testCases: [
      {
        id: 'pvr-fix-1',
        description: 'returns false for null and primitives',
        assertionCode:
          'assert.equal(isReferenceType(null), false); assert.equal(isReferenceType(undefined), false); assert.equal(isReferenceType("hi"), false); assert.equal(isReferenceType(42), false);',
      },
      {
        id: 'pvr-fix-2',
        description: 'returns true for objects, arrays, and functions',
        assertionCode:
          'assert.equal(isReferenceType({}), true); assert.equal(isReferenceType([1]), true); assert.equal(isReferenceType(() => 1), true);',
      },
    ],
  },
  {
    id: 'pvr-q14',
    topicId: 'week-1/primitive-vs-reference',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'shared-array-alias-fix',
    learningObjective: 'Stop unintended cross-variable mutation when initializing a derived list',
    prompt:
      '`appendAuditTag(baseTags, tag)` mutates `baseTags` in place so callers keeping a copy see unwanted `"AUDIT"` tags too. Fix it so it returns a new array leaving `baseTags` untouched.',
    codeSnippet: `function appendAuditTag(baseTags, tag) {
  const next = baseTags;
  next.push(tag);
  return next;
}`,
    starterCode: `function appendAuditTag(baseTags, tag) {
  const next = baseTags;
  next.push(tag);
  return next;
}`,
    explanation:
      'Assigning `const next = baseTags` only copies the reference. Creating `[...baseTags, tag]` builds a separate array reference cleanly.',
    hints: ['Return `[...baseTags, tag]` instead of aliasing and calling `.push()`.'],
    testCases: [
      {
        id: 'pvr-fix2-1',
        description: 'returns new array with appended tag',
        assertionCode:
          'assert.deepEqual(appendAuditTag(["read"], "audit"), ["read", "audit"]);',
      },
      {
        id: 'pvr-fix2-2',
        description: 'leaves caller baseTags array unmutated',
        assertionCode:
          'const original = ["read"]; appendAuditTag(original, "audit"); assert.deepEqual(original, ["read"]);',
      },
    ],
  },
  {
    id: 'pvr-q15',
    topicId: 'week-1/primitive-vs-reference',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'accurate-type-tag',
    learningObjective: 'Write an accurate JS type classifier distinguishing `null`, `array`, and `object`',
    prompt:
      'Implement `describeValueKind(value)` returning `"null"` for `null`, `"array"` for arrays, `"object"` for non-null non-array objects, and `typeof value` for all other primitives and functions.',
    requirements: [
      'Handle `null` explicitly (return `"null"`, never `"object"`).',
      'Return `"array"` when `Array.isArray(value)` is true.',
      'Return `typeof value` for functions, numbers, strings, booleans, undefined, symbols, bigints.',
    ],
    examples: [
      { input: 'describeValueKind(null)', output: '"null"' },
      { input: 'describeValueKind([1, 2])', output: '"array"' },
      { input: 'describeValueKind({})', output: '"object"' },
    ],
    starterCode: `function describeValueKind(value) {
  // Classify primitives, null, arrays, functions, and objects
}`,
    explanation:
      'Real type guards always check `value === null` and `Array.isArray(value)` before falling back to `typeof value`.',
    hints: ['Check `if (value === null) return "null";` and `if (Array.isArray(value)) return "array";`.'],
    testCases: [
      {
        id: 'pvr-code1-1',
        description: 'distinguishes null, array, and plain object',
        assertionCode:
          'assert.equal(describeValueKind(null), "null"); assert.equal(describeValueKind([]), "array"); assert.equal(describeValueKind({ a: 1 }), "object");',
      },
      {
        id: 'pvr-code1-2',
        description: 'classifies primitives and functions',
        assertionCode:
          'assert.equal(describeValueKind("js"), "string"); assert.equal(describeValueKind(42), "number"); assert.equal(describeValueKind(() => {}), "function");',
      },
    ],
  },
  {
    id: 'pvr-q16',
    topicId: 'week-1/primitive-vs-reference',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'reference-vs-structural-compare',
    learningObjective: 'Distinguish same-reference (`===`) vs equal-shallow-properties',
    prompt:
      'Write `compareRefs(a, b)` returning `"same-reference"` if `Object.is(a, b)` is true, `"equal-shape"` if both are non-null plain objects with identical own enumerable keys and `Object.is` values, or `"different"` otherwise.',
    requirements: [
      'Return `"same-reference"` when `Object.is(a, b)` is true (including aliases or identical primitives).',
      'Compare own enumerable key lengths and key-by-key `Object.is(a[k], b[k])` for non-null plain objects.',
      'Return `"different"` if keys or values differ or either is non-object/null.',
    ],
    examples: [
      { input: 'const o = { x: 1 }; compareRefs(o, o)', output: '"same-reference"' },
      { input: 'compareRefs({ x: 1 }, { x: 1 })', output: '"equal-shape"' },
    ],
    starterCode: `function compareRefs(a, b) {
  // Distinguish reference identity vs shallow structural match
}`,
    explanation:
      'Separating pointer equality (`===` / `Object.is`) from structural equality is foundational for memoization caches and state selectors.',
    hints: [
      'Check `Object.is(a, b)` first; then confirm both are non-null objects and check `Object.keys` matching.',
    ],
    testCases: [
      {
        id: 'pvr-code2-1',
        description: 'identifies identical reference and identical primitive',
        assertionCode:
          'const ref = { a: 1 }; assert.equal(compareRefs(ref, ref), "same-reference"); assert.equal(compareRefs(5, 5), "same-reference");',
      },
      {
        id: 'pvr-code2-2',
        description: 'identifies equal-shape distinct objects vs different objects',
        assertionCode:
          'assert.equal(compareRefs({ a: 1, b: 2 }, { a: 1, b: 2 }), "equal-shape"); assert.equal(compareRefs({ a: 1 }, { a: 2 }), "different");',
      },
    ],
  },
];
