import type { TopicContentBundle } from '@/content/types';
import { eventLoopQueuesQuestions } from '@/content/week-2/module-e/questions/event-loop-queues';

export const eventLoopQueuesBundle: TopicContentBundle = {
  topicId: 'week-2/event-loop-queues',
  guide: {
    sectionHeadings: {
      intro: 'How One Thread Keeps Apps Smooth Without Freezing',
      internals: 'ECMAScript Jobs (Microtasks) vs Host Web API Task Queues',
      fitTitle: 'Smart Habits With Async Scheduling',
      avoidTitle: 'Patterns That Freeze Screens or Starve Clicks',
    },
    officialDefinition: {
      definition:
        'JavaScript executes synchronously on a single Call Stack; once that stack empties, the host **Event Loop** (WHATWG HTML / Node libuv) drains EVERY pending **ECMAScript Job** (Microtask Queue: Promise reactions and `queueMicrotask`) before advancing one **Host Task** (`setTimeout`, DOM click, I/O) and repainting the viewport.',
      simpleExplanation:
        'ECMAScript itself only runs synchronous frames plus Microtask Jobs; browsers and Node.js add Host Web APIs (`setTimeout`, `fetch`, DOM events) and the Event Loop scheduler so slow waiting happens in the background without freezing clicks or scrolling.',
      specOrigin: 'host-comparison',
      specNote:
        'Microtask Jobs are specified by ECMAScript (Hosts drain the queue); timers (`setTimeout`), DOM events, and `fetch` come from browser WHATWG / Node Host APIs.',
    },
    keyTerms: [
      {
        term: 'ECMAScript Microtask Queue (Jobs)',
        explanation:
          'Populated by `queueMicrotask(fn)`, `.then()`/`.catch()`/`.finally()`, and `await` continuations. Drains to ZERO items after every stack completion before any browser timer or paint.',
      },
      {
        term: 'Host Macrotask Queue & Web APIs',
        explanation:
          'Provided by browser/Node (`setTimeout`, user clicks, network I/O). Event Loop takes ONE task per turn, runs sync stack -> drains all microtasks -> repaints if scheduled.',
      },
    ],
    basicSyntax: {
      title: 'Sync Stack -> queueMicrotask (Microtask) -> setTimeout 0 (Host Task)',
      code: `console.log("1: Sync");
setTimeout(() => console.log("3: Host Timer"), 0);
queueMicrotask(() => console.log("2: Microtask Job"));
console.log("1b: Sync end");`,
      output: '1: Sync\n1b: Sync end\n2: Microtask Job\n3: Host Timer',
      parts: [
        { token: 'queueMicrotask(...)', meaning: 'Queues directly into the VIP Microtask queue (no Promise syntax needed yet!).' },
        { token: 'setTimeout(..., 0)', meaning: 'Hands off to Host Timer Web API; waits until ALL sync + microtasks drain.' },
      ],
    },
    problemSolved:
      'JavaScript runs on a single thread—it only executes one task at a time. If waiting on a 2-second timer or network reply froze that thread, buttons would lock up and scrolling would halt. Host Web APIs and the Event Loop exist so slow waiting happens outside the Call Stack while callbacks resume in strict priority order.',
    understanding: [
      'Synchronous code runs line by line on the **Call Stack** until it finishes. A slow `for` loop on the Call Stack blocks clicks and screen paints completely.',
      'Asynchronous work—like timers (`setTimeout`), button clicks, and `fetch()` calls—hands the waiting part over to the **browser or Node host environment** so the Call Stack stays free.',
      'When that waiting finishes, callbacks do NOT interrupt running code. They wait in prioritized queues until the Call Stack clears: first all **Microtask Jobs** (`queueMicrotask`, and later Promises/`await` covered in the next lessons), then one **Host Task** (`setTimeout`, DOM click) per turn.',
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
        title: 'Keeping browser UI animations smooth at 60fps during data work',
        scenario:
          'Processing 50,000 rows in one tight loop freezes the tab. Breaking heavy work into small timer chunks or running it in a Web Worker keeps the main thread free so clicks and animations stay smooth.',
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
    documentationLinks: [
      {
        label: 'WHATWG HTML Spec / MDN: Microtasks & Event Loop',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide',
        source: 'MDN',
        note: 'Exact queue ordering between ECMAScript Microtask Jobs and browser Task Queues.',
      },
    ],
    relatedTopicIds: [
      'week-2/callbacks-promises-async-await',
      'js-async/sync-vs-async-callbacks-hell',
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
