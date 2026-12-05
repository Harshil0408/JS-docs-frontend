import type { TopicContentBundle } from '@/content/types';
import { hoistingTdzQuestions } from '@/content/week-1/module-a/questions/hoisting-tdz';

export const hoistingTdzBundle: TopicContentBundle = {
  topicId: 'week-1/hoisting-tdz',
  guide: {
    problemSolved:
      'A common myth says "`var` is hoisted, `let` and `const` are not." That myth fails the moment you shadow an outer variable and see a `ReferenceError` instead of the outer value. The Temporal Dead Zone (TDZ) solves silent `undefined` bugs by catching read-before-declare mistakes early.',
    understanding: [
      'All declarations in JavaScript—`function`, `var`, `let`, and `const`—are registered when their scope starts during the Memory Creation Phase. People casually call this "hoisting" because the bindings appear to lift to the top of the scope.',
      'The real difference is what initial value the engine puts inside that binding. `var` gets initialized to `undefined` right away. `let` and `const` get registered too, so the scope knows they belong locally, EXCEPT they remain marked `<uninitialized>`.',
      'The span of execution from entering the scope until the line `let x = ...` finishes executing is called the Temporal Dead Zone (TDZ). Notice it is temporal (time-based), not just line-distance: if a function defined above `let x` tries to read `x` before `let x` executes, it hits the TDZ and throws a `ReferenceError`.',
    ],
    howItWorks: [
      'Because `let` and `const` are registered during Creation Phase, JavaScript locks that identifier name for the local block. Even if a global variable with the same name exists outside, reading the name inside the block before initialization does NOT fall back to the outer variable—it hits the local TDZ slot and throws.',
      'Once execution passes `let x;` (even without `= value`), the binding exits TDZ and becomes `undefined` (for `let` without an initializer) or holds its assigned value.',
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
      'Always prefer `const` and `let` over `var` precisely so TDZ catches premature reads loudly during development.',
    ],
    whenToAvoid: [
      'Avoid shadowing outer variables with the same name inside inner blocks unless clearly scoped; it confuses readers and invites TDZ traps.',
    ],
    thingsWorthRemembering: [
      '`let` and `const` ARE hoisted during Creation Phase—they are just left uninitialized until their line runs.',
      'TDZ exists in time (until initialization executes), not just line position.',
      'Reading a TDZ binding throws `ReferenceError`, failing fast rather than silently giving `undefined`.',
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
