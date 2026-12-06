import type { TopicContentBundle } from '@/content/types';
import { callbacksPromisesAsyncAwaitQuestions } from '@/content/week-2/module-e/questions/callbacks-promises-async-await';

export const callbacksPromisesAsyncAwaitBundle: TopicContentBundle = {
  topicId: 'week-2/callbacks-promises-async-await',
  guide: {
    sectionHeadings: {
      intro: 'Escaping Nested Callbacks With Promises and async/await',
      internals: 'How Promises Settle and Bubble Errors Down Chains',
      fitTitle: 'Best Habits With async/await and try/catch',
      avoidTitle: 'Async Mistakes That Lose Errors',
    },
    problemSolved:
      'In early JavaScript, running three async steps in order meant nesting three callbacks inside each other ("callback hell") and writing `if (err)` checks at every corner. Promises and `async/await` exist to turn sideways pyramids into clean top-to-bottom code with one simple place to handle errors.',
    understanding: [
      'A **Promise** is an object representing an async result that will finish later. It starts in `pending`, and eventually settles ONCE into either `fulfilled` (a value) or `rejected` (an error).',
      'Instead of passing a callback deeper and deeper, `.then()` returns a new Promise—so steps stay flat in one chain (`step1().then(step2).then(step3).catch(handleErr)`).',
      '`async / await` builds right on top of Promises. Marking a function `async` lets you write `await` in front of a Promise so your code looks just like simple step-by-step code while still letting the browser keep running smoothly in the background.',
    ],
    howItWorks: [
      'Every `.then()` step returns a brand-new Promise. If your callback returns a plain value like `"ready"`, the next `.then()` gets `"ready"`. If your callback returns another Promise, the chain waits for it automatically.',
      'If any step throws an error or returns a rejected Promise, JavaScript skips every `.then()` below it until it reaches `.catch()` (or an enclosing `catch (err)` block). Returning a recovery value inside `.catch()` heals the chain so steps after `.catch()` can keep going. And `.finally()` always runs last—pass or fail—without touching the result.',
    ],
    practicalExamples: [
      {
        title: 'Clean error handling and recovery with async/await',
        context:
          'Wrapping dependent async calls with `try / catch / finally`.',
        code: `function fetchName(shouldFail) {
  return shouldFail
    ? Promise.reject(new Error("Network down"))
    : Promise.resolve("Asha");
}

async function loadProfile(shouldFail) {
  let loading = true;
  try {
    const name = await fetchName(shouldFail);
    return { name, loading };
  } catch (_err) {
    return { name: "Guest", loading };
  } finally {
    loading = false;
  }
}

loadProfile(true).then((res) => console.log("Recovered:", res.name));`,
        output: 'Recovered: Guest',
        explanation:
          'When `fetchName(true)` rejects, execution jumps straight to `catch`, returning `{ name: "Guest" }`, and `finally` still runs.',
      },
      {
        title: 'Wrapping a legacy callback into a clean Promise',
        context:
          'Turning a `setTimeout` callback helper into an `await`-able function.',
        code: `function waitMs(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve("waited " + ms + "ms"), ms);
  });
}

waitMs(15).then((msg) => console.log(msg));`,
        output: 'waited 15ms',
        explanation:
          'Wrapping callbacks inside `new Promise` gives you `.then()`, `.catch()`, and `await` support immediately.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `Promise.resolve(10)
  .then((x) => x + 5)
  .catch(() => 0)
  .then((v) => console.log(v));`,
      steps: [
        {
          label: '1. Promise starts fulfilled with 10',
          detail: 'First `.then()` receives `10` and returns `15`.',
        },
        {
          label: '2. .catch() skipped',
          detail: 'Because no error occurred, `.catch()` is skipped cleanly and `15` moves forward.',
        },
        {
          label: '3. Final .then() runs',
          detail: 'Receives `15` and prints `15`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'A Promise starts Pending, settles ONCE forever, and passes results or jumps errors cleanly down `.then` / `.catch` / `.finally`.',
      diagram: `            ┌──▶ fulfilled (val) ──▶ runs .then() steps ──┐
pending ────┤                                             ├──▶ .finally() (cleanup)
            └──▶ rejected (err)  ──▶ jumps to .catch()  ──┘`,
    },
    realWorldUseCases: [
      {
        title: 'Form submit handlers with loading spinners',
        scenario:
          'Using `try { await saveForm(); } catch (err) { showError(err); } finally { setSaving(false); }` ensures the Save button NEVER stays stuck disabled even if the API returns 500.',
      },
      {
        title: 'Wrapping legacy callback timers or library APIs',
        scenario:
          'Turning `setTimeout(cb, ms)` into `const sleep = (ms) => new Promise((r) => setTimeout(r, ms))` lets any function use `await sleep(300)` cleanly.',
      },
    ],
    commonMistakes: [
      {
        title: 'Using `return fn()` instead of `return await fn()` inside `try/catch`',
        brokenCode: `async function loadSafe() {
  try {
    return fetchBroken(); // Exits try BEFORE rejection happens!
  } catch (err) {
    return "fallback"; // NEVER runs!
  }
}`,
        explanation:
          'Without `await`, `try` finishes immediately returning the pending Promise—so when it rejects later, `catch` is already gone.',
        fix: 'Write `return await fetchBroken();` inside `try/catch` whenever you want `catch` to trap rejections.',
      },
      {
        title: 'Using `await` inside `.forEach(...)`',
        brokenCode: `items.forEach(async (item) => {
  await saveItem(item); // Caller does NOT wait for these!
});
console.log("All saved!"); // Runs BEFORE items save!`,
        explanation:
          '`Array.prototype.forEach` ignores Promises returned from its callback completely.',
        fix: 'Use `for (const item of items) { await saveItem(item); }` for one-by-one order, or `await Promise.all(items.map(saveItem))` to run together.',
      },
    ],
    whenToUse: [
      'Use `async/await` with `try/catch/finally` as your default for clear async flows.',
      'Use `new Promise((resolve, reject) => ...)` when wrapping timers or older callback-based APIs.',
    ],
    whenToAvoid: [
      'Avoid wrapping things that ALREADY return a Promise inside another `new Promise(...)`—just return the Promise directly.',
      'Never use `async` callbacks inside `.forEach()` expecting the surrounding function to wait.',
    ],
    thingsWorthRemembering: [
      'Every `async` function ALWAYS returns a Promise.',
      'Once a Promise settles (`fulfilled` or `rejected`), it never changes state again.',
      '`.finally()` never receives the result value and its return value is ignored—use it solely for cleanup.',
    ],
    furtherExperimentation: [
      {
        title: 'Test Resolve vs Reject recovery in the Promises Flow Lab',
        instruction:
          'Click `Resolve Data`, then `Reject Network`, and watch which `.then()`, `.catch()`, and `.finally()` steps light up.',
        whatToWatch:
          'See how `.catch()` turns an error back into `"Guest"` so `.finally()` runs smoothly right after.',
      },
    ],
    relatedTopicIds: [
      'week-2/event-loop-queues',
      'week-2/promise-combinators',
      'week-2/abort-timeouts-concurrency-retries',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: callbacksPromisesAsyncAwaitQuestions,
};
