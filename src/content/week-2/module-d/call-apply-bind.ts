import type { TopicContentBundle } from '@/content/types';
import { callApplyBindQuestions } from '@/content/week-2/module-d/questions/call-apply-bind';

export const callApplyBindBundle: TopicContentBundle = {
  topicId: 'week-2/call-apply-bind',
  guide: {
    sectionHeadings: {
      intro: 'Taking Direct Control of `this` Across Objects and Callbacks',
      internals: 'How call(), apply(), and bind() Differ Under the Hood',
      fitTitle: 'Best Uses for Explicit Binding',
      avoidTitle: 'When Simpler Alternatives Work Better',
    },
    officialDefinition: {
      definition:
        '`Function.prototype.call(thisArg, ...args)` and `apply(thisArg, argsArray)` execute a non-arrow function synchronously with `this` explicitly bound to `thisArg`, whereas `bind(thisArg, ...presetArgs)` allocates a new bound function preserving `[[BoundThis]]` and pre-filled arguments for deferred invocation.',
      simpleExplanation:
        'Don’t leave `this` to chance: `.call()` and `.apply()` invoke a function RIGHT NOW targeting your chosen object, while `.bind()` locks `this` permanently into a reusable function you can pass safely to buttons or timers.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: '`.call(ctx, a, b)` vs `.apply(ctx, [a, b])`',
        explanation:
          'Both invoke immediately: `call` accepts **c**omma-separated args while `apply` accepts an **a**rray of args.',
      },
      {
        term: 'Hard-Bound `.bind(ctx, ...args)`',
        explanation:
          'Returns a new bound wrapper function (`fn.bind(user)`) whose `this` cannot be overridden by `.call()`/`.apply()` (except when called with `new`).',
      },
    ],
    basicSyntax: {
      title: 'Immediate Invocation vs Reusable Bound Callback',
      code: `function greet(prefix) { return prefix + ", " + this.name; }
const dev = { name: "Kavi" };
const locked = greet.bind(dev, "Welcome");
console.log(greet.call(dev, "Hi"), "|", locked());`,
      output: 'Hi, Kavi | Welcome, Kavi',
      parts: [
        { token: 'greet.call(dev, "Hi")', meaning: 'Runs immediately with `this = dev`.' },
        { token: 'greet.bind(dev, "Welcome")', meaning: 'Returns bound helper remembering `this = dev` and `prefix = "Welcome"`.' },
      ],
    },
    problemSolved:
      'Sometimes a helpful method sits on one object and you want to run it on another object—or pass an object method to a button click without losing `this`. `call()`, `apply()`, and `bind()` exist so you can explicitly choose WHICH object `this` points to instead of hoping the call site gets it right.',
    understanding: [
      'All three methods live on `Function.prototype`, meaning every regular JavaScript function already has `.call()`, `.apply()`, and `.bind()`.',
      '`.call(obj, arg1, arg2)` and `.apply(obj, [arg1, arg2])` run the function **right now** with `this` temporarily set to `obj`. The only difference is how you pass extra arguments: `.call()` uses commas, `.apply()` takes an array.',
      '`.bind(obj, arg1)` does **not** run the function yet. Instead, it creates and returns a brand-new function whose `this` stays locked to `obj` forever—making it safe to hand directly to timers or click listeners.',
    ],
    howItWorks: [
      'When you invoke `fn.call(target, a, b)`, JavaScript sets the new Execution Context’s `this` pointer directly to `target` for that single run.',
      'When you create `const locked = fn.bind(target, "Hi")`, JavaScript stores `[[BoundThis]] = target` and `[[BoundArguments]] = ["Hi"]` inside `locked`. Even if you later run `locked.call(otherObj)`, JavaScript still uses `target`. (Only `new locked()` can override `.bind()` to create a fresh instance).',
    ],
    practicalExamples: [
      {
        title: 'Running the same helper on different user objects with call & apply',
        context:
          'Passing `this` explicitly and comparing comma args vs an array.',
        code: `function invite(role, city) {
  return this.name + " invited as " + role + " (" + city + ")";
}

const userA = { name: "Asha" };
const userB = { name: "Dev" };

console.log(invite.call(userA, "Admin", "Pune"));
console.log(invite.apply(userB, ["Editor", "Kochi"]));`,
        output: 'Asha invited as Admin (Pune) | Dev invited as Editor (Kochi)',
        explanation:
          'Both run `invite` immediately, switching `this` between `userA` and `userB`.',
      },
      {
        title: 'Saving a bound callback for later with bind()',
        context:
          'Safely passing an object method as a standalone callback.',
        code: `const tracker = {
  prefix: "[API]",
  log(msg) {
    return this.prefix + " " + msg;
  },
};

const safeLog = tracker.log.bind(tracker);
console.log(safeLog("Loaded"));`,
        output: '[API] Loaded',
        explanation:
          'Calling `safeLog("Loaded")` without a dot still reads `tracker.prefix` because `.bind(tracker)` locked `this`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `function add(a, b) { return this.base + a + b; }
const fn = add.bind({ base: 100 }, 20);
console.log(fn(5));`,
      steps: [
        {
          label: '1. add.bind({ base: 100 }, 20)',
          detail: 'Returns `fn` without calling `add` yet. Saves `this = { base: 100 }` and first arg `a = 20`.',
        },
        {
          label: '2. Call fn(5)',
          detail: 'Runs `add` with `this = { base: 100 }`, `a = 20`, and `b = 5`. Returns `125`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Pick .call / .apply to run right now, or .bind to create a saved callback for later.',
      diagram: `fn.call(obj, a, b)     ──▶ Runs RIGHT NOW  (comma args)
fn.apply(obj, [a, b])  ──▶ Runs RIGHT NOW  (array of args)
fn.bind(obj, a)        ──▶ Returns NEW fn for LATER (this locked!)`,
    },
    realWorldUseCases: [
      {
        title: 'Method borrowing on array-like or null-prototype objects',
        scenario:
          'If an object came from `Object.create(null)`, calling `obj.hasOwnProperty("id")` crashes. Calling `Object.prototype.hasOwnProperty.call(obj, "id")` (or modern `Object.hasOwn(obj, "id")`) safely borrows the built-in helper.',
      },
      {
        title: 'Creating pre-filled helper callbacks cleanly',
        scenario:
          'Calling `sendMetric.bind(null, "checkout")` pre-fills the category once so downstream components only call `track("clicked")`.',
      },
    ],
    commonMistakes: [
      {
        title: 'Passing `fn.call(obj)` into `setTimeout` instead of `fn.bind(obj)`',
        brokenCode: `const box = { msg: "Saved!", show() { console.log(this.msg); } };
setTimeout(box.show.call(box), 500); // Runs NOW and passes undefined to setTimeout!`,
        explanation:
          '`.call()` runs `show()` immediately instead of passing a waiting function to `setTimeout`.',
        fix: 'Use `setTimeout(box.show.bind(box), 500)` or `setTimeout(() => box.show(), 500)`.',
      },
      {
        title: 'Trying to override `this` on an arrow function with `.call()`',
        brokenCode: `const read = () => this.id;
// read.call({ id: 9 }); // Arrow ignores { id: 9 } completely!`,
        explanation:
          'Arrow functions never have their own `this` slot, so `.call()`, `.apply()`, and `.bind()` cannot set `this` on them.',
        fix: 'Write `function read() { return this.id; }` whenever callers need to control `this`.',
      },
    ],
    whenToUse: [
      'Use `.bind(obj)` when passing an object method into a timer or event handler that needs `this` preserved.',
      'Use `.call()` when explicitly borrowing a method onto another object (`Object.prototype.hasOwnProperty.call(...)`).',
    ],
    whenToAvoid: [
      'For spreading an array of numbers like `Math.max(...nums)`, modern spread syntax `...nums` is cleaner than `Math.max.apply(null, nums)`.',
      'In modern UI components, simple arrow wrappers `() => obj.run()` or plain functions taking `obj` as the first parameter are often clearer than `.bind()`.',
    ],
    thingsWorthRemembering: [
      '`.call()` and `.apply()` invoke the function immediately; `.bind()` returns a saved function for later.',
      'Once `.bind()` locks `this`, calling `.call()` or another `.bind()` cannot change it.',
      'Arrow functions ignore `this` passed by `.call()`, `.apply()`, and `.bind()`.',
    ],
    furtherExperimentation: [
      {
        title: 'Compare .call, .apply, .bind, and Detached modes',
        instruction:
          'Switch between `Asha` and `Dev`, click `.call()`, `.apply()`, `.bind()`, and `.detached()`, and press Run.',
        whatToWatch:
          'Notice `.bind()` creates a reusable saved function instead of only running once on the spot.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Function.prototype.call(), apply() & bind()',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind',
        source: 'MDN',
        note: 'Bound function creation, partial argument binding, and arrow function immunity.',
      },
    ],
    relatedTopicIds: [
      'week-2/getters-setters-this',
      'week-2/constructors-classes-static',
      'week-1/currying-partial-application',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: callApplyBindQuestions,
};
