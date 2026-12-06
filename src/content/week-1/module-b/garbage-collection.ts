import type { TopicContentBundle } from '@/content/types';
import { garbageCollectionQuestions } from '@/content/week-1/module-b/questions/garbage-collection';

export const garbageCollectionBundle: TopicContentBundle = {
  topicId: 'week-1/garbage-collection',
  guide: {
    sectionHeadings: {
      intro: 'How JavaScript Automatically Frees Unused Memory',
      internals: 'How Mark-and-Sweep Finds Unreachable Objects',
      fitTitle: 'Good Habits to Prevent Memory Leaks',
      avoidTitle: 'Unnecessary Manual Memory Tricks',
    },
    problemSolved:
      'Modern web apps run for hours inside one tab without reloading. If objects stayed in memory forever, tabs would quickly slow down and crash. Automatic garbage collection exists so JavaScript can safely clean up forgotten objects on its own.',
    understanding: [
      'You never need to delete objects by hand in JavaScript. Instead, the Garbage Collector frees objects once your running code has no path left to reach them.',
      'The collector starts from live entry points called Roots—global variables, variables inside running functions, active timers, and DOM listeners—and walks through every pointer and closure.',
      'Any object reachable from a root gets marked as alive. Anything unreachable—even two objects pointing to each other in a closed loop—is cleaned up automatically.',
    ],
    howItWorks: [
      'Engines like V8 use a system called Mark-and-Sweep. Fresh short-lived objects stay in a fast young space and clear quickly, while long-lived objects move to older memory regions.',
      'JavaScript gives code no manual command to force garbage collection right now. Our Memory Visualizer tracks live reachability paths step by step whenever you drop references (`= null`) so you can see exactly when memory becomes ready to free.',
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
      'Always clear timers (`clearInterval`), remove event listeners, abort fetches, and empty large caches in React cleanup functions (`return () => ...`).',
    ],
    whenToAvoid: [
      'Do not set small local variables to `null` inside short helper functions—they already clear naturally as soon as the function returns.',
    ],
    thingsWorthRemembering: [
      'Cleanup is based on reachability from Roots, so circular objects still clear cleanly when disconnected from Roots.',
      'Closures keep their captured outer variables alive as long as the inner function is kept.',
      'JavaScript manages exact cleanup timing internally.',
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
