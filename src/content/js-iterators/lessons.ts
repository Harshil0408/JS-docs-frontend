import type { TopicContentBundle } from '@/content/types';
import { jsIteratorsQuestions } from '@/content/js-iterators/questions';

export const JS_ITERATORS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-iterators/iterable-and-iterator-protocol',
    guide: {
      sectionHeadings: {
        intro: 'How `for...of`, Spread & Destructuring Work Under the Hood',
        internals: '`[Symbol.iterator]()`, `.next()` `{ value, done }` & Reusable vs One-Shot Cursors',
      },
      officialDefinition: {
        definition:
          'ECMAScript separates iteration into two protocols: an **Iterable** implements `[Symbol.iterator]()` returning an **Iterator** object whose `.next()` method returns `{ value, done }` step results powering `for...of`, spread `[...x]`, array destructuring, and `Array.from`.',
        simpleExplanation:
          'Ever noticed how arrays, strings, `Set`, `Map`, and DOM `NodeList` all work seamlessly inside `for (const x of ...)` while plain `{ a: 1 }` throws? That universal plug-in contract is `[Symbol.iterator]`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Iterable Protocol (`[Symbol.iterator]()`)',
          explanation:
            'Factory method returning a fresh Iterator cursor each time `for...of` or `[...items]` starts looping.',
        },
        {
          term: 'Iterator Result (`{ value, done }`)',
          explanation:
            '`done: false` supplies the current element in `value`; `done: true` signals sequence end so `for...of` stops cleanly.',
        },
      ],
      basicSyntax: {
        title: 'Custom Reusable Iterable vs Manual `.next()` Cursor',
        code: `const countToThree = {
  [Symbol.iterator]() {
    let n = 1;
    return {
      next() {
        return n <= 3 ? { value: n++, done: false } : { value: undefined, done: true };
      },
    };
  },
};

console.log([...countToThree], "| again:", [...countToThree]);`,
        output: '[ 1, 2, 3 ] | again: [ 1, 2, 3 ]',
        parts: [
          { token: '[Symbol.iterator]()', meaning: 'Resets `let n = 1` fresh every iteration.' },
          { token: 'next()', meaning: 'Pulls one item lazily on demand until `done: true`.' },
        ],
      },
      problemSolved:
        'Without a shared iteration protocol, every custom collection (`Stack`, `Tree`, `PageRange`) needed `.toArray()` copies wasting memory upfront—whereas iterators stream values lazily one at a time.',
      understanding: [
        '**Why `{ a: 1 }` is NOT iterable:** Plain objects lack `[Symbol.iterator]()`. Always wrap plain objects with `Object.keys(o)` or `Object.entries(o)` when running `for...of` or `[...]`.',
        '**One-shot vs Reusable iterators:** Built-in `map.values()` returns a single-use Iterator whose `[Symbol.iterator]()` returns `this`; looping it twice prints nothing on pass 2 unless re-called!',
      ],
      howItWorks: [
        '`for (const item of src)` calls `const it = src[Symbol.iterator]()`, invokes `step = it.next()` repeatedly while `!step.done`, and calls optional `it.return()` cleanup if you exit early with `break` or `throw`.',
      ],
      practicalExamples: [
        {
          title: 'Early `break` skipping unnecessary work on a lazy range iterable',
          level: 'practical',
          context:
            'Only compute items until the target matches—never pre-allocating a million-element array.',
          code: `function makeLazyCounter(max) {
  return {
    [Symbol.iterator]() {
      let i = 1;
      return {
        next() {
          return i <= max ? { value: i++, done: false } : { value: undefined, done: true };
        },
      };
    },
  };
}

for (const n of makeLazyCounter(1_000_000)) {
  if (n * n > 20) {
    console.log("Stopped early at:", n);
    break;
  }
}`,
          output: 'Stopped early at: 5',
          explanation:
            'Stops after step 5 with O(1) memory instead of allocating 1,000,000 numbers.',
        },
      ],
      commonMistakes: [
        {
          title: 'Trying `[...plainObj]` or `for (const v of plainObj)` directly',
          brokenCode: `const settings = { theme: "dark", zoom: 1 };
for (const entry of settings) {} // TypeError: settings is not iterable`,
          explanation: 'Plain object literals intentionally omit `[Symbol.iterator]` to avoid mixing array/dictionary semantics.',
          fix: 'Iterate `Object.entries(settings)` or `Object.keys(settings)`.',
          fixedCode: `const settings = { theme: "dark", zoom: 1 };
for (const [k, v] of Object.entries(settings)) {
  console.log(k, v);
}`,
          whyFixWorks: '`Object.entries()` returns a genuine Array whose elements `[key, val]` iterate cleanly.',
        },
      ],
      thingsWorthRemembering: [
        'Iterable has `[Symbol.iterator]()`; Iterator has `.next()` returning `{ value, done }`.',
        'Reset cursor state INSIDE `[Symbol.iterator]()` if callers may iterate your object multiple times.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Iteration Protocols (Iterable & Iterator)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols',
          source: 'MDN',
          note: 'Formal Symbol.iterator, next(), return(), and well-formed iterable rules.',
        },
      ],
      relatedTopicIds: [
        'js-iterators/generators-yield-for-await',
        'js-flow/for-of-and-for-in',
      ],
    },
    questions: jsIteratorsQuestions.filter(
      (q) => q.topicId === 'js-iterators/iterable-and-iterator-protocol'
    ),
  },
  {
    topicId: 'js-iterators/generators-yield-for-await',
    guide: {
      sectionHeadings: {
        intro: 'Lazy Pausable Sequences (`function*`) & Async Streams (`for await...of`)',
        internals: '`yield` vs `return`, `yield*` Delegation, Infinite Streams & Async Generators',
      },
      officialDefinition: {
        definition:
          'A **Generator function** (`function* name() { yield x; }`) returns a Generator object implementing both the Iterator and Iterable protocols, suspending execution state at every `yield` until pulled by `.next()` or `for...of`; **`async function*`** extends this to `Symbol.asyncIterator` streamed sequentially via `for await...of`.',
        simpleExplanation:
          'Writing manual `{ next() { ... } }` iterators quickly gets verbose. `function*` turns ordinary `while` or `for` loops into lazy, pause-and-resume sequences using `yield`, while `async function*` cleanly streams async pages one at a time.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Lazy `yield` Suspension',
          explanation:
            'Calling `const g = gen()` executes ZERO lines until the first `.next()` call, pausing cleanly right on each `yield` keeping all local variables alive.',
        },
        {
          term: '`yield` vs `return` vs `yield*`',
          explanation:
            '`yield x` emits items to `for...of`; `return y` sets `done: true` (skipped by `for...of`); `yield* sub` delegates directly to another iterable.',
        },
      ],
      basicSyntax: {
        title: 'Generator Sequence, `yield*` & Paginated `for await...of`',
        code: `function* pairAndMore() {
  yield* ["a", "b"];
  yield "c";
}

console.log([...pairAndMore()]);`,
        output: '[ "a", "b", "c" ]',
        parts: [
          { token: 'function* pairAndMore()', meaning: 'Star `*` defines a generator returning a paused iterable cursor.' },
          { token: 'yield* ["a", "b"]', meaning: 'Delegates seamlessly to emit `"a"`, then `"b"`, then `"c"`.' },
        ],
      },
      problemSolved:
        'Manually maintaining iterator cursor state machines is brittle, while eagerly loading all paginated API pages (`while (nextCursor) all.push(...)`) wastes bandwidth and RAM if the caller stops after 3 matching records.',
      understanding: [
        '**Watch `return` inside `function*`:** `[...gen()]` collects every `yield`ed item and completely ignores the final `return` value (`done: true`).',
        '**Async Generators (`async function*`) pull cleanly on demand:** `for await (const page of fetchPages()) { if (found) break; }` fetches page 2 ONLY if the consumer doesn’t `break` after page 1!',
      ],
      howItWorks: [
        'Each `function*` compiles into a suspended stack-less coroutine object retaining its local Lexical Environment and instruction offset between `.next()` invocations until returning or throwing.',
      ],
      practicalExamples: [
        {
          title: 'Paginated async data streaming with early `break` cancellation',
          level: 'engineering',
          context:
            'Yield API batches lazily using `async function*` so consumers only fetch pages actually inspected.',
          code: `async function* fetchPages(mockPages) {
  for (const page of mockPages) {
    const data = await Promise.resolve(page);
    yield data;
  }
}

async function run() {
  for await (const page of fetchPages([[1, 2], [3, 4], [5]])) {
    console.log("Page:", page);
    if (page.includes(3)) break; // never loads [5]!
  }
}
run();`,
          output: 'Page: [ 1, 2 ]\nPage: [ 3, 4 ]',
          explanation:
            'Because consumption is pull-based via `for await...of`, breaking on page 2 avoids running page 3 completely.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using `return` instead of `yield` expecting `for...of` to read the value',
          brokenCode: `function* nums() {
  yield 1;
  return 2; // skipped by for...of and [...nums()]!
}
console.log([...nums()]); // [1] only!`,
          explanation: '`return` marks `{ value: 2, done: true }`, which terminates `for...of` before consuming `value`.',
          fix: 'Use `yield 2;` for every value that callers should iterate.',
          fixedCode: `function* nums() {
  yield 1;
  yield 2;
}
console.log([...nums()]); // [1, 2]`,
          whyFixWorks: 'Every `yield` sets `done: false` so consumers collect all items.',
        },
      ],
      thingsWorthRemembering: [
        'Generator bodies stay dormant until `.next()` or `for...of` pulls the first item.',
        'Use `yield` (not `return`) for items meant to be iterated; `yield*` delegates to nested iterables.',
        'Combine `async function*` + `for await...of` for sequential pull-based paginated APIs and streams.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: function* Generators & for await...of',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*',
          source: 'MDN',
          note: 'Generator lifecycle, yield*, return behavior, and async iteration.',
        },
      ],
      relatedTopicIds: [
        'js-iterators/iterable-and-iterator-protocol',
        'week-2/callbacks-promises-async-await',
      ],
    },
    questions: jsIteratorsQuestions.filter(
      (q) => q.topicId === 'js-iterators/generators-yield-for-await'
    ),
  },
];
