import type { PracticeQuestion } from '@/content/types';

export const garbageCollectionQuestions: PracticeQuestion[] = [
  {
    id: 'gc-q1',
    topicId: 'week-1/garbage-collection',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'reachability-core',
    learningObjective: 'State JavaScript’s primary rule for deciding when memory can be reclaimed',
    prompt:
      'How does the JavaScript Garbage Collector determine whether an object in the Heap can be safely freed?',
    explanation:
      'Modern JS engines use Mark-and-Sweep reachability: any object reachable along a chain of references starting from GC roots (Global scope, active Call Stack frames) stays alive; unreachable objects are collected.',
    hints: ['Does setting ONE variable to `null` always delete the object if another reference still points to it?'],
    options: [
      'Reachability from GC roots (Global environment and active Call Stack frames)',
      'Whether `delete obj.prop` was called manually by the developer',
      'Counting seconds since the object was allocated (fixed 10s TTL)',
      'Only objects declared with `let` can be garbage-collected; `const` lives forever',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Mark-and-Sweep walks every edge from roots and reclaims unreachable islands.',
      '`delete` removes a property key from an object; it does not free Heap objects unless that drops the last path.',
      'JS objects have no time-to-live expiration.',
      'Once a block or stack frame exits, its `const` and `let` references drop equally.',
    ],
  },
  {
    id: 'gc-q2',
    topicId: 'week-1/garbage-collection',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'mark-and-sweep-cycles',
    learningObjective: 'Explain why Mark-and-Sweep handles isolated circular references cleanly',
    prompt:
      'Two objects `nodeA` and `nodeB` point to each other (`nodeA.next = nodeB; nodeB.prev = nodeA;`) inside a function that has already returned and left no outer pointers. Can Mark-and-Sweep collect them?',
    explanation:
      'Yes! Unlike naive reference-counting (which keeps cycles alive at refcount = 1), Mark-and-Sweep marks reachable objects from GC roots; since no root reaches `nodeA` or `nodeB`, the entire cyclic island is reclaimed.',
    hints: ['Contrast simple reference counting vs root-based Mark-and-Sweep tracing.'],
    options: [
      'Yes — neither object is reachable from any root, so Mark-and-Sweep sweeps the entire cyclic island',
      'No — circular references permanently leak memory in modern V8',
      'Only `nodeA` gets freed while `nodeB` stays alive forever',
      'Only when strict mode converts cycles to `WeakMap`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: cyclic islands unreachable from roots are ignored during the Mark pass and reclaimed during Sweep.',
      'Naive ref-counting struggled with cycles decades ago; Mark-and-Sweep solves cycles natively.',
      'Neither object is reachable, so both collect together.',
      'Strict mode does not convert objects to `WeakMap`.',
    ],
  },
  {
    id: 'gc-q3',
    topicId: 'week-1/garbage-collection',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'gc-roots-examples',
    learningObjective: 'Identify actual Garbage Collection roots in a browser JS runtime',
    prompt:
      'Which combination consists entirely of Garbage Collection roots (starting points treated as always reachable)?',
    explanation:
      'GC roots include active Call Stack frames (parameters & locals), the Global environment (`window` / `globalThis`), active ES module environments, and registered event/timer callbacks held by browser Web APIs.',
    hints: ['Think: what anchors objects even when no local function holds them?'],
    options: [
      'Active Call Stack frames, Global/Module bindings, and registered active timer/DOM event callbacks',
      'Only `WeakMap` and `WeakSet` keys',
      'Cleared `local` variables inside already-popped stack frames',
      'Objects passed through `JSON.stringify` earlier',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: anything reachable from the Call Stack, Globals/Modules, or active registered host listeners stays alive.',
      'Weak collections hold *weak* references explicitly so they do NOT count as strong GC roots!',
      'Popped frames disappear (unless kept alive by a reachable closure).',
      'Serialization does not turn values into GC roots.',
    ],
  },
  {
    id: 'gc-q4',
    topicId: 'week-1/garbage-collection',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'closure-shared-scope-retention',
    learningObjective: 'Recognize how a long-lived closure can retain an enclosing Lexical Environment',
    prompt:
      '`setup()` allocates a huge 50MB `rawData` array AND a small `tag = "v1"` string, then returns ONLY `() => tag` and stores it globally. Why might engines keep memory alive unless carefully scoped?',
    explanation:
      'All sibling closures inside the same outer Lexical Environment share that outer scope context; depending on engine scope optimization (or if an inner closure or sibling closure retains `rawData`), long-lived closures keep shared outer environment slots reachable.',
    hints: ['Remember what closures point to via their hidden `[[Environment]]` reference.'],
    options: [
      'Returned long-lived closures retain a reference to their enclosing Lexical Environment; keeping sibling closures or unseparated scopes prevents dead data from dropping cleanly',
      'Every returned function secretly copies the entire Heap into local storage',
      '`const` strings like `"v1"` weigh 50MB',
      'Arrow functions disable garbage collection globally',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: extract large temporary buffers into inner helper scopes or clear references (`rawData = null`) after setup instead of leaving them alive in shared closure scopes.',
      'Closures retain environment links, not whole Heap dumps.',
      '`"v1"` is tiny; any shared retained slot from `setup` is what hurts.',
      'Arrow functions follow normal GC rules.',
    ],
  },
  {
    id: 'gc-q5',
    topicId: 'week-1/garbage-collection',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'weakmap-vs-map-gc',
    learningObjective: 'Choose `WeakMap` over `Map` for metadata attached to transient DOM/object lifetimes',
    prompt:
      'You cache computed layout metadata keyed by DOM element objects (`cache.set(domNode, meta)`). Later, a modal removes `domNode` from the document and drops JS variables holding `domNode`. Comparing `new Map()` vs `new WeakMap()`, what happens?',
    explanation:
      'A regular `Map` keeps an internal strong reference array to every inserted key (`domNode`), keeping the detached DOM subtree trapped in memory forever. `WeakMap` holds object keys weakly so once `domNode` loses all other strong roots, both key and entry collect automatically!',
    hints: ['Why is `WeakMap` specifically non-iterable (has no `.keys()` or `.size`)?'],
    options: [
      '`Map` holds a strong reference pinning `domNode` in memory permanently; `WeakMap` lets GC reclaim both `domNode` and `meta` once `domNode` has no other roots',
      '`WeakMap` auto-deletes keys every 50ms even while still on screen',
      '`Map` weakens references automatically when `.delete()` isn’t called',
      'Both behave identically once the variable `domNode = null` runs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `WeakMap` allows attaching metadata to objects without causing memory leaks when those objects leave the DOM/app.',
      '`WeakMap` never drops reachable keys—only unreachable keys.',
      'Strong `Map` references stay alive until `.delete(key)` or `.clear()` is explicitly invoked.',
      'Clearing local `domNode = null` does NOT free it while `Map` still stores `domNode` internally.',
    ],
  },
  {
    id: 'gc-q6',
    topicId: 'week-1/garbage-collection',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'forgotten-event-listener-leak',
    learningObjective: 'Diagnose memory leaks caused by uncleaned `window` / EventBus listeners in SPAs',
    prompt:
      'Users switching between tabs in a single-page dashboard complain browser RAM climbs from 120MB to 1.4GB over 20 minutes. Profiling shows removed chart components and their 4MB datasets are still retained via `window.addEventListener("resize", handleResize)`. What happened?',
    explanation:
      'Global `window` is a permanent GC root. Each mounted chart registered `handleResize`, whose closure points back to the component state and 4MB dataset. Unmounting removed the DOM view without calling `removeEventListener`, pinning every old dataset alive!',
    hints: ['Trace the path from GC root `window` -> listener callback -> component closure -> 4MB data.'],
    options: [
      '`window` (a GC root) kept holding `handleResize` closures, retaining every unmounted chart dataset until `removeEventListener` runs on cleanup',
      'Charts forgot to run `delete chart.data` on properties',
      'Circular `parent/child` objects inside the chart defeated V8 Mark-and-Sweep',
      '`const` arrays inside chart factories never collect',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: pairing every `addEventListener` / `setInterval` / `subscribe` with cleanup (`removeEventListener` / `clearInterval` / `unsubscribe`) breaks the root edge.',
      '`delete` is unrelated to GC root reachability.',
      'Mark-and-Sweep collects isolated cycles easily; the active root edge on `window` kept them pinned.',
      '`const` bindings collect immediately when their enclosing scope becomes unreachable.',
    ],
  },
  {
    id: 'gc-q7',
    topicId: 'week-1/garbage-collection',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'unbounded-cache-vs-lru',
    learningObjective: 'Recognize unbounded global `Map` caches as logical memory leaks',
    prompt:
      'A search box caches API results forever in `const searchCache = new Map();`. Even though JavaScript runs Mark-and-Sweep normally, server/client memory grows monotonically until the tab crashes. Why isn’t GC freeing old query responses?',
    explanation:
      'GC cannot distinguish "useful cache" from "stale abandoned cache"—everything stored in module-level `searchCache` stays directly reachable from the module root forever unless evicted (e.g., LRU cap, TTL, or `WeakMap` where appropriate).',
    hints: ['Is anything unreachable inside `searchCache`, or is it still strongly reachable?'],
    options: [
      'Every cached entry stays strongly reachable from the module-level `searchCache` root; GC only frees *unreachable* memory, so an unbounded cache needs size/LRU eviction',
      'V8 ignores `Map` instances during garbage collection',
      'Search query strings leak outside the Heap into stack frames',
      '`new Map()` throws off garbage collection frequency',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: technically "reachable but unneeded" objects are classic JS memory leaks requiring explicit eviction/bounding.',
      'Unreachable `Map` objects collect normally; reachable ones stay alive.',
      'Strings live in Heap/StringTable and collect cleanly when unreachable from roots.',
      'No—the cache root itself deliberately kept every value reachable.',
    ],
  },
  {
    id: 'gc-q8',
    topicId: 'week-1/garbage-collection',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'nulling-one-alias-keeps-object',
    learningObjective: 'Verify nulling one variable does not drop an object with a remaining root pointer',
    prompt: 'What is logged after setting `a = null`?',
    codeSnippet: `let a = { role: "editor" };
let b = a;
a = null;
console.log(a, b?.role);`,
    explanation:
      'Setting `a = null` removes only edge `a -> HeapObj`. Root edge `b -> HeapObj` remains active, so `{ role: "editor" }` stays reachable via `b`.',
    hints: ['How many strong edges still reach `{ role: "editor" }` after line 3?'],
    options: ['null editor', 'null undefined', 'editor editor', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `a` holds `null`, while `b` still anchors the object (`"editor"`).',
      '`b = a` copied the reference pointer independently of variable `a`.',
      '`a` itself was reassigned to `null`.',
      'Optional chaining `b?.role` safely accesses `"editor"`.',
    ],
    executionSequence: [
      '`a` points to Heap#1 `{ role: "editor" }`.',
      '`b = a` adds a second root reference to Heap#1.',
      '`a = null` deletes reference `a` only; `b` still reaches Heap#1.',
      'Logs `null` and `"editor"`.',
    ],
  },
  {
    id: 'gc-q9',
    topicId: 'week-1/garbage-collection',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'weakref-or-last-root',
    learningObjective: 'Trace reference survival when reassigning container links',
    prompt: 'Follow which objects stay reachable from `root` at the final line. What logs?',
    codeSnippet: `let root = {
  child: { id: 1, next: { id: 2 } },
};
const kept = root.child.next;
root.child = null;
console.log(root.child, kept.id);`,
    explanation:
      'Setting `root.child = null` makes `{ id: 1 }` unreachable (collectible!), EXCEPT `{ id: 2 }` remains directly anchored by `kept`, so `kept.id` logs `2`.',
    hints: ['Trace separately from `root` and from `kept`. Which nodes stay reachable?'],
    options: ['null 2', 'null undefined', '1 2', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `{ id: 1 }` becomes unreachable for GC, while `{ id: 2 }` survives via `kept`.',
      '`kept` holds a direct reference to `{ id: 2 }`.',
      '`root.child` was set to `null`.',
      'No error occurs.',
    ],
    executionSequence: [
      '`root.child -> Node1 -> Node2`.',
      '`kept` adds a root reference directly to `Node2`.',
      '`root.child = null` isolates `Node1` (collectible), while `Node2` stays alive via `kept`.',
      'Logs `null` and `2`.',
    ],
  },
  {
    id: 'gc-q10',
    topicId: 'week-1/garbage-collection',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'closure-retains-state-after-return',
    learningObjective: 'Recognize how returned closures prevent enclosed objects from collecting',
    prompt: 'Even though `setupSession()` returned and popped off the Call Stack, what prints?',
    codeSnippet: `function setupSession() {
  const session = { user: "Kai", count: 1 };
  return () => ++session.count;
}
const tick = setupSession();
console.log(tick(), tick());`,
    explanation:
      'Returning the arrow closure keeps `setupSession`’s Lexical Environment (and `session` object) reachable via `tick`, so `session.count` survives and increments `2`, `3`.',
    hints: ['Check whether `session` became unreachable when `setupSession()` returned.'],
    options: ['2 3', '2 2', 'undefined undefined', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `tick` stays reachable from Global scope, keeping `session` alive in the Heap across both calls.',
      'Both calls mutate the single preserved `session.count`.',
      'Closures preserve closed-over heap references until `tick` itself becomes unreachable.',
      '`session` lives safely inside the retained closure environment.',
    ],
    executionSequence: [
      '`setupSession()` allocates `session = { user: "Kai", count: 1 }`.',
      'Returns closure `tick` referencing that Lexical Environment.',
      'Stack frame pops, but `tick` retains `session`.',
      'First `tick()` -> `2`; second `tick()` -> `3`.',
    ],
  },
  {
    id: 'gc-q11',
    topicId: 'week-1/garbage-collection',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'timer-cleanup-stops-run',
    learningObjective: 'Trace how clearing a callback breaks scheduled root retention',
    prompt: 'What does this simulated subscriber/unsubscribe snippet print?',
    codeSnippet: `function createBus() {
  const listeners = new Set();
  return {
    on(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    size() {
      return listeners.size;
    },
  };
}
const bus = createBus();
const off = bus.on(() => "payload");
console.log(bus.size());
off();
console.log(bus.size());`,
    explanation:
      'Calling `off()` deletes the listener closure from `listeners` (`Set`), dropping the final root edge so the closure and anything it captured can be garbage-collected cleanly (`1`, then `0`).',
    hints: ['Track `listeners.size` before and after calling `off()`.'],
    options: ['1 then 0', '1 then 1', '0 then 0', '2 then 1'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: returning an unsubscribe cleanup function removes the strong reference from `listeners`.',
      '`off()` invokes `listeners.delete(fn)`.',
      '`bus.on(...)` added 1 listener before the first `console.log`.',
      'Only one listener was added.',
    ],
    executionSequence: [
      '`bus.on` inserts the callback into `listeners` (`size === 1`).',
      'Logs `1`.',
      '`off()` deletes the callback from `listeners`, enabling GC reclamation (`size === 0`).',
      'Logs `0`.',
    ],
  },
  {
    id: 'gc-q12',
    topicId: 'week-1/garbage-collection',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'interval-leak-diagnosis',
    learningObjective: 'Spot an uncleaned `setInterval` pinning temporary heavy buffers forever',
    prompt:
      'Why does calling `startMetrics(bigBuffer)` 50 times in a single-page app never release any of the 50 `bigBuffer` allocations even after users close the widget?',
    codeSnippet: `function startMetrics(bigBuffer) {
  setInterval(() => {
    reportSize(bigBuffer.length);
  }, 5000);
}`,
    explanation:
      'No timer ID is stored or passed to `clearInterval(id)`. While the interval remains active inside the browser host, its callback closure keeps holding `bigBuffer` reachable forever.',
    hints: ['How does the browser timer registry interact with GC reachability?'],
    options: [
      'Active `setInterval` keeps its callback reachable from browser timer roots forever until `clearInterval(id)` is called',
      '`bigBuffer.length` copies the whole buffer globally',
      'Intervals pause Mark-and-Sweep completely',
      'Functions named `startMetrics` disable GC',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: return `() => clearInterval(id)` so cleanup unregisters the timer and frees `bigBuffer`.',
      '`.length` reads a number; the closure holding `bigBuffer` itself pins the buffer.',
      'Mark-and-Sweep still runs—it simply marks the active interval callback as reachable.',
      'Function names never alter GC.',
    ],
  },
  {
    id: 'gc-q13',
    topicId: 'week-1/garbage-collection',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'unsubscribe-leak-fix',
    learningObjective: 'Fix a subscriber leak so unmounted consumers drop from listener registries cleanly',
    prompt:
      '`mountTracker(bus, buffer)` registers a handler onto `bus.handlers` array, and returns a cleanup function `unmount()` that currently does nothing (`() => {}`), leaking every mounted handler and buffer! Fix `mountTracker` so calling `unmount()` removes the exact listener cleanly.',
    codeSnippet: `function mountTracker(bus, buffer) {
  const onPing = () => buffer.length;
  bus.handlers.push(onPing);
  return function unmount() {
    // Missing removal!
  };
}`,
    starterCode: `function mountTracker(bus, buffer) {
  const onPing = () => buffer.length;
  bus.handlers.push(onPing);
  return function unmount() {
    // Missing removal!
  };
}`,
    explanation:
      'Inside `unmount()`, finding and splicing `onPing` from `bus.handlers` breaks the strong root reference so `onPing` and `buffer` become collectible.',
    hints: [
      'Use `const idx = bus.handlers.indexOf(onPing); if (idx !== -1) bus.handlers.splice(idx, 1);`.',
    ],
    testCases: [
      {
        id: 'gc-fix-1',
        description: 'adds listener on mount and removes only that listener on unmount',
        assertionCode:
          'const bus = { handlers: [] }; const u1 = mountTracker(bus, [1, 2]); const u2 = mountTracker(bus, [3]); assert.equal(bus.handlers.length, 2); u1(); assert.equal(bus.handlers.length, 1); u2(); assert.equal(bus.handlers.length, 0);',
      },
      {
        id: 'gc-fix-2',
        description: 'calling unmount twice is safe and idempotent',
        assertionCode:
          'const bus = { handlers: [] }; const u1 = mountTracker(bus, [1]); u1(); u1(); assert.equal(bus.handlers.length, 0);',
      },
    ],
  },
  {
    id: 'gc-q14',
    topicId: 'week-1/garbage-collection',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'bounded-cache-fix',
    learningObjective: 'Fix an unbounded cache leak by adding bounded FIFO/LRU capacity eviction',
    prompt:
      '`createCache()` stores entries in an unbounded `Map` forever. Upgrade `createCache(maxEntries = 3)` so setting more than `maxEntries` distinct keys evicts the oldest-used/inserted key cleanly (when calling `get(key)`, refresh recency or implement simple LRU/FIFO up to `maxEntries`).',
    codeSnippet: `function createCache(maxEntries = 3) {
  const store = new Map();
  return {
    set(key, value) {
      store.set(key, value);
    },
    get(key) {
      return store.get(key);
    },
    size() {
      return store.size;
    },
  };
}`,
    starterCode: `function createCache(maxEntries = 3) {
  const store = new Map();
  return {
    set(key, value) {
      store.set(key, value);
    },
    get(key) {
      return store.get(key);
    },
    size() {
      return store.size;
    },
  };
}`,
    explanation:
      'Deleting & re-inserting updated keys and evicting `store.keys().next().value` whenever `store.size > maxEntries` caps retained memory at `O(maxEntries)`.',
    hints: [
      'In `set(key, value)`: `if (store.has(key)) store.delete(key); store.set(key, value); if (store.size > maxEntries) store.delete(store.keys().next().value);`.',
    ],
    testCases: [
      {
        id: 'gc-fix2-1',
        description: 'never exceeds maxEntries capacity',
        assertionCode:
          'const c = createCache(2); c.set("a", 1); c.set("b", 2); c.set("c", 3); assert.equal(c.size(), 2); assert.equal(c.get("a"), undefined); assert.equal(c.get("c"), 3);',
      },
      {
        id: 'gc-fix2-2',
        description: 'updates existing key without double-counting size',
        assertionCode:
          'const c = createCache(2); c.set("a", 1); c.set("a", 10); c.set("b", 2); assert.equal(c.size(), 2); assert.equal(c.get("a"), 10);',
      },
    ],
  },
  {
    id: 'gc-q15',
    topicId: 'week-1/garbage-collection',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'mark-and-sweep-sim',
    learningObjective: 'Implement Mark-and-Sweep reachability tracing from root IDs',
    prompt:
      'Implement `findUnreachableNodes(nodes, roots)` where `nodes` is `Record<string, string[]>` (mapping each Heap node ID to array of referenced child IDs) and `roots` is `string[]`. Return a sorted array of node IDs in `Object.keys(nodes)` that are NOT reachable from any root (handling cycles cleanly!).',
    requirements: [
      'Run BFS/DFS starting from `roots` (only traverse IDs that exist in `nodes`), tracking visited IDs in a `Set` so cyclic graphs terminate safely.',
      'Collect all keys in `Object.keys(nodes)` missing from the reachable `Set`.',
      'Return unreachable IDs sorted lexicographically.',
    ],
    examples: [
      {
        input: 'findUnreachableNodes({ A: ["B"], B: [], C: ["D"], D: ["C"] }, ["A"])',
        output: '["C", "D"]',
      },
    ],
    starterCode: `function findUnreachableNodes(nodes, roots) {
  // Perform Mark pass from roots, then return sorted unreachable node IDs
}`,
    explanation:
      'Notice how isolated cycle `C <-> D` is correctly identified as unreachable garbage once marked from `roots`.',
    hints: [
      'Use `const marked = new Set()` and a worklist stack initialized with `[...roots]`.',
    ],
    testCases: [
      {
        id: 'gc-code1-1',
        description: 'detects isolated cycle as unreachable while preserving root-linked chain',
        assertionCode:
          'assert.deepEqual(findUnreachableNodes({ A: ["B"], B: [], C: ["D"], D: ["C"] }, ["A"]), ["C", "D"]);',
      },
      {
        id: 'gc-code1-2',
        description: 'handles cyclic reachable graphs without infinite loops',
        assertionCode:
          'assert.deepEqual(findUnreachableNodes({ R: ["R"], X: [] }, ["R"]), ["X"]);',
      },
    ],
  },
  {
    id: 'gc-q16',
    topicId: 'week-1/garbage-collection',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'weak-metadata-memo',
    learningObjective: 'Use `WeakMap` to cache expensive object transforms without memory leaks',
    prompt:
      'Implement `createWeakTransformer(transformFn)` returning a function `run(obj)` that caches `transformFn(obj)` per object reference inside a `WeakMap` so calling `run(sameObj)` a second time returns the cached result without re-invoking `transformFn`, while never pinning dead objects in memory.',
    requirements: [
      'Use `new WeakMap()` internally.',
      'On `run(obj)`: if `cache.has(obj)`, return `cache.get(obj)`. Otherwise compute `const res = transformFn(obj)`, store `cache.set(obj, res)`, and return `res`.',
    ],
    examples: [
      {
        input: 'const fn = createWeakTransformer(o => ({ sum: o.a + o.b })); fn(obj)',
        output: 'Returns cached result on repeated calls with same object reference',
      },
    ],
    starterCode: `function createWeakTransformer(transformFn) {
  // Use WeakMap cache keyed by input object reference
}`,
    explanation:
      'Using `WeakMap` memoizes expensive computations tied to an object’s lifetime and frees cached entries automatically once callers drop `obj`.',
    hints: ['Check `cache.has(obj)` carefully so even falsy/undefined results cache cleanly!'],
    testCases: [
      {
        id: 'gc-code2-1',
        description: 'computes once per object reference and caches falsy results too',
        assertionCode:
          'let calls = 0; const fn = createWeakTransformer((o) => { calls += 1; return o.val; }); const obj = { val: 0 }; assert.equal(fn(obj), 0); assert.equal(fn(obj), 0); assert.equal(calls, 1);',
      },
      {
        id: 'gc-code2-2',
        description: 'recomputes independently for distinct object references',
        assertionCode:
          'let calls = 0; const fn = createWeakTransformer((o) => { calls += 1; return o.n * 2; }); assert.equal(fn({ n: 3 }), 6); assert.equal(fn({ n: 3 }), 6); assert.equal(calls, 2);',
      },
    ],
  },
];
