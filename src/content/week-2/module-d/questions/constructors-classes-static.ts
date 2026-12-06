import type { PracticeQuestion } from '@/content/types';

export const constructorsClassesStaticQuestions: PracticeQuestion[] = [
  {
    id: 'w2-cls-q1',
    topicId: 'week-2/constructors-classes-static',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'new-operator-steps',
    learningObjective: 'Know the four steps performed by the new keyword',
    prompt:
      'When you call `new User("Asha")`, what does JavaScript do right after creating a fresh empty object?',
    explanation:
      'First `new` makes `{}`. Second, it links the object’s prototype to `User.prototype`. Third, it runs `User` with `this` pointing to the new object. Fourth, it returns the object.',
    hints: ['Think about how `asha` inherits methods defined on `User.prototype`.'],
    options: [
      'Links the new object’s prototype to `User.prototype`, runs `User` with `this` set to it, and returns it',
      'Copies all static methods directly onto the new object',
      'Converts `User` into a global singleton object',
      'Freezes all fields inside `User` so they cannot be edited',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `new` handles object creation, prototype linking, `this` binding, and returning automatically.',
      'Static methods live only on the `User` class itself, never on instances.',
      'Every `new User()` call makes a brand-new independent object.',
      'Properties created in a constructor remain normal editable fields.',
    ],
  },
  {
    id: 'w2-cls-q2',
    topicId: 'week-2/constructors-classes-static',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'static-methods',
    learningObjective: 'Distinguish static methods from instance methods on a class',
    prompt:
      'In a `User` class, where does `static isValidEmail(email)` live and how should you call it?',
    explanation:
      'Static methods live directly on the class constructor (`User.isValidEmail`), NOT on `User.prototype`, so instances like `new User().isValidEmail` do not have access to them.',
    hints: ['Examples in JS include `Array.isArray()` and `Object.keys()`.'],
    options: [
      'On the `User` class itself; call `User.isValidEmail("a@b.com")`',
      'On `User.prototype`; call `new User().isValidEmail("a@b.com")`',
      'Inside the global `window` object automatically',
      'Only inside child subclasses, never on `User` itself',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `static` puts utility helpers or factory builders straight onto the class.',
      'Instance objects look at `User.prototype`, which does not contain `static` methods.',
      'Static methods stay scoped cleanly on their class object.',
      'Static methods exist on `User` and are also inherited via class prototype links to subclasses.',
    ],
  },
  {
    id: 'w2-cls-q3',
    topicId: 'week-2/constructors-classes-static',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'super-call-requirement',
    learningObjective: 'Know why super() must run before reading this in a subclass constructor',
    prompt:
      'Why does JavaScript require calling `super(...)` BEFORE touching `this` inside a child class `constructor` (`class Admin extends User`)?',
    explanation:
      'In class inheritance, the parent constructor creates and sets up the `this` object first. Touching `this` before `super()` runs throws a `ReferenceError`.',
    hints: ['Who builds the base fields (`name`, `id`) for `this` in `Admin extends User`?'],
    options: [
      'Because the parent constructor creates and initializes `this` before the child adds fields',
      'Because `super()` imports the parent file over the network',
      'Because subclasses are forbidden from having own properties',
      'Because `super()` turns every method into a static method',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `super()` initializes the base object so `this` exists for the subclass constructor.',
      'Classes work synchronously in memory without network calls.',
      'Subclasses freely attach their own fields after calling `super()`.',
      '`super()` constructs instances; it does not change methods to static.',
    ],
  },
  {
    id: 'w2-cls-q4',
    topicId: 'week-2/constructors-classes-static',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'class-vs-prototype-reality',
    learningObjective: 'Understand that ES6 classes build on JavaScript prototypes',
    prompt:
      'If you define `class Cart { add() {} }` and run `typeof Cart` and `Cart.prototype.add === new Cart().add`, what do you get?',
    explanation:
      'ES6 `class` syntax is cleaner sugar over constructor functions and prototypes: `typeof Cart` is `"function"` and methods live on `Cart.prototype`.',
    hints: ['JavaScript did not replace prototypes when `class` arrived—it wrapped them cleanly.'],
    options: [
      '`"function"` and `true`',
      '`"class"` and `false`',
      '`"object"` and `true`',
      '`"function"` and `false`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: classes are constructor functions under the hood, and methods live on `.prototype`.',
      '`typeof` only has `"function"`, not `"class"`, and instances share `.prototype.add`.',
      'A `class` value itself is a callable constructor (`typeof Cart === "function"`).',
      'Both `Cart.prototype.add` and `new Cart().add` point to the exact same function.',
    ],
  },
  {
    id: 'w2-cls-q5',
    topicId: 'week-2/constructors-classes-static',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'class-tdz-strict',
    learningObjective: 'Contrast class declarations against regular function hoisting and strict mode',
    prompt:
      'How do `class` declarations differ from regular `function` declarations?',
    explanation:
      'Class bodies always execute in strict mode, methods are non-enumerable, and `class` declarations sit in the Temporal Dead Zone before their line (they cannot be called above their line).',
    hints: ['Try calling `new Box()` above `class Box {}`.'],
    options: [
      'Classes are NOT callable above their line (TDZ), run in strict mode, and require `new`',
      'Classes hoist fully just like `function` declarations',
      'Classes can be called without `new` just like normal functions',
      'Class methods automatically show up in `for...in` loops',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `class` respects TDZ, enforces `new`, forces strict mode, and hides methods from `for...in`.',
      'Using a `class` above its definition throws a `ReferenceError` (TDZ).',
      'Calling a class without `new` always throws a `TypeError`.',
      'Class prototype methods default to `enumerable: false`.',
    ],
  },
  {
    id: 'w2-cls-q6',
    topicId: 'week-2/constructors-classes-static',
    type: 'scenario',
    difficulty: 'beginner',
    conceptTag: 'static-factory',
    learningObjective: 'Know when a static factory method on a class is useful',
    prompt:
      'You have a `DateRange` class `new DateRange(start, end)`, and you want a readable helper `DateRange.last7Days()` without needing an existing instance first. What should you use?',
    explanation:
      'A `static` method belongs directly to `DateRange` so callers can create preset instances cleanly with `DateRange.last7Days()`.',
    hints: ['Think of a helper called directly on the class name, like `Array.from()`.'],
    options: [
      'Add `static last7Days()` inside `class DateRange`',
      'Add `last7Days()` as a regular instance method',
      'Store `last7Days` on every created `DateRange` instance inside `constructor`',
      'Put `super.last7Days()` inside the constructor',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: static factory methods let you write `DateRange.last7Days()` cleanly.',
      'An instance method would force users to write `new DateRange().last7Days()`, which makes no sense.',
      'Putting it per-instance repeats the same helper and still requires creating a dummy instance first.',
      '`super` only accesses parent class methods.',
    ],
  },
  {
    id: 'w2-cls-q7',
    topicId: 'week-2/constructors-classes-static',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'composition-vs-deep-inheritance',
    learningObjective: 'Know when composition beats deep multi-level class inheritance',
    prompt:
      'You already have `Employee -> Manager -> SeniorManager -> RegionalDirector`. Now you need a contractor who handles budgets without being an employee. Why does inheritance become painful here?',
    explanation:
      'Deep inheritance chains force every subclass to drag along parent rules and fields it might not want. Splitting small reusable parts or helpers (composition) is easier to change.',
    hints: ['Think about reusing just the "budget" behavior without taking all of `Employee` and `Manager`.'],
    options: [
      'Deep hierarchies lock you into unwanted parent fields/methods; small composable helpers are easier',
      'JavaScript allows at most 2 levels of `extends` inheritance',
      'Subclasses cannot override parent methods in JavaScript',
      'Classes crash if two classes have similar method names',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: keeping inheritance shallow (1–2 levels) or composing helpers avoids rigid hierarchies.',
      'JavaScript has no 2-level syntax limit, though deep trees get hard to maintain.',
      'Subclasses can override any parent method and even call `super.method()`.',
      'Having same-named methods in separate classes is completely valid.',
    ],
  },
  {
    id: 'w2-cls-q8',
    topicId: 'week-2/constructors-classes-static',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'override-and-super',
    learningObjective: 'Trace method overriding and super.method() calls',
    prompt: 'What does `dog.speak()` print?',
    codeSnippet: `class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " makes a sound"; }
}
class Dog extends Animal {
  speak() { return super.speak() + " (Woof!)"; }
}
const dog = new Dog("Rex");
console.log(dog.speak());`,
    explanation:
      '`Dog`’s `speak()` runs first, calls `super.speak()` to reuse `Animal.prototype.speak` with `this = dog`, and adds `" (Woof!)"`.',
    hints: ['`super.speak()` keeps `this` set to `dog`.'],
    options: [
      'Rex makes a sound (Woof!)',
      'Rex makes a sound',
      'undefined makes a sound (Woof!)',
      'Throws TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `super.speak()` calls `Animal.prototype.speak` using `this = dog` -> `"Rex makes a sound"`, then appends `" (Woof!)"`.',
      '`Dog` overrides `speak()`, so the extra `" (Woof!)"` runs too.',
      '`super.speak()` preserves `this`, so `this.name` is `"Rex"`.',
      'Both `Animal` and `Dog` inherit cleanly without errors.',
    ],
    executionSequence: [
      '`new Dog("Rex")` sets `dog.name = "Rex"`.',
      '`dog.speak()` invokes `Dog.prototype.speak`.',
      '`super.speak()` runs `Animal.prototype.speak` with `this = dog`, returning `"Rex makes a sound"`.',
      'Returns `"Rex makes a sound (Woof!)"`.',
    ],
  },
  {
    id: 'w2-cls-q9',
    topicId: 'week-2/constructors-classes-static',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'static-vs-instance-lookup',
    learningObjective: 'Verify static methods exist on the class constructor, not instances',
    prompt: 'Carefully check both `typeof` calls. What prints?',
    codeSnippet: `class Tool {
  run() { return "running"; }
  static version() { return 2; }
}
const t = new Tool();
console.log(typeof t.version, typeof Tool.version, typeof t.run);`,
    explanation:
      '`version` is `static`, so it lives on `Tool` (`"function"`), NOT on instance `t` (`"undefined"`). `run` is a regular prototype method, so `t.run` is `"function"`.',
    hints: ['Check whether `t` or `Tool` owns the `static` method.'],
    options: [
      'undefined function function',
      'function function function',
      'undefined function undefined',
      'function undefined function',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `t.version` is `undefined`, `Tool.version` is `"function"`, and `t.run` is `"function"`.',
      'Instances (`t`) do not inherit `static` class methods.',
      '`t.run` inherits cleanly from `Tool.prototype`.',
      '`Tool.version` is defined directly on `Tool`.',
    ],
    executionSequence: [
      '`Tool.prototype` gets `run`; `Tool` constructor gets `version`.',
      '`t = new Tool()` inherits from `Tool.prototype` (not `Tool` directly).',
      'Logs `undefined function function`.',
    ],
  },
  {
    id: 'w2-cls-q10',
    topicId: 'week-2/constructors-classes-static',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'instanceof-inheritance',
    learningObjective: 'Check instanceof across parent and child classes',
    prompt: 'What booleans get logged?',
    codeSnippet: `class Vehicle {}
class Bike extends Vehicle {}
const b = new Bike();
console.log(b instanceof Bike, b instanceof Vehicle, Object.hasOwn(b, "toString"));`,
    explanation:
      '`b`’s prototype chain passes through `Bike.prototype` and `Vehicle.prototype`, so `instanceof` is `true` for both. `toString` is inherited, so `hasOwn` is `false`.',
    hints: ['`instanceof` checks the entire prototype chain of `b`.'],
    options: [
      'true true false',
      'true false false',
      'true true true',
      'false true false',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `b` is an instance of both `Bike` and `Vehicle`, and `toString` lives on `Object.prototype`.',
      '`instanceof Vehicle` checks `Vehicle.prototype` higher up the chain and returns `true`.',
      '`toString` is not an own property on `b`.',
      '`b` was created directly with `new Bike()`.',
    ],
    executionSequence: [
      '`b` links to `Bike.prototype` -> `Vehicle.prototype` -> `Object.prototype`.',
      '`b instanceof Bike` -> `true`; `b instanceof Vehicle` -> `true`; `hasOwn(b, "toString")` -> `false`.',
    ],
  },
  {
    id: 'w2-cls-q11',
    topicId: 'week-2/constructors-classes-static',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'constructor-explicit-return',
    learningObjective: 'Know how returning an object from a constructor overrides the default `new` object',
    prompt: 'What prints when a constructor explicitly returns a custom object?',
    codeSnippet: `function Custom() {
  this.a = 1;
  return { b: 2 };
}
const x = new Custom();
console.log(x.a, x.b);`,
    explanation:
      'If a constructor explicitly returns an object (`{ b: 2 }`), `new` discards `this` and hands back that returned object instead (only primitive returns get ignored by `new`).',
    hints: ['Step 4 of `new`: does returning an object override `this`?'],
    options: ['undefined 2', '1 2', '1 undefined', 'undefined undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `x` becomes `{ b: 2 }`, so `x.a` is `undefined` and `x.b` is `2`.',
      'Returning an object overrides the newly created `this`.',
      'Returning `{ b: 2 }` replaces `this` completely.',
      '`x.b` is `2`.',
    ],
    executionSequence: [
      '`new Custom()` sets `this.a = 1`.',
      '`return { b: 2 }` overrides `this` because `{ b: 2 }` is an object.',
      'Logs `undefined 2`.',
    ],
  },
  {
    id: 'w2-cls-q12',
    topicId: 'week-2/constructors-classes-static',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'forgot-new-constructor',
    learningObjective: 'Diagnose why calling a constructor function without new breaks',
    prompt:
      'In a JavaScript module (`"use strict"`), calling `const u = User("Asha")` without `new` throws a `TypeError`. Why?',
    codeSnippet: `function User(name) {
  this.name = name;
}
const u = User("Asha");`,
    explanation:
      'Without `new`, `User` runs like a plain function call where `this` is `undefined` in strict mode—so `this.name = name` crashes immediately.',
    hints: ['What is `this` inside a plain function call in strict mode?'],
    options: [
      'Calling without `new` leaves `this` as `undefined`, crashing on `this.name = ...`',
      'Constructor functions cannot accept string arguments',
      '`this.name` is a reserved keyword in JavaScript functions',
      'Constructor functions must always return `true`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `new` is what creates the object and sets `this` to it. ES6 `class` guards against forgetting `new` automatically.',
      'Strings work fine as parameters.',
      '`this.name` is completely valid.',
      'Constructors return `this` automatically only when called with `new`.',
    ],
  },
  {
    id: 'w2-cls-q13',
    topicId: 'week-2/constructors-classes-static',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'missing-super-call',
    learningObjective: 'Fix a subclass constructor that accesses this before super()',
    prompt:
      '`new SavingsAccount("Asha", 100, 0.05)` throws a `ReferenceError` because `this.rate` runs before `super()` initializes the base class! Fix `SavingsAccount` cleanly.',
    codeSnippet: `class BankAccount {
  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }
}

class SavingsAccount extends BankAccount {
  constructor(owner, balance, rate) {
    this.rate = rate;
    super(owner, balance);
  }
}`,
    starterCode: `class BankAccount {
  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }
}

class SavingsAccount extends BankAccount {
  constructor(owner, balance, rate) {
    this.rate = rate;
    super(owner, balance);
  }
}`,
    explanation:
      'Moving `super(owner, balance)` to the very first line before `this.rate = rate` lets `BankAccount` create `this` before `SavingsAccount` attaches its own properties.',
    hints: ['Call `super(owner, balance)` before reading or writing `this`.'],
    testCases: [
      {
        id: 'w2-cls-fix1-1',
        description: 'initializes parent and child properties in order',
        assertionCode:
          'const acc = new SavingsAccount("Asha", 100, 0.05); assert.equal(acc.owner, "Asha"); assert.equal(acc.balance, 100); assert.equal(acc.rate, 0.05); assert.ok(acc instanceof BankAccount);',
      },
    ],
  },
  {
    id: 'w2-cls-q14',
    topicId: 'week-2/constructors-classes-static',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'prototype-method-over-constructor-copy',
    learningObjective: 'Move repeated method from constructor body onto shared prototype',
    prompt:
      'Inside `function Badge(text)`, creating `this.format = function() {}` makes a separate function for every single `Badge`. Move `format` onto `Badge.prototype` so all instances share the exact same function.',
    codeSnippet: `function Badge(text) {
  this.text = text;
  this.format = function() {
    return "[" + this.text.toUpperCase() + "]";
  };
}`,
    starterCode: `function Badge(text) {
  this.text = text;
  this.format = function() {
    return "[" + this.text.toUpperCase() + "]";
  };
}`,
    explanation:
      'Attaching `Badge.prototype.format` creates one shared method referenced by all `Badge` objects.',
    hints: ['Move `format` out of `Badge` onto `Badge.prototype.format = function() { ... }`.'],
    testCases: [
      {
        id: 'w2-cls-fix2-1',
        description: 'shares one format function across instances via prototype',
        assertionCode:
          'const a = new Badge("new"); const b = new Badge("hot"); assert.equal(a.format(), "[NEW]"); assert.equal(b.format(), "[HOT]"); assert.equal(a.format, b.format); assert.equal(Object.hasOwn(a, "format"), false);',
      },
    ],
  },
  {
    id: 'w2-cls-q15',
    topicId: 'week-2/constructors-classes-static',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'class-with-static',
    learningObjective: 'Write an ES6 class with instance method and static helper',
    prompt:
      'Create a `Temperature` class whose `constructor(celsius)` stores `this.celsius`, has a `toFahrenheit()` method returning `celsius * 1.8 + 32`, and a `static fromFahrenheit(f)` factory returning `new Temperature((f - 32) / 1.8)`.',
    requirements: [
      '`new Temperature(0).toFahrenheit()` returns `32`.',
      '`Temperature.fromFahrenheit(212)` returns a `Temperature` instance with `celsius` equal to `100`.',
    ],
    examples: [
      { input: 'Temperature.fromFahrenheit(68).celsius', output: '20' },
    ],
    starterCode: `class Temperature {
  // Implement constructor, toFahrenheit(), and static fromFahrenheit(f)
}`,
    explanation:
      'Instance methods like `toFahrenheit` read `this.celsius` on each object, while `static fromFahrenheit` sits on `Temperature` itself as an alternative builder.',
    hints: ['Use `static fromFahrenheit(f) { return new Temperature((f - 32) / 1.8); }`.'],
    testCases: [
      {
        id: 'w2-cls-code1-1',
        description: 'converts celsius to fahrenheit and creates via static method',
        assertionCode:
          'const t = new Temperature(25); assert.equal(t.toFahrenheit(), 77); const t2 = Temperature.fromFahrenheit(212); assert.ok(t2 instanceof Temperature); assert.equal(t2.celsius, 100);',
      },
    ],
  },
  {
    id: 'w2-cls-q16',
    topicId: 'week-2/constructors-classes-static',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'inheritance-super-override',
    learningObjective: 'Extend a base class cleanly and override a method using super',
    prompt:
      'Create a `Notifier` class (`constructor(channel)`, `send(msg)` returning `[<channel>] <msg>`) and an `UrgentNotifier extends Notifier` class (`constructor(channel, level)`, overriding `send(msg)` to return `SUPER-URGENT(<level>): ` + `super.send(msg)`).',
    requirements: [
      'Call `super(channel)` in `UrgentNotifier` constructor.',
      'Override `send(msg)` calling `super.send(msg)`.',
    ],
    examples: [
      {
        input: 'new UrgentNotifier("email", 1).send("Down")',
        output: '"SUPER-URGENT(1): [email] Down"',
      },
    ],
    starterCode: `class Notifier {
  // constructor(channel) and send(msg)
}

class UrgentNotifier extends Notifier {
  // constructor(channel, level) and send(msg)
}`,
    explanation:
      '`extends` links `UrgentNotifier.prototype` to `Notifier.prototype`, and `super.send(msg)` reuses the parent formatting without duplicating code.',
    hints: ['Inside `UrgentNotifier.send(msg)`, return `"SUPER-URGENT(" + this.level + "): " + super.send(msg)`.'],
    testCases: [
      {
        id: 'w2-cls-code2-1',
        description: 'formats base and urgent notifications cleanly',
        assertionCode:
          'const n = new Notifier("sms"); const u = new UrgentNotifier("email", 1); assert.equal(n.send("Hi"), "[sms] Hi"); assert.equal(u.send("Down"), "SUPER-URGENT(1): [email] Down"); assert.ok(u instanceof Notifier);',
      },
    ],
  },
];
