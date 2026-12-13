import type { TopicContentBundle } from '@/content/types';
import { lexicalScopeChainQuestions } from '@/content/week-1/module-a/questions/lexical-scope-chain';

export const lexicalScopeChainBundle: TopicContentBundle = {
  topicId: 'week-1/lexical-scope-chain',
  guide: {
    sectionHeadings: {
      intro: 'How Functions Find Variables Outside Their Walls',
      internals: 'How JavaScript Connects Outer Scopes',
      fitTitle: 'Clean Ways to Use Outer Scope',
      avoidTitle: 'When Nested Scope Gets Messy',
    },
    officialDefinition: {
      definition:
        'JavaScript uses **lexical (static) scoping**: every function retains an internal `[[Environment]]` reference to the outer Lexical Environment where it was **defined in source text**, and identifier lookup walks that fixed parent chain outward until resolving or throwing `ReferenceError`.',
      simpleExplanation:
        'Where you WRITE a function decides which outer variables it can see — not who calls it later! When an inner function doesn’t have variable `x`, JavaScript walks step-by-step up enclosing blocks toward Global.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Lexical (Static) Scope Chain',
        explanation:
          'Parent links determined strictly at author/parse time (`inner -> outer -> Global`), completely independent of the dynamic Call Stack caller.',
      },
      {
        term: 'Variable Shadowing',
        explanation:
          'Declaring an inner binding with the same name as an outer variable hides the outer binding everywhere inside that inner scope.',
      },
    ],
    basicSyntax: {
      title: 'Lexical Definition Beats Call-Site Scope',
      code: `const mode = "global";
function readMode() { return mode; } // defined inside Global!
function callerScope() {
  const mode = "local";
  return readMode(); // STILL reads "global" (where written)!
}
console.log(callerScope());`,
      output: 'global',
      parts: [
        { token: 'readMode()', meaning: 'Defined at top level, so its outer `[[Environment]]` points to Global—not `callerScope`!' },
        { token: 'const mode = "local"', meaning: 'Local variable inside `callerScope` is invisible to `readMode()`.' },
      ],
    },
    problemSolved:
      'Small helper functions often need a setting, currency sign, or outer variable without taking ten arguments on every call. JavaScript uses lexical scope so every function reliably knows which outer blocks it can read, based only on where you wrote it.',
    understanding: [
      'In JavaScript, a function’s outer neighborhood is decided by where you write the function in your file—not by who calls it later. This fixed rule is called lexical (or static) scope.',
      'Suppose `inner()` tries to read `name`. First, JavaScript checks inside `inner()` itself. If `name` is not there, it steps one room outward to `outer()` where `inner` was created.',
      'If `name` is still missing in `outer()`, JavaScript keeps stepping outward until it reaches Global scope. This chain of rooms is the Scope Chain. If even Global does not have `name`, JavaScript throws a `ReferenceError`.',
    ],
    howItWorks: [
      'Every time JavaScript creates a function, it attaches a hidden link called `[[Environment]]`. That link points to the outer scope that existed when the function was defined.',
      'Even if you pass that function into a button click handler or another file, it carries its `[[Environment]]` link along with it—so it always checks its birth neighborhood first, never the caller’s variables.',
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
        title: 'DOM event listeners reading enclosing settings',
        scenario:
          'A click callback created inside `setupCheckout(price)` reads `price` cleanly when the user clicks much later inside the browser event loop—because its lexical `[[Environment]]` still points to `setupCheckout`’s scope.',
      },
      {
        title: 'API client factories sharing configuration',
        scenario:
          'A `createClient(baseUrl)` factory defines inner `get()` and `post()` helpers that read `baseUrl` via lexical scope without passing `baseUrl` to every call.',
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
      'Let small event callbacks and helper functions read parent settings or props cleanly through lexical scope.',
      'Keep outer shared constants near the top of a file or factory function.',
    ],
    whenToAvoid: [
      'Avoid burying functions 4–5 levels deep where everyone mutates shared outer variables—pass values as direct arguments instead so functions stay easy to test.',
    ],
    thingsWorthRemembering: [
      'Scope depends on where you wrote the code, NOT who called it.',
      'Lookup only moves outward (`inner -> outer -> Global`), never inward.',
      'If an inner parameter has the same name as an outer variable, lookup stops at the inner one (shadowing).',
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
    documentationLinks: [
      {
        label: 'MDN: Closures & Lexical Scoping Mechanics',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures#lexical_scoping',
        source: 'MDN',
        note: 'Static scope resolution rules and inner-to-outer environment chains.',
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
