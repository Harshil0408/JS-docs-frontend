import type { TopicContentBundle } from '@/content/types';
import { varLetConstQuestions } from '@/content/week-1/module-a/questions/var-let-const';

export const varLetConstBundle: TopicContentBundle = {
  topicId: 'week-1/var-let-const',
  guide: {
    problemSolved:
      'Before ES6, JavaScript only had `var`, which ignored `{}` blocks like `if` statements and `for` loops, causing variables to leak across branches and loop callbacks to overwrite each other. `let` and `const` introduce true block scoping and binding immutability.',
    understanding: [
      '`var` only respects function boundaries (and Global). If you declare `var x = 1` inside an `if` block or a `for` loop, `x` actually attaches to the nearest enclosing function or global environment—making it visible outside the `if` block.',
      '`let` and `const` attach to the nearest `{ ... }` block environment (including `if`, `for`, `while`, `try/catch`, and plain `{}` blocks). Each time a block runs, those bindings live only inside that block.',
      'The difference between `let` and `const` is solely whether the variable binding itself can be reassigned (`=` or `++`). `const` locks the binding, NOT the object inside it—if a `const` variable holds an object or array, you can still mutate properties inside that object unless you freeze or copy it.',
    ],
    howItWorks: [
      'Inside a `for (let i = 0; i < 3; i++)` loop, JavaScript performs a clever runtime step: it creates a fresh lexical environment for *each* iteration and copies `i` into it. Any arrow function or callback created during iteration 0 captures iteration 0’s own `i`.',
      'By contrast, `for (var i = 0; i < 3; i++)` creates ONE shared `i` in the enclosing function/global scope, so every iteration overwrites the same variable—leaving every callback reading `3` once the loop ends.',
    ],
    practicalExamples: [
      {
        title: '`var` leaking out of an `if` block vs `let` staying scoped',
        context:
          'Checking scope visibility immediately after a conditional block.',
        code: `function checkAccess(isAdmin) {
  if (isAdmin) {
    var roleVar = "admin";
    let roleLet = "super";
  }
  console.log("var outside if:", roleVar);
  // console.log(roleLet); // ReferenceError!
}
checkAccess(true);`,
        output: 'var outside if: admin',
        explanation:
          '`roleVar` hoisted to `checkAccess`’s function environment, while `roleLet` stayed confined to the `if` block.',
      },
      {
        title: '`const` locks the binding, not the Heap object',
        context:
          'Developers often mistake `const` for deep immutability.',
        code: `const settings = { theme: "dark" };
settings.theme = "light"; // Allowed: same binding, mutated Heap object
console.log(settings.theme);
// settings = { theme: "blue" }; // TypeError: Assignment to constant variable`,
        output: 'light',
        explanation:
          'Mutating `settings.theme` leaves the variable binding pointing to the exact same object reference; only `settings = ...` tries to rebind `settings`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const fns = [];
for (let i = 0; i < 2; i++) {
  fns.push(() => i);
}
console.log(fns[0](), fns[1]());`,
      steps: [
        {
          label: '1. Loop Head Scope',
          detail: 'Loop creates `i = 0` in the loop-head lexical environment.',
        },
        {
          label: '2. Iteration 0',
          detail:
            'Iteration 0 creates its own block environment with `i = 0`. `fns[0]` captures that environment.',
        },
        {
          label: '3. Iteration 1',
          detail:
            '`i` updates to `1`. Iteration 1 creates a new block environment with `i = 1`. `fns[1]` captures it.',
        },
        {
          label: '4. Invocation',
          detail: '`fns[0]()` reads `0`, `fns[1]()` reads `1`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        '`var` shares one slot across a whole function; `let`/`const` isolate each block and loop iteration.',
      diagram: `for (var i = 0; i < 3; i++)         for (let j = 0; j < 3; j++)
┌───────────────────────────┐       ┌─────────┐ ┌─────────┐ ┌─────────┐
│ Single shared i = 3       │       │ j = 0   │ │ j = 1   │ │ j = 2   │
│ fn0, fn1, fn2 all read 3  │       │ fn0 ->0 │ │ fn1 ->1 │ │ fn2 ->2 │
└───────────────────────────┘       └─────────┘ └─────────┘ └─────────┘`,
    },
    realWorldUseCases: [
      {
        title: 'Attaching event listeners or timers inside loops',
        scenario:
          'Registering click handlers or `setTimeout` callbacks for an array of UI items relies on `let` (or `.forEach` / `.map`) so each callback captures its own item or index.',
      },
      {
        title: 'Using `const` by default in TypeScript/React codebases',
        scenario:
          'Defaulting to `const` signals to teammates that a variable won’t be reassigned, narrowing mental tracking strictly to intentional `let` counters or accumulators.',
      },
    ],
    commonMistakes: [
      {
        title: 'Redeclaring `var` accidentally overwriting an earlier binding',
        brokenCode: `var count = 5;
if (true) {
  var count = 10; // Overwrites the outer count!
}
console.log(count); // 10`,
        explanation:
          'Unlike `let`, `var` allows silent redeclaration in the same function/global scope.',
        fix: 'Use `let` or `const` everywhere so accidental redeclarations fail immediately as syntax errors.',
      },
    ],
    whenToUse: [
      'Use `const` as your default for 90%+ of bindings.',
      'Use `let` only when reassignment is explicitly required (loop counters, accumulators, retry flags).',
    ],
    whenToAvoid: [
      'Avoid `var` in modern JavaScript/TypeScript codebases.',
      'Never rely on `const` to protect nested React state from accidental mutation—use copies or `Object.freeze` / TypeScript `readonly`.',
    ],
    thingsWorthRemembering: [
      '`var` is function-scoped (or global); `let` and `const` are block-scoped.',
      '`for (let i ...)` creates a fresh lexical binding on every iteration.',
      '`const` guarantees binding immutability, NOT object immutability.',
    ],
    furtherExperimentation: [
      {
        title: 'Compare `varFns` vs `letFns` step by step',
        instruction:
          'Run the `var vs let Block Scope & Loop Closures` preset and watch how `Loop Iter` environments differ from Global `i`.',
        whatToWatch:
          'See `varFns` return `3, 3, 3` while `letFns` return `0, 1, 2`.',
      },
    ],
    relatedTopicIds: [
      'week-1/hoisting-tdz',
      'week-1/lexical-scope-chain',
      'week-1/object-references-mutation',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: varLetConstQuestions,
};
