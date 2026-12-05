import type { TopicContentBundle } from "@/content/types";
import { executionContextsQuestions } from "@/content/week-1/module-a/questions/execution-contexts";

export const executionContextsBundle: TopicContentBundle = {
  topicId: "week-1/execution-contexts",
  guide: {
    problemSolved:
      "When your app runs dozens of helpers, event handlers, and React hooks, two functions might both declare a variable named `result` or `user` without overwriting each other. Execution contexts are how JavaScript keeps each running function isolated with its own variables, arguments, and return point.",
    understanding: [
      "When a JavaScript file starts running, the engine sets up a baseline workspace called the Global Execution Context. Any top-level functions or variables you declare live here for the lifetime of the script.",
      "Whenever your code actually calls a function, JavaScript does not reuse the global workspace. It pauses what it was doing, builds a brand-new Function Execution Context on top of the stack, gives that invocation its own fresh memory for parameters and local variables, and runs the function body inside that bubble.",
      "Once the function returns, its execution context is torn down and popped off the stack. Call the exact same function ten times in a row and JavaScript creates and destroys ten completely separate contexts—one per call, never shared unless you intentionally hold onto a closure or shared object.",
    ],
    howItWorks: [
      "Every execution context carries three internal pieces of bookkeeping: a Variable/Lexical Environment (where bindings like `let`, `const`, `var`, and parameters sit), a reference to its outer lexical environment (so it knows where to look if a variable is not found locally), and its `this` binding.",
      "Crucially, defining a function does NOT create an execution context. Defining `function formatPrice() {}` simply allocates a callable function object in memory. Only invoking `formatPrice()` creates the Function Execution Context.",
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
        title: "React component re-renders",
        scenario:
          "Every time a React component re-renders, React invokes your component function again—creating a brand-new Function Execution Context. That is why regular `let count = 0` inside a component resets on every render unless stored in `useState` or `useRef`.",
        exampleCode: `function CounterButton() {
  let clicks = 0; // Recreated fresh on every render execution context!
  return clicks;
}`,
      },
      {
        title: "Next.js Route Handlers handling concurrent requests",
        scenario:
          "Each incoming request to a Route Handler executes inside its own function context, keeping per-request `userId` and parsed JSON isolated from other requests—whereas module-level `let` variables live at module/global level and leak across requests.",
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
        fix: "Hold persistent state in an outer closure, module state, or React `useRef`/`useState` rather than a local binding inside the function.",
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
      "Use local variables inside Function Execution Contexts whenever state only matters for one calculation or request.",
      "Rely on fresh execution contexts to keep pure helper functions predictable and concurrent-safe.",
    ],
    whenToAvoid: [
      "Do not store long-lived state (like retry counters, caches, or debounce timers) as local variables inside a function that gets called repeatedly.",
    ],
    thingsWorthRemembering: [
      "One script has one Global Execution Context, plus one fresh Function Execution Context per invocation.",
      "Declaring a function allocates the function object; calling it creates the execution context.",
      "Returning from a function destroys its stack frame unless an inner closure keeps its lexical environment reachable.",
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
