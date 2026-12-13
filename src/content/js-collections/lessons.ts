import type { TopicContentBundle } from '@/content/types';
import { jsCollectionsQuestions } from '@/content/js-collections/questions';

export const JS_COLLECTIONS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-collections/map-vs-object',
    guide: {
      sectionHeadings: {
        intro: '`Map`: Structured Key-Value Dictionaries Without String-Key Limits',
        internals: 'Any-Type Keys, `.set`/`.get`/`.size`, Zero Prototype Collisions & `Map` vs `{}`',
      },
      officialDefinition: {
        definition:
          'An ECMAScript `Map` is an ordered key-value collection holding keys of ANY type (objects, functions, numbers, `NaN`, symbols, or strings), tracking entry count directly via `.size` and preserving exact insertion order with zero inherited `Object.prototype` keys.',
        simpleExplanation:
          'Plain `{}` objects are great for fixed records (`{ id, name }`), whereas `Map` is built specifically for dynamic dictionaries: non-string keys, untrusted user keys like `"__proto__"`, and frequent adds/deletes.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Arbitrary Key Identity (`SameValueZero`)',
          explanation:
            'Unlike plain objects (which stringify `{ [obj]: 1 }` into `"[object Object]"`!), `Map` treats `1` vs `"1"`, distinct object references, and `NaN` vs `NaN` accurately.',
        },
        {
          term: '`.set()`, `.get()`, `.has()`, `.size`',
          explanation:
            'Maps MUST be accessed via methods—never `map[key]` or `map.length` (which silently access object properties on the wrapper instead!).',
        },
      ],
      basicSyntax: {
        title: 'Using `Map` Methods Safely vs Plain `{}`',
        code: `const hits = new Map();
hits.set("toString", 1); // safe! Never collides with Object.prototype!
hits.set(42, "number key");
hits.set("42", "string key");

console.log(hits.size, hits.get("toString"), hits.get(42), hits.get("42"));`,
        output: '3 1 number key string key',
        parts: [
          { token: 'hits.set("toString", 1)', meaning: 'Safe even on reserved prototype names.' },
          { token: 'hits.get(42) vs hits.get("42")', meaning: 'Numeric `42` and string `"42"` stay separate keys cleanly!' },
          { token: 'hits.size', meaning: 'O(1) instant entry count (`3`).' },
        ],
      },
      problemSolved:
        'Using plain `{}` objects as dynamic user dictionaries leaks inherited prototype methods (`dict["toString"]` is truthy!) and forces expensive `Object.keys(obj).length` allocations on every size check.',
      understanding: [
        '**When plain `{}` wins:** Static-shape entities (`{ name, email }`), config objects, and payloads immediately serialized via `JSON.stringify` (`Map` serializes to `"{}"` unless converted via `Object.fromEntries(map)`!).',
        '**When `Map` wins:** Non-string keys (DOM elements, objects), untrusted dynamic user keys, fast `.clear()` / `.delete()`, and frequent size checks.',
      ],
      howItWorks: [
        'Engines store `Map` entries in a hash table paired with an insertion-ordered backing list, comparing keys via `SameValueZero` (`NaN === NaN`, `+0 === -0`) in average O(1) lookup time.',
      ],
      practicalExamples: [
        {
          title: 'Indexing and iterating a `Map` cleanly before JSON conversion',
          level: 'practical',
          context:
            'Maintain ordered role counts in a `Map` and convert explicitly when needed for API JSON responses.',
          code: `const roleCounts = new Map([
  ["admin", 2],
  ["viewer", 14],
]);
roleCounts.set("editor", (roleCounts.get("editor") ?? 0) + 1);

for (const [role, total] of roleCounts) {
  console.log(role, "->", total);
}
console.log("JSON object:", Object.fromEntries(roleCounts));`,
          output: 'admin -> 2\nviewer -> 14\neditor -> 1\nJSON object: { admin: 2, viewer: 14, editor: 1 }',
          explanation:
            '`Map` is directly iterable with `for (const [k, v] of map)` AND pairs seamlessly with `Object.fromEntries(map)`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Reading or writing a `Map` with `map[key]` bracket syntax',
          brokenCode: `const map = new Map();
map["token"] = "abc";
console.log(map.size); // 0!! Stored on wrapper object, NOT inside Map!`,
          explanation: '`map[key]` bypasses `Map.prototype.set`, leaving `.size === 0` and `.get("token") === undefined`.',
          fix: 'Always use `.set(k, v)`, `.get(k)`, `.has(k)`, and `.delete(k)`.',
          fixedCode: `const map = new Map();
map.set("token", "abc");
console.log(map.size, map.get("token")); // 1 "abc"`,
          whyFixWorks: 'Updates the actual internal Map table properly.',
        },
      ],
      thingsWorthRemembering: [
        'Use `Map` for arbitrary/dynamic keys and frequent mutations; use `{}` for fixed schemas and direct JSON payloads.',
        'Convert `Map` via `Object.fromEntries(map)` or `[...map]` before calling `JSON.stringify()`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Map vs Object Comparison',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map',
          source: 'MDN',
          note: 'Key equality, iteration order, serialization, and performance comparison.',
        },
      ],
      relatedTopicIds: [
        'js-collections/set-vs-array',
        'js-collections/weakmap-and-weakset',
      ],
    },
    questions: jsCollectionsQuestions.filter(
      (q) => q.topicId === 'js-collections/map-vs-object'
    ),
  },
  {
    topicId: 'js-collections/set-vs-array',
    guide: {
      sectionHeadings: {
        intro: '`Set`: Unique Values & Fast O(1) Membership Lookups',
        internals: 'Automatic Deduplication, `.size` vs `.length`, `Set` Operations & Object Identity',
      },
      officialDefinition: {
        definition:
          'An ECMAScript `Set` stores a collection of unique values (using `SameValueZero` equality) in first-seen insertion order, guaranteeing each value appears at most once and providing average O(1) `.has(val)`, `.add(val)`, and `.delete(val)` operations.',
        simpleExplanation:
          'Stop writing `if (!arr.includes(x)) arr.push(x)` inside loops: `Set` forbids duplicates automatically, checks `.has(x)` instantaneously, and converts back cleanly via `[...set]`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`Set.prototype.has(value)` ($O(1)$)',
          explanation:
            'Unlike `Array.prototype.includes()` which scans from index 0 every time ($O(n)$), `Set.has()` performs constant-time hash lookup.',
        },
        {
          term: '`SameValueZero` Uniqueness',
          explanation:
            'Deduplicates primitives (`"js"`, `42`, `NaN`) automatically, while treating two separate `{ id: 1 }` allocations as distinct objects unless identical by reference.',
        },
      ],
      basicSyntax: {
        title: 'Deduplicating & Testing Membership Fast With `Set`',
        code: `const tags = new Set(["js", "css", "js"]);
tags.add("dom").add("css"); // ignores duplicate "css"

console.log(tags.size, tags.has("dom"), [...tags]);`,
        output: '3 true [ "js", "css", "dom" ]',
        parts: [
          { token: 'new Set([...])', meaning: 'Drops duplicate `"js"` automatically while preserving order.' },
          { token: 'tags.add("dom")', meaning: 'Returns the `Set` itself so `.add()` calls chain cleanly.' },
          { token: '[...tags]', meaning: 'Spreads unique values back into a standard Array.' },
        ],
      },
      problemSolved:
        'Using `Array.includes` across thousands of items inside nested filters produces quadratic $O(n^2)$ slowdowns, while trying to deduplicate arrays manually invites subtle `NaN` or order bugs.',
      understanding: [
        '**Deduplicate object arrays by ID via `Map`, not `Set`:** Because `{ id: 1 } !== { id: 1 }`, two objects with the same `id` aren’t merged by `Set` alone; index with `new Map(items.map(x => [x.id, x]))` instead.',
        '**Wait — `delete()` returns a boolean, NOT the `Set`:** Do not chain `.delete("x").add("y")` because `.delete()` returns `true`/`false`!',
      ],
      howItWorks: [
        'Internally built over the same `SameValueZero` hash table architecture as `Map`, maintaining first-insertion iteration order across additions and deletions.',
      ],
      practicalExamples: [
        {
          title: 'Fast $O(n)$ intersection / exclusion between large ID lists',
          level: 'engineering',
          context:
            'Filter out thousands of archived user IDs in one pass instead of $O(n^2)$ `.includes()`.',
          code: `function excludeArchived(users, archivedIds) {
  const archivedSet = new Set(archivedIds);
  return users.filter((u) => !archivedSet.has(u.id));
}

console.log(
  excludeArchived([{ id: "1" }, { id: "2" }, { id: "3" }], ["2"])
);`,
          output: '[ { id: "1" }, { id: "3" } ]',
          explanation:
            'Building `archivedSet` once allows every `.has(u.id)` test inside `.filter()` to resolve cleanly in O(1).',
        },
      ],
      commonMistakes: [
        {
          title: 'Checking `set.length` instead of `set.size`',
          brokenCode: `const selected = new Set([10, 20]);
if (selected.length === 0) { /* ... */ } // selected.length is ALWAYS undefined!`,
          explanation: '`Set` uses `.size` (just like `Map`), never `.length`!',
          fix: 'Read `selected.size`.',
          fixedCode: `const selected = new Set([10, 20]);
console.log("Selected count:", selected.size); // 2`,
          whyFixWorks: 'Returns the true integer count of unique items inside the `Set`.',
        },
      ],
      thingsWorthRemembering: [
        'Use `[...new Set(arr)]` to deduplicate primitives cleanly while keeping insertion order.',
        'Build a `Set` whenever calling `.includes()` repeatedly over large arrays.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Set Object Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set',
          source: 'MDN',
          note: 'Deduplication, SameValueZero equality, and membership performance.',
        },
      ],
      relatedTopicIds: [
        'js-collections/map-vs-object',
        'js-arrays/searching-and-testing',
      ],
    },
    questions: jsCollectionsQuestions.filter(
      (q) => q.topicId === 'js-collections/set-vs-array'
    ),
  },
  {
    topicId: 'js-collections/weakmap-and-weakset',
    guide: {
      sectionHeadings: {
        intro: 'Leak-Free Object Metadata & Flags With `WeakMap` and `WeakSet`',
        internals: 'Weak References, Garbage Collection Safety & Why `.size` / Iteration Are Omitted',
      },
      officialDefinition: {
        definition:
          '`WeakMap` and `WeakSet` hold **weak references** to their key objects (or non-registered `Symbol`s since ES2023), allowing the garbage collector to reclaim both an unreferenced key AND its associated value automatically without manual cleanup—at the cost of having no `.size`, `.keys()`, or iteration methods.',
        simpleExplanation:
          'When attaching private cache entries or "already seen" flags onto temporary objects or DOM nodes, a plain `Map` keeps deleted elements alive in RAM forever. `WeakMap` and `WeakSet` forget entries cleanly the moment the object vanishes elsewhere.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Weak Reference',
          explanation:
            'A pointer that lets you look up `wm.get(obj)` as long as `obj` exists elsewhere, WITHOUT keeping `obj` artificially alive once callers drop their references.',
        },
        {
          term: 'Why Non-Iterable?',
          explanation:
            'Since GC timing depends unpredictably on engine heuristics, exposing `.size` or `.keys()` would leak inconsistent snapshots across runs.',
        },
      ],
      basicSyntax: {
        title: 'External Memoization & Visited Tracking Safely With Weak Collections',
        code: `const visited = new WeakSet();
const metadata = new WeakMap();

let card = { title: "Lesson 1" };
visited.add(card);
metadata.set(card, { opens: 1 });

console.log(visited.has(card), metadata.get(card).opens);`,
        output: 'true 1',
        parts: [
          { token: 'visited.add(card)', meaning: 'Marks `card` seen without adding custom keys onto `card` itself.' },
          { token: 'metadata.set(card, ...)', meaning: 'Stores private data externally; works even if `card` is `Object.freeze()`d!' },
        ],
      },
      problemSolved:
        'Tracking computed state on temporary objects inside a long-lived `Map` causes silent memory leaks, while mutating `_cached` directly onto objects fails on frozen objects and pollutes `JSON.stringify`.',
      understanding: [
        '**Object keys ONLY (plus unregistered Symbols):** Strings, numbers, `null`, and `undefined` throw `TypeError` immediately in `WeakMap.set` / `WeakSet.add`.',
        '**If you need `.size` or to iterate entries:** Use a standard `Map` or `Set` cleanly—do NOT reach for `WeakMap` unless garbage collection of keys actually matters.',
      ],
      howItWorks: [
        'During GC reachability tracing, edges originating solely from `WeakMap` key slots do NOT mark the target object live; if the object proves unreachable elsewhere, its weak slot drops alongside it.',
      ],
      practicalExamples: [
        {
          title: 'Memoizing heavy calculations on frozen input objects without mutating them',
          level: 'engineering',
          context:
            'Cache `Object.keys` / expensive aggregations cleanly per frozen report reference.',
          code: `const statsCache = new WeakMap();

function getTotal(report) {
  if (statsCache.has(report)) {
    return statsCache.get(report);
  }
  const total = report.scores.reduce((a, b) => a + b, 0);
  statsCache.set(report, total);
  return total;
}

const frozenReport = Object.freeze({ scores: [10, 20, 30] });
console.log(getTotal(frozenReport), statsCache.has(frozenReport));`,
          output: '60 true',
          explanation:
            'Even though `frozenReport` cannot accept new properties, `WeakMap` attaches cached totals externally and releases them once `frozenReport` goes out of scope.',
        },
      ],
      commonMistakes: [
        {
          title: 'Trying to loop over a `WeakMap` or insert primitive string keys',
          brokenCode: `const wm = new WeakMap();
wm.set("user-42", true); // TypeError: Invalid value used as weak map key`,
          explanation: 'Strings cannot be weak keys because primitive strings are value-compared rather than uniquely allocated GC targets.',
          fix: 'Use a standard `Map` for string/number keys, and `WeakMap` strictly for object/DOM keys.',
          fixedCode: `const userCache = new Map();
userCache.set("user-42", true);
console.log(userCache.size); // 1`,
          whyFixWorks: '`Map` accepts string IDs cleanly and lets you inspect `.size` and entries.',
        },
      ],
      thingsWorthRemembering: [
        'Reach for `WeakMap` / `WeakSet` strictly for GC-friendly object-key caches or visited flags—never when needing `.size` or key lists.',
        'Keep primitive IDs (`"user-1"`, `42`) inside regular `Map` / `Set`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: WeakMap & Garbage Collection Use Cases',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap',
          source: 'MDN',
          note: 'Weak keys, non-enumerability rationale, and external metadata caching.',
        },
      ],
      relatedTopicIds: [
        'js-collections/map-vs-object',
        'week-1/garbage-collection',
      ],
    },
    questions: jsCollectionsQuestions.filter(
      (q) => q.topicId === 'js-collections/weakmap-and-weakset'
    ),
  },
];
