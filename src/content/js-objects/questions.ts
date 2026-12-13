import type { PracticeQuestion } from '@/content/types';

export const jsObjectsQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-objects/literals-and-properties (5 questions)
  // =========================================================================
  {
    id: 'obj-lit-q1',
    topicId: 'js-objects/literals-and-properties',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'dot-vs-bracket-access',
    learningObjective: 'Read dynamic property names stored inside variables cleanly.',
    prompt:
      'When reading a property whose name comes from a variable `keyName` (for example `let keyName = "role"`), which syntax reads that dynamic key?',
    options: [
      'user[keyName]',
      'user.keyName',
      'user."keyName"',
      'user::keyName',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Bracket notation evaluates the expression inside `[...]` (`"role"`) and looks up `user["role"]`.',
      'Dot notation always looks for a property literally named `"keyName"`, ignoring the variable.',
      'Quoted string after a dot is invalid JavaScript syntax (`SyntaxError`).',
      '`::` is not a property access operator in JavaScript.',
    ],
    explanation:
      'Use dot notation (`user.role`) for known identifier keys and bracket notation (`user[keyName]`) whenever the key sits inside a variable, has spaces/hyphens, or starts with a digit.',
    hints: ['Dot `.` checks literal identifier text; square brackets `[...]` evaluate expressions!'],
    lessonSectionHint: 'Dot vs Bracket Notation',
  },
  {
    id: 'obj-lit-q2',
    topicId: 'js-objects/literals-and-properties',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'dynamic-key-evaluation',
    learningObjective: 'Trace how bracket lookup resolves a variable key while dot lookup queries literally.',
    prompt: 'What does `console.log` print for `product[field]` and `product.field`?',
    codeSnippet: `const field = "price";
const product = { price: 299 };
console.log(product[field], product.field);`,
    options: [
      '299 undefined',
      '299 299',
      'undefined 299',
      'ReferenceError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`product[field]` resolves `"price"` -> `299`; `product.field` looks for a literal key `"field"`, which does not exist (`undefined`).',
      '`product.field` does not dereference the `field` variable.',
      'Reversed: bracket notation reads `"price"`, dot notation fails to find `"field"`.',
      'Reading a missing property returns `undefined` instead of throwing an error.',
    ],
    executionSequence: [
      '`const field = "price"` binds string `"price"`.',
      '`product[field]` computes `product["price"]` -> `299`.',
      '`product.field` looks for property `"field"`, absent on `product` -> `undefined`.',
    ],
    explanation:
      'Dot access never evaluates variables on the right of `.`. Bracket access evaluates `[field]` to `"price"` and returns `299`.',
    hints: ['Check whether `product` contains a literal `"field"` key or `"price"`.'],
    lessonSectionHint: 'Dynamic Property Access',
  },
  {
    id: 'obj-lit-q3',
    topicId: 'js-objects/literals-and-properties',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'const-object-mutability',
    learningObjective: 'Distinguish `const` binding protection from heap object property mutability.',
    prompt:
      'Why can you add or update `profile.name = "Ria"` even when `profile` was declared with `const profile = { name: "Dev" }`?',
    options: [
      '`const` locks the binding pointing to the object reference, not the mutability of properties inside that object',
      '`const` only locks numeric values and ignores string fields',
      'Strings inside objects convert `const` to `let` automatically',
      'Mutating `profile.name` actually throws a TypeError in strict mode',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`const` prevents `profile = {}` (reassigning the variable binding), while object properties remain mutable unless frozen via `Object.freeze`.',
      '`const` treats every primitive and reference type consistently: it locks binding reassignment only.',
      'JavaScript never alters variable declaration kinds based on stored values.',
      'Mutating properties on a non-frozen `const` object is completely valid in strict and sloppy mode.',
    ],
    explanation:
      '`const` binds the reference in memory permanently to that object identity, while property mutations update fields inside the heap object itself.',
    hints: ['Think: what does `profile = {}` touch vs `profile.name = "Ria"`?'],
    lessonSectionHint: 'Const Bindings vs Object Mutability',
  },
  {
    id: 'obj-lit-q4',
    topicId: 'js-objects/literals-and-properties',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'dynamic-header-bracket-fix',
    learningObjective: 'Fix a bug reading literal `.name` instead of dynamic `[name]`.',
    prompt:
      'Fix `readHeader(headers, name)` so it accesses the dynamic header key cleanly and handles missing keys by returning `null` instead of `"undefined"`.',
    codeSnippet: `function readHeader(headers, name) {
  const value = headers.name;
  return value === undefined ? "undefined" : value;
}`,
    starterCode: `function readHeader(headers, name) {
  const value = headers.name;
  return value === undefined ? "undefined" : value;
}`,
    requirements: [
      'Look up the dynamic key stored in `name` using bracket notation.',
      'Return `null` when the property is `undefined`.',
    ],
    examples: [
      { input: 'readHeader({ "content-type": "application/json" }, "content-type")', output: '"application/json"' },
      { input: 'readHeader({ accept: "*/*" }, "authorization")', output: 'null' },
    ],
    hints: ['Replace `headers.name` with `headers[name]` and return `null` instead of `"undefined"`.'],
    testCases: [
      {
        id: 'tc-obj-lit-hdr-1',
        description: 'Reads dynamic header keys including hyphenated names',
        assertionCode: `
const headers = { "content-type": "application/json", accept: "*/*" };
if (readHeader(headers, "content-type") !== "application/json") throw new Error("Failed dynamic key lookup");
if (readHeader(headers, "authorization") !== null) throw new Error("Missing key should return null");`,
      },
    ],
    referenceSolution: `function readHeader(headers, name) {
  const value = headers[name];
  return value === undefined ? null : value;
}`,
    solutionWalkthrough: [
      'Replace `headers.name` with `headers[name]` so keys like `"content-type"` resolve dynamically.',
      'Return `null` instead of the string `"undefined"` when the property is missing.',
    ],
    explanation:
      'Hyphenated HTTP header names and variable keys always require bracket notation (`headers[name]`).',
    lessonSectionHint: 'Dynamic Property Access',
  },
  {
    id: 'obj-lit-q5',
    topicId: 'js-objects/literals-and-properties',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'immutable-key-omission',
    learningObjective: 'Remove an object property cleanly without mutating the source object.',
    prompt:
      'Which approach removes a property completely from an object without mutating the original object?',
    options: [
      'Create a shallow copy using rest destructuring: `const { secret, ...safeUser } = user;`',
      'Assign `user.secret = undefined;`',
      'Call `delete user.secret` directly on `user`',
      'Set `user["secret"] = null;`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Rest destructuring produces a fresh `safeUser` object omitting `secret`, leaving original `user` untouched.',
      'Setting `undefined` leaves `"secret"` as an own enumerable key in `Object.keys(user)`.',
      '`delete user.secret` mutates the original `user` object in place.',
      'Setting `null` still retains `"secret"` on `user`.',
    ],
    explanation:
      'When building immutable updates, `const { keyToOmit, ...rest } = obj` removes a key cleanly without mutating the source object.',
    hints: ['Compare `delete obj.x` (mutating) vs `const { x, ...rest } = obj` (copying remaining keys).'],
    lessonSectionHint: 'Deleting vs Omitting Properties',
  },

  // =========================================================================
  // 2. js-objects/nested-methods-optional-chaining (5 questions)
  // =========================================================================
  {
    id: 'obj-opt-q1',
    topicId: 'js-objects/nested-methods-optional-chaining',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'optional-chaining-short-circuit',
    learningObjective: 'Understand how `?.` safely avoids crashes on nullish intermediate hops.',
    prompt:
      'What happens when JavaScript evaluates `customer.shipping?.address?.city` if `customer.shipping` is `undefined`?',
    options: [
      'Short-circuits safely and returns `undefined` without throwing `TypeError`',
      'Throws `TypeError: Cannot read properties of undefined`',
      'Returns an empty string `""`',
      'Returns `null` unconditionally',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Optional chaining `?.` checks if the left operand is `null` or `undefined`; if so, it stops evaluating the chain and yields `undefined`.',
      'Plain `.` throws `TypeError`, whereas `?.` guards against nullish hops.',
      '`?.` yields `undefined` (combine with `??` if you want a string fallback).',
      'Optional chaining returns `undefined` even when the missing hop itself was `null`.',
    ],
    explanation:
      'Optional chaining (`?.`) short-circuits to `undefined` whenever the value immediately before `?.` is `null` or `undefined`.',
    hints: ['Every `?.` tests left == null before attempting the next property access.'],
    lessonSectionHint: 'Optional Chaining (?.) Mechanics',
  },
  {
    id: 'obj-opt-q2',
    topicId: 'js-objects/nested-methods-optional-chaining',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'optional-chaining-nullish-coalescing',
    learningObjective: 'Trace `?.` paired with `??` when the resolved property is numeric `0`.',
    prompt: 'What does `scoreDisplay` log when `settings.minScore` is `0`?',
    codeSnippet: `const user = { settings: { minScore: 0 } };
const scoreDisplay = user.settings?.minScore ?? 50;
console.log(scoreDisplay);`,
    options: ['0', '50', 'undefined', 'true'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`user.settings?.minScore` evaluates to `0`, and `??` preserves non-nullish falsy values like `0`.',
      '`50` would only win if you mistakenly used `||` instead of `??` or if `minScore` were `null`/`undefined`.',
      '`minScore` is present with value `0`.',
      'Neither `?.` nor `??` coerces numbers to booleans.',
    ],
    executionSequence: [
      '`user.settings` exists -> reads `.minScore` (`0`).',
      '`0 ?? 50` sees `0` is neither `null` nor `undefined` -> yields `0`.',
    ],
    explanation:
      'Pairing `?.` with `??` safely navigates optional nested objects while preserving valid `0`, `false`, and `""` values.',
    hints: ['`??` only replaces `null` or `undefined` — is `0` nullish?'],
    lessonSectionHint: 'Pairing ?. With ??',
  },
  {
    id: 'obj-opt-q3',
    topicId: 'js-objects/nested-methods-optional-chaining',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'object-method-this-binding',
    learningObjective: 'Verify how `obj.method()` binds `this` to the receiver object.',
    prompt: 'What does this object method call print?',
    codeSnippet: `const cart = {
  items: 3,
  summary() {
    return "Items: " + this.items;
  },
};
console.log(cart.summary());`,
    options: ['Items: 3', 'Items: undefined', 'TypeError', 'Items: 0'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Calling `cart.summary()` passes `cart` as `this`, so `this.items` reads `3`.',
      'Standalone `const fn = cart.summary; fn()` loses `this`, not direct `cart.summary()`.',
      'Shorthand method `summary()` is completely valid method syntax.',
      '`cart.items` is `3`.',
    ],
    executionSequence: [
      '`cart.summary()` invokes the method with receiver `this = cart`.',
      '`this.items` resolves `cart.items` (`3`) -> `"Items: 3"`.',
    ],
    explanation:
      'Inside a regular object method called via `object.method()`, `this` points to the object on the left of the dot (`cart`).',
    hints: ['Check what sits immediately to the left of the dot at `cart.summary()`.'],
    lessonSectionHint: 'Object Methods & Shorthand Syntax',
  },
  {
    id: 'obj-opt-q4',
    topicId: 'js-objects/nested-methods-optional-chaining',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'optional-bracket-syntax',
    learningObjective: 'Choose valid syntax for optional indexing `?.[i]`.',
    prompt:
      'Which syntax is VALID for optionally reading index 0 of an optional `tags` array inside `post`?',
    options: [
      'post.tags?.[0]',
      'post.tags?[0]',
      'post.tags.[0]',
      'post.tags?.[0] = "intro"',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Bracket optional chaining requires `?.[expr]` with the dot before `[`.',
      '`?[0]` without the dot clashes with the ternary `? :` operator (`SyntaxError`).',
      '`.[0]` is invalid JS property access syntax.',
      'Optional chaining cannot appear on the left-hand side of an assignment (`=`).',
    ],
    explanation:
      'Use `obj?.[key]` for dynamic/array brackets and `obj.fn?.()` for optional method calls — notice the `?.` token always includes the dot.',
    hints: ['Remember optional chaining ALWAYS keeps the dot (`?.[` or `?.(`).'],
    lessonSectionHint: 'Optional Brackets and Calls',
  },
  {
    id: 'obj-opt-q5',
    topicId: 'js-objects/nested-methods-optional-chaining',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'safe-nested-lookup',
    learningObjective: 'Combine `?.` and `??` to read optional nested properties safely.',
    prompt:
      'Implement `getCityOrDefault(order, fallbackCity)` to safely read `order?.shipping?.address?.city` without crashing if `order`, `shipping`, or `address` is `null`/`undefined`.',
    starterCode: `function getCityOrDefault(order, fallbackCity) {
  // Return city or fallbackCity when nullish
}`,
    requirements: [
      'Use optional chaining (`?.`) and nullish coalescing (`??`).',
      'Preserve an empty string `""` only if city is explicitly `""`; fall back when missing/`null`/`undefined`.',
    ],
    examples: [
      { input: 'getCityOrDefault({ shipping: { address: { city: "Pune" } } }, "Remote")', output: '"Pune"' },
      { input: 'getCityOrDefault(null, "Remote")', output: '"Remote"' },
    ],
    hints: ['Chain `?.` along every optional hop and conclude with `?? fallbackCity`.'],
    testCases: [
      {
        id: 'tc-opt-nested-1',
        description: 'Safely unwraps nested city and falls back cleanly on missing objects',
        assertionCode: `
if (getCityOrDefault({ shipping: { address: { city: "Pune" } } }, "Remote") !== "Pune") {
  throw new Error("Expected Pune");
}
if (getCityOrDefault(null, "Remote") !== "Remote") {
  throw new Error("Expected fallback for null order");
}
if (getCityOrDefault({ shipping: {} }, "Remote") !== "Remote") {
  throw new Error("Expected fallback when address missing");
}`,
      },
    ],
    referenceSolution: `function getCityOrDefault(order, fallbackCity) {
  return order?.shipping?.address?.city ?? fallbackCity;
}`,
    solutionWalkthrough: [
      'Each `?.` stops cleanly at `undefined` if `order`, `shipping`, or `address` is nullish.',
      '`?? fallbackCity` converts any resulting `null`/`undefined` into `fallbackCity`.',
    ],
    explanation:
      'Chaining `?.` across nullable hops removes repetitive `&&` boilerplate while keeping runtime access safe.',
    lessonSectionHint: 'Pairing ?. With ??',
  },

  // =========================================================================
  // 3. js-objects/destructuring-shorthand-computed (5 questions)
  // =========================================================================
  {
    id: 'obj-des-q1',
    topicId: 'js-objects/destructuring-shorthand-computed',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'destructuring-alias-default',
    learningObjective: 'Trace property aliasing `key: alias` paired with `= default`.',
    prompt: 'What does this destructuring statement assign to `userName` and `tier`?',
    codeSnippet: `const account = { name: "Nisha" };
const { name: userName, tier = "Free" } = account;
console.log(userName, tier);`,
    options: ['Nisha Free', 'undefined Free', 'Nisha undefined', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`name: userName` renames property `name` into local binding `userName`; `tier = "Free"` defaults because `account.tier` is `undefined`.',
      '`name` exists on `account` with value `"Nisha"`.',
      'Default `= "Free"` triggers cleanly when `account.tier` is `undefined`.',
      'Destructuring syntax `{ prop: localAlias = defaultVal }` is standard ES2015 syntax.',
    ],
    executionSequence: [
      'Reads `account.name` (`"Nisha"`) -> binds variable `userName = "Nisha"`.',
      'Reads `account.tier` (`undefined`) -> triggers `= "Free"` -> binds `tier = "Free"`.',
    ],
    explanation:
      'In object destructuring, the left side of `:` is ALWAYS the source property name on the object, and the right side is your target variable name plus optional `= default`.',
    hints: ['Read `{ sourceKey: newVarName = fallback }` left to right.'],
    lessonSectionHint: 'Renaming & Default Values',
  },
  {
    id: 'obj-des-q2',
    topicId: 'js-objects/destructuring-shorthand-computed',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'computed-keys-and-shorthand',
    learningObjective: 'Trace dynamic `[metricKey]` computed property evaluation vs shorthand.',
    prompt: 'What key exists inside `record` when using computed property syntax `[metricKey]`?',
    codeSnippet: `const metricKey = "latencyMs";
const value = 42;
const record = { [metricKey]: value, value };
console.log(Object.keys(record).join(","));`,
    options: [
      'latencyMs,value',
      'metricKey,value',
      '42,42',
      'SyntaxError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`[metricKey]` evaluates `"latencyMs"` as the dynamic property name, while shorthand `value` sets `"value": 42`.',
      'Without square brackets `{ metricKey: value }`, the key would be literally `"metricKey"`.',
      'Keys come from the variable name `"value"` and expression `[metricKey]`.',
      'ES2015 supports computed keys and shorthand properties directly inside object literals.',
    ],
    executionSequence: [
      '`[metricKey]` evaluates `metricKey` -> property key `"latencyMs"`.',
      'Shorthand `value` creates property key `"value"`.',
      '`Object.keys(record)` prints `"latencyMs,value"`.',
    ],
    explanation:
      'Square brackets inside `{ [expr]: val }` evaluate `expr` dynamically to produce the property name string/symbol.',
    hints: ['Brackets `[expr]` evaluate variables; bare keys use literal names.'],
    lessonSectionHint: 'Computed Property Names & Shorthand',
  },
  {
    id: 'obj-des-q3',
    topicId: 'js-objects/destructuring-shorthand-computed',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'destructuring-undefined-only',
    learningObjective: 'Distinguish `undefined` trigger vs `null` / `0` preservation in destructuring defaults.',
    prompt:
      'When destructuring `{ retries = 3 } = config`, under what exact value of `config.retries` does the default `3` activate?',
    options: [
      'Only when `config.retries === undefined` (so `null`, `0`, and `""` keep their actual values)',
      'Whenever `config.retries` is falsy (`0`, `""`, `null`, `undefined`)',
      'Whenever `config.retries` is `null` or `undefined`',
      'Always, even when `config.retries` is `5`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'ES2015 destructuring defaults check strictly `=== undefined`, meaning `null` does NOT trigger the default!',
      'Falsy checks apply to `||`, not destructuring defaults.',
      '`??` triggers on `null` and `undefined`; destructuring `=` ONLY triggers on `undefined`.',
      'Defined values override the default.',
    ],
    explanation:
      'Destructuring default values behave like default function parameters: they activate strictly on `undefined` (`config.retries === null` stays `null`).',
    hints: ['What happens if `config.retries` is explicitly `null`?'],
    lessonSectionHint: 'Defaults Only Fire on undefined',
  },
  {
    id: 'obj-des-q4',
    topicId: 'js-objects/destructuring-shorthand-computed',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'destructuring-alias-scope',
    learningObjective: 'Recognize that `{ source: target }` binds `target` only.',
    prompt:
      'Why does `const { id: targetId } = item` leave `id` undefined as a local variable?',
    options: [
      'Because in `{ sourceKey: localVar }`, `id` names the property being read and `targetId` is the only local variable created',
      'Because `const` forbids single-word variable names starting with `i`',
      'Because object destructuring deletes `id` from `item`',
      'Because `id` is a reserved keyword in JavaScript',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Unlike `{ sourceKey }`, renaming `{ sourceKey: alias }` creates ONLY the local binding `alias`.',
      '`id` is a valid variable identifier.',
      'Destructuring reads without modifying `item`.',
      '`id` is not a reserved keyword.',
    ],
    explanation:
      'Think `sourceKey -> localName`: `{ id: targetId }` extracts `item.id` into a local variable called `targetId` only.',
    hints: ['Remember in destructuring, `:` renames rather than assigning a type.'],
    lessonSectionHint: 'Renaming & Default Values',
  },
  {
    id: 'obj-des-q5',
    topicId: 'js-objects/destructuring-shorthand-computed',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'rest-omit-computed-merge',
    learningObjective: 'Combine rest omission and computed key creation immutably.',
    prompt:
      'Write `omitPasswordAndMerge(user, extraFieldName, extraValue)` returning a fresh object containing all properties of `user` EXCEPT `password`, plus a dynamically named property `[extraFieldName]: extraValue`.',
    starterCode: `function omitPasswordAndMerge(user, extraFieldName, extraValue) {
  // Destructure out password cleanly and merge computed key
}`,
    requirements: [
      'Do NOT mutate the incoming `user` object.',
      'Ensure `password` does not exist on the returned object and `[extraFieldName]` equals `extraValue`.',
    ],
    examples: [
      { input: 'omitPasswordAndMerge({ name: "Kavi", password: "x" }, "team", "core")', output: '{ name: "Kavi", team: "core" }' },
    ],
    hints: ['Destructure `const { password, ...rest } = user;` and return `{ ...rest, [extraFieldName]: extraValue };`.'],
    testCases: [
      {
        id: 'tc-obj-des-omit',
        description: 'Excludes password without mutating input and attaches computed key',
        assertionCode: `
const src = { name: "Kavi", password: "secret", role: "editor" };
const out = omitPasswordAndMerge(src, "team", "core");
if ("password" in out || out.name !== "Kavi" || out.team !== "core") {
  throw new Error("Returned object invalid: " + JSON.stringify(out));
}
if (src.password !== "secret") throw new Error("Must not mutate source user object");`,
      },
    ],
    referenceSolution: `function omitPasswordAndMerge(user, extraFieldName, extraValue) {
  const { password, ...rest } = user;
  return {
    ...rest,
    [extraFieldName]: extraValue,
  };
}`,
    solutionWalkthrough: [
      '`const { password, ...rest } = user` extracts all non-`password` own enumerable properties into `rest`.',
      'Return `{ ...rest, [extraFieldName]: extraValue }` using computed property syntax.',
    ],
    explanation:
      'Rest destructuring combined with spread and `[computedKey]` lets you filter and extend objects cleanly in an immutable step.',
    lessonSectionHint: 'Rest Stripping & Computed Keys',
  },

  // =========================================================================
  // 4. js-objects/utilities-keys-values-entries (5 questions)
  // =========================================================================
  {
    id: 'obj-util-q1',
    topicId: 'js-objects/utilities-keys-values-entries',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'entries-fromEntries-roundtrip',
    learningObjective: 'Trace transforming object entries and rebuilding an object via `Object.fromEntries`.',
    prompt: 'What does this `Object.entries` + `Object.fromEntries` pipeline output?',
    codeSnippet: `const prices = { pen: 10, book: 50 };
const doubled = Object.fromEntries(
  Object.entries(prices).map(([name, p]) => [name, p * 2])
);
console.log(doubled.pen, doubled.book);`,
    options: ['20 100', '10 50', 'TypeError', 'undefined undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Object.entries` builds `[["pen", 10], ["book", 50]]`, `.map` doubles each numeric value, and `Object.fromEntries` converts entries back to `{ pen: 20, book: 100 }`.',
      '`prices` stays unchanged while `doubled` receives doubled values.',
      '`Object.entries` -> `.map` -> `Object.fromEntries` is standard ES2019 JS.',
      'Keys `"pen"` and `"book"` remain intact.',
    ],
    executionSequence: [
      '`Object.entries(prices)` creates `[["pen", 10], ["book", 50]]`.',
      '`.map(...)` produces `[["pen", 20], ["book", 100]]`.',
      '`Object.fromEntries` constructs `{ pen: 20, book: 100 }` -> logs `20 100`.',
    ],
    explanation:
      '`Object.entries(obj)` and `Object.fromEntries(pairs)` form the cleanest round-trip for transforming, filtering, or remapping plain objects.',
    hints: ['Follow the entry tuples `[key, value]` through `.map()` into `Object.fromEntries()`.'],
    lessonSectionHint: 'Object.entries & Object.fromEntries',
  },
  {
    id: 'obj-util-q2',
    topicId: 'js-objects/utilities-keys-values-entries',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'shallow-object-freeze',
    learningObjective: 'Recognize that `Object.freeze` stops 1 level deep only.',
    prompt:
      'What limitation does `Object.freeze(config)` have on nested objects inside `config`?',
    options: [
      '`Object.freeze` is shallow — `config.theme.mode = "dark"` can still mutate a nested object unless that nested object is also frozen',
      '`Object.freeze` freezes every level deep recursively automatically',
      '`Object.freeze` allows adding new keys while blocking edits to existing ones',
      '`Object.freeze` converts objects into arrays',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Spec `Object.freeze` only freezes top-level properties of `config`; nested objects retain writable properties unless recursively frozen.',
      'Deep freezing requires explicit recursion across nested objects.',
      'Blocking only new additions while keeping existing values editable is `Object.preventExtensions` / `Object.seal`, NOT `freeze`.',
      'Frozen objects remain plain objects.',
    ],
    explanation:
      'Remember the rule: `Object.freeze`, `Object.seal`, and spread (`{ ...obj }`) all operate **shallowly** on direct own properties only.',
    hints: ['Think whether `config.theme = {}` fails vs `config.theme.mode = "dark"`.'],
    lessonSectionHint: 'Shallow Freeze & Seal',
  },
  {
    id: 'obj-util-q3',
    topicId: 'js-objects/utilities-keys-values-entries',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'freeze-strict-mode-error',
    learningObjective: 'Identify runtime behavior when modifying a frozen property in strict mode.',
    prompt:
      'What happens when you mutate a property on an `Object.freeze(cfg)` object in `"use strict"` mode (including inside ES Modules)?',
    options: [
      'Throws a `TypeError` because non-writable properties fail loudly in strict mode',
      'Silently drops the mutation with no error in strict mode',
      'Creates a clone automatically instead of mutating',
      'Thaws the object permanently',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Strict mode throws `TypeError: Cannot assign to read only property`; sloppy non-strict mode fails silently.',
      'Silent failure only happens outside strict mode.',
      'Objects never auto-clone on write.',
      'Once frozen (`configurable: false, writable: false`), an object cannot be unfrozen.',
    ],
    explanation:
      'Freeze locks properties with `{ writable: false, configurable: false }`, triggering explicit `TypeError` failures in strict mode (recommended for catching accidental config edits early).',
    hints: ['Does strict mode fail silently or loudly on read-only property assignments?'],
    lessonSectionHint: 'Shallow Freeze & Seal',
  },
  {
    id: 'obj-util-q4',
    topicId: 'js-objects/utilities-keys-values-entries',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'object-assign-first-arg-mutation',
    learningObjective: 'Avoid mutating a defaults object passed first into `Object.assign`.',
    prompt:
      'This function tries to count how many own keys exist on `obj` and sum all numeric values, using `Object.assign` WITHOUT mutating `defaults`. Fix the accidental mutation of `defaults`!',
    codeSnippet: `function buildConfigAndSum(defaults, overrides) {
  const merged = Object.assign(defaults, overrides);
  let sum = 0;
  for (const val of Object.values(merged)) {
    if (typeof val === "number") sum += val;
  }
  return { merged, keyCount: Object.keys(merged).length, sum };
}`,
    starterCode: `function buildConfigAndSum(defaults, overrides) {
  const merged = Object.assign(defaults, overrides);
  let sum = 0;
  for (const val of Object.values(merged)) {
    if (typeof val === "number") sum += val;
  }
  return { merged, keyCount: Object.keys(merged).length, sum };
}`,
    requirements: [
      'Ensure `defaults` is NEVER mutated when merging `overrides`.',
      'Keep returning `{ merged, keyCount, sum }` cleanly.',
    ],
    examples: [
      { input: 'buildConfigAndSum({ a: 10 }, { b: 5 })', output: '{ merged: { a: 10, b: 5 }, keyCount: 2, sum: 15 }' },
    ],
    hints: ['Pass `{}` first into `Object.assign({}, defaults, overrides)` or use `{ ...defaults, ...overrides }`.'],
    testCases: [
      {
        id: 'tc-obj-util-assign',
        description: 'Does not mutate defaults when merging overrides',
        assertionCode: `
const defaults = { a: 10, b: 20 };
const res = buildConfigAndSum(defaults, { b: 50, c: 5 });
if (defaults.b !== 20 || "c" in defaults) throw new Error("defaults object was mutated!");
if (res.sum !== 65 || res.keyCount !== 3) throw new Error("Expected sum 65 and keyCount 3, got " + JSON.stringify(res));`,
      },
    ],
    referenceSolution: `function buildConfigAndSum(defaults, overrides) {
  const merged = Object.assign({}, defaults, overrides);
  let sum = 0;
  for (const val of Object.values(merged)) {
    if (typeof val === "number") sum += val;
  }
  return { merged, keyCount: Object.keys(merged).length, sum };
}`,
    solutionWalkthrough: [
      'Pass a fresh `{}` as the first target argument to `Object.assign({}, defaults, overrides)` (or write `{ ...defaults, ...overrides }`).',
      '`defaults` stays untouched while `merged` gets all own enumerable keys from both objects.',
    ],
    explanation:
      '`Object.assign(target, ...sources)` mutates its FIRST argument! Pass `{}` first (or use object spread) whenever merging cleanly.',
    lessonSectionHint: 'Object.assign Target Pitfall',
  },
  {
    id: 'obj-util-q5',
    topicId: 'js-objects/utilities-keys-values-entries',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'object-hasOwn-safety',
    learningObjective: 'Use ES2022 `Object.hasOwn` safely across arbitrary objects including null-prototype maps.',
    prompt:
      'Which static check reliably verifies whether `target` owns a direct property `key` (even for `Object.create(null)` objects that have no `Object.prototype`)?',
    options: [
      'Object.hasOwn(target, key)',
      'target.hasOwnProperty(key)',
      'key in target',
      'target[key] !== undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'ES2022 `Object.hasOwn(obj, key)` reads directly via static helper, never crashing on `Object.create(null)` or shadowed `hasOwnProperty` keys.',
      'Dictionary objects created with `Object.create(null)` throw `target.hasOwnProperty is not a function`.',
      '`in` walks inherited prototype keys like `"toString"`, not own keys only.',
      '`target[key] !== undefined` both hits prototype keys and treats own `{ flag: undefined }` incorrectly.',
    ],
    explanation:
      'Prefer `Object.hasOwn(obj, key)` in modern JavaScript when checking direct ownership safely on arbitrary objects.',
    hints: ['What happens if `target = Object.create(null)` has NO methods on its prototype?'],
    lessonSectionHint: 'Own Keys & Object.hasOwn',
  },
];
