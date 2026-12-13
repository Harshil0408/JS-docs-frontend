import type { TopicContentBundle } from '@/content/types';
import { callStackQuestions } from '@/content/week-1/module-a/questions/call-stack';

export const callStackBundle: TopicContentBundle = {
  topicId: 'week-1/call-stack',
  guide: {
    sectionHeadings: {
      intro: 'How JavaScript Keeps Track of Nested Calls',
      internals: 'Stack Limits, Recursion, and UI Freezes',
      fitTitle: 'Where the Call Stack Helps You',
      avoidTitle: 'When Too Many Frames Break Things',
    },
    officialDefinition: {
      definition:
        'The **Execution Context Stack (Call Stack)** is a single-threaded Last-In, First-Out (LIFO) stack managed by the JavaScript engine tracking active Execution Context frames; only the topmost frame runs at any instant until it returns and pops.',
      simpleExplanation:
        'Because JavaScript runs on one main execution thread, when `outer()` calls `inner()`, `inner()` sits on top of the stack while `outer()` waits paused underneath until `inner()` finishes.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Stack Frame & LIFO Order',
        explanation:
          'Each pushed call holds local parameters and the return resume spot. Last function pushed is always the very first function popped.',
      },
      {
        term: 'Stack Overflow (`RangeError`)',
        explanation:
          'Exceeding the engine’s bounded call depth (typically ~10k frames due to unguarded recursion) aborts cleanly with `Maximum call stack size exceeded`.',
      },
    ],
    basicSyntax: {
      title: 'Watching LIFO Push & Pop Unwinding',
      code: `function second() { return "done"; }
function first() { return second(); }
console.log(first()); // Stack: Global -> first -> second -> pops back down`,
      output: 'done',
      parts: [
        { token: 'first()', meaning: 'Pushes `first` frame above `Global`.' },
        { token: 'second()', meaning: 'Pushes `second` on top of `first`; pops immediately on `return "done"`.' },
      ],
    },
    problemSolved:
      'JavaScript can only run one line of code at a time. When function A calls function B, and B calls C, JavaScript needs an organized way to pause A and B and jump right back to each one when the next function finishes.',
    understanding: [
      'Picture a stack of plates in a kitchen. When your script starts, the Global plate goes at the bottom. Every time you call a function, JavaScript places a new plate (a stack frame) on top with that function’s local variables and return spot.',
      'JavaScript always works only on the top plate. While `stepTwo()` runs on top, `stepOne()` waits right below it with all its local values safe.',
      'As soon as `stepTwo()` finishes, its plate pops off the top, and `stepOne()` continues where it left off. Because the last plate added is always the first plate removed (LIFO), error stack traces read from newest call at the top down to the starter function.',
    ],
    howItWorks: [
      'Browsers give the Call Stack a fixed size limit—often around 10,000 nested frames. That is plenty for normal apps, unless something loops forever.',
      'When a function calls itself (recursion), every call adds another frame on top until a stop rule returns. If the stop rule never triggers, the stack fills up completely and crashes with `RangeError: Maximum call stack size exceeded`.',
    ],
    practicalExamples: [
      {
        title: 'Multi-step call chain unwinding',
        context:
          'Tracing an authentication helper shows frames stacking and returning values up the chain.',
        code: `function normalizeToken(raw) {
  return raw.trim();
}

function getBearerHeader(token) {
  const clean = normalizeToken(token);
  return "Bearer " + clean;
}

const header = getBearerHeader("  abc123 ");
console.log(header);`,
        output: 'Bearer abc123',
        explanation:
          'At `raw.trim()`, the Call Stack holds `[Global, getBearerHeader(), normalizeToken()]`. Once `normalizeToken` returns, `getBearerHeader` finishes building the string and pops next.',
      },
      {
        title: 'Recursive factorial building and unwinding frames',
        context:
          'Each recursive invocation pauses at `n * factorial(n - 1)` until `factorial(1)` returns `1`.',
        code: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

console.log(factorial(3));`,
        output: '6',
        explanation:
          'Frames stack `factorial(3)` → `factorial(2)` → `factorial(1)`, then unwind `1` → `2 * 1 = 2` → `3 * 2 = 6`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `function a() { return b() + 1; }
function b() { return 10; }
const res = a();`,
      steps: [
        {
          label: '1. Global calls a()',
          detail: 'Stack: [Global, a()]. Global waits at `const res = a()`.',
        },
        {
          label: '2. a() calls b()',
          detail: 'Stack: [Global, a(), b()]. `a()` waits at `b() + 1`.',
        },
        {
          label: '3. b() returns 10',
          detail: '`b()` pops. Stack: [Global, a()]. `a()` computes `10 + 1` = `11`.',
        },
        {
          label: '4. a() returns 11',
          detail: '`a()` pops. Stack: [Global]. `res` becomes `11`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'LIFO execution: the last frame pushed is always the first frame popped.',
      diagram: `Push order:                   Pop order:
  [3] b()   (active)   ───▶     b() returns 10  (pops first)
  [2] a()   (waiting)  ───▶     a() returns 11  (pops second)
  [1] Global           ───▶     Global finishes last`,
    },
    realWorldUseCases: [
      {
        title: 'Reading production error stack traces',
        scenario:
          'When Node.js, browser DevTools, or Sentry prints a stack trace, the top line is the innermost failing frame that was on top of the Call Stack when the error was thrown; reading downward traces the chain of callers that led there.',
      },
      {
        title: 'Traversing nested UI trees (menus, comments, folder trees)',
        scenario:
          'Rendering nested comment threads or walking a JSON tree naturally uses recursive calls on the Call Stack—safe as long as tree depth stays well below stack limits.',
      },
    ],
    commonMistakes: [
      {
        title: 'Missing or unreachable recursive base case',
        brokenCode: `function sumDown(n) {
  return n + sumDown(n - 1); // Never stops!
}`,
        explanation:
          'Without `if (n <= 0) return 0;`, `sumDown` keeps pushing frames until the engine throws a stack overflow error.',
        fix: 'Write and test the terminating base case at the very top of any recursive function, and guard negative/unexpected inputs (`n <= 0`).',
      },
      {
        title: 'Blocking the Call Stack with heavy synchronous loops',
        brokenCode: `function waitMs(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {} // Freezes clicks, rendering, and animations!
}`,
        explanation:
          'Because JS runs one Call Stack per main thread, the browser cannot repaint or handle user clicks until the active stack clears completely.',
        fix: 'Keep synchronous stack execution short (<16ms for smooth 60fps UI) and offload heavy computation to Web Workers or async chunks.',
      },
    ],
    whenToUse: [
      'Use clean, short function calls and shallow recursion (like walking menus or folder trees) where code stays easy to follow.',
      'Read stack traces from top to bottom to spot the exact failing line fast.',
    ],
    whenToAvoid: [
      'Avoid recursion on very deep lists (thousands of items) or slow blocking loops on the main thread—use a `while` loop or split work with async helpers so the browser screen never freezes.',
    ],
    thingsWorthRemembering: [
      'Only functions that are running right now stay on the Call Stack.',
      'The newest call sits on top and finishes first (Last-In, First-Out).',
      'If a heavy function keeps sitting on the stack, buttons and animations freeze until it finishes.',
    ],
    furtherExperimentation: [
      {
        title: 'Change `factorial(3)` to `factorial(4)`',
        instruction:
          'Edit line 8 in the Call Stack simulator and step through the recursion.',
        whatToWatch:
          'Observe maximum Call Stack depth grow by one frame and watch each `n` binding stay distinct per frame.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Call Stack Glossary',
        url: 'https://developer.mozilla.org/en-US/docs/Glossary/Call_stack',
        source: 'MDN',
        note: 'LIFO execution frames, stack traces, and stack overflow errors.',
      },
    ],
    relatedTopicIds: [
      'week-1/execution-contexts',
      'week-1/lexical-scope-chain',
      'week-1/closures-lexical-env',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: callStackQuestions,
};
