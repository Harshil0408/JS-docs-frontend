import type { PracticeQuestion } from '@/content/types';

export const callStackQuestions: PracticeQuestion[] = [
  {
    id: 'cs-q1',
    topicId: 'week-1/call-stack',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'lifo-order',
    learningObjective: 'Identify the stack discipline controlling function execution',
    prompt:
      'Which data-structure rule governs the JavaScript Call Stack as functions call one another and return?',
    explanation:
      'The Call Stack follows Last-In, First-Out (LIFO): the most recently called function sits at the top and must return before any caller beneath it resumes.',
    hints: ['Think about nested function calls: which frame exits first?'],
    options: [
      'LIFO — Last-In, First-Out',
      'FIFO — First-In, First-Out',
      'Random priority scheduling',
      'Alphabetical execution by function name',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: newly invoked functions push onto the top and pop first when returning.',
      'FIFO describes the callback/task queues, not the synchronous Call Stack.',
      'JavaScript runs deterministically on the Call Stack, never by random priority.',
      'Identifiers do not affect stack ordering.',
    ],
  },
  {
    id: 'cs-q2',
    topicId: 'week-1/call-stack',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'stack-pause-resume',
    learningObjective: 'Understand caller suspension while a callee executes',
    prompt:
      'When `checkout()` calls `applyCoupon()` halfway through its body, what happens to `checkout()`’s frame on the Call Stack?',
    explanation:
      '`checkout()` remains paused on the stack underneath `applyCoupon()`, preserving its local variables and program position until `applyCoupon()` returns.',
    hints: ['Does `checkout()` pop before `applyCoupon()` finishes?'],
    options: [
      '`checkout()` stays on the stack paused while `applyCoupon()` pushes on top and runs to completion',
      '`checkout()` is popped immediately and recreated later if needed',
      '`applyCoupon()` waits in a background queue until `checkout()` returns',
      'Both functions run simultaneously on two Call Stacks',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: synchronous calls suspend the caller frame on the stack and resume at the exact return site.',
      'If `checkout()` popped early, its local variables and next lines would be lost.',
      'Normal synchronous calls run immediately on top of the current frame, not later from a queue.',
      'A single JS runtime thread owns one Call Stack.',
    ],
  },
  {
    id: 'cs-q3',
    topicId: 'week-1/call-stack',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'stack-trace-reading',
    learningObjective: 'Read a stack trace top-to-bottom correctly',
    prompt:
      'An exception stack trace lists frames in order: `validateEmail` (top), `signupUser`, `handleSubmit`, `<anonymous>` (bottom). Which function directly threw the error?',
    explanation:
      'The top frame of a stack trace is always the innermost currently executing frame (`validateEmail`) where execution failed.',
    hints: ['Remember LIFO: the deepest active call sits on top of the stack.'],
    options: [
      '`validateEmail` directly threw it while called by `signupUser`',
      '`handleSubmit` threw it and pushed `validateEmail` afterward',
      '`<anonymous>` threw it first',
      'All four threw simultaneously',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `<anonymous>` called `handleSubmit` -> `signupUser` -> `validateEmail`, and `validateEmail` threw.',
      'Execution freezes at the throwing frame; `validateEmail` could not be pushed after a throw.',
      'The bottom frame (`<anonymous>`) started the call chain, not the throw.',
      'Only one frame can sit at the active throwing point.',
    ],
  },
  {
    id: 'cs-q4',
    topicId: 'week-1/call-stack',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'blocking-call-stack',
    learningObjective: 'Relate long synchronous loops to main-thread UI freezes',
    prompt:
      'Why does a heavy synchronous `for` loop running for 2 seconds freeze CSS hover states and button clicks in the browser tab?',
    explanation:
      'While the Call Stack is non-empty running the loop frame, the browser event loop cannot pick up input callbacks or repaint frames.',
    hints: [
      'When does the browser Event Loop dequeue events and run render steps?',
    ],
    options: [
      'The browser waits for the Call Stack to become empty before processing queued clicks or repainting',
      'Loops automatically pause garbage collection and delete DOM listeners',
      'Functions with `for` loops spawn extra Call Stacks that override UI threads',
      '`const` loop variables lock browser CSS files on disk',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: UI rendering and queued user events wait until the active Call Stack finishes draining.',
      'DOM listeners stay intact; their callbacks merely wait in queues.',
      'JavaScript runs on one Call Stack per main thread.',
      'CSS styles live in browser memory and are not locked on disk by JS variables.',
    ],
  },
  {
    id: 'cs-q5',
    topicId: 'week-1/call-stack',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'stack-unwind-exceptions',
    learningObjective: 'Trace how throwing unwinds stack frames until caught',
    prompt:
      '`main()` calls `stepA()`, which calls `stepB()`, which throws an error without a local `try/catch`. Only `main()` has a `try/catch`. What happens to the stack frames of `stepB()` and `stepA()`?',
    explanation:
      'Uncaught exceptions unwind (pop) stack frames downward until reaching `main()`’s `catch` handler, discarding `stepB` and `stepA` frames along the way.',
    hints: ['How does control jump out of `stepB` and `stepA` back to `main`?'],
    options: [
      'Both `stepB` and `stepA` unwind and pop immediately until control enters `main`’s `catch` block',
      '`stepA` keeps waiting forever until `stepB` clears manually',
      'Only `stepB` pops; `stepA` resumes on the line after `stepB()`',
      'The runtime ignores `main`’s `catch` and crashes before checking it',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: stack unwinding pops every uncaught frame back to the nearest enclosing `try/catch` in `main`.',
      'Exceptions terminate normal execution in uncaught frames rather than pausing.',
      '`stepA` had no `catch`, so the lines after `stepB()` never run.',
      'Enclosing callers on the Call Stack do catch errors thrown by inner frames.',
    ],
  },
  {
    id: 'cs-q6',
    topicId: 'week-1/call-stack',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'recursive-comment-depth',
    learningObjective: 'Reason about stack depth limits on deeply nested real data',
    prompt:
      'A forum supports deeply nested reply threads. A recursive `renderThread(node)` works smoothly in tests with 5 levels, then crashes in production on an imported 20,000-reply chain with `RangeError: Maximum call stack size exceeded`. What caused the crash?',
    explanation:
      'Each recursive call keeps `renderThread(node)` on the Call Stack waiting on `node.reply`, exceeding browser Call Stack frame limits (~10k frames) for a 20,000-node chain.',
    hints: [
      '20,000 nested replies mean 20,000 simultaneous stack frames.',
    ],
    options: [
      '20,000 suspended recursive frames exceeded the engine’s Call Stack limit; converting to an explicit heap array stack avoids overflow',
      'Objects over 10 levels deep lose their prototype in JavaScript',
      'JSON cannot parse arrays with more than 1,000 objects',
      'Recursion automatically opens 20,000 Web Workers',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: moving state to an iterative heap array (`stack.push(...)`) replaces thousands of Call Stack frames with constant call depth.',
      'JavaScript objects have no 10-level prototype cap.',
      'JSON length has no 1,000-object hard limit.',
      'Function calls stay on the current thread’s Call Stack.',
    ],
  },
  {
    id: 'cs-q7',
    topicId: 'week-1/call-stack',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'sync-before-microtask',
    learningObjective: 'Connect Call Stack emptying to when asynchronous callbacks can start',
    prompt:
      'A developer schedules `Promise.resolve().then(() => console.log("async"))` before calling a heavy synchronous `parseCsv()` that takes 80ms. Even though the Promise is already resolved, why does `"async"` wait 80ms?',
    explanation:
      'Even microtasks cannot push onto the Call Stack until the currently executing synchronous Call Stack completely empties.',
    hints: ['Can an already-resolved Promise interrupt a running frame on the Call Stack?'],
    options: [
      'Queued callbacks and microtasks wait until the synchronous Call Stack drains completely empty',
      'Promises enforce an automatic 100ms delay in browsers',
      '`parseCsv()` deletes pending Promise reactions',
      'Microtasks run only before the Global Execution Context starts',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: synchronous stack frames always run to completion before microtasks or macrotasks enter the stack.',
      'Promises have no built-in 100ms delay.',
      'Reactions stay queued safely without being discarded.',
      'Microtasks run after current synchronous execution clears.',
    ],
  },
  {
    id: 'cs-q8',
    topicId: 'week-1/call-stack',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'call-order-logs',
    learningObjective: 'Trace enter and return logs through nested stack frames',
    prompt: 'In what exact order do the strings print?',
    codeSnippet: `function first() {
  console.log("1:in");
  second();
  console.log("1:out");
}
function second() {
  console.log("2");
}
first();`,
    explanation:
      '`first()` logs `"1:in"`, pauses while `second()` pushes and logs `"2"`, then resumes to log `"1:out"`.',
    hints: ['`first` cannot reach its second `console.log` until `second()` pops.'],
    options: [
      '1:in -> 2 -> 1:out',
      '1:in -> 1:out -> 2',
      '2 -> 1:in -> 1:out',
      '1:in -> 2',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `first` suspends after `"1:in"`, `second` finishes `"2"` and pops, then `first` logs `"1:out"`.',
      '`second()` runs synchronously during `first()`, not after `first()` exits.',
      '`first()` is called before `second()`.',
      '`1:out` runs once `second()` returns.',
    ],
    executionSequence: [
      '`first()` pushes -> prints `"1:in"`.',
      '`second()` pushes on top -> prints `"2"` -> pops.',
      '`first()` resumes -> prints `"1:out"` -> pops.',
    ],
  },
  {
    id: 'cs-q9',
    topicId: 'week-1/call-stack',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'three-deep-stack',
    learningObjective: 'Trace return-value propagation down a three-frame stack',
    prompt: 'What is logged to the console?',
    codeSnippet: `function double(n) {
  return n * 2;
}
function addOne(n) {
  return double(n) + 1;
}
function compute(x) {
  return addOne(x) * 3;
}
console.log(compute(4));`,
    explanation:
      '`compute(4)` pauses on `addOne(4)`, which pauses on `double(4)`. `double(4)` returns `8`, `addOne(4)` returns `9`, `compute(4)` returns `27`.',
    hints: ['Evaluate innermost frame `double(4)` first, then unwind outward.'],
    options: ['27', '25', '15', '24'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `double(4) = 8`, `addOne(4) = 8 + 1 = 9`, `compute(4) = 9 * 3 = 27`.',
      '`(4 + 1) * 2 * 3` would apply operations in the wrong order.',
      '`compute` multiplies the result of `addOne(4)` by 3, not adds.',
      'Missing `+ 1` in `addOne` would yield `24`.',
    ],
    executionSequence: [
      'Push `compute(4)`.',
      'Push `addOne(4)`.',
      'Push `double(4)` -> returns `8` and pops.',
      '`addOne(4)` returns `9` and pops.',
      '`compute(4)` returns `27` and pops.',
    ],
  },
  {
    id: 'cs-q10',
    topicId: 'week-1/call-stack',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'recursion-unwind',
    learningObjective: 'Trace recursive push vs unwind execution',
    prompt: 'What order of values does `traceDown(2)` print?',
    codeSnippet: `function traceDown(n) {
  if (n === 0) return;
  console.log("before:" + n);
  traceDown(n - 1);
  console.log("after:" + n);
}
traceDown(2);`,
    explanation:
      'Recursive calls log `"before:2"`, then `"before:1"`, hit base case `0`, and then unwind printing `"after:1"` followed by `"after:2"`.',
    hints: ['Notice which `console.log` executes before the recursive call vs after it returns.'],
    options: [
      'before:2 -> before:1 -> after:1 -> after:2',
      'before:2 -> after:2 -> before:1 -> after:1',
      'before:2 -> before:1 -> after:2 -> after:1',
      'before:1 -> before:2 -> after:1 -> after:2',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: top-to-bottom pushes print `before:2, before:1`; LIFO pops unwind `after:1, after:2`.',
      'A frame cannot log `after` until its recursive inner call finishes.',
      '`traceDown(1)` sits on top of `traceDown(2)`, so `after:1` finishes before `after:2`.',
      '`traceDown(2)` enters first.',
    ],
    executionSequence: [
      '`traceDown(2)` logs `"before:2"` and calls `traceDown(1)`.',
      '`traceDown(1)` logs `"before:1"` and calls `traceDown(0)`.',
      '`traceDown(0)` returns immediately.',
      '`traceDown(1)` resumes, logs `"after:1"`, pops.',
      '`traceDown(2)` resumes, logs `"after:2"`, pops.',
    ],
  },
  {
    id: 'cs-q11',
    topicId: 'week-1/call-stack',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'try-catch-unwind',
    learningObjective: 'Trace stack unwinding when inner call throws and outer catches',
    prompt: 'What does this script print?',
    codeSnippet: `function inner() {
  throw new Error("boom");
  console.log("inner-end");
}
function middle() {
  inner();
  console.log("middle-end");
}
try {
  middle();
} catch (e) {
  console.log("caught:" + e.message);
}`,
    explanation:
      'When `inner()` throws, both `inner()` and `middle()` unwind without executing `inner-end` or `middle-end`. Control lands in `catch`.',
    hints: ['Follow where execution jumps immediately after `throw`.'],
    options: [
      'caught:boom',
      'middle-end -> caught:boom',
      'inner-end -> middle-end -> caught:boom',
      'Uncaught Error crashes before catch runs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: uncaught exceptions unwind straight past `inner` and `middle` into the surrounding `catch`.',
      '`middle-end` sits after the call that threw and is skipped during unwind.',
      'Code after `throw` inside `inner` is unreachable.',
      'The outer `try/catch` wrapping `middle()` intercepts the error cleanly.',
    ],
    executionSequence: [
      'Global enters `try` and calls `middle()`.',
      '`middle()` calls `inner()`.',
      '`inner()` throws `Error("boom")`; `inner` and `middle` pop off the stack.',
      '`catch (e)` runs and logs `"caught:boom"`.',
    ],
  },
  {
    id: 'cs-q12',
    topicId: 'week-1/call-stack',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'missing-base-case',
    learningObjective: 'Spot an unguarded recursive decrement causing stack overflow',
    prompt:
      'Calling `countdown(-1)` triggers `Maximum call stack size exceeded`. Why?',
    codeSnippet: `function countdown(n) {
  if (n === 0) return [];
  return [n, ...countdown(n - 1)];
}`,
    explanation:
      'Checking `n === 0` misses negative inputs (`-1 -> -2 -> -3 ...`), causing infinite recursive stack growth.',
    hints: ['Trace what `n` becomes on `countdown(-1)`.'],
    options: [
      'The base case only stops on `n === 0`, so negative numbers recurse downward infinitely',
      'Spread syntax `[...]` disables base-case return checks',
      'Arrays cannot be returned from recursive functions',
      'JavaScript overflows the Call Stack whenever `n` reaches `0`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: changing the guard to `n <= 0` stops negative inputs cleanly.',
      'Spread works normally once recursive calls return.',
      'Arrays return across recursive calls cleanly.',
      '`n === 0` returns immediately and exits cleanly.',
    ],
  },
  {
    id: 'cs-q13',
    topicId: 'week-1/call-stack',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'safe-recursion-guard',
    learningObjective: 'Fix a recursive function with a missing boundary check',
    prompt:
      'Fix `repeatDash(count)` so `count <= 0` returns `""` cleanly without overflowing the Call Stack, and positive counts return `"-"`.repeat(count) recursively.',
    codeSnippet: `function repeatDash(count) {
  if (count === 0) return "";
  return "-" + repeatDash(count - 1);
}`,
    starterCode: `function repeatDash(count) {
  if (count === 0) return "";
  return "-" + repeatDash(count - 1);
}`,
    explanation:
      'Replacing `count === 0` with `count <= 0` catches zero and negative inputs before recursing.',
    hints: ['Check `if (count <= 0) return "";`.'],
    testCases: [
      {
        id: 'cs-fix-1',
        description: 'handles positive count',
        assertionCode: 'assert.equal(repeatDash(4), "----");',
      },
      {
        id: 'cs-fix-2',
        description: 'handles zero cleanly',
        assertionCode: 'assert.equal(repeatDash(0), "");',
      },
      {
        id: 'cs-fix-3',
        description: 'handles negative count without stack overflow',
        assertionCode: 'assert.equal(repeatDash(-3), "");',
      },
    ],
  },
  {
    id: 'cs-q14',
    topicId: 'week-1/call-stack',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'iterative-depth-fix',
    learningObjective: 'Replace deep recursion with an explicit stack when summing nested arrays',
    prompt:
      '`nestedSum(arr)` recurses too deeply on a 15,000-level array. Rewrite it iteratively using an explicit array stack (`while (stack.length > 0)`) so deep arrays never hit Call Stack overflow.',
    codeSnippet: `function nestedSum(arr) {
  let sum = 0;
  for (const item of arr) {
    if (Array.isArray(item)) sum += nestedSum(item);
    else sum += item;
  }
  return sum;
}`,
    starterCode: `function nestedSum(arr) {
  let sum = 0;
  for (const item of arr) {
    if (Array.isArray(item)) sum += nestedSum(item);
    else sum += item;
  }
  return sum;
}`,
    explanation:
      'Pushing sub-arrays onto an explicit `const stack = [...arr]` loop processes arbitrary nesting depth using O(1) Call Stack frames.',
    hints: [
      'Initialize `const stack = [...arr];` and `let sum = 0;`.',
      'While `stack.length > 0`, pop an item; if `Array.isArray(item)`, push its elements (`stack.push(...item)` or loop); else add to `sum`.',
    ],
    testCases: [
      {
        id: 'cs-fix2-1',
        description: 'sums nested arrays of small depth',
        assertionCode: 'assert.equal(nestedSum([1, [2, [3, 4]], 5]), 15);',
      },
      {
        id: 'cs-fix2-2',
        description: 'survives 15,000 nesting levels without stack overflow',
        assertionCode:
          'let deep = [1]; for (let i = 0; i < 15000; i += 1) { deep = [deep]; } assert.equal(nestedSum(deep), 1);',
      },
    ],
  },
  {
    id: 'cs-q15',
    topicId: 'week-1/call-stack',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'stack-simulation',
    learningObjective: 'Simulate push/pop operations returning peak Call Stack depth',
    prompt:
      'Write `measureMaxDepth(events)` taking an array like `[{ type: "push", fn: "a" }, { type: "pop" }]` and returning `{ finalDepth, maxDepth, currentStack }` after all events run.',
    requirements: [
      'On `"push"`, push `event.fn` onto an active array stack and update `maxDepth`.',
      'On `"pop"`, pop the top frame if non-empty.',
      'Return `{ finalDepth, maxDepth, currentStack }`.',
    ],
    examples: [
      {
        input:
          'measureMaxDepth([{ type: "push", fn: "main" }, { type: "push", fn: "auth" }, { type: "pop" }])',
        output: '{ finalDepth: 1, maxDepth: 2, currentStack: ["main"] }',
      },
    ],
    starterCode: `function measureMaxDepth(events) {
  // Simulate push/pop call stack trace
}`,
    explanation:
      'Tracking active frame count across pushes and pops mirrors exactly how engines measure stack depth.',
    hints: [
      'Keep `const stack = []; let maxDepth = 0;` and update `maxDepth = Math.max(maxDepth, stack.length)` after each push.',
    ],
    testCases: [
      {
        id: 'cs-code1-1',
        description: 'tracks peak depth and remaining frames',
        assertionCode:
          'assert.deepEqual(measureMaxDepth([{ type: "push", fn: "main" }, { type: "push", fn: "auth" }, { type: "pop" }]), { finalDepth: 1, maxDepth: 2, currentStack: ["main"] });',
      },
      {
        id: 'cs-code1-2',
        description: 'handles complete stack drain cleanly',
        assertionCode:
          'assert.deepEqual(measureMaxDepth([{ type: "push", fn: "a" }, { type: "pop" }]), { finalDepth: 0, maxDepth: 1, currentStack: [] });',
      },
    ],
  },
  {
    id: 'cs-q16',
    topicId: 'week-1/call-stack',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'balanced-frames-validator',
    learningObjective: 'Validate LIFO matching between function enter and exit events',
    prompt:
      'Write `isValidStackTrace(events)` taking `["enter:a", "enter:b", "exit:b", "exit:a"]` strings and returning `true` only if every `exit:x` matches the most recently entered active frame and the stack ends empty.',
    requirements: [
      'Parse prefix `"enter:"` vs `"exit:"`.',
      'Verify every `exit:<name>` pops matching `<name>` (LIFO order).',
      'Return `true` only if no mismatch occurred and the stack is empty at the end.',
    ],
    examples: [
      {
        input: 'isValidStackTrace(["enter:a", "enter:b", "exit:b", "exit:a"])',
        output: 'true',
      },
      {
        input: 'isValidStackTrace(["enter:a", "enter:b", "exit:a", "exit:b"])',
        output: 'false',
      },
    ],
    starterCode: `function isValidStackTrace(events) {
  // Verify LIFO enter/exit symmetry
}`,
    explanation:
      'In a real Call Stack, frame `b` called inside `a` must always exit before `a` can exit.',
    hints: [
      'Use `const stack = [];` and split each string on `":"`.',
    ],
    testCases: [
      {
        id: 'cs-code2-1',
        description: 'accepts properly nested LIFO trace',
        assertionCode:
          'assert.equal(isValidStackTrace(["enter:a", "enter:b", "exit:b", "exit:a"]), true);',
      },
      {
        id: 'cs-code2-2',
        description: 'rejects mismatched exit order',
        assertionCode:
          'assert.equal(isValidStackTrace(["enter:a", "enter:b", "exit:a", "exit:b"]), false);',
      },
      {
        id: 'cs-code2-3',
        description: 'rejects unclosed enter frames',
        assertionCode: 'assert.equal(isValidStackTrace(["enter:a"]), false);',
      },
    ],
  },
];
