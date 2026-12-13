import type { TopicContentBundle } from '@/content/types';
import { functionFormsQuestions } from '@/content/week-1/module-c/questions/function-forms';

export const functionFormsBundle: TopicContentBundle = {
  topicId: 'week-1/function-forms',
  guide: {
    sectionHeadings: {
      intro: 'Three Ways to Write a Function in JavaScript',
      internals: 'How Hoisting and `this` Differ Between Forms',
      fitTitle: 'Picking the Cleanest Style',
      avoidTitle: 'Where Arrow Functions Break Expectations',
    },
    officialDefinition: {
      definition:
        'JavaScript supports three primary function definitions: hoisted `function` declarations (`function fn() {}`), assigned function expressions (`const fn = function() {}`), and ES2015 arrow functions (`const fn = () => ...`) that lack their own `this`, `arguments`, and constructor (`new`) binding.',
      simpleExplanation:
        'Function declarations hoist cleanly across their scope; expressions and arrows behave like normal variable values (ready only after execution reaches their line), and arrows borrow outer `this` automatically for callbacks.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Function Declaration vs Expression',
        explanation:
          'Declarations initialize completely before code runs (`hoisted`); expressions follow the `var` (`undefined`) or `let`/`const` (TDZ) rules of the binding holding them.',
      },
      {
        term: 'Lexical `this` in Arrow Functions',
        explanation:
          'Arrow functions never create their own `this` — calling an arrow method directly as `obj.inc()` reads outer scope `this`, whereas callbacks `arr.map(() => this.factor)` keep enclosing method `this`!',
      },
    ],
    basicSyntax: {
      title: 'Three Forms Side by Side',
      code: `function add(a, b) { return a + b; }          // Declaration (hoisted)
const mul = function (a, b) { return a * b; }; // Function Expression
const sq = (x) => x * x;                       // Arrow (implicit return)
const makeItem = (id) => ({ id, ok: true });   // Parenthesized object return!`,
      output: 'All three create callable Function objects on the Heap',
      parts: [
        { token: 'function add(a, b)', meaning: 'Hoisted declaration callable even before its line.' },
        { token: 'const mul = function', meaning: 'Assigned value respecting `const` Temporal Dead Zone.' },
        { token: '=> ({ id, ok: true })', meaning: 'Parentheses distinguish object literal return from `{ ... }` code block!' },
      ],
    },
    problemSolved:
      'JavaScript lets you create functions with `function` keywords, saved expressions, or short arrow syntax (`=>`). Knowing why each one exists helps you avoid early-call crashes and keeps `this` working properly inside objects and callbacks.',
    understanding: [
      'A `function` declaration (`function add(a, b) {}`) stands on its own. JavaScript prepares it before line 1 runs, so you can call `add()` even on lines written above it.',
      'A function expression (`const add = function() {}`) or arrow function (`const add = () => ...`) acts like any variable assignment. It is only ready once execution reaches that exact line.',
      'Arrow functions were added in ES6 for shorter syntax and predictable callbacks: they do NOT create their own `this` keyword, so inside a callback `this` automatically comes from the surrounding code.',
    ],
    howItWorks: [
      'Every function form creates a callable object on the Heap linked to where it was defined. The two big differences behind the scenes are:',
      '1. Readiness: `function add() {}` gets its body right away during setup; `const add = () => {}` stays locked until that line executes.',
      '2. `this` rule: regular functions decide `this` from who calls them, while arrow functions look outward just like a regular variable lookup.',
    ],
    practicalExamples: [
      {
        title: 'Hoisting differences across declarations, `var` expressions, and `const` arrows',
        context:
          'Calling each form before its definition produces three distinct outcomes.',
        code: `console.log("Declaration:", declared(5));

try {
  console.log(varExpr(5));
} catch (err) {
  console.log("var expression:", err.name);
}

try {
  console.log(arrowFn(5));
} catch (err) {
  console.log("const arrow:", err.name);
}

function declared(x) { return x + 1; }
var varExpr = function (x) { return x + 1; };
const arrowFn = (x) => x + 1;`,
        output: 'Declaration: 6 | var expression: TypeError | const arrow: ReferenceError',
        explanation:
          '`declared` hoisted cleanly, `varExpr` held `undefined` (`undefined(5)` -> `TypeError`), and `arrowFn` sat in TDZ (`ReferenceError`).',
      },
      {
        title: 'Lexical `this` in an arrow callback vs dynamic `this`',
        context:
          'Why arrow callbacks inside methods or timers keep the enclosing object’s `this`.',
        code: `const timerService = {
  label: "SyncJob",
  run() {
    const logArrow = () => this.label;
    return logArrow();
  }
};
console.log(timerService.run());`,
        output: 'SyncJob',
        explanation:
          '`logArrow` looks up `this` lexically inside `run()`, which was invoked on `timerService`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `console.log(square(4));
function square(n) { return n * n; }
const cube = (n) => n * n * n;
console.log(cube(2));`,
      steps: [
        {
          label: '1. Creation Phase',
          detail:
            'Global registers `square: ƒ square()` (ready to call) and `cube: <uninitialized> (TDZ)`.',
        },
        {
          label: '2. Line 1 runs',
          detail: '`square(4)` pushes a frame and returns `16`.',
        },
        {
          label: '3. Line 3 runs',
          detail:
            'Arrow function `(n) => ...` is allocated on the Heap and assigned to `cube`.',
        },
        {
          label: '4. Line 4 runs',
          detail: '`cube(2)` executes and prints `8`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Three function forms differ in Creation Phase availability and whether they create their own `this` binding.',
      diagram: `Form                      Creation Phase       Own \`this\`?
function f() {}      ──▶  Callable ƒ f()       Yes (dynamic per call site)
var f = function(){} ──▶  undefined            Yes (dynamic per call site)
const f = () => {}   ──▶  <uninitialized> TDZ  No  (lexical from parent)`,
    },
    realWorldUseCases: [
      {
        title: 'Named `function` declarations for top-level React components and exported APIs',
        scenario:
          'Writing `export function UserCard({ user }) {}` shows crisp function names in React DevTools and stack traces while allowing helper functions below it.',
      },
      {
        title: 'Concise arrow functions for array transforms and inline event handlers',
        scenario:
          'Callbacks like `items.filter((item) => item.active)` or `onClick={() => select(item.id)}` stay compact and capture surrounding scope without rebinding `this`.',
      },
    ],
    commonMistakes: [
      {
        title: 'Returning an object literal from a concise arrow without parentheses',
        brokenCode: `const makeUser = (name) => { name: name };
console.log(makeUser("Asha")); // undefined!`,
        explanation:
          'JavaScript parses `{ name: name }` as a function block containing a label `name:` rather than an object literal.',
        fix: 'Wrap the returned object in parentheses: `const makeUser = (name) => ({ name });`.',
      },
      {
        title: 'Using an arrow function as an object method that needs `this`',
        brokenCode: `const counter = {
  count: 0,
  inc: () => { this.count += 1; } // \`this\` is outer/global, NOT counter!
};`,
        explanation:
          'Object literals `{}` do not create a lexical scope; an arrow method inherits `this` from the surrounding module/global scope.',
        fix: 'Use method shorthand `inc() { this.count += 1; }` whenever a method relies on `this`.',
      },
    ],
    whenToUse: [
      'Use `function` declarations for top-level reusable utilities, route handlers, and exported module helpers.',
      'Use arrow functions for callbacks inside `.map()`, `.filter()`, timers, and DOM event listeners.',
    ],
    whenToAvoid: [
      'Avoid arrow functions as methods on objects that read `this`, or when using `new` to construct instances.',
    ],
    thingsWorthRemembering: [
      'Named `function` declarations can be called above their lines; `const` expressions and arrows cannot.',
      'Returning `{ key: val }` cleanly from an arrow needs parentheses: `() => ({ key: val })`.',
      'Arrows share the outer `this` instead of making their own.',
    ],
    furtherExperimentation: [
      {
        title: 'Test early invocation in the Execution Context simulator',
        instruction:
          'Run `Declarations vs Expressions vs Arrows` and try changing `const arrowExpr` to `var arrowExpr`.',
        whatToWatch:
          'Watch the error change from `ReferenceError` (TDZ) to `TypeError: arrowExpr is not a function`.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Arrow Function Expressions & Declarations',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions',
        source: 'MDN',
        note: 'Lexical this semantics, hoisting contrasts, and concise object returns.',
      },
    ],
    relatedTopicIds: [
      'week-1/creation-execution-phases',
      'week-1/hoisting-tdz',
      'week-1/callbacks-hof',
    ],
  },
  questionDistribution: {
    mcq: 2,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: functionFormsQuestions,
};
