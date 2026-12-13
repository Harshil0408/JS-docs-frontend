import type { TopicContentBundle } from '@/content/types';
import { jsArraysQuestions } from '@/content/js-arrays/questions';

export const JS_ARRAYS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-arrays/basics-indexing-mutability',
    guide: {
      sectionHeadings: {
        intro: 'Ordered Lists in JavaScript: Indexes, `.length` & Safe Mutations',
        internals: 'Zero-Based Memory Layout, `push`/`pop` vs `shift`/`unshift` & `.at(-1)`',
      },
      officialDefinition: {
        definition:
          'An ECMAScript `Array` is an exotic ordered list object indexed by non-negative 32-bit integers (`0` through `length - 1`), maintaining a dynamic `.length` property and built-in list operations on `Array.prototype`.',
        simpleExplanation:
          'Whenever order matters—todo items, chat messages, search results, cart lines—arrays let you store items by position `0, 1, 2...` instead of inventing separate variables.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Zero-Based Indexing & `.at(index)`',
          explanation:
            'The first item always sits at index `0` and the last sits at `length - 1`. ES2022 `.at(-1)` reads cleanly from the tail (`arr.at(-1)` instead of `arr[arr.length - 1]`).',
        },
        {
          term: 'Writable `array.length`',
          explanation:
            'Unlike string `.length` (read-only), setting `arr.length = 2` actively truncates elements past index `1`!',
        },
      ],
      basicSyntax: {
        title: 'Indexing, Ends & Tail Updates (`push`, `pop`, `.at`)',
        code: `const queue = ["task-1", "task-2"];
const newLen = queue.push("task-3"); // mutates queue, returns 3!
console.log(queue[0], queue.at(-1), newLen);`,
        output: 'task-1 task-3 3',
        parts: [
          { token: 'queue[0]', meaning: 'Reads first slot cleanly (`"task-1"`).' },
          { token: 'queue.at(-1)', meaning: 'Reads last element cleanly without `queue[queue.length - 1]` boilerplate.' },
          { token: 'newLen = queue.push(...)', meaning: '`push()` returns the NEW numeric length (`3`), NOT the array!' },
        ],
      },
      problemSolved:
        'Stepping one slot too far (`arr[arr.length]`), assigning `const updated = arr.push(item)` expecting an array back, or looping `shift()` over huge queues wastes bugs and CPU cycles.',
      understanding: [
        '**Tail (`push`/`pop`) vs Front (`shift`/`unshift`):** Adding/removing at the end leaves earlier indexes untouched (~O(1)), whereas front mutations shift every element index (`O(n)`).',
        '**Immutable addition in modern JS:** When callers expect untouched source arrays (such as UI state), prefer `[...items, newItem]` over `items.push(newItem)`.',
      ],
      howItWorks: [
        'Dense arrays store consecutive numeric elements cleanly in contiguous engine backing storage until sparse holes or mixed non-index properties force fallback.',
      ],
      practicalExamples: [
        {
          title: 'Comparing mutating `push` vs non-mutating spread `[...items]`',
          level: 'practical',
          context:
            'Keep input history immutable while computing the next state array.',
          code: `function appendHistory(history, entry) {
  return [...history, entry];
}

const base = ["home", "pricing"];
const next = appendHistory(base, "docs");
console.log(base.length, next.length, next.at(-1));`,
          output: '2 3 docs',
          explanation:
            'Caller `base` remains length `2`, while `next` creates a safe 3-element snapshot.',
        },
      ],
      commonMistakes: [
        {
          title: 'Storing the return value of `arr.push(x)` as if it returned an array',
          brokenCode: `const tags = ["js"].push("dom"); // tags is 2 (a number!), not ["js", "dom"]`,
          explanation: '`push()` mutates the array and returns its numeric `.length` (`2`).',
          fix: 'Call `.push()` as a statement, or build `[...arr, item]` as an expression.',
          fixedCode: `const tags = ["js"];
tags.push("dom");
console.log(tags); // ["js", "dom"]`,
          whyFixWorks: '`tags` remains the array binding instead of getting overwritten with `2`.',
        },
      ],
      thingsWorthRemembering: [
        'Use `arr.at(-1)` instead of `arr[arr.length - 1]` cleanly in modern JS.',
        'Remember `push()` and `unshift()` return the NEW array `.length`, NOT the array itself.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Array & Array.prototype.at()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array',
          source: 'MDN',
          note: 'Indexing rules, writable length, and mutating vs copying methods.',
        },
      ],
      relatedTopicIds: [
        'js-arrays/destructuring-spread-like',
        'js-arrays/slice-splice-concat-flat',
      ],
    },
    questions: jsArraysQuestions.filter(
      (q) => q.topicId === 'js-arrays/basics-indexing-mutability'
    ),
  },
  {
    topicId: 'js-arrays/destructuring-spread-like',
    guide: {
      sectionHeadings: {
        intro: 'Positional Destructuring, Spread Copying & Array Helpers',
        internals: '`Array.isArray`, Dense `Array.from`, `Array.of` & Sparse Hole Traps',
      },
      officialDefinition: {
        definition:
          'Array destructuring unpacks values by index position (`const [first, , third = 0, ...rest] = arr`), array spread (`[...arr]`) shallow-copies iterable elements into a new array, `Array.isArray(x)` reliably tests array identity, and `Array.from` converts iterables or `{ length }` objects into dense arrays.',
        simpleExplanation:
          'Stop writing `new Array(n)` only to wonder why `.map()` skips every slot! Understanding dense creation (`Array.from`), reliable `Array.isArray`, and `[first, ...rest]` removes subtle array edge bugs.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Sparse Array Hole (`new Array(3)`)',
          explanation:
            'Allocates `length: 3` with NO element keys `[<3 empty items>]`, which `.map()`, `.forEach()`, and `.filter()` skip completely!',
        },
        {
          term: '`Array.from(source, mapFn)`',
          explanation:
            'Turns NodeLists, Sets, strings, or `{ length: n }` into a true dense JavaScript array in one call.',
        },
      ],
      basicSyntax: {
        title: 'Array Unpacking, Rest Slicing & Generating Dense Grids',
        code: `const scores = [98, 92, 85, 79];
const [gold, silver, ...others] = scores;
const gridIds = Array.from({ length: 3 }, (_, i) => "row-" + i);

console.log(gold, silver, others.length, Array.isArray(gridIds), gridIds);`,
        output: '98 92 2 true [ "row-0", "row-1", "row-2" ]',
        parts: [
          { token: '[gold, silver, ...others]', meaning: 'Unpacks positions `0`, `1`, and slices trailing items `[85, 79]` into `others`.' },
          { token: 'Array.from({ length: 3 }, ...)', meaning: 'Generates 3 real slots (`["row-0", "row-1", "row-2"]`) cleanly.' },
          { token: 'Array.isArray(gridIds)', meaning: 'Returns `true` safely even though `typeof gridIds === "object"`.' },
        ],
      },
      problemSolved:
        '`typeof arr === "object"` passes plain `{}` too, `new Array(5)` passes numeric lengths instead of creating `[5]`, and sparse holes quietly disable `.map()`.',
      understanding: [
        '**Swap two bindings without a temp variable:** `[a, b] = [b, a]` evaluates the right array first cleanly.',
        '**`Array.from` vs `[...nodeList]`:** Both materialize DOM `NodeList` collections (which don’t have `.map()`) into real arrays.',
      ],
      howItWorks: [
        'Array destructuring invokes the ECMAScript Iterator protocol on the right-hand iterable (`[a, b] = set` works on any `Set` or `String`, not just `Array`).',
      ],
      practicalExamples: [
        {
          title: 'Generating pagination buttons cleanly with `Array.from`',
          level: 'practical',
          context:
            'Produce `[1, 2, 3, 4, 5]` page indices without manual `for` push loops.',
          code: `function pageNumbers(totalPages) {
  return Array.from({ length: totalPages }, (_, index) => index + 1);
}

console.log(pageNumbers(5));`,
          output: '[ 1, 2, 3, 4, 5 ]',
          explanation:
            'Passes `{ length: totalPages }` cleanly to build 1-based dense page labels.',
        },
      ],
      commonMistakes: [
        {
          title: 'Trying `new Array(4).map((_, i) => i)` to generate sequences',
          brokenCode: `const rows = new Array(4).map((_, i) => i);
console.log(rows[0]); // undefined!!`,
          explanation: '`new Array(4)` leaves empty holes with zero initialized properties for `.map` to visit.',
          fix: 'Use `Array.from({ length: 4 }, (_, i) => i)`.',
          fixedCode: `const rows = Array.from({ length: 4 }, (_, i) => i);
console.log(rows); // [0, 1, 2, 3]`,
          whyFixWorks: '`Array.from` iterates indexes `0..3` explicitly even when keys are absent.',
        },
      ],
      thingsWorthRemembering: [
        'Always check `Array.isArray(val)` — never rely on `typeof val === "object"`.',
        'Prefer `Array.from({ length: n }, fn)` over `new Array(n)` whenever creating generated arrays.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Array.from() & Array.isArray()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from',
          source: 'MDN',
          note: 'Converting array-likes, iterables, and generating dense ranges.',
        },
      ],
      relatedTopicIds: [
        'js-arrays/basics-indexing-mutability',
        'js-objects/destructuring-shorthand-computed',
      ],
    },
    questions: jsArraysQuestions.filter(
      (q) => q.topicId === 'js-arrays/destructuring-spread-like'
    ),
  },
  {
    topicId: 'js-arrays/slice-splice-concat-flat',
    guide: {
      sectionHeadings: {
        intro: 'Extracting, Merging & Flattening vs In-Place Splicing',
        internals: 'Pure `slice`/`concat`/`flat`/`flatMap` vs Mutating `splice` & `fill`',
      },
      officialDefinition: {
        definition:
          '`slice(start, end)`, `concat(...)`, `flat(depth)`, and `flatMap(fn)` return brand-new shallow arrays leaving the source array intact, whereas `splice(start, deleteCount, ...items)` and `fill(val)` mutate the target array directly.',
        simpleExplanation:
          'One extra letter flips pure vs mutating: `slice` cuts out a clean copy, while `splice` performs surgery straight on the array itself.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`slice(start, end)` (Immutable)',
          explanation:
            'Copies elements from `start` up to `end` (NOT including `end`). Supports negative offsets like `arr.slice(-3)` for the last 3 items.',
        },
        {
          term: '`splice(start, deleteCount, ...insert)` (Mutating)',
          explanation:
            'Modifies the original array in place and returns an array of REMOVED elements (`toSpliced` is the ES2023 pure alternative).',
        },
      ],
      basicSyntax: {
        title: 'Slice, FlatMap & Splice Side by Side',
        code: `const tags = ["a", "b", "c", "d"];
const middle = tags.slice(1, 3); // ["b", "c"] (tags unchanged!)
const pairs = ["x,y", "z"].flatMap((s) => s.split(",")); // ["x", "y", "z"]

console.log(middle, pairs, tags.length);`,
        output: '[ "b", "c" ] [ "x", "y", "z" ] 4',
        parts: [
          { token: 'tags.slice(1, 3)', meaning: 'Extracts indexes `1` and `2` cleanly without altering `tags`.' },
          { token: '.flatMap(...)', meaning: 'Maps AND flattens 1 nesting level in one traversal.' },
        ],
      },
      problemSolved:
        'Mixing up `slice` and `splice` mutates parent state unexpectedly, while calling `new Array(3).fill({})` links every row in a table to the exact same shared object!',
      understanding: [
        '**`flat()` defaults to depth `1`:** Use `.flat(Infinity)` when collapsing arbitrarily nested lists cleanly.',
        '**`flatMap` can filter AND map at once:** Returning `[]` drops an item cleanly, returning `[x]` keeps/transforms it, and returning `[a, b]` expands it—in one single loop!',
      ],
      howItWorks: [
        '`slice(start, end)` resolves negative indexes relative to `length`, allocates a fresh array of `end - start` elements, and copies shallow references.',
      ],
      practicalExamples: [
        {
          title: 'Filtering and extracting emails in one clean `flatMap` pass',
          level: 'engineering',
          context:
            'Avoid two separate passes (`.filter().map()`) or multi-team array nesting cleanly.',
          code: `const teams = [
  { name: "Core", members: ["a@ex.com", "b@ex.com"] },
  { name: "Docs", members: ["c@ex.com"] },
];

const allMembers = teams.flatMap((t) => t.members);
console.log(allMembers);`,
          output: '[ "a@ex.com", "b@ex.com", "c@ex.com" ]',
          explanation:
            '`flatMap` unwraps each team’s `members` array directly into a single flat list.',
        },
      ],
      commonMistakes: [
        {
          title: 'Pre-filling objects using `Array(3).fill({ done: false })`',
          brokenCode: `const tasks = Array(3).fill({ done: false });
tasks[0].done = true;
console.log(tasks[1].done); // true!! All 3 slots share ONE object!`,
          explanation: '`fill(expr)` evaluates `{ done: false }` ONCE and writes the same reference into all slots.',
          fix: 'Use `Array.from({ length: 3 }, () => ({ done: false }))` so each slot builds a fresh object.',
          fixedCode: `const tasks = Array.from({ length: 3 }, () => ({ done: false }));
tasks[0].done = true;
console.log(tasks[1].done); // false`,
          whyFixWorks: 'Callback `() => ({ done: false })` executes three separate times, creating three distinct objects.',
        },
      ],
      thingsWorthRemembering: [
        'Use `slice(start, end)` for immutable slicing; use `splice` ONLY when deliberate in-place mutation is desired (or use ES2023 `toSpliced`).',
        'Never pass `{}` or `[]` to `.fill()` — pass primitives only.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Array.prototype.slice() & flatMap()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/slice',
          source: 'MDN',
          note: 'End-exclusive slicing, negative indexes, and immutable alternatives.',
        },
      ],
      relatedTopicIds: [
        'js-arrays/basics-indexing-mutability',
        'js-arrays/sorting-and-es2023-immutable',
      ],
    },
    questions: jsArraysQuestions.filter(
      (q) => q.topicId === 'js-arrays/slice-splice-concat-flat'
    ),
  },
  {
    topicId: 'js-arrays/searching-and-testing',
    guide: {
      sectionHeadings: {
        intro: 'Finding Values & Checking Conditions (`includes`, `find`, `some`, `every`)',
        internals: '`SameValueZero` vs `===`, Short-Circuit Exit & Empty Array Vacuous Truth',
      },
      officialDefinition: {
        definition:
          'Array search and predicate methods test membership (`includes`, `indexOf`, `lastIndexOf`), locate the first or last matching element/index (`find`, `findLast`, `findIndex`, `findLastIndex`), and test existential (`some`) or universal (`every`) rules with early short-circuit exit.',
        simpleExplanation:
          'Don’t run `.filter(x => x.id === id)[0]` and scan the entire list for one item — `.find()`, `.some()`, and `.includes()` stop the instant they know the answer.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`includes()` vs `indexOf()`',
          explanation:
            '`includes()` returns clean booleans AND matches `NaN` via `SameValueZero`; older `indexOf()` returns `-1` for `NaN`.',
        },
        {
          term: 'Vacuous Truth (`[].every(...) === true`)',
          explanation:
            'Calling `.every()` on an empty `[]` array always returns `true` (zero elements fail the check!). Check `arr.length > 0 && arr.every(...)` whenever `[]` must fail.',
        },
      ],
      basicSyntax: {
        title: 'Right Method for Membership, First Match & Validation',
        code: `const users = [
  { id: 1, active: true },
  { id: 2, active: false },
];

const target = users.find((u) => u.id === 2);
const hasDisabled = users.some((u) => !u.active);
console.log(target?.active, hasDisabled, [NaN].includes(NaN));`,
        output: 'false true true',
        parts: [
          { token: 'users.find(...)', meaning: 'Stops immediately on match (`{ id: 2, active: false }`); `undefined` if absent.' },
          { token: 'users.some(...)', meaning: 'Returns `true` immediately when ANY element passes.' },
          { token: '[NaN].includes(NaN)', meaning: 'Matches `NaN` reliably via `SameValueZero`.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Remember `[].every(...)` evaluates to `true` silently!',
        ],
        newSyntax: ['if (arr.length === 0) return false;', 'arr.every((item) => ...)'],
        starterExplanation:
          'Guard empty input arrays explicitly when testing universal conditions across form fields or cart items.',
        expectedTask: 'Validate every element safely without letting empty arrays return `true` by accident.',
      },
      problemSolved:
        'Unnecessary `.filter(...)[0]` scans wasting CPU, `indexOf(NaN) === -1` misses, `{ id: 1 } === { id: 1 }` identity traps inside `.includes()`, and silent empty-array `every()` bugs.',
      understanding: [
        '**Forward vs Reverse search (ES2023):** Use `.findLast()` / `.findLastIndex()` when you want the LATEST matching log/transaction cleanly without reversing the array!',
        '**Why `includes({ id: 1 })` misses objects:** Object equality compares memory reference, so use `.some(item => item.id === 1)` for object lists.',
      ],
      howItWorks: [
        'Each predicate method (`find`, `findLast`, `some`, `every`) stops iterating immediately as soon as the outcome is settled, avoiding full scans on early hits.',
      ],
      practicalExamples: [
        {
          title: 'Validation pipeline contrasting `.some`, `.every`, and `.findLast`',
          level: 'practical',
          context:
            'Inspect a batch of log entries cleanly in short-circuit passes.',
          code: `const logs = [
  { ok: true, msg: "Boot" },
  { ok: false, msg: "Retry 1" },
  { ok: false, msg: "Timeout" },
];

const latestFailure = logs.findLast((entry) => !entry.ok);
const allGreen = logs.length > 0 && logs.every((entry) => entry.ok);
console.log(latestFailure?.msg, "| allGreen:", allGreen);`,
          output: 'Timeout | allGreen: false',
          explanation:
            '`findLast` returns `"Timeout"` cleanly without reversing `logs`, while explicit `logs.length > 0` protects `every()`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using `items.filter(...)[0]` instead of `items.find(...)`',
          brokenCode: `const user = hugeList.filter((u) => u.id === 5)[0]; // scans all remaining items!`,
          explanation: '`filter` never stops early — it iterates every item until the end.',
          fix: 'Switch to `hugeList.find((u) => u.id === 5)`.',
          fixedCode: `const user = hugeList.find((u) => u.id === 5);`,
          whyFixWorks: '`find` short-circuits immediately on matching `u.id === 5`.',
        },
      ],
      thingsWorthRemembering: [
        'Always check `arr.length > 0` before relying on `.every()` in form or cart validation.',
        'Prefer `.includes()` over `.indexOf() !== -1` for primitives, and `.some()`/`.find()` for objects.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Array.prototype.find() & every()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find',
          source: 'MDN',
          note: 'Short-circuit search methods and ES2023 findLast.',
        },
      ],
      relatedTopicIds: [
        'js-arrays/filter-and-reduce',
        'js-ops/comparison-and-equality',
      ],
    },
    questions: jsArraysQuestions.filter(
      (q) => q.topicId === 'js-arrays/searching-and-testing'
    ),
  },
  {
    topicId: 'js-arrays/foreach-vs-map',
    guide: {
      sectionHeadings: {
        intro: 'Understanding Side-Effect Loops (`forEach`) vs Transformations (`map`)',
        internals: 'Why `forEach` Returns `undefined`, Callback `return` & Returning Objects in `map`',
      },
      officialDefinition: {
        definition:
          '`Array.prototype.forEach(fn)` invokes a callback once per assigned element strictly for side effects and always returns `undefined`, whereas `Array.prototype.map(fn)` builds and returns a brand-new array of identical `.length` populated with each callback return value.',
        simpleExplanation:
          'Use `map` when transforming `[input1, input2] -> [output1, output2]`; use `forEach` (or better, `for...of`) when performing an action like logging without needing a new array.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`forEach` Always Returns `undefined`',
          explanation:
            'Writing `const out = arr.forEach(x => x * 2)` throws away every computed result cleanly into `undefined`.',
        },
        {
          term: 'Non-Breakable Callback',
          explanation:
            '`return` inside `.forEach()` only skips that single item (like `continue`); you cannot `break` early without throwing or switching to `for...of`.',
        },
      ],
      basicSyntax: {
        title: 'Comparing `map` Projection With `for...of` Side Effects',
        code: `const prices = [100, 200];
const withTax = prices.map((p) => ({ price: p, total: p * 1.18 }));

console.log(withTax[0].total, withTax[1].total);`,
        output: '118 236',
        parts: [
          { token: 'prices.map((p) => ({ ... }))', meaning: 'Parentheses around `{ ... }` prevent arrow `{` from opening a code block!' },
          { token: 'withTax', meaning: 'Produces a fresh 2-element array leaving `prices` untouched.' },
        ],
      },
      problemSolved:
        'Using `map` purely for side effects leaks unused arrays (`eslint: array-callback-return`), while expecting `forEach` to break early on `return` leaves loops running unconditionally.',
      understanding: [
        '**Prefer `for...of` over `forEach` when `break`, `return`, or `async/await` is needed:** `await` inside `forEach` runs callbacks concurrently without waiting sequentially — a notorious async bug! (Covered again in Stage 7).',
        '**Parenthesize arrow object returns:** `x => { id: x }` parses as a labeled statement returning `undefined`! Always write `x => ({ id: x })`.',
      ],
      howItWorks: [
        '`map(fn)` snapshots the starting `length`, allocates an empty array of that length, and writes `result[i] = fn(arr[i], i, arr)` across present indices.',
      ],
      practicalExamples: [
        {
          title: 'Transforming raw API records immutably with `.map()`',
          level: 'practical',
          context:
            'Derive display labels for UI lists without mutating original state objects.',
          code: `function buildOptions(countries) {
  return countries.map((c) => ({
    value: c.code.toLowerCase(),
    label: c.name,
  }));
}

console.log(buildOptions([{ code: "IN", name: "India" }]));`,
          output: '[ { value: "in", label: "India" } ]',
          explanation:
            'One clean `.map()` call produces `{ value, label }` option objects with zero input mutation.',
        },
      ],
      commonMistakes: [
        {
          title: 'Missing parentheses around object literal in concise arrow `map`',
          brokenCode: `const rows = [1, 2].map((id) => { id: id });
console.log(rows); // [ undefined, undefined ] !!`,
          explanation: '`{ id: id }` is parsed as a function block containing label `id:` and zero `return`!',
          fix: 'Wrap the returned object literal in parentheses `({ ... })` or use explicit `return`.',
          fixedCode: `const rows = [1, 2].map((id) => ({ id }));
console.log(rows); // [ { id: 1 }, { id: 2 } ]`,
          whyFixWorks: 'Outer parentheses force JavaScript to parse an object literal expression instead of a block statement.',
        },
      ],
      thingsWorthRemembering: [
        'Use `.map()` ONLY when you consume the returned same-length array; switch to `for...of` for loops needing `break` or `await`.',
        'Always write `x => ({ key: x })` when concisely returning an object literal from an arrow callback.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Array.prototype.map()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map',
          source: 'MDN',
          note: 'Transformation rules, missing element handling, and immutability.',
        },
      ],
      relatedTopicIds: [
        'js-arrays/filter-and-reduce',
        'js-flow/for-of-and-for-in',
      ],
    },
    questions: jsArraysQuestions.filter(
      (q) => q.topicId === 'js-arrays/foreach-vs-map'
    ),
  },
  {
    topicId: 'js-arrays/filter-and-reduce',
    guide: {
      sectionHeadings: {
        intro: 'Filtering Subsets & Folding Arrays Into Totals or Lookups',
        internals: '`filter(Boolean)` Edge Case, Mandatory `initialValue` & Avoiding Quadratic Spread',
      },
      officialDefinition: {
        definition:
          '`Array.prototype.filter(predicate)` returns a new shallow array holding only elements where `predicate(el)` returns truthy; `Array.prototype.reduce(reducer, initialValue)` folds an array sequentially from left to right into a single accumulated value (number, string, object, or new array).',
        simpleExplanation:
          '`filter` picks which items survive; `reduce` boils an entire array down into a sum, total, max, or lookup object — ALWAYS remembering to pass a starting `initialValue`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Accumulator & `initialValue`',
          explanation:
            'In `arr.reduce((acc, item) => nextAcc, initialValue)`, `acc` holds the running state across steps, starting cleanly from `initialValue` (required for empty array safety!).',
        },
        {
          term: '`reduce` vs Clear Alternatives',
          explanation:
            'If a `for...of` loop or `.filter().map()` reads simpler than a convoluted multi-flag `.reduce()`, prefer clarity! Use `.reduce()` where folding/summing shines.',
        },
      ],
      basicSyntax: {
        title: 'Safe Filter + Explicit Initialized Reduce',
        code: `const items = [{ price: 40, qty: 2 }, { price: 0, qty: 5 }, { price: 25, qty: 0 }];
const billable = items.filter((it) => it.qty > 0);
const subtotal = billable.reduce((sum, it) => sum + it.price * it.qty, 0);

console.log(billable.length, subtotal);`,
        output: '2 80',
        parts: [
          { token: '.filter((it) => it.qty > 0)', meaning: 'Selects items strictly by numeric quantity > 0.' },
          { token: '.reduce((sum, it) => sum + ..., 0)', meaning: 'Explicit `0` seed prevents crashes if `billable` is empty `[]`.' },
        ],
      },
      problemSolved:
        'Calling `.reduce()` without an initial seed throws `TypeError` on empty arrays, `.filter(Boolean)` accidentally erases valid `0` counts, and `{ ...acc }` spread inside `.reduce()` creates hidden $O(n^2)$ performance cliffs.',
      understanding: [
        '**Don’t drop `0` with `filter(Boolean)`:** When keeping numbers (including `0`) while stripping `null`/`undefined`, write `.filter((v) => v != null)`.',
        '**Grouping fast without `{ ...acc }`:** When creating a dictionary inside `reduce` (or `for...of`), mutate the freshly allocated `acc` object (`acc[k] = ...; return acc;`) cleanly in O(n) — OR use modern ES2024 `Object.groupBy(items, fn)`.',
      ],
      howItWorks: [
        '`filter` appends shallow element references satisfying `ToBoolean(predicate(...)) === true`. `reduce` invokes `reducer(acc, item, index, arr)` sequentially left-to-right (while `reduceRight` folds right-to-left).',
      ],
      practicalExamples: [
        {
          title: 'Indexing records by `id` cleanly without quadratic object spread',
          level: 'engineering',
          context:
            'Build an O(1) lookup table from an array of user records in O(n) linear time.',
          code: `function indexById(users) {
  return users.reduce((map, user) => {
    map[user.id] = user;
    return map;
  }, {});
}

const byId = indexById([{ id: "u1", name: "Ira" }, { id: "u2", name: "Om" }]);
console.log(byId.u2.name);`,
          output: 'Om',
          explanation:
            'Mutating the brand-new `{}` accumulator created inside `indexById` touches zero caller inputs while avoiding O(n²) copies.',
        },
      ],
      commonMistakes: [
        {
          title: 'Calling `arr.reduce((a, b) => a + b)` without an initial `0` value',
          brokenCode: `function sum(nums) {
  return nums.reduce((a, b) => a + b); // crashes when nums is []!
}`,
          explanation: 'Empty arrays have no index `0` to seed `a`, throwing `TypeError: Reduce of empty array with no initial value`.',
          fix: 'Pass `0` cleanly as the second argument to `.reduce(fn, 0)`.',
          fixedCode: `function sum(nums) {
  return nums.reduce((a, b) => a + b, 0);
}`,
          whyFixWorks: 'Explicit `0` seed guarantees `[]` returns `0` smoothly.',
        },
      ],
      thingsWorthRemembering: [
        'Always pass `initialValue` (`0`, `{}`, `[]`) to `.reduce()`.',
        'Every code path inside `.reduce()` MUST explicitly `return` the next accumulator.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Array.prototype.reduce() & filter()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce',
          source: 'MDN',
          note: 'InitialValue contract, empty arrays, and reduction patterns.',
        },
      ],
      relatedTopicIds: [
        'js-arrays/foreach-vs-map',
        'js-collections/map-vs-object',
      ],
    },
    questions: jsArraysQuestions.filter(
      (q) => q.topicId === 'js-arrays/filter-and-reduce'
    ),
  },
  {
    topicId: 'js-arrays/sorting-and-es2023-immutable',
    guide: {
      sectionHeadings: {
        intro: 'Sorting Numbers & Strings Properly + Modern ES2023 Immutable Methods',
        internals: 'Why Default `.sort()` Mutates & Converts Strings, Comparators & `toSorted`/`with`',
      },
      officialDefinition: {
        definition:
          '`Array.prototype.sort(compareFn)` and `reverse()` sort or reverse an array IN PLACE (defaulting to UTF-16 string code-unit comparison when `compareFn` is omitted), whereas ES2023 `toSorted`, `toReversed`, `toSpliced`, and `with` perform identical updates on a brand-new copy without mutating the source array.',
        simpleExplanation:
          'Default `[10, 2].sort()` returns `[10, 2]` (alphabetical `"10"` before `"2"`) AND silently mutates the array! Pair numeric `(a, b) => a - b` with `.toSorted()` to eliminate both traps at once.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Comparator Sign (`< 0`, `0`, `> 0`)',
          explanation:
            'Negative keeps `a` before `b`, zero preserves relative order (ES2019 stable sort), positive places `b` before `a`. For ascending numbers use `(a, b) => a - b`.',
        },
        {
          term: 'ES2023 Copy-on-Write Methods',
          explanation:
            '`toSorted()`, `toReversed()`, `toSpliced()`, and `with(index, val)` leave the original array untouched—vital for React/state updates.',
        },
      ],
      basicSyntax: {
        title: 'Numeric Sorting Without Mutation (`toSorted`) & `.with()` Updates',
        code: `const raw = [10, 2, 100];
const asc = raw.toSorted((a, b) => a - b);
const swappedEnd = raw.with(-1, 50);

console.log(asc, "|", swappedEnd, "| raw unchanged:", raw);`,
        output: '[ 2, 10, 100 ] | [ 10, 2, 50 ] | raw unchanged: [ 10, 2, 100 ]',
        parts: [
          { token: 'raw.toSorted((a, b) => a - b)', meaning: 'Copies and numerically orders ascending without altering `raw`.' },
          { token: 'raw.with(-1, 50)', meaning: 'Copies and sets last index to `50` immutably.' },
        ],
      },
      problemSolved:
        'Calling `.sort()` without a comparator turns `10` smaller than `2`, boolean comparators `(a, b) => a < b` corrupt element transitivity, and in-place `.sort()` / `.reverse()` unexpectedly reorders parent component state.',
      understanding: [
        '**Sorting text properly (`localeCompare`):** Default UTF-16 order puts all uppercase (`"Z"`) before lowercase (`"a"`). Sort human-facing names with `(a, b) => a.localeCompare(b)`.',
        '**Stable sorting since ES2019:** Items whose comparator returns `0` preserve their original relative order—great for chaining secondary sorts cleanly.',
      ],
      howItWorks: [
        'V8/engines use TimSort (stable adaptive merge/insertion sort) in O(n log n) time; calling `compareFn(a, b)` expects deterministic `< 0 / 0 / > 0` consistency.',
      ],
      practicalExamples: [
        {
          title: 'Multi-criteria immutable leaderboard sort',
          level: 'engineering',
          context:
            'Order players by highest score first, breaking exact ties alphabetically by name without mutating caller arrays.',
          code: `const players = [
  { name: "Zara", score: 90 },
  { name: "Asha", score: 90 },
  { name: "Kavi", score: 100 },
];

const ranked = players.toSorted((a, b) => {
  if (b.score !== a.score) return b.score - a.score;
  return a.name.localeCompare(b.name);
});

console.log(ranked.map((p) => p.name + ":" + p.score));`,
          output: '[ "Kavi:100", "Asha:90", "Zara:90" ]',
          explanation:
            'Descending `b.score - a.score` ranks scores first, falling back to `localeCompare` on exact score ties.',
        },
      ],
      commonMistakes: [
        {
          title: 'Sorting numbers with bare `.sort()` or returning booleans `a < b`',
          brokenCode: `const wrong = [10, 2, 30].sort();
console.log(wrong); // [ 10, 2, 30 ] -> waits... [10, 2, 30] strings!`,
          explanation: 'Strings compare character-by-character (`"10" < "2" < "30"`), and returning booleans maps `false` to `0` ties.',
          fix: 'Provide `(a, b) => a - b` (or `b - a`) via `toSorted` (or `[...arr].sort`).',
          fixedCode: `const fixed = [10, 2, 30].toSorted((a, b) => a - b);
console.log(fixed); // [ 2, 10, 30 ]`,
          whyFixWorks: 'Explicit subtraction returns accurate negative/zero/positive integers while `toSorted` preserves the input array.',
        },
      ],
      thingsWorthRemembering: [
        'Always supply `(a, b) => a - b` for numbers and `a.localeCompare(b)` for strings.',
        'Prefer `toSorted`, `toReversed`, `toSpliced`, and `with` to avoid accidental input mutation.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Array.prototype.toSorted() & sort()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted',
          source: 'MDN',
          note: 'Comparator rules, UTF-16 sorting pitfalls, and ES2023 immutable methods.',
        },
      ],
      relatedTopicIds: [
        'js-arrays/slice-splice-concat-flat',
        'js-arrays/filter-and-reduce',
      ],
    },
    questions: jsArraysQuestions.filter(
      (q) => q.topicId === 'js-arrays/sorting-and-es2023-immutable'
    ),
  },
];
