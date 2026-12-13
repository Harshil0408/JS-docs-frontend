import type { PracticeQuestion } from '@/content/types';

export const shallowCopyQuestions: PracticeQuestion[] = [
  {
    id: 'sc-q1',
    topicId: 'week-1/shallow-copy',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'shallow-copy-depth',
    learningObjective: 'Define precisely what `{ ...obj }` copies vs shares',
    prompt:
      'When you run `const clone = { ...original }` on `{ name: "Ada", prefs: { theme: "dark" } }`, what happens to `clone.name` vs `clone.prefs`?',
    explanation:
      'Object spread creates a new outer object and copies top-level property slots: primitive values (`"Ada"`) copy independently, while nested object slots copy only their Heap reference pointers—so `clone.prefs === original.prefs`.',
    hints: ['Think one level deep only.'],
    options: [
      '`clone.name` is copied independently, while `clone.prefs` still points to the same nested Heap object as `original.prefs`',
      'Both `clone.name` and `clone.prefs` become completely independent deep clones',
      '`clone.prefs` becomes `undefined` unless spread separately',
      'Mutating `clone.name` updates `original.name` too',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: spread (`...`) and `Object.assign({}, ...)` perform a 1-level shallow copy.',
      'Deep cloning requires explicit nested spreading or `structuredClone()`.',
      'Nested properties remain copied by reference.',
      '`clone` itself is a brand-new outer object, so top-level `clone.name = "..."` never alters `original.name`.',
    ],
  },
  {
    id: 'sc-q2',
    topicId: 'week-1/shallow-copy',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'array-shallow-methods',
    learningObjective: 'Identify standard shallow-copy idioms for arrays and objects',
    prompt:
      'Which collection of expressions produces shallow copies of an array `arr` or plain object `obj` (rather than an alias or a deep clone)?',
    explanation:
      '`[...arr]`, `arr.slice()`, `Array.from(arr)`, `{ ...obj }`, and `Object.assign({}, obj)` all allocate a new 1-level container copying top-level values/references.',
    hints: ['Look for expressions allocating one fresh outer container.'],
    options: [
      '`[...arr]`, `arr.slice()`, `{ ...obj }`, `Object.assign({}, obj)`',
      '`const copy = obj`, `const copy2 = arr`',
      '`structuredClone(obj)`, `JSON.parse(JSON.stringify(obj))`',
      '`arr.sort()`, `Object.freeze(obj)`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: each creates a fresh top-level copy without deep cloning nested structures.',
      'Direct `=` assignment only creates an alias pointing to the exact same object.',
      '`structuredClone` and `JSON` serialization create deep clones, not shallow copies.',
      '`.sort()` mutates in place; `Object.freeze` returns the exact same reference frozen.',
    ],
  },
  {
    id: 'sc-q3',
    topicId: 'week-1/shallow-copy',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'spread-override-order',
    learningObjective: 'Predict property precedence when merging defaults and overrides with spread',
    prompt:
      'If `const defaults = { retries: 3, timeout: 1000 }` and `const opts = { timeout: 250 }`, what does `{ ...defaults, ...opts, retries: 5 }` evaluate to?',
    explanation:
      'Object spread applies keys strictly left-to-right: later properties override earlier properties with matching keys.',
    hints: ['Read left to right: what writes to `timeout` and `retries` last?'],
    options: [
      '`{ retries: 5, timeout: 250 }`',
      '`{ retries: 3, timeout: 1000 }`',
      '`{ retries: 3, timeout: 250 }`',
      '`SyntaxError: duplicate key retries`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `opts.timeout` (`250`) overrides `defaults.timeout`, and trailing `retries: 5` overrides `defaults.retries`.',
      'Earlier keys are overridden by later occurrences in the literal.',
      'Trailing `retries: 5` wins over `...defaults`.',
      'Overriding spread keys in an object literal is completely valid ES2018 syntax.',
    ],
  },
  {
    id: 'sc-q4',
    topicId: 'week-1/shallow-copy',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'spread-undefined-falsy',
    learningObjective: 'Predict what happens when spreading `undefined` or `null` inside `{ ...x }` vs `[...x]`',
    prompt:
      'How do `{ ...maybeObj }` and `[...maybeArr]` behave differently when the source expression is `null` or `undefined`?',
    explanation:
      'Object spread silently skips `null` and `undefined` (treating them as empty objects), whereas Array spread expects an iterable and throws `TypeError` on `null` or `undefined`!',
    hints: ['Array spread uses the iteration protocol `[Symbol.iterator]`, while object spread uses own enumerable properties.'],
    options: [
      '`{ ...null }` safely produces `{}`, while `[...null]` throws `TypeError` (not iterable)',
      'Both `{ ...null }` and `[...null]` produce empty containers cleanly',
      'Both throw `TypeError` immediately',
      '`{ ...undefined }` deletes every key in the literal',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `{ ...maybeOpts }` safely handles `undefined`/`null`, while `[...(maybeArr ?? [])]` needs nullish fallback before array spreading.',
      'Only object spread ignores `null`/`undefined`; array spread throws `TypeError`.',
      'Object spread is explicitly spec-defined to tolerate null/undefined values.',
      'Missing sources contribute zero keys without affecting neighboring keys.',
    ],
  },
  {
    id: 'sc-q5',
    topicId: 'week-1/shallow-copy',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'spread-omits-prototype-getters',
    learningObjective: 'Know what object spread skips (prototype methods, getters invoked, non-enumerables)',
    prompt:
      'You run `const copy = { ...instance }` on a class instance or object with non-enumerable properties and a getter. What ends up on `copy`?',
    explanation:
      'Object spread copies ONLY own enumerable properties as plain data properties: prototype methods (`instance.method`) and non-enumerable properties are skipped, and getters execute once to copy their returned values as static data.',
    hints: ['Does `{ ...instance }` preserve class prototypes like `Array` or custom classes?'],
    options: [
      'Only own enumerable keys become plain data properties on a plain `Object`; prototype methods and non-enumerables are lost, and getters become static values',
      '`copy` preserves the exact class prototype (`copy instanceof Class === true`)',
      'Non-enumerable symbols and prototype methods convert into strings',
      'Getters stay live computed functions on `copy`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: object spread creates a plain object (`Object.prototype`), copying own enumerable keys (including enumerable Symbols) as data values.',
      '`{ ...instance }` strips the prototype link (`copy instanceof MyClass` is `false`).',
      'Non-enumerable keys are ignored completely.',
      'Spread evaluates the getter during copying and stores the returned snapshot value.',
    ],
  },
  {
    id: 'sc-q6',
    topicId: 'week-1/shallow-copy',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'draft-form-mutation-leak',
    learningObjective: 'Spot nested reference bleed when initializing a modal’s "Cancel/Edit" draft via shallow spread',
    prompt:
      'A user opens an "Edit Profile" modal whose draft state initializes via `const draft = { ...user }`, where `user = { name: "Lee", address: { city: "NYC" } }`. They type `"Boston"` into the `address.city` input, then click **Cancel** (discarding `draft`). Why did the main profile card still show `"Boston"`?',
    explanation:
      '`{ ...user }` created a new outer `draft`, but `draft.address` still pointed to `user.address`. Editing `draft.address.city = "Boston"` mutated the live user’s address object directly!',
    hints: ['Check how many levels deep `{ ...user }` copied `address`.'],
    options: [
      '`draft.address` shared the exact same Heap object as `user.address`, so nested edits leaked out of the discarded draft',
      'Clicking Cancel automatically submits form inputs',
      'Strings like `"NYC"` link back to inputs via the DOM',
      '`const draft` forbids shallow spreading',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: either clone nested objects (`structuredClone(user)`) for modal drafts or write `{ ...draft, address: { ...draft.address, city } }` cleanly on change.',
      'Cancel simply dropped `draft`; damage happened while typing into `draft.address`.',
      'Input elements only hold strings; the JS handler mutated `draft.address.city`.',
      '`const` works normally with spread.',
    ],
  },
  {
    id: 'sc-q7',
    topicId: 'week-1/shallow-copy',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'targeted-nested-spread',
    learningObjective: 'Decide when targeted structural-sharing shallow copies beat full deep clones',
    prompt:
      'A Kanban board stores 500 tasks across 5 columns. Moving task #12 marks one flag on it. Comparing `{ ...board, columns: board.columns.map(...) }` vs `structuredClone(board)` on every drag tick, why do state libraries prefer targeted shallow copies?',
    explanation:
      'Targeted shallow copies reuse the 499 unchanged task objects by reference (`===`) while giving changed nodes fresh pointers, avoiding O(n) cloning overhead and letting reference-based memo caches skip untouched items.',
    hints: ['Think about both CPU cost across 500 items AND `prevItem === nextItem` memo cache hits.'],
    options: [
      'Targeted shallow copies avoid cloning 499 untouched items and keep their `===` references stable for fast memo checks',
      '`structuredClone` deletes numeric task IDs',
      'Targeted shallow copies freeze all arrays globally',
      'Drag events require reference equality on the root `board` object',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: structural sharing is faster and preserves unchanged subtree identity for memoized UI rendering.',
      '`structuredClone` preserves numbers cleanly, just breaks untouched item references and costs more CPU per frame.',
      'Shallow copies leave items unfrozen.',
      'Updating `board` creates a NEW root `board` reference intentionally so subscribers notice the change.',
    ],
  },
  {
    id: 'sc-q8',
    topicId: 'week-1/shallow-copy',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'top-vs-nested-spread',
    learningObjective: 'Trace diverging top-level edits vs shared nested edits after shallow spread',
    prompt: 'What does this script print?',
    codeSnippet: `const a = { title: "v1", tags: ["js"] };
const b = { ...a };
b.title = "v2";
b.tags.push("web");
console.log(a.title, a.tags.length);`,
    explanation:
      '`b.title = "v2"` writes on `b` only, leaving `a.title === "v1"`. However, `b.tags` shares the same array Heap reference as `a.tags`, so `b.tags.push("web")` increases `a.tags.length` to `2`.',
    hints: ['Track top-level `title` separately from nested array `tags`.'],
    options: ['v1 2', 'v2 2', 'v1 1', 'v2 1'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: shallow spread separates top-level properties (`title` stays `"v1"`) while aliasing nested `tags` (`length` becomes `2`).',
      '`b.title = "v2"` does not touch `a.title`.',
      '`b.tags.push("web")` mutates the shared `tags` array.',
      'Exact reverse of shallow copy rules.',
    ],
    executionSequence: [
      '`a` allocates `{ title: "v1", tags: Arr#1(["js"]) }`.',
      '`b = { ...a }` allocates new outer object copying `"v1"` and `Arr#1` pointer.',
      '`b.title = "v2"` updates only `b.title`.',
      '`b.tags.push("web")` mutates `Arr#1` -> `a.tags.length === 2`.',
    ],
  },
  {
    id: 'sc-q9',
    topicId: 'week-1/shallow-copy',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'array-of-objects-slice',
    learningObjective: 'Trace `.slice()` on an array containing objects',
    prompt: 'What prints to the console?',
    codeSnippet: `const users = [{ name: "Sam" }, { name: "Mia" }];
const copy = users.slice();
copy.push({ name: "Leo" });
copy[0].name = "Sammy";
console.log(users.length, users[0].name);`,
    explanation:
      '`copy` is a separate array container, so `copy.push(...)` leaves `users.length` at `2`. Yet `copy[0]` and `users[0]` still reference the same object, so `copy[0].name = "Sammy"` updates `users[0].name`!',
    hints: ['Separate container length (`copy.push`) from element reference (`copy[0].name`).'],
    options: ['2 Sammy', '3 Sammy', '2 Sam', '3 Sam'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `users.length` stayed `2` (distinct outer array), while `users[0].name` mutated to `"Sammy"` (shared element object).',
      '`.slice()` created a separate outer array, so `push` on `copy` did not grow `users`.',
      '`.slice()` only shallow-copies element pointers.',
      'Both wrong: length stays `2` and element 0 mutates.',
    ],
    executionSequence: [
      '`users` holds `[Obj#1("Sam"), Obj#2("Mia")]`.',
      '`copy = users.slice()` creates new Array `[Obj#1, Obj#2]`.',
      '`copy.push(Obj#3)` makes `copy.length === 3`, `users.length === 2`.',
      '`copy[0].name = "Sammy"` mutates `Obj#1`, so `users[0].name === "Sammy"`.',
    ],
  },
  {
    id: 'sc-q10',
    topicId: 'week-1/shallow-copy',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'spread-override-sequence',
    learningObjective: 'Trace spread override order with explicit properties before and after spread',
    prompt: 'What gets logged?',
    codeSnippet: `const base = { host: "local", port: 3000 };
const next = { host: "ignore", ...base, port: 8080 };
console.log(next.host, next.port);`,
    explanation:
      'Properties evaluate left-to-right: `...base` overwrites initial `host: "ignore"` with `"local"`, then trailing `port: 8080` overwrites `base.port` (`3000`) with `8080`.',
    hints: ['Check which key sits *after* `...base` and which sits *before* `...base`.'],
    options: ['local 8080', 'ignore 8080', 'local 3000', 'ignore 3000'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: later keys win—`...base` overwrites `host`, and trailing `port: 8080` overwrites `base.port`.',
      '`...base` appeared AFTER `host: "ignore"`, overwriting it with `"local"`.',
      '`port: 8080` came AFTER `...base`.',
      'Both overrides applied in left-to-right order.',
    ],
    executionSequence: [
      'Start literal with `host = "ignore"`.',
      'Spread `...base` sets `host = "local"`, `port = 3000`.',
      'Set `port = 8080`.',
      'Result: `{ host: "local", port: 8080 }`.',
    ],
  },
  {
    id: 'sc-q11',
    topicId: 'week-1/shallow-copy',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'multi-source-shallow-merge',
    learningObjective: 'Notice nested object overwrite vs merge in shallow `Object.assign`/`...`',
    prompt: 'Carefully trace nested keys during object spread. What logs?',
    codeSnippet: `const a = { ui: { dark: true, compact: false } };
const b = { ui: { dark: false } };
const merged = { ...a, ...b };
console.log(merged.ui.dark, merged.ui.compact);`,
    explanation:
      'Object spread does NOT deep-merge nested objects: `...b` replaces the entire `ui` property pointer with `{ dark: false }`, losing `compact` (`undefined`).',
    hints: ['Does `{ ...a, ...b }` merge nested `.ui` objects or replace top-level `ui` whole?'],
    options: [
      'false undefined',
      'false false',
      'true false',
      'TypeError: compact missing',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: shallow spread replaces `merged.ui` with `b.ui` (`{ dark: false }`), so `compact` is `undefined`.',
      'Deep merging requires writing `ui: { ...a.ui, ...b.ui }` explicitly.',
      '`...b` wins on top-level key `ui`, changing `dark` to `false`.',
      'Reading a missing property on an object safely returns `undefined`.',
    ],
    executionSequence: [
      '`...a` sets `merged.ui = a.ui`.',
      '`...b` overwrites `merged.ui = b.ui` (`{ dark: false }`).',
      '`merged.ui.dark` is `false`, `merged.ui.compact` is `undefined`.',
    ],
  },
  {
    id: 'sc-q12',
    topicId: 'week-1/shallow-copy',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'reverse-after-copy-forgotten',
    learningObjective: 'Spot why omitting `[...items]` before `.reverse()` mutates caller data',
    prompt:
      'Why does `formatConfig(userCfg)` leave `userCfg.theme` overwritten after copying?',
    codeSnippet: `function formatConfig(userCfg) {
  const clone = Object.assign(userCfg, { formatted: true });
  clone.theme = "high-contrast";
  return clone;
}`,
    explanation:
      'Passing `userCfg` directly as the first target argument to `Object.assign` mutates `userCfg` in place instead of creating `{}` first.',
    hints: ['Inspect the first argument to `Object.assign(...)`.'],
    options: [
      '`Object.assign` mutates its first argument (`userCfg`) instead of a fresh `{}` object',
      '`Object.assign` converts `clone` into `undefined`',
      '`formatted: true` locks `clone` onto `userCfg`',
      'Strings like `"high-contrast"` cannot sit inside spread objects',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: write `const clone = { ...userCfg, formatted: true, theme: "high-contrast" };` or pass `{}` first to `Object.assign`.',
      '`Object.assign` returns its mutated first target.',
      'The target reference equality caused mutation.',
      'Strings work normally.',
    ],
  },
  {
    id: 'sc-q13',
    topicId: 'week-1/shallow-copy',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-nested-clone-merge',
    learningObjective: 'Preserve untouched nested sibling keys when merging two option objects',
    prompt:
      '`mergeTheme(baseCfg, patchCfg)` uses shallow spread `{ ...baseCfg, ...patchCfg }`, accidentally wiping out `baseCfg.colors.bg` when `patchCfg` passes `{ colors: { text: "#fff" } }`. Fix `mergeTheme` so nested `colors` keys merge cleanly without mutating either input.',
    codeSnippet: `function mergeTheme(baseCfg, patchCfg) {
  return {
    ...baseCfg,
    ...patchCfg,
  };
}`,
    starterCode: `function mergeTheme(baseCfg, patchCfg) {
  return {
    ...baseCfg,
    ...patchCfg,
  };
}`,
    explanation:
      'Explicitly spreading `colors: { ...baseCfg.colors, ...patchCfg.colors }` merges the nested `colors` sub-object cleanly without dropping existing keys or mutating inputs.',
    hints: [
      'Handle missing `patchCfg.colors` safely via `...(patchCfg?.colors ?? {})`.',
    ],
    testCases: [
      {
        id: 'sc-fix-1',
        description: 'preserves nested base colors when patching single color key',
        assertionCode:
          'const base = { font: "Inter", colors: { bg: "#000", text: "#eee" } }; const next = mergeTheme(base, { colors: { text: "#fff" } }); assert.deepEqual(next, { font: "Inter", colors: { bg: "#000", text: "#fff" } });',
      },
      {
        id: 'sc-fix-2',
        description: 'works cleanly when patchCfg omits colors and never mutates base',
        assertionCode:
          'const base = { font: "Inter", colors: { bg: "#000", text: "#eee" } }; const next = mergeTheme(base, { font: "Mono" }); assert.deepEqual(next, { font: "Mono", colors: { bg: "#000", text: "#eee" } }); assert.equal(base.font, "Inter"); assert.notEqual(next.colors, base.colors);',
      },
    ],
  },
  {
    id: 'sc-q14',
    topicId: 'week-1/shallow-copy',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'array-of-objects-safe-update',
    learningObjective: 'Clone targeted element objects inside a shallow array copy to prevent aliasing bugs',
    prompt:
      '`cloneAndBoost(users, bonus)` does `const copy = [...users]` and loops updating `u.points += bonus`, which mutates the caller’s `users` objects! Fix `cloneAndBoost` so the returned array contains fresh user objects with boosted `points` while original `users` objects keep their original points.',
    codeSnippet: `function cloneAndBoost(users, bonus) {
  const copy = [...users];
  for (const u of copy) {
    u.points += bonus;
  }
  return copy;
}`,
    starterCode: `function cloneAndBoost(users, bonus) {
  const copy = [...users];
  for (const u of copy) {
    u.points += bonus;
  }
  return copy;
}`,
    explanation:
      'Using `users.map((u) => ({ ...u, points: u.points + bonus }))` clones each element object alongside the outer array.',
    hints: ['Shallow `[...users]` only copied the array wrapper; spread each object with `.map(...)`.'],
    testCases: [
      {
        id: 'sc-fix2-1',
        description: 'boosts every user score cleanly',
        assertionCode:
          'assert.deepEqual(cloneAndBoost([{ name: "A", points: 10 }, { name: "B", points: 20 }], 5), [{ name: "A", points: 15 }, { name: "B", points: 25 }]);',
      },
      {
        id: 'sc-fix2-2',
        description: 'does not mutate original array or element objects',
        assertionCode:
          'const input = [{ name: "A", points: 10 }]; const out = cloneAndBoost(input, 5); assert.equal(input[0].points, 10); assert.notEqual(out[0], input[0]);',
      },
    ],
  },
  {
    id: 'sc-q15',
    topicId: 'week-1/shallow-copy',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'manual-shallow-copy',
    learningObjective: 'Implement shallow copying from scratch using `Object.keys` / `Array.isArray`',
    prompt:
      'Implement `shallowClone(value)` supporting arrays (return a new array with identical elements), plain non-null objects (return a new object with own enumerable keys), and returning primitives/null unchanged.',
    requirements: [
      'Return primitives (`null`, `undefined`, numbers, strings, booleans) directly.',
      'Return a new array (`value.slice()` or `[...value]`) when `Array.isArray(value)`.',
      'Return a new plain object copying own enumerable properties when given a non-null object.',
    ],
    examples: [
      { input: 'shallowClone({ a: 1, b: [2] })', output: '{ a: 1, b: [2] } (new outer ref, same b ref)' },
    ],
    starterCode: `function shallowClone(value) {
  // Implement 1-level shallow copy for arrays and plain objects
}`,
    explanation:
      'Understanding shallow cloning under the hood makes it obvious why `copy.b === orig.b` stays true after a 1-level copy.',
    hints: ['Check `value === null || typeof value !== "object"`, then `Array.isArray(value)`.'],
    testCases: [
      {
        id: 'sc-code1-1',
        description: 'copies object 1 level without deep-cloning nested references',
        assertionCode:
          'const inner = [1, 2]; const orig = { n: 5, arr: inner }; const c = shallowClone(orig); assert.notEqual(c, orig); assert.deepEqual(c, orig); assert.equal(c.arr === orig.arr, true);',
      },
      {
        id: 'sc-code1-2',
        description: 'copies arrays 1 level and preserves primitives/null',
        assertionCode:
          'const a = [1, { x: 2 }]; const b = shallowClone(a); assert.notEqual(b, a); assert.equal(b[1] === a[1], true); assert.equal(shallowClone(null), null); assert.equal(shallowClone(42), 42);',
      },
    ],
  },
  {
    id: 'sc-q16',
    topicId: 'week-1/shallow-copy',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'omit-keys-shallow',
    learningObjective: 'Create an immutable `omitKeys(obj, keysToDrop)` utility using shallow copying',
    prompt:
      'Implement `omitKeys(obj, keysToDrop)` returning a brand-new shallow object containing all own enumerable properties of `obj` EXCEPT keys listed in `keysToDrop` array, leaving `obj` untouched.',
    requirements: [
      'Do NOT call `delete obj[key]` on the input `obj`.',
      'Return a new object omitting every key present in `keysToDrop`.',
    ],
    examples: [
      {
        input: 'omitKeys({ id: 1, password: "123", role: "user" }, ["password"])',
        output: '{ id: 1, role: "user" }',
      },
    ],
    starterCode: `function omitKeys(obj, keysToDrop) {
  // Return new shallow copy without keysToDrop
}`,
    explanation:
      'Building a fresh object via `Object.entries` / `Set` avoids mutating caller objects with `delete` while returning a clean sanitized view.',
    hints: ['Wrap `keysToDrop` in `new Set(keysToDrop)` and copy non-matching keys onto a fresh `{}`.'],
    testCases: [
      {
        id: 'sc-code2-1',
        description: 'removes specified sensitive keys cleanly',
        assertionCode:
          'assert.deepEqual(omitKeys({ id: 1, password: "123", role: "user" }, ["password"]), { id: 1, role: "user" });',
      },
      {
        id: 'sc-code2-2',
        description: 'does not mutate input object and always returns a new object',
        assertionCode:
          'const orig = { a: 1, b: 2 }; const res = omitKeys(orig, []); assert.deepEqual(res, { a: 1, b: 2 }); assert.notEqual(res, orig);',
      },
    ],
  },
];
