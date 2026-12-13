import type { TopicContentBundle } from "@/content/types";
import { executionContextsQuestions } from "@/content/week-1/module-a/questions/execution-contexts";

export const executionContextsBundle: TopicContentBundle = {
  topicId: "week-1/execution-contexts",
  guide: {
    sectionHeadings: {
      intro: 'Why JavaScript Gives Every Call Its Own Room',
      internals: 'What Happens Inside Each Context',
      fitTitle: 'When Local Context State Works Well',
      avoidTitle: 'When Local Variables Fall Short',
    },
    officialDefinition: {
      definition:
        'An **Execution Context** is ECMAScript’s runtime specification device tracking evaluation state for executing code, comprising a **LexicalEnvironment** (`let`/`const`/nested fns), a **VariableEnvironment** (`var`), and the current `this` binding.',
      simpleExplanation:
        'Think of an Execution Context as a fresh private room allocated whenever a script begins (Global) or a function runs (Function Context), holding its local parameters and variables separate from other calls.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Global Execution Context (GEC)',
        explanation:
          'Created once before your top-level script starts running; holds top-level bindings and exits only when the program/page finishes.',
      },
      {
        term: 'Function Execution Context (FEC)',
        explanation:
          'Created freshly at EVERY function call (`fn()`), holding its own parameters, local variables, and return address until `return` finishes.',
      },
    ],
    basicSyntax: {
      title: 'Two Calls Create Two Isolated Local Contexts',
      code: `const taxRate = 0.1;
function addTax(price) {
  const tax = price * taxRate; // isolated per invocation!
  return price + tax;
}
console.log(addTax(100), addTax(200));`,
      output: '110 220',
      parts: [
        { token: 'addTax(100)', meaning: 'Creates Frame #1 with `price = 100`, `tax = 10`, then discards on return.' },
        { token: 'addTax(200)', meaning: 'Creates Frame #2 with fresh `price = 200`, `tax = 20`.' },
      ],
    },
    problemSolved:
      'Think about a real app with many functions running. Two helpers might both use simple names like `total`, `item`, or `result`. Execution contexts exist so one function call never overwrites another call’s variables.',
    understanding: [
      'When your JavaScript file starts running, the engine builds one main workspace called the Global Execution Context. Any variable or function written at the top level lives there until your program ends.',
      'Whenever your code calls a function, JavaScript pauses the caller and sets up a brand-new Function Execution Context. This new box holds its own fresh memory for arguments and local variables.',
      'When the function returns, JavaScript removes that box and cleans up its local variables. Calling the exact same function ten times creates ten separate boxes—never one shared space.',
    ],
    howItWorks: [
      'Inside every execution context, JavaScript creates three things: a local memory table for variables and parameters, a link back to the outer code where the function was written, and its `this` value.',
      'Simply writing `function add(a, b) {}` only saves the function as a tool in memory. The new execution context is created only at the exact moment you call `add(2, 3)`.',
    ],
    practicalExamples: [
      {
        title: "Two calls, two isolated contexts",
        context:
          "Calling a checkout helper twice in the same render or API handler keeps each call’s local `tax` and `total` strictly isolated.",
        code: `const taxRate = 0.18;

function computeTotal(subtotal) {
  const tax = subtotal * taxRate;
  const total = subtotal + tax;
  return total;
}

const firstOrder = computeTotal(100);
const secondOrder = computeTotal(500);
console.log(firstOrder, secondOrder);`,
        output: "118 590",
        explanation:
          "Both calls read `taxRate` from the Global Execution Context, yet each call gets its own `subtotal`, `tax`, and `total` inside its own Function Execution Context.",
      },
      {
        title: "Why local variables disappear after return",
        context:
          "Trying to inspect an intermediate calculation variable outside the helper throws immediately.",
        code: `function parseDiscount(code) {
  const normalized = code.trim().toUpperCase();
  return normalized === "SAVE10" ? 10 : 0;
}

const pct = parseDiscount(" save10 ");
console.log(pct);
// console.log(normalized); // ReferenceError`,
        output: "10",
        explanation:
          "`normalized` only exists inside `parseDiscount`’s execution context. Once `return` completes, that frame leaves the stack.",
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const currency = "INR";
function format(amount) {
  const label = currency + " " + amount;
  return label;
}
const receipt = format(250);`,
      steps: [
        {
          label: "Global Creation & Execution",
          detail:
            'Global Execution Context allocates `currency` and `format`, then sets `currency = "INR"`.',
        },
        {
          label: "Invocation: format(250)",
          detail:
            "Global pauses at `format(250)`. A new Function Execution Context for `format` is pushed with `amount = 250`.",
        },
        {
          label: "Local Execution & Return",
          detail:
            '`label` resolves `currency` from Global and becomes `"INR 250"`. `return label` hands `"INR 250"` back to Global.',
        },
        {
          label: "Context Teardown",
          detail:
            'The `format` context pops off the stack; Global assigns `receipt = "INR 250"`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        "Each invocation pushes an isolated environment onto the Call Stack while sharing read access outward toward Global.",
      diagram: `┌──────────────────────────────────────────┐
│  format() Context   amount: 250          │  <-- active frame
│                     label: "INR 250"     │
├──────────────────────────────────────────┤
│  Global Context     currency: "INR"      │  <-- paused at format(250)
│                     receipt: <pending>   │
└──────────────────────────────────────────┘`,
    },
    realWorldUseCases: [
      {
        title: "Repeated UI event handlers running independently",
        scenario:
          "Every time a user submits a form or triggers a DOM event listener, JavaScript invokes your handler creating a brand-new Function Execution Context—keeping temporary calculations fresh on every click unless explicitly saved in a closure or module variable.",
        exampleCode: `function handleClick(clicks = 0) {
  let localCount = clicks + 1; // Fresh context on every click!
  return localCount;
}`,
      },
      {
        title: "Server endpoints handling concurrent requests",
        scenario:
          "Each incoming HTTP request handler executes inside its own function context, keeping per-request `userId` and parsed JSON isolated from concurrent requests—whereas module-level `let` variables live longer and leak across requests.",
      },
    ],
    commonMistakes: [
      {
        title: "Assuming a local variable survives between function calls",
        brokenCode: `function trackRetry() {
  let attempts = 0;
  attempts += 1;
  return attempts;
}
console.log(trackRetry(), trackRetry()); // 1, 1 (never 2)`,
        explanation:
          "Because every call constructs a brand-new Function Execution Context, `attempts` starts at `0` each time.",
        fix: "Hold persistent state in an outer closure or enclosing module/object state rather than inside the inner function.",
      },
      {
        title:
          "Forgetting `let`/`const` and accidentally leaking to Global (non-strict scripts)",
        brokenCode: `function setFlag() {
  isReady = true; // Missing const/let!
}`,
        explanation:
          "Without a declaration keyword in sloppy mode, assigning an undeclared name silently attaches a property to `globalThis` instead of staying local.",
        fix: 'Always use ES modules / `"use strict"` and declare every local binding explicitly with `const` or `let`.',
      },
    ],
    whenToUse: [
      "Keep math steps, formatting helpers, and single-request data inside local variables so different calls never interfere with each other.",
      "Use clean local variables whenever a value is only needed until the function returns.",
    ],
    whenToAvoid: [
      "Do not store values that must survive after the function ends (like a click counter, retry count, or cache) inside normal local variables—use a closure or enclosing object state instead.",
    ],
    thingsWorthRemembering: [
      "Every script gets one Global context, plus one fresh Function context for every call.",
      "Writing a function stores it; calling it creates the execution box.",
      "Once a function returns, its local variables disappear unless a returned inner function holds onto them.",
    ],
    furtherExperimentation: [
      {
        title: "Watch two back-to-back calls",
        instruction:
          "Step through the `Global vs Function Execution Contexts` preset and watch `formatPrice(100)` pop before `formatPrice(250)` pushes.",
        whatToWatch:
          "Notice how `tax` and `total` reset cleanly on the second invocation.",
      },
      {
        title: "Create a nested helper",
        instruction:
          "Add a third helper function called from inside `formatPrice` and step forward.",
        whatToWatch:
          "Watch three frames coexist on the Call Stack at once until the innermost function returns.",
      },
    ],
    documentationLinks: [
      {
        label: "ECMA-262: Execution Contexts Specification Overview",
        url: "https://tc39.es/ecma262/#sec-execution-contexts",
        source: "ECMA-262",
        note: "Formal specification of LexicalEnvironment, VariableEnvironment, and active context stacks.",
      },
    ],
    relatedTopicIds: [
      "week-1/creation-execution-phases",
      "week-1/call-stack",
      "week-1/lexical-scope-chain",
    ],
  },
  questionDistribution: {
    mcq: 2,
    "predict-output": 1,
    "find-bug": 1,
    code: 1,
  },
  questions: executionContextsQuestions,
};
