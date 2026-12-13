import type { TopicContentBundle } from '@/content/types';
import { abortTimeoutsConcurrencyRetriesQuestions } from '@/content/week-2/module-e/questions/abort-timeouts-concurrency-retries';

export const abortTimeoutsConcurrencyRetriesBundle: TopicContentBundle = {
  topicId: 'week-2/abort-timeouts-concurrency-retries',
  guide: {
    sectionHeadings: {
      intro: 'Stopping Stale Work and Recovering Gently From Network Glitches',
      internals: 'How AbortController, Worker Pools, and Exponential Backoff Work',
      fitTitle: 'When Cancellation & Retries Help Most',
      avoidTitle: 'When Retrying or Aborting Hurts',
    },
    officialDefinition: {
      definition:
        '`AbortController` and `AbortSignal` (standard WHATWG DOM / Host APIs implemented in browsers and Node.js) provide cooperative cancellation (`controller.abort(reason)`, `signal.aborted`, `"abort"` events) paired cleanly with timer cleanup (`finally`), bounded concurrency worker pools, and jittered exponential backoff (`base * 2^attempt`).',
      simpleExplanation:
        'Resilient async code isn’t just `await fetch()` — it aborts stalled/abandoned calls via `AbortController`, caps concurrent workers so APIs don’t `429`, and retries temporary glitches cleanly with increasing backoff waits.',
      specOrigin: 'whatwg-web',
      specNote: 'AbortController/AbortSignal and setTimeout are WHATWG Host Web APIs (available in modern browsers and Node.js).',
    },
    keyTerms: [
      {
        term: 'Single-Use `AbortController`',
        explanation:
          'Once `.abort()` fires, `signal.aborted` stays `true` permanently—allocate a fresh `new AbortController()` for each new attempt.',
      },
      {
        term: 'Jittered Exponential Backoff',
        explanation:
          'Doubling retry waits (`100ms -> 200ms -> 400ms`) plus small randomness prevents thousands of failing clients from slamming recovering servers simultaneously.',
      },
    ],
    basicSyntax: {
      title: 'Deadline Cancellation + Always Clearing Timer in finally',
      code: `const ac = new AbortController();
ac.signal.addEventListener("abort", () => console.log("Cancelled:", ac.signal.reason));
ac.abort("User navigated away");`,
      output: 'Cancelled: User navigated away',
      parts: [
        { token: 'ac.signal', meaning: 'Read-only cancellation token handed into `fetch` or timers.' },
        { token: 'ac.abort(reason)', meaning: 'Flips `signal.aborted = true` and notifies listeners once.' },
      ],
    },
    problemSolved:
      'In real network code, three things go wrong often: users close pages before slow fetches finish, servers freeze if a script launches 500 requests at once, and retrying instantly on a temporary blip floods an overloaded API. Cancellation (`AbortController`), timeouts, concurrency caps, and exponential backoff protect both your user’s browser and your backend.',
    understanding: [
      '**`AbortController` and `AbortSignal`:** One `controller = new AbortController()` gives you a `signal` to hand into `fetch(..., { signal })` or custom timers, plus a `controller.abort()` button to stop them cleanly when a user navigates away or times out.',
      '**Timeouts:** Instead of letting a broken server hang a spinner for 60 seconds, aborting after e.g. 5 seconds lets the UI show a helpful message right away.',
      '**Concurrency Limits:** Instead of firing 200 uploads at once with `Promise.all`, a small worker pool runs 3–5 at a time so bandwidth stays fast without crashing.',
      '**Retries with Exponential Backoff:** When a request hits a brief network hiccup, waiting 100ms -> 200ms -> 400ms (doubling wait times, plus tiny random jitter) gives servers time to recover.',
    ],
    howItWorks: [
      'Calling `controller.abort()` changes `signal.aborted` from `false` to `true` and immediately triggers any `"abort"` event listeners. Native `fetch()` and timers listening to `signal` clean themselves up and reject right away.',
      'Note one important rule: an aborted `AbortController` stays aborted permanently! Always create a fresh `new AbortController()` before starting a new request.',
    ],
    practicalExamples: [
      {
        title: 'Fetching with a clean timeout using AbortController',
        context:
          'Aborting a slow call after 3 seconds and clearing the timer if it finishes early.',
        code: `async function runWithTimeout(taskFn, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort("Timeout"), timeoutMs);

  try {
    return await taskFn(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

runWithTimeout(async (_signal) => "Loaded fast!", 500)
  .then((msg) => console.log(msg));`,
        output: 'Loaded fast!',
        explanation:
          'Using `finally` guarantees `clearTimeout` runs cleanly once `taskFn` settles.',
      },
      {
        title: 'Retry loop with doubling delay (exponential backoff)',
        context:
          'Recovering from temporary failures without flooding the backend.',
        code: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function retryWithBackoff(fn, maxRetries, baseMs) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxRetries) throw err;
      const delay = baseMs * Math.pow(2, attempt);
      await sleep(delay);
    }
  }
}`,
        output: 'Retries at 1x, 2x, 4x baseMs',
        explanation:
          'Notice retrying stops immediately when `attempt === maxRetries` so it never loops forever.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const ac = new AbortController();
ac.signal.addEventListener("abort", () => console.log("Stopped"));
ac.abort();
console.log(ac.signal.aborted);`,
      steps: [
        {
          label: '1. Create AbortController',
          detail: '`ac.signal.aborted` starts `false`.',
        },
        {
          label: '2. Attach listener',
          detail: 'Registers `"abort"` cleanup callback on `ac.signal`.',
        },
        {
          label: '3. Call ac.abort()',
          detail: '`aborted` turns `true` right away and listener prints `"Stopped"`, then line 4 logs `true`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Exponential backoff doubles wait gaps after failures, while AbortController cancels immediately on demand.',
      diagram: `Try #1 fails ──(wait 100ms)──▶ Try #2 fails ──(wait 200ms)──▶ Try #3 succeeds!
       │
       └── controller.abort() ──▶ Stops wait & work RIGHT NOW`,
    },
    realWorldUseCases: [
      {
        title: 'Cancelling stale fetches on view navigation or search change',
        scenario:
          'When switching profile tabs fast, calling `controller.abort()` inside your view teardown callback stops the outgoing tab’s slow HTTP request cleanly.',
      },
      {
        title: 'Batch image uploads with concurrency cap',
        scenario:
          'Uploading 50 product photos with a 3-worker pool keeps browser tabs responsive and avoids `429 Too Many Requests` errors.',
      },
    ],
    commonMistakes: [
      {
        title: 'Retrying permanent errors like `400 Bad Request` or `AbortError`',
        brokenCode: `// Keeps retrying 400 Invalid Password or user-cancelled AbortError!
catch (err) {
  await retryAgain();
}`,
        explanation:
          'Wrong passwords, missing `404` URLs, and user cancellations (`AbortError`) will never pass on retry 2—they only waste battery and logs.',
        fix: 'Stop retrying right away on `AbortError` or 4xx client errors (except `429` rate limits).',
      },
      {
        title: 'Reusing one `AbortController` after calling `.abort()`',
        brokenCode: `const ac = new AbortController();
ac.abort();
fetch("/api/users", { signal: ac.signal }); // Fails before even starting!`,
        explanation:
          'Once aborted, `ac.signal` stays aborted forever.',
        fix: 'Create a brand-new `new AbortController()` for every new request.',
      },
    ],
    whenToUse: [
      'Always wire `AbortController` into search inputs, view cleanup listeners, and request timeouts.',
      'Use bounded worker pools (3–5 workers) for large batches, and exponential backoff + jitter for read-only temporary glitches (`503`, timeouts).',
    ],
    whenToAvoid: [
      'Never retry non-idempotent POST requests like **charging a credit card** automatically without an idempotency key—otherwise two retries could charge the customer twice!',
      'Never retry `400`/`401`/`403`/`404` responses or `AbortError`.',
    ],
    thingsWorthRemembering: [
      'Always create a fresh `AbortController` per request; aborted signals stay aborted forever.',
      'Exponential backoff doubles wait times (`1x`, `2x`, `4x`); jitter adds slight randomness so thousands of tabs do not retry in lockstep.',
      'Always clear timeout handles inside `finally` when the request finishes early.',
    ],
    furtherExperimentation: [
      {
        title: 'Cancel a retry mid-backoff in the Resilience Lab',
        instruction:
          'Set `Fail first N tries` to `5 failures`, click `Start Request`, and immediately click `controller.abort()` while waiting.',
        whatToWatch:
          'Watch the backoff sleep stop instantly instead of waiting out the remaining retries.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: AbortController & AbortSignal',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController',
        source: 'MDN',
        note: 'Official cancellation semantics, AbortSignal.timeout(), and event listeners.',
      },
    ],
    relatedTopicIds: [
      'week-2/promise-combinators',
      'week-2/race-conditions-dedup-sequential-parallel',
      'week-2/callbacks-promises-async-await',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: abortTimeoutsConcurrencyRetriesQuestions,
};
