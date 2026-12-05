import type { TopicContentBundle } from '@/content/types';
import { garbageCollectionQuestions } from '@/content/week-1/module-b/questions/garbage-collection';

export const garbageCollectionBundle: TopicContentBundle = {
  topicId: 'week-1/garbage-collection',
  guide: {
    problemSolved:
      'Long-lived single-page apps (SPAs) like dashboards and editors run for hours without a page reload. Understanding how JavaScript decides which Heap objects stay alive and which get freed prevents subtle memory leaks that gradually slow down or crash user tabs.',
    understanding: [
      'You never call `free()` or `deleteMemory()` in JavaScript. Instead, the JS engine’s Garbage Collector (GC) automatically reclaims Heap objects that your running program can no longer reach.',
      'The core rule is **reachability**, not reference counting alone. The collector starts from a set of guaranteed live **Roots**—global variables, variables inside active Call Stack frames, and active browser timers/DOM listeners—and walks outward across every object pointer and closure environment.',
      'Anything reachable from those roots gets **Marked** as alive. Anything left unmarked—even two objects pointing to each other in a cycle—is **Unreachable** and eligible to be **Swept** away.',
    ],
    howItWorks: [
      'Modern engines like V8 use sophisticated generational Mark-and-Sweep collectors (most objects die young in the "Nursery", while long-lived objects promote to Old Space).',
      'Importantly, JavaScript gives user code **no synchronous API** to trigger garbage collection or observe exact sweep timing. That is why our Memory Visualizer computes **reachability** deterministically whenever references change or are cleared (`= null`), illustrating what becomes eligible for collection rather than forcing V8’s physical collector.',
    ],
    practicalExamples: [
      {
        title: 'Dropping one pointer leaves an object alive via a second pointer',
        context:
          'Setting `primary = null` only frees the outer container if `backup` still points to the nested object.',
        code: `let primary = { cache: { size: 128 } };
let backup = primary.cache;

primary = null; // Outer { cache } becomes unreachable, inner { size: 128 } stays alive!
console.log("Still reachable:", backup.size);

backup = null; // Now inner { size: 128 } becomes unreachable too`,
        output: 'Still reachable: 128',
        explanation:
          'Reachability follows live paths from roots. As long as `backup` holds `@obj_1`, `@obj_1` stays marked.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `let a = { inner: { v: 1 } };
let b = a.inner;
a = null;
b = null;`,
      steps: [
        {
          label: '1. Allocate both objects',
          detail: '`a` -> `@obj_2`, `@obj_2.inner` -> `@obj_1`. Both reachable.',
        },
        {
          label: '2. b = a.inner',
          detail: '`b` also points to `@obj_1` (2 references to `@obj_1`).',
        },
        {
          label: '3. a = null',
          detail:
            'Mark-and-Sweep from Global marks `b` -> `@obj_1`. `@obj_2` has no root path left -> Unreachable!',
        },
        {
          label: '4. b = null',
          detail: 'Now neither `@obj_1` nor `@obj_2` has any root path -> Both Unreachable.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Mark-and-Sweep traces from Roots: detached islands (even cyclic ones) turn unreachable.',
      diagram: `Roots (Global + Stack)        Marked (Alive)             Unmarked (Sweepable)
  b ─────────────────────▶   @obj_1 { size: 128 }       @obj_2 { cache: @obj_1 }
                                                        (no root points to @obj_2)`,
    },
    realWorldUseCases: [
      {
        title: 'Cleaning up subscriptions, intervals, and event listeners in React `useEffect`',
        scenario:
          'If you register `window.addEventListener("resize", handler)` or `setInterval(...)` inside a component and forget the cleanup `return () => ...`, the browser’s event registry acts as a Root keeping your handler closure—and every DOM node or large array inside that component—alive in memory after unmount.',
      },
      {
        title: 'Using `WeakMap` for object-keyed caches',
        scenario:
          'Storing metadata in a regular `Map` keyed by objects creates strong references preventing GC even after callers discard those objects. `WeakMap` holds weak key references so entries clear automatically once no other root reaches the key.',
      },
    ],
    commonMistakes: [
      {
        title: 'Storing unbounded logs or user entries in a module-level array',
        brokenCode: `const requestHistory = []; // Module root grows forever!
export function trackEvent(payload) {
  requestHistory.push(payload);
}`,
        explanation:
          'Because `requestHistory` lives in module scope, it remains a live Root for the entire session or server uptime—causing a steady memory leak.',
        fix: 'Bound caches with a maximum size (LRU/ring buffer) or clear obsolete entries explicitly.',
      },
    ],
    whenToUse: [
      'Release heavy references (`ref.current = null`, `clearInterval`, `removeEventListener`, `AbortController.abort()`) in React cleanup callbacks.',
    ],
    whenToAvoid: [
      'Do not manually null out tiny local variables inside short-lived functions—they automatically become unreachable the instant the function frame pops off the Call Stack.',
    ],
    thingsWorthRemembering: [
      'GC uses reachability from Roots (Global, Call Stack, active callbacks/DOM hooks)—circular references alone do NOT leak.',
      'A closure keeps its captured Lexical Environment reachable as long as the inner function itself is reachable.',
      'JavaScript engines control exact GC timing; simulators model reachability semantics, not manual collection.',
    ],
    furtherExperimentation: [
      {
        title: 'Drop references one by one with Mark-and-Sweep Highlighting',
        instruction:
          'Step through `Garbage Collection: Reachability & Mark-and-Sweep` and watch the Marked vs Unreachable counters update.',
        whatToWatch:
          'Notice how dropping `primary = null` turns only the outer box red/dashed while `backup` protects the inner cache.',
      },
    ],
    relatedTopicIds: [
      'week-1/object-references-mutation',
      'week-1/closures-lexical-env',
      'week-1/deep-copy-structured-clone',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: garbageCollectionQuestions,
};
