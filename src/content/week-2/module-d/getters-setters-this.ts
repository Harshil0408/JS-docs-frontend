import type { TopicContentBundle } from '@/content/types';
import { gettersSettersThisQuestions } from '@/content/week-2/module-d/questions/getters-setters-this';

export const gettersSettersThisBundle: TopicContentBundle = {
  topicId: 'week-2/getters-setters-this',
  guide: {
    sectionHeadings: {
      intro: 'Smart Properties and Knowing Who `this` Refers To',
      internals: 'How JavaScript Decides `this` at Call Time',
      fitTitle: 'Best Uses for Getters, Setters & Arrow Callbacks',
      avoidTitle: 'Common `this` & Accessor Traps to Skip',
    },
    officialDefinition: {
      definition:
        'Dynamic **`this`** in regular functions is resolved at invocation time from the call-site receiver (e.g., `obj` in `obj.fn()`, `undefined` in strict standalone `fn()`, or the new instance in `new Fn()`), whereas arrow functions resolve `this` lexically from their enclosing scope; accessor properties (`get` / `set`) execute computed read/write handlers transparently behind property dot syntax.',
      simpleExplanation:
        'Regular functions look at WHO calls them right before the dot (`cart.submit()` -> `this = cart`), whereas detached callbacks (`const fn = cart.submit; fn()`) lose `this` unless wrapped in an arrow or bound.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Call-Site Receiver Binding (`obj.fn()`)',
        explanation:
          'The object immediately left of `.` becomes `this` for regular functions; stripping the dot cleanly turns `this` into `undefined` in strict mode.',
      },
      {
        term: 'Getters & Setters (`get` / `set`)',
        explanation:
          'Backing state stays in `_field` or `#field` while exposing clean property access (`cart.total`) or validation (`set qty(v)`) without recursion.',
      },
    ],
    basicSyntax: {
      title: 'Comparing Call-Site `this` vs Detached Callback `this`',
      code: `const box = {
  value: 10,
  read() { return this?.value; },
};
const detached = box.read;
console.log(box.read(), detached()); // 10 undefined`,
      output: '10 undefined',
      parts: [
        { token: 'box.read()', meaning: '`box` sits left of dot -> `this === box` -> `10`.' },
        { token: 'detached()', meaning: 'No receiver left of call -> `this === undefined` in strict code.' },
      ],
    },
    problemSolved:
      'Sometimes an object needs a property that always stays calculated automatically (like `fullName` or `cart.total`), or checks inputs before saving (`price >= 0`). At the same time, writing reusable object methods requires knowing which object `this` points to—especially when callbacks get passed to buttons or timers.',
    understanding: [
      'A **getter** (`get fullName()`) runs a function quietly whenever someone reads `user.fullName`. A **setter** (`set age(v)`) runs validation logic whenever someone writes `user.age = 20`. To outside code, both look like ordinary object fields.',
      'Inside object methods, **`this`** refers to the object currently running that method. For regular functions, `this` is NOT locked to where the function was written—it depends completely on HOW the function gets called later.',
      'Call `user.greet()` with a dot before it, and `this` is `user`. Pull `const fn = user.greet` out into a plain variable and call `fn()`, and `this` disappears (`undefined` in modern strict code).',
    ],
    howItWorks: [
      'When JavaScript calls a regular function, it checks the call spot:',
      '- **Method call (`obj.fn()`)**: `this` becomes `obj` (the exact object directly left of the dot).',
      '- **Plain call (`fn()`)**: With no object left of a dot, `this` becomes `undefined` in strict mode (and ES Modules/classes always run in strict mode).',
      '- **Arrow function (`() => ...`)**: Arrows have zero `this` of their own! When you use `this` inside an arrow function, it looks outward to the enclosing function—just like a normal variable.',
    ],
    practicalExamples: [
      {
        title: 'Computed getter and validated setter in one object',
        context:
          'Preventing negative balances cleanly without breaking `account.balance = ...` syntax.',
        code: `const wallet = {
  _cents: 500,
  get dollars() {
    return this._cents / 100;
  },
  set dollars(amount) {
    if (amount < 0) throw new RangeError("Negative amount not allowed");
    this._cents = Math.round(amount * 100);
  },
};

console.log("Start:", wallet.dollars);
wallet.dollars = 12.5;
console.log("Updated cents:", wallet._cents, "dollars:", wallet.dollars);`,
        output: 'Start: 5 | Updated cents: 1250 dollars: 12.5',
        explanation:
          'Backing the getter/setter with `_cents` prevents infinite loops and validates every assignment.',
      },
      {
        title: 'Arrow callbacks keeping `this` inside array `.map()`',
        context:
          'Comparing an arrow callback inside a method.',
        code: `const store = {
  currency: "INR",
  formatAll(prices) {
    return prices.map((p) => this.currency + " " + p);
  },
};

console.log(store.formatAll([100, 250]).join(", "));`,
        output: 'INR 100, INR 250',
        explanation:
          '`formatAll` sets `this = store`, and the arrow callback inside `.map()` borrows that outer `this`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const counter = {
  n: 10,
  read() { return this.n; }
};
const detached = counter.read;
console.log(counter.read());`,
      steps: [
        {
          label: '1. Save method in `detached`',
          detail: '`detached` receives ONLY the raw `read` function—not the `counter` object.',
        },
        {
          label: '2. Call `counter.read()`',
          detail: 'Because `counter.` is directly before `.read()`, `this` binds to `counter` -> returns `10`.',
        },
        {
          label: '3. If `detached()` were called',
          detail: 'There is no object before a dot, so `this` is `undefined` and throws `TypeError`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Look strictly at the call site to know what `this` points to.',
      diagram: `user.greet()          ───▶  this = user  (dot call keeps receiver)
const f = user.greet
f()                   ───▶  this = undefined  (no receiver left of dot!)
() => this.name       ───▶  this = outer function's this (arrow borrows!)`,
    },
    realWorldUseCases: [
      {
        title: 'Passing object methods safely to DOM buttons or `setTimeout`',
        scenario:
          'Passing `saveBtn.addEventListener("click", form.reset)` or `setTimeout(form.reset, 100)` detaches `reset` from `form`! Wrapping it in an arrow `() => form.reset()` or calling `.bind(form)` preserves `this` when clicked.',
      },
      {
        title: 'Computed getters for summary data',
        scenario:
          'In data models (`cart.subtotal`, `rect.area`), a getter keeps derived numbers fresh without manually remembering to recalculate them after every edit.',
      },
    ],
    commonMistakes: [
      {
        title: 'Writing `this.name = val` inside `set name(val)`',
        brokenCode: `const user = {
  set name(val) {
    this.name = val; // Calls setter again forever -> Crash!
  }
};`,
        explanation:
          'Assigning to `this.name` calls `set name` recursively until the Call Stack runs out of space.',
        fix: 'Store the actual data in a backing field like `this._name` or `#name`.',
      },
      {
        title: 'Writing top-level object methods as arrow functions',
        brokenCode: `const timer = {
  seconds: 10,
  show: () => console.log(this.seconds) // \`this\` is NOT timer!
};`,
        explanation:
          'Object curly braces `{ ... }` do not create a scope—the arrow looks outside `{}` to Global/module scope.',
        fix: 'Use normal method shorthand `show() { console.log(this.seconds); }` for object methods.',
      },
    ],
    whenToUse: [
      'Use `get` for quick derived properties and `set` when assignments need validation rules.',
      'Use arrow functions for callbacks (`map`, `filter`, `setTimeout`) inside methods so outer `this` stays intact.',
    ],
    whenToAvoid: [
      'Never run heavy loops or network calls inside a `get` property—users expect reading `obj.name` to be fast and free of side effects.',
      'Avoid arrow functions as methods on objects or classes when those methods need `this`.',
    ],
    thingsWorthRemembering: [
      'Getters run automatically on read; setters run automatically on `=` assignment.',
      'Regular functions look at the **call site** (`obj.fn()` vs `fn()`) to decide `this`.',
      'Arrow functions never create their own `this`—they inherit it from outside.',
    ],
    furtherExperimentation: [
      {
        title: 'Switch call styles and test the live Getter/Setter Cart',
        instruction:
          'Compare `user.greet()` against detached `fn()` in the lab, then adjust price and quantity.',
        whatToWatch:
          'Notice `cart.total` updates instantly without calling a function, and quantity never drops below 1.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: The `this` Keyword & Getters/Setters',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this',
        source: 'MDN',
        note: 'Call-site receiver rules, strict mode undefined receiver, arrow lexical this, and accessors.',
      },
    ],
    relatedTopicIds: [
      'week-2/call-apply-bind',
      'week-2/constructors-classes-static',
      'week-1/function-forms',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: gettersSettersThisQuestions,
};
