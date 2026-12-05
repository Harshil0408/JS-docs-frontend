import type { TopicContentBundle } from '@/content/types';
import { functionFormsQuestions } from '@/content/week-1/module-c/questions/function-forms';

export const functionFormsBundle: TopicContentBundle = {
  topicId: 'week-1/function-forms',
  guide: {
    problemSolved:
      'JavaScript lets you define functions in three primary ways—function declarations, function expressions, and arrow functions. Picking between them changes whether you can call the function before its line, how `this` resolves inside callbacks, and how cleanly inline transforms read.',
    understanding: [
      'A `function` declaration (`function add(a, b) { ... }`) stands on its own as a top-level statement. During the Memory Creation Phase, JavaScript builds the function right away and binds `add` to it—so you can call `add()` above its definition in the same scope.',
      'A function expression (`const add = function (a, b) { ... }`) or arrow function (`const add = (a, b) => a + b`) creates an anonymous or named function object only when the Execution Phase reaches that assignment. Before that line, `const add` sits in the Temporal Dead Zone (`ReferenceError`), while `var add` starts as `undefined` (`TypeError: add is not a function`).',
      'Arrow functions go one step further: they omit their own `this` and `arguments` bindings. Instead, reading `this` inside an arrow function looks outward along the Lexical Scope Chain—just like any regular variable—making arrows ideal for callbacks inside methods and React components.',
    ],
    howItWorks: [
      'Under the hood, every function form creates a Heap function object with an attached `[[Environment]]` pointing to its defining Lexical Environment. The two key structural differences are:',
      '1. Hoisting behavior: `FunctionDeclaration` binds the callable function during Creation Phase; `FunctionExpression` and `ArrowFunctionExpression` obey `var`/`let`/`const` binding rules.',
      '2. Execution Context binding: regular `function` expressions dynamically bind `this` based on *how* they are called (`obj.fn()` vs standalone `fn()`), whereas arrow functions have no `this` of their own and inherit it lexically.',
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
      'Use `function` declarations for top-level named components, route handlers, and helpers you want hoisted.',
      'Use arrow functions for callbacks, `.map`/`.filter` transforms, and small lexical helpers.',
    ],
    whenToAvoid: [
      'Avoid arrow functions for object methods relying on `this`, constructor functions (`new`), or prototype methods.',
    ],
    thingsWorthRemembering: [
      'Function declarations hoist their body; function expressions and arrows follow variable binding rules.',
      'Concise arrow functions returning objects need `({ key: val })` parentheses.',
      'Arrow functions inherit `this` lexically and cannot be used with `new`.',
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
