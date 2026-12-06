import type { PracticeQuestion } from '@/content/types';

export const callApplyBindQuestions: PracticeQuestion[] = [
  {
    id: 'w2-cab-q1',
    topicId: 'week-2/call-apply-bind',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'call-vs-apply',
    learningObjective: 'Distinguish how arguments are passed to .call() vs .apply()',
    prompt:
      'What is the ONLY difference between `greet.call(user, "Hi", "!")` and `greet.apply(user, ["Hi", "!"])`?',
    explanation:
      'Both `.call()` and `.apply()` invoke `greet` right away with `this = user`. `.call()` takes comma-separated arguments, while `.apply()` takes an array of arguments.',
    hints: ['Look at how `"Hi"` and `"!"` are written in both calls.'],
    options: [
      '`.call()` takes separate arguments (`a, b`); `.apply()` takes one array (`[a, b]`)',
      '`.call()` runs immediately while `.apply()` waits until clicked later',
      '`.apply()` changes the prototype permanently while `.call()` does not',
      '`.call()` only works on classes and `.apply()` only works on arrows',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: A for Array (`apply`), C for Commas (`call`). Both execute right away.',
      '`.bind()` is the one that returns a saved function for later—both `.call()` and `.apply()` run immediately.',
      'Neither modifies prototypes; both simply set `this` for one invocation.',
      'Both belong to `Function.prototype` and work on regular functions.',
    ],
  },
  {
    id: 'w2-cab-q2',
    topicId: 'week-2/call-apply-bind',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'bind-returns-function',
    learningObjective: 'Understand that .bind() returns a new bound function instead of calling immediately',
    prompt:
      'What does `const fn = report.bind(account, "Q1")` return?',
    explanation:
      '`.bind()` does NOT invoke `report` yet. It returns a brand-new function whose `this` is locked to `account` and whose first argument is pre-filled with `"Q1"`.',
    hints: ['Does `.bind()` execute right now or give you a callable function for later?'],
    options: [
      'A new function ready to call later with `this = account` and first argument `"Q1"` locked in',
      'The return value of running `report("Q1")` immediately',
      '`undefined` after mutating `report` in place',
      'A copy of the `account` object',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.bind()` creates a permanent bound wrapper without running the function yet.',
      'Running immediately happens with `.call()` or `.apply()`, not `.bind()`.',
      '`.bind()` never mutates the original `report` function.',
      '`.bind()` returns a function, not `account`.',
    ],
  },
  {
    id: 'w2-cab-q3',
    topicId: 'week-2/call-apply-bind',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'arrow-ignores-bind',
    learningObjective: 'Know that call/apply/bind cannot rebind `this` on an arrow function',
    prompt:
      'Suppose `const show = () => this.name;`. If you run `show.call({ name: "Asha" })` inside a module, what happens?',
    explanation:
      'Arrow functions never have their own `this` binding, so `.call()`, `.apply()`, and `.bind()` cannot replace `this` inside an arrow function—it still resolves from outer lexical scope.',
    hints: ['Can anything overwrite `this` inside an arrow function?'],
    options: [
      'Throws TypeError (or ignores `{ name: "Asha" }`) because arrow functions ignore `.call()`’s `this` argument',
      'Returns `"Asha"` cleanly',
      'Converts the arrow function into a regular function',
      'Returns `"{ name: \'Asha\' }"`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.call()` only passes extra arguments to arrows; the `this` parameter is ignored completely.',
      'Only regular `function()` syntax accepts `this` from `.call()`.',
      'Arrow functions never become dynamic-`this` functions.',
      'It attempts to read `.name` on outer `undefined` `this`.',
    ],
  },
  {
    id: 'w2-cab-q4',
    topicId: 'week-2/call-apply-bind',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'cannot-rebind-twice',
    learningObjective: 'Know that once bound with .bind(), calling .call or another .bind cannot change `this`',
    prompt:
      'If `const fn1 = getName.bind(userA); const fn2 = fn1.bind(userB);`, what happens when you call `fn2()`?',
    explanation:
      'Once `.bind()` locks `this` to `userA`, that `[[BoundThis]]` stays locked permanently. Wrapping another `.bind(userB)` or calling `.call(userB)` still uses `userA`.',
    hints: ['Once hardened by `.bind()`, the first `this` wins forever.'],
    options: [
      'Uses `userA`—once `.bind()` sets `this`, later `.bind()` or `.call()` calls cannot change it',
      'Switches `this` to `userB` because `userB` was bound last',
      'Throws a SyntaxError when calling `.bind()` twice',
      'Sets `this` to `null`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: double binding never overrides the first locked `[[BoundThis]]`.',
      'Only the very first `.bind()` sets `this`.',
      'Chaining `.bind()` is legal syntax (and can still append partial arguments), it just keeps `userA`.',
      '`this` remains `userA`.',
    ],
  },
  {
    id: 'w2-cab-q5',
    topicId: 'week-2/call-apply-bind',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'method-borrowing',
    learningObjective: 'Use Function.prototype.call to borrow built-in prototype methods safely',
    prompt:
      'Why do careful utilities write `Object.prototype.hasOwnProperty.call(obj, "key")` instead of `obj.hasOwnProperty("key")` (or use `Object.hasOwn`)?',
    explanation:
      'If `obj` came from `Object.create(null)` or happens to have its own `"hasOwnProperty"` key, calling `obj.hasOwnProperty()` directly crashes! `.call(obj, "key")` borrows the real method cleanly.',
    hints: ['What if `obj` has no `Object.prototype`, like `Object.create(null)`?'],
    options: [
      'Null-prototype or custom objects may not have `obj.hasOwnProperty`, whereas `.call(obj, key)` always works',
      'Calling `.call` creates a deep clone of `obj` automatically',
      'Objects cannot call methods without `.call` in strict mode',
      'Because `obj.hasOwnProperty` edits the key value',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: method borrowing guarantees we invoke the safe built-in method cleanly (`Object.hasOwn` is the modern shorthand!).',
      'Method borrowing does not clone objects.',
      'Normal dot calls work fine when the method exists on the prototype.',
      '`hasOwnProperty` is read-only check.',
    ],
  },
  {
    id: 'w2-cab-q6',
    topicId: 'week-2/call-apply-bind',
    type: 'scenario',
    difficulty: 'beginner',
    conceptTag: 'bind-timer-event',
    learningObjective: 'Pick .bind() when handing an object method to a timer or event listener',
    prompt:
      'You want to schedule `logger.flush()` to run in `setTimeout(..., 1000)` using `this.buffer` inside `flush()`. Writing `setTimeout(logger.flush, 1000)` fails with `this === undefined`. Which fix is cleanest?',
    explanation:
      'Passing `logger.flush.bind(logger)` hands `setTimeout` a new function with `this` permanently attached to `logger`, ready to run 1 second later.',
    hints: ['We need a function for `setTimeout` to invoke LATER, not right now like `.call()`.'],
    options: [
      '`setTimeout(logger.flush.bind(logger), 1000)` (or wrap `() => logger.flush()`)',
      '`setTimeout(logger.flush.call(logger), 1000)`',
      '`setTimeout(logger.flush.apply(logger), 1000)`',
      'Delete `this` and put `buffer` in global window scope',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.bind(logger)` waits 1 second and invokes with `this = logger`.',
      '`.call(logger)` runs `flush()` immediately right now instead of passing a function to `setTimeout`.',
      '`.apply(logger)` also executes right away instead of returning a function.',
      'Putting state on `window` breaks isolation.',
    ],
  },
  {
    id: 'w2-cab-q7',
    topicId: 'week-2/call-apply-bind',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'partial-application-bind',
    learningObjective: 'Use .bind(null, arg) for quick preset partial functions',
    prompt:
      'Suppose `function logMsg(level, service, text)` prints structured logs. How can `.bind` build a pre-configured `authWarn(text)` helper without writing an extra wrapper function?',
    explanation:
      'Calling `const authWarn = logMsg.bind(null, "WARN", "AuthService")` fixes `level = "WARN"` and `service = "AuthService"` ahead of time.',
    hints: ['Remember arguments after the `this` arg in `.bind(thisArg, arg1, arg2)` get pre-filled cleanly.'],
    options: [
      '`const authWarn = logMsg.bind(null, "WARN", "AuthService");`',
      '`const authWarn = logMsg.call(null, "WARN", "AuthService");`',
      '`const authWarn = logMsg.apply(null, ["WARN", "AuthService"]);`',
      '`const authWarn = logMsg.bind("WARN", "AuthService");`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `null` sits in the `this` slot, and `"WARN"` + `"AuthService"` bind to parameters 1 and 2.',
      '`.call` runs `logMsg` immediately instead of creating a reusable helper.',
      '`.apply` also executes immediately.',
      'Passing `"WARN"` first puts `"WARN"` in the `this` slot instead of the `level` parameter!',
    ],
  },
  {
    id: 'w2-cab-q8',
    topicId: 'week-2/call-apply-bind',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'call-apply-output',
    learningObjective: 'Trace .call() and .apply() return values cleanly',
    prompt: 'What gets logged by this snippet?',
    codeSnippet: `function bill(tax, tip) {
  return this.subtotal + tax + tip;
}
const order = { subtotal: 100 };
console.log(bill.call(order, 10, 5), bill.apply(order, [20, 10]));`,
    explanation:
      'Both calls run `bill` with `this = order` (`subtotal: 100`), producing `100 + 10 + 5 = 115` and `100 + 20 + 10 = 130`.',
    hints: ['Add `order.subtotal + tax + tip` for each invocation.'],
    options: ['115 130', '115 115', 'NaN NaN', '100 100'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.call` adds `10 + 5` (`115`), `.apply` adds `20 + 10` (`130`).',
      'Different arguments `[20, 10]` produce `130` on the second call.',
      '`this.subtotal` resolves to `100`, not `undefined`.',
      'Arguments add on top of `100`.',
    ],
    executionSequence: [
      '`bill.call(order, 10, 5)` sets `this = order`, returns `115`.',
      '`bill.apply(order, [20, 10])` sets `this = order`, returns `130`.',
    ],
  },
  {
    id: 'w2-cab-q9',
    topicId: 'week-2/call-apply-bind',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'bind-rebind-precedence',
    learningObjective: 'Observe that .call() cannot override .bind()',
    prompt: 'What does `bound.call(objB)` print?',
    codeSnippet: `function readId() { return this.id; }
const objA = { id: "A" };
const objB = { id: "B" };
const bound = readId.bind(objA);
console.log(bound(), bound.call(objB));`,
    explanation:
      '`readId.bind(objA)` locks `[[BoundThis]] = objA` permanently inside `bound`. Calling `bound.call(objB)` still uses `objA`, printing `"A A"`.',
    hints: ['Can `.call(objB)` change the `this` value of an already-bound function?'],
    options: ['A A', 'A B', 'B B', 'undefined B'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: once `.bind(objA)` binds a function, `this` cannot be overridden by `.call(objB)`.',
      '`bound` ignores `.call(objB)`’s `this` argument.',
      '`objA` was bound first and remains active.',
      'Both calls log `"A"`.',
    ],
    executionSequence: [
      '`bound` wraps `readId` with locked `this = objA`.',
      '`bound()` returns `"A"`.',
      '`bound.call(objB)` ignores `objB` and still uses `objA` -> `"A"`.',
    ],
  },
  {
    id: 'w2-cab-q10',
    topicId: 'week-2/call-apply-bind',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'bind-partial-args',
    learningObjective: 'Trace pre-bound arguments prepended before later call arguments',
    prompt: 'What prints when calling `addTenAnd(5, 2)`?',
    codeSnippet: `function sum3(a, b, c) {
  return this.base + a + b + c;
}
const addTen = sum3.bind({ base: 10 }, 100);
console.log(addTen(5, 2));`,
    explanation:
      '`.bind({ base: 10 }, 100)` locks `this.base = 10` AND pre-fills `a = 100`. Passing `(5, 2)` supplies `b = 5` and `c = 2`, summing `10 + 100 + 5 + 2 = 117`.',
    hints: ['Extra arguments passed to `.bind()` go BEFORE any arguments passed later.'],
    options: ['117', '17', 'NaN', '115'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `10 (base) + 100 (a) + 5 (b) + 2 (c) = 117`.',
      '`100` was pre-filled as `a`, not ignored.',
      'All three parameters (`a`, `b`, `c`) receive numbers.',
      'Don’t forget `c = 2`.',
    ],
    executionSequence: [
      '`sum3.bind({ base: 10 }, 100)` locks `this = { base: 10 }` and `args = [100]`.',
      '`addTen(5, 2)` calls `sum3(100, 5, 2)` -> `10 + 100 + 5 + 2 = 117`.',
    ],
  },
  {
    id: 'w2-cab-q11',
    topicId: 'week-2/call-apply-bind',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'new-beats-bind',
    learningObjective: 'Verify that `new` overrides `bind` when constructing an instance',
    prompt: 'When calling `new BoundUser("Dev")`, which `name` wins—`obj.name` or `"Dev"`?',
    codeSnippet: `function User(name) {
  this.name = name;
}
const ctx = { name: "Locked" };
const BoundUser = User.bind(ctx);
const created = new BoundUser("Dev");
console.log(created.name, ctx.name);`,
    explanation:
      'Using `new` on a bound function gives `new` higher priority than `.bind()`! `new` creates a fresh object (`created.name = "Dev"`) and leaves `ctx.name` untouched at `"Locked"`.',
    hints: ['`new` binding has higher priority than `.bind()` binding.'],
    options: ['Dev Locked', 'Dev Dev', 'Locked Locked', 'undefined Locked'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `new` allocates a brand-new `this` (`created`), leaving `ctx.name` untouched.',
      '`ctx` was bypassed by `new BoundUser(...)`.',
      '`this.name = "Dev"` ran on the newly constructed object, not `ctx`.',
      '`created.name` gets `"Dev"`.',
    ],
    executionSequence: [
      '`BoundUser = User.bind(ctx)` creates bound constructor.',
      '`new BoundUser("Dev")` creates fresh object -> `this` is that new object, NOT `ctx`.',
      'Sets `created.name = "Dev"`; `ctx.name` remains `"Locked"`.',
    ],
  },
  {
    id: 'w2-cab-q12',
    topicId: 'week-2/call-apply-bind',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'passed-array-to-call',
    learningObjective: 'Spot mixing up .call() vs .apply() array arguments',
    prompt:
      '`Math.max.call(null, scores)` returns `NaN` instead of `95`! Why?',
    codeSnippet: `const scores = [40, 95, 72];
const highest = Math.max.call(null, scores);
// highest === NaN!`,
    explanation:
      '`.call()` passed the whole `[40, 95, 72]` array as ONE argument (`Math.max([40, 95, 72])` -> `NaN`), whereas `.apply(null, scores)` (or `Math.max(...scores)`) unpacks the array elements.',
    hints: ['Does `Math.max([40, 95])` accept an array or individual numbers?'],
    options: [
      '`.call()` passed `[scores]` as a single array arg; use `.apply(null, scores)` or `Math.max(...scores)`',
      '`null` causes `Math.max` to divide by zero',
      '`Math.max` only compares negative numbers',
      '`.call()` reverses arrays automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.apply()` unpacks the array into individual arguments cleanly.',
      '`Math.max` ignores `this`, so `null` works fine.',
      '`Math.max` works on all numbers.',
      '`.call()` never alters arrays.',
    ],
  },
  {
    id: 'w2-cab-q13',
    topicId: 'week-2/call-apply-bind',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-callback-bind',
    learningObjective: 'Fix a runner helper by binding a method cleanly before invoking it detached',
    prompt:
      '`invokeSafely(service)` extracts `const fn = service.getStatus` and calls `fn()`, crashing because `this` is lost. Fix `invokeSafely` using `.bind` or `.call` so it passes `"OK"` from `service`.',
    codeSnippet: `function invokeSafely(service) {
  const fn = service.getStatus;
  return fn();
}`,
    starterCode: `function invokeSafely(service) {
  const fn = service.getStatus;
  return fn();
}`,
    explanation:
      'Calling `fn.call(service)` (or `service.getStatus.bind(service)()`) passes `service` explicitly as `this`.',
    hints: ['Use `return fn.call(service);`.'],
    testCases: [
      {
        id: 'w2-cab-fix1-1',
        description: 'preserves service context across distinct objects',
        assertionCode:
          'const a = { label: "Auth", getStatus() { return this.label + ":OK"; } }; const b = { label: "DB", getStatus() { return this.label + ":OK"; } }; assert.equal(invokeSafely(a), "Auth:OK"); assert.equal(invokeSafely(b), "DB:OK");',
      },
    ],
  },
  {
    id: 'w2-cab-q14',
    topicId: 'week-2/call-apply-bind',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'borrow-hasown-fix',
    learningObjective: 'Fix a helper checking keys on null-prototype objects',
    prompt:
      '`hasKey(dict, key)` calls `dict.hasOwnProperty(key)`, which crashes when `dict` was created via `Object.create(null)`. Fix `hasKey` by borrowing `Object.prototype.hasOwnProperty.call(...)` cleanly.',
    codeSnippet: `function hasKey(dict, key) {
  return dict.hasOwnProperty(key);
}`,
    starterCode: `function hasKey(dict, key) {
  return dict.hasOwnProperty(key);
}`,
    explanation:
      '`Object.prototype.hasOwnProperty.call(dict, key)` safely checks own keys even on `Object.create(null)` dictionaries without touching `Object.prototype` on `dict`.',
    hints: ['Replace `dict.hasOwnProperty(key)` with `Object.prototype.hasOwnProperty.call(dict, key)`.'],
    testCases: [
      {
        id: 'w2-cab-fix2-1',
        description: 'works on both regular objects and Object.create(null)',
        assertionCode:
          'const nullObj = Object.create(null); nullObj.port = 8080; assert.equal(hasKey(nullObj, "port"), true); assert.equal(hasKey(nullObj, "toString"), false); const p = { a: 1 }; const c = Object.create(p); assert.equal(hasKey(c, "a"), false);',
      },
    ],
  },
  {
    id: 'w2-cab-q15',
    topicId: 'week-2/call-apply-bind',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'bind-context-helper',
    learningObjective: 'Create a bound callback using .bind()',
    prompt:
      'Write `bindHandler(context, handler, ...presetArgs)` that returns a new function using `handler.bind(context, ...presetArgs)` so future calls keep both `this === context` and the pre-filled starting arguments.',
    requirements: [
      'Never mutate `handler`.',
      'Return a reusable function ready for later calls.',
    ],
    examples: [
      { input: 'bindHandler({ tax: 10 }, function(p){ return p + this.tax; })(100)', output: '110' },
    ],
    starterCode: `function bindHandler(context, handler, ...presetArgs) {
  // Return bound function
}`,
    explanation:
      'Delegating directly to `handler.bind(context, ...presetArgs)` locks `this` and prepends all `presetArgs` cleanly.',
    hints: ['Return `handler.bind(context, ...presetArgs);`.'],
    testCases: [
      {
        id: 'w2-cab-code1-1',
        description: 'locks both context and preset arguments cleanly',
        assertionCode:
          'const fn = bindHandler({ mult: 2 }, function(a, b) { return (a + b) * this.mult; }, 3); assert.equal(fn(7), 20);',
      },
    ],
  },
  {
    id: 'w2-cab-q16',
    topicId: 'week-2/call-apply-bind',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'implement-mybind',
    learningObjective: 'Implement a simplified myBind utility using .apply() and closures',
    prompt:
      'Write `myBind(fn, context, ...presetArgs)` WITHOUT calling `.bind()` inside! Use a closure and `fn.apply(context, [...presetArgs, ...laterArgs])` so calling the returned function passes `this = context` and combines both sets of arguments.',
    requirements: [
      'Do not use native `Function.prototype.bind` internally.',
      'Combine `presetArgs` followed by any later arguments passed to the returned wrapper.',
    ],
    examples: [
      { input: 'myBind(function(a,b){ return this.v + a + b; }, { v: 1 }, 2)(3)', output: '6' },
    ],
    starterCode: `function myBind(fn, context, ...presetArgs) {
  // Implement using closure + fn.apply(...)
}`,
    explanation:
      'Understanding `.apply()` + closures makes how `.bind()` works internally crystal clear: return `(...laterArgs) => fn.apply(context, [...presetArgs, ...laterArgs])`.',
    hints: ['Return `function(...laterArgs) { return fn.apply(context, [...presetArgs, ...laterArgs]); }`.'],
    testCases: [
      {
        id: 'w2-cab-code2-1',
        description: 'binds context and merges preset + call-time args using apply',
        assertionCode:
          'function tag(role, msg) { return this.app + ":" + role + ":" + msg; } const authTag = myBind(tag, { app: "Shop" }, "AUTH"); assert.equal(authTag("OK"), "Shop:AUTH:OK");',
      },
    ],
  },
];
