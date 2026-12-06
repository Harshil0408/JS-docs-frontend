import type { PracticeQuestion } from '@/content/types';

export const eventLoopQueuesQuestions: PracticeQuestion[] = [
  {
    id: 'w2-el-q1',
    topicId: 'week-2/event-loop-queues',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'single-thread-event-loop',
    learningObjective: 'Understand why JavaScript uses the Event Loop instead of blocking the page',
    prompt:
      'Because JavaScript runs on one main thread, how does a web page stay responsive while waiting 2 seconds for a network response?',
    explanation:
      'Browser Web APIs handle waiting in the background (timers, fetch). Meanwhile, JavaScript keeps running fast synchronous work and lets the Event Loop run queued callbacks when ready.',
    hints: ['Think about who waits on timers or network responses—JS Call Stack or Browser Web APIs?'],
    options: [
      'Browser Web APIs handle waiting in the background and queue callbacks for the Event Loop once ready',
      'JavaScript freezes the Call Stack until the network packet arrives',
      'The browser creates a brand-new Call Stack thread for every `Promise` callback',
      'HTML automatically pauses timers while `fetch()` runs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Web APIs do the waiting off the main Call Stack, keeping scrolling and clicks smooth.',
      'Freezing the stack would lock up clicks and animations completely.',
      'Callbacks wait in queues and execute back on the single Call Stack one at a time.',
      'Timers run concurrently inside browser Web APIs.',
    ],
  },
  {
    id: 'w2-el-q2',
    topicId: 'week-2/event-loop-queues',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'microtask-vs-macrotask-priority',
    learningObjective: 'Know which queue runs first once the Call Stack clears',
    prompt:
      'When both a `Promise.then()` callback and a `setTimeout(cb, 0)` callback are ready while the Call Stack is empty, which runs first?',
    explanation:
      'The Event Loop ALWAYS drains the entire Microtask Queue (`Promise.then`, `queueMicrotask`) before pulling ONE callback from the Task / Macrotask Queue (`setTimeout`).',
    hints: ['Microtasks always come ahead of `setTimeout` macrotasks.'],
    options: [
      'The `Promise.then()` callback runs first because microtasks drain before macrotasks',
      'The `setTimeout(cb, 0)` callback runs first because `0ms` means zero delay',
      'Whichever line appeared higher in the file always wins',
      'Both run simultaneously on two threads',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Microtask Queue has strict priority over Task / Macrotask Queue.',
      'Even at `0ms`, `setTimeout` goes into the Macrotask Queue behind microtasks.',
      'Queue priority (`microtask > macrotask`) beats code line order.',
      'JavaScript executes one callback at a time on its single Call Stack.',
    ],
  },
  {
    id: 'w2-el-q3',
    topicId: 'week-2/event-loop-queues',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'queue-classification',
    learningObjective: 'Identify which queue common JavaScript async APIs belong to',
    prompt:
      'Which pair goes strictly into the **Microtask Queue**?',
    explanation:
      '`Promise.then()` / `.catch()` / `await` resumptions and `queueMicrotask()` go to the Microtask Queue, while `setTimeout`, `setInterval`, and click events use the Task/Macrotask Queue.',
    hints: ['Separate Promise/microtask APIs from timer/DOM APIs.'],
    options: [
      '`Promise.then()` and `queueMicrotask()`',
      '`setTimeout()` and `setInterval()`',
      '`setTimeout()` and `Promise.then()`',
      'DOM `click` events and `setInterval()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Promises and `queueMicrotask` both enqueue into the Microtask Queue.',
      'Both timers go into the Macrotask / Task Queue.',
      'Timers go to Macrotasks while Promises go to Microtasks.',
      'Clicks and intervals both run as regular Tasks / Macrotasks.',
    ],
  },
  {
    id: 'w2-el-q4',
    topicId: 'week-2/event-loop-queues',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'microtask-drains-completely',
    learningObjective: 'Know that newly added microtasks run inside the current microtask turn before painting or setTimeout',
    prompt:
      'Suppose Microtask #1 schedules Microtask #2 via `Promise.resolve().then(...)`, while a `setTimeout` callback is already waiting. When does the `setTimeout` run?',
    explanation:
      'The Event Loop keeps draining the Microtask Queue until it is 100% empty—so Microtask #2 ALSO runs before the `setTimeout` callback.',
    hints: ['Does the Event Loop stop after 1 microtask or empty the whole Microtask Queue?'],
    options: [
      'After Microtask #2 finishes—the Event Loop drains ALL microtasks before touching the next macrotask',
      'Between Microtask #1 and Microtask #2',
      'Microtask #2 is dropped automatically if another microtask exists',
      'Right before Microtask #1 starts',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: microtasks clear completely on each turn before the next macrotask or screen paint.',
      'Microtasks never yield midway to `setTimeout`.',
      'Scheduled microtasks are always executed.',
      'Microtask #1 runs before `setTimeout`.',
    ],
  },
  {
    id: 'w2-el-q5',
    topicId: 'week-2/event-loop-queues',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'rendering-between-tasks',
    learningObjective: 'Understand how synchronous loops and infinite microtasks block UI repaints',
    prompt:
      'When can the browser actually repaint pixels on the screen cleanly?',
    explanation:
      'The browser normally repaints AFTER the Call Stack clears and ALL pending microtasks finish, between macrotasks. Infinite synchronous loops or endless microtasks starve rendering.',
    hints: ['Think about what blocks the Event Loop from reaching its UI paint step.'],
    options: [
      'After the Call Stack AND Microtask Queue are both completely empty',
      'Every millisecond, even inside a heavy synchronous `for` loop',
      'Before synchronous top-level code finishes',
      'Only when `setTimeout` throws an error',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: rendering happens cleanly only when the Call Stack and Microtask Queue are clear.',
      'A long synchronous loop prevents the browser from reaching repaint until finished.',
      'Top-level sync code blocks painting until done.',
      'Errors stop code; normal repaints wait for empty queues.',
    ],
  },
  {
    id: 'w2-el-q6',
    topicId: 'week-2/event-loop-queues',
    type: 'scenario',
    difficulty: 'beginner',
    conceptTag: 'heavy-sync-blocking-ui',
    learningObjective: 'Spot why heavy synchronous calculations freeze button clicks and timers',
    prompt:
      'A user clicks "Export CSV" which runs a 3-second synchronous loop on the main thread. Why does a 50ms `setTimeout` loading spinner fail to move for 3 seconds?',
    explanation:
      'The Event Loop cannot take ANY callback out of queues while the Call Stack is still busy running that 3-second synchronous loop.',
    hints: ['Can `setTimeout` interrupt a running synchronous Call Stack frame?'],
    options: [
      'The Event Loop waits until the Call Stack is completely empty before running queued timer or paint steps',
      '`setTimeout` cancels itself whenever CPU usage goes over 20%',
      'Browsers pause timers during CSV downloads permanently',
      'Promises deleted the timer callback',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: timers represent minimum wait time, NOT exact execution time—callbacks wait for an empty Call Stack.',
      '`setTimeout` simply waits in the queue until the stack clears.',
      'It fires late once the loop ends, not permanently cancelled.',
      'Blocking happened purely because of the synchronous loop.',
    ],
  },
  {
    id: 'w2-el-q7',
    topicId: 'week-2/event-loop-queues',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'starving-macrotasks-microtask-loop',
    learningObjective: 'Avoid infinite recursive queueMicrotask loops that freeze clicks',
    prompt:
      'Suppose a developer writes `function loop() { queueMicrotask(loop); } loop();`. Why does the page freeze completely so button clicks never run?',
    explanation:
      'Every microtask queues another microtask! Because the Event Loop empties the Microtask Queue completely before handling clicks (macrotasks) or rendering, it never reaches clicks or paint.',
    hints: ['Compare repeating `queueMicrotask` vs `setTimeout(..., 0)`.'],
    options: [
      'The Microtask Queue never becomes empty, so clicks and screen paints never get a turn',
      '`queueMicrotask` runs in parallel threads and crashes Chrome',
      '`queueMicrotask` throws a Stack Overflow error after 10 iterations',
      'Button clicks use the Microtask Queue too so they collide',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: endless microtasks starve macrotasks (clicks) and UI rendering forever.',
      '`queueMicrotask` runs on the same main thread.',
      'Unlike synchronous recursion, microtask chaining resets the stack—so instead of Stack Overflow, it spins an infinite non-painting loop.',
      'UI click events live in the Task/Macrotask Queue.',
    ],
  },
  {
    id: 'w2-el-q8',
    topicId: 'week-2/event-loop-queues',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'sync-before-promise',
    learningObjective: 'Trace basic synchronous vs Promise microtask log order',
    prompt: 'In what exact order do letters print?',
    codeSnippet: `console.log("A");
Promise.resolve().then(() => console.log("B"));
console.log("C");`,
    explanation:
      'Synchronous `"A"` and `"C"` run on the Call Stack first. Only after the Call Stack finishes does the microtask `"B"` run.',
    hints: ['Run every synchronous `console.log` before touching `.then()`.'],
    options: ['A C B', 'A B C', 'B A C', 'C A B'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `"A"` -> `"C"` (sync) -> `"B"` (microtask).',
      '`.then()` never runs synchronously right away.',
      'Sync code always finishes first.',
      'Sync lines still execute top to bottom.',
    ],
    executionSequence: [
      'Logs `"A"` synchronously.',
      'Puts `() => log("B")` into Microtask Queue.',
      'Logs `"C"` synchronously; Call Stack empties.',
      'Drains Microtask Queue -> logs `"B"`.',
    ],
  },
  {
    id: 'w2-el-q9',
    topicId: 'week-2/event-loop-queues',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'sync-micro-macro-order',
    learningObjective: 'Trace synchronous, microtask, and setTimeout(0) together',
    prompt: 'What order of numbers is logged?',
    codeSnippet: `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`,
    explanation:
      '1 and 4 are synchronous. Then `3` runs from the Microtask Queue before `2` from the Macrotask Queue.',
    hints: ['Order: Sync -> Microtasks -> Macrotasks.'],
    options: ['1 4 3 2', '1 4 2 3', '1 2 3 4', '1 3 4 2'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: sync (`1`, `4`), microtask (`3`), then timeout (`2`).',
      'Microtask `3` beats `setTimeout` `2`.',
      'Async queues wait until sync code completes.',
      'Line 4 (`console.log(4)`) is synchronous and finishes before microtasks.',
    ],
    executionSequence: [
      'Sync: `1`, `4`.',
      'Microtask: `3`.',
      'Macrotask: `2`.',
    ],
  },
  {
    id: 'w2-el-q10',
    topicId: 'week-2/event-loop-queues',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'new-promise-executor-sync',
    learningObjective: 'Remember the constructor function inside new Promise((resolve) => ...) runs synchronously!',
    prompt: 'Carefully trace line 2 inside `new Promise(...)`. What logs?',
    codeSnippet: `console.log("S1");
new Promise((resolve) => {
  console.log("P1");
  resolve("Done");
}).then(() => console.log("T1"));
console.log("S2");`,
    explanation:
      'The function handed into `new Promise((resolve) => ...)` runs IMMEDIATELY and synchronously (`P1`), while `.then()` waits in the Microtask Queue until `S2` finishes.',
    hints: ['Does `console.log("P1")` run immediately or wait in a queue?'],
    options: [
      'S1 P1 S2 T1',
      'S1 S2 P1 T1',
      'S1 P1 T1 S2',
      'P1 S1 S2 T1',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `S1` -> `P1` (promise executor is sync!) -> `S2` -> `T1` (microtask).',
      'The executor inside `new Promise(...)` executes synchronously right away.',
      '`.then()` always runs asynchronously after `S2`.',
      '`S1` runs on line 1 before line 2.',
    ],
    executionSequence: [
      '`"S1"` logs sync.',
      '`new Promise` runs executor sync -> logs `"P1"`, resolves -> queues `.then("T1")`.',
      '`"S2"` logs sync.',
      'Microtask logs `"T1"`.',
    ],
  },
  {
    id: 'w2-el-q11',
    topicId: 'week-2/event-loop-queues',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'async-fn-before-await-sync',
    learningObjective: 'Trace how lines before await run synchronously while lines after await become microtasks',
    prompt: 'Trace this `async` function closely. What exact words log?',
    codeSnippet: `async function run() {
  console.log("A");
  await Promise.resolve();
  console.log("B");
}
console.log("1");
run();
console.log("2");`,
    explanation:
      '`"1"` runs sync -> `run()` runs `"A"` sync -> hitting `await` pauses `run()` and queues `"B"` in Microtasks -> `"2"` logs sync -> `"B"` runs last.',
    hints: ['Everything BEFORE `await` runs synchronously! Only the part AFTER `await` pauses.'],
    options: ['1 A 2 B', '1 2 A B', '1 A B 2', 'A 1 2 B'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `1` (sync) -> `A` (sync before await) -> `2` (caller sync) -> `B` (resumed microtask).',
      '`"A"` executes synchronously as soon as `run()` starts.',
      'Hitting `await` returns control to caller, so `"2"` prints before `"B"`.',
      'Line 6 logs `"1"` before calling `run()`.',
    ],
    executionSequence: [
      '`1` runs sync.',
      '`run()` runs `"A"`, hits `await` -> suspends and schedules `"B"` in Microtask Queue.',
      '`2` runs sync.',
      'Microtask resumes `run()` -> `"B"`.',
    ],
  },
  {
    id: 'w2-el-q12',
    topicId: 'week-2/event-loop-queues',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'expecting-timeout-0-sync',
    learningObjective: 'Spot expecting code after setTimeout(fn, 0) to see updated variables immediately',
    prompt:
      'Why does `console.log(status)` still print `"loading"` instead of `"ready"` on the next line?',
    codeSnippet: `let status = "loading";
setTimeout(() => {
  status = "ready";
}, 0);
console.log(status);`,
    explanation:
      'Even with `0ms`, `setTimeout` puts its callback into the Macrotask Queue, which ONLY runs after the current Call Stack (`console.log(status)`) finishes.',
    hints: ['Compare Call Stack lines vs Macrotask Queue callbacks.'],
    options: [
      '`setTimeout` callbacks wait until all synchronous code finishes, even when the delay is 0ms',
      '`0ms` tells JavaScript to skip running the timer',
      'Timers cannot change outer `let` variables',
      '`console.log` deletes variables after reading them once',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `console.log(status)` runs first on the Call Stack, and the timer callback updates `status` afterward.',
      '`0ms` queues the callback cleanly for the next task turn.',
      'Callbacks close over outer variables normally.',
      '`console.log` only reads the value.',
    ],
  },
  {
    id: 'w2-el-q13',
    topicId: 'week-2/event-loop-queues',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'wrap-timer-promise',
    learningObjective: 'Wrap a timer cleanly in a Promise so callers can await it',
    prompt:
      '`waitAndDouble(n, ms)` tries to return `n * 2` from inside `setTimeout`, so callers receive `undefined` right away! Fix `waitAndDouble` so it returns a `Promise` that resolves to `n * 2` after `ms` milliseconds.',
    codeSnippet: `function waitAndDouble(n, ms) {
  setTimeout(() => {
    return n * 2;
  }, ms);
}`,
    starterCode: `function waitAndDouble(n, ms) {
  setTimeout(() => {
    return n * 2;
  }, ms);
}`,
    explanation:
      'Returning `new Promise((resolve) => setTimeout(() => resolve(n * 2), ms))` lets callers `await waitAndDouble(5, 10)` cleanly.',
    hints: ['Wrap `setTimeout` inside `return new Promise((resolve) => { ... });` and call `resolve(n * 2)`.'],
    testCases: [
      {
        id: 'w2-el-fix1-1',
        description: 'resolves asynchronously with doubled value',
        assertionCode:
          'const out = await waitAndDouble(12, 10); assert.equal(out, 24);',
      },
    ],
  },
  {
    id: 'w2-el-q14',
    topicId: 'week-2/event-loop-queues',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'schedule-microtask-before-task',
    learningObjective: 'Use microtask vs macrotask order intentionally',
    prompt:
      '`collectOrder(log)` currently logs `"task"` before `"microtask"` because both use `setTimeout`. Change ONLY the `"microtask"` line to use `Promise.resolve().then(...)` (or `queueMicrotask`) so `log` records `["sync", "microtask", "task"]` before resolving.',
    codeSnippet: `function collectOrder() {
  const log = [];
  return new Promise((resolve) => {
    setTimeout(() => {
      log.push("task");
      resolve(log);
    }, 10);
    setTimeout(() => log.push("microtask"), 0);
    log.push("sync");
  });
}`,
    starterCode: `function collectOrder() {
  const log = [];
  return new Promise((resolve) => {
    setTimeout(() => {
      log.push("task");
      resolve(log);
    }, 10);
    setTimeout(() => log.push("microtask"), 0);
    log.push("sync");
  });
}`,
    explanation:
      '`queueMicrotask(() => log.push("microtask"))` or `Promise.resolve().then(...)` runs right after `"sync"` and before `"task"`.',
    hints: ['Replace the second `setTimeout(..., 0)` with `queueMicrotask(() => log.push("microtask"))`.'],
    testCases: [
      {
        id: 'w2-el-fix2-1',
        description: 'records sync -> microtask -> task order',
        assertionCode:
          'const out = await collectOrder(); assert.deepEqual(out, ["sync", "microtask", "task"]);',
      },
    ],
  },
  {
    id: 'w2-el-q15',
    topicId: 'week-2/event-loop-queues',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'delay-promise-helper',
    learningObjective: 'Implement a reusable Promise-based sleep/delay helper',
    prompt:
      'Write `delayValue(ms, value)` returning a `Promise` that waits `ms` milliseconds using `setTimeout` and then resolves with `value`.',
    requirements: [
      'Return a `Promise` resolving with exact `value`.',
      'Use `setTimeout(..., ms)`.',
    ],
    examples: [
      { input: 'await delayValue(15, "ready")', output: '"ready"' },
    ],
    starterCode: `function delayValue(ms, value) {
  // Return a Promise resolving after ms milliseconds
}`,
    explanation:
      'Wrapping `setTimeout` in `new Promise((resolve) => setTimeout(() => resolve(value), ms))` bridges timer callbacks into `async/await`.',
    hints: ['Inside `new Promise((resolve) => ...)`, call `setTimeout(() => resolve(value), ms)`.'],
    testCases: [
      {
        id: 'w2-el-code1-1',
        description: 'resolves given value after timer fires',
        assertionCode:
          'assert.equal(await delayValue(10, 42), 42); assert.equal(await delayValue(5, "done"), "done");',
      },
    ],
  },
  {
    id: 'w2-el-q16',
    topicId: 'week-2/event-loop-queues',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'flush-microtasks-helper',
    learningObjective: 'Queue a microtask and verify async execution order',
    prompt:
      'Write `runAfterMicrotasks(events)` that synchronously pushes `"start"` to `events`, schedules a microtask (`Promise.resolve().then(...)`) pushing `"micro"`, schedules a `setTimeout(..., 0)` pushing `"macro"`, pushes `"end"` synchronously, and returns a `Promise` resolving with `events` once all three steps finish.',
    requirements: [
      'Mutate/append to `events` in real runtime queue order (`["start", "end", "micro", "macro"]`).',
      'Return a Promise resolving with `events` inside the final task.',
    ],
    examples: [
      { input: 'await runAfterMicrotasks([])', output: '["start", "end", "micro", "macro"]' },
    ],
    starterCode: `function runAfterMicrotasks(events) {
  // Schedule sync, microtask, and macrotask steps
}`,
    explanation:
      'Putting `"macro"` + `resolve(events)` inside `setTimeout(..., 0)` guarantees `"start"`, `"end"`, and `"micro"` finish first in Event Loop order.',
    hints: [
      'Push `"start"`, call `Promise.resolve().then(() => events.push("micro"))`, return `new Promise` resolving inside `setTimeout(..., 0)` after `events.push("macro")`, and push `"end"` synchronously.',
    ],
    testCases: [
      {
        id: 'w2-el-code2-1',
        description: 'captures exact Event Loop queue execution order',
        assertionCode:
          'const out = await runAfterMicrotasks([]); assert.deepEqual(out, ["start", "end", "micro", "macro"]);',
      },
    ],
  },
];
