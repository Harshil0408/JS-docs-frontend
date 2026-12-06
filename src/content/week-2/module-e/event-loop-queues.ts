import type { TopicContentBundle } from '@/content/types';
import { eventLoopQueuesQuestions } from '@/content/week-2/module-e/questions/event-loop-queues';

export const eventLoopQueuesBundle: TopicContentBundle = {
  topicId: 'week-2/event-loop-queues',
  guide: {
    sectionHeadings: {
      intro: 'How One Thread Keeps Apps Smooth Without Freezing',
      internals: 'Inside Call Stack, Microtasks, and Macrotasks',
      fitTitle: 'Smart Habits With Async Scheduling',
      avoidTitle: 'Patterns That Freeze Screens or Starve Clicks',
    },
    problemSolved:
      'JavaScript runs on a single thread—it only executes one task at a time. If fetching an API or waiting for a 2-second timer stopped that single thread, buttons would lock up and scrolling would freeze completely. The Event Loop exists so slow waiting happens in the background while JavaScript stays fast and responsive.',
    understanding: [
      'Synchronous code runs line by line on the **Call Stack** until it finishes. A slow `for` loop on the Call Stack blocks clicks and screen paints completely.',
      'Asynchronous work—like timers (`setTimeout`), button clicks, and `fetch()` calls—hands the waiting part over to the browser’s background Web APIs so the Call Stack stays free.',
      'When that waiting finishes, callbacks do NOT jump straight onto a busy Call Stack. Instead, they wait politely in queues until the Call Stack is empty. The **Event Loop** acts like a traffic controller moving waiting work onto the Call Stack in a strict priority order.',
    ],
    howItWorks: [
      'Once the Call Stack becomes completely empty, the Event Loop checks TWO separate waiting lines:',
      '1. **Microtask Queue (VIP express line):** Holds `.then()`, `.catch()`, `.finally()`, `await` continuations, and `queueMicrotask()`. The Event Loop empties EVERY microtask in this line—even new ones added during that turn—before touching anything else.',
      '2. **Task / Macrotask Queue (regular line):** Holds `setTimeout`, `setInterval`, and DOM events like clicks. After microtasks are empty (and after any needed screen paint), the Event Loop picks the next task.',
    ],
    practicalExamples: [
      {
        title: 'Why `Promise.then()` always beats `setTimeout(..., 0)`',
        context:
          'Testing sync vs microtask vs macrotask order.',
        code: `console.log("1: Sync start");

setTimeout(() => {
  console.log("2: Timeout (Macrotask)");
}, 0);

Promise.resolve().then(() => {
  console.log("3: Promise (Microtask)");
});

console.log("4: Sync end");`,
        output: '1: Sync start -> 4: Sync end -> 3: Promise -> 2: Timeout',
        explanation:
          'Both sync logs run first. Next, the Microtask Queue runs `3` ahead of `setTimeout` (`2`), even though `setTimeout` had `0ms`.',
      },
      {
        title: 'Code BEFORE `await` runs right away; code AFTER waits in microtasks',
        context:
          'Understanding what `await` pauses internally.',
        code: `async function fetchProfile() {
  console.log("A: before await (sync)");
  await Promise.resolve();
  console.log("B: after await (microtask)");
}

console.log("1");
fetchProfile();
console.log("2");`,
        output: '1 -> A -> 2 -> B',
        explanation:
          'Calling `fetchProfile()` runs `"A"` right away. Reaching `await` pauses `fetchProfile` and puts `"B"` in the Microtask Queue while `"2"` finishes synchronously.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `console.log("Start");
setTimeout(() => console.log("Timer"), 0);
Promise.resolve().then(() => console.log("Micro"));
console.log("End");`,
      steps: [
        {
          label: 'Run sync lines',
          detail: 'Call Stack logs `"Start"`, sends `Timer` to Web API -> Macrotask Queue, puts `Micro` in Microtask Queue, and logs `"End"`.',
        },
        {
          label: 'Stack clears -> drain Microtask Queue',
          detail: 'Event Loop checks Microtask Queue first and runs `"Micro"`.',
        },
        {
          label: 'Run next Macrotask',
          detail: 'Microtask Queue is empty, so Event Loop runs `"Timer"` from Macrotask Queue.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Every time the Call Stack clears, ALL Microtasks drain before ONE Macrotask starts.',
      diagram: `[Call Stack]  ──(empties)──▶ 1. Drain ALL Microtasks (.then / await / queueMicrotask)
                                     │ (empty!)
                                     ▼
                             2. Repaint UI (if ready) & pick 1 Macrotask (setTimeout / click)`,
    },
    realWorldUseCases: [
      {
        title: 'Keeping React UI animations smooth during data work',
        scenario:
          'Processing 50,000 rows in one tight loop freezes the tab. Breaking heavy work into small chunks or running it in a Web Worker keeps the main thread free so clicks and spinners stay smooth.',
      },
      {
        title: 'Understanding why `setTimeout(..., 16)` can fire late',
        scenario:
          'A `setTimeout(..., 16)` timer means "wait AT LEAST 16ms before entering the queue"—if synchronous JS takes 200ms on the Call Stack, your timer runs at 200ms.',
      },
    ],
    commonMistakes: [
      {
        title: 'Thinking `setTimeout(fn, 0)` runs immediately or before Promises',
        brokenCode: `let ready = false;
setTimeout(() => { ready = true; }, 0);
console.log(ready); // Prints false!`,
        explanation:
          '`0ms` still puts the callback in the Macrotask Queue behind all current sync lines AND all microtasks.',
        fix: 'Put code that depends on the timer inside the callback (or `await` a wrapped Promise).',
      },
      {
        title: 'Queuing endless recursive microtasks',
        brokenCode: `function freeze() {
  Promise.resolve().then(freeze);
}
// Starves clicks and screen painting forever!`,
        explanation:
          'Because the Event Loop never leaves the Microtask Queue until it is empty, endless self-scheduling microtasks lock up the UI tab.',
        fix: 'Use `setTimeout` or `requestAnimationFrame` when breaking work across browser frames.',
      },
    ],
    whenToUse: [
      'Keep Call Stack work fast (<16ms per turn) so browsers hit smooth 60fps painting.',
      'Use `Promise` / `queueMicrotask` for tiny follow-up steps right after the current call finishes, and timers/`requestAnimationFrame` for visual frame updates.',
    ],
    whenToAvoid: [
      'Avoid giant synchronous CPU loops on the main thread or infinite microtask chains.',
      'Never rely on `setTimeout(fn, 100)` as an exact clock—expect small delays if the Call Stack gets busy.',
    ],
    thingsWorthRemembering: [
      'JS runs synchronous code first until the Call Stack is empty.',
      'Microtasks (`Promise`, `await`, `queueMicrotask`) ALWAYS finish before Macrotasks (`setTimeout`, click events).',
      'The `new Promise((resolve) => ...)` setup function itself runs synchronously—only `.then()` waits in the microtask queue.',
    ],
    furtherExperimentation: [
      {
        title: 'Step tick-by-tick in the Visual Event Loop Simulator',
        instruction:
          'Try both `Sync vs Microtask vs Timeout` and `async / await Resume` with Next/Play.',
        whatToWatch:
          'Watch the Microtask Queue turn green and empty BEFORE the Macrotask Queue item moves onto the Call Stack.',
      },
    ],
    relatedTopicIds: [
      'week-2/callbacks-promises-async-await',
      'week-2/promise-combinators',
      'week-1/call-stack',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: eventLoopQueuesQuestions,
};
