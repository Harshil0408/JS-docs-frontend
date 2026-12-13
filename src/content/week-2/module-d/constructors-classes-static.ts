import type { TopicContentBundle } from '@/content/types';
import { constructorsClassesStaticQuestions } from '@/content/week-2/module-d/questions/constructors-classes-static';

export const constructorsClassesStaticBundle: TopicContentBundle = {
  topicId: 'week-2/constructors-classes-static',
  guide: {
    sectionHeadings: {
      intro: 'Blueprints for Building Similar Objects Cleanly',
      internals: 'What `new` and `class` Do Behind the Scenes',
      fitTitle: 'Best Uses for Classes and Inheritance',
      avoidTitle: 'When Simple Functions or Plain Objects Win',
    },
    officialDefinition: {
      definition:
        'ES2015 `class` syntax defines constructor blueprints on top of JavaScript’s prototype system: per-instance state is initialized in `constructor()` (or public/private `#field` class fields), shared methods attach to `ClassName.prototype`, `extends`/`super()` chain subclass prototypes cleanly, and `static` members attach directly onto the constructor function.',
      simpleExplanation:
        '`class` doesn’t introduce classic memory-copying classes from Java/C++—it is clean, strict-mode syntax over constructor functions + prototypes, complete with private `#fields` and `super()`.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: '4 Steps of `new`',
        explanation:
          'Creates `{}` -> links `[[Prototype]]` to `Ctor.prototype` -> runs `Ctor` with `this` -> returns new object (unless constructor explicitly returns another non-null object).',
      },
      {
        term: 'Private `#fields` & `static` Helpers',
        explanation:
          'Prefixing `#balance` enforces runtime engine privacy outside the class body; marking `static fromJson()` puts helpers directly on the Class constructor rather than instances.',
      },
    ],
    basicSyntax: {
      title: 'Class Fields, Private `#`, Prototype Methods & `static`',
      code: `class Wallet {
  #cents = 0; // true runtime private field!
  constructor(owner, initialCents = 0) {
    this.owner = owner;
    this.#cents = initialCents;
  }
  get balance() { return this.#cents / 100; }
  static isWallet(v) { return v instanceof Wallet; }
}
const w = new Wallet("Ira", 250);
console.log(w.balance, Wallet.isWallet(w));`,
      output: '2.5 true',
      parts: [
        { token: '#cents = 0', meaning: 'Private class field inaccessible outside `Wallet` (`w.#cents` is SyntaxError).' },
        { token: 'static isWallet(v)', meaning: 'Called on `Wallet.isWallet(w)`, NOT on instance `w`.' },
      ],
    },
    problemSolved:
      'Setting up many similar objects (users, game enemies, UI widgets) with `Object.create()` by hand gets repetitive quickly. You also end up with missing fields when someone forgets a key. Constructor functions and ES6 classes exist to give you one clean blueprint that builds fields and connects shared methods automatically.',
    understanding: [
      'Before ES6 introduced `class`, JavaScript developers used regular **constructor functions** (`function User(name) { this.name = name; }`) called with the `new` keyword and put shared methods on `User.prototype`.',
      'Modern `class User { constructor(name) { ... } greet() { ... } }` wraps that exact same prototype system in a much cleaner package. Data unique to each object goes in `constructor()`, while shared methods live on `User.prototype` automatically.',
      'You can also build one class on top of another with `extends`, call the parent setup using `super()`, and attach helper utilities directly on the class name with `static`.',
    ],
    howItWorks: [
      'Every time you write `new User("Asha")`, JavaScript quietly performs 4 steps:',
      '1. Creates a brand-new empty object `{}`.',
      '2. Connects that new object’s `[[Prototype]]` link to `User.prototype`.',
      '3. Runs `User`’s constructor code with `this` pointing to that new object.',
      '4. Returns the finished object automatically.',
      'Meanwhile, any method marked `static` sits straight on the `User` class (`User.validate()`), NOT inside `User.prototype`—so individual user instances cannot call static methods directly.',
    ],
    practicalExamples: [
      {
        title: 'Class inheritance with constructor, prototype method, and static builder',
        context:
          'Showing instance fields, shared methods, parent `super()`, and `static` in one clean snippet.',
        code: `class Account {
  constructor(owner, balance) {
    this.owner = owner;
    this.balance = balance;
  }
  summary() {
    return this.owner + ": $" + this.balance;
  }
  static createEmpty(owner) {
    return new this(owner, 0);
  }
}

class SavingsAccount extends Account {
  constructor(owner, balance, rate) {
    super(owner, balance); // Must run before using \`this\`!
    this.rate = rate;
  }
  summary() {
    return super.summary() + " @" + this.rate * 100 + "%";
  }
}

const s = new SavingsAccount("Asha", 1000, 0.05);
const empty = Account.createEmpty("Dev");
console.log(s.summary(), "|", empty.summary());`,
        output: 'Asha: $1000 @5% | Dev: $0',
        explanation:
          '`s` inherits `Account` setup via `super()`, adds `rate`, and reuses `super.summary()`. `Account.createEmpty` runs on the class directly.',
      },
      {
        title: 'Private #field state guarded from outside writes',
        context:
          'Modern classes protect sensitive numbers like PINs or balances with `#`.',
        code: `class Vault {
  #pin;
  constructor(pin) {
    this.#pin = pin;
  }
  unlock(guess) {
    return guess === this.#pin;
  }
}

const v = new Vault("9021");
console.log(v.unlock("1111"), v.unlock("9021"));`,
        output: 'false true',
        explanation:
          '`#pin` is truly private inside the class body — outside code cannot read or tamper with `v.#pin`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `class User {
  constructor(name) { this.name = name; }
  hi() { return "Hi " + this.name; }
}
const u = new User("Sam");`,
      steps: [
        {
          label: '1. Class Setup',
          detail: '`User` becomes a constructor function; `hi` attaches onto `User.prototype`.',
        },
        {
          label: '2. new User("Sam") starts',
          detail: 'Creates an empty `{}` object linked to `User.prototype`.',
        },
        {
          label: '3. constructor runs',
          detail: 'Sets `this.name = "Sam"` on that new object and returns it into `u`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Each instance keeps only its own data; shared methods sit once on `.prototype`, and `static` helpers sit directly on the Class.',
      diagram: `u = new User("Sam")               User (class constructor)
{ name: "Sam" }                   static helpers live HERE
      │ [[Prototype]]
      ▼
User.prototype
{ hi: fn() }  ◀── shared by all instances!`,
    },
    realWorldUseCases: [
      {
        title: 'Custom Error classes in APIs',
        scenario:
          'Creating `class HttpError extends Error` lets backend and frontend handlers attach a `.status` code cleanly and check `err instanceof HttpError` inside `catch` blocks.',
        exampleCode: `class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}`,
      },
      {
        title: 'Static builders for data models',
        scenario:
          'Methods like `User.fromApiJson(dto)` or `DateRange.lastWeek()` keep parsing logic tied neatly to the class without cluttering every created object.',
      },
    ],
    commonMistakes: [
      {
        title: 'Reading `this` before calling `super()` in a child class',
        brokenCode: `class Child extends Parent {
  constructor(x, y) {
    this.y = y; // ReferenceError!
    super(x);
  }
}`,
        explanation:
          'In JavaScript classes, `super()` builds the `this` object first. Touching `this` early throws immediately.',
        fix: 'Always put `super(...)` first inside any subclass constructor before touching `this`.',
      },
      {
        title: 'Calling a `static` method on an instance',
        brokenCode: `class User { static check(n) { return n.length > 0; } }
const u = new User();
u.check("Asha"); // TypeError: u.check is not a function`,
        explanation:
          'Static methods live on `User`, not on `User.prototype`, so `u` cannot see them.',
        fix: 'Call static helpers straight on the class name: `User.check("Asha")`.',
      },
    ],
    whenToUse: [
      'Use ES6 `class` when modeling stateful entities with clear blueprints, shared methods, custom Errors, or `instanceof` checks.',
      'Use `static` methods for class-level factory creators (`fromJson`) or helpers that do not need a specific instance.',
    ],
    whenToAvoid: [
      'Avoid building deep 4–5 level class trees (`A -> B -> C -> D`)—keep inheritance shallow (1 level) or compose small plain helper functions instead.',
      'For simple API payloads and immutable data records, plain functions and object literals `{ ... }` are much simpler and work seamlessly with `structuredClone()` and spread copies.',
    ],
    thingsWorthRemembering: [
      'ES6 `class` syntax sits on top of JavaScript prototypes and constructor functions.',
      'Always call `super()` before touching `this` in a subclass constructor.',
      '`static` helpers belong on the class (`User.from()`), not on instances (`u.from()`).',
    ],
    furtherExperimentation: [
      {
        title: 'Switch between Modern Class and Under-the-Hood Function views',
        instruction:
          'Toggle `Modern class Syntax` vs `Under-the-Hood Function` and step through all 4 stages of `new`.',
        whatToWatch:
          'Notice how instance data, `Account.prototype.greet`, and `Account.isAccount` occupy three separate places.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Classes, Extends, Private Fields & Static',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes',
        source: 'MDN',
        note: 'Class declarations, super() rules, static blocks/methods, and #private encapsulation.',
      },
    ],
    relatedTopicIds: [
      'week-2/object-creation-prototypes',
      'week-2/getters-setters-this',
      'week-2/call-apply-bind',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: constructorsClassesStaticQuestions,
};
