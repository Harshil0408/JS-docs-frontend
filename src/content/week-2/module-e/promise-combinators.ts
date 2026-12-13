import type { TopicContentBundle } from '@/content/types';
import { promiseCombinatorsQuestions } from '@/content/week-2/module-e/questions/promise-combinators';

export const promiseCombinatorsBundle: TopicContentBundle = {
  topicId: 'week-2/promise-combinators',
  guide: {
    sectionHeadings: {
      intro: 'Running Multiple Promises Together Without Guesswork',
      internals: 'Comparing all, allSettled, race, and any Side by Side',
      fitTitle: 'How to Pick the Right Combinator Fast',
      avoidTitle: 'Hidden Edge Cases to Watch Out For',
    },
    officialDefinition: {
      definition:
        'ECMAScript static Promise combinators aggregate iterable Promises into a single aggregate Promise: `Promise.all` (all fulfill or fail fast), `Promise.allSettled` (reports every `{ status, value|reason }`), `Promise.race` (first settled wins), and `Promise.any` (first fulfilled wins, or `AggregateError` if all reject).',
      simpleExplanation:
        'Kick off independent async jobs concurrently and pick the exact settlement policy your app needs—all required, best-effort partial loading, fastest deadline, or fastest healthy fallback mirror.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: '`Promise.all` vs `Promise.allSettled`',
        explanation:
          'Both preserve exact input array order regardless of completion speed; `all` fails fast on 1 error, whereas `allSettled` never rejects and reports every outcome.',
      },
      {
        term: '`Promise.race` vs `Promise.any` (plus `[]` Edge!)',
        explanation:
          '`race` finishes on first settlement (even a rejection!); `any` skips errors waiting for first success (`Promise.race([])` hangs pending forever!).',
      },
    ],
    basicSyntax: {
      title: 'Parallel Batching With Promise.allSettled & Order Preservation',
      code: `Promise.allSettled([
  Promise.resolve("profile"),
  Promise.reject(new Error("alerts offline")),
]).then((rows) => console.log(rows.map((r) => r.status)));`,
      output: '[ "fulfilled", "rejected" ]',
      parts: [
        { token: 'Promise.allSettled([...])', meaning: 'Waits cleanly for both items without letting one failure crash the other.' },
        { token: 'r.status', meaning: 'Discriminated `"fulfilled"` (reads `.value`) vs `"rejected"` (reads `.reason`).' },
      ],
    },
    problemSolved:
      'Suppose a page needs to load user details, notifications, and settings at the same time. Waiting one after another wastes time, yet picking the wrong group helper can either crash the entire page when one optional card fails or lose track of partial results. JavaScript provides four combinators so you can match exact business rules.',
    understanding: [
      '**`Promise.all(list)` — All or nothing:** Waits for EVERY promise to succeed and returns their results in the exact same order. If even ONE fails, `Promise.all` fails immediately.',
      '**`Promise.allSettled(list)` — Wait for everyone:** Always waits until ALL promises finish, pass or fail, giving an array of `{ status: "fulfilled", value }` or `{ status: "rejected", reason }` objects.',
      '**`Promise.race(list)` — First to cross the line:** Finishes right away with whatever settles first—even if the fastest one was an error!',
      '**`Promise.any(list)` — First winner:** Ignores errors and waits for the FIRST promise that succeeds. It rejects with `AggregateError` only if every single item fails.',
    ],
    howItWorks: [
      'Even though tasks run at the same time in the background, `Promise.all` and `Promise.allSettled` always keep results in the **input order** you passed them—so `[user, prefs] = await Promise.all([loadUser(), loadPrefs()])` always stays lined up cleanly.',
      'Be mindful of empty arrays `[]`: `Promise.all([])` and `Promise.allSettled([])` finish right away with `[]`, `Promise.any([])` fails immediately, and `Promise.race([])` hangs pending forever.',
    ],
    practicalExamples: [
      {
        title: 'Loading a dashboard safely with Promise.allSettled()',
        context:
          'Letting optional cards fail quietly while keeping core user info visible.',
        code: `async function loadDashboard() {
  const results = await Promise.allSettled([
    Promise.resolve({ name: "Asha" }),
    Promise.reject(new Error("Weather offline")),
  ]);

  const summary = results.map((r) =>
    r.status === "fulfilled" ? r.value.name : "Unavailable"
  );
  console.log(summary.join(" | "));
}

loadDashboard();`,
        output: 'Asha | Unavailable',
        explanation:
          'Instead of crashing the whole dashboard when the weather API failed, `allSettled` handled it card by card.',
      },
      {
        title: 'Fastest healthy backup server with Promise.any()',
        context:
          'Trying two CDN mirrors at once so a slow or failing mirror #1 never stops mirror #2.',
        code: `const mirror1 = Promise.reject(new Error("Mirror 1 down"));
const mirror2 = Promise.resolve("Config from Mirror 2");

Promise.any([mirror1, mirror2]).then((cfg) => console.log(cfg));`,
        output: 'Config from Mirror 2',
        explanation:
          '`Promise.any` skips `mirror1`’s error cleanly because `mirror2` succeeded.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const fast = Promise.resolve("Fast");
const slow = new Promise((r) => setTimeout(() => r("Slow"), 20));
Promise.all([slow, fast]).then((out) => console.log(out));`,
      steps: [
        {
          label: '1. Start both together',
          detail: '`slow` sits at index 0; `fast` sits at index 1.',
        },
        {
          label: '2. fast finishes first',
          detail: '`Promise.all` saves `"Fast"` into slot 1 and waits for slot 0.',
        },
        {
          label: '3. slow finishes',
          detail: 'Saves `"Slow"` into slot 0 and resolves `["Slow", "Fast"]` in input order.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Pick based on whether you need all wins, full status reports, first outcome, or first win.',
      diagram: `Promise.all        ──▶ Needs ALL to succeed (fails fast on 1st error)
Promise.allSettled ──▶ Waits for ALL (never fails; reports each status)
Promise.race       ──▶ 1st settled wins (whether value OR error)
Promise.any        ──▶ 1st fulfilled wins (fails only if ALL reject)`,
    },
    realWorldUseCases: [
      {
        title: 'Parallel data loading in dashboards & route loaders',
        scenario:
          'When rendering a view needing `[profile, notifications]` that do not depend on each other, `await Promise.all([getProfile(), getAlerts()])` cuts total wait time roughly in half.',
      },
      {
        title: 'Adding a timeout deadline to an older non-cancellable Promise',
        scenario:
          '`Promise.race([workPromise, timeoutRejectPromise])` enforces a maximum wait limit cleanly.',
      },
    ],
    commonMistakes: [
      {
        title: 'Using `Promise.all()` inside `Promise.all(items.map(...))` for 500 items at once',
        brokenCode: `// Fires 500 simultaneous API calls at once -> Rate Limit 429!
await Promise.all(userIds.map((id) => fetchUser(id)));`,
        explanation:
          '`Promise.all` starts EVERY promise right away with zero limit—which can overload browsers or hit server rate limits.',
        fix: 'For huge lists (50+ tasks), process in small batches or use a concurrency limit (3–5 workers at once).',
      },
      {
        title: 'Using `Promise.race` when you really wanted `Promise.any`',
        brokenCode: `// If mirrorA rejects in 5ms, Promise.race fails immediately even if mirrorB works!
await Promise.race([mirrorA(), mirrorB()]);`,
        explanation:
          '`Promise.race` finishes on the VERY FIRST settled result—even an error.',
        fix: 'Use `Promise.any()` whenever you want the fastest SUCCESS across fallback mirrors.',
      },
    ],
    whenToUse: [
      'Use `Promise.all()` when all parallel items are required together.',
      'Use `Promise.allSettled()` for independent batches/widgets where partial failures are okay.',
      'Use `Promise.race()` for timeouts and `Promise.any()` for fastest healthy mirror.',
    ],
    whenToAvoid: [
      'Avoid firing `Promise.all` directly over hundreds of URLs without a concurrency cap.',
      'Never pass `[]` into `Promise.race([])`—it stays pending forever.',
    ],
    thingsWorthRemembering: [
      '`Promise.all` and `Promise.allSettled` ALWAYS keep your input array order.',
      '`Promise.race` stops on the first settled value OR error; `Promise.any` skips errors until one fulfills.',
      'Note: combinators stop *waiting* when short-circuiting—they do NOT automatically cancel underlying `fetch` requests unless you pass an `AbortSignal`.',
    ],
    furtherExperimentation: [
      {
        title: 'Adjust Task Delays & Failures in the Combinator Race Track',
        instruction:
          'Toggle Task B between `Will Reject` and `Will Fulfill`, then compare `Promise.all`, `allSettled`, `race`, and `any`.',
        whatToWatch:
          'Watch `Promise.race` vs `Promise.any` when Task A (100ms) is set to `Will Reject` and Task B (200ms) is `Will Fulfill`.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Promise Combinators (`all`, `allSettled`, `race`, `any`)',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#promise_concurrency',
        source: 'MDN',
        note: 'Detailed behavior, input ordering, and empty iterable edge cases.',
      },
    ],
    relatedTopicIds: [
      'week-2/callbacks-promises-async-await',
      'week-2/abort-timeouts-concurrency-retries',
      'week-2/race-conditions-dedup-sequential-parallel',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: promiseCombinatorsQuestions,
};
