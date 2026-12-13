import type { PracticeQuestion } from '@/content/types';

export const objectReferencesMutationQuestions: PracticeQuestion[] = [
  {
    id: 'orm-q1',
    topicId: 'week-1/object-references-mutation',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'shared-reference-alias',
    learningObjective: 'Understand what variable assignment copies for objects',
    prompt:
      'When `const profileB = profileA` runs for an object `profileA`, what gets stored inside `profileB`?',
    explanation:
      'Variable assignment copies the memory pointer (reference address) to the existing Heap object, so both bindings alias the exact same object.',
    hints: ['Does `=` deep-clone objects in JavaScript?'],
    options: [
      'A copy of the reference pointing to the exact same Heap object as `profileA`',
      'An independent deep clone of `profileA`',
      'A frozen read-only view of `profileA`',
      'Only primitive properties of `profileA`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: JavaScript never clones objects on `=` assignment; only the reference pointer copies.',
      'Cloning requires spread, `Object.assign`, `structuredClone`, etc.',
      'Aliases remain completely mutable unless frozen explicitly.',
      'All nested objects inside `profileA` stay reachable through the same object reference.',
    ],
  },
  {
    id: 'orm-q2',
    topicId: 'week-1/object-references-mutation',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'array-aliasing',
    learningObjective: 'Recognize in-place mutating array methods on aliased arrays',
    prompt:
      'Which array operation mutates the shared Heap array in place (affecting every variable aliasing it)?',
    explanation:
      '`.sort()`, `.reverse()`, `.splice()`, and `.push()` mutate the array directly. Methods like `.map()`, `.filter()`, and `.toSorted()` allocate a new array.',
    hints: ['Think carefully about `.sort()` vs `.toSorted()` / `.filter()`.'],
    options: [
      '`items.sort()`',
      '`items.filter(x => x > 0)`',
      '`items.map(x => x * 2)`',
      '`[...items]`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.sort()` mutates the array in place (prefer `.toSorted()` or `[...items].sort()` for non-mutating sorting).',
      '`.filter()` always allocates and returns a new array.',
      '`.map()` creates a brand-new array.',
      'Array spread `[...items]` creates a new shallow copy.',
    ],
  },
  {
    id: 'orm-q3',
    topicId: 'week-1/object-references-mutation',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'shared-default-trap',
    learningObjective: 'Spot shared mutable object defaults created outside a factory or function',
    prompt:
      'Suppose a helper defines `function createUser(name, perms = DEFAULT_PERMS)` where `DEFAULT_PERMS = { edit: false }`. If `user1.perms.edit = true` runs, what happens to `user2` created later without passing `perms`?',
    explanation:
      'Passing or defaulting to a module-level object literal `DEFAULT_PERMS` makes every user share that identical Heap object, so mutating `user1.perms` silently alters `user2.perms`.',
    hints: ['How many `{ edit: false }` objects were allocated?'],
    options: [
      '`user2.perms.edit` becomes `true` too because both share `DEFAULT_PERMS`',
      '`DEFAULT_PERMS` automatically deep-clones on every function call',
      'Mutating `user1.perms.edit` throws `TypeError` automatically',
      '`user2` gets `undefined` instead of `DEFAULT_PERMS`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: put `{ edit: false }` inline inside parameter defaults (`perms = { edit: false }`) or spread it inside the function so each call gets a fresh object.',
      'Default values are references if pre-allocated outside; only inline literals inside the default expression allocate freshly per call.',
      'Plain object defaults are not frozen automatically.',
      'Both point to the same mutated `DEFAULT_PERMS`.',
    ],
  },
  {
    id: 'orm-q4',
    topicId: 'week-1/object-references-mutation',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'object-freeze-shallow',
    learningObjective: 'Identify what `Object.freeze(obj)` protects and what it misses',
    prompt:
      'If `const user = Object.freeze({ name: "Ada", stats: { logins: 1 } });` runs, what happens if code executes `user.stats.logins = 2`?',
    explanation:
      '`Object.freeze` is shallow: it freezes `user.name` and prevents `user.stats = ...`, but `user.stats` still points to an unfrozen nested Heap object whose properties can change.',
    hints: ['Does `Object.freeze` recurse into nested objects automatically?'],
    options: [
      '`user.stats.logins` updates to `2` because `Object.freeze` is shallow',
      'It throws `TypeError` because `Object.freeze` recursively freezes all nested objects',
      '`user.stats` becomes `null`',
      '`user.name` mutates alongside `logins`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: nested objects require recursive freezing (`deepFreeze`) to lock nested properties.',
      '`Object.freeze` only freezes own top-level properties of that single object.',
      '`user.stats` stays intact and mutable.',
      '`user.name` IS protected directly by top-level `Object.freeze`.',
    ],
  },
  {
    id: 'orm-q5',
    topicId: 'week-1/object-references-mutation',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'break-reference-edge',
    learningObjective: 'Distinguish severing an object reference link vs mutating shared contents',
    prompt:
      'Given `const a = { nested: { v: 1 } }; const b = a;`, which change affects ONLY `b` without affecting `a`?',
    explanation:
      'You cannot reassign `const b`, and mutating `b.nested` or `b.nested.v` mutates the single shared object `a`. Wait: none of mutations on `b` itself isolate unless `b` was first assigned a fresh copy (`let b = { ...a, nested: { ...a.nested } }`) or re-pointed to a new object.',
    hints: ['Check carefully whether ANY mutation on the shared `const b = a` reference avoids touching `a`!'],
    options: [
      'Nothing written through `b` directly can stay isolated while `a === b`; you must first create a new object (like `{ ...a, nested: { ...a.nested } }`) before writing',
      'Executing `b.nested = { v: 2 }` affects only `b`',
      'Executing `delete b.nested` leaves `a.nested` intact',
      'Using `Object.assign(b, { x: 2 })` forks a new copy into `b`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: while `a` and `b` hold the exact same reference address, every property write/delete through `b` is visible on `a`.',
      '`b.nested = { v: 2 }` mutates the `.nested` slot of the shared root object `a` too!',
      '`delete b.nested` deletes the property from the single shared object `a`.',
      '`Object.assign(target, src)` mutates `target` (`b`, which IS `a`) in place!',
    ],
  },
  {
    id: 'orm-q6',
    topicId: 'week-1/object-references-mutation',
    type: 'scenario',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'state-mutation-skips-render',
    learningObjective: 'Diagnose why mutating nested state before committing `commitState(state)` skips subscriber updates',
    prompt:
      'In a UI state store, a developer writes: `state.todos.push(newItem); commitState(state);`. The array grows in memory, yet subscribed views never update. Why?',
    explanation:
      '`commitState(state)` passes the exact same Heap array/object reference back into the store. Because `Object.is(prevState, state)` returns `true`, reference-based change detection assumes nothing changed and skips notifying listeners.',
    hints: ['How do immutable stores check quickly whether state changed?'],
    options: [
      'Mutating `state.todos` kept the root `state` reference identical (`Object.is(prev, next) === true`), so change detection skipped notifications',
      '`.push()` runs asynchronously after DOM updates finish',
      '`commitState` strips properties named `todos`',
      'Browsers forbid `.push()` inside event handlers',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: returning `{ ...state, todos: [...state.todos, newItem] }` allocates new references so `Object.is` detects the update cleanly.',
      '`.push()` is completely synchronous.',
      '`todos` is an ordinary property name.',
      '`.push()` is valid anywhere, just incompatible with immutable state identity checks.',
    ],
  },
  {
    id: 'orm-q7',
    topicId: 'week-1/object-references-mutation',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'cache-corruption-by-caller',
    learningObjective: 'Protect internal module/cache state against caller mutations',
    prompt:
      'An in-memory config cache exports `getDefaults()` which returns the cached object directly. One caller tweaks `const cfg = getDefaults(); cfg.timeout = 99999;` for one slow endpoint—and suddenly every endpoint in the app uses `99999ms`. What is the clean fix?',
    explanation:
      'Returning an internal mutable reference lets any consumer corrupt shared cache state. Return a copy (or frozen copy) from `getDefaults()` so caller edits stay local.',
    hints: ['Think about defensive copying at API boundaries.'],
    options: [
      'Return a clone (e.g. `structuredClone(defaults)` or shallow copy `{ ...defaults }`) from `getDefaults()`',
      'Declare `const cfg` instead of `let cfg` in the caller',
      'Pass `defaults` through `typeof` first',
      'Switch module variables from `const` to `var`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: defensive copying at read boundaries breaks aliasing between shared cache and caller.',
      '`const cfg` only stops `cfg = ...`, NOT `cfg.timeout = 99999`.',
      '`typeof` does not protect references.',
      '`var` still holds the same shared object pointer.',
    ],
  },
  {
    id: 'orm-q8',
    topicId: 'week-1/object-references-mutation',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'nested-mutation-trace',
    learningObjective: 'Trace shared nested object updates across two pointers',
    prompt: 'What gets logged by this snippet?',
    codeSnippet: `const original = { user: { score: 10 } };
const alias = original;
alias.user.score += 5;
console.log(original.user.score);`,
    explanation:
      '`alias` and `original` reference the identical root object and `user` object. Incrementing `alias.user.score` changes `original.user.score` to `15`.',
    hints: ['Count how many objects exist in the Heap here.'],
    options: ['15', '10', '5', 'undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: both variables navigate to the single `{ score: 15 }` object.',
      '`alias = original` did not clone `original`.',
      '`+= 5` adds 5 to `10` -> `15`.',
      '`user.score` remains defined and numeric.',
    ],
    executionSequence: [
      'Allocate `user = { score: 10 }` and root `original`.',
      '`alias = original` copies pointer to root object.',
      '`alias.user.score += 5` updates `score` to `15`.',
      '`original.user.score` reads `15`.',
    ],
  },
  {
    id: 'orm-q9',
    topicId: 'week-1/object-references-mutation',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'sort-in-place-trap',
    learningObjective: 'Notice `.sort()` mutates its receiver even when assigned to another variable',
    prompt: 'What does `console.log` print?',
    codeSnippet: `const nums = [3, 1, 2];
const sorted = nums.sort((a, b) => a - b);
console.log(nums[0], sorted === nums);`,
    explanation:
      'Array `.sort()` mutates `nums` in place AND returns `nums` itself, so `nums[0]` becomes `1` and `sorted === nums` is `true`!',
    hints: ['Check both what `.sort()` changes inside `nums` AND what reference `.sort()` returns.'],
    options: ['1 true', '3 false', '1 false', '3 true'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.sort()` sorts the existing array in place (`nums[0] === 1`) and returns the same reference (`true`).',
      '`.filter()`/`[...nums].sort()` would produce `3 false`; `.sort()` mutates `nums` itself.',
      '`.sort()` returns the original reference (`sorted === nums` is `true`), not a new array.',
      'Sorting ascending moves `1` to index 0.',
    ],
    executionSequence: [
      '`nums` points to `[3, 1, 2]`.',
      '`nums.sort(...)` reorders elements in place to `[1, 2, 3]` and returns `nums`.',
      '`nums[0]` is `1`, and `sorted === nums` is `true`.',
    ],
  },
  {
    id: 'orm-q10',
    topicId: 'week-1/object-references-mutation',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'reassign-property-link',
    learningObjective: 'Trace reassigning a property to a new object vs mutating the previous object',
    prompt: 'Trace `refA` vs `refB` carefully. What prints?',
    codeSnippet: `const refA = { child: { n: 1 } };
const oldChild = refA.child;
refA.child = { n: 2 };
oldChild.n = 99;
console.log(refA.child.n, oldChild.n);`,
    explanation:
      '`oldChild` holds the reference to `{ n: 1 }`. Reassigning `refA.child = { n: 2 }` swings `refA.child` to a brand-new Heap object, so changing `oldChild.n = 99` leaves `refA.child.n` at `2`.',
    hints: ['Draw the arrow from `oldChild` vs `refA.child` after line 3 runs!'],
    options: ['2 99', '99 99', '2 1', '1 99'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `refA.child` points to `{ n: 2 }` while `oldChild` still points to the old `{ n: 99 }` object.',
      'Line 3 detached `refA.child` from `oldChild` by pointing it to a fresh object.',
      '`oldChild.n = 99` updated the old object to `99`.',
      '`refA.child` already switched to `{ n: 2 }` on line 3.',
    ],
    executionSequence: [
      '`refA.child` points to HeapObj#1 `{ n: 1 }`.',
      '`oldChild` copies pointer to HeapObj#1.',
      '`refA.child = { n: 2 }` creates HeapObj#2 and points `refA.child` there.',
      '`oldChild.n = 99` updates HeapObj#1; `refA.child.n` remains `2`.',
    ],
  },
  {
    id: 'orm-q11',
    topicId: 'week-1/object-references-mutation',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'object-assign-mutation',
    learningObjective: 'Remember `Object.assign(target, source)` mutates its FIRST argument',
    prompt: 'What is printed?',
    codeSnippet: `const base = { a: 1, b: 2 };
const merged = Object.assign(base, { b: 20, c: 30 });
console.log(base.b, merged === base);`,
    explanation:
      '`Object.assign` copies source properties into its FIRST argument (`base`) and returns that mutated `base` reference. To copy cleanly without mutating `base`, pass `{}` as the first argument.',
    hints: ['Look closely at the first argument passed into `Object.assign(...)`.'],
    options: ['20 true', '2 false', '20 false', '2 true'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: passing `base` as target mutates `base.b` to `20` and returns `base` itself (`true`).',
      'Only `Object.assign({}, base, ...)` leaves `base.b === 2` and returns a new object.',
      '`Object.assign` always returns its first argument (`target`).',
      'Key `b` in the source overwrote `base.b` to `20`.',
    ],
    executionSequence: [
      '`base` starts as `{ a: 1, b: 2 }`.',
      '`Object.assign(base, ...)` mutates `base` directly to `{ a: 1, b: 20, c: 30 }` and returns `base`.',
      '`base.b` is `20` and `merged === base` is `true`.',
    ],
  },
  {
    id: 'orm-q12',
    topicId: 'week-1/object-references-mutation',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'array-fill-shared-ref',
    learningObjective: 'Recognize the classic `Array(n).fill({})` shared-reference trap',
    prompt:
      'Why does updating `rows[0].done = true` turn ALL 3 rows’ `done` property to `true`?',
    codeSnippet: `const rows = Array(3).fill({ done: false });
rows[0].done = true;
console.log(rows[2].done); // true!`,
    explanation:
      '`.fill({ done: false })` passes ONE object reference into `.fill()`, copying that exact pointer into indices 0, 1, and 2.',
    hints: ['How many `{ done: false }` objects were created before `.fill()` ran?'],
    options: [
      '`.fill({})` puts the exact same Heap object reference into every slot; use `Array.from({ length: 3 }, () => ({ done: false }))` instead',
      '`Array(3)` freezes index 0 and forwards writes to index 2',
      '`done: false` is a global symbol shared by all arrays',
      '`const rows` merges all boolean properties together',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.fill()` evaluates its argument ONCE; `Array.from(..., () => ({ ... }))` runs the callback separately per slot.',
      '`Array(3)` creates normal slots; aliasing came from `.fill(obj)`.',
      'Booleans inside objects are normal properties.',
      '`const` has nothing to do with array slot aliasing.',
    ],
  },
  {
    id: 'orm-q13',
    topicId: 'week-1/object-references-mutation',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'array-fill-fix',
    learningObjective: 'Fix `Array(n).fill({})` shared object matrix/row initialization bug',
    prompt:
      '`createGrid(size)` initializes all rows with the exact same array object via `.fill()`, so toggling cell `[0][0]` mutates every row! Fix `createGrid(size)` so mutating `grid[0][0] = 1` leaves `grid[1][0]` as `0`.',
    codeSnippet: `function createGrid(size) {
  return Array(size).fill(Array(size).fill(0));
}`,
    starterCode: `function createGrid(size) {
  return Array(size).fill(Array(size).fill(0));
}`,
    explanation:
      'Using `Array.from({ length: size }, () => Array(size).fill(0))` allocates a fresh inner array for each row (primitive `0` is safe inside `.fill(0)`!).',
    hints: ['Use `Array.from({ length: size }, () => Array(size).fill(0))`.'],
    testCases: [
      {
        id: 'orm-fix-1',
        description: 'creates size x size zero grid',
        assertionCode:
          'assert.deepEqual(createGrid(2), [[0, 0], [0, 0]]);',
      },
      {
        id: 'orm-fix-2',
        description: 'updating row 0 does not mutate row 1',
        assertionCode:
          'const g = createGrid(3); g[0][1] = 1; assert.equal(g[1][1], 0); assert.equal(g[2][1], 0);',
      },
    ],
  },
  {
    id: 'orm-q14',
    topicId: 'week-1/object-references-mutation',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'non-mutating-sort-fix',
    learningObjective: 'Prevent `.sort()` from mutating caller input arrays',
    prompt:
      '`topScores(scores, count)` sorts `scores` in place before slicing, corrupting the caller’s original array order. Fix it so it returns the top `count` highest scores descending while leaving the caller’s `scores` array in its original order.',
    codeSnippet: `function topScores(scores, count) {
  return scores.sort((a, b) => b - a).slice(0, count);
}`,
    starterCode: `function topScores(scores, count) {
  return scores.sort((a, b) => b - a).slice(0, count);
}`,
    explanation:
      'Copying first via `[...scores].sort(...)` keeps sorting isolated to a new array without touching the caller’s array.',
    hints: ['Use `[...scores].sort((a, b) => b - a).slice(0, count)`.'],
    testCases: [
      {
        id: 'orm-fix2-1',
        description: 'returns highest scores descending',
        assertionCode: 'assert.deepEqual(topScores([10, 50, 20, 40], 2), [50, 40]);',
      },
      {
        id: 'orm-fix2-2',
        description: 'keeps original scores array order intact',
        assertionCode:
          'const input = [10, 50, 20, 40]; topScores(input, 2); assert.deepEqual(input, [10, 50, 20, 40]);',
      },
    ],
  },
  {
    id: 'orm-q15',
    topicId: 'week-1/object-references-mutation',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'safe-toggle-todo',
    learningObjective: 'Return new object/array references when updating an item in state',
    prompt:
      'Write `toggleTaskDone(tasks, targetId)` returning a new array where any task matching `task.id === targetId` is replaced with a new object toggling `done: !task.done`, leaving unrelated tasks and original objects unmutated.',
    requirements: [
      'Return a brand-new array (do not mutate `tasks`).',
      'When `task.id === targetId`, return `{ ...task, done: !task.done }` (do not mutate `task.done` in place).',
      'Preserve other tasks unchanged.',
    ],
    examples: [
      {
        input: 'toggleTaskDone([{ id: 1, done: false }, { id: 2, done: true }], 1)',
        output: '[{ id: 1, done: true }, { id: 2, done: true }]',
      },
    ],
    starterCode: `function toggleTaskDone(tasks, targetId) {
  // Immutably toggle matching task
}`,
    explanation:
      'Immutably mapping `{ ...task, done: !task.done }` updates UI references cleanly while preserving old state snapshots for comparison.',
    hints: ['Use `tasks.map((t) => (t.id === targetId ? { ...t, done: !t.done } : t))`.'],
    testCases: [
      {
        id: 'orm-code1-1',
        description: 'toggles only target task cleanly',
        assertionCode:
          'assert.deepEqual(toggleTaskDone([{ id: 1, done: false }, { id: 2, done: true }], 1), [{ id: 1, done: true }, { id: 2, done: true }]);',
      },
      {
        id: 'orm-code1-2',
        description: 'leaves original array and original task object untouched',
        assertionCode:
          'const t1 = { id: 1, done: false }; const list = [t1]; const updated = toggleTaskDone(list, 1); assert.equal(t1.done, false); assert.notEqual(updated, list); assert.notEqual(updated[0], t1);',
      },
    ],
  },
  {
    id: 'orm-q16',
    topicId: 'week-1/object-references-mutation',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'immutable-nested-path-update',
    learningObjective: 'Apply structural sharing when updating a nested property immutably',
    prompt:
      'Write `updateUserEmail(state, newEmail)` for state shaped `{ user: { profile: { email }, settings: { ... } }, meta: { ... } }`. Return a new state object updating `state.user.profile.email` to `newEmail` while keeping `state.user.settings` and `state.meta` sharing their original references (structural sharing).',
    requirements: [
      'Do not mutate `state`, `state.user`, or `state.user.profile`.',
      'Allocate new objects only along the changed spine (`state`, `user`, `profile`).',
      'Preserve exact object identity (`===`) for untouched siblings `state.user.settings` and `state.meta`.',
    ],
    examples: [
      {
        input: 'updateUserEmail(state, "new@dev.io").user.profile.email',
        output: '"new@dev.io"',
      },
    ],
    starterCode: `function updateUserEmail(state, newEmail) {
  // Perform structural sharing update along state -> user -> profile
}`,
    explanation:
      'Structural sharing clones only the ancestor path above the edit, giving O(depth) updates while keeping unaffected subtrees identical by reference (`===`) for memoized UI selectors.',
    hints: [
      'Nest spread updates: `{ ...state, user: { ...state.user, profile: { ...state.user.profile, email: newEmail } } }`.',
    ],
    testCases: [
      {
        id: 'orm-code2-1',
        description: 'updates nested email without mutating original',
        assertionCode:
          'const s = { user: { profile: { email: "a@b.c" }, settings: { dark: true } }, meta: { v: 1 } }; const n = updateUserEmail(s, "x@y.z"); assert.equal(n.user.profile.email, "x@y.z"); assert.equal(s.user.profile.email, "a@b.c");',
      },
      {
        id: 'orm-code2-2',
        description: 'preserves reference identity for untouched sibling branches',
        assertionCode:
          'const s = { user: { profile: { email: "a@b.c" }, settings: { dark: true } }, meta: { v: 1 } }; const n = updateUserEmail(s, "x@y.z"); assert.equal(n.user.settings === s.user.settings, true); assert.equal(n.meta === s.meta, true); assert.equal(n.user === s.user, false);',
      },
    ],
  },
];
