import type { PracticeQuestion } from '@/content/types';

export const abortTimeoutsConcurrencyRetriesQuestions: PracticeQuestion[] = [
  {
    id: 'w2-res-q1',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'abort-controller-purpose',
    learningObjective: 'Know how AbortController and AbortSignal cancel ongoing work',
    prompt:
      'What are the two parts of the standard Web API cancellation tool `new AbortController()`, and how do they work together?',
    explanation:
      'You pass `controller.signal` into `fetch()` or timers so they listen for cancellation, while calling `controller.abort()` triggers abort across everything observing that `AbortSignal`.',
    hints: ['One part is handed to the async task (`signal`), and one part stays with the caller (`abort()`).'],
    options: [
      '`controller.signal` is passed to tasks to watch; calling `controller.abort()` triggers cancellation',
      '`controller.stop()` closes the browser tab completely',
      '`controller.pause()` freezes timers and resumes them later automatically',
      '`AbortController` automatically retries failed network requests',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: pass `controller.signal` in, call `controller.abort()` when shutting down or cancelling.',
      '`AbortController` cancels just the async operations listening to its signal.',
      'Cancellation is one-way—once aborted, `signal.aborted` stays `true`.',
      'Retries require explicit retry logic; `AbortController` stops ongoing tasks.',
    ],
  },
  {
    id: 'w2-res-q2',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'timeout-vs-abort',
    learningObjective: 'Know why real fetch timeouts should abort the request, not only ignore the response',
    prompt:
      'Why is aborting a slow request with `AbortController` better than using `Promise.race` alone without aborting?',
    explanation:
      'With `Promise.race` alone, your UI moves on after timing out while the browser STILL keeps the slow network connection open in the background. `AbortController` actually closes the request!',
    hints: ['Compare stopping the underlying network request vs only ignoring its Promise.'],
    options: [
      '`AbortController` closes the underlying request right away so bandwidth and server work stop',
      '`Promise.race` causes syntax errors when paired with `fetch()`',
      '`AbortController` clears user cookies automatically',
      '`Promise.race` never handles timeouts for `fetch`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: cancelling with `controller.abort()` frees the connection and stops further response processing.',
      '`Promise.race` is valid syntax, it just leaves orphaned background work running.',
      'Aborting only stops the targeted request/operation.',
      '`Promise.race` works for deadlines, though pairing with `AbortController` cleans up the real task too.',
    ],
  },
  {
    id: 'w2-res-q3',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'exponential-backoff-meaning',
    learningObjective: 'Understand why exponential backoff doubles wait gaps instead of retrying immediately',
    prompt:
      'Why do retry helpers wait longer after each failed try (for example 200ms, then 400ms, then 800ms) instead of retrying immediately at 0ms?',
    explanation:
      'If 10,000 users fail on a struggling server and retry immediately in a tight loop, they make the outage worse! Doubling wait times (exponential backoff) gives the server breathing room to recover.',
    hints: ['Think about a crowded server trying to catch up during a small outage.'],
    options: [
      'Waiting longer each time gives a struggling server time to recover instead of flooding it',
      'JavaScript bans calling `fetch` twice inside 100ms',
      'Doubling delays automatically fixes 404 Not Found typos',
      'Retrying faster uses more RAM on the GPU',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: exponential backoff protects overloaded servers from retry storms.',
      'No built-in ban exists; backoff is defensive engineering design.',
      'Permanent 404/400 client errors should NEVER be retried—only temporary 5xx/network glitches.',
      'Network load on servers/APIs is the main concern.',
    ],
  },
  {
    id: 'w2-res-q4',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'concurrency-limit-pool',
    learningObjective: 'Understand why concurrency caps (worker pools) outperform firing 500 promises at once',
    prompt:
      'You need to upload 100 photos cleanly. Why run a worker pool with concurrency limit `3` instead of `Promise.all(photos.map(upload))`?',
    explanation:
      'Running 3 uploads at a time keeps bandwidth smooth, prevents hitting API rate limits (`429`), and avoids crashing low-memory devices while still staying much faster than doing 1 at a time.',
    hints: ['Compare `1 at a time`, `3 at a time`, and `all 100 at once`.'],
    options: [
      'Limits open uploads to 3 at a time so rate limits (`429`) and memory usage stay safe',
      'Forces uploads to happen synchronously without Promises',
      '`Promise.all` breaks whenever more than 10 items are passed',
      'Uploads run faster sequentially (1 at a time) than 3 at a time',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: bounded concurrency gives fast throughput without crashing connections or hitting rate limits.',
      'Worker pools stay cleanly async with Promises.',
      '`Promise.all` accepts any number of items, it just starts them all simultaneously.',
      'Running 3 at a time finishes ~3x faster than 1 at a time.',
    ],
  },
  {
    id: 'w2-res-q5',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'never-retry-400-or-abort',
    learningObjective: 'Know which failures should NOT be retried (AbortError, 400 Bad Request, 401/404)',
    prompt:
      'Which failure should your retry loop STOP on right away instead of retrying 3 more times?',
    explanation:
      'Never retry user cancellations (`AbortError`) or permanent client mistakes (`400 Bad Request`, `401 Unauthorized`, `404 Not Found`)—those will just fail the exact same way every try!',
    hints: ['Compare a temporary `503 Server Busy` glitch against `400 Invalid Email` or `AbortError`.'],
    options: [
      '`AbortError` (cancelled by user) or `400 Bad Request` / `404 Not Found`',
      'Temporary `503 Service Unavailable`',
      'Temporary network timeout while server restarts',
      'Brief `429 Too Many Requests` after waiting for Retry-After',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: cancelled tasks and permanent validation/auth errors will not magically pass on retry 2.',
      'Transient `503` glitches often succeed after brief backoff.',
      'Transient timeouts are classic retry candidates.',
      'Waiting safely and retrying `429` is valid with backoff.',
    ],
  },
  {
    id: 'w2-res-q6',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'scenario',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'view-teardown-abort-cleanup',
    learningObjective: 'Cancel pending fetches inside view/tab teardown cleanup when navigating away or changing IDs',
    prompt:
      'A user view controller loads `/api/users/${id}` inside an async helper. The user clicks a Back link before the response finishes. What should your view teardown handler do?',
    explanation:
      'Calling `controller.abort()` during view teardown cancels the outgoing `fetch` cleanly the instant the user leaves or selects a new ID.',
    hints: ['Think about stopping wasted network traffic and preventing stale writes after the view closes.'],
    options: [
      'Create an `AbortController`, pass `controller.signal` to `fetch`, and call `controller.abort()` in teardown cleanup',
      'Do nothing—let every old response update the closed screen anyway',
      'Call `window.location.reload()` in cleanup',
      'Block navigation until the `fetch` completes',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: aborting during cleanup prevents wasted bandwidth and stale UI updates.',
      'Updating DOM/state for stale IDs causes flickering.',
      'Reloading destroys fast client-side navigation.',
      'Users expect instant navigation.',
    ],
  },
  {
    id: 'w2-res-q7',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'jitter-thundering-herd',
    learningObjective: 'Understand why random jitter is added on top of exponential backoff',
    prompt:
      'At 12:00:00, 5,000 browsers fail to reach your API during a 1-second blip. All 5,000 schedule retries at 200ms, 400ms, and 800ms. Why do production retries add tiny random **jitter** (`delay + Math.random() * 100`)?',
    explanation:
      'Without jitter, all 5,000 browsers still retry at the EXACT same instant (`400ms`), hitting the server in synchronized waves! Adding small random jitter spreads those retries smoothly over time.',
    hints: ['Think about 5,000 alarms ringing at the exact same millisecond vs spread out slightly.'],
    options: [
      'To spread out clients so 5,000 users do not hit the server in synchronized spikes',
      'To make timers run completely synchronously',
      'Because `setTimeout` throws errors on even numbers',
      'To turn `500` errors into `200` automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: jitter breaks up synchronized retry waves ("thundering herd").',
      'Timers remain async.',
      '`setTimeout` accepts any integer.',
      'Jitter spreads retry load fairly.',
    ],
  },
  {
    id: 'w2-res-q8',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'abort-signal-state',
    learningObjective: 'Check signal.aborted and listener trigger on controller.abort()',
    prompt: 'What gets logged when `controller.abort("done")` runs?',
    codeSnippet: `const controller = new AbortController();
let log = "init";
controller.signal.addEventListener("abort", () => {
  log = "cancelled:" + controller.signal.reason;
});
console.log("before:", controller.signal.aborted);
controller.abort("done");
console.log("after:", controller.signal.aborted, log);`,
    explanation:
      'Before `abort()`, `signal.aborted` is `false`. Calling `controller.abort("done")` synchronously updates `signal.aborted` to `true`, sets `.reason` to `"done"`, and runs `"abort"` listeners right away.',
    hints: ['Notice the `"abort"` listener fires right when `.abort()` is called!'],
    options: [
      'before: false | after: true cancelled:done',
      'before: false | after: true init',
      'before: true | after: true init',
      'Throws TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `abort()` sets `signal.aborted = true`, `reason = "done"`, and runs the `"abort"` handler immediately.',
      'Listeners attached before `abort()` run synchronously when `abort()` fires.',
      '`aborted` starts as `false`.',
      'Standard `AbortController` runs cleanly.',
    ],
    executionSequence: [
      '`before:` prints `false`.',
      '`controller.abort("done")` sets `aborted = true` and runs listener (`log = "cancelled:done"`).',
      '`after:` prints `true cancelled:done`.',
    ],
  },
  {
    id: 'w2-res-q9',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'backoff-delay-math',
    learningObjective: 'Calculate wait gaps in baseMs * 2^(attempt - 1) backoff',
    prompt: 'What exact wait delays does this backoff helper print?',
    codeSnippet: `const delays = [];
for (let attempt = 1; attempt <= 3; attempt++) {
  delays.push(100 * Math.pow(2, attempt - 1));
}
console.log(delays.join(" -> "));`,
    explanation:
      'For attempts 1, 2, 3: `100 * 2^0 = 100`, `100 * 2^1 = 200`, `100 * 2^2 = 400`.',
    hints: ['Remember `Math.pow(2, 0)` equals `1`.'],
    options: [
      '100 -> 200 -> 400',
      '100 -> 300 -> 900',
      '200 -> 400 -> 800',
      '100 -> 100 -> 100',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: wait doubles on each retry (`100ms`, `200ms`, `400ms`).',
      'Powers of 2 double cleanly, not multiply by 3.',
      'Attempt 1 starts at `100 * 2^0 = 100`.',
      'Fixed delay does not grow exponentially.',
    ],
    executionSequence: [
      'Attempt 1 -> `100`.',
      'Attempt 2 -> `200`.',
      'Attempt 3 -> `400`.',
    ],
  },
  {
    id: 'w2-res-q10',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'retry-succeeds-on-second-try',
    learningObjective: 'Trace async retry wrapper returning early once an attempt succeeds',
    prompt: 'What does `withRetry(flaky, 2)` print?',
    codeSnippet: `let tries = 0;
async function flaky() {
  tries++;
  if (tries < 2) throw new Error("blip");
  return "ok:" + tries;
}
async function withRetry(fn, maxRetries) {
  for (let i = 0; i <= maxRetries; i++) {
    try { return await fn(); }
    catch (err) { if (i === maxRetries) throw err; }
  }
}
withRetry(flaky, 2).then((v) => console.log(v));`,
    explanation:
      '`i = 0` throws `"blip"` (catches and loops). `i = 1` runs `flaky()`, `tries` reaches `2`, and it returns `"ok:2"` right away without a 3rd try.',
    hints: ['Check how many times `flaky` runs before `tries < 2` becomes false.'],
    options: ['ok:2', 'ok:1', 'ok:3', 'Throws Error: blip'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: attempt 1 fails (`tries = 1`), attempt 2 succeeds (`"ok:2"`).',
      'First call throws `"blip"`.',
      'Retry stops immediately once `fn()` returns cleanly.',
      '`maxRetries = 2` allows up to 3 attempts total.',
    ],
    executionSequence: [
      'Loop `i = 0`: `tries = 1` throws `"blip"`.',
      'Loop `i = 1`: `tries = 2` succeeds -> returns `"ok:2"`.',
    ],
  },
  {
    id: 'w2-res-q11',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'concurrency-max-active',
    learningObjective: 'Verify bounded pool executes items without exceeding maxConcurrency',
    prompt: 'How many workers reach `active` at once in a 2-worker pool processing 4 items?',
    codeSnippet: `async function pool2(items, fn) {
  let idx = 0, active = 0, peak = 0;
  async function worker() {
    while (idx < items.length) {
      const item = items[idx++];
      active++; peak = Math.max(peak, active);
      await fn(item);
      active--;
    }
  }
  await Promise.all([worker(), worker()]);
  return peak;
}
pool2([1, 2, 3, 4], (x) => new Promise((r) => setTimeout(() => r(x), 10)))
  .then((p) => console.log("peak:", p));`,
    explanation:
      'Only 2 `worker()` loops run simultaneously (`[worker(), worker()]`), so `active` reaches a peak of `2` regardless of whether there are 4 or 400 items.',
    hints: ['Count how many `worker()` coroutines start inside `Promise.all`.'],
    options: ['peak: 2', 'peak: 4', 'peak: 1', 'peak: 0'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: 2 workers run at once, keeping peak concurrency capped cleanly at `2`.',
      'All 4 items finish in 2 waves of 2, never 4 at once.',
      'Both workers start immediately.',
      '`active++` sets `active` up to `2`.',
    ],
    executionSequence: [
      '2 `worker()` calls start and claim item 0 and item 1 (`peak = 2`).',
      'As each finishes, the same worker grabs item 2 and item 3.',
      'Logs `"peak: 2"`.',
    ],
  },
  {
    id: 'w2-res-q12',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'reused-aborted-controller',
    learningObjective: 'Spot reusing an already-aborted AbortController for a new request',
    prompt:
      'After clicking Cancel once (`controller.abort()`), why do ALL future clicks to `loadData()` fail immediately before even calling the API?',
    codeSnippet: `const controller = new AbortController(); // Reused forever!
function cancel() { controller.abort(); }
async function loadData(fetcher) {
  return fetcher({ signal: controller.signal });
}`,
    explanation:
      'Once `controller.abort()` fires, its `signal.aborted` stays `true` permanently! You MUST create a fresh `new AbortController()` for each new request.',
    hints: ['Can an already-aborted `AbortController` be un-aborted?'],
    options: [
      'An `AbortController` cannot be reset—create a fresh `new AbortController()` for each new request',
      '`AbortController` blocks `fetch()` globally on the whole tab forever',
      '`async` functions ignore signals after the first error',
      'Only `window.resetController()` clears signals',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: create a brand-new `AbortController` whenever starting a fresh request.',
      'Only that single controller’s `signal` stays aborted.',
      'New signals work cleanly.',
      'No reset method exists—always allocate `new AbortController()`.',
    ],
  },
  {
    id: 'w2-res-q13',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-retry-already-aborted',
    learningObjective: 'Stop retry loop right away if AbortSignal is already aborted or aborts mid-retry',
    prompt:
      '`retryFetch(taskFn, retries, signal)` currently ignores `signal` and keeps retrying even after `signal.aborted === true`! Fix `retryFetch` so if `signal?.aborted` is true (either at start or after a failed attempt), it throws an Error immediately instead of retrying again.',
    codeSnippet: `async function retryFetch(taskFn, retries, signal) {
  for (let i = 0; i <= retries; i++) {
    try {
      return await taskFn(signal);
    } catch (err) {
      if (i === retries) throw err;
    }
  }
}`,
    starterCode: `async function retryFetch(taskFn, retries, signal) {
  for (let i = 0; i <= retries; i++) {
    try {
      return await taskFn(signal);
    } catch (err) {
      if (i === retries) throw err;
    }
  }
}`,
    explanation:
      'Checking `if (signal?.aborted)` before trying and inside `catch` stops wasted retries the instant the caller cancels.',
    hints: ['Throw immediately when `signal?.aborted` is `true` before calling `taskFn` AND inside `catch`.'],
    testCases: [
      {
        id: 'w2-res-fix1-1',
        description: 'stops retrying immediately once AbortController aborts',
        assertionCode:
          'const c = new AbortController(); let calls = 0; await assert.rejects(() => retryFetch(async () => { calls++; c.abort(); throw new Error("aborted"); }, 4, c.signal)); assert.equal(calls, 1);',
      },
      {
        id: 'w2-res-fix1-2',
        description: 'still retries normally when signal is NOT aborted',
        assertionCode:
          'const c = new AbortController(); let count = 0; const res = await retryFetch(async () => { count++; if (count < 2) throw new Error("temp"); return "ok"; }, 3, c.signal); assert.equal(res, "ok"); assert.equal(count, 2);',
      },
    ],
  },
  {
    id: 'w2-res-q14',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'fix-pool-order',
    learningObjective: 'Fix a worker pool so results stay in the original input order even when items take different times',
    prompt:
      '`runWithLimit(tasks, limit)` currently pushes results in finish order (`results.push(...)`), scrambling the order when item 0 takes 30ms and item 1 takes 5ms! Fix it so `results[myIdx] = await tasks[myIdx]()` preserves exact input index order.',
    codeSnippet: `async function runWithLimit(tasks, limit) {
  const results = [];
  let nextIdx = 0;
  async function worker() {
    while (nextIdx < tasks.length) {
      const i = nextIdx++;
      results.push(await tasks[i]());
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, () => worker())
  );
  return results;
}`,
    starterCode: `async function runWithLimit(tasks, limit) {
  const results = [];
  let nextIdx = 0;
  async function worker() {
    while (nextIdx < tasks.length) {
      const i = nextIdx++;
      results.push(await tasks[i]());
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, () => worker())
  );
  return results;
}`,
    explanation:
      'Storing into `results[i] = await tasks[i]()` assigns each completed result to its original slot `i` cleanly.',
    hints: ['Replace `results.push(await tasks[i]())` with `results[i] = await tasks[i]()`.'],
    testCases: [
      {
        id: 'w2-res-fix2-1',
        description: 'preserves task index order even when faster tasks finish first',
        assertionCode:
          'const slow = () => new Promise((r) => setTimeout(() => r("first"), 30)); const fast = () => new Promise((r) => setTimeout(() => r("second"), 5)); const out = await runWithLimit([slow, fast], 2); assert.deepEqual(out, ["first", "second"]);',
      },
    ],
  },
  {
    id: 'w2-res-q15',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'abortable-delay-fn',
    learningObjective: 'Build a cancellable sleep(ms, signal) helper cleanly',
    prompt:
      'Write `abortableDelay(ms, signal)` that resolves after `ms` milliseconds, OR rejects immediately (and clears its `setTimeout`) if `signal?.aborted` becomes true.',
    requirements: [
      'Reject immediately if `signal?.aborted` is already `true`.',
      'Clean up `clearTimeout` and listener on both completion and abort.',
    ],
    examples: [
      { input: 'await abortableDelay(10, new AbortController().signal)', output: 'Resolves cleanly' },
    ],
    starterCode: `function abortableDelay(ms, signal) {
  // Resolve after ms or reject cleanly on abort
}`,
    explanation:
      'Wiring `signal.addEventListener("abort", ...)` inside `new Promise` cancels timers immediately without leaving leaks.',
    hints: [
      'Check `if (signal && signal.aborted) return Promise.reject(new Error("Aborted"));`. Inside `setTimeout`, call `signal?.removeEventListener("abort", onAbort)`.',
    ],
    testCases: [
      {
        id: 'w2-res-code1-1',
        description: 'resolves normally and rejects cleanly when aborted early',
        assertionCode:
          'const okCtrl = new AbortController(); await abortableDelay(10, okCtrl.signal); const badCtrl = new AbortController(); setTimeout(() => badCtrl.abort(), 5); await assert.rejects(() => abortableDelay(100, badCtrl.signal));',
      },
    ],
  },
  {
    id: 'w2-res-q16',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'exponential-backoff-retry',
    learningObjective: 'Write retryWithBackoff(fn, maxRetries, baseMs) cleanly',
    prompt:
      'Write `async function retryWithBackoff(fn, maxRetries, baseMs)` that tries `fn()`, and on error waits `baseMs * (2 ** attempt)` ms (`attempt = 0, 1, ...`) before retrying up to `maxRetries` extra retries (`1 + maxRetries` attempts total). Re-throw the final error if all tries fail.',
    requirements: [
      'Attempt up to `1 + maxRetries` times total.',
      'Wait `baseMs`, then `baseMs * 2`, etc. between retries.',
      'Re-throw the final error if every try fails.',
    ],
    examples: [
      { input: 'await retryWithBackoff(flakyFn, 2, 10)', output: 'Returns flakyFn result once it passes' },
    ],
    starterCode: `async function retryWithBackoff(fn, maxRetries, baseMs) {
  // Loop, try await fn(), and wait baseMs * (2 ** attempt) on retry
}`,
    explanation:
      'Combining a clean `for` loop with `2 ** attempt` exponential delays prevents hammering servers after brief glitches.',
    hints: ['Inside `catch (err)`: `if (attempt === maxRetries) throw err; await new Promise((r) => setTimeout(r, baseMs * (2 ** attempt)));`.'],
    testCases: [
      {
        id: 'w2-res-code2-1',
        description: 'recovers on retry and throws after exhausting maxRetries',
        assertionCode:
          'let n = 0; const val = await retryWithBackoff(async () => { n++; if (n < 3) throw new Error("fail"); return "ok"; }, 2, 5); assert.equal(val, "ok"); assert.equal(n, 3); await assert.rejects(() => retryWithBackoff(async () => { throw new Error("always"); }, 1, 5));',
      },
    ],
  },
];
