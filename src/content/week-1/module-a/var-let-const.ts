import type { TopicContentBundle } from '@/content/types';
import { varLetConstQuestions } from '@/content/week-1/module-a/questions/var-let-const';

export const varLetConstBundle: TopicContentBundle = {
  topicId: 'week-1/var-let-const',
  guide: {
    sectionHeadings: {
      intro: 'Why Modern JavaScript Replaced var With let and const',
      internals: 'How Block Scope and Loop Iterations Work',
      fitTitle: 'Choosing Between const and let',
      avoidTitle: 'Why You Should Skip var',
    },
    officialDefinition: {
      definition:
        '`let` and `const` create block-scoped lexical bindings (confined to `{}` blocks and individual `for`-loop iterations), whereas legacy `var` creates function-scoped bindings shared across the entire enclosing function or global context.',
      simpleExplanation:
        'Here we bring together `let`, `const`, and `var` side by side inside loops and nested blocks—where their real runtime scoping differences produce visible bugs or clean isolation.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Per-Iteration Loop Binding',
        explanation:
          'When `for (let i = 0; ...)` runs, ECMAScript creates a fresh block Lexical Environment for EACH turn of the loop so callbacks remember their own turn.',
      },
      {
        term: 'Shared Binding Rebinding',
        explanation:
          'With `for (var i = 0; ...)`, every loop turn overwrites ONE shared `i` variable—causing delayed callbacks to read the final end value (`3`).',
      },
    ],
    basicSyntax: {
      title: 'Block Scope & Loop Comparison Syntax',
      code: `for (let i = 0; i < 3; i = i + 1) {
  // Each turn receives its own fresh \`i\` binding!
}
// console.log(i); // ReferenceError outside loop!`,
      parts: [
        { token: 'let i = 0', meaning: 'Visible ONLY inside the `for` loop head and body.' },
        { token: 'const obj = {}', meaning: 'Locks the binding arrow, while properties inside `obj` remain editable.' },
      ],
    },
    problemSolved:
      'In early JavaScript, `var` ignored `{}` blocks like `if` statements and `for` loops. A variable inside a tiny `if` check could leak out and overwrite an important variable elsewhere. `let` and `const` were added to lock variables safely inside blocks and stop accidental reassignments.',
    understanding: [
      '`var` belongs to the entire function (or the whole Global file). Even inside `if (true) { var x = 1; }`, `x` leaks outside the curly braces.',
      '`let` and `const` stay strictly inside the nearest `{ ... }` curly braces—like `if`, `for`, `while`, or `try/catch`. When that block ends, those names stay private to it.',
      'Between `let` and `const`, `const` simply prevents pointing the variable name to a brand-new value with `=`. Important detail: if a `const` holds an object or array, you can still change properties inside that object—only reassigning the variable name itself is blocked.',
    ],
    howItWorks: [
      'Inside `for (let i = 0; i < 3; i++)`, JavaScript creates a separate little block memory box for EVERY single loop turn and copies the current `i` into it. Any callback created in turn 0 keeps turn 0’s box.',
      'With `for (var i = 0; i < 3; i++)`, there is only ONE shared `i` variable for the whole function. By the time callbacks run later, all of them point to that same final `i = 3`.',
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
        errorMessage: 'Silent overwrite: outer count silently changed from 5 to 10 without any warning!',
        explanation:
          'Unlike `let`, `var` allows silent redeclaration in the same function/global scope.',
        fix: 'Use `let` or `const` everywhere so accidental redeclarations fail immediately as syntax errors.',
        fixedCode: `const count = 5;
if (true) {
  const innerCount = 10; // Isolated inside if-block!
}
console.log(count); // 5`,
        whyFixWorks: 'Block scoping (`let`/`const`) isolates `innerCount` cleanly inside `{}` without overwriting the outer binding.',
      },
    ],
    whenToUse: [
      'Default to `const` for almost everything so teammates know the variable will not be reassigned.',
      'Switch to `let` only when you plan to update the value later, like loop counters, totals, or retry flags.',
    ],
    whenToAvoid: [
      'Avoid using `var` in new JavaScript or TypeScript code—block scope prevents silent variable leaks.',
      'Do not expect `const` to freeze an object’s contents—make a copy (`{ ...obj }`) when updating state.',
    ],
    thingsWorthRemembering: [
      '`var` ignores `{}` blocks; `let` and `const` respect `{}` blocks.',
      'A `let` loop gives every iteration its own private value.',
      '`const` locks the variable label, not the fields inside an object or array.',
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
    documentationLinks: [
      {
        label: 'MDN: Grammar & Types — Variable Scope',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#variable_scope',
        source: 'MDN',
        note: 'Detailed comparison of global, function, and block scope rules.',
      },
      {
        label: 'MDN: Statements — `let` & `const`',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let',
        source: 'MDN',
        note: 'Explains loop per-iteration binding behavior cleanly.',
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
