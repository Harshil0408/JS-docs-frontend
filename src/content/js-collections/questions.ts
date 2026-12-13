import type { PracticeQuestion } from '@/content/types';

export const jsCollectionsQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-collections/map-vs-object (5 questions)
  // =========================================================================
  {
    id: 'col-map-q1',
    topicId: 'js-collections/map-vs-object',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'map-arbitrary-keys-vs-object',
    learningObjective: 'Compare plain object key stringification against `Map` arbitrary key identity.',
    prompt:
      'What happens when you store keys using a plain object `obj[key] = val` vs `map.set(key, val)` if `key` is an object or boolean (`true`)?',
    options: [
      'A plain `{}` converts EVERY non-symbol key to a string (`"[object Object]"`, `"true"`), whereas `Map` preserves object identity, numbers, and booleans as distinct keys',
      'Plain objects preserve object references natively as keys without conversion',
      '`Map` converts all numeric keys like `1` into `"1"` automatically',
      'Plain objects allow `Symbol`, Number, and Object keys identically to `Map`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Using `{ [userObj]: data }` turns ALL user objects into the exact same string key `"[object Object]"`, overwriting previous entries! `Map` hashes any value type without stringification.',
      'Plain `{}` property keys can ONLY be `string` or `Symbol`.',
      '`Map` distinguishes `map.set(1, "num")` from `map.set("1", "str")` cleanly!',
      'Only `Map` handles arbitrary objects, functions, and numeric vs string keys independently.',
    ],
    explanation:
      'Reach for `Map` whenever keys are dynamic untrusted strings (`__proto__`, `toString`), non-string values (objects, numbers, DOM elements), or frequent additions/deletions need O(1) `.size` lookups.',
    hints: ['What does `String({ id: 1 })` evaluate to when assigned onto `{}`?'],
    lessonSectionHint: 'Key Types & Object Stringification Trap',
  },
  {
    id: 'col-map-q2',
    topicId: 'js-collections/map-vs-object',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'map-bracket-assignment-bug',
    learningObjective: 'Spot why `map[key] = val` bypasses `Map` entries completely.',
    prompt: 'What happens if you mistakenly assign `map["name"] = "Asha"` on a `Map` instance instead of using `map.set("name", "Asha")`?',
    codeSnippet: `const m = new Map();
m["name"] = "Asha";
console.log(m.size, m.get("name"));`,
    options: ['0 undefined', '1 Asha', '1 undefined', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`m["name"]` merely sets a plain property on the JS object wrapper and bypasses the internal Map store! So `m.size` stays `0` and `m.get("name")` returns `undefined`!',
      'Map entries MUST be written via `.set()` and read via `.get()`.',
      'Map entry table remains completely empty (`size === 0`).',
      'Because `Map` is still an object, bracket assignment executes silently without throwing—making it a stealth bug!',
    ],
    executionSequence: [
      '`m["name"] = "Asha"` attaches a regular property on wrapper object `m`, NOT inside `[[MapData]]`.',
      '`m.size` stays `0` and `m.get("name")` yields `undefined`.',
    ],
    explanation:
      'ALWAYS use `.set(k, v)`, `.get(k)`, `.has(k)`, `.delete(k)`, and `.size` on a `Map` — never `map[k]` or `map.length`!',
    hints: ['Remember `Map` stores entries via `.set()`, completely separate from object bracket properties!'],
    lessonSectionHint: 'Always Use .set() / .get() / .size',
  },
  {
    id: 'col-map-q3',
    topicId: 'js-collections/map-vs-object',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'map-json-serialization',
    learningObjective: 'Know how `JSON.stringify(map)` behaves and how to serialize cleanly.',
    prompt:
      'What does `JSON.stringify(new Map([["a", 1]]))` produce, and why?',
    options: [
      '"{}" because `JSON.stringify` inspects only own enumerable object properties, not internal Map slots — convert via `Object.fromEntries(map)` or `[...map]` first',
      '\'{"a":1}\' automatically',
      '[["a",1]] automatically',
      'Throws a `SyntaxError`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`JSON.stringify` skips internal `[[MapData]]` slots cleanly returning `"{}"`! Convert with `Object.fromEntries(map)` (string keys) or `Array.from(map)` before sending over JSON.',
      '`JSON.stringify` does NOT natively unwrap `Map` or `Set` entries.',
      'To get `[["a", 1]]`, you must write `JSON.stringify([...map])`.',
      '`JSON.stringify(map)` silently emits `"{}"` without throwing.',
    ],
    explanation:
      'Plain `{}` records are easiest when data is a static schema or immediately JSON-serialized (`{ id, name }`), whereas `Map` excels for dynamic in-memory lookups and caches.',
    hints: ['Does `JSON.stringify` automatically iterate `Map` entries?'],
    lessonSectionHint: 'JSON Serialization & Choosing {} vs Map',
  },
  {
    id: 'col-map-q4',
    topicId: 'js-collections/map-vs-object',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'map-prototype-safe-dictionary',
    learningObjective: 'Build prototype-safe word frequency tables with `Map`.',
    prompt:
      'Write `countWordsWithMap(words)` using a `Map` so dynamic dictionary words like `"constructor"` or `"toString"` are counted safely without prototype collisions, returning the `Map`.',
    starterCode: `function countWordsWithMap(words) {
  // Return a Map counting occurrences of each word
}`,
    requirements: [
      'Use `new Map()` with `.get()` and `.set()`.',
      'Handle reserved prototype words (`"toString"`, `"constructor"`, `"__proto__"`) accurately.',
    ],
    examples: [
      { input: 'countWordsWithMap(["toString", "js", "toString"])', output: 'Map { "toString" => 2, "js" => 1 }' },
    ],
    hints: ['Initialize `new Map()` and update `counts.set(w, (counts.get(w) ?? 0) + 1)`.'],
    testCases: [
      {
        id: 'tc-col-map-words',
        description: 'Counts prototype-colliding strings accurately in Map',
        assertionCode: `
const counts = countWordsWithMap(["toString", "js", "toString", "constructor"]);
if (!(counts instanceof Map)) throw new Error("Expected a Map instance");
if (counts.get("toString") !== 2 || counts.get("constructor") !== 1 || counts.size !== 3) {
  throw new Error("Wrong Map counts: size=" + counts.size + ", toString=" + counts.get("toString"));
}`,
      },
    ],
    referenceSolution: `function countWordsWithMap(words) {
  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}`,
    solutionWalkthrough: [
      'Initialize `const counts = new Map();`.',
      'For each word, read existing count via `(counts.get(word) ?? 0)` and write `counts.set(word, ... + 1)`.',
    ],
    explanation:
      'Unlike plain `{}` lookups (where `counts["toString"]` resolves to `Object.prototype.toString` function instead of `undefined`!), `Map` starts 100% empty with zero inherited keys.',
    lessonSectionHint: 'Zero Prototype Collisions in Map',
  },
  {
    id: 'col-map-q5',
    topicId: 'js-collections/map-vs-object',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'map-sameValueZero-nan',
    learningObjective: 'Verify `SameValueZero` behavior when indexing `NaN` inside a `Map`.',
    prompt: 'What happens when storing `NaN` as a key in a `Map` and querying `.get(NaN)`?',
    codeSnippet: `const cache = new Map();
cache.set(NaN, "not-a-number");
console.log(cache.has(NaN), cache.get(NaN), cache.size);`,
    options: [
      'true not-a-number 1',
      'false undefined 1',
      'false undefined 0',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Map` compares keys using `SameValueZero`, where `NaN` equals `NaN` cleanly (`true`, `"not-a-number"`, `size: 1`)!',
      'Unlike `===` (`NaN !== NaN`), `SameValueZero` treats all `NaN` values as the same Map/Set key.',
      '`cache.set(NaN, ...)` inserts 1 entry.',
      '`NaN` is a completely valid `Map` key.',
    ],
    executionSequence: [
      '`cache.set(NaN, "not-a-number")` inserts 1 key.',
      '`SameValueZero` treats `NaN` as matching `NaN` -> `.has(NaN)` is `true`, `.get(NaN)` returns `"not-a-number"`.',
    ],
    explanation:
      '`Map` and `Set` both use `SameValueZero` for key equality: `-0` matches `+0`, and `NaN` reliably matches `NaN`.',
    hints: ['`Map` uses `SameValueZero`, unlike strict `===`.'],
    lessonSectionHint: 'SameValueZero Key Equality',
  },

  // =========================================================================
  // 2. js-collections/set-vs-array (5 questions)
  // =========================================================================
  {
    id: 'col-set-q1',
    topicId: 'js-collections/set-vs-array',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'set-size-vs-length',
    learningObjective: 'Verify `.size` property on `Set` and deduplication behavior.',
    prompt: 'What does `tags.length` vs `tags.size` evaluate to when building a `Set` from duplicate tags?',
    codeSnippet: `const tags = new Set(["js", "css", "js", "html", "css"]);
console.log(tags.size, tags.length, tags.has("css"));`,
    options: [
      '3 undefined true',
      '3 3 true',
      '5 undefined true',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Set` deduplicates automatically (`"js"`, `"css"`, `"html"` -> `.size === 3`) and uses `.size` rather than `.length` (`undefined`)!',
      '`Set` does NOT have a `.length` property — only `.size`.',
      'Duplicates `"js"` and `"css"` are ignored on insertion.',
      'Reading `.length` returns `undefined` rather than throwing.',
    ],
    executionSequence: [
      '`new Set(...)` deduplicates `"js"` and `"css"`, retaining 3 unique entries.',
      '`tags.size` -> `3`, `tags.length` -> `undefined`, `tags.has("css")` -> `true`.',
    ],
    explanation:
      'Use `set.size` (NOT `.length`), `set.add(v)`, `set.has(v)`, and `set.delete(v)` — and remember `new Set(arr)` preserves first-seen insertion order!',
    hints: ['Does `Set` track item count via `.size` or `.length`?'],
    lessonSectionHint: 'Set Basics: .size & .has()',
  },
  {
    id: 'col-set-q2',
    topicId: 'js-collections/set-vs-array',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'set-object-reference-equality',
    learningObjective: 'Explain why distinct `{ id: 1 }` allocations are not deduplicated by `Set`.',
    prompt:
      'Why does `new Set([{ id: 1 }, { id: 1 }]).size` equal `2` instead of `1`?',
    options: [
      'Because `Set` checks value equality for objects by memory reference identity, and each `{ id: 1 }` literal is a distinct heap object',
      'Because `Set` does not deduplicate objects at all, even the exact same object twice',
      'Because `{ id: 1 }` contains numeric properties',
      'Because `Set` clones every object inside `.add()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Passing the exact SAME `const u = { id: 1 }` twice deduplicates cleanly to `size === 1`; passing two separate `{ id: 1 }` allocations produces `size === 2` because their references differ.',
      'Passing the exact same reference `s.add(ref); s.add(ref);` DOES deduplicate to 1.',
      'Property value types do not stop reference deduplication.',
      '`Set` stores object references directly without cloning.',
    ],
    explanation:
      'To deduplicate arrays of distinct objects by an `id` field, pair `Map` (`new Map(items.map(x => [x.id, x])).values()`) or track seen `id`s inside a `Set`.',
    hints: ['Think: `{ id: 1 } === { id: 1 }` is `false`!'],
    lessonSectionHint: 'Object Identity in Set',
  },
  {
    id: 'col-set-q3',
    topicId: 'js-collections/set-vs-array',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'set-has-constant-lookup',
    learningObjective: 'Contrast $O(1)$ `Set.has` lookups against $O(n)$ `Array.includes` scans.',
    prompt:
      'When checking membership repeatedly inside a loop over 20,000 banned IDs (`allowed.includes(id)` vs `allowedSet.has(id)`), why is `Set.prototype.has` dramatically faster?',
    options: [
      '`Array.includes` scans linearly ($O(n)$ per lookup = $O(n^2)$ total), whereas `Set.has` uses hash-table lookup ($O(1)$ average = $O(n)$ total)',
      '`Set` sorts values alphabetically before checking',
      '`Array.includes` allocates a new array each call',
      'Both always execute in identical $O(n)$ linear scans',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Converting `new Set(bannedList)` once turns repeated membership tests into fast average $O(1)$ hash lookups instead of slow linear array scans.',
      '`Set` preserves insertion order, not sorted order.',
      '`includes` searches in-place without allocating.',
      '`Set` is specifically designed for sub-linear membership tests.',
    ],
    explanation:
      'Checking membership once or twice -> `Array.includes` is clear and zero-overhead. Checking membership repeatedly in filters/loops -> build `const allowed = new Set(ids)` first!',
    hints: ['Compare scanning element by element vs hashing directly to the bucket.'],
    lessonSectionHint: 'O(1) Membership Lookup vs Array Scan',
  },
  {
    id: 'col-set-q4',
    topicId: 'js-collections/set-vs-array',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'set-dedupe-preserve-order',
    learningObjective: 'Deduplicate primitives cleanly preserving first-seen order via `[...new Set(items)]`.',
    prompt:
      'Write `dedupePreserveOrder(items)` that removes duplicate primitives from `items` while keeping first-seen order and returning a clean `Array`.',
    starterCode: `function dedupePreserveOrder(items) {
  // Deduplicate using Set and return an Array
}`,
    requirements: [
      'Preserve the order in which each unique item first appeared.',
      'Return a genuine `Array` (not a `Set`).',
    ],
    examples: [
      { input: 'dedupePreserveOrder(["b", "a", "b", "c", "a"])', output: '["b", "a", "c"]' },
    ],
    hints: ['Wrap `new Set(items)` and convert cleanly back via `[...new Set(items)]`.'],
    testCases: [
      {
        id: 'tc-col-set-dedupe',
        description: 'Deduplicates primitives cleanly preserving first appearance order',
        assertionCode: `
const out = dedupePreserveOrder(["b", "a", "b", "c", "a"]);
if (!Array.isArray(out) || JSON.stringify(out) !== '["b","a","c"]') {
  throw new Error('Expected ["b","a","c"], got ' + JSON.stringify(out));
}`,
      },
    ],
    referenceSolution: `function dedupePreserveOrder(items) {
  return [...new Set(items)];
}`,
    solutionWalkthrough: [
      'Pass `items` to `new Set(items)` to discard duplicates while keeping first-seen insertion order.',
      'Spread `[...set]` (or `Array.from(set)`) cleanly back into an Array.',
    ],
    explanation:
      '`[...new Set(items)]` is JavaScript’s clearest one-liner for preserving order while removing primitive duplicates (including `NaN`).',
    lessonSectionHint: 'Deduplicating Arrays With [...new Set(arr)]',
  },
  {
    id: 'col-set-q5',
    topicId: 'js-collections/set-vs-array',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'set-add-vs-delete-return',
    learningObjective: 'Trace chaining `.add()` (returns Set) followed by `.delete()` (returns boolean).',
    prompt: 'What happens when chaining `s.add("x").add("x").delete("missing")`?',
    codeSnippet: `const s = new Set();
const deleted = s.add("x").add("x").delete("missing");
console.log(s.size, deleted);`,
    options: ['1 false', '1 true', '2 false', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`add()` returns the `Set` itself (enabling chaining) keeping `size: 1`, while `.delete(key)` returns a boolean indicating whether `key` existed (`false` for `"missing"`).',
      '`.delete("missing")` returns `false` because `"missing"` wasn’t present.',
      'Adding `"x"` twice stores it only once (`size: 1`).',
      'Chaining `add().add().delete()` is completely valid; only chaining after `.delete()` would fail since `.delete` returns a boolean.',
    ],
    executionSequence: [
      '`s.add("x").add("x")` stores `"x"` once (`size: 1`) and returns `s`.',
      '`.delete("missing")` checks `"missing"` -> absent -> returns `false`.',
    ],
    explanation:
      'Watch return types carefully: `set.add()` returns the `Set` (chainable), whereas `set.delete()` returns `true`/`false`!',
    hints: ['Check what `.delete("missing")` returns when `"missing"` is not inside the Set.'],
    lessonSectionHint: 'add() vs delete() Return Values',
  },

  // =========================================================================
  // 3. js-collections/weakmap-and-weakset (5 questions)
  // =========================================================================
  {
    id: 'col-weak-q1',
    topicId: 'js-collections/weakmap-and-weakset',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'weak-references-gc-benefit',
    learningObjective: 'Understand why `WeakMap`/`WeakSet` avoid memory leaks on ephemeral objects.',
    prompt:
      'What key problem do `WeakMap` and `WeakSet` solve when caching metadata per DOM element or temporary session object?',
    options: [
      'They hold **weak** references to object keys so once no other code references an object, the garbage collector can reclaim it without manually calling `.delete()`',
      'They automatically encrypt cached data in `localStorage`',
      'They allow string keys (`"user-1"`) to be garbage-collected',
      'They execute faster loops via `.forEach()` and `.size`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'A normal `Map` or `Set` retains a STRONG reference to every key forever—leaking closed DOM nodes or detached objects! `WeakMap`/`WeakSet` never block garbage collection once keys become unreachable elsewhere.',
      '`WeakMap`/`WeakSet` are purely in-memory runtime structures unrelated to browser storage.',
      'Primitives (except unregistered `Symbol`s since ES2023) cannot be `WeakMap` keys (`TypeError: Invalid value used as weak map key`).',
      '`WeakMap` and `WeakSet` intentionally omit `.size`, `.keys()`, and iteration!',
    ],
    explanation:
      'Use `WeakMap` when attaching extra metadata or computed caches directly to objects/DOM nodes whose lifecycles you do NOT control cleanly.',
    hints: ['What stops garbage collection in a regular `Map` once you forget `.delete(domNode)`?'],
    lessonSectionHint: 'Preventing Memory Leaks With Weak References',
  },
  {
    id: 'col-weak-q2',
    topicId: 'js-collections/weakmap-and-weakset',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'weak-non-enumerable-rationale',
    learningObjective: 'Explain why `.size` and `for...of` iteration are forbidden on weak collections.',
    prompt:
      'Why do `WeakMap` and `WeakSet` NOT expose `.size`, `.keys()`, or `for...of` iteration?',
    options: [
      'Because garbage collection runs non-deterministically in the engine—exposing `.size` or key lists would reveal unpredictable engine GC timing',
      'JavaScript forgot to implement `.size` before ES2015 finalized',
      '`WeakMap` entries are always stored encrypted on disk',
      'Calling `.size` converts weak references into strong references',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Allowing code to observe when GC happened to sweep a key would create timing non-determinism and retain keys during iteration. Lookup requires holding the object key already!',
      'Spec designers intentionally removed enumeration and `.size` for determinism and GC safety.',
      '`WeakMap` keeps keys in memory without disk storage.',
      '`WeakMap` stays non-enumerable by design.',
    ],
    explanation:
      'Never reach for `WeakMap`/`WeakSet` when you need to list all entries (`Object.entries`, `.size`, or `.clear()`): those require a regular `Map` or `Set`!',
    hints: ['If `.keys()` existed, what would happen if GC ran halfway through or right before `.size`?'],
    lessonSectionHint: 'Why Weak Collections Are Not Iterable',
  },
  {
    id: 'col-weak-q3',
    topicId: 'js-collections/weakmap-and-weakset',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'weakmap-primitive-key-error',
    learningObjective: 'Verify that string keys throw `TypeError` on `WeakMap.set`.',
    prompt: 'What happens if someone attempts `new WeakMap().set("user-1", { active: true })`?',
    codeSnippet: `const wm = new WeakMap();
let errorName = "none";
try {
  wm.set("user-1", { active: true });
} catch (err) {
  errorName = err.name;
}
console.log(errorName);`,
    options: ['TypeError', 'none', 'ReferenceError', 'RangeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'String primitives like `"user-1"` are not garbage-collectible objects, so `WeakMap.set` rejects them immediately with `TypeError`!',
      '`WeakMap` strictly forbids string, number, and boolean keys.',
      'Wrong error type (`TypeError`, not `ReferenceError`).',
      'Wrong error type (`TypeError`, not `RangeError`).',
    ],
    executionSequence: [
      '`wm.set("user-1", ...)` checks key type -> string primitive is invalid for weak tracking.',
      'Throws `TypeError` -> caught cleanly and logged.',
    ],
    explanation:
      '`WeakMap` keys and `WeakSet` values must be Objects (or non-registered `Symbol()`s in ES2023+); primitives always belong in `Map` / `Set`.',
    hints: ['Can primitive strings be WeakMap keys?'],
    lessonSectionHint: 'Valid Key Types in WeakMap',
  },
  {
    id: 'col-weak-q4',
    topicId: 'js-collections/weakmap-and-weakset',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'weakset-visited-tracking',
    learningObjective: 'Implement cycle/processed tracking safely using `WeakSet`.',
    prompt:
      'Implement `trackProcessedOnce(visitedWeakSet, itemObj)`: if `visitedWeakSet` already contains `itemObj`, return `"already-seen"`; otherwise add `itemObj` and return `"processed"`.',
    starterCode: `function trackProcessedOnce(visitedWeakSet, itemObj) {
  // Use WeakSet .has() and .add() cleanly
}`,
    requirements: [
      'Return `"already-seen"` on repeat calls with the exact same `itemObj` reference.',
      'Return `"processed"` on the first encounter.',
    ],
    examples: [
      { input: 'trackProcessedOnce(seenSet, obj)', output: '"processed" first, "already-seen" second' },
    ],
    hints: ['Check `if (visitedWeakSet.has(itemObj)) return "already-seen";` then `.add(itemObj)`.'],
    testCases: [
      {
        id: 'tc-col-weakset-track',
        description: 'Marks seen objects cleanly without leaking references',
        assertionCode: `
const seen = new WeakSet();
const jobA = { id: 1 };
const jobB = { id: 1 };
if (trackProcessedOnce(seen, jobA) !== "processed") throw new Error("First call failed");
if (trackProcessedOnce(seen, jobA) !== "already-seen") throw new Error("Duplicate ref check failed");
if (trackProcessedOnce(seen, jobB) !== "processed") throw new Error("Separate object identity failed");`,
      },
    ],
    referenceSolution: `function trackProcessedOnce(visitedWeakSet, itemObj) {
  if (visitedWeakSet.has(itemObj)) {
    return "already-seen";
  }
  visitedWeakSet.add(itemObj);
  return "processed";
}`,
    solutionWalkthrough: [
      'Test `visitedWeakSet.has(itemObj)` upfront.',
      'If not seen, register `visitedWeakSet.add(itemObj)` and return `"processed"`.',
    ],
    explanation:
      'A `WeakSet` works cleanly as a binary flag ("visited / validated / mounted") attached safely to object references without modifying the objects themselves.',
    lessonSectionHint: 'Using WeakSet for Visited Flags',
  },
  {
    id: 'col-weak-q5',
    topicId: 'js-collections/weakmap-and-weakset',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'weakmap-external-memoization',
    learningObjective: 'Choose `WeakMap` cleanly when memoizing derived results per frozen/external object.',
    prompt:
      'Suppose a helper function computes a heavy analysis `computeStats(reportObj)` repeated many times on the same `reportObj` instance. Why is a `WeakMap` cache cleaner than attaching `reportObj._cachedStats = ...` directly onto `reportObj`?',
    options: [
      'A `WeakMap` keeps the cache completely external (doesn’t pollute caller objects, breaks on `Object.freeze(reportObj)`, or leak into `Object.keys` / `JSON.stringify`), while auto-cleaning when `reportObj` is dropped',
      'Attaching `reportObj._cachedStats` triggers a `SyntaxError` in JavaScript',
      '`WeakMap` makes properties writable even on frozen objects inside `JSON.stringify`',
      '`WeakMap` persists cached results across browser reloads automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Frozen objects reject `_cachedStats` assignments (`TypeError`), and mutable objects leak private cache keys into `Object.keys()` / JSON! A `WeakMap` stays invisible, works on frozen objects, and garbage-collects automatically.',
      'Writing `_cachedStats` only fails on frozen objects, not all objects.',
      '`WeakMap` caches live completely outside the target object and never appear in `JSON.stringify`.',
      '`WeakMap` lives strictly in volatile memory per runtime.',
    ],
    explanation:
      'Per-object memoization without mutating callers’ frozen or serialized objects is one of the best real-world uses of `WeakMap`.',
    hints: ['Think: what happens if `reportObj` is frozen with `Object.freeze()` or serialized via `JSON.stringify()`?'],
    lessonSectionHint: 'External Memoization Without Mutating Objects',
  },
];
