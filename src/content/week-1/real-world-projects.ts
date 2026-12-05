import type { RealWorldProjectDefinition } from '@/content/types';

export const WEEK_1_REAL_WORLD_PROJECTS: RealWorldProjectDefinition[] = [
  {
    id: 'rw-closure-state-store',
    title: 'Closure-Backed Reactive State Store',
    difficulty: 'intermediate',
    relatedTopicIds: [
      'week-1/closures-lexical-env',
      'week-1/iife-modules',
      'week-1/object-references-mutation',
    ],
    realWorldProblem:
      'Applications need a lightweight store that keeps state private, notifies UI subscribers when updates occur, supports functional updaters from stale closures, and never leaks internal mutable references.',
    whyUseful:
      'Production libraries like Zustand, Redux, and Storeon rely directly on this closure + subscriber Set architecture.',
    functionalRequirements: [
      '`createStore(initialState)` encapsulates `state` and `listeners` privately inside a closure.',
      '`getState()` returns the current state snapshot.',
      '`setState(partialOrUpdater)` merges returned partial properties (`{ ...state, ...patch }`), supports `(prev) => patch`, and skips notifying subscribers if nothing actually changed (`Object.is` check on updated keys or shallow reference). Wait: notify subscribers cleanly whenever state updates, passing `(nextState, prevState)`.',
      '`subscribe(listener)` registers listener and returns an unsubscribe cleanup function `() => void`.',
    ],
    technicalConstraints: [
      'Zero classes or global variables — use pure closures.',
      'External writes to properties returned or omitted must never bypass `setState`.',
      'Unsubscribing during or before `setState` must stop future callbacks cleanly.',
    ],
    expectedBehavior: [
      {
        scenario: 'store.setState({ count: 1 })',
        result: 'Merges patch into new object ref and notifies active subscribers with (next, prev).',
      },
      {
        scenario: 'store.setState((prev) => ({ count: prev.count + 1 }))',
        result: 'Evaluates updater using latest private state.',
      },
      {
        scenario: 'const unsub = store.subscribe(fn); unsub();',
        result: 'Removes listener so subsequent updates no longer invoke fn.',
      },
    ],
    starterCode: `function createStore(initialState) {
  // Encapsulate private state and subscriber Set via closures
  return {
    getState() {},
    setState(partialOrUpdater) {},
    subscribe(listener) { return () => {}; },
  };
}`,
    testCases: [
      {
        id: 'rw-store-1',
        description: 'initializes state and merges object & updater patches cleanly',
        assertionCode: `
          const store = createStore({ count: 0, user: "Ada" });
          assert.deepEqual(store.getState(), { count: 0, user: "Ada" });
          store.setState({ count: 5 });
          assert.deepEqual(store.getState(), { count: 5, user: "Ada" });
          store.setState((prev) => ({ count: prev.count + 2 }));
          assert.deepEqual(store.getState(), { count: 7, user: "Ada" });
        `,
      },
      {
        id: 'rw-store-2',
        description: 'creates fresh root references and notifies/unsubscribes listeners',
        assertionCode: `
          const store = createStore({ n: 1 });
          const s0 = store.getState();
          const log = [];
          const unsub = store.subscribe((next, prev) => log.push([next.n, prev.n]));
          store.setState({ n: 2 });
          assert.notEqual(store.getState(), s0);
          unsub();
          store.setState({ n: 3 });
          assert.deepEqual(log, [[2, 1]]);
        `,
      },
    ],
    additionalImprovements: [
      'Skip notifying subscribers if every updated key equals existing `state[key]` via `Object.is`.',
      'Add `select(selectorFn, listener)` so UI components only trigger when their selected slice changes.',
    ],
    extensionTasks: [
      'Implement `reset()` returning state back to an isolated clone of `initialState`.',
      'Add middleware hook support like `logger` intercepting transitions before notifications.',
    ],
  },
  {
    id: 'rw-deep-clone-utility',
    title: 'Cycle-Safe Deep Clone Utility (with Documented Boundaries)',
    difficulty: 'intermediate',
    relatedTopicIds: [
      'week-1/deep-copy-structured-clone',
      'week-1/shallow-copy',
      'week-1/primitive-vs-reference',
    ],
    realWorldProblem:
      'Form draft modals, Redux undo stacks, and server-payload sanitizers frequently need isolated deep clones of nested objects containing `Date`, `RegExp`, `Map`, `Set`, and circular references without JSON data loss.',
    whyUseful:
      'Teaches exact boundaries between cloneable value graphs vs executable functions and prepares you to audit third-party clone helpers.',
    functionalRequirements: [
      'Handle all primitives including `null`, `undefined`, numbers, strings, booleans.',
      'Deep-clone `Array`, plain objects, `Date`, `RegExp`, `Map`, and `Set`.',
      'Preserve circular references and shared object DAG topology using `WeakMap`.',
      'Throw explicit `TypeError` when encountering executable functions anywhere in the graph.',
    ],
    technicalConstraints: [
      'Do NOT call global `structuredClone` — implement traversal explicitly.',
      'Handle cycles without stack overflow.',
    ],
    expectedBehavior: [
      {
        scenario: 'deepClone(circularNode)',
        result: 'Returns distinct clone where cloned.self === cloned and cloned.self !== circularNode.',
      },
      {
        scenario: 'deepClone({ d: new Date(100), s: new Set([1, 2]) })',
        result: 'Clones independent Date and Set instances preserving exact contents.',
      },
      {
        scenario: 'deepClone({ cb: () => {} })',
        result: 'Throws TypeError cleanly rather than silently omitting callback.',
      },
    ],
    starterCode: `function deepClone(value, seen = new WeakMap()) {
  // Handle primitives, functions (throw TypeError), built-ins, cycles, and nested objects
  return value;
}`,
    testCases: [
      {
        id: 'rw-clone-1',
        description: 'deep clones nested objects, arrays, Date, RegExp, Map, and Set',
        assertionCode: `
          const src = {
            arr: [{ x: 1 }],
            d: new Date(12345),
            rx: /test/gi,
            m: new Map([["a", { v: 2 }]]),
            s: new Set(["u1"]),
          };
          const copy = deepClone(src);
          copy.arr[0].x = 99;
          copy.m.get("a").v = 88;
          assert.equal(src.arr[0].x, 1);
          assert.equal(src.m.get("a").v, 2);
          assert.equal(copy.d instanceof Date, true);
          assert.equal(copy.d.getTime(), 12345);
          assert.equal(copy.rx instanceof RegExp, true);
          assert.equal(copy.rx.flags, "gi");
          assert.equal(copy.s.has("u1"), true);
          assert.notEqual(copy.s, src.s);
        `,
      },
      {
        id: 'rw-clone-2',
        description: 'handles circular graphs and rejects functions with TypeError',
        assertionCode: `
          const node = { name: "root" };
          node.self = node;
          const c = deepClone(node);
          assert.equal(c.self === c, true);
          assert.equal(c.self === node, false);
          assert.throws(() => deepClone({ run: () => 1 }));
        `,
      },
    ],
    additionalImprovements: [
      'Support enumerable Symbol keys via `Object.getOwnPropertySymbols`.',
      'Preserve custom prototype descriptors using `Object.create(Object.getPrototypeOf(obj))`.',
    ],
    extensionTasks: [
      'Document which objects remain uncloneable in browsers (DOM nodes, closures, WeakMap).',
      'Benchmark `deepClone` against native `structuredClone` on 1,000-node nested JSON.',
    ],
  },
  {
    id: 'rw-custom-event-emitter',
    title: 'Production Pub/Sub Event Emitter',
    difficulty: 'intermediate',
    relatedTopicIds: [
      'week-1/closures-lexical-env',
      'week-1/callbacks-hof',
      'week-1/garbage-collection',
    ],
    realWorldProblem:
      'Decoupled frontend modules (toast notifications, WebSocket clients, auth expiration listeners) broadcast domain events without tight circular imports or leaking listener memory.',
    whyUseful:
      'Understanding pub/sub emitter internals prevents dangling event listener memory leaks and mid-emit mutation bugs.',
    functionalRequirements: [
      '`on(eventName, listener)` registers listener and returns an `unsubscribe()` cleanup function.',
      '`once(eventName, listener)` registers a listener removed automatically right before/when its first event fires.',
      '`emit(eventName, ...args)` invokes all matching listeners synchronously and returns listener count invoked.',
      '`off(eventName, listener)` explicitly removes listener cleanly (even if wrapped by `once`).',
    ],
    technicalConstraints: [
      'Snapshot listeners during `emit` so listeners calling `off()` or `once()` during dispatch do not skip neighboring listeners.',
      'Delete empty event buckets from internal `Map` to keep GC clean.',
    ],
    expectedBehavior: [
      {
        scenario: 'emitter.once("auth", cb); emitter.emit("auth", user); emitter.emit("auth", user);',
        result: 'Invokes cb exactly once.',
      },
      {
        scenario: 'Listener calls unsub() inside emit',
        result: 'Subsequent listeners queued for the current emit still run reliably.',
      },
    ],
    starterCode: `function createEventEmitter() {
  // Use a private Map<string, Set<Function>> inside closure
  return {
    on(eventName, listener) { return () => {}; },
    once(eventName, listener) { return () => {}; },
    off(eventName, listener) {},
    emit(eventName, ...args) { return 0; },
    listenerCount(eventName) { return 0; },
  };
}`,
    testCases: [
      {
        id: 'rw-emitter-1',
        description: 'registers on/once, passes multiple args cleanly, and cleans up once hooks',
        assertionCode: `
          const bus = createEventEmitter();
          const seen = [];
          const off = bus.on("msg", (a, b) => seen.push(a + ":" + b));
          let onceRuns = 0;
          bus.once("msg", (a) => { onceRuns += 1; seen.push("once-" + a); });
          assert.equal(bus.emit("msg", "hi", 1), 2);
          assert.equal(bus.emit("msg", "yo", 2), 1);
          assert.equal(onceRuns, 1);
          assert.deepEqual(seen, ["hi:1", "once-hi", "yo:2"]);
          off();
          assert.equal(bus.listenerCount("msg"), 0);
        `,
      },
      {
        id: 'rw-emitter-2',
        description: 'supports off() cancelling a once() listener before firing',
        assertionCode: `
          const bus = createEventEmitter();
          let fired = false;
          const handler = () => { fired = true; };
          bus.once("save", handler);
          bus.off("save", handler);
          assert.equal(bus.emit("save"), 0);
          assert.equal(fired, false);
        `,
      },
    ],
    additionalImprovements: [
      'Add `removeAllListeners(eventName?)` for component teardown suites.',
      'Guard against listener recursion storms or throw/collect listener errors via `error` channel.',
    ],
    extensionTasks: [
      'Implement wildcard `"*"` subscription observing every emitted event.',
      'Build a tiny UI debug overlay printing active `listenerCount` per channel.',
    ],
  },
  {
    id: 'rw-memoize-utility',
    title: 'Bounded LRU Memoization Utility',
    difficulty: 'advanced',
    relatedTopicIds: [
      'week-1/closures-lexical-env',
      'week-1/garbage-collection',
      'week-1/pure-functions-side-effects',
    ],
    realWorldProblem:
      'Expensive selectors, price engines, or Markdown parsers waste CPU recalculating unchanged inputs—yet naive `const cache = {}` caches leak megabytes over long browser sessions and collide on multi-arg calls.',
    whyUseful:
      'Combines closures, `Map` insertion-order LRU eviction, falsy-safe cache hits, and bounded memory discipline.',
    functionalRequirements: [
      '`memoize(fn, { maxSize = 50, keyResolver } = {})` wraps `fn`.',
      'Default key resolver joins primitives/JSON cleanly; custom `keyResolver(...args)` overrides key generation.',
      'Preserve falsy return values (`0`, `false`, `""`, `undefined`, `null`) cleanly via `cache.has(key)`.',
      'When cache reaches `maxSize`, evict the least-recently-used key (`get` refreshes key recency!).',
      'Expose `.clear()` and `.size()` helper methods on the returned memoized function.',
    ],
    technicalConstraints: [
      'Bounded cache size must strictly enforce `memoized.size() <= maxSize`.',
      'Preserve original `this` when attached as a method.',
    ],
    expectedBehavior: [
      {
        scenario: 'memoized(2); memoized(2);',
        result: 'Calls underlying fn once and returns cached value on hit.',
      },
      {
        scenario: 'maxSize = 2: call A, B, touch A, then call C',
        result: 'Evicts B (least recently used) and retains A and C.',
      },
    ],
    starterCode: `function memoize(fn, options = {}) {
  // Implement bounded LRU memoized wrapper with .size() and .clear()
  function memoized(...args) {}
  memoized.size = () => 0;
  memoized.clear = () => {};
  return memoized;
}`,
    testCases: [
      {
        id: 'rw-memo-1',
        description: 'caches falsy values and custom multi-argument keys accurately',
        assertionCode: `
          let calls = 0;
          const sumZero = memoize((a, b) => {
            calls += 1;
            return a - b;
          }, { keyResolver: (a, b) => a + "|" + b });
          assert.equal(sumZero(5, 5), 0);
          assert.equal(sumZero(5, 5), 0);
          assert.equal(calls, 1);
          sumZero.clear();
          assert.equal(sumZero.size(), 0);
          assert.equal(sumZero(5, 5), 0);
          assert.equal(calls, 2);
        `,
      },
      {
        id: 'rw-memo-2',
        description: 'enforces LRU eviction refreshing recently read entries',
        assertionCode: `
          let runs = 0;
          const square = memoize((n) => { runs += 1; return n * n; }, { maxSize: 2 });
          assert.equal(square(2), 4);
          assert.equal(square(3), 9);
          assert.equal(square(2), 4); // Refresh 2 -> 3 is LRU!
          assert.equal(square(4), 16); // Should evict 3, keep 2 and 4
          assert.equal(square.size(), 2);
          assert.equal(square(2), 4); // Cache hit -> runs still 3
          assert.equal(runs, 3);
          assert.equal(square(3), 9); // Recomputed -> runs = 4
          assert.equal(runs, 4);
        `,
      },
    ],
    additionalImprovements: [
      'Add optional `ttlMs` expiration timestamp metadata per cached entry.',
      'Add `.has(...args)` and `.delete(...args)` manual cache invalidation hooks.',
    ],
    extensionTasks: [
      'Add cache hit/miss counter telemetry `.stats()` returning `{ hits, misses }`.',
      'Experiment with `WeakMap` variant specifically for single-object weak caching.',
    ],
  },
  {
    id: 'rw-data-transform-pipeline',
    title: 'Configurable Record Transformation Pipeline',
    difficulty: 'beginner',
    relatedTopicIds: [
      'week-1/pure-functions-side-effects',
      'week-1/function-composition',
      'week-1/shallow-copy',
    ],
    realWorldProblem:
      'CSV imports, telemetry batch jobs, and API response adapters transform raw array records through customizable filter rules, pure normalizers, and grouped outputs without mutating incoming payloads.',
    whyUseful:
      'Separates pure business transforms from transport layers so complex batch pipelines stay testable and composable.',
    functionalRequirements: [
      '`runRecordPipeline(records, config)` takes array of user/order records and `{ minScore?, normalizeName?, tagMapper? }`.',
      'Filter out inactive records (`record.active === true`) and enforce optional `minScore`.',
      'Return NEW record objects (`fullName` trimmed, optional `tags` mapped cleanly) without mutating any original record object.',
      'Return `{ processed: ProcessedRecord[], rejectedCount: number }`.',
    ],
    technicalConstraints: [
      'Zero mutations to caller `records` array or element objects.',
      'Handle empty input arrays cleanly.',
    ],
    expectedBehavior: [
      {
        scenario: 'Inactive records or scores < minScore',
        result: 'Omitted from processed array and counted accurately in rejectedCount.',
      },
    ],
    starterCode: `function runRecordPipeline(records, config = {}) {
  // Return { processed, rejectedCount } cleanly without mutating records
}`,
    testCases: [
      {
        id: 'rw-pipe-1',
        description: 'filters, normalizes cleanly, and reports rejectedCount',
        assertionCode: `
          const input = [
            { id: 1, name: "  ada  ", active: true, score: 90 },
            { id: 2, name: "bob", active: false, score: 95 },
            { id: 3, name: "lin", active: true, score: 40 },
          ];
          const out = runRecordPipeline(input, { minScore: 50, normalizeName: true });
          assert.deepEqual(out.processed, [
            { id: 1, name: "Ada", active: true, score: 90 },
          ]);
          assert.equal(out.rejectedCount, 2);
          assert.equal(input[0].name, "  ada  ");
        `,
      },
      {
        id: 'rw-pipe-2',
        description: 'applies custom mapper without mutating source objects',
        assertionCode: `
          const res = runRecordPipeline(
            [{ id: 1, name: "kai", active: true, score: 80 }],
            { mapRecord: (r) => ({ ...r, tier: "gold" }) }
          );
          assert.deepEqual(res, {
            processed: [{ id: 1, name: "kai", active: true, score: 80, tier: "gold" }],
            rejectedCount: 0,
          });
        `,
      },
    ],
    additionalImprovements: [
      'Collect validation rejection reasons per record (`rejectedReasons`) for audit logs.',
      'Add sorting comparator option via pure copy `[...processed].sort(compare)`.',
    ],
    extensionTasks: [
      'Allow passing an arbitrary array of pure plugin transform steps.',
      'Return summary stats `{ totalProcessed, averageScore }` alongside `processed`.',
    ],
  },
  {
    id: 'rw-function-composition-kit',
    title: 'Reusable Function Composition & Currying Toolkit',
    difficulty: 'intermediate',
    relatedTopicIds: [
      'week-1/function-composition',
      'week-1/currying-partial-application',
      'week-1/function-forms',
    ],
    realWorldProblem:
      'Functional codebases avoid repetitive glue wrappers by pairing small reusable data-last utilities with `pipe`, `compose`, and explicit-arity `curryN`.',
    whyUseful:
      'Building `pipe`, `compose`, and `curryN` from first principles anchors how variadic arguments, closures, and `.reduce` work together.',
    functionalRequirements: [
      '`pipe(...fns)` executes left-to-right (supporting multi-arg initial call `fns[0](...args)`, identity on empty `pipe()`).',
      '`compose(...fns)` executes right-to-left (supporting multi-arg rightmost function, identity on empty `compose()`).',
      '`curryN(arity, fn)` accumulates args safely across partial calls without mutating shared branch arrays.',
      'Validate every element passed to `pipe` / `compose` is a function (throw `TypeError` upfront).',
    ],
    technicalConstraints: [
      'Branched curried invocations must stay 100% independent.',
    ],
    expectedBehavior: [
      {
        scenario: 'pipe((a, b) => a + b, x => x * 10)(2, 3)',
        result: 'Returns 50 cleanly.',
      },
      {
        scenario: 'curryN(3, (...xs) => xs.join("-"))(1)(2, 3)',
        result: 'Returns "1-2-3".',
      },
    ],
    starterCode: `function pipe(...fns) {}
function compose(...fns) {}
function curryN(arity, fn) {}`,
    testCases: [
      {
        id: 'rw-kit-1',
        description: 'runs pipe (L->R) and compose (R->L) with multi-arg entry and validation',
        assertionCode: `
          const add = (a, b) => a + b;
          const dbl = (n) => n * 2;
          const str = (n) => "#" + n;
          assert.equal(pipe(add, dbl, str)(3, 4), "#14");
          assert.equal(compose(str, dbl, add)(3, 4), "#14");
          assert.equal(pipe()("same"), "same");
          assert.throws(() => pipe(dbl, 123));
        `,
      },
      {
        id: 'rw-kit-2',
        description: 'curries functions reliably without mutating branch args',
        assertionCode: `
          const fn = curryN(3, (...xs) => xs.reduce((a, b) => a + b, 0));
          const base = fn(10);
          assert.equal(base(1, 2), 13);
          assert.equal(base(5)(5), 20);
        `,
      },
    ],
    additionalImprovements: [
      'Add `pipeWithErrors` (Result/Either short-circuiting on error objects).',
      'Preserve `this` context when `curryN` wraps object methods.',
    ],
    extensionTasks: [
      'Implement `tap(fn)` helper for inspecting mid-pipeline values.',
      'Implement `partial(fn, ...fixedArgs)` and compare against `curryN`.',
    ],
  },
  {
    id: 'rw-custom-array-library',
    title: 'Zero-Builtin Functional Array Utility Library',
    difficulty: 'beginner',
    relatedTopicIds: [
      'week-1/callbacks-hof',
      'week-1/pass-by-value',
      'week-1/object-references-mutation',
    ],
    realWorldProblem:
      'Polyfills and utility suites implement `.map`, `.filter`, `.reduce`, and `.chunk` cleanly without delegating to native methods, revealing exact spec semantics around empty arrays and indices.',
    whyUseful:
      'Demystifies JavaScript Array HOFs and guards common interview edge cases like missing initial accumulator in `reduceList`.',
    functionalRequirements: [
      '`mapList(arr, fn)` calls `fn(item, index, arr)` and returns new mapped array.',
      '`filterList(arr, pred)` calls `pred(item, index, arr)` and returns matching items in new array.',
      '`reduceList(arr, fn, initialValue)` supports explicit `initialValue`, throws `TypeError` on empty array without seed, and starts from `arr[0]` at index `1` when seed omitted.',
      '`chunkList(arr, size)` splits `arr` into subarrays of length `size` (throw `RangeError` if `size <= 0`).',
    ],
    technicalConstraints: [
      'Do NOT use native `.map`, `.filter`, `.reduce`, `.forEach`, or mutating array methods on caller `arr`.',
    ],
    expectedBehavior: [
      {
        scenario: 'reduceList([], (a, b) => a + b)',
        result: 'Throws TypeError matching ECMAScript Array.prototype.reduce spec.',
      },
      {
        scenario: 'chunkList([1, 2, 3, 4, 5], 2)',
        result: 'Returns [[1, 2], [3, 4], [5]].',
      },
    ],
    starterCode: `function mapList(arr, fn) {}
function filterList(arr, pred) {}
function reduceList(arr, fn, initialValue) {}
function chunkList(arr, size) {}`,
    testCases: [
      {
        id: 'rw-arr-1',
        description: 'implements mapList and filterList passing (item, index, arr)',
        assertionCode: `
          const nums = [10, 20, 30];
          assert.deepEqual(mapList(nums, (v, i) => v + i), [10, 21, 32]);
          assert.deepEqual(filterList(nums, (v, i) => v > 10 && i < 2), [20]);
          assert.deepEqual(nums, [10, 20, 30]);
        `,
      },
      {
        id: 'rw-arr-2',
        description: 'handles seeded/unseeded reduceList and chunkList validation cleanly',
        assertionCode: `
          assert.equal(reduceList([1, 2, 3], (a, b) => a + b, 10), 16);
          assert.equal(reduceList([2, 3, 4], (a, b) => a + b), 9);
          assert.throws(() => reduceList([], (a, b) => a + b));
          assert.deepEqual(chunkList([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
          assert.throws(() => chunkList([1, 2], 0));
        `,
      },
    ],
    additionalImprovements: [
      'Implement `uniqueBy(arr, keyFn)` preserving insertion order with a `Set`.',
      'Implement `flattenOne(arr)` removing one nesting layer immutably.',
    ],
    extensionTasks: [
      'Implement `partitionList(arr, pred)` returning `[passList, failList]` in a single pass.',
      'Compare loop performance against chained `.map().filter()` on 50,000 items.',
    ],
  },
];

export function getRealWorldProjectsForTopic(
  topicId: string
): RealWorldProjectDefinition[] {
  return WEEK_1_REAL_WORLD_PROJECTS.filter((p) =>
    p.relatedTopicIds.includes(topicId)
  );
}
