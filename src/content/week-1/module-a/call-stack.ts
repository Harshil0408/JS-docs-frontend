import type { TopicContentBundle } from '@/content/types';
import { callStackQuestions } from '@/content/week-1/module-a/questions/call-stack';

export const callStackBundle: TopicContentBundle = {
  topicId: 'week-1/call-stack',
  guide: {
    problemSolved:
      'JavaScript runs on a single main thread—it can only execute one instruction at a time. When function A calls function B, which calls function C, the runtime needs a deterministic way to remember where to return once C and B finish.',
    understanding: [
      'Think of the Call Stack like a stack of trays. When your script starts, the Global tray goes at the bottom. Whenever a function is called, a new tray (stack frame) is placed on top, holding that function’s context and the exact line number where the caller paused.',
      'JavaScript always executes whichever function sits at the very top of the stack. While `stepTwo()` is running, `stepOne()` sits paused directly underneath it—its local variables stay intact, waiting for `stepTwo()` to return a value.',
      'When `stepTwo()` hits `return` or reaches its closing brace, its tray pops off the top, and `stepOne()` resumes right at the expression where it called `stepTwo()`. That Last-In, First-Out (LIFO) order is why stack traces in DevTools list frames from newest call down to the entry point.',
    ],
    howItWorks: [
      'Every browser tab has a fixed memory ceiling for the Call Stack (usually around 10,000–15,000 nested frames in V8, depending on frame size).',
      'Recursive functions—functions that call themselves—push a new independent frame onto the stack for each recursive call. As soon as a base case returns, frames unwind one by one in reverse order. If recursion never reaches a base case, the stack hits its limit and throws `RangeError: Maximum call stack size exceeded`.',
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
          'When Sentry or Next.js prints a stack trace, the top line is the innermost failing frame that was on top of the Call Stack when the error was thrown; reading downward traces the chain of callers that led there.',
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
      'Use clean small call chains and shallow recursion (like walking DOM or AST trees) when readability improves.',
    ],
    whenToAvoid: [
      'Avoid unbounded recursion on deep user-supplied lists (10,000+ items)—use an explicit `while` loop with an array stack instead.',
    ],
    thingsWorthRemembering: [
      'Only currently executing functions occupy frames on the Call Stack.',
      'The stack operates strictly Last-In, First-Out (LIFO).',
      'A long-running synchronous frame freezes browser rendering until the Call Stack empties.',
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
