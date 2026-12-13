import type { PracticeQuestion } from '@/content/types';

export const deepCopyStructuredCloneQuestions: PracticeQuestion[] = [
  {
    id: 'dc-q1',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'deep-copy-definition',
    learningObjective: 'Define deep copy vs shallow copy isolation',
    prompt:
      'How does a deep copy differ fundamentally from `{ ...obj }` shallow copying?',
    explanation:
      'A deep copy recursively duplicates nested objects, arrays, and supported built-ins so NO mutable container shares a Heap reference with the original.',
    hints: ['What happens if you mutate `copy.nested.x` after a deep copy?'],
    options: [
      'Every nested object and array allocates an independent copy, leaving zero shared mutable references with the original',
      'It copies only top-level primitives and skips arrays',
      'It converts every value into JSON strings',
      'It links nested objects bi-directionally so edits propagate safely',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: mutating deep properties inside the clone never touches the original.',
      'Deep copies duplicate nested arrays and objects as well.',
      'Native deep copies (`structuredClone` / custom recursive clones) produce real typed objects, not strings.',
      'Deep copy removes all shared mutable links.',
    ],
  },
  {
    id: 'dc-q2',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'json-clone-pitfalls',
    learningObjective: 'Identify data corruption caused by `JSON.parse(JSON.stringify(obj))`',
    prompt:
      'Which data types or values silently break or disappear when using `JSON.parse(JSON.stringify(data))` to clone?',
    explanation:
      'JSON round-tripping strips `undefined` properties and functions, turns `Date` instances into strings, empties `Map`/`Set`/`RegExp` into `{}`, turns `NaN`/`Infinity` into `null`, and throws on BigInt or circular references.',
    hints: ['Think about which JS values do not exist in the JSON specification.'],
    options: [
      '`undefined`, `Function`, `Date` (becomes string), `Map`/`Set` (become `{}`), `NaN` (`null`), and circular graphs (throw)',
      'Strings, numbers, booleans, and nested arrays',
      'Only negative integers',
      'Plain nested objects two levels deep',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: JSON supports only plain objects, arrays, strings, finite numbers, booleans, and `null`.',
      'Standard JSON primitives and arrays round-trip accurately.',
      'Negative numbers survive JSON round-tripping.',
      'Arbitrary depth plain JSON objects clone cleanly (unless circular).',
    ],
  },
  {
    id: 'dc-q3',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'structured-clone-capabilities',
    learningObjective: 'Know what `structuredClone()` handles cleanly and what it explicitly rejects',
    prompt:
      'What happens when you call `structuredClone(obj)` on an object that contains a `Date`, a `Map`, a circular self-reference, AND a function property `{ fn: () => 1 }`?',
    explanation:
      '`structuredClone` preserves `Date`, `Map`, `Set`, `RegExp`, `ArrayBuffer`, and circular graphs natively—but THROWS `DataCloneError` (`DOMException`) on functions, DOM nodes, or symbols!',
    hints: ['Can structured clone serialize executable code (functions/closures)?'],
    options: [
      'It throws `DataCloneError` because functions (like `{ fn: () => 1 }`) cannot be structured-cloned, even though `Date`, `Map`, and circular refs succeed',
      'It copies everything including functions silently',
      'It silently omits `fn` like `JSON.stringify` does',
      'It fails on the circular self-reference',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: functions, DOM nodes, and Symbol values cause `structuredClone` to throw immediately rather than silently corrupt data.',
      '`structuredClone` rejects functions deliberately because closures capture non-transferable scopes.',
      'Silent data loss is `JSON.stringify` behavior; `structuredClone` throws loudly.',
      '`structuredClone` explicitly supports circular object references via an internal clone map.',
    ],
  },
  {
    id: 'dc-q4',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'circular-ref-stack-overflow',
    learningObjective: 'Explain why naive recursive `deepClone` crashes on circular references',
    prompt:
      'A developer writes a simple recursive `deepClone(obj)` that creates `{}` and recurses into `obj[k]`. When passed `const a = {}; a.self = a;`, what happens?',
    explanation:
      'Without a `WeakMap` / `Map` tracking already-visited source objects -> cloned targets, recursing along `a.self.self.self...` overflows the Call Stack.',
    hints: ['What stops infinite traversal when an object points back to itself?'],
    options: [
      'Infinite recursion throws `RangeError: Maximum call stack size exceeded` unless a `WeakMap` caches seen source objects',
      'JavaScript automatically stops circular recursion after 3 hops',
      'The clone swaps `a.self` to `undefined` automatically',
      'Property keys named `self` skip enumeration',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: caching `seen.set(obj, clone)` before recursing returns the cached `clone` immediately on revisit.',
      'The JS runtime never suppresses infinite recursion automatically.',
      'Self-references behave just like normal object references.',
      '`self` is a regular enumerable key.',
    ],
  },
  {
    id: 'dc-q5',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'shared-dag-identity',
    learningObjective: 'Understand preserving shared internal sub-references (DAGs) during deep cloning',
    prompt:
      'Suppose `const shared = { tax: 0.1 }; const order = { a: shared, b: shared };`. After `const cloned = structuredClone(order);`, what is `cloned.a === cloned.b` and `cloned.a === shared`?',
    explanation:
      '`structuredClone` maintains an internal identity map: it duplicates `shared` ONCE during the clone traversal, so `cloned.a === cloned.b` (`true`, preserving graph topology) while `cloned.a === shared` (`false`, isolated from `order`).',
    hints: ['Does `structuredClone` reuse its internal seen-object cache for shared DAG nodes too, or only cycles?'],
    options: [
      '`cloned.a === cloned.b` is `true` (topology preserved), and `cloned.a === shared` is `false` (isolated from original)',
      '`cloned.a === cloned.b` is `false`, and `cloned.a === shared` is `true`',
      'Both are `false` (`cloned.a` and `cloned.b` become separate objects)',
      'Both are `true` (it kept original `shared`)',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: graph-aware cloning (like `structuredClone` or `WeakMap`-backed custom clones) clones each distinct source object once.',
      '`cloned` would not mutate original `shared`.',
      'Wait: `JSON.parse(JSON.stringify(order))` DOES split `cloned.a !== cloned.b`! `structuredClone` preserves their equality (`cloned.a === cloned.b`).',
      'Deep cloning creates a new copy separate from `shared`.',
    ],
  },
  {
    id: 'dc-q6',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'rich-state-history-undo',
    learningObjective: 'Select `structuredClone` vs JSON round-trip for Undo/Redo editor snapshots',
    prompt:
      'A rich form editor stores validation dates (`lastSaved: new Date()`), selected tag sets (`selected: new Set(["ux"])`), and optional notes (`note: undefined`) in state, and uses `JSON.parse(JSON.stringify(state))` to save Undo snapshots. What breaks right after the user clicks Undo?',
    explanation:
      'JSON conversion turned `selected` (`Set`) into `{}` (crashing `.has()` calls), turned `lastSaved` (`Date`) into an ISO string (crashing `.getTime()`), and deleted `note: undefined` keys.',
    hints: ['Check `Set` and `Date` methods after restoring from `JSON.parse`.'],
    options: [
      '`selected.has(...)` throws `TypeError` because `Set` turned into `{}`, and `lastSaved` became a string instead of a `Date`',
      'JSON snapshots cannot store arrays of objects',
      'Undo duplicates keys alphabetically',
      'JSON converts numbers into hex strings',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `structuredClone(state)` preserves `Date`, `Set`, `Map`, and `undefined` cleanly without JSON lossiness.',
      'Arrays and plain nested objects survive JSON cleanly.',
      'Key order stays preserved cleanly.',
      'Finite numbers stay numbers in JSON.',
    ],
  },
  {
    id: 'dc-q7',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'clone-objects-with-callbacks',
    learningObjective: 'Decide cloning strategy when data models carry functions/callbacks or class prototypes',
    prompt:
      'A widget schema contains both deeply nested config (`layout: { rows: [...] }`) AND an event callback (`onSubmit: () => save()`). Calling `structuredClone(schema)` crashes in production. What is the clean engineering solution?',
    explanation:
      'Functions are non-cloneable in `structuredClone`. Keep serializable data separate from runtime callbacks (e.g. `const { onSubmit, ...data } = schema; return { ...structuredClone(data), onSubmit };`) or implement a targeted clone.',
    hints: ['How can you clone the nested data tree cleanly while carrying `onSubmit` across?'],
    options: [
      'Separate non-cloneable functions/handlers from data (`const { onSubmit, ...data } = schema`), run `structuredClone(data)`, then reattach `onSubmit`',
      'Use `JSON.parse(JSON.stringify(schema))` so `onSubmit` vanishes silently and breaks clicking Submit',
      'Wrap `structuredClone` in `setTimeout`',
      'Convert `onSubmit` to `var`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: keep pure data separated cleanly from callbacks/behavior rather than forcing functions through `structuredClone`.',
      'Silently dropping `onSubmit` leaves Submit buttons dead.',
      '`setTimeout` still throws `DataCloneError` inside the callback.',
      'Variable keywords cannot make functions structured-cloneable.',
    ],
  },
  {
    id: 'dc-q8',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'structured-clone-isolation',
    learningObjective: 'Verify nested array/object edits stay isolated after `structuredClone`',
    prompt: 'What is printed?',
    codeSnippet: `const a = { user: { scores: [10, 20] } };
const b = structuredClone(a);
b.user.scores.push(30);
console.log(a.user.scores.length, b.user.scores.length);`,
    explanation:
      '`structuredClone` copied both `user` and `scores` recursively, so pushing `30` into `b.user.scores` leaves `a.user.scores` at length `2`.',
    hints: ['Remember `structuredClone` clones all nested objects and arrays deeply.'],
    options: ['2 3', '3 3', '2 2', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `a.user.scores` keeps `[10, 20]` (length 2) while `b.user.scores` grows to `[10, 20, 30]` (length 3).',
      'Shared mutation only happens with shallow copy or aliasing.',
      '`b.user.scores.push(30)` increases `b`’s array length to 3.',
      'Plain arrays and objects clone cleanly in `structuredClone`.',
    ],
    executionSequence: [
      '`a` allocates `{ user: { scores: [10, 20] } }`.',
      '`b = structuredClone(a)` builds an isolated deep copy.',
      '`b.user.scores.push(30)` affects only `b`.',
      '`a.user.scores.length` is `2`, `b.user.scores.length` is `3`.',
    ],
  },
  {
    id: 'dc-q9',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'json-type-coercion-diff',
    learningObjective: 'Compare JSON round-trip output vs `structuredClone` on Dates, `undefined`, and `NaN`',
    prompt: 'What logs after running this JSON round-trip?',
    codeSnippet: `const src = { created: new Date(0), note: undefined, bad: NaN };
const copy = JSON.parse(JSON.stringify(src));
console.log(typeof copy.created, "note" in copy, copy.bad);`,
    explanation:
      '`JSON.stringify` converts `Date` to an ISO string (`"string"`), deletes keys whose value is `undefined` (`"note" in copy === false`), and converts `NaN` into `null`.',
    hints: ['Check all three fields separately through JSON.stringify -> JSON.parse.'],
    options: [
      'string false null',
      'object true NaN',
      'string true undefined',
      'object false null',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: JSON converts `Date` -> string, drops `undefined` keys, and coerces `NaN` -> `null`.',
      '`structuredClone` would preserve `object true NaN`; JSON loses all three.',
      'JSON omits properties whose value is `undefined`.',
      '`copy.created` becomes a plain ISO timestamp string (`typeof === "string"`).',
    ],
    executionSequence: [
      '`JSON.stringify(src)` serializes `created` via `.toJSON()` string, omits `note`, serializes `NaN` as `null`.',
      '`JSON.parse` restores `{ created: "1970-01-01T00:00:00.000Z", bad: null }`.',
      'Logs `"string"`, `false`, `null`.',
    ],
  },
  {
    id: 'dc-q10',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'circular-structured-clone-ok',
    learningObjective: 'Trace circular graph cloning cleanly via `structuredClone`',
    prompt: 'What does `structuredClone` produce on a self-referencing node?',
    codeSnippet: `const node = { name: "root" };
node.self = node;
const cloned = structuredClone(node);
cloned.name = "clone";
console.log(node.name, cloned.self === cloned, cloned.self === node);`,
    explanation:
      '`structuredClone` handles cycles gracefully! `cloned.self` points back to `cloned` (NOT `node`), and modifying `cloned.name` leaves `node.name` untouched as `"root"`.',
    hints: ['Verify both cycle preservation inside `cloned` and isolation from `node`.'],
    options: [
      'root true false',
      'clone true false',
      'root false true',
      'DataCloneError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `node.name` stays `"root"`, `cloned.self === cloned` (`true`), and `cloned.self === node` (`false`).',
      '`cloned` is completely decoupled from `node`.',
      '`cloned.self` points to `cloned`, not back to original `node`.',
      '`structuredClone` supports circular object references.',
    ],
    executionSequence: [
      '`node.self = node` creates a circular reference.',
      '`structuredClone(node)` copies the graph with `cloned.self -> cloned`.',
      '`cloned.name = "clone"` changes only `cloned`.',
      'Prints `root`, `true`, `false`.',
    ],
  },
  {
    id: 'dc-q11',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'structured-clone-fn-throws',
    learningObjective: 'Predict `structuredClone` error when encountering a function inside nested data',
    prompt: 'What happens when cloning an object containing a method?',
    codeSnippet: `const payload = { id: 1, run: () => 2 };
try {
  const c = structuredClone(payload);
  console.log(c.id);
} catch (err) {
  console.log(typeof payload.run, err.name);
}`,
    explanation:
      'Passing any function inside `payload` makes `structuredClone` throw `DataCloneError`, caught by the `catch` block logging `"function DataCloneError"`.',
    hints: ['Remember functions cannot cross `structuredClone`. What is the DOMException `.name`?'],
    options: [
      'function DataCloneError',
      '1',
      'function TypeError',
      'function ReferenceError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: functions raise a `DOMException` named `"DataCloneError"`.',
      '`structuredClone` rejects before returning.',
      'Structured clone failures throw `DOMException` with `err.name === "DataCloneError"`.',
      'Identifiers exist normally; it’s a cloneability error.',
    ],
    executionSequence: [
      '`structuredClone(payload)` traverses `payload` and encounters `run` (`function`).',
      'Throws `DataCloneError`.',
      '`catch` logs `typeof payload.run` (`"function"`) and `err.name` (`"DataCloneError"`).',
    ],
  },
  {
    id: 'dc-q12',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'json-loses-undefined-dates',
    learningObjective: 'Identify subtle bugs from `JSON.parse(JSON.stringify(x))` on `Map` and `Date` fields',
    prompt:
      'After cloning `session = { expiresAt: new Date(2030, 0, 1), perms: new Set(["edit"]) }` using `JSON.parse(JSON.stringify(session))`, why does `cloned.perms.has("edit")` crash?',
    codeSnippet: `const clone = JSON.parse(JSON.stringify(session));
if (clone.perms.has("edit")) { /* TypeError: clone.perms.has is not a function */ }`,
    explanation:
      '`JSON.stringify(new Set(["edit"]))` produces `"{}"` (an empty plain object with no `.has` method) because `Set` has no enumerable keys or `toJSON`.',
    hints: ['How does `JSON.stringify` serialize a JavaScript `Set`?'],
    options: [
      '`JSON.stringify` serializes a `Set` as `{}` (`Object` without `.has()`); use `structuredClone(session)` instead',
      '`JSON.parse` renames `.has()` to `.includes()`',
      '`Set` cannot hold `"edit"` strings',
      '`new Date()` blocked JSON from parsing `perms`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `Set` and `Map` entries are internal slots, not enumerable properties, so JSON destroys them.',
      '`.has` exists on `Set`, never converted to `.includes`.',
      '`Set` holds any strings cleanly.',
      '`Date` converted to a string separately and didn’t block `Set`.',
    ],
  },
  {
    id: 'dc-q13',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'naive-recursive-null-cycle',
    learningObjective: 'Fix a buggy custom `deepClone` crashing on `null` and circular references',
    prompt:
      '`deepClone(val)` crashes on `null` (because `typeof null === "object"`) AND overflows the stack on circular objects (`a.self = a`). Fix it cleanly using a `WeakMap` cache and explicit `null` / `Array` checks.',
    codeSnippet: `function deepClone(value) {
  if (typeof value !== "object") return value;
  const out = Array.isArray(value) ? [] : {};
  for (const key of Object.keys(value)) {
    out[key] = deepClone(value[key]);
  }
  return out;
}`,
    starterCode: `function deepClone(value) {
  if (typeof value !== "object") return value;
  const out = Array.isArray(value) ? [] : {};
  for (const key of Object.keys(value)) {
    out[key] = deepClone(value[key]);
  }
  return out;
}`,
    explanation:
      'Checking `if (value === null || typeof value !== "object") return value;` fixes `null`, and tracking `seen = new WeakMap()` before recursing handles cycles and shared DAG nodes cleanly.',
    hints: [
      'Accept optional `seen = new WeakMap()`. If `seen.has(value) return seen.get(value)`.',
      'Call `seen.set(value, out)` BEFORE looping into keys!',
    ],
    testCases: [
      {
        id: 'dc-fix-1',
        description: 'handles null, primitives, and nested arrays/objects without sharing refs',
        assertionCode:
          'const src = { a: null, b: [1, { c: 2 }] }; const c = deepClone(src); assert.deepEqual(c, src); c.b[1].c = 99; assert.equal(src.b[1].c, 2);',
      },
      {
        id: 'dc-fix-2',
        description: 'clones circular object graphs without stack overflow',
        assertionCode:
          'const node = { label: "x" }; node.self = node; const c = deepClone(node); assert.equal(c.label, "x"); assert.equal(c.self === c, true); assert.equal(c.self === node, false);',
      },
    ],
  },
  {
    id: 'dc-q14',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'date-cloning-loss',
    learningObjective: 'Fix a custom deep clone that turns `Date` and `RegExp` objects into empty `{}` objects',
    prompt:
      '`cloneRecord(value)` strips `Date` and `RegExp` instances into `{}` because `Object.keys(new Date())` is `[]`. Fix `cloneRecord(value)` so it clones `Date`, `RegExp`, arrays, plain nested objects, and circular references cleanly.',
    codeSnippet: `function cloneRecord(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);
  const out = Array.isArray(value) ? [] : {};
  seen.set(value, out);
  for (const key of Object.keys(value)) {
    out[key] = cloneRecord(value[key], seen);
  }
  return out;
}`,
    starterCode: `function cloneRecord(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value;
  if (seen.has(value)) return seen.get(value);
  const out = Array.isArray(value) ? [] : {};
  seen.set(value, out);
  for (const key of Object.keys(value)) {
    out[key] = cloneRecord(value[key], seen);
  }
  return out;
}`,
    explanation:
      'Handling `value instanceof Date` (`return new Date(value.getTime())`) and `value instanceof RegExp` (`return new RegExp(value.source, value.flags)`) preserves built-in value objects cleanly.',
    hints: ['Handle `Date` and `RegExp` right before allocating `[]` / `{}`.'],
    testCases: [
      {
        id: 'dc-fix2-1',
        description: 'preserves Date timestamps as independent Date instances',
        assertionCode:
          'const d = new Date(1700000000000); const c = cloneRecord({ at: d }); assert.equal(c.at instanceof Date, true); assert.equal(c.at.getTime(), 1700000000000); assert.notEqual(c.at, d);',
      },
      {
        id: 'dc-fix2-2',
        description: 'preserves RegExp patterns and flags cleanly',
        assertionCode:
          'const r = /abc/gi; const c = cloneRecord({ rx: r }); assert.equal(c.rx instanceof RegExp, true); assert.equal(c.rx.source, "abc"); assert.equal(c.rx.flags, "gi"); assert.notEqual(c.rx, r);',
      },
    ],
  },
  {
    id: 'dc-q15',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'structured-snapshot-helper',
    learningObjective: 'Compare safe deep snapshot creation using `structuredClone` fallback handling',
    prompt:
      'Implement `createIsolatedSnapshot(state)` returning a deep clone via `structuredClone(state)` with nested modifications isolated from `state`. If `state` contains top-level function properties, strip functions cleanly into a plain object first so `createIsolatedSnapshot` returns a serializable deep copy of the remaining data without throwing.',
    requirements: [
      'Deep-clone all nested objects/arrays/Dates so mutating the returned snapshot leaves `state` unchanged.',
      'Skip any property at any depth whose value is `typeof v === "function"` cleanly instead of crashing.',
    ],
    examples: [
      {
        input: 'createIsolatedSnapshot({ user: { name: "A" }, greet: () => "hi" })',
        output: '{ user: { name: "A" } } (new deep copy)',
      },
    ],
    starterCode: `function createIsolatedSnapshot(state) {
  // Deep clone data safely while omitting function properties
}`,
    explanation:
      'Separating cloneable state from non-serializable callbacks prevents `DataCloneError` while retaining `Date`, `Map`, `Set`, and cycles cleanly.',
    hints: [
      'Recursively skip `typeof v === "function"` (or sanitize functions cleanly with `WeakMap` before cloning).',
    ],
    testCases: [
      {
        id: 'dc-code1-1',
        description: 'deep clones nested objects without crashing on callbacks',
        assertionCode:
          'const src = { cfg: { nested: [1, 2] }, onSave: () => {} }; const snap = createIsolatedSnapshot(src); assert.deepEqual(snap, { cfg: { nested: [1, 2] } }); snap.cfg.nested.push(3); assert.deepEqual(src.cfg.nested, [1, 2]);',
      },
      {
        id: 'dc-code1-2',
        description: 'preserves Date instances cleanly',
        assertionCode:
          'const d = new Date(1000); const snap = createIsolatedSnapshot({ created: d }); assert.equal(snap.created instanceof Date, true); assert.equal(snap.created.getTime(), 1000); assert.notEqual(snap.created, d);',
      },
    ],
  },
  {
    id: 'dc-q16',
    topicId: 'week-1/deep-copy-structured-clone',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'deep-freeze-utility',
    learningObjective: 'Write recursive `deepFreeze` handling cycles cleanly with `WeakSet`',
    prompt:
      'Implement `deepFreeze(value)` that freezes `value` and recursively freezes every nested object/array reachable from it (handling circular references cleanly via `WeakSet` without infinite recursion) and returns `value`.',
    requirements: [
      'Return non-objects or `null` immediately.',
      'Track visited objects with `WeakSet` so circular references never crash.',
      'Call `Object.freeze(value)` and recurse on `Object.keys(value)` values.',
    ],
    examples: [
      {
        input: 'const x = deepFreeze({ a: { b: [1] } }); Object.isFrozen(x.a.b)',
        output: 'true',
      },
    ],
    starterCode: `function deepFreeze(value, seen = new WeakSet()) {
  // Freeze value recursively and safely handle cycles
}`,
    explanation:
      '`deepFreeze` complements `structuredClone` whenever you want immutable constants or strict test fixtures that catch accidental mutation anywhere down the object tree.',
    hints: ['Add `value` to `seen` before iterating `Object.keys(value)` and freezing.'],
    testCases: [
      {
        id: 'dc-code2-1',
        description: 'deeply freezes nested objects and arrays',
        assertionCode:
          'const obj = deepFreeze({ user: { tags: ["admin"] } }); assert.equal(Object.isFrozen(obj), true); assert.equal(Object.isFrozen(obj.user), true); assert.equal(Object.isFrozen(obj.user.tags), true);',
      },
      {
        id: 'dc-code2-2',
        description: 'handles circular structures without overflowing stack',
        assertionCode:
          'const cyc = { name: "loop" }; cyc.self = cyc; assert.equal(deepFreeze(cyc), cyc); assert.equal(Object.isFrozen(cyc), true);',
      },
    ],
  },
];
