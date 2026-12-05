import type { TopicContentBundle } from '@/content/types';
import { lexicalScopeChainQuestions } from '@/content/week-1/module-a/questions/lexical-scope-chain';

export const lexicalScopeChainBundle: TopicContentBundle = {
  topicId: 'week-1/lexical-scope-chain',
  guide: {
    problemSolved:
      'When a function needs a configuration variable, user ID, or helper that was not declared inside its own body, JavaScript has to decide where to search next. Lexical scoping makes variable lookup predictable from the source code layout alone—no matter who calls the function later.',
    understanding: [
      'JavaScript uses lexical (static) scope. That means a function’s parent scope is locked in by where you wrote the function in your file, NOT by whichever function happened to call it at runtime.',
      'When `inner()` runs and hits `console.log(name)`, JavaScript checks `inner()`’s own local memory first. If `name` is not there, it follows the `outer` pointer baked into `inner()` when `inner` was created—landing in `outer()`’s environment. If still missing, it keeps walking outward until it reaches Global.',
      'That linked chain of environments (`inner -> outer -> Global`) is the Scope Chain. Lookup stops at the first matching binding it finds, and if it reaches Global without finding the name, JavaScript throws a `ReferenceError`.',
    ],
    howItWorks: [
      'Whenever JavaScript evaluates a function declaration or arrow expression, it attaches an internal `[[Environment]]` reference pointing to the Lexical Environment that was active at that exact moment of creation.',
      'Later, when that function executes—even if passed as a callback to `setTimeout`, an event listener, or another module—its new Function Execution Context sets its parent pointer to that saved `[[Environment]]`, never to the caller’s frame on the Call Stack.',
    ],
    practicalExamples: [
      {
        title: 'Nested scope chain lookup (`inner` -> `outer` -> `Global`)',
        context:
          'Classic lexical lookup walking outward along parent pointers.',
        code: `const appPrefix = "[App]";

function outer() {
  let name = "John";

  function inner() {
    console.log(appPrefix, name);
  }

  inner();
}

outer();`,
        output: '[App] John',
        explanation:
          '`inner()` resolves `name` one hop up in `outer()`, and resolves `appPrefix` two hops up in Global.',
      },
      {
        title: 'Call site does NOT alter lexical parent (static vs dynamic)',
        context:
          'Passing a function into another helper does not let it see the caller’s local variables.',
        code: `const region = "global";

function printRegion() {
  console.log(region);
}

function executeInMumbai() {
  const region = "Mumbai";
  printRegion();
}

executeInMumbai();`,
        output: 'global',
        explanation:
          '`printRegion` was authored in Global scope, so its lexical parent is Global—not `executeInMumbai`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `function outer() {
  let name = "John";
  function inner() {
    console.log(name);
  }
  inner();
}
outer();`,
      steps: [
        {
          label: '1. Global Creation',
          detail: 'Global binds `outer` with `[[Environment]] = Global`.',
        },
        {
          label: '2. outer() runs',
          detail:
            'Pushes `outer()`, sets `name = "John"`, and creates `inner` with `[[Environment]] = outer()`.',
        },
        {
          label: '3. inner() runs',
          detail:
            'Pushes `inner()`. Its local memory has no `name`, so lookup walks `inner() -> outer()`, finds `name = "John"`, and logs `"John"`.',
        },
        {
          label: '4. Unwind',
          detail: '`inner()` pops, then `outer()` pops.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Call Stack tracks who called whom; Scope Chain tracks where each function was written.',
      diagram: `Call Stack (Runtime Callers)        Lexical Scope Chain (Where Defined)
┌─────────────────────────┐         ┌─────────────────────────┐
│ inner()  (top frame)    │ ──env─▶ │ inner() {}              │
├─────────────────────────┤         │   outer ──┐             │
│ outer()                 │         └───────────┼─────────────┘
├─────────────────────────┤                     ▼
│ Global                  │         ┌─────────────────────────┐
└─────────────────────────┘         │ outer() { name:"John" } │
                                    │   outer ──┐             │
                                    └───────────┼─────────────┘
                                                ▼
                                    ┌─────────────────────────┐
                                    │ Global { outer: ƒ }     │
                                    └─────────────────────────┘`,
    },
    realWorldUseCases: [
      {
        title: 'Event handlers reading component props and state in React',
        scenario:
          'An `onClick` handler written inside `<CheckoutButton price={500} />` sees `price` even though React’s DOM event system invokes that handler from deep inside React’s internal scheduler—because the handler’s lexical scope is your component render context.',
      },
      {
        title: 'Helper callbacks sharing configuration inside a custom hook or API service',
        scenario:
          'A `fetchWithAuth(baseUrl)` factory defines inner `get()` and `post()` helpers that read `baseUrl` via lexical scope without passing `baseUrl` to every call.',
      },
    ],
    commonMistakes: [
      {
        title: 'Unintended variable shadowing breaking outer reads',
        brokenCode: `const user = { id: 1 };
function saveProfile(user) {
  // Parameter \`user\` shadows outer \`user\`!
  return user.id;
}
console.log(saveProfile({ id: 99 }));`,
        explanation:
          'Because lookup stops at the first matching name in the innermost environment, a local parameter or `let` with the same name completely hides the outer variable.',
        fix: 'Choose distinct parameter names (e.g. `nextUser`) when you still need access to an outer binding.',
      },
    ],
    whenToUse: [
      'Use lexical nesting for cohesive helpers and event callbacks that naturally belong to an enclosing function or component.',
    ],
    whenToAvoid: [
      'Avoid deeply nested functions (4+ levels) reading and mutating scattered outer variables—it makes data flow hard to trace. Pass explicit parameters instead.',
    ],
    thingsWorthRemembering: [
      'Lexical scope is determined at author/parse time (where code is written), NOT call time.',
      'Scope lookup only travels outward (`inner -> outer -> Global`), never inward into child functions.',
      'Shadowing stops scope lookup at the nearest matching binding.',
    ],
    furtherExperimentation: [
      {
        title: 'Trace the Scope Chain lookup path',
        instruction:
          'Step to `console.log(name)` in the default `outer -> inner` preset and expand the Scope Chain view.',
        whatToWatch:
          'Watch the lookup edge highlight from `inner()` directly to `outer()`, resolving `"John"`.',
      },
    ],
    relatedTopicIds: [
      'week-1/execution-contexts',
      'week-1/closures-lexical-env',
      'week-1/var-let-const',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: lexicalScopeChainQuestions,
};
