import type { PracticeQuestion } from '@/content/types';

export const jsIteratorsQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-iterators/iterable-and-iterator-protocol (5 questions)
  // =========================================================================
  {
    id: 'iter-proto-q1',
    topicId: 'js-iterators/iterable-and-iterator-protocol',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'iterable-vs-iterator-contracts',
    learningObjective: 'Distinguish the Iterable protocol (`[Symbol.iterator]()`) from the Iterator protocol (`.next()`).',
    prompt:
      'What makes ANY JavaScript object work seamlessly with `for...of`, `[...spread]`, and `Array.from()`?',
    options: [
      'Implementing a `[Symbol.iterator]()` method that returns an iterator object exposing `.next()`, which yields `{ value, done }` step objects',
      'Adding a numeric `.length` property directly onto a plain `{}` object',
      'Inheriting from `Array.prototype` directly',
      'Converting all object keys into lowercase strings',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`for...of`, spread `[...x]`, array destructuring `[a, b] = x`, and `new Set(x)` ALL call `x[Symbol.iterator]()` and loop calling `.next()` until `{ done: true }`!',
      'Adding `{ length: 3 }` makes an array-like usable with `Array.from()`, NOT directly with `for...of` or `[...obj]`!',
      '`String`, `Map`, `Set`, and custom `[Symbol.iterator]` classes do NOT inherit from `Array.prototype`, yet all work cleanly with `for...of`.',
      'Key casing has zero effect on iterability.',
    ],
    explanation:
      '**Iterable** = has `[Symbol.iterator]()`. **Iterator** = has `.next()` returning `{ value, done }`. Implementing `[Symbol.iterator]` connects your custom data structures to every built-in JS syntax automatically!',
    hints: ['Check what Symbol method `for...of` calls to start looping.'],
    lessonSectionHint: 'Iterable & Iterator Protocols',
  },
  {
    id: 'iter-proto-q2',
    topicId: 'js-iterators/iterable-and-iterator-protocol',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'manual-iterator-next-steps',
    learningObjective: 'Trace `{ value, done }` objects yielded by manual `.next()` calls.',
    prompt: 'What does manually calling `.next()` on a string iterator print?',
    codeSnippet: `const chars = "hi"[Symbol.iterator]();
const first = chars.next();
const second = chars.next();
const end = chars.next();
console.log(first.value, second.done, end.value, end.done);`,
    options: [
      'h false undefined true',
      'h true undefined false',
      'hi false undefined true',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Call 1 returns `{ value: "h", done: false }`, call 2 returns `{ value: "i", done: false }`, and call 3 hits the end `{ value: undefined, done: true }`!',
      'Call 2 returns `{ value: "i", done: false }`; `done` turns `true` AFTER `"i"` passes.',
      'String iteration yields 1 Unicode code point at a time (`"h"`, then `"i"`).',
      '`"hi"[Symbol.iterator]()` returns a standard `StringIterator`.',
    ],
    executionSequence: [
      'Call 1: `{ value: "h", done: false }`.',
      'Call 2: `{ value: "i", done: false }`.',
      'Call 3: `{ value: undefined, done: true }`.',
    ],
    explanation:
      'Understanding `{ value, done }` removes all mystery from `for...of` — JavaScript simply calls `.next()` repeatedly until `done` flips to `true`.',
    hints: ['Does `done` flip to `true` ON the last item `"i"`, or on the call AFTER `"i"`?'],
    lessonSectionHint: 'How .next() Yields { value, done }',
  },
  {
    id: 'iter-proto-q3',
    topicId: 'js-iterators/iterable-and-iterator-protocol',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'plain-object-not-iterable',
    learningObjective: 'Know why `[...plainObj]` throws `TypeError` while `{ ...plainObj }` works.',
    prompt:
      'Why does `[...{ a: 1 }]` throw `TypeError: {...} is not iterable`, whereas `{ ...{ a: 1 } }` succeeds cleanly?',
    options: [
      'Array spread `[...x]` invokes `Symbol.iterator` (which plain `{}` objects omit), whereas object spread `{ ...x }` copies own enumerable keys using a separate spec mechanism',
      'Plain objects only iterate backwards in `for...of`',
      'Square brackets disable spread operators in ES2018+',
      'Object spread converts `{ a: 1 }` into a `Map` first',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Plain `{}` has NO `[Symbol.iterator]` method so `for...of` and `[...obj]` throw `TypeError`. Use `Object.entries(obj)` when iterating or spreading keys into arrays.',
      'Plain `{}` is not iterable in any direction directly.',
      '`[...iterable]` works on any iterable like `Array`, `String`, `Set`, `Map`.',
      'Object spread invokes `CopyDataProperties` on own enumerable keys directly.',
    ],
    explanation:
      'Array spread (`[...x]`) = Iterable Protocol (`Symbol.iterator`). Object spread (`{ ...x }`) = own enumerable property copy (`Object.entries` equivalent).',
    hints: ['Does `{ a: 1 }[Symbol.iterator]` exist on plain objects?'],
    lessonSectionHint: 'Why Plain Objects Aren’t Iterable',
  },
  {
    id: 'iter-proto-q4',
    topicId: 'js-iterators/iterable-and-iterator-protocol',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'custom-range-iterable',
    learningObjective: 'Implement `[Symbol.iterator]()` cleanly on a custom lazy range object.',
    prompt:
      'Implement `createRange(start, endInclusive)` returning an iterable object supporting `[Symbol.iterator]()` so BOTH `for (const n of createRange(2, 4))` and `[...createRange(2, 4)]` yield `[2, 3, 4]` cleanly (even when iterated twice!).',
    starterCode: `function createRange(start, endInclusive) {
  // Return an object with [Symbol.iterator]() yielding values from start to endInclusive
}`,
    requirements: [
      'Include `[Symbol.iterator]()` resetting iteration fresh on every new `for...of` or `[...]` call.',
      'Return `{ value: current, done: false }` up through `endInclusive`, then `{ value: undefined, done: true }`.',
    ],
    examples: [
      { input: '[...createRange(2, 4)]', output: '[2, 3, 4]' },
      { input: '[...createRange(5, 3)]', output: '[]' },
    ],
    hints: ['Create `let current = start;` INSIDE `[Symbol.iterator]()` so spreading the range twice starts cleanly from `start` each time!'],
    testCases: [
      {
        id: 'tc-iter-range-reusable',
        description: 'Spreads range and supports multiple fresh iterations cleanly',
        assertionCode: `
const r = createRange(3, 6);
if (JSON.stringify([...r]) !== "[3,4,5,6]") throw new Error("First spread failed");
if (JSON.stringify([...r]) !== "[3,4,5,6]") throw new Error("Second iteration must restart cleanly");
if (JSON.stringify([...createRange(5, 2)]) !== "[]") throw new Error("Empty inverted range failed");`,
      },
    ],
    referenceSolution: `function createRange(start, endInclusive) {
  return {
    [Symbol.iterator]() {
      let current = start;
      return {
        next() {
          if (current <= endInclusive) {
            return { value: current++, done: false };
          }
          return { value: undefined, done: true };
        },
      };
    },
  };
}`,
    solutionWalkthrough: [
      'Initialize `let current = start` INSIDE `[Symbol.iterator]()` so each `for...of` or `[...r]` gets a fresh independent cursor.',
      'Advance `current` inside `.next()` until `current > endInclusive` signals `{ done: true }`.',
    ],
    explanation:
      'Lazy iterables generate values on demand with O(1) memory instead of pre-allocating massive arrays upfront.',
    lessonSectionHint: 'Building Custom Reusable Iterables',
  },
  {
    id: 'iter-proto-q5',
    topicId: 'js-iterators/iterable-and-iterator-protocol',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'one-shot-iterator-exhaustion',
    learningObjective: 'Understand why consuming an iterator object twice yields empty on pass two unless `[Symbol.iterator]` returns fresh state.',
    prompt:
      'Suppose `const mapValues = myMap.values()` (`MapIterator`). If you run `for (const v of mapValues) {}` and then IMMEDIATELY spread `[...mapValues]` again, why is `[...mapValues]` empty (`[]`)?',
    options: [
      'Built-in iterators (`map.values()`, generators) hold internal cursor state that returns themselves from `[Symbol.iterator]()` — once exhausted (`done: true`), a second pass gets zero remaining items',
      '`myMap.values()` deletes all values from `myMap` after looping once',
      'Spreading any iterator clears `Set` and `Map` entries automatically',
      'JavaScript allows `for...of` only once per program',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'An iterator returned by `map.values()` or a generator `gen()` is single-use: its `[Symbol.iterator]()` returns `this`, so once drained it returns `{ done: true }` forever (calling `myMap.values()` again makes a fresh iterator)!',
      '`myMap` itself keeps all its entries; only that single `MapIterator` cursor reached the end.',
      'No deletion happens on `myMap`.',
      'Reusable iterables (`Array`, `Map`, `Set`, `createRange`) make a fresh iterator on every `for...of`.',
    ],
    explanation:
      'Notice the subtle difference: `myMap` is a reusable iterable; `myMap.values()` and generator results are **one-shot iterators** that exhaust on first loop!',
    hints: ['Distinguish calling `myMap.values()` once vs storing the iterator cursor and looping twice.'],
    lessonSectionHint: 'One-Shot Iterators vs Reusable Iterables',
  },

  // =========================================================================
  // 2. js-iterators/generators-yield-for-await (5 questions)
  // =========================================================================
  {
    id: 'iter-gen-q1',
    topicId: 'js-iterators/generators-yield-for-await',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'generator-lazy-execution',
    learningObjective: 'Trace how `function*` pauses on `yield` until `.next()` pulls the next value.',
    prompt: 'Notice when `steps.next()` runs vs just creating `const gen = counter();` — what logs?',
    codeSnippet: `function* steps() {
  yield "step-1";
  yield "step-2";
  return "final";
}
const gen = steps();
console.log(gen.next().value, gen.next().value, gen.next().done);`,
    options: [
      'step-1 step-2 true',
      'step-1 step-2 false',
      'final step-1 true',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Calling `steps()` ONLY creates a paused generator object; calls 1 & 2 yield `"step-1"` and `"step-2"` (`done: false`), and call 3 hits `return "final"` marking `done: true`!',
      '`return "final"` ends the generator, setting `done: true` on call 3.',
      'Code inside `function*` does NOT start running until the very first `.next()` call!',
      '`function*` generator syntax is standard ES2015.',
    ],
    executionSequence: [
      '`const gen = steps()` returns paused Generator without running line 2 yet.',
      '`gen.next()` runs to first `yield` -> `{ value: "step-1", done: false }`.',
      '`gen.next()` runs to second `yield` -> `{ value: "step-2", done: false }`.',
      '`gen.next()` hits `return "final"` -> `{ value: "final", done: true }`.',
    ],
    explanation:
      'A `function*` generator compiles into a clean lazy state machine automatically implementing `.next()` AND `[Symbol.iterator]()`—zero boilerplate compared to writing manual `{ next() }` cursors.',
    hints: ['Does `const gen = steps()` run the body immediately, or pause before line 1?'],
    lessonSectionHint: 'How Generators Pause at yield',
  },
  {
    id: 'iter-gen-q2',
    topicId: 'js-iterators/generators-yield-for-await',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'generator-for-of-ignores-return',
    learningObjective: 'Know why `for...of` and spread `[...gen()]` skip a generator’s final `return` value.',
    prompt:
      'If a generator ends with `yield 1; yield 2; return 99;`, what does `[...gen()]` produce?',
    options: [
      '`[1, 2]` — `for...of`, `[...spread]`, and destructuring stop immediately when `done: true` and ignore `return 99`',
      '`[1, 2, 99]` because `return` emits one last item',
      '`[1, 2, undefined]`',
      'Throws an error if `return` appears inside a generator',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Whenever `{ value: 99, done: true }` arrives, `for...of` and `[...gen()]` terminate immediately WITHOUT consuming `value` (`99`)! Always `yield` values meant for loops.',
      '`return` finishes the iterator cleanly without emitting an element to `for...of`.',
      'Neither `99` nor `undefined` enters `[...gen()]`.',
      '`return` is completely valid to stop a generator early!',
    ],
    explanation:
      'Inside generators, **`yield` emits values to `for...of`**, whereas **`return` finishes the sequence** cleanly (its value is only visible via manual `.next()`).',
    hints: ['Does `for...of` include the value from `{ value: 99, done: true }`?'],
    lessonSectionHint: 'yield vs return in Generators',
  },
  {
    id: 'iter-gen-q3',
    topicId: 'js-iterators/generators-yield-for-await',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'infinite-generator-with-take',
    learningObjective: 'Generate an infinite lazy ID stream safely and pull finite batches with a `take` generator.',
    prompt:
      'Write a generator `function* idStream(prefix)` that yields infinite unique IDs `"<prefix>-1"`, `"<prefix>-2"`, `"<prefix>-3"`, ... on demand, AND a helper `takeFrom(iterable, count)` returning an array of the first `count` yielded items without freezing!',
    starterCode: `function* idStream(prefix) {
  // Yield infinite "<prefix>-1", "<prefix>-2", ... lazily
}

function takeFrom(iterable, count) {
  // Pull up to count values cleanly into an array (never hang on infinite streams!)
}`,
    requirements: [
      '`idStream(prefix)` uses `while (true)` + `yield` cleanly without hanging.',
      '`takeFrom(iterable, count)` breaks early once `result.length >= count` (returning `[]` if `count <= 0`).',
    ],
    examples: [
      { input: 'takeFrom(idStream("ORD"), 3)', output: '["ORD-1", "ORD-2", "ORD-3"]' },
    ],
    hints: ['Inside `takeFrom`, loop `for (const val of iterable)`: break as soon as `out.length === count`!'],
    testCases: [
      {
        id: 'tc-iter-gen-infinite',
        description: 'Streams infinite generator safely via finite takeFrom consumer',
        assertionCode: `
const ids = takeFrom(idStream("JOB"), 3);
if (JSON.stringify(ids) !== '["JOB-1","JOB-2","JOB-3"]') throw new Error("Expected JOB-1..3, got " + JSON.stringify(ids));
if (JSON.stringify(takeFrom(idStream("X"), 0)) !== "[]") throw new Error("Expected [] for count 0");`,
      },
    ],
    referenceSolution: `function* idStream(prefix) {
  let n = 1;
  while (true) {
    yield prefix + "-" + n;
    n += 1;
  }
}

function takeFrom(iterable, count) {
  if (count <= 0) return [];
  const out = [];
  for (const item of iterable) {
    out.push(item);
    if (out.length >= count) break;
  }
  return out;
}`,
    solutionWalkthrough: [
      '`while (true)` inside `function*` is completely safe when lazy: execution pauses on every `yield` until a consumer pulls the next item.',
      '`for (const item of iterable)` calls `break` cleanly at `count`, triggering generator `.return()` cleanup automatically!',
    ],
    explanation:
      'Lazy infinite generators paired with finite consumers (`break` / `take`) let you model continuous ID streams, pagination, and state machines cleanly without allocating giant arrays.',
    lessonSectionHint: 'Lazy Infinite Sequences',
  },
  {
    id: 'iter-gen-q4',
    topicId: 'js-iterators/generators-yield-for-await',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'async-generator-for-await-of',
    learningObjective: 'Understand `async function*` paired with `for await...of` for paginated APIs & streams.',
    prompt:
      'When reading paginated API cursors (`?page=1`, `?page=2`, ...) or Node/Fetch byte streams (`ReadableStream`), why are `async function*` + `for await...of` so clean?',
    options: [
      '`async function*` lets you both `await` async pages AND `yield` batches lazily, while `for await...of` awaits each chunk sequentially and pauses fetching further pages if the caller `break`s early',
      '`for await...of` launches every page fetch simultaneously without respecting server cursors',
      'Standard synchronous `function*` automatically unwraps Promises inside `for...of`',
      '`async function*` forces the entire multi-page dataset into RAM before yielding page 1',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Lazy pull-based async iteration fetches page 2 ONLY after the loop body finishes processing page 1 — saving network calls automatically if the consumer finds its match and runs `break`!',
      '`for await...of` awaits `.next()` promises sequentially one step at a time.',
      'Sync `for...of` over an array of Promises yields raw Promise objects unless converted via `for await...of`.',
      'Yielding per page avoids buffering every page in RAM upfront.',
    ],
    explanation:
      '`async function*` (`Symbol.asyncIterator`) + `for await...of` handle paginated APIs, SSE streams, and file chunks lazily with built-in early cancellation on `break`.',
    hints: ['Think: what happens on page 1 if your consumer executes `break;` before reaching page 5?'],
    lessonSectionHint: 'Async Generators & for await...of',
  },
  {
    id: 'iter-gen-q5',
    topicId: 'js-iterators/generators-yield-for-await',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'yield-star-delegation',
    learningObjective: 'Know how `yield*` delegates cleanly into another iterable or recursive generator.',
    prompt:
      'Inside a generator `function* outer()`, what does `yield* innerIterable` do differently from `yield innerIterable`?',
    options: [
      '`yield*` delegates iteration to `innerIterable` and yields each of its elements one by one, whereas `yield` emits the whole `innerIterable` container as one value',
      '`yield*` runs `innerIterable` in a background Worker thread',
      '`yield*` ignores empty iterables by throwing `TypeError`',
      '`yield*` skips `return` statements everywhere in `outer()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`yield* [1, 2]` flattens and yields `1`, then `2` cleanly (`yield* traverse(childNode)` makes tree traversal generators tiny!), whereas `yield [1, 2]` emits `[1, 2]` as one element.',
      'Generators execute single-threaded synchronously (or asynchronously via Promises for `async function*`).',
      '`yield* []` simply yields zero items cleanly.',
      '`yield*` also captures and returns any inner generator’s `return` value.',
    ],
    explanation:
      '`yield*` delegates cleanly across nested iterables and recursive generators without manual `for...of` loops.',
    hints: ['Compare yielding `[1, 2]` as a single array vs delegating to yield `1` then `2`.'],
    lessonSectionHint: 'Delegating With yield*',
  },
];
