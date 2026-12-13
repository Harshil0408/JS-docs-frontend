import type { PracticeQuestion } from '@/content/types';

export const jsArraysQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-arrays/basics-indexing-mutability (5 questions)
  // =========================================================================
  {
    id: 'arr-base-q1',
    topicId: 'js-arrays/basics-indexing-mutability',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'zero-based-indexing-at',
    learningObjective: 'Read valid first/last indices safely and spot out-of-bounds `[arr.length]`.',
    prompt: 'What does `console.log` print when combining zero-based indexing with `.at(-1)`?',
    codeSnippet: `const letters = ["a", "b", "c", "d"];
console.log(letters[0], letters[letters.length], letters.at(-1));`,
    options: [
      'a undefined d',
      'a d d',
      'b undefined c',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`letters[0]` is `"a"`, `letters[4]` is one index past the end (`undefined`), and `.at(-1)` reads the last element `"d"`.',
      'The last valid index is `letters.length - 1` (`3`), not `letters.length` (`4`).',
      'Array indexes start at `0`, so index `0` is `"a"`, not `"b"`.',
      'Out-of-bounds positive reads return `undefined` without throwing.',
    ],
    executionSequence: [
      '`letters[0]` reads index 0 (`"a"`).',
      '`letters[4]` reads non-existent index 4 (`undefined`).',
      '`letters.at(-1)` resolves `length - 1 = 3` (`"d"`).',
    ],
    explanation:
      'In zero-based JavaScript arrays, valid indexes run `0` through `length - 1`. Use `.at(-1)` (ES2022) to read cleanly from the end.',
    hints: ['Check what index `letters.length` equals (`4`) on a 4-element array.'],
    lessonSectionHint: 'Zero-Based Indexing & .at(-1)',
  },
  {
    id: 'arr-base-q2',
    topicId: 'js-arrays/basics-indexing-mutability',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'push-pop-vs-shift-unshift',
    learningObjective: 'Contrast tail vs front array mutations operationally.',
    prompt:
      'Between `push()`/`pop()` (end) and `unshift()`/`shift()` (front), which pair is generally faster on large arrays and why?',
    options: [
      '`push()`/`pop()` because they modify only the tail element without shifting every remaining array index',
      '`shift()`/`unshift()` because index 0 sits closest to memory start',
      'Both always cost exact constant O(1) operations in JavaScript arrays',
      '`push()` shifts every element right by 1 slot',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Appending or removing at the tail leaves indexes `0 .. n-2` intact, whereas `shift()` / `unshift()` must re-index all remaining elements.',
      'Index `0` requires moving index `1 -> 0`, `2 -> 1`, ..., `n-1 -> n-2`.',
      'Front operations (`shift`/`unshift`) are O(n) relative to array length in contiguous backing stores.',
      '`push()` adds at `arr.length` directly.',
    ],
    explanation:
      'Tail operations (`push`, `pop`) run in amortized O(1), whereas front operations (`shift`, `unshift`) require O(n) re-indexing on large arrays.',
    hints: ['Think what must happen to elements at index 1..9999 when element 0 is removed.'],
    lessonSectionHint: 'Tail vs Front Mutations',
  },
  {
    id: 'arr-base-q3',
    topicId: 'js-arrays/basics-indexing-mutability',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'writable-array-length',
    learningObjective: 'Observe that assigning a smaller `array.length` actively truncates items.',
    prompt: 'What happens when you shrink `items.length = 2` directly?',
    codeSnippet: `const items = [10, 20, 30, 40];
items.length = 2;
console.log(items.length, items[2], items[1]);`,
    options: [
      '2 undefined 20',
      '4 30 20',
      '2 30 20',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Assigning a smaller value to `array.length` actively truncates elements at index `>= 2`, leaving `[10, 20]`.',
      'Array `length` is writable — shrinking it deletes trailing slots.',
      'Index `2` was removed when `length` changed to `2`.',
      'Mutating `items.length` on a `const` array is permitted (just like `items.push`).',
    ],
    executionSequence: [
      '`items.length = 2` truncates slots at index 2 and 3 (`[10, 20]`).',
      '`items.length` -> `2`, `items[2]` -> `undefined`, `items[1]` -> `20`.',
    ],
    explanation:
      'Unlike `string.length` (read-only), `array.length` is writable: assigning `arr.length = n` silently truncates elements from index `n` onward.',
    hints: ['Is `array.length` read-only or writable in JavaScript?'],
    lessonSectionHint: 'Writable array.length & Const Mutability',
  },
  {
    id: 'arr-base-q4',
    topicId: 'js-arrays/basics-indexing-mutability',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'push-returns-length',
    learningObjective: 'Remember that `push()` returns the updated length number rather than the array.',
    prompt:
      'What does `items.push("next")` return when called on a 2-element array?',
    options: [
      'The new length of the array (`3`)',
      'A brand-new 3-element array leaving `items` unchanged',
      'The added item `"next"`',
      '`undefined`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Array.prototype.push` mutates the array in place AND returns its new `.length` (`3`), NOT the array!',
      '`push` mutates `items` directly; non-mutating addition uses `[...items, "next"]`.',
      '`pop()` returns the removed element, while `push()` returns the updated length.',
      '`forEach` returns `undefined`; `push` returns the numeric length.',
    ],
    explanation:
      'Always treat `push` as returning a number (`length`): writing `const updated = arr.push(x)` stores a number, not an array!',
    hints: ['Be careful never to assign `const next = arr.push(x)` expecting an array back!'],
    lessonSectionHint: 'push Return Value Trap',
  },
  {
    id: 'arr-base-q5',
    topicId: 'js-arrays/basics-indexing-mutability',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'immutable-array-swap',
    learningObjective: 'Perform positional updates on a shallow spread clone `[...items]` cleanly.',
    prompt:
      'Write `swapFirstAndLast(items)` that returns a NEW array with the first and last elements swapped WITHOUT mutating the input `items` array (handle 0 or 1 element arrays safely).',
    starterCode: `function swapFirstAndLast(items) {
  // Return a new array without modifying items
}`,
    requirements: [
      'Never mutate the incoming `items` array.',
      'For arrays of length `< 2`, return a fresh copy `[...items]`.',
    ],
    examples: [
      { input: 'swapFirstAndLast([1, 2, 3, 4])', output: '[4, 2, 3, 1]' },
      { input: 'swapFirstAndLast([9])', output: '[9]' },
    ],
    hints: ['Clone via `const copy = [...items];` before swapping `copy[0]` and `copy[copy.length - 1]`.'],
    testCases: [
      {
        id: 'tc-arr-base-swap',
        description: 'Swaps ends cleanly without mutating original array',
        assertionCode: `
const orig = [1, 2, 3, 4];
const out = swapFirstAndLast(orig);
if (JSON.stringify(out) !== "[4,2,3,1]") throw new Error("Expected [4,2,3,1], got " + JSON.stringify(out));
if (orig[0] !== 1 || orig[3] !== 4) throw new Error("Must not mutate orig");
if (JSON.stringify(swapFirstAndLast([9])) !== "[9]") throw new Error("Single element array failed");`,
      },
    ],
    referenceSolution: `function swapFirstAndLast(items) {
  if (items.length < 2) {
    return [...items];
  }
  const copy = [...items];
  const first = copy[0];
  copy[0] = copy.at(-1);
  copy[copy.length - 1] = first;
  return copy;
}`,
    solutionWalkthrough: [
      'Guard `< 2` items by returning `[...items]` so no duplicate first/last overwrite happens.',
      'Clone with `[...items]` before reading `copy[0]` and `copy.at(-1)` and swapping ends.',
    ],
    explanation:
      'Cloning via `[...items]` before positional mutation keeps callers’ arrays predictable while swapping efficiently.',
    lessonSectionHint: 'Immutable Updates vs In-Place Mutation',
  },

  // =========================================================================
  // 2. js-arrays/destructuring-spread-like (5 questions)
  // =========================================================================
  {
    id: 'arr-spread-q1',
    topicId: 'js-arrays/destructuring-spread-like',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'sparse-array-map-trap',
    learningObjective: 'Distinguish `Array.of(3)` from `new Array(3)` sparse holes during `.map()`.',
    prompt: 'What does `Array.of(3)` create vs `new Array(3)` when mapped with `.map(() => "x")`?',
    codeSnippet: `const a = Array.of(3).map(() => "x");
const b = new Array(3).map(() => "x");
console.log(a.length, a[0], b.length, b[0]);`,
    options: [
      '1 x 3 undefined',
      '3 x 3 x',
      '1 x 3 x',
      '1 undefined 3 undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Array.of(3)` makes `[3]` -> maps to `["x"]` (`length 1`). `new Array(3)` creates 3 empty sparse holes that `.map()` completely skips (`b[0]` stays `undefined`)!',
      'Sparse holes created by `new Array(3)` have no keys, so `.map()` never invokes its callback.',
      'B leaves holes unmapped; `b[0]` is `undefined`.',
      '`Array.of(3)` creates element `3` at index `0`, so `.map()` visits index `0`.',
    ],
    executionSequence: [
      '`Array.of(3)` creates dense 1-element `[3]` -> mapped cleanly to `["x"]`.',
      '`new Array(3)` allocates 3 empty slots (`length: 3`) with NO keys -> `.map()` skips all 3 -> `b[0]` stays `undefined`.',
    ],
    explanation:
      'Never use `new Array(n).map(...)` to pre-populate values — sparse slots are skipped! Use `Array.from({ length: n }, (_, i) => ...)` instead.',
    hints: ['Does `.map()` invoke callbacks on empty sparse holes inside `new Array(3)`?'],
    lessonSectionHint: 'Sparse Arrays & Array.from',
  },
  {
    id: 'arr-spread-q2',
    topicId: 'js-arrays/destructuring-spread-like',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'array-isArray-guard',
    learningObjective: 'Distinguish arrays cleanly from plain objects with `Array.isArray`.',
    prompt:
      'Why does `typeof [1, 2, 3]` NOT distinguish an array from `{ a: 1 }`, and what is the reliable check?',
    options: [
      '`typeof []` returns `"object"`; use `Array.isArray(value)` instead',
      '`typeof []` returns `"array"`; no helper is needed',
      '`typeof []` returns `"list"`; use `value.length >= 0`',
      '`typeof []` throws a TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Both `{}` and `[]` produce `typeof === "object"`, so `Array.isArray(val)` is the standard check (and works across iframes unlike `instanceof Array`).',
      '`typeof` only has `"object"` for all non-function object subtypes.',
      'Checking `.length >= 0` wrongly matches strings (`"abc".length`) and `{ length: 2 }`.',
      '`typeof` never throws on values.',
    ],
    explanation:
      'Always use `Array.isArray(val)` to check array type reliably—even across execution realms/iframes.',
    hints: ['`typeof []` returns `"object"` just like `{}` and `null`!'],
    lessonSectionHint: 'Array.isArray Type Guard',
  },
  {
    id: 'arr-spread-q3',
    topicId: 'js-arrays/destructuring-spread-like',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'array-destructuring-skip-rest',
    learningObjective: 'Trace positional array destructuring with skipped holes and `...rest`.',
    prompt: 'What do `first`, `third`, and `others` hold after positional array destructuring?',
    codeSnippet: `const tags = ["react", "next", "node", "vite"];
const [first, , third, ...others] = tags;
console.log(first, third, others.length);`,
    options: ['react node 1', 'react next 2', 'react undefined 1', 'SyntaxError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Index `0` -> `"react"`, index `1` skipped by `, ,`, index `2` -> `"node"`, remaining `["vite"]` -> `others.length === 1`.',
      'Extra comma `, ,` skips index `1` (`"next"`).',
      'Index `2` holds `"node"`, which exists.',
      'Skipping items with empty slots in array destructuring is valid ES2015 syntax.',
    ],
    executionSequence: [
      'Slot 0 binds `first = "react"`.',
      'Slot 1 skipped by `, ,`.',
      'Slot 2 binds `third = "node"`.',
      'Remaining slice binds `others = ["vite"]` (`length: 1`).',
    ],
    explanation:
      'Array destructuring matches by position: commas skip slots and final `...rest` gathers trailing elements into a fresh array.',
    hints: ['Count positions `0, 1 (skipped!), 2, 3+` across `[first, , third, ...others]`.'],
    lessonSectionHint: 'Positional Destructuring & Rest',
  },
  {
    id: 'arr-spread-q4',
    topicId: 'js-arrays/destructuring-spread-like',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'array-from-sequence',
    learningObjective: 'Generate dense computed arrays cleanly via `Array.from`.',
    prompt:
      'Write `buildRange(start, count)` using `Array.from({ length: count }, ...)` to produce consecutive integers starting at `start`. Return `[]` if `count <= 0`.',
    starterCode: `function buildRange(start, count) {
  // Generate count consecutive integers starting at start
}`,
    requirements: [
      'Return `[]` when `count <= 0`.',
      'Use `Array.from` (do not create sparse `new Array(count)` holes).',
    ],
    examples: [
      { input: 'buildRange(5, 4)', output: '[5, 6, 7, 8]' },
      { input: 'buildRange(10, 0)', output: '[]' },
    ],
    hints: ['Guard `count <= 0` then return `Array.from({ length: count }, (_, i) => start + i)`.'],
    testCases: [
      {
        id: 'tc-arr-from-range',
        description: 'Produces dense numeric ranges cleanly',
        assertionCode: `
if (JSON.stringify(buildRange(5, 4)) !== "[5,6,7,8]") throw new Error("Expected [5,6,7,8]");
if (JSON.stringify(buildRange(10, 0)) !== "[]") throw new Error("Expected [] for count 0");`,
      },
    ],
    referenceSolution: `function buildRange(start, count) {
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, index) => start + index);
}`,
    solutionWalkthrough: [
      'Guard non-positive counts cleanly with `if (count <= 0) return [];`.',
      'Use `Array.from({ length: count }, (_, i) => start + i)` so every index computes eagerly in one step.',
    ],
    explanation:
      '`Array.from({ length }, mapFn)` is the cleanest idiomatic way in JS to build dense generated sequences.',
    lessonSectionHint: 'Sparse Arrays & Array.from',
  },
  {
    id: 'arr-spread-q5',
    topicId: 'js-arrays/destructuring-spread-like',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'shallow-array-spread-limit',
    learningObjective: 'Identify shallow copying behavior when spreading arrays of objects.',
    prompt:
      'What limitation does `[...items]` share when `items` is an array of objects `[{ score: 1 }, { score: 2 }]`?',
    options: [
      'Spread creates a new outer array, but each inner `{ score }` element still references the same object in memory',
      'Spread deeply clones every object inside `items`',
      'Spread converts objects into plain strings',
      'Spread shares the exact same outer array identity as `items`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Array spread performs a SHALLOW copy (`copy !== items`, yet `copy[0] === items[0]`).',
      'Use `structuredClone(items)` (or explicit `.map(item => ({ ...item }))`) to clone nested objects.',
      'Elements remain references to the original objects.',
      'The outer array itself gets a new reference (`[...items] !== items`).',
    ],
    explanation:
      'Array spread `[...arr]` avoids outer array mutations (`push`/`pop`), NOT mutations inside shared object elements.',
    hints: ['Check whether `copy[0] === items[0]` is `true` after `[...items]`.'],
    lessonSectionHint: 'Shallow Spread Copy Limit',
  },

  // =========================================================================
  // 3. js-arrays/slice-splice-concat-flat (5 questions)
  // =========================================================================
  {
    id: 'arr-cut-q1',
    topicId: 'js-arrays/slice-splice-concat-flat',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'slice-immutable-exclusive-end',
    learningObjective: 'Trace end-exclusive `slice(start, end)` preserving original array.',
    prompt: 'What do `chunk` and `nums.length` become after calling `nums.slice(1, 3)`?',
    codeSnippet: `const nums = [10, 20, 30, 40];
const chunk = nums.slice(1, 3);
console.log(chunk.join(","), nums.length);`,
    options: ['20,30 4', '20,30,40 4', '20,30 2', '10,20,30 4'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`slice(1, 3)` returns index `1` up to (EXCLUDING) index `3`: `[20, 30]`, without modifying `nums` (`length` remains `4`).',
      'End index `3` is exclusive (`1, 2` only).',
      '`splice` mutates `nums.length`; `slice` never mutates!',
      'Starts at index `1` (`20`), not index `0`.',
    ],
    executionSequence: [
      '`nums.slice(1, 3)` copies indices `1` (`20`) and `2` (`30`), stopping before index `3`.',
      '`nums` stays completely unchanged (`length === 4`).',
    ],
    explanation:
      '`slice(start, end)` is immutable and end-exclusive (`end - start` elements). Compare with `splice(start, count)` which mutates in place.',
    hints: ['Does `slice` include index `3` or stop right before index `3`?'],
    lessonSectionHint: 'slice vs splice',
  },
  {
    id: 'arr-cut-q2',
    topicId: 'js-arrays/slice-splice-concat-flat',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'fill-shared-reference-bug',
    learningObjective: 'Avoid shared reference aliasing when pre-filling arrays with objects.',
    prompt:
      'Why does `new Array(3).fill({ checked: false })` cause subtle bugs when toggling row `0`?',
    options: [
      '`fill(obj)` copies the exact same `{ checked: false }` reference into all 3 slots, so updating `rows[0].checked` mutates rows `1` and `2` too',
      '`fill` throws a TypeError when passed an object',
      '`fill` freezes the object automatically',
      '`fill` ignores index 0 unless `start` is passed',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`fill` passes ONE argument expression evaluated once — all slots point to one shared `{ checked: false }` instance!',
      '`fill` accepts any value, including objects.',
      'Objects passed to `fill` remain mutable.',
      '`fill(value)` fills the entire array from `0` by default.',
    ],
    explanation:
      'Only pass primitives (like `0` or `false`) to `.fill()`. To build independent objects per row, use `Array.from({ length: 3 }, () => ({ checked: false }))`.',
    hints: ['How many times is `{ checked: false }` evaluated before `.fill()` receives it?'],
    lessonSectionHint: 'fill Shared Reference Pitfall',
  },
  {
    id: 'arr-cut-q3',
    topicId: 'js-arrays/slice-splice-concat-flat',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'flatMap-one-level-flatten',
    learningObjective: 'Trace how `flatMap` pairs `.map()` with `.flat(1)`.',
    prompt: 'What does `flatMap` output when mapping sentences into individual words?',
    codeSnippet: `const lines = ["hi js", "clean code"];
const words = lines.flatMap((line) => line.split(" "));
console.log(words.length, words[2]);`,
    options: ['4 clean', '2 undefined', '4 code', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`flatMap` maps each line to an array (`["hi", "js"]`, `["clean", "code"]`) and flattens 1 level -> `["hi", "js", "clean", "code"]` (`length 4`, index 2 `"clean"`).',
      'Index 2 is `"clean"` because `flatMap` flattened both sub-arrays.',
      'Index 3 is `"code"`, index 2 is `"clean"`.',
      '`flatMap` is standard ES2019.',
    ],
    executionSequence: [
      '`line.split(" ")` produces `["hi", "js"]` and `["clean", "code"]`.',
      '`flatMap` flattens 1 level -> `["hi", "js", "clean", "code"]`.',
      '`words.length === 4`, `words[2] === "clean"`.',
    ],
    explanation:
      '`arr.flatMap(fn)` runs `.map(fn)` followed by `.flat(1)` in one pass — ideal when each item produces 0, 1, or multiple output items.',
    hints: ['Flatten `[["hi", "js"], ["clean", "code"]]` by one depth level and check index 2.'],
    lessonSectionHint: 'flat and flatMap',
  },
  {
    id: 'arr-cut-q4',
    topicId: 'js-arrays/slice-splice-concat-flat',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'splice-return-value',
    learningObjective: 'Distinguish what `splice` mutates vs returns.',
    prompt:
      'What does `const removed = arr.splice(1, 2, "X")` return?',
    options: [
      'An array of the 2 removed elements, while mutating `arr` to replace them with `"X"`',
      'The newly modified `arr` itself',
      'Only the first removed item string',
      '`undefined`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`splice` mutates `arr` in place and returns an array containing the deleted items (`[item1, item2]`).',
      'Never run `const next = arr.splice(...)` expecting `next` to hold the full array!',
      '`splice` always returns an Array (empty `[]` if `deleteCount === 0`).',
      'It returns the removed slice, not `undefined`.',
    ],
    explanation:
      '`splice` returns removed items and mutates the receiver array. For pure immutable splicing, use ES2023 `arr.toSpliced(1, 2, "X")`.',
    hints: ['Remember `splice` returns what was CUT OUT, while mutating the original array.'],
    lessonSectionHint: 'splice Mutating Return Value',
  },
  {
    id: 'arr-cut-q5',
    topicId: 'js-arrays/slice-splice-concat-flat',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'immutable-slice-insertion',
    learningObjective: 'Build immutable positional insertions with `slice` + spread.',
    prompt:
      'Write `insertAtImmutable(arr, index, value)` returning a new array with `value` inserted at `index` (clamped between `0` and `arr.length`) WITHOUT calling mutating `splice` on `arr`.',
    starterCode: `function insertAtImmutable(arr, index, value) {
  // Insert value cleanly without mutating arr
}`,
    requirements: [
      'Preserve `arr` completely untouched.',
      'Clamp `index < 0` to `0` and `index > arr.length` to `arr.length`.',
    ],
    examples: [
      { input: 'insertAtImmutable(["a", "c"], 1, "b")', output: '["a", "b", "c"]' },
    ],
    hints: ['Compute `safeIndex = Math.max(0, Math.min(index, arr.length))` then spread `[...arr.slice(0, safeIndex), value, ...arr.slice(safeIndex)]`.'],
    testCases: [
      {
        id: 'tc-arr-slice-insert',
        description: 'Inserts at start, middle, and clamped bounds without mutating',
        assertionCode: `
const base = ["a", "c"];
const mid = insertAtImmutable(base, 1, "b");
if (JSON.stringify(mid) !== '["a","b","c"]') throw new Error("Middle insert failed: " + JSON.stringify(mid));
if (JSON.stringify(insertAtImmutable(base, 99, "z")) !== '["a","c","z"]') throw new Error("Clamp end failed");
if (base.length !== 2) throw new Error("Mutated original array!");`,
      },
    ],
    referenceSolution: `function insertAtImmutable(arr, index, value) {
  const safeIndex = Math.max(0, Math.min(index, arr.length));
  return [...arr.slice(0, safeIndex), value, ...arr.slice(safeIndex)];
}`,
    solutionWalkthrough: [
      'Clamp `safeIndex` to `[0, arr.length]` with `Math.max`/`Math.min`.',
      'Spread `arr.slice(0, safeIndex)`, `value`, and `arr.slice(safeIndex)` into a fresh array.',
    ],
    explanation:
      'Pairing `slice(0, idx)` and `slice(idx)` builds clean immutable insertions compatible with older and modern JS runtimes alike.',
    lessonSectionHint: 'Non-Mutating Slicing & Spread',
  },

  // =========================================================================
  // 4. js-arrays/searching-and-testing (5 questions)
  // =========================================================================
  {
    id: 'arr-find-q1',
    topicId: 'js-arrays/searching-and-testing',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'includes-sameValueZero-nan',
    learningObjective: 'Contrast `SameValueZero` in `.includes()` against strict `===` in `.indexOf()`.',
    prompt: 'What do `.includes(NaN)` vs `.indexOf(NaN)` return on `[1, NaN, 3]`?',
    codeSnippet: `const values = [1, NaN, 3];
console.log(values.includes(NaN), values.indexOf(NaN));`,
    options: ['true -1', 'false -1', 'true 1', 'false 1'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`.includes()` uses `SameValueZero` (matching `NaN` -> `true`), whereas older `.indexOf()` uses strict `===` (`NaN === NaN` is `false` -> `-1`).',
      '`.includes()` specifically fixes `NaN` detection compared to `===`.',
      '`.indexOf(NaN)` returns `-1` because `NaN !== NaN`.',
      'Only `.includes()` matches `NaN`.',
    ],
    executionSequence: [
      '`values.includes(NaN)` finds index 1 using `SameValueZero` -> `true`.',
      '`values.indexOf(NaN)` compares each item with `===` -> never matches `NaN` -> `-1`.',
    ],
    explanation:
      'Prefer `.includes(val)` for primitive presence checks — it reads cleaner than `!== -1` AND handles `NaN` accurately.',
    hints: ['Remember `NaN === NaN` is `false`, so what does `.indexOf(NaN)` return?'],
    lessonSectionHint: 'includes vs indexOf',
  },
  {
    id: 'arr-find-q2',
    topicId: 'js-arrays/searching-and-testing',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'every-empty-array-vacuous',
    learningObjective: 'Identify vacuous truth when calling `.every()` on an empty array.',
    prompt: 'What do `[].every(n => n > 10)` and `[].some(n => n > 10)` print?',
    codeSnippet: `const empty = [];
console.log(empty.every((n) => n > 10), empty.some((n) => n > 10));`,
    options: ['true false', 'false false', 'true true', 'false true'],
    correctOptionIndex: 0,
    optionExplanations: [
      'In mathematical logic (vacuous truth), ZERO elements violate `n > 10`, so `.every()` returns `true` on `[]`, whereas `.some()` finds no matching element (`false`).',
      '`.every()` on empty `[]` does NOT run the callback and defaults to `true`.',
      '`.some()` requires at least one matching element, so `[]` returns `false`.',
      'Reversed: `.every()` is `true`, `.some()` is `false`.',
    ],
    executionSequence: [
      '`[].every(...)` checks if any element fails predicate -> zero elements fail -> returns `true`!',
      '`[].some(...)` checks if any element passes -> none exist -> returns `false`.',
    ],
    explanation:
      'Whenever checking `arr.every(fn)` against user inputs where an empty list shouldn’t pass (like "every required file uploaded"), explicitly check `arr.length > 0 && arr.every(...)`!',
    hints: ['Zero items violated `every`, zero items matched `some`.'],
    lessonSectionHint: 'some, every & Vacuous Truth on []',
  },
  {
    id: 'arr-find-q3',
    topicId: 'js-arrays/searching-and-testing',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'find-short-circuit',
    learningObjective: 'Pick `.find()` over `.filter()[0]` when retrieving one matching record.',
    prompt:
      'Which method returns the FIRST matching OBJECT inside an array (or `undefined` if none match) and stops scanning immediately upon finding it?',
    options: [
      'arr.find(item => ...)',
      'arr.filter(item => ...)',
      'arr.includes(targetObj)',
      'arr.findIndex(item => ...)',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`find` short-circuits on the first truthy predicate and returns the element itself (or `undefined`).',
      '`filter` scans EVERY item and always returns an Array.',
      '`includes` tests object reference identity (`===`), not a property predicate.',
      '`findIndex` returns the numeric index (`-1` if absent), not the item.',
    ],
    explanation:
      'Use `find` (or `findLast` for searching from the end) when you need one matching record, and `some` when you only need a true/false check.',
    hints: ['Compare returning the single matching item vs returning an array vs returning an index.'],
    lessonSectionHint: 'find vs filter vs some',
  },
  {
    id: 'arr-find-q4',
    topicId: 'js-arrays/searching-and-testing',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'guard-empty-every-bug',
    learningObjective: 'Guard `.every()` against empty arrays failing silently.',
    prompt:
      'Fix `allItemsValid(prices)`: currently empty carts `[]` return `true` because `.every()` is vacuously true! Empty carts must return `false`, and every element must be finite and `> 0`.',
    codeSnippet: `function allItemsValid(prices) {
  return prices.every((p) => typeof p === "number" && Number.isFinite(p) && p > 0);
}`,
    starterCode: `function allItemsValid(prices) {
  return prices.every((p) => typeof p === "number" && Number.isFinite(p) && p > 0);
}`,
    requirements: [
      'Return `false` for empty `[]` arrays.',
      'Return `true` only when every item is a positive finite number.',
    ],
    examples: [
      { input: 'allItemsValid([])', output: 'false' },
      { input: 'allItemsValid([10, 25])', output: 'true' },
    ],
    hints: ['Check `if (prices.length === 0) return false;` right before `.every()`.'],
    testCases: [
      {
        id: 'tc-arr-every-nonempty',
        description: 'Rejects empty arrays and invalid numbers',
        assertionCode: `
if (allItemsValid([]) !== false) throw new Error("Empty array should be false");
if (allItemsValid([10, 25]) !== true) throw new Error("Expected true for valid prices");
if (allItemsValid([10, 0]) !== false) throw new Error("Expected false when 0 present");`,
      },
    ],
    referenceSolution: `function allItemsValid(prices) {
  if (prices.length === 0) return false;
  return prices.every((p) => typeof p === "number" && Number.isFinite(p) && p > 0);
}`,
    solutionWalkthrough: [
      'Guard `prices.length === 0` upfront so empty carts fail validation cleanly.',
      'Keep `.every()` for strict positive finite checks across elements.',
    ],
    explanation:
      'Always combine `.every()` with `.length > 0` when an empty list should count as failing validation.',
    lessonSectionHint: 'some, every & Vacuous Truth on []',
  },
  {
    id: 'arr-find-q5',
    topicId: 'js-arrays/searching-and-testing',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'object-array-reference-equality',
    learningObjective: 'Explain why `.includes({ id: 1 })` returns `false` on fresh object literals.',
    prompt:
      'Why does `[{ id: 1 }].includes({ id: 1 })` return `false`?',
    options: [
      'Each `{ id: 1 }` literal allocates a distinct object reference in memory, and `.includes()` compares objects by reference identity rather than deep content',
      '`.includes()` only searches primitive numbers and ignores objects',
      'Objects inside arrays cannot be read inside expressions',
      '`{ id: 1 }` is frozen internally',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Object comparison (`SameValueZero` / `===`) tests memory reference identity, so use `.some(item => item.id === 1)` to match by property.',
      '`.includes(ref)` WILL return `true` if passed the exact same reference `ref` stored inside the array.',
      'Objects are standard elements inside arrays.',
      'Freezing does not alter object equality semantics.',
    ],
    explanation:
      'When searching arrays of objects by a property like `id`, use `.some(u => u.id === targetId)` or `.find(u => u.id === targetId)`.',
    hints: ['Two distinct `{ id: 1 }` object literals occupy two separate locations in memory.'],
    lessonSectionHint: 'Searching Arrays of Objects',
  },

  // =========================================================================
  // 5. js-arrays/foreach-vs-map (5 questions)
  // =========================================================================
  {
    id: 'arr-map-q1',
    topicId: 'js-arrays/foreach-vs-map',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'forEach-returns-undefined',
    learningObjective: 'Verify that `.forEach()` discards callback values and always returns `undefined`.',
    prompt: 'What gets logged when storing the return value of `.forEach()`?',
    codeSnippet: `const res = [1, 2, 3].forEach((n) => n * 2);
console.log(res);`,
    options: ['undefined', '[2, 4, 6]', '6', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`forEach` ALWAYS returns `undefined` regardless of what its callback returns — use `.map()` when building a transformed array.',
      '`[2, 4, 6]` is produced by `.map((n) => n * 2)`, not `.forEach()`.',
      '`forEach` does not accumulate sums.',
      'Calling `.forEach()` without saving anything throws no errors.',
    ],
    executionSequence: [
      '`.forEach` invokes `(n) => n * 2` on `1, 2, 3` and discards each return value.',
      'Returns `undefined` -> stored into `res`.',
    ],
    explanation:
      '`forEach` executes side effects and discards return values (`undefined`). Whenever transforming each item 1-to-1 into a new array, reach for `.map()`.',
    hints: ['Only `.map()` collects callback return values into a new Array.'],
    lessonSectionHint: 'forEach Returns undefined',
  },
  {
    id: 'arr-map-q2',
    topicId: 'js-arrays/foreach-vs-map',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'forEach-cannot-break',
    learningObjective: 'Understand why `return` inside `.forEach()` behaves like `continue`.',
    prompt:
      'What happens when you write `return;` inside an `arr.forEach(item => { ... })` callback?',
    options: [
      'It only exits the callback for THAT single element (acting like `continue`) and moves on to the remaining items',
      'It stops the entire `forEach` loop immediately like `break`',
      'It returns out of the outer parent function containing `.forEach()`',
      'It throws a `SyntaxError`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`return` returns from the callback invocation for one element — `forEach` cannot be early-broken! Use `for...of` or `.find`/`.some` when early exit is needed.',
      '`forEach` ignores return values and loops over every remaining index.',
      'Arrow/function callbacks create their own return target; they cannot return from an enclosing outer function.',
      '`return;` inside a function callback is valid syntax.',
    ],
    explanation:
      'Need `break` or early `return` out of the outer function? Use `for (const x of arr)` instead of `.forEach()`.',
    hints: ['Each element invokes a separate call to the callback function.'],
    lessonSectionHint: 'Early Exit: for...of Beats forEach',
  },
  {
    id: 'arr-map-q3',
    topicId: 'js-arrays/foreach-vs-map',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'map-explicit-return-object',
    learningObjective: 'Verify explicit `return { ... }` syntax inside block arrow bodies during `.map()`.',
    prompt: 'What does `.map` output when using `{ return { id: n, ok: true }; }` explicitly?',
    codeSnippet: `const labels = [1, 2].map((n) => {
  return { id: n, ok: true };
});
console.log(labels.length, labels[1].id);`,
    options: ['2 2', '2 undefined', '1 2', 'SyntaxError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Explicit `{ return { id: n, ok: true }; }` unambiguously returns an object for both elements (`length 2`, `labels[1].id === 2`).',
      'Writing `n => { id: n }` without `return` returns `undefined`, whereas explicit `return { ... }` works!',
      '`map` always produces the same length (`2`) as the input array.',
      'Wrapping inside `{ return { ... }; }` parses validly.',
    ],
    executionSequence: [
      '`n = 1` returns `{ id: 1, ok: true }`.',
      '`n = 2` returns `{ id: 2, ok: true }`.',
      '`labels.length === 2` and `labels[1].id === 2`.',
    ],
    explanation:
      'When returning object literals from `.map()`, either parenthesize `n => ({ id: n })` or write an explicit `return { id: n };` block.',
    hints: ['Check whether the block body contains an explicit `return` keyword.'],
    lessonSectionHint: 'Returning Objects Cleanly From map',
  },
  {
    id: 'arr-map-q4',
    topicId: 'js-arrays/foreach-vs-map',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'map-projection-immtable',
    learningObjective: 'Use `.map()` for clean 1-to-1 array transformations without mutating objects.',
    prompt:
      'Implement `formatUserBadges(users)` using `.map()` to turn each `{ name, verified }` into `"<name> (Verified)"` if `verified` is `true`, otherwise `"<name> (Pending)"`, without mutating `users`.',
    starterCode: `function formatUserBadges(users) {
  // Use .map() cleanly
}`,
    requirements: [
      'Return a new array of strings matching `users.length`.',
      'Do NOT mutate any object inside `users`.',
    ],
    examples: [
      { input: 'formatUserBadges([{ name: "Asha", verified: true }])', output: '["Asha (Verified)"]' },
    ],
    hints: ['Return `users.map((u) => u.name + (u.verified ? " (Verified)" : " (Pending)"))`.'],
    testCases: [
      {
        id: 'tc-arr-map-badges',
        description: 'Maps verified and unverified objects cleanly to display strings',
        assertionCode: `
const input = [{ name: "Asha", verified: true }, { name: "Kavi", verified: false }];
const out = formatUserBadges(input);
if (JSON.stringify(out) !== '["Asha (Verified)","Kavi (Pending)"]') {
  throw new Error("Unexpected map result: " + JSON.stringify(out));
}`,
      },
    ],
    referenceSolution: `function formatUserBadges(users) {
  return users.map((u) => u.name + (u.verified ? " (Verified)" : " (Pending)"));
}`,
    solutionWalkthrough: [
      'Transform each user object cleanly 1-to-1 with `.map()` into its status string.',
    ],
    explanation:
      '1-to-1 immutable projections from data records to display strings or summary objects are the ideal home for `Array.prototype.map`.',
    lessonSectionHint: 'Declarative Transformation With map',
  },
  {
    id: 'arr-map-q5',
    topicId: 'js-arrays/foreach-vs-map',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'choosing-map-vs-filter-vs-forof',
    learningObjective: 'Pick the right iteration tool based on whether length changes or return array is used.',
    prompt:
      'When is `.map()` the WRONG choice compared to `.filter()` or `for...of`?',
    options: [
      'When you want fewer elements than the original array, or you don’t use the newly created array',
      'When transforming every element into a formatted object of equal array length',
      'When extracting a single field (`users.map(u => u.email)`) without changing length',
      'When keeping the original array immutable',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`.map()` ALWAYS preserves array length (filling skipped items with `undefined`); use `.filter()` or `.flatMap()` to drop items, and `for...of` for pure side effects.',
      '1-to-1 formatting is `.map()`’s exact purpose.',
      'Projecting one property across every item is `.map()`’s exact purpose.',
      'Creating a new transformed array cleanly fits `.map()`.',
    ],
    explanation:
      'Rule of thumb: transform N -> N items (`map`), select subset <= N (`filter`), expand/skip dynamically (`flatMap`), side-effect / early exit (`for...of`).',
    hints: ['Does `.map()` ever change the length of the output array compared to input?'],
    lessonSectionHint: 'Choosing forEach vs map vs filter',
  },

  // =========================================================================
  // 6. js-arrays/filter-and-reduce (5 questions)
  // =========================================================================
  {
    id: 'arr-red-q1',
    topicId: 'js-arrays/filter-and-reduce',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'filter-boolean-zero-trap',
    learningObjective: 'Recognize when `.filter(Boolean)` unintentionally strips numeric `0`.',
    prompt: 'What does `scores.filter(Boolean)` produce when valid `0` exists in `scores`?',
    codeSnippet: `const scores = [0, 75, null, 92, undefined];
const filtered = scores.filter(Boolean);
console.log(filtered.join(","));`,
    options: ['75,92', '0,75,92', '0,75,null,92', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Boolean(0)` is `false`! So `.filter(Boolean)` strips valid zero scores right alongside `null` and `undefined`.',
      'Falsy coercion removes `0`, `""`, and `false`.',
      '`null` and `undefined` are falsy so they are removed.',
      '`Boolean` is a standard function usable directly as a predicate.',
    ],
    executionSequence: [
      '`Boolean(0)` -> `false` (dropped!).',
      '`Boolean(75)` -> `true`, `Boolean(null)` -> `false`, `Boolean(92)` -> `true`, `Boolean(undefined)` -> `false`.',
      'Joins `75,92`.',
    ],
    explanation:
      'Use `arr.filter((v) => v != null)` (or `typeof v === "number"`) when valid `0` or `""` values must remain!',
    hints: ['What does `Boolean(0)` return in JavaScript?'],
    lessonSectionHint: 'filter(Boolean) Dropping Valid Zeros',
  },
  {
    id: 'arr-red-q2',
    topicId: 'js-arrays/filter-and-reduce',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'reduce-missing-initialValue',
    learningObjective: 'Understand why `initialValue` prevents empty-array `TypeError` crashes.',
    prompt:
      'What happens when you call `[].reduce((sum, n) => sum + n)` WITHOUT passing a second `initialValue` argument?',
    options: [
      'Throws `TypeError: Reduce of empty array with no initial value`',
      'Returns `0` safely',
      'Returns `undefined` silently',
      'Returns `NaN`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Without an initial value, `reduce` uses element `0` as the starting accumulator — crashing with a `TypeError` whenever the array is empty (`[]`)!',
      'Only `reduce(..., 0)` returns `0` cleanly on an empty array.',
      'Spec requires throwing `TypeError` on empty reduce without seed.',
      'Throws immediately before arithmetic occurs.',
    ],
    explanation:
      'ALWAYS supply the explicit `initialValue` (like `0`, `{}`, `[]`) to `.reduce()` so empty arrays return deterministic defaults and never throw `TypeError`.',
    hints: ['Where would `sum` get its starting value on an empty array `[]`?'],
    lessonSectionHint: 'Always Provide Initial Accumulator to reduce',
  },
  {
    id: 'arr-red-q3',
    topicId: 'js-arrays/filter-and-reduce',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'reduce-explicit-return',
    learningObjective: 'Trace `reduce` accumulator updates step-by-step.',
    prompt: 'What does this properly returned `.reduce()` pipeline log?',
    codeSnippet: `const prices = [10, 20, 30];
const total = prices.reduce((acc, p) => {
  return acc + p;
}, 0);
console.log(total);`,
    options: ['60', '30', '0', 'undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Every step returns `acc + p` cleanly: `0 -> 10 -> 30 -> 60`. (Forgetting `return` inside `{ ... }` makes `acc` turn `undefined` -> `NaN` on the next pass!)',
      '`30` would only result if earlier items were ignored.',
      '`initialValue` `0` is updated cleanly at each step.',
      '`return acc + p` passes the updated accumulator to the next iteration.',
    ],
    executionSequence: [
      'Step 0: `acc = 0, p = 10` -> returns `10`.',
      'Step 1: `acc = 10, p = 20` -> returns `30`.',
      'Step 2: `acc = 30, p = 30` -> returns `60`.',
    ],
    explanation:
      'Every branch inside a `.reduce()` callback MUST return the next accumulator value — forgetting `return acc` turns the next iteration’s `acc` into `undefined`!',
    hints: ['Track `acc` from seed `0` across items `10`, `20`, `30`.'],
    lessonSectionHint: 'Returning the Accumulator Every Pass',
  },
  {
    id: 'arr-red-q4',
    topicId: 'js-arrays/filter-and-reduce',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'filter-then-reduce-orders',
    learningObjective: 'Compose `.filter()` and `.reduce(..., 0)` cleanly.',
    prompt:
      'Use `.filter()` and `.reduce()` cleanly to implement `sumCompletedOrderAmounts(orders)`: keep only orders with `status === "completed"` and return the numeric sum of their `.amount` fields (`0` if none match).',
    starterCode: `function sumCompletedOrderAmounts(orders) {
  // Filter completed orders and reduce their amounts starting at 0
}`,
    requirements: [
      'Return `0` when `orders` is empty or none match `"completed"`.',
      'Do not mutate `orders`.',
    ],
    examples: [
      { input: 'sumCompletedOrderAmounts([{ status: "completed", amount: 120 }, { status: "pending", amount: 50 }])', output: '120' },
    ],
    hints: ['Chain `.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.amount, 0)`.'],
    testCases: [
      {
        id: 'tc-arr-filter-reduce',
        description: 'Filters completed status and sums safely with initialValue 0',
        assertionCode: `
const orders = [
  { id: 1, status: "completed", amount: 120 },
  { id: 2, status: "pending", amount: 500 },
  { id: 3, status: "completed", amount: 80 },
];
if (sumCompletedOrderAmounts(orders) !== 200) throw new Error("Expected 200");
if (sumCompletedOrderAmounts([]) !== 0) throw new Error("Expected 0 on empty orders");`,
      },
    ],
    referenceSolution: `function sumCompletedOrderAmounts(orders) {
  return orders
    .filter((order) => order.status === "completed")
    .reduce((sum, order) => sum + order.amount, 0);
}`,
    solutionWalkthrough: [
      'Use `.filter(...)` to select completed orders declaratively.',
      'Chain `.reduce((sum, order) => sum + order.amount, 0)` with explicit `0` seed.',
    ],
    explanation:
      'Chaining `filter` + `reduce` expresses selection and aggregation clearly without deeply nested conditional accumulators.',
    lessonSectionHint: 'Composing filter and reduce',
  },
  {
    id: 'arr-red-q5',
    topicId: 'js-arrays/filter-and-reduce',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'reduce-spread-quadratic-trap',
    learningObjective: 'Avoid accidental $O(n^2)$ object spreading inside `.reduce()`.',
    prompt:
      'When building a large lookup object from 10,000 items inside `.reduce((acc, item) => ..., {})`, why is mutating `acc[key] = ...; return acc;` dramatically faster than `{ ...acc, [key]: ... }` on every element?',
    options: [
      '`{ ...acc }` copies every existing key repeatedly on each iteration ($O(n^2)$ total copies), whereas mutating the fresh local `acc` stays $O(n)$ without touching callers’ inputs',
      '`{ ...acc }` triggers syntax errors past 1,000 keys',
      '`reduce` requires returning a frozen object',
      'Spreading converts keys into Symbols',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Spreading `{ ...acc }` 10,000 times inside `.reduce()` turns linear O(n) work into quadratic O(n²) work (`Object.groupBy` or mutating local `acc` stays O(n)!).',
      'Spreading works syntactically at any size, just slowly.',
      '`reduce` accepts any mutable or immutable accumulator.',
      'Keys remain strings/Symbols unchanged.',
    ],
    explanation:
      'Immutability means never mutating external inputs — creating ONE fresh `{}` seed inside `.reduce()` (or `for...of`) and populating it in place is both safe and O(n) fast.',
    hints: ['How many total keys get copied over 10,000 steps if step k clones k existing keys?'],
    lessonSectionHint: 'O(n^2) Spread Inside reduce Trap',
  },

  // =========================================================================
  // 7. js-arrays/sorting-and-es2023-immutable (5 questions)
  // =========================================================================
  {
    id: 'arr-sort-q1',
    topicId: 'js-arrays/sorting-and-es2023-immutable',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'sort-default-string-coercion',
    learningObjective: 'Understand why default `.sort()` orders numbers alphabetically as strings.',
    prompt: 'What does `[10, 2, 1].sort()` produce when called WITH NO comparator?',
    codeSnippet: `const scores = [10, 2, 1];
scores.sort();
console.log(scores.join(","));`,
    options: ['1,10,2', '1,2,10', '10,2,1', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'With no comparator, `.sort()` converts elements to STRINGS (`"10"`, `"2"`, `"1"`) and sorts by UTF-16 code order: `"1" < "10" < "2"`!',
      'Numeric sorting requires an explicit `(a, b) => a - b` comparator.',
      '`scores` was mutated in place alphabetically.',
      'Default `.sort()` converts numbers to strings silently.',
    ],
    executionSequence: [
      'No comparator passed -> `"10"`, `"2"`, `"1"` compared character-by-character.',
      '`"1" < "10" < "2"` -> mutates `scores` to `[1, 10, 2]`.',
    ],
    explanation:
      'NEVER call `.sort()` on numbers without `(a, b) => a - b` — the default comparator coerces numbers to strings and puts `"10"` before `"2"`.',
    hints: ['Think alphabetically: `"10"` starts with `"1"`, whereas `"2"` starts with `"2"`.'],
    lessonSectionHint: 'Default Lexicographic Sort Trap',
  },
  {
    id: 'arr-sort-q2',
    topicId: 'js-arrays/sorting-and-es2023-immutable',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'es2023-toSorted',
    learningObjective: 'Adopt ES2023 non-mutating `.toSorted()` instead of mutating `.sort()`.',
    prompt:
      'Which ES2023 non-mutating array method replaces `const next = [...items].sort((a, b) => a - b)` cleanly in one step without altering `items`?',
    options: [
      'items.toSorted((a, b) => a - b)',
      'items.sort((a, b) => a - b)',
      'items.sorted((a, b) => a - b)',
      'items.sortCopy((a, b) => a - b)',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'ES2023 introduced `.toSorted()`, `.toReversed()`, `.toSpliced()`, and `.with(index, val)` to perform copy-on-write updates cleanly.',
      '`.sort()` mutates `items` in place.',
      'Method name is `toSorted`, not `sorted`.',
      '`sortCopy` does not exist on `Array.prototype`.',
    ],
    explanation:
      'ES2023 added four non-mutating counterparts: `toSorted`, `toReversed`, `toSpliced`, and `with` — ideal in immutable state updates.',
    hints: ['Think `to` + past participle (`toSorted`, `toReversed`).'],
    lessonSectionHint: 'ES2023 Non-Mutating Methods',
  },
  {
    id: 'arr-sort-q3',
    topicId: 'js-arrays/sorting-and-es2023-immutable',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'comparator-number-contract',
    learningObjective: 'Use subtraction / `localeCompare` instead of boolean returns in `.sort()`.',
    prompt:
      'Why is writing `.sort((a, b) => a < b)` (returning a boolean) broken compared to `(a, b) => a - b` (returning a negative/zero/positive number)?',
    options: [
      'Because `.sort()` expects negative (`< 0`), `0`, or positive (`> 0`), so returning `false` (`0`) treats both `a === b` and `a > b` identically as ties',
      'Booleans throw a `TypeError` inside `.sort()`',
      '`.sort((a, b) => a < b)` reverses the array unconditionally',
      '`<` converts numbers into Booleans before sorting',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Number(false)` is `0` (equal) instead of `-1`, violating comparator transitivity and scrambling element order across engines!',
      'JS coerces boolean comparator returns via `ToNumber`, producing `0` and `1` (missing negative `-1`).',
      'Without negative return values, ordering contracts break.',
      'Only the return value needs to be `< 0`, `0`, or `> 0`.',
    ],
    explanation:
      'A sort comparator MUST return `< 0` (`a` first), `0` (keep relative order), or `> 0` (`b` first): use `(a, b) => a - b` for numbers and `a.localeCompare(b)` for localized strings.',
    hints: ['What numeric value does `Number(false)` give `sort()` when `a > b`?'],
    lessonSectionHint: 'Comparator Contract (< 0, 0, > 0)',
  },
  {
    id: 'arr-sort-q4',
    topicId: 'js-arrays/sorting-and-es2023-immutable',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'immutable-numeric-descending-sort',
    learningObjective: 'Replace mutating broken `.sort()` with `.toSorted((a, b) => b - a)`.',
    prompt:
      'Fix `getTopScores(scores, limit)`: currently it sorts with a broken comparator AND mutates the caller’s `scores` array!',
    codeSnippet: `function getTopScores(scores, limit) {
  return scores.sort((a, b) => b < a ? 1 : -1).slice(0, limit);
}`,
    starterCode: `function getTopScores(scores, limit) {
  return scores.sort((a, b) => b < a ? 1 : -1).slice(0, limit);
}`,
    requirements: [
      'Return top `limit` highest numbers in descending numeric order (`b - a`).',
      'Do NOT mutate the original `scores` array (use `toSorted` or `[...scores].sort`).',
    ],
    examples: [
      { input: 'getTopScores([12, 100, 4, 85], 2)', output: '[100, 85]' },
    ],
    hints: ['Use `scores.toSorted((a, b) => b - a).slice(0, limit)` cleanly!'],
    testCases: [
      {
        id: 'tc-arr-sort-top',
        description: 'Sorts numerically descending without mutating caller input',
        assertionCode: `
const raw = [12, 100, 4, 85, 85];
const top = getTopScores(raw, 3);
if (JSON.stringify(top) !== "[100,85,85]") throw new Error("Expected [100,85,85], got " + JSON.stringify(top));
if (JSON.stringify(raw) !== "[12,100,4,85,85]") throw new Error("Must not mutate raw scores!");`,
      },
    ],
    referenceSolution: `function getTopScores(scores, limit) {
  return scores.toSorted((a, b) => b - a).slice(0, limit);
}`,
    solutionWalkthrough: [
      'Switch `.sort` to non-mutating ES2023 `.toSorted` so `scores` remains untouched.',
      'Return exact `(a, b) => b - a` so equal scores yield `0` cleanly.',
    ],
    explanation:
      '`toSorted((a, b) => b - a)` solves both bugs at once: safe numeric descending comparison and zero input mutation.',
    lessonSectionHint: 'Numeric Sort & ES2023 toSorted',
  },
  {
    id: 'arr-sort-q5',
    topicId: 'js-arrays/sorting-and-es2023-immutable',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'es2023-array-with',
    learningObjective: 'Trace ES2023 `.with(-1, val)` immutable element replacement.',
    prompt: 'What does ES2023 `arr.with(-1, "done")` do without mutating `steps`?',
    codeSnippet: `const steps = ["init", "build", "pending"];
const next = steps.with(-1, "done");
console.log(next.join("/"), "|", steps[2]);`,
    options: [
      'init/build/done | pending',
      'init/build/pending | done',
      'init/build/done | done',
      'RangeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`.with(-1, "done")` returns a brand-new copy replacing the last item (`"done"`), leaving `steps[2]` untouched (`"pending"`).',
      'Opposite: `next` has `"done"` while original `steps` stays `"pending"`.',
      '`.with()` never mutates the original array.',
      'Negative valid indices (`-1` for last item) are directly supported by `.with()`!',
    ],
    executionSequence: [
      '`steps.with(-1, "done")` copies `steps` replacing index `2` with `"done"`.',
      'Original `steps[2]` remains `"pending"`.',
    ],
    explanation:
      'Think of `arr.with(idx, value)` as the immutable twin of `arr[idx] = value`, complete with negative indexing support.',
    hints: ['Does `.with()` mutate `steps` or allocate a new copy?'],
    lessonSectionHint: 'ES2023 Non-Mutating Methods',
  },
];
