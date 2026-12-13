import {
  ABORT_RETRIES_TOPIC,
  CALLBACKS_PROMISES_ASYNC_TOPIC,
  EVENT_LOOP_QUEUES_TOPIC,
  PROMISE_COMBINATORS_TOPIC,
  RACE_DEDUP_PATTERNS_TOPIC,
} from '@/config/weeks/week-2';
import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_7: WeekDefinition = {
  id: 'stage-7',
  number: 7,
  slug: 'stage-7',
  stageLabel: 'Stage 7',
  title: 'Stage 7: Asynchronous JavaScript & Event Loop Internals',
  subtitle:
    'Progress naturally from synchronous Call Stack delegation and callback pyramids into Promises, Microtask vs. Host Task queues, `async/await` traps, combinators, retries/abort, race guards, and closure debouncing.',
  status: 'available',
  modules: [
    {
      id: 'js-async',
      code: 'Group 17',
      title: 'Event Loop, Promises, async/await & Resilience',
      description:
        'Understand host timers & callback pitfalls, ECMAScript Microtask Jobs vs. WHATWG Host Tasks, clean Promise/`async` control flow, combinators, cancellation, and debounce/throttle.',
      topics: [
        {
          id: 'js-async/sync-vs-async-callbacks-hell',
          weekSlug: 'js-async',
          moduleId: 'js-async',
          slug: 'sync-vs-async-callbacks-hell',
          title: 'Sync vs Host Async Callbacks, Error-First Convention & Promise Evolution',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'host-comparison',
          prerequisites: ['js-errors/built-in-errors-try-catch', 'week-1/call-stack'],
          publicationStatus: 'available',
          concepts: ['Sync vs Async', 'Host Timer Delegation', 'Error-First (err, data)', 'Inversion of Control'],
          shortProblem:
            'Expecting `setTimeout` callbacks to return results synchronously always gives `undefined`, while nesting error-first callbacks multiplies indentation and Inversion-of-Control risks.',
          internalMechanism:
            'Timers (`setTimeout`) and network callbacks execute via Host APIs after the synchronous Call Stack empties; Promises were standardized to replace risky untrusted callbacks with single-settlement `.then` chains.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Explain why synchronous lines execute before any `setTimeout(..., 0)` callback.',
            'Convert classic error-first `(err, data)` callbacks into clean Promises safely.',
          ],
          thingsToNotice: [
            {
              title: 'Always check `if (err) return;` BEFORE inspecting `data`',
              detail: 'Empty strings `""` or `0` can be valid `data` values when `err` is `null`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Trying to `return` an async timer value synchronously',
              brokenCode: `function load() { let v = null; setTimeout(() => { v = 1; }, 0); return v; } // Always null!`,
              explanation: '`return v` runs before the timer callback executes.',
              fix: 'Return a `Promise` or pass a continuation callback.',
            },
          ],
          challengeIds: [],
        },
        CALLBACKS_PROMISES_ASYNC_TOPIC,
        EVENT_LOOP_QUEUES_TOPIC,
        {
          id: 'js-async/async-await-and-traps',
          weekSlug: 'js-async',
          moduleId: 'js-async',
          slug: 'async-await-and-traps',
          title: '`async / await` Deep Dive: Waterfalls, `forEach` & `return await` in `try/catch`',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['week-2/callbacks-promises-async-await', 'week-2/event-loop-queues'],
          publicationStatus: 'available',
          concepts: ['Sync Entry Until First await', 'Promise Truthiness Trap', 'return await in try/catch', 'for...of vs forEach'],
          shortProblem:
            'Forgetting `await` makes `if (asyncCheck())` always true (`Promise` object!), `forEach(async ...)` finishes prematurely, and `try { return fn() }` misses rejected Promises.',
          internalMechanism:
            'An `async` function runs synchronously until its first `await`, suspends remaining lines onto the Microtask Queue, and wraps its final outcome in a `Promise`.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Spot and eliminate accidental sequential `await` waterfalls and `forEach(async ...)` bugs.',
            'Explain when `return await fn()` is necessary inside `try/catch`.',
          ],
          thingsToNotice: [
            {
              title: '`Boolean(Promise.resolve(false))` is ALWAYS `true`!',
              detail: 'Never inspect an unawaited async function call inside `if (...)`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Returning an unawaited Promise directly inside `try / catch`',
              brokenCode: `async function safe() { try { return fetchBad(); } catch { return null; } }`,
              explanation: '`try` exits before `fetchBad()` rejects, so `catch` never runs.',
              fix: 'Write `return await fetchBad();`.',
            },
          ],
          challengeIds: ['ch-js-async-await-fetch'],
        },
        PROMISE_COMBINATORS_TOPIC,
        ABORT_RETRIES_TOPIC,
        RACE_DEDUP_PATTERNS_TOPIC,
        {
          id: 'js-async/debounce-and-throttle',
          weekSlug: 'js-async',
          moduleId: 'js-async',
          slug: 'debounce-and-throttle',
          title: 'Debouncing & Throttling High-Frequency Events With Closures',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'engineering',
          prerequisites: ['week-1/closures-lexical-env', 'week-2/race-conditions-dedup-sequential-parallel'],
          publicationStatus: 'available',
          concepts: ['Trailing Debounce', 'Cooldown Throttle', 'Persistent timerId Closure', '.cancel() Cleanup'],
          shortProblem:
            'Re-creating `debounce()` inside an event listener spawns unrelated timers that never cancel previous keystrokes, while omitting `.cancel()` leaves orphaned timeouts running after views close.',
          internalMechanism:
            '`debounce` stores `let timerId` in an outer closure clearing previous host timers (`clearTimeout`) on burst triggers; `throttle` caps invocation frequency during continuous bursts.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Choose between debounce (search inputs after pause) and throttle (scroll/resize fixed cadence).',
            'Implement `debounce(fn, waitMs)` with shared closure `timerId`, `this`/args forwarding, and `.cancel()`.',
          ],
          thingsToNotice: [
            {
              title: 'Create the debounced wrapper ONCE outside the event callback',
              detail: 'Calling `debounce(...)` inside every `"input"` trigger allocates separate timers every keystroke.',
            },
          ],
          commonMistakes: [
            {
              title: 'Declaring `let timerId = null` inside the inner returned wrapper function',
              brokenCode: `function debounce(fn, ms) { return () => { let id = null; clearTimeout(id); id = setTimeout(fn, ms); }; }`,
              explanation: 'Every trigger creates a fresh `id = null`, cancelling zero earlier timers.',
              fix: 'Move `let timerId = null` up into `debounce(...)` outer scope.',
            },
          ],
          challengeIds: ['ch-js-debounce'],
        },
      ],
    },
  ],
};
