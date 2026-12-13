import type { TopicContentBundle } from '@/content/types';
import { raceConditionsDedupQuestions } from '@/content/week-2/module-e/questions/race-conditions-dedup-sequential-parallel';

export const raceConditionsDedupBundle: TopicContentBundle = {
  topicId: 'week-2/race-conditions-dedup-sequential-parallel',
  guide: {
    sectionHeadings: {
      intro: 'Stopping Stale Overwrites, Duplicate Calls, and Slow Waterfalls',
      internals: 'How Request Ordering, In-Flight Maps, and Parallel Starts Work',
      fitTitle: 'When Guards, Deduplication, and Parallelism Shine',
      avoidTitle: 'When Parallelism or Deduplication Gets You in Trouble',
    },
    officialDefinition: {
      definition:
        'Async coordination patterns eliminate three common concurrency bugs in JS apps: **monotonic request-ID checks** (`myId === latestId`) drop out-of-order stale replies, **in-flight `Map` deduplication** shares one pending Promise per key with `.finally()` cleanup, and overlapping independent `Promise.all` calls avoids sequential `await` waterfalls.',
      simpleExplanation:
        'Even without multiple CPU threads, async network replies return out of order. Tracking `latestId`, cancelling with `AbortController`, sharing duplicate reads, and starting unrelated awaits concurrently keeps UI state fast and consistent.',
      specOrigin: 'engineering',
    },
    keyTerms: [
      {
        term: 'Monotonic `latestId` Guard',
        explanation:
          'Captures `const myId = ++latestId` before awaiting and checks `if (myId !== latestId) return;` afterward so slower earlier responses never overwrite newer results.',
      },
      {
        term: 'In-Flight Promise Deduplication (`.finally()`)',
        explanation:
          'Caches the active `Promise` under a lookup key in a `Map` across simultaneous callers, removing the key unconditionally inside `.finally(() => pending.delete(key))`.',
      },
    ],
    basicSyntax: {
      title: 'Guarding Async Commits With Monotonic latestId',
      code: `let latestId = 0;
async function loadQuery(q, fetchMock) {
  const myId = ++latestId;
  const data = await fetchMock(q);
  return myId === latestId ? data : "stale-dropped:" + q;
}
console.log("Latest-ID guard pattern ready");`,
      output: 'Latest-ID guard pattern ready',
      parts: [
        { token: 'const myId = ++latestId', meaning: 'Snapshots sequence number before suspending at `await`.' },
        { token: 'myId === latestId', meaning: 'Verifies no newer trigger incremented `latestId` while awaiting.' },
      ],
    },
    problemSolved:
      'Users click fast, networks wobble, and different UI widgets often ask for the exact same data at once. Without safeguards, a slow older search response can overwrite a newer search, duplicate components can spam your backend with 5 copies of `/api/user`, and `await` inside loops can turn a 200ms page load into a 2-second waterfall.',
    understanding: [
      '**Race conditions & stale responses:** Network replies arrive out of order. If Search #1 ("ja") takes 500ms and Search #2 ("javascript") takes 80ms, Search #1 arrives *last* and overwrites `"javascript"` results on screen unless you guard or cancel older work.',
      '**Request deduplication:** If 4 dashboard cards all call `getCurrentUser()` at page startup, storing the single active pending `Promise` in a `Map` lets all 4 cards share one network trip.',
      '**Sequential vs parallel:** Only wait one-by-one (`await a(); await b();`) when Step B genuinely needs Step A’s output. When two calls are independent, launch them together with `Promise.all([a(), b()])` so you wait only as long as the slowest one.',
    ],
    howItWorks: [
      'A **latest-request-ID guard** stores `let latestId = 0` outside the handler, captures `const myId = ++latestId` when starting, and checks `if (myId !== latestId) return` right after `await`. Only the newest request ever writes to UI state.',
      'An **in-flight deduplicator** checks `pending.has(key)`. On a miss, it starts the Promise, attaches `.finally(() => pending.delete(key))` so errors never get stuck cached forever, saves the Promise in `pending`, and returns it to every concurrent caller.',
    ],
    practicalExamples: [
      {
        title: 'Guarding against stale search writes with a latestId counter',
        context:
          'Even when an older response finishes slower than a newer one, only the newest call commits its result.',
        code: `let latestId = 0;
let activeQuery = "";

async function updateSearch(query, mockFetch) {
  const myId = ++latestId;
  const result = await mockFetch(query);
  if (myId !== latestId) return "ignored stale:" + query;
  activeQuery = result;
  return activeQuery;
}

Promise.all([
  updateSearch("old", (q) => new Promise((r) => setTimeout(() => r(q), 30))),
  updateSearch("new", (q) => new Promise((r) => setTimeout(() => r(q), 5))),
]).then(([r1, r2]) => console.log(r1, "|", r2, "| final:", activeQuery));`,
        output: 'ignored stale:old | new | final: new',
        explanation:
          '`"new"` finishes in 5ms (`myId === 2`). `"old"` wakes up at 30ms, checks `1 !== 2`, and cleanly ignores its outdated result.',
      },
      {
        title: 'In-flight request deduplication with .finally() cleanup',
        context:
          'Multiple components requesting `"profile"` simultaneously share one network execution.',
        code: `const pending = new Map();
let hits = 0;

function loadOnce(key, loader) {
  if (pending.has(key)) return pending.get(key);
  hits++;
  const task = Promise.resolve(loader(key)).finally(() => pending.delete(key));
  pending.set(key, task);
  return task;
}

Promise.all([
  loadOnce("user", (k) => Promise.resolve("data:" + k)),
  loadOnce("user", (k) => Promise.resolve("data:" + k)),
]).then((res) => console.log("hits:", hits, res.join(",")));`,
        output: 'hits: 1 data:user,data:user',
        explanation:
          '`hits` stays `1` because the second call receives the exact same pending `Promise` already sitting inside `pending`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `let latest = 0;
function start(tag) {
  const id = ++latest;
  return () => (id === latest ? "apply:" + tag : "drop:" + tag);
}
const commitOld = start("A");
const commitNew = start("B");
console.log(commitNew(), "|", commitOld());`,
      steps: [
        {
          label: '1. start("A") creates id = 1',
          detail: '`latest` becomes `1` while `A` is in progress.',
        },
        {
          label: '2. start("B") creates id = 2',
          detail: '`latest` moves to `2`, marking any earlier `id = 1` work as stale.',
        },
        {
          label: '3. New wins, old drops',
          detail: '`commitNew()` matches `2 === 2` (`"apply:B"`), while `commitOld()` sees `1 !== 2` (`"drop:A"`).',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Sequential awaits stack wait times end-to-end; parallel starts overlap I/O so total wait matches the slowest single request.',
      diagram: `Sequential:  [User 200ms] ──▶ [Team 200ms] ──▶ [Alerts 200ms]  = 600ms total
Parallel:    [User 200ms] ┐
             [Team 200ms] ├─▶ Promise.all settles together       = 200ms total`,
    },
    realWorldUseCases: [
      {
        title: 'Typeahead search bars & filter tabs',
        scenario:
          'Pair `AbortController` (cancel wasted network bytes) with a `latestId` check (guarantee old replies never flash onto screen).',
      },
      {
        title: 'Shared auth token refresh',
        scenario:
          'When 6 API calls hit `401` at the exact same millisecond, deduplicating `refreshToken()` in a pending `Promise` prevents sending 6 competing refresh tokens.',
      },
    ],
    commonMistakes: [
      {
        title: 'Forgetting `.finally(() => pending.delete(key))` in deduplication',
        brokenCode: `const p = loader(key).then((v) => {
  pending.delete(key); // Skipped if loader rejects!
  return v;
});`,
        explanation:
          'If `loader(key)` rejects once, the key stays stuck in `pending`, returning the same rejected Promise on every future retry.',
        fix: 'Always remove keys inside `.finally(() => pending.delete(key))`.',
      },
      {
        title: 'Using `await` inside `for...of` for independent fetches',
        brokenCode: `for (const id of [1, 2, 3]) {
  results.push(await loadItem(id)); // Slow waterfall!
}`,
        explanation:
          'Item 2 waits for Item 1 to finish before it even starts.',
        fix: 'Use `await Promise.all(ids.map((id) => loadItem(id)))` (or a bounded concurrency pool if there are hundreds).',
      },
    ],
    whenToUse: [
      'Always track a `latestId` or `AbortController` in live search, pagination, and tab-switching fetches.',
      'Deduplicate concurrent reads like `/api/me`, auth token refreshes, or shared config loads.',
      'Start independent requests together with `Promise.all`, while keeping true dependencies sequential.',
    ],
    whenToAvoid: [
      'Never deduplicate non-idempotent **create/charge** mutations (`POST /orders`, `POST /pay`) blindly under one key—two separate intentional user clicks might want separate actions (use explicit idempotency keys/disabled buttons instead).',
      'Avoid firing 200 parallel requests with unbounded `Promise.all`—use a worker pool cap instead.',
    ],
    thingsWorthRemembering: [
      'Fast responses arriving out of order are normal on real networks—protect every shared UI target against stale writes.',
      'In-flight deduplication shares a running `Promise` cleanly; remember `.finally()` cleanup.',
      'Respect real data dependencies sequentially, and overlap independent work with `Promise.all`.',
    ],
    furtherExperimentation: [
      {
        title: 'Simulate slow older search overwriting fast newer search',
        instruction:
          'In the Async Patterns Lab, pick `Unsafe Race` and fire Search #1 (`500ms`) followed quickly by Search #2 (`80ms`).',
        whatToWatch:
          'Watch Search #2 show up first, then get overwritten by stale Search #1—then toggle `Latest-ID Guard` or `Dedup Cache` and run it again!',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Asynchronous JavaScript & Concurrency Patterns',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all',
        source: 'MDN',
        note: 'Avoiding sequential async waterfalls and coordinating concurrent fetches.',
      },
    ],
    relatedTopicIds: [
      'week-2/abort-timeouts-concurrency-retries',
      'week-2/promise-combinators',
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
  questions: raceConditionsDedupQuestions,
};
