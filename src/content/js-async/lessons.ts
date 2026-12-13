import type { TopicContentBundle } from '@/content/types';
import { jsAsyncQuestions } from '@/content/js-async/questions';

export const JS_ASYNC_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-async/sync-vs-async-callbacks-hell',
    guide: {
      sectionHeadings: {
        intro: 'Why Async Scheduling Exists & How We Moved Beyond Callback Pyramids',
        internals: 'Host Timers, Cannot-Sync-Return Timing & Error-First `(err, data)` Patterns',
      },
      officialDefinition: {
        definition:
          'Synchronous JavaScript runs uninterrupted top-to-bottom on the Call Stack; asynchronous operations delegate waiting (timers via `setTimeout`, network/file I/O) to the **host environment** (Browser Web APIs or Node libuv), queuing continuation callbacks for later execution—historically via nested error-first `(err, data)` callbacks before Promises solved Inversion of Control.',
        simpleExplanation:
          'Imagine calling a slow server and pausing the whole browser button UI for 2 seconds—nothing could scroll or click! JavaScript offloads waiting to the browser/Node host and resumes via callbacks (or modern Promises), which cannot return synchronously on line 1.',
        specOrigin: 'host-comparison',
        specNote:
          '`setTimeout`, DOM events, and `fetch` come from Browser/Node host APIs; ECMAScript specifies synchronous execution and Promises.',
      },
      keyTerms: [
        {
          term: 'Non-Blocking Host Delegation',
          explanation:
            '`setTimeout(cb, 0)` hands scheduling to the host and IMMEDIATELY continues running subsequent synchronous lines before `cb` can execute.',
        },
        {
          term: 'Inversion of Control',
          explanation:
            'Passing your callback into external logic risks calling your continuation zero times or twice—a core flaw Promises eliminate via single immutable settlement.',
        },
      ],
      basicSyntax: {
        title: 'Wrapping Error-First `(err, data)` Callbacks Safely Into a Promise',
        code: `function fetchAsync(id, cb) {
  setTimeout(() => (id > 0 ? cb(null, "User#" + id) : cb(new Error("Invalid id"))), 5);
}

const fetchUserPromise = (id) =>
  new Promise((resolve, reject) => {
    fetchAsync(id, (err, data) => (err ? reject(err) : resolve(data)));
  });

fetchUserPromise(7).then((u) => console.log(u));`,
        output: 'User#7',
        parts: [
          { token: '(err, data) => ...', meaning: 'Node error-first convention checks `if (err)` BEFORE accessing `data`.' },
          { token: 'new Promise((resolve, reject) => ...)', meaning: 'Upgrades callback code to chainable `.then()`/`await`.' },
        ],
      },
      problemSolved:
        'Trying to `return result` directly out of a `setTimeout` callback always yields `undefined` prematurely, while chaining 4 nested callbacks turns error checking into unreadable sideways pyramids.',
      understanding: [
        '**Why `return` inside `setTimeout` misses the caller:** The outer function finishes synchronously at ~0ms long before the timer callback fires later on an empty Call Stack.',
        '**Always check `if (err) return` first in error-first callbacks:** Never check `!data` alone—an empty string `""` or `0` can be valid data when `err === null`!',
      ],
      howItWorks: [
        'Registering a callback transfers completion triggering to the host platform; once I/O or timer expires, the host places that callback in a Task Queue for the Event Loop to execute safely after the current Call Stack clears.',
      ],
      practicalExamples: [
        {
          title: 'Seeing why sequential sync lines always beat even `0ms` host timers',
          level: 'syntax',
          context:
            'Trace synchronous vs queued execution order in plain JavaScript.',
          code: `console.log("1. Sync line one");
setTimeout(() => console.log("3. Timer after stack empties"), 0);
console.log("2. Sync line two");`,
          output: '1. Sync line one\n2. Sync line two\n3. Timer after stack empties',
          explanation:
            'Even with `0ms`, `setTimeout` waits until the entire synchronous script exits the Call Stack.',
        },
      ],
      commonMistakes: [
        {
          title: 'Expecting a function wrapping `setTimeout` to return async data synchronously',
          brokenCode: `function readToken() {
  let token = null;
  setTimeout(() => { token = "abc"; }, 10);
  return token; // Always returns null synchronously!
}`,
          explanation: '`return token` runs right away at 0ms before the 10ms callback executes.',
          fix: 'Return a `Promise` (or pass a callback) so consumers receive the value once resolved.',
          fixedCode: `function readToken() {
  return new Promise((resolve) => setTimeout(() => resolve("abc"), 10));
}
readToken().then((t) => console.log("Token:", t));`,
          whyFixWorks: 'Caller awaits `.then()` / `await` cleanly when the timer resolves.',
        },
      ],
      thingsWorthRemembering: [
        'Async results CANNOT return synchronously from the enclosing function — use Promises or callbacks.',
        'Promises replaced callback pyramids to guarantee single settlement and unified `.catch` handling.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Introducing Asynchronous JavaScript',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing',
          source: 'MDN',
          note: 'Why non-blocking async APIs exist, callback nesting, and Promise evolution.',
        },
      ],
      relatedTopicIds: [
        'week-2/callbacks-promises-async-await',
        'week-2/event-loop-queues',
      ],
    },
    questions: jsAsyncQuestions.filter(
      (q) => q.topicId === 'js-async/sync-vs-async-callbacks-hell'
    ),
  },
  {
    topicId: 'js-async/async-await-and-traps',
    guide: {
      sectionHeadings: {
        intro: 'Writing Clean `async / await` Without Waterfalls or Silent Traps',
        internals: 'Synchronous Entry Until First `await`, `return await` in `try/catch` & Loop Mistakes',
      },
      officialDefinition: {
        definition:
          'An `async function` ALWAYS returns a `Promise` wrapping its returned or thrown completion: execution runs synchronously up to the first `await` operand, suspends the rest of the function onto the Microtask Queue until the awaited Promise settles, and forwards exceptions cleanly into enclosing `try / catch` blocks.',
        simpleExplanation:
          '`async / await` reads like flat top-to-bottom synchronous code, yet traps like `await` inside `.forEach`, `await` in sequential `for` loops, and forgetting `await` inside `try { return fetch() }` catch many developers off guard.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`return await` Inside `try/catch`',
          explanation:
            'Writing `return promise` skips `catch (err)` because the `try` frame exits immediately; `return await promise` keeps execution paused inside `try` so rejections catch locally!',
        },
        {
          term: 'Loop Waterfall vs `Promise.all`',
          explanation:
            'Awaiting independent items inside `for...of` serializes latency ($N \\times t$); map into Promises and `await Promise.all(...)` unless strict sequential ordering is required.',
        },
      ],
      basicSyntax: {
        title: 'Fixing `try { return await }` & Parallel `Promise.all` Over Arrays',
        code: `async function safeFetchJson(loader) {
  try {
    return await loader(); // Keeps try/catch active until settled!
  } catch (err) {
    return { fallback: true, reason: err.message };
  }
}

safeFetchJson(() => Promise.reject(new Error("Offline"))).then(console.log);`,
        output: '{ fallback: true, reason: "Offline" }',
        parts: [
          { token: 'return await loader()', meaning: 'Awaits rejection INSIDE `try` so `catch` runs cleanly.' },
          { token: 'async function', meaning: 'Always returns a Promise—never check `if (asyncCheck())` without `await`!' },
        ],
      },
      problemSolved:
        'Unawaited `asyncCheck()` conditions evaluate truthy (`Promise` object!), `forEach(async ...)` returns before items finish saving, and sequential `await` loops turn 10 fast API reads into a sluggish 2-second waterfall.',
      understanding: [
        '**Remember: `Promise` objects are ALWAYS truthy!** `if (checkAuth())` WITHOUT `await` passes every single time even when `checkAuth()` resolved to `false`!',
        '**Execution before the first `await` is 100% synchronous:** Only once execution hits `await` does control return to the caller and schedule the remainder as a Microtask continuation.',
      ],
      howItWorks: [
        'Engines compile `async/await` similarly to suspended coroutine/generator frames registered onto `.then(resume, throwBack)` Microtask Jobs on the ECMAScript Job Queue.',
      ],
      practicalExamples: [
        {
          title: 'Sequential dependencies followed by concurrent fan-out',
          level: 'engineering',
          context:
            'Fetch `session` first (needed for `userId`), then load independent widgets concurrently.',
          code: `async function loadScreen(getSession, getFeed, getBadges) {
  const session = await getSession(); // required dependency first
  const [feed, badges] = await Promise.all([
    getFeed(session.userId),
    getBadges(session.userId),
  ]);
  return { session, feed, badges };
}

loadScreen(
  async () => ({ userId: "u7" }),
  async (id) => ["post:" + id],
  async (id) => ["badge:" + id]
).then(console.log);`,
          output: '{ session: { userId: "u7" }, feed: [ "post:u7" ], badges: [ "badge:u7" ] }',
          explanation:
            'Respects genuine dependency ordering without stacking `getFeed` and `getBadges` end-to-end.',
        },
      ],
      commonMistakes: [
        {
          title: 'Writing `forEach(async ...)` expecting the function to wait for all iterations',
          brokenCode: `async function save(ids, write) {
  ids.forEach(async (id) => { await write(id); });
  return "done"; // Returns BEFORE any write() finishes!
}`,
          explanation: '`forEach` discards returned Promises without pausing.',
          fix: 'Use `for (const id of ids) await write(id);` (sequential) or `await Promise.all(ids.map(write))` (parallel).',
          fixedCode: `async function save(ids, write) {
  await Promise.all(ids.map((id) => write(id)));
  return "done";
}`,
          whyFixWorks: '`Promise.all` actually waits for every mapped `write(id)` Promise before returning `"done"`.',
        },
      ],
      thingsWorthRemembering: [
        'Always `await` boolean/value-returning `async` functions—never evaluate raw `Promise` objects in `if` checks.',
        'Inside `try/catch`, write `return await fn()` so rejections don’t bypass `catch`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: async function & await Operator',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function',
          source: 'MDN',
          note: 'Execution flow before/after await, microtask resumption, and try/catch propagation.',
        },
      ],
      relatedTopicIds: [
        'week-2/callbacks-promises-async-await',
        'week-2/promise-combinators',
      ],
    },
    questions: jsAsyncQuestions.filter(
      (q) => q.topicId === 'js-async/async-await-and-traps'
    ),
  },
  {
    topicId: 'js-async/debounce-and-throttle',
    guide: {
      sectionHeadings: {
        intro: 'Controlling Rapid Events With Closure-Backed Debounce & Throttle',
        internals: 'Trailing Wait Resets (`clearTimeout`), Steady Intervals & `.cancel()` Cleanup',
      },
      officialDefinition: {
        definition:
          '**Debouncing** wraps a handler in a shared closure timeout so repeated rapid invocations reset the timer until `waitMs` of quiet elapses; **throttling** rate-limits continuous event bursts so the wrapped callback executes at most once per `intervalMs` window.',
        simpleExplanation:
          'Users type fast, drag sliders, and scroll at 120 events/sec. **Debounce** waits until the user pauses typing before searching; **Throttle** caps scroll/resize work to once every e.g. 100ms while motion continues.',
        specOrigin: 'engineering',
      },
      keyTerms: [
        {
          term: 'Trailing Debounce (`clearTimeout` + `setTimeout`)',
          explanation:
            'Every call cancels the pending `timerId` held in outer closure scope and schedules a fresh timeout carrying the newest arguments.',
        },
        {
          term: 'Throttle Cadence Cap & `.cancel()` Teardown',
          explanation:
            'Throttle guarantees bounded spacing during sustained bursts; exposing `.cancel()` clears pending timeouts cleanly on navigation or modal close.',
        },
      ],
      basicSyntax: {
        title: 'Production Debounce Helper With `.cancel()` Teardown',
        code: `function debounce(fn, waitMs) {
  let timerId = null;

  function debounced(...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(this, args);
    }, waitMs);
  }

  debounced.cancel = () => {
    clearTimeout(timerId);
    timerId = null;
  };
  return debounced;
}

const search = debounce((q) => console.log("Fetch:", q), 20);
search("j"); search("js");`,
        output: 'Logs "Fetch: js" exactly once after 20ms quiet',
        parts: [
          { token: 'let timerId = null', meaning: 'Sits OUTSIDE `debounced` so repeated triggers share & cancel one timer.' },
          { token: 'debounced.cancel', meaning: 'Clears lingering timer cleanly when closing views.' },
        ],
      },
      problemSolved:
        'Firing API search queries on every keystroke triggers race conditions and server load; instantiating `debounce()` freshly inside event listeners creates orphaned timers that never cancel each other.',
      understanding: [
        '**Instantiate ONCE outside handlers:** `const run = debounce(search, 300); input.addEventListener("input", run);` works because all keystrokes hit the SAME shared closure `timerId`!',
        '**Throttle complements RAF / timers:** When sampling mousemove/scroll continuously without waiting for the user to stop moving completely, throttle ensures steady updates.',
      ],
      howItWorks: [
        'Every `debounced(args)` call checks outer `timerId`: `clearTimeout(timerId)` cancels the earlier browser/Node host timer callback before enqueueing the updated timer via `setTimeout`.',
      ],
      practicalExamples: [
        {
          title: 'Simple leading/cooldown throttle helper for continuous scroll metrics',
          level: 'practical',
          context:
            'Limit scroll tracking updates to once per 100ms window using timestamps in a closure.',
          code: `function throttle(fn, intervalMs) {
  let lastRunAt = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastRunAt >= intervalMs) {
      lastRunAt = now;
      return fn.apply(this, args);
    }
  };
}

const logScroll = throttle((y) => console.log("Scroll Y:", y), 50);
logScroll(10); // Runs immediately
logScroll(25); // Skipped within 50ms!`,
          output: 'Scroll Y: 10',
          explanation:
            'Comparing `Date.now() - lastRunAt >= intervalMs` lets the leading edge execute immediately while dropping excess calls within the cooldown window.',
        },
      ],
      commonMistakes: [
        {
          title: 'Calling `debounce(fn, 300)(value)` inline inside an event listener',
          brokenCode: `input.addEventListener("input", (e) => {
  debounce(searchApi, 300)(e.target.value); // Fresh timer closure EVERY keystroke!
});`,
          explanation: 'Each `"input"` event allocates a separate `debounce` instance with its own unrelated `timerId`, so ZERO previous timers are cancelled!',
          fix: 'Create `const onSearch = debounce(searchApi, 300);` ONCE outside the listener.',
          fixedCode: `const onSearch = debounce(searchApi, 300);
// input.addEventListener("input", (e) => onSearch(e.target.value));`,
          whyFixWorks: 'Every input event reuses the exact same `timerId` closure variable.',
        },
      ],
      thingsWorthRemembering: [
        'Use **debounce** for burst settling (search boxes, auto-save drafts); use **throttle** for steady periodic limits (scroll, resize, telemetry).',
        'Always attach `.cancel()` and keep `debounce(...)` instantiation outside rapid event loops.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: setTimeout() & clearTimeout() Host Scheduling',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout',
          source: 'MDN',
          note: 'Timer cancellation handles and host delay scheduling.',
        },
      ],
      relatedTopicIds: [
        'week-1/closures-lexical-env',
        'week-2/race-conditions-dedup-sequential-parallel',
      ],
    },
    questions: jsAsyncQuestions.filter(
      (q) => q.topicId === 'js-async/debounce-and-throttle'
    ),
  },
];
