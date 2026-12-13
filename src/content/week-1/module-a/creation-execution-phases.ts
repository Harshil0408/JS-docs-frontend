import type { TopicContentBundle } from '@/content/types';
import { creationExecutionPhasesQuestions } from '@/content/week-1/module-a/questions/creation-execution-phases';

export const creationExecutionPhasesBundle: TopicContentBundle = {
  topicId: 'week-1/creation-execution-phases',
  guide: {
    sectionHeadings: {
      intro: 'Why JavaScript Scans Code Before Line 1 Runs',
      internals: 'How the Two Phases Work Step by Step',
      fitTitle: 'Smart Habits With Execution Order',
      avoidTitle: 'Patterns That Cause Confusing Bugs',
    },
    officialDefinition: {
      definition:
        'Each Execution Context progresses through two sequential specification stages: **Instantiation / Creation Phase** (scanning identifiers and initializing `function` objects, setting `var` to `undefined`, and leaving `let`/`const` uninitialized) followed by the **Execution Phase** evaluating assignments and statements top to bottom.',
      simpleExplanation:
        'JavaScript never surprises itself mid-function: it first walks your scope gathering all variable and function names into memory boxes (Creation Phase), THEN runs code line by line filling values in (Execution Phase).',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Creation Phase (Hoisting Setup)',
        explanation:
          'Sets `function fn() {}` -> ready callable object, `var x` -> `undefined`, and `let`/`const y` -> `<uninitialized>` (TDZ).',
      },
      {
        term: 'Execution Phase',
        explanation:
          'Steps line by line computing expressions, running `=` assignments, evaluating conditionals, and pushing nested function calls.',
      },
    ],
    basicSyntax: {
      title: 'Inspecting Creation Defaults Before Line 1 Executes',
      code: `console.log(legacyVar); // undefined (created early!)
console.log(addOne(4)); // 5 (function hoisted!)
var legacyVar = 10;
function addOne(n) { return n + 1; }`,
      output: 'undefined\n5',
      parts: [
        { token: 'var legacyVar = 10', meaning: 'Only name registration (`undefined`) moves to Creation Phase; `= 10` waits for line 3.' },
        { token: 'function addOne', meaning: 'Full declaration initializes immediately before line 1 executes.' },
      ],
    },
    problemSolved:
      'Have you noticed you can call a `function` written at the bottom of your file, while reading a `var` too early gives `undefined` and reading `let` crashes? JavaScript splits each block into two fast passes so functions know where variables live before any code executes.',
    understanding: [
      'Before line 1 runs, JavaScript takes a quick scan over your code called the Memory Creation Phase. Think of it as preparing empty boxes and name labels before moving any data in.',
      'During this first pass, zero math runs and nothing prints to the console. The engine just collects variable and function names and registers them in memory.',
      'Next comes the Execution Phase. Now JavaScript walks down line by line, fills in values after `=`, runs loops, and calls functions.',
    ],
    howItWorks: [
      'Each keyword is treated differently during the Creation Phase:',
      '1. Full `function foo() {}` declarations are saved with their real function body right away. That is why calling `foo()` above its definition works cleanly.',
      '2. `var count = 10` creates the name `count` and fills it with `undefined`. The `= 10` part waits until the Execution Phase reaches that line.',
      '3. `let mode` and `const limit` also reserve their names early, but JavaScript leaves them empty (`<uninitialized>`) so reading them before their line throws a clear error.',
    ],
    practicalExamples: [
      {
        title: 'Comparing all three declaration behaviors before their lines',
        context:
          'Reading a `var`, calling a function declaration, and reading a `let` before line 5 shows the exact Creation Phase difference.',
        code: `console.log("var:", count);
console.log("fn:", double(5));

var count = 10;
let ready = true;

function double(n) {
  return n * 2;
}

console.log("after:", count, ready);`,
        output: 'var: undefined | fn: 10 | after: 10 true',
        explanation:
          '`count` starts as `undefined`, `double` is already callable before line 7, and `ready` sits `<uninitialized>` until line 5 runs.',
      },
      {
        title: 'Function expressions obey variable phase rules',
        context:
          'Assigning an arrow function to `const` means the binding follows `const` rules, not `function` declaration rules.',
        code: `// parseId("u_1"); // ReferenceError: Cannot access 'parseId' before initialization
const parseId = (raw) => raw.trim();
console.log(parseId("  u_42 "));`,
        output: 'u_42',
        explanation:
          'During Creation Phase, `parseId` is an uninitialized `const` binding. The arrow function is only created when execution reaches line 2.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `console.log(price);
var price = 200;
console.log(price);`,
      steps: [
        {
          label: 'Creation Phase (before line 1)',
          detail:
            'Global environment registers `price: undefined`. Nothing has executed yet.',
        },
        {
          label: 'Execution Phase — Line 1',
          detail:
            '`console.log(price)` reads `price` from Global memory and prints `undefined`.',
        },
        {
          label: 'Execution Phase — Line 2',
          detail:
            '`price` is updated from `undefined` to `200`.',
        },
        {
          label: 'Execution Phase — Line 3',
          detail:
            '`console.log(price)` now reads `200` and prints `200`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'A scope always passes through Memory Creation first, then executes lines in order.',
      diagram: `PHASE 1: Creation (Before Line 1)     PHASE 2: Execution (Line by Line)
┌───────────────────────────────┐     ┌───────────────────────────────┐
│ var count     -> undefined    │ ──▶ │ Line 1: logs undefined        │
│ function dbl  -> ƒ double()   │     │ Line 4: count = 10            │
│ let ready     -> <uninit>     │     │ Line 5: ready = true          │
└───────────────────────────────┘     └───────────────────────────────┘`,
    },
    realWorldUseCases: [
      {
        title: 'Organizing helper functions cleanly below a file’s main entry point',
        scenario:
          'In ES modules and browser scripts, developers often keep the main exported orchestrator function at the top of the file and helper `function buildQueryParams()` declarations below it so anyone reading the file sees the top-level workflow immediately.',
      },
      {
        title: 'Catching circular module initialization surprises',
        scenario:
          'When two ES modules import each other, `const` exports stay `<uninitialized>` until that module’s execution phase evaluates their line—throwing clear errors rather than silent `undefined`.',
      },
    ],
    commonMistakes: [
      {
        title: 'Assuming `var total = 100` hoists the `100` along with `total`',
        brokenCode: `function applyDiscount(price) {
  if (price > 50) {
    return price - discount; // NaN!
  }
  var discount = 10;
  return price;
}
console.log(applyDiscount(100));`,
        explanation:
          'Only `var discount = undefined` existed during Creation Phase. `100 - undefined` evaluates to `NaN`.',
        fix: 'Declare `const discount = 10;` before any branch that reads it.',
      },
    ],
    whenToUse: [
      'Put your main page or component at the top and small `function` helpers below when it makes files easier to read.',
      'Declare `const` and `let` variables near the top before using them.',
    ],
    whenToAvoid: [
      'Avoid reading `var` variables before the line where you give them a value—silently getting `undefined` creates hard-to-spot bugs.',
    ],
    thingsWorthRemembering: [
      'Creation Phase prepares names first; Execution Phase assigns values line by line.',
      'Regular `function` declarations are ready right away; arrow functions saved in `const` are not.',
      'The `=` assignment only runs during the Execution Phase.',
    ],
    furtherExperimentation: [
      {
        title: 'Inspect Step 1 before line 1 runs',
        instruction:
          'Open the Execution Context simulator on `Memory Creation vs Execution Phase` and look at Step 1 without clicking Step Forward.',
        whatToWatch:
          'Compare the initial values of `count` (`undefined`), `mode` (`<uninitialized>`), and `double` (`ƒ double()`).',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Execution Model & Hoisting Glossary',
        url: 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting',
        source: 'MDN',
        note: 'How Creation Phase instantiates functions, var, and lexical let/const declarations.',
      },
    ],
    relatedTopicIds: [
      'week-1/execution-contexts',
      'week-1/hoisting-tdz',
      'week-1/function-forms',
    ],
  },
  questionDistribution: {
    mcq: 2,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: creationExecutionPhasesQuestions,
};
