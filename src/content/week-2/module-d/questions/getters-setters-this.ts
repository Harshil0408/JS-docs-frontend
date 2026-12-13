import type { PracticeQuestion } from '@/content/types';

export const gettersSettersThisQuestions: PracticeQuestion[] = [
  {
    id: 'w2-this-q1',
    topicId: 'week-2/getters-setters-this',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'getter-computed',
    learningObjective: 'Know how a getter computes values on property access',
    prompt:
      'What happens when you define `get fullName() { return this.first + " " + this.last; }` on an object and read `user.fullName`?',
    explanation:
      'A getter runs its function automatically when you read `user.fullName`—just like a normal property read, without adding `()` parentheses.',
    hints: ['Do you write `user.fullName()` or `user.fullName`?'],
    options: [
      'JavaScript runs the getter function automatically and returns the computed string without `()`',
      'JavaScript returns the function source code until you add `()`',
      'It stores one frozen string once at creation time and never updates later',
      'It deletes `first` and `last` from the object',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: reading `user.fullName` runs the getter live every time it is accessed.',
      'Getters run on property access; adding `()` actually tries to call the returned string and throws.',
      'Because the getter runs on every read, changes to `first` or `last` update `fullName` right away.',
      'Getters simply read other fields without deleting them.',
    ],
  },
  {
    id: 'w2-this-q2',
    topicId: 'week-2/getters-setters-this',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'this-call-site-rule',
    learningObjective: 'Know that normal function `this` depends on how the function is called',
    prompt:
      'For a regular `function` (not an arrow function), when does JavaScript decide what `this` points to?',
    explanation:
      'Regular functions decide `this` at call time based on HOW the function was called (for example, `obj.fn()` vs detached `fn()`), not where the function was written.',
    hints: ['Compare `user.greet()` against `const fn = user.greet; fn()`.'],
    options: [
      'At call time, based on how the function was called (like `user.greet()` vs plain `fn()`)',
      'At parse time, locked forever to the file where the function was written',
      'Always locked to the variable name `user` on the first assignment',
      'Always `window`, even inside `user.greet()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: call site decides `this` for regular functions.',
      'Lexical (write-time) binding applies to arrow functions and regular variables, NOT regular `this`.',
      'Copying `const fn = user.greet` detaches it from `user`.',
      'Dot calls like `user.greet()` bind `this` to `user`.',
    ],
  },
  {
    id: 'w2-this-q3',
    topicId: 'week-2/getters-setters-this',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'arrow-vs-regular-this',
    learningObjective: 'Compare lexical `this` inside arrows vs dynamic `this` on normal methods',
    prompt:
      'Why does an arrow callback `setTimeout(() => console.log(this.name), 50)` inside `user.sayHi()` print `user.name`, while a regular `function()` callback prints `undefined`?',
    explanation:
      'An arrow function does NOT create its own `this`, so it reads `this` from the `sayHi()` call around it (which is `user`). A regular callback called by `setTimeout` loses `user`.',
    hints: ['Think about whether arrow functions create a new `this` binding or borrow it from outside.'],
    options: [
      'Arrow functions borrow `this` from `sayHi()` around them; regular functions reset `this` on detached calls',
      'Arrow functions force `setTimeout` to wait synchronously',
      'Regular functions ignore all variables inside `sayHi()`',
      '`setTimeout` automatically binds arrow functions to `document`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: arrow callbacks capture the outer `this` from `sayHi()`.',
      'Arrow syntax changes `this` binding, not timer timing.',
      'Regular functions still see outer local `let`/`const` variables, only losing `this`.',
      '`setTimeout` does not attach `document`.',
    ],
  },
  {
    id: 'w2-this-q4',
    topicId: 'week-2/getters-setters-this',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'setter-validation',
    learningObjective: 'Know how setters validate property writes cleanly',
    prompt:
      'What happens if you define `set age(v) { if (v < 0) throw new RangeError("Bad age"); this._age = v; }` on `user` and run `user.age = -5`?',
    explanation:
      'Writing `user.age = -5` invokes the `set age(v)` function automatically with `v = -5`, letting you block invalid values or clean inputs before saving.',
    hints: ['Assigning to a setter property triggers the setter function with the right-hand value.'],
    options: [
      'The setter runs with `-5` and throws `RangeError` before invalid state is stored',
      'JavaScript ignores the setter and overwrites `user.age = -5` anyway',
      'Setters only run when calling `user.age(-5)` with parentheses',
      'JavaScript converts `-5` to `0` automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: assignment runs `set age(-5)` immediately so invalid data never enters `_age`.',
      'Because `age` is an accessor property, `=` always calls the setter.',
      'Setters work with `=` assignment, never function-call syntax.',
      'JavaScript runs your own validation logic inside the setter.',
    ],
  },
  {
    id: 'w2-this-q5',
    topicId: 'week-2/getters-setters-this',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'arrow-method-pitfall',
    learningObjective: 'Spot why arrow functions should not be used as top-level object methods that need `this`',
    prompt:
      'Inside a module (`"use strict"`), you write `const box = { size: 10, getSize: () => this.size }`. What happens when calling `box.getSize()`?',
    explanation:
      'Object literals `{}` do NOT create a lexical scope! So the arrow function inherits outer module `this` (`undefined` in ES modules), NOT `box`.',
    hints: ['Does `{}` in `const box = { ... }` create a function scope?'],
    options: [
      'Throws TypeError because module-level `this` is `undefined`—object literals do not bind arrow `this`',
      'Returns `10` because `box.` is before the dot',
      'Returns `box` itself instead of `10`',
      'Automatically converts the arrow function into a getter',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: arrow functions ignore the dot call site (`box.`) and check surrounding module scope (`undefined`).',
      'Only regular functions/method shorthand bind `this` to `box`.',
      'It attempts `undefined.size` and throws.',
      'Arrows remain regular properties, never getters.',
    ],
  },
  {
    id: 'w2-this-q6',
    topicId: 'week-2/getters-setters-this',
    type: 'scenario',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'detached-method-callback',
    learningObjective: 'Recognize lost `this` when passing a method straight into setTimeout or addEventListener',
    prompt:
      'You pass `saveBtn.addEventListener("click", cart.submit)` (or `setTimeout(cart.submit, 50)`) without wrapping it. Inside `submit()`, `this` is NOT `cart`. Why did `cart` vanish?',
    explanation:
      'Passing `cart.submit` passes only the raw function reference, without keeping `cart.` attached at the moment the listener or timer triggers `fn()`.',
    hints: ['Think about `const fn = cart.submit; fn()` when the callback later runs.'],
    options: [
      'Passing `cart.submit` drops the `cart.` prefix, so later invocation runs without `cart` as the call-site dot receiver',
      'Browsers delete methods on objects after passing them into listeners',
      'Event listeners block all access to closures',
      'Object methods can only run once',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: calling the passed reference detached loses `cart.` before the dot. Wrap as `() => cart.submit()` or use `cart.submit.bind(cart)`.',
      'Listeners simply store the function reference you pass.',
      'Closures stay intact; only dynamic call-site `this` was detached.',
      'Methods can run repeatedly when called via `cart.submit()`.',
    ],
  },
  {
    id: 'w2-this-q7',
    topicId: 'week-2/getters-setters-this',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'setter-infinite-recursion',
    learningObjective: 'Avoid stack overflow caused by writing to the same getter/setter property name inside its own setter',
    prompt:
      'Inside `set price(val) { this.price = val; }`, setting `item.price = 50` crashes with `RangeError: Maximum call stack size exceeded`. Why?',
    explanation:
      'Writing `this.price = val` inside `set price` invokes the `price` setter again forever in an endless loop! Store the real value under another field like `this._price` or a private `#price` field.',
    hints: ['What does `this.price = val` trigger if the property name is `price`?'],
    options: [
      'Writing `this.price = val` triggers the `price` setter recursively forever until the stack overflows',
      'Setters are only allowed to read numbers, not assign them',
      'JavaScript allows only one setter per class',
      '`val` must be wrapped in `Promise.resolve(val)` inside setters',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: back setters with a separate internal field like `this._price` or `#price`.',
      'Numbers assign cleanly once directed to `_price`.',
      'Classes can have as many getters and setters as needed.',
      'Setters are synchronous accessors, unrelated to Promises.',
    ],
  },
  {
    id: 'w2-this-q8',
    topicId: 'week-2/getters-setters-this',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'method-vs-detached',
    learningObjective: 'Trace dot call vs object switch call',
    prompt: 'What does this script print?',
    codeSnippet: `function who() { return this.label; }
const a = { label: "Alpha", who };
const b = { label: "Beta", who };
console.log(a.who(), b.who());`,
    explanation:
      'The same `who` function receives `this = a` in `a.who()` and `this = b` in `b.who()`, printing `"Alpha Beta"`.',
    hints: ['Look at which object sits right before the dot in each call.'],
    options: ['Alpha Beta', 'Alpha Alpha', 'Beta Beta', 'undefined undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `a.who()` binds `this` to `a`; `b.who()` binds `this` to `b`.',
      'Each dot call evaluates its own receiver object.',
      'Calling `a.who()` puts `a` before the dot.',
      'Both calls are method calls on objects with `.label`.',
    ],
    executionSequence: [
      '`a.who()` calls `who` with `this = a` -> `"Alpha"`.',
      '`b.who()` calls `who` with `this = b` -> `"Beta"`.',
    ],
  },
  {
    id: 'w2-this-q9',
    topicId: 'week-2/getters-setters-this',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'getter-computed-update',
    learningObjective: 'Verify getters recompute dynamically when backing fields update',
    prompt: 'What gets logged on line 7?',
    codeSnippet: `const rect = {
  w: 4,
  h: 5,
  get area() { return this.w * this.h; }
};
const first = rect.area;
rect.w = 10;
console.log(first, rect.area);`,
    explanation:
      '`first` reads `4 * 5 = 20`. Updating `rect.w = 10` makes the second read of `rect.area` compute `10 * 5 = 50`.',
    hints: ['Getters re-run their function on every single read.'],
    options: ['20 50', '20 20', '50 50', '20 undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: getters recalculate live from `this.w` and `this.h` every time they are read.',
      'Getters do not cache old results.',
      '`first` was read before `rect.w` changed.',
      'No property was removed.',
    ],
    executionSequence: [
      '`first` runs `get area()` -> `4 * 5 = 20`.',
      '`rect.w` becomes `10`.',
      '`rect.area` runs `get area()` again -> `10 * 5 = 50`.',
    ],
  },
  {
    id: 'w2-this-q10',
    topicId: 'week-2/getters-setters-this',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'arrow-captures-method-this',
    learningObjective: 'Trace how an arrow function inside a method captures the method `this`',
    prompt: 'What does `team.getReport()` print?',
    codeSnippet: `const team = {
  lead: "Maya",
  members: ["Ali", "Sam"],
  getReport() {
    return this.members.map((m) => m + " -> " + this.lead);
  }
};
console.log(team.getReport().join(" | "));`,
    explanation:
      '`getReport()` binds `this` to `team`. The arrow callback inside `.map()` borrows that `this` from `getReport()`, so `this.lead` is `"Maya"` for every item.',
    hints: ['Why did `.map()` work smoothly without `.bind(this)` here?'],
    options: [
      'Ali -> Maya | Sam -> Maya',
      'Ali -> undefined | Sam -> undefined',
      'undefined -> Maya | undefined -> Maya',
      'Throws TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: arrow callback inherits `this = team` from `getReport()`.',
      'A regular `function(m)` callback inside `.map()` would lose `this`, NOT an arrow function.',
      '`m` receives `"Ali"` then `"Sam"`.',
      'No error occurs because `this` is properly bound to `team`.',
    ],
    executionSequence: [
      '`team.getReport()` sets `this = team`.',
      '`.map` calls the arrow callback for `"Ali"` and `"Sam"`, resolving `this.lead` as `"Maya"`.',
    ],
  },
  {
    id: 'w2-this-q11',
    topicId: 'week-2/getters-setters-this',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'nested-object-dot-rule',
    learningObjective: 'Apply the closest-object-to-dot rule for nested objects',
    prompt: 'Look carefully at `outer.inner.show()`. What is logged?',
    codeSnippet: `const outer = {
  tag: "OUTER",
  inner: {
    tag: "INNER",
    show() { return this.tag; }
  }
};
console.log(outer.inner.show());`,
    explanation:
      'In `outer.inner.show()`, the object directly to the left of `.show()` is `outer.inner`, NOT `outer`—so `this.tag` resolves to `"INNER"`.',
    hints: ['Look strictly at the object right before the final `.` calling `show()`.'],
    options: ['INNER', 'OUTER', 'undefined', 'OUTER INNER'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: only the immediate receiver (`outer.inner`) before the method dot becomes `this`.',
      '`outer` is one level too far left.',
      '`outer.inner` has `tag: "INNER"`.',
      'Only one string returns.',
    ],
    executionSequence: [
      'Evaluates `outer.inner`.',
      'Calls `.show()` with `this = outer.inner`.',
      'Returns `"INNER"`.',
    ],
  },
  {
    id: 'w2-this-q12',
    topicId: 'week-2/getters-setters-this',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'strict-detached-this',
    learningObjective: 'Identify why detaching a method causes a TypeError in strict mode',
    prompt:
      'Why does calling `const get = counter.read; get();` throw a `TypeError` inside a strict module?',
    codeSnippet: `const counter = {
  n: 5,
  read() { return this.n; }
};
const get = counter.read;
get(); // TypeError: Cannot read properties of undefined`,
    explanation:
      'Saving `counter.read` into `get` keeps only the function. Calling `get()` without `counter.` in strict mode sets `this` to `undefined`.',
    hints: ['Does `get()` have an object before a dot when called on line 6?'],
    options: [
      '`get()` runs without an object before a dot, so `this` is `undefined` in strict mode',
      '`const` destroys object methods during assignment',
      'Object shorthand `read()` cannot be saved in variables',
      '`n` is private inside `{}` blocks',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: detaching removes the implicit receiver `counter`, leaving `this` `undefined`.',
      '`const` just stores the function reference.',
      'Functions can be stored in variables cleanly; only `this` changes unless bound.',
      '`n` is a public object key.',
    ],
  },
  {
    id: 'w2-this-q13',
    topicId: 'week-2/getters-setters-this',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'callback-this-arrow-fix',
    learningObjective: 'Fix a lost `this` inside an array callback inside a method',
    prompt:
      '`tagger.prefixAll(["a", "b"])` crashes because the `function(item)` inside `.map()` drops `this`! Fix `prefixAll` so it cleanly uses `this.prefix`.',
    codeSnippet: `const tagger = {
  prefix: "ui",
  prefixAll(list) {
    return list.map(function(item) {
      return this.prefix + ":" + item;
    });
  },
};`,
    starterCode: `const tagger = {
  prefix: "ui",
  prefixAll(list) {
    return list.map(function(item) {
      return this.prefix + ":" + item;
    });
  },
};`,
    explanation:
      'Changing `function(item)` to an arrow `(item) => this.prefix + ":" + item` captures `this` lexically from `prefixAll()`.',
    hints: ['Swap `function(item)` inside `.map(...)` for an arrow function `(item) => ...`.'],
    testCases: [
      {
        id: 'w2-this-fix1-1',
        description: 'preserves tagger.prefix inside .map callback',
        assertionCode:
          'assert.deepEqual(tagger.prefixAll(["btn", "card"]), ["ui:btn", "ui:card"]);',
      },
      {
        id: 'w2-this-fix1-2',
        description: 'still updates if tagger.prefix changes',
        assertionCode:
          'tagger.prefix = "api"; assert.deepEqual(tagger.prefixAll(["v1"]), ["api:v1"]); tagger.prefix = "ui";',
      },
    ],
  },
  {
    id: 'w2-this-q14',
    topicId: 'week-2/getters-setters-this',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'setter-loop-fix',
    learningObjective: 'Fix infinite recursion in a setter by using a private/backing property',
    prompt:
      '`createDiscountItem` throws `Maximum call stack size exceeded` as soon as `item.discount = 20` runs because `set discount` sets `this.discount` recursively! Fix it cleanly using `this._discount` while validating `0 <= val <= 90` (throwing `RangeError` if `< 0` or `> 90`).',
    codeSnippet: `function createDiscountItem(initial) {
  return {
    _discount: initial,
    get discount() {
      return this.discount;
    },
    set discount(val) {
      if (val < 0 || val > 90) throw new RangeError("Invalid discount");
      this.discount = val;
    },
  };
}`,
    starterCode: `function createDiscountItem(initial) {
  return {
    _discount: initial,
    get discount() {
      return this.discount;
    },
    set discount(val) {
      if (val < 0 || val > 90) throw new RangeError("Invalid discount");
      this.discount = val;
    },
  };
}`,
    explanation:
      'Reading and writing `this._discount` inside the `get`/`set discount` accessors stores the value in `_discount` instead of endlessly triggering `discount` itself.',
    hints: ['Replace `this.discount` inside `get discount()` and `set discount(val)` with `this._discount`.'],
    testCases: [
      {
        id: 'w2-this-fix2-1',
        description: 'gets and sets valid discounts without stack overflow',
        assertionCode:
          'const item = createDiscountItem(10); assert.equal(item.discount, 10); item.discount = 25; assert.equal(item.discount, 25);',
      },
      {
        id: 'w2-this-fix2-2',
        description: 'throws RangeError when discount is out of range',
        assertionCode:
          'const item = createDiscountItem(10); assert.throws(() => { item.discount = 95; }); assert.equal(item.discount, 10);',
      },
    ],
  },
  {
    id: 'w2-this-q15',
    topicId: 'week-2/getters-setters-this',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'getter-computed-cart',
    learningObjective: 'Build a plain object or class with a computed getter and setter',
    prompt:
      'Implement `createCircle(radius)` returning an object with `_radius: radius`, a `get radius()` returning `this._radius`, a `set radius(v)` that throws `RangeError` if `v <= 0` else updates `this._radius`, and a `get diameter()` returning `this._radius * 2`.',
    requirements: [
      '`c.diameter` computes `2 * c.radius` dynamically.',
      'Setting `c.radius = 5` updates `c.diameter` to `10`.',
      'Setting `c.radius = 0` or negative throws an Error.',
    ],
    examples: [
      { input: 'const c = createCircle(3); c.diameter', output: '6' },
    ],
    starterCode: `function createCircle(radius) {
  // Return object with _radius, get/set radius, and get diameter
}`,
    explanation:
      'Getters let `diameter` stay automatically in sync whenever `_radius` changes via the validated setter.',
    hints: ['Check `if (v <= 0) throw new RangeError("...");` inside `set radius(v)`.'],
    testCases: [
      {
        id: 'w2-this-code1-1',
        description: 'reads computed diameter and validates radius writes',
        assertionCode:
          'const c = createCircle(3); assert.equal(c.radius, 3); assert.equal(c.diameter, 6); c.radius = 5; assert.equal(c.diameter, 10); assert.throws(() => { c.radius = -1; });',
      },
    ],
  },
  {
    id: 'w2-this-q16',
    topicId: 'week-2/getters-setters-this',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'safe-callback-method',
    learningObjective: 'Keep `this` safe inside nested timer/helper callbacks',
    prompt:
      'Write `createFormatter(currency)` returning an object with `currency` and `formatList(amounts)` (taking an array of numbers and returning `["<currency> <amount>", ...]`). Inside `formatList`, use `.map(...)` with an arrow function so `this.currency` works cleanly even if `currency` is later changed on the object.',
    requirements: [
      'Preserve `this.currency` inside `.map`.',
      'Read `this.currency` dynamically so changing `fmt.currency = "EUR"` updates subsequent calls.',
    ],
    examples: [
      { input: 'createFormatter("INR").formatList([10, 20])', output: '["INR 10", "INR 20"]' },
    ],
    starterCode: `function createFormatter(currency) {
  // Return { currency, formatList(amounts) { ... } }
}`,
    explanation:
      'Using method shorthand plus an arrow callback `(amt) => this.currency + " " + amt` keeps `this` tied dynamically to the returned formatter object.',
    hints: ['Inside `formatList(amounts)`, return `amounts.map((n) => this.currency + " " + n)`.'],
    testCases: [
      {
        id: 'w2-this-code2-1',
        description: 'formats amounts using live this.currency',
        assertionCode:
          'const f = createFormatter("INR"); assert.deepEqual(f.formatList([10, 20]), ["INR 10", "INR 20"]); f.currency = "USD"; assert.deepEqual(f.formatList([5]), ["USD 5"]);',
      },
    ],
  },
];
