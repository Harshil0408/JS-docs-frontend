import type { PracticeQuestion } from '@/content/types';

export const objectCreationPrototypesQuestions: PracticeQuestion[] = [
  {
    id: 'w2-proto-q1',
    topicId: 'week-2/object-creation-prototypes',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'prototype-fallback',
    learningObjective: 'Understand how JavaScript reads a missing property via prototype lookup',
    prompt:
      'When you read `dog.eat()` and `dog` does not have an `eat` property on itself, what does JavaScript do next?',
    explanation:
      'JavaScript checks `dog` first, then follows the hidden `[[Prototype]]` link upward object by object until it finds `eat` or reaches `null`.',
    hints: [
      'JavaScript looks upward along backup objects connected by `[[Prototype]]`.',
    ],
    options: [
      'It checks `dog`’s prototype object, and keeps walking up until `null`',
      'It immediately throws a TypeError before checking anywhere else',
      'It searches inside child objects created later in the script',
      'It copies every method from `Object.prototype` onto `dog` at creation time',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: JavaScript walks the prototype chain automatically on property reads.',
      'No error happens when reading a missing property; it only checks up to `null` and returns `undefined`.',
      'Lookup goes from child upward to parent prototype, never downward.',
      'Objects link to prototypes dynamically instead of copying all methods upfront.',
    ],
  },
  {
    id: 'w2-proto-q2',
    topicId: 'week-2/object-creation-prototypes',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'object-create',
    learningObjective: 'Know how Object.create(proto) links two objects directly',
    prompt:
      'What does `const child = Object.create(parent)` do?',
    explanation:
      '`Object.create(parent)` returns a brand-new empty object whose `[[Prototype]]` links directly to `parent`.',
    hints: [
      'Think about whether properties get copied or linked.',
    ],
    options: [
      'Creates an empty object `child` linked to `parent` as its prototype',
      'Clones every key of `parent` onto `child` as own properties',
      'Mutates `parent` to add a `child` property on it',
      'Locks `parent` so nobody can change `parent` properties anymore',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `child` starts empty with `Object.getPrototypeOf(child) === parent`.',
      'No properties are copied; `child` delegates reads up to `parent`.',
      '`Object.create` never alters the `parent` object.',
      'Properties on `parent` can still change normally unless frozen.',
    ],
  },
  {
    id: 'w2-proto-q3',
    topicId: 'week-2/object-creation-prototypes',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'shadowing-assignment',
    learningObjective: 'Distinguish reading from writing properties that exist on a prototype',
    prompt:
      'Suppose `proto = { role: "guest" }` and `user = Object.create(proto)`. If you run `user.role = "admin"`, what happens to `proto.role`?',
    explanation:
      'Assigning `user.role = "admin"` creates an own `role` property directly on `user` (shadowing), leaving `proto.role` as `"guest"`.',
    hints: [
      'Writing a property normally writes onto the left-side object (`user`), not its prototype.',
    ],
    options: [
      '`proto.role` stays `"guest"`, and `user` gets its own `role: "admin"` property',
      '`proto.role` changes to `"admin"` because both objects share `role`',
      'JavaScript throws an error when writing a property that already exists on a prototype',
      'Both `user.role` and `proto.role` become `undefined`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: simple property writes attach directly to `user` without changing the prototype.',
      'Only reading walks up the chain; simple assignment stops on the target object `user`.',
      'Shadowing is normal and allowed unless the prototype property is non-writable.',
      'Assignment sets `"admin"` cleanly on `user`.',
    ],
  },
  {
    id: 'w2-proto-q4',
    topicId: 'week-2/object-creation-prototypes',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'object-hasown',
    learningObjective: 'Use Object.hasOwn vs the in operator cleanly',
    prompt:
      'What is the key difference between `Object.hasOwn(user, "toString")` and `"toString" in user`?',
    explanation:
      '`Object.hasOwn()` checks only properties directly on `user`, while `"key" in user` checks both `user` and its entire prototype chain.',
    hints: [
      '`toString` lives on `Object.prototype`, not directly inside `{ name: "Asha" }`.',
    ],
    options: [
      '`Object.hasOwn` returns `false`, while `"toString" in user` returns `true`',
      'Both return `true` because `user` can call `user.toString()`',
      'Both return `false` for built-in methods like `toString`',
      '`Object.hasOwn` searches `Object.prototype` first before checking `user`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `Object.hasOwn` ignores inherited prototype properties, whereas `in` checks the whole chain.',
      '`Object.hasOwn` strictly checks own properties on the object itself.',
      '`"toString" in user` walks up to `Object.prototype` and returns `true`.',
      '`Object.hasOwn` never looks at prototypes at all.',
    ],
  },
  {
    id: 'w2-proto-q5',
    topicId: 'week-2/object-creation-prototypes',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'null-prototype-dictionary',
    learningObjective: 'Know why Object.create(null) avoids prototype pollution',
    prompt:
      'Why do security libraries sometimes create lookup tables using `Object.create(null)` instead of `{}`?',
    explanation:
      'Objects created with `Object.create(null)` have no `Object.prototype` at all, so user keys like `"constructor"`, `"toString"`, or `"__proto__"` can never collide with inherited methods.',
    hints: [
      'Think about what happens if a user searches for the word `"toString"` in `{}`.',
    ],
    options: [
      'It has no inherited keys like `toString` or `constructor` that collide with user data',
      'It runs 100x faster than `Map` on numeric keys',
      'It automatically makes all values read-only',
      'It lets the object inherit directly from `Array.prototype`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `Object.create(null)` creates a pure dictionary with `Object.getPrototypeOf(obj) === null`.',
      '`Object.create(null)` is for key safety, not numeric speed over `Map`.',
      'Keys inside `Object.create(null)` are still writable unless frozen.',
      'Its prototype is `null`, not `Array.prototype`.',
    ],
  },
  {
    id: 'w2-proto-q6',
    topicId: 'week-2/object-creation-prototypes',
    type: 'scenario',
    difficulty: 'beginner',
    conceptTag: 'shared-methods-memory',
    learningObjective: 'Explain why shared methods belong on a prototype rather than every object',
    prompt:
      'Your app creates 5,000 `Card` objects in memory. If you attach `renderCard` inside each object instead of sharing one prototype object, what problem happens?',
    explanation:
      'Putting the same function on each object creates 5,000 duplicate functions in memory. Sharing it on one prototype stores only ONE function.',
    hints: [
      'Compare allocating 5,000 functions versus linking 5,000 objects to 1 shared function.',
    ],
    options: [
      'You waste memory allocating 5,000 copies of the same function instead of sharing 1',
      'JavaScript crashes after 100 objects have methods',
      'Plain object methods cannot read `this` unless put on a prototype',
      'Calling `card.renderCard()` runs slower when defined directly on `card`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: prototypes exist so many instances can share one copy of behavior methods.',
      'No 100-object limit exists, just extra heap memory usage.',
      'Methods directly on an object can still read `this` cleanly.',
      'Own properties actually avoid a prototype hop; the win of prototypes is memory sharing.',
    ],
  },
  {
    id: 'w2-proto-q7',
    topicId: 'week-2/object-creation-prototypes',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'proto-mutation-leak',
    learningObjective: 'Spot shared state mutation through nested objects on a prototype',
    prompt:
      'Two objects `userA` and `userB` inherit from `baseUser = { permissions: ["read"] }`. One code path runs `userA.permissions.push("write")`. Why does `userB.permissions` now show `"write"` too?',
    explanation:
      '`userA.permissions` only *reads* the array pointer from `baseUser`, then `.push()` mutates that single shared array in place instead of creating an own property on `userA`.',
    hints: [
      '`userA.permissions.push(...)` reads `permissions`, whereas `userA.permissions = [...]` replaces it.',
    ],
    options: [
      'Reading `userA.permissions` grabbed the shared array from `baseUser` and mutated it',
      '`Object.create` secretly links `userA` directly to `userB`',
      '`Array.prototype.push` always modifies every array in memory',
      '`baseUser` copies arrays by reference across unrelated variables automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: mutable objects/arrays on a prototype get shared by every child unless initialized separately on each child.',
      '`userA` and `userB` both point to `baseUser`, not to each other.',
      '`.push()` only changes the single array it was called on.',
      'Sharing happened because `permissions` lived on the prototype `baseUser`.',
    ],
  },
  {
    id: 'w2-proto-q8',
    topicId: 'week-2/object-creation-prototypes',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'chain-lookup-order',
    learningObjective: 'Trace property lookup across three objects in a chain',
    prompt: 'What does this script print to the console?',
    codeSnippet: `const animal = { eats: true };
const rabbit = Object.create(animal);
rabbit.jumps = true;
console.log(rabbit.jumps, rabbit.eats, rabbit.flies);`,
    explanation:
      '`rabbit.jumps` is found right on `rabbit` (`true`). `rabbit.eats` is found one step up on `animal` (`true`). `rabbit.flies` reaches `null` and returns `undefined`.',
    hints: ['Check own properties first, then walk up to `animal`.'],
    options: [
      'true true undefined',
      'true undefined undefined',
      'undefined true undefined',
      'true true null',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `jumps` is own (`true`), `eats` is inherited (`true`), `flies` is missing (`undefined`).',
      '`eats` is found on `animal` via the prototype link.',
      '`jumps` was assigned directly on `rabbit`.',
      'Missing properties in JavaScript always evaluate to `undefined`, never `null`.',
    ],
    executionSequence: [
      '`animal` has `{ eats: true }`.',
      '`rabbit` links to `animal` and gets `jumps = true`.',
      '`rabbit.jumps` -> `true` (own), `rabbit.eats` -> `true` (`animal`), `rabbit.flies` -> `undefined`.',
    ],
  },
  {
    id: 'w2-proto-q9',
    topicId: 'week-2/object-creation-prototypes',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'shadow-and-delete',
    learningObjective: 'Predict what happens when deleting an own property that shadows a prototype property',
    prompt: 'What gets logged when the own `speed` property is deleted?',
    codeSnippet: `const base = { speed: 10 };
const car = Object.create(base);
car.speed = 50;
const first = car.speed;
delete car.speed;
console.log(first, car.speed);`,
    explanation:
      '`car.speed = 50` shadowed `base.speed`. `delete car.speed` only deletes `car`’s own property, so reading `car.speed` again falls back to `base.speed` (`10`).',
    hints: ['Does `delete car.speed` reach up and delete `base.speed`?'],
    options: ['50 10', '50 undefined', '10 10', '10 undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `first` reads own `50`, then `delete` removes the shadow so `car.speed` finds `10` on `base`.',
      '`delete` never walks up the prototype chain, so `base.speed` stays `10`.',
      'Before `delete`, `car.speed` returns the own value `50`.',
      '`base.speed` is untouched.',
    ],
    executionSequence: [
      '`car.speed = 50` creates own property on `car`.',
      '`first` gets `50`.',
      '`delete car.speed` removes own property on `car`.',
      'Reading `car.speed` now walks up to `base` and returns `10`.',
    ],
  },
  {
    id: 'w2-proto-q10',
    topicId: 'week-2/object-creation-prototypes',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'prototype-update-live',
    learningObjective: 'Verify prototype lookups happen live at read time, not copied upfront',
    prompt: 'What prints when `proto.tag` changes AFTER `item` was created?',
    codeSnippet: `const proto = { tag: "v1" };
const item = Object.create(proto);
proto.tag = "v2";
console.log(item.tag, Object.hasOwn(item, "tag"));`,
    explanation:
      'Because `item` points live to `proto`, changing `proto.tag` immediately updates what `item.tag` reads, and `tag` is still not an own property of `item`.',
    hints: ['Does `Object.create` snapshot `proto` or link to `proto` live?'],
    options: ['v2 false', 'v1 false', 'v2 true', 'v1 true'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `item` looks up `tag` live on `proto` (`"v2"`), and `hasOwn` stays `false`.',
      '`Object.create` does not snapshot `"v1"`—it keeps a live link.',
      '`tag` lives on `proto`, not directly on `item`.',
      'Both lookup and `hasOwn` prove `item` only delegates to `proto`.',
    ],
    executionSequence: [
      '`item` links to `proto`.',
      '`proto.tag` updates from `"v1"` to `"v2"`.',
      '`item.tag` walks up and reads `"v2"`; `Object.hasOwn` checks `item` only (`false`).',
    ],
  },
  {
    id: 'w2-proto-q11',
    topicId: 'week-2/object-creation-prototypes',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'null-proto-check',
    learningObjective: 'Check behavior of Object.create(null) when calling Object.prototype methods',
    prompt: 'Look carefully at line 3. What does this log?',
    codeSnippet: `const dict = Object.create(null);
dict.key = "ok";
console.log(typeof dict.toString, Object.getPrototypeOf(dict));`,
    explanation:
      'Because `dict` has `null` as its prototype, it does not inherit `toString` from `Object.prototype` (so `dict.toString` is `undefined`), and `getPrototypeOf` returns `null`.',
    hints: ['Does `Object.create(null)` inherit `Object.prototype` methods?'],
    options: [
      'undefined null',
      'function null',
      'undefined {}',
      'function Object.prototype',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: no `Object.prototype` means `dict.toString` is `undefined` and prototype is `null`.',
      '`toString` only exists when `Object.prototype` is in the chain.',
      '`getPrototypeOf(dict)` is `null`, not `{}`.',
      '`Object.create(null)` specifically sets the prototype to `null`.',
    ],
    executionSequence: [
      '`dict` created with prototype `null`.',
      '`dict.toString` walks nowhere (`undefined`).',
      '`typeof undefined` -> `"undefined"`, `Object.getPrototypeOf(dict)` -> `null`.',
    ],
  },
  {
    id: 'w2-proto-q12',
    topicId: 'week-2/object-creation-prototypes',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'for-in-inheritance',
    learningObjective: 'Spot why for..in includes inherited prototype keys',
    prompt:
      'Why does `listOwnKeys` return `"describe"` alongside `"title"` even though only `title` was put on `book`?',
    codeSnippet: `const base = { describe() { return "Book"; } };
const book = Object.create(base);
book.title = "JS Basics";

const keys = [];
for (const k in book) {
  keys.push(k);
}
// keys === ["title", "describe"]!`,
    explanation:
      'A `for...in` loop walks over ALL enumerable properties on the object AND its prototype chain unless filtered with `Object.hasOwn(book, k)` or replaced with `Object.keys(book)`.',
    hints: ['Think about which properties `for...in` visits compared to `Object.keys()`.'],
    options: [
      '`for...in` loops through enumerable prototype properties too unless checked with `Object.hasOwn`',
      '`Object.create(base)` copies `describe` directly onto `book`',
      '`for...in` treats every method as an array index',
      'Assigning `book.title` promotes `describe` into an own property',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `for...in` includes prototype properties; `Object.keys(book)` only returns own enumerable keys.',
      '`Object.create` links prototypes instead of copying.',
      '`for...in` visits string keys, not array indices.',
      'Adding `title` does not copy prototype methods.',
    ],
  },
  {
    id: 'w2-proto-q13',
    topicId: 'week-2/object-creation-prototypes',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'shared-array-proto-fix',
    learningObjective: 'Stop distinct child objects from mutating one shared array on a prototype',
    prompt:
      '`createPlayer` links every player to `playerProto`, causing both players to share the same `items` array! Fix `createPlayer` so each player keeps its own separate `items` array while still inheriting `addItem` from `playerProto`.',
    codeSnippet: `const playerProto = {
  items: [],
  addItem(item) {
    this.items.push(item);
  },
};

function createPlayer(name) {
  const player = Object.create(playerProto);
  player.name = name;
  return player;
}`,
    starterCode: `const playerProto = {
  items: [],
  addItem(item) {
    this.items.push(item);
  },
};

function createPlayer(name) {
  const player = Object.create(playerProto);
  player.name = name;
  return player;
}`,
    explanation:
      'Assigning `player.items = []` inside `createPlayer` gives each player its own separate `items` array while leaving the `addItem` method shared on `playerProto`.',
    hints: [
      'Give each created `player` its own fresh `items = []` array inside `createPlayer`.',
    ],
    testCases: [
      {
        id: 'w2-p-fix1-1',
        description: 'keeps items isolated per created player',
        assertionCode:
          'const p1 = createPlayer("A"); const p2 = createPlayer("B"); p1.addItem("sword"); assert.deepEqual(p1.items, ["sword"]); assert.deepEqual(p2.items, []);',
      },
      {
        id: 'w2-p-fix1-2',
        description: 'shares addItem via prototype chain',
        assertionCode:
          'const p1 = createPlayer("A"); assert.equal(Object.getPrototypeOf(p1), playerProto); assert.equal(Object.hasOwn(p1, "addItem"), false);',
      },
    ],
  },
  {
    id: 'w2-proto-q14',
    topicId: 'week-2/object-creation-prototypes',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'safe-dict-lookup',
    learningObjective: 'Fix a word-counter that crashes when counting the word "constructor" or "toString"',
    prompt:
      '`countWords(["hi", "constructor", "toString"])` breaks because `{}` inherits `constructor` and `toString` from `Object.prototype`! Fix `countWords` so every word starts from 0 safely.',
    codeSnippet: `function countWords(words) {
  const counts = {};
  for (const w of words) {
    counts[w] = (counts[w] || 0) + 1;
  }
  return counts;
}`,
    starterCode: `function countWords(words) {
  const counts = {};
  for (const w of words) {
    counts[w] = (counts[w] || 0) + 1;
  }
  return counts;
}`,
    explanation:
      'Using `Object.create(null)` creates an object with NO prototype so `"constructor"` and `"toString"` start cleanly as `undefined` (or `Object.hasOwn` guards lookup).',
    hints: [
      'Replace `const counts = {};` with `const counts = Object.create(null);`.',
    ],
    testCases: [
      {
        id: 'w2-p-fix2-1',
        description: 'counts prototype-named words like constructor and toString accurately',
        assertionCode:
          'const res = countWords(["constructor", "toString", "hi", "hi"]); assert.equal(res.constructor, 1); assert.equal(res.toString, 1); assert.equal(res.hi, 2);',
      },
    ],
  },
  {
    id: 'w2-proto-q15',
    topicId: 'week-2/object-creation-prototypes',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'linked-object-factory',
    learningObjective: 'Build objects linked with Object.create',
    prompt:
      'Write `createService(baseConfig, name)` that returns an object inheriting from `baseConfig` via `Object.create(baseConfig)` and sets `name` as an own property on the returned service.',
    requirements: [
      'Link returned object directly to `baseConfig` using `Object.create`.',
      'Attach `name` as an own property on the returned object.',
    ],
    examples: [
      {
        input: 'const svc = createService({ timeout: 5000 }, "Auth"); svc.timeout',
        output: '5000',
      },
    ],
    starterCode: `function createService(baseConfig, name) {
  // Your implementation here
}`,
    explanation:
      '`Object.create(baseConfig)` delegates shared config settings without copying them, while `svc.name = name` keeps each service name separate.',
    hints: [
      'Create with `const svc = Object.create(baseConfig);`, set `svc.name = name;`, and return `svc`.',
    ],
    testCases: [
      {
        id: 'w2-p-code1-1',
        description: 'inherits baseConfig properties and owns name',
        assertionCode:
          'const cfg = { retries: 3 }; const svc = createService(cfg, "Users"); assert.equal(svc.retries, 3); assert.equal(svc.name, "Users"); assert.equal(Object.hasOwn(svc, "retries"), false); assert.equal(Object.hasOwn(svc, "name"), true);',
      },
    ],
  },
  {
    id: 'w2-proto-q16',
    topicId: 'week-2/object-creation-prototypes',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'walk-prototype-chain',
    learningObjective: 'Traverse [[Prototype]] links iteratively to locate where a property lives',
    prompt:
      'Write `findPropertyOwner(obj, prop)` that walks `obj` and its prototype chain using `Object.getPrototypeOf` and returns the first object that owns `prop` (`Object.hasOwn`), or `null` if not found.',
    requirements: [
      'Check `obj` first, then follow `Object.getPrototypeOf(current)`.',
      'Return the first object where `Object.hasOwn(current, prop)` is true.',
      'Return `null` if no object in the chain owns `prop`.',
    ],
    examples: [
      {
        input: 'findPropertyOwner({ a: 1 }, "a")',
        output: 'Returns the { a: 1 } object',
      },
    ],
    starterCode: `function findPropertyOwner(obj, prop) {
  // Your implementation here
}`,
    explanation:
      'Walking a `while (current !== null)` loop with `Object.getPrototypeOf(current)` mirrors JavaScript’s own prototype lookup algorithm.',
    hints: [
      'Loop `let current = obj; while (current) { ... current = Object.getPrototypeOf(current); }`.',
    ],
    testCases: [
      {
        id: 'w2-p-code2-1',
        description: 'finds own vs inherited property owners cleanly',
        assertionCode:
          'const gp = { x: 1 }; const p = Object.create(gp); const c = Object.create(p); c.y = 2; assert.equal(findPropertyOwner(c, "y"), c); assert.equal(findPropertyOwner(c, "x"), gp); assert.equal(findPropertyOwner(c, "missing"), null);',
      },
    ],
  },
];
