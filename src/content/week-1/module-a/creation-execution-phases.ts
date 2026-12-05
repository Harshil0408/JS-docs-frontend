import type { TopicContentBundle } from '@/content/types';
import { creationExecutionPhasesQuestions } from '@/content/week-1/module-a/questions/creation-execution-phases';

export const creationExecutionPhasesBundle: TopicContentBundle = {
  topicId: 'week-1/creation-execution-phases',
  guide: {
    problemSolved:
      'If you read JavaScript strictly top-to-bottom, it seems broken that calling a helper defined at the bottom of a file works fine, while logging a `var` declared later prints `undefined` and logging a `let` throws a `ReferenceError`. Understanding the two phases inside every execution context resolves all three behaviors with one mental model.',
    understanding: [
      'Before JavaScript runs line 1 of your script—or line 1 of any function you call—it does a quick preparation pass over that scope called the Memory Creation Phase.',
      'During this preparation pass, no expressions are calculated and no `console.log` calls run. The engine simply scans for declarations (`function`, `var`, `let`, `const`) and registers their names in the scope’s memory record.',
      'Only after every binding is registered does the Execution Phase begin, moving statement by statement from top to bottom, evaluating right-hand expressions, assigning values, and calling functions.',
    ],
    howItWorks: [
      'Different declarations receive different initial states during the Memory Creation Phase:',
      '1. `function foo() {}` declarations are allocated in the heap right away and bound directly to their callable function reference. That is why calling `foo()` above its definition succeeds.',
      '2. `var x = 10` registers `x` in the enclosing function or global environment and pre-fills it with `undefined`. The `= 10` assignment waits for the Execution Phase.',
      '3. `let y = 20` and `const z = 30` also get registered in the environment during the Creation Phase, but they are deliberately left `<uninitialized>` (the Temporal Dead Zone) until execution reaches their line.',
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
        title: 'Organizing React utilities cleanly in a module',
        scenario:
          'In React components or utility modules, developers often keep the main exported component at the top of the file and helper `function buildQueryParams()` declarations below it so anyone opening the file sees the main entry point immediately.',
      },
      {
        title: 'Avoiding circular module initialization surprises',
        scenario:
          'When two modules import each other, `const` exports stay `<uninitialized>` until that module’s execution phase evaluates their line—throwing clearer errors than `var`’s silent `undefined`.',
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
      'Use `function` declarations at the bottom of a file when you intentionally want top-down readability (main component first, pure helpers below).',
      'Always define `const` and `let` variables before the first statement that reads them.',
    ],
    whenToAvoid: [
      'Avoid relying on `var` hoisting—getting `undefined` instead of a crash hides initialization order bugs.',
    ],
    thingsWorthRemembering: [
      'Creation Phase runs once per execution context AND once per block entry for `let`/`const`.',
      'Function declarations bind the actual function value during Creation Phase; function expressions do not.',
      'Assignments (`=`) never run during Creation Phase.',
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
