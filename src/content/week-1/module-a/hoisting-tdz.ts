import type { TopicContentBundle } from '@/content/types';
import { hoistingTdzQuestions } from '@/content/week-1/module-a/questions/hoisting-tdz';

export const hoistingTdzBundle: TopicContentBundle = {
  topicId: 'week-1/hoisting-tdz',
  guide: {
    sectionHeadings: {
      intro: 'Why Reading Early Throws With let and const',
      internals: 'How the Temporal Dead Zone Protects Your Code',
      fitTitle: 'How TDZ Keeps Your App Safer',
      avoidTitle: 'Coding Habits That Trigger TDZ Errors',
    },
    problemSolved:
      'Many bugs happen when code tries to read a variable before it has a real value. Old `var` quietly gave `undefined`, letting bugs spread far before anything broke. JavaScript created the Temporal Dead Zone (TDZ) for `let` and `const` so early reads fail immediately with a loud, clear error.',
    understanding: [
      'JavaScript registers ALL variable names—`var`, `let`, and `const`—as soon as a block or function begins. People call this "hoisting" because the name becomes known to the whole block from the start.',
      'Here is the key difference: `var` starts with a dummy value of `undefined`, while `let` and `const` start completely unready (`<uninitialized>`).',
      'The safety gap between entering the block and reaching the line `let x = ...` is called the Temporal Dead Zone (TDZ). Think of it as a "wait until ready" lock based on running time, not line position.',
    ],
    howItWorks: [
      'Because `let theme` is registered at the start of a function, JavaScript claims that name for the local block right away.',
      'Even if a global variable `theme` already exists outside, reading `theme` inside the function before `let theme = ...` throws a `ReferenceError` instead of borrowing the outer value. Once execution passes `let theme = "dark"`, the lock unlocks and reads succeed.',
    ],
    practicalExamples: [
      {
        title: 'Shadowing proves `let` is hoisted',
        context:
          'Inside `printTheme()`, `let theme` shadows global `theme` before line 5 even runs.',
        code: `let theme = "light";

function printTheme() {
  try {
    console.log(theme); // Hits local TDZ, NOT outer "light"!
  } catch (err) {
    console.log("Error:", err.name);
  }
  let theme = "dark";
  console.log("Now initialized:", theme);
}

printTheme();`,
        output: 'Error: ReferenceError | Now initialized: dark',
        explanation:
          'If `let theme` were not hoisted to `printTheme`’s Creation Phase, `console.log(theme)` would have looked outward and printed `"light"`.',
      },
      {
        title: 'Temporal, not spatial: helper defined above `let`',
        context:
          'Calling a closure AFTER `let` initializes works fine, even though the closure was written above the `let` line.',
        code: `const readEnv = () => envName;
let envName = "production";
console.log(readEnv());`,
        output: 'production',
        explanation:
          'TDZ is about execution time, not source order. Because `readEnv()` runs on line 3 after line 2 initialized `envName`, it succeeds.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `let user = "Guest";
function greet() {
  console.log(user);
  let user = "Asha";
}
greet();`,
      steps: [
        {
          label: '1. Global sets user = "Guest"',
          detail: 'Global memory holds `user: "Guest"` and `greet: ƒ`.',
        },
        {
          label: '2. greet() Creation Phase',
          detail:
            'Local `greet()` memory registers `user: <uninitialized> (TDZ)`.',
        },
        {
          label: '3. Line 3 runs inside greet()',
          detail:
            '`console.log(user)` checks local `greet()` first, finds `user` in TDZ, and immediately throws `ReferenceError: Cannot access \'user\' before initialization`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Timeline of a block from entry to initialization shows where the TDZ begins and ends.',
      diagram: `{  ◀── Scope starts: \`let mode\` registered as <uninitialized>
   │
   │   TEMPORAL DEAD ZONE (reading \`mode\` throws ReferenceError)
   │
   ▼
  let mode = "dark";  ◀── TDZ ends: \`mode\` now holds "dark"
  console.log(mode);  ◀── Safe to read ("dark")
}`,
    },
    realWorldUseCases: [
      {
        title: 'Catching circular imports and initialization order bugs in React/Next.js',
        scenario:
          'When two TypeScript modules import constants from each other or when a hook references a callback initialized below it inside the same render body, TDZ throws an immediate `ReferenceError` at runtime instead of silently passing `undefined` into UI components.',
      },
    ],
    commonMistakes: [
      {
        title: 'Calling a `useCallback` or helper `const` before its declaration in a component',
        brokenCode: `function Dashboard() {
  const initialData = loadInitial(); // ReferenceError!
  const loadInitial = () => ({ items: [] });
  return initialData;
}`,
        explanation:
          '`const loadInitial` sits in the TDZ during line 2 when `loadInitial()` is invoked.',
        fix: 'Declare `const` helper arrows above where they are called, or use a hoisted `function` declaration if placing helpers below.',
      },
      {
        title: 'Assuming `typeof undeclared` safety applies to TDZ variables',
        brokenCode: `console.log(typeof value); // ReferenceError!
let value = 42;`,
        explanation:
          '`typeof unknownName` safely returns `"undefined"` only when `unknownName` was never declared. For a TDZ variable, `typeof` still throws `ReferenceError`.',
        fix: 'Never probe `typeof` on a `let`/`const` variable above its declaration.',
      },
    ],
    whenToUse: [
      'Always use `const` and `let` instead of `var` so early-use mistakes crash loudly during testing.',
      'Declare arrow helpers and config objects above the code that calls them.',
    ],
    whenToAvoid: [
      'Avoid picking the exact same variable name inside an inner block if you also need the outer variable above that line—it causes confusing TDZ crashes.',
    ],
    thingsWorthRemembering: [
      '`let` and `const` DO get registered early, just without a starting value.',
      'TDZ checks execution time (when code actually runs), not just line order.',
      'Hitting TDZ throws a helpful `ReferenceError` instead of passing a surprise `undefined`.',
    ],
    furtherExperimentation: [
      {
        title: 'Switch `let theme` to `var theme` in the TDZ preset',
        instruction:
          'In the `Temporal Dead Zone` preset, change `let theme = "dark";` on line 9 to `var theme = "dark";` and run again.',
        whatToWatch:
          'Watch the `try/catch` skip the error and log `undefined` instead.',
      },
    ],
    relatedTopicIds: [
      'week-1/creation-execution-phases',
      'week-1/var-let-const',
      'week-1/function-forms',
    ],
  },
  questionDistribution: {
    mcq: 2,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: hoistingTdzQuestions,
};
