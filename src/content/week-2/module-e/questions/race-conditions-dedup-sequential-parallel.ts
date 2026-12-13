import type { PracticeQuestion } from '@/content/types';

export const raceConditionsDedupQuestions: PracticeQuestion[] = [
  {
    id: 'w2-pat-q1',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'race-condition-meaning',
    learningObjective: 'Understand what an async race condition is in frontend UI code',
    prompt:
      'What causes an async race condition when fetching search results as a user types?',
    explanation:
      'Network requests do not always arrive in the order they were sent. If an older slow search resolves after a newer fast search, the older data overwrites the screen with stale results.',
    hints: ['Think about Request #1 arriving slower than Request #2.'],
    options: [
      'An older slower response arrives after a newer faster one and overwrites newer UI state',
      'JavaScript runs two loops at the exact same CPU clock cycle on one thread',
      '`Promise.all` sorts array results alphabetically instead of numerically',
      'Browser memory runs out whenever two `setTimeout` calls exist at once',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: response timing varies over the network, so arrival order can differ from request order.',
      'JavaScript runs JS code on one thread; race conditions happen across async waits and network timing.',
      '`Promise.all` preserves input array order.',
      'Multiple timers are normal and do not cause stale state unless they write outdated results.',
    ],
  },
  {
    id: 'w2-pat-q2',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'request-id-guard',
    learningObjective: 'Know how a monotonic requestId counter blocks stale async writes',
    prompt:
      'How does saving a growing `requestId` counter (`const myId = ++latestId`) stop stale responses from updating the UI?',
    explanation:
      'Before updating state after `await`, your code checks `if (myId !== latestId) return;`. Because a newer click already bumped `latestId`, older responses quietly throw away their stale data.',
    hints: ['Compare `myId` (from when the request started) with `latestId` (right now).'],
    options: [
      'Before updating UI after `await`, it checks if `myId === latestId`; older calls drop their stale data',
      'It forces the browser to pause Request #2 until Request #1 reaches the server',
      'It caches every older result into `localStorage` automatically',
      'It converts `async/await` into synchronous blocking code',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: matching `myId === latestId` proves no newer request has started since this one began.',
      'Both requests can still run without blocking the UI thread; stale results are simply ignored.',
      'A `requestId` guard checks freshness, not persistent caching.',
      'Code remains non-blocking async; only state updates are guarded.',
    ],
  },
  {
    id: 'w2-pat-q3',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'sequential-vs-parallel-speed',
    learningObjective: 'Compare total wait time of sequential await vs Promise.all for independent requests',
    prompt:
      'You need user profile (200ms) and notifications (300ms), and neither depends on the other. Roughly how long does loading take sequentially vs in parallel?',
    explanation:
      'Sequentially (`await a(); await b();`), the second waits until the first finishes: 200ms + 300ms = 500ms. In parallel (`Promise.all([a(), b()])`), both overlap so total time is about 300ms.',
    hints: ['In sequential mode, times add up (`200 + 300`). In parallel mode, you wait for the slower one (`max(200, 300)`).'],
    options: [
      'Sequential takes ~500ms; parallel (`Promise.all`) takes ~300ms',
      'Sequential takes ~300ms; parallel takes ~500ms',
      'Both always take ~500ms on single-threaded JavaScript',
      'Parallel takes 0ms because `Promise.all` skips network waits',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: network I/O overlaps in the browser, so parallel cuts total wait time down to the slowest call.',
      'That reverses sequential vs parallel wait times.',
      'Even though JS runs one function at a time, the browser runs multiple network connections in parallel.',
      'Parallel still waits for the slowest network reply (`300ms`).',
    ],
  },
  {
    id: 'w2-pat-q4',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'in-flight-dedup-concept',
    learningObjective: 'Understand how in-flight request deduplication shares one Promise across callers',
    prompt:
      'How does in-flight request deduplication stop three components from fetching `/api/me` three separate times on initial page load?',
    explanation:
      'Store the running `Promise` in a `Map` keyed by URL or request key while it is still pending. Any caller asking for the same key gets that exact same `Promise`, and `.finally(() => map.delete(key))` cleans up when finished.',
    hints: ['Save the *in-progress Promise itself* in a `Map`, not just finished data.'],
    options: [
      'It stores the active pending `Promise` in a `Map` by key so concurrent callers await the same network call',
      'It cancels the first caller’s request whenever a second component mounts',
      'It waits 5 seconds before any component can call the API',
      'It creates three copies of `AbortController` so all three requests fail together',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: sharing the pending `Promise` means only 1 real network call fires, and all 3 callers receive the resolved value.',
      'Cancelling the first request hurts the first caller; sharing one Promise satisfies everyone.',
      'No artificial delay is needed—callers share the running Promise immediately.',
      'Deduplication avoids redundant work without aborting.',
    ],
  },
  {
    id: 'w2-pat-q5',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'dedup-cleanup-on-error',
    learningObjective: 'Know why pending Map entries must be deleted in finally even on errors',
    prompt:
      'In an in-flight deduplication helper (`pending.set(key, promise)`), why MUST `pending.delete(key)` run inside `.finally(...)` instead of only inside `.then(...)`?',
    explanation:
      'If the shared network request fails once (for example a temporary glitch) and you forget to remove the failed Promise from `pending`, every future click would keep getting that same old rejected Promise forever!',
    hints: ['What happens on the NEXT click if a rejected Promise stays cached inside `pending`?'],
    options: [
      'So a failed request clears from the map, allowing the next attempt to start a fresh request',
      'Because `.then()` is deprecated in modern browsers',
      'To force all other cached keys in the `Map` to reset at once',
      'Because `.finally()` automatically retries failed API requests three times',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: removing the entry in `.finally()` cleans up on both success and failure so callers are not stuck with a dead rejected Promise.',
      '`.then()` works normally; `.finally()` runs for both fulfilled and rejected outcomes.',
      'Only `pending.delete(key)` removes that specific key.',
      '`.finally()` cleans up state; it never performs automatic retries.',
    ],
  },
  {
    id: 'w2-pat-q6',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'dependent-waterfall-vs-parallel',
    learningObjective: 'Combine sequential dependency step with parallel follow-up fetches cleanly',
    prompt:
      'Step 1: You must load `user = await fetchUser()` to get `user.teamId`. Step 2: Once you have `user`, you need `team` (`fetchTeam(user.teamId)`) AND `billing` (`fetchBilling(user.id)`). Which pattern is both correct and fastest?',
    explanation:
      'You cannot start `fetchTeam` or `fetchBilling` before getting `user`—they depend on Step 1. So `await fetchUser()` runs first (sequentially), then `Promise.all([fetchTeam(user.teamId), fetchBilling(user.id)])` loads both remaining calls in parallel!',
    hints: ['Respect true dependencies first, then parallelize whatever does not depend on each other.'],
    options: [
      '`await fetchUser()` first, then `await Promise.all([fetchTeam(user.teamId), fetchBilling(user.id)])`',
      '`await Promise.all([fetchUser(), fetchTeam(user.teamId), fetchBilling(user.id)])` all at once',
      'Run all three sequentially one by one: `user`, then `team`, then `billing`',
      'Run `fetchTeam()` first and guess `user.teamId`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: waits only for the true `user` dependency, then overlaps `team` and `billing` cleanly.',
      '`user` is still undefined before `fetchUser()` settles, so `user.teamId` throws TypeError!',
      'Waiting sequentially between `team` and `billing` adds unnecessary waterfall delay.',
      'Dependent IDs must come from the resolved `user` first.',
    ],
  },
  {
    id: 'w2-pat-q7',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'abort-plus-latest-id',
    learningObjective: 'Choose cancellation plus freshness checks for instant search autocomplete',
    prompt:
      'A user types `"ja"`, pauses 20ms, then types `"javascript"` in a live search box. You want to stop wasted server work AND guarantee `"ja"` results can never overwrite `"javascript"` results. What is the cleanest combination?',
    explanation:
      'Keep a `controller` variable (abort the previous controller whenever a new search starts) AND check `if (signal.aborted)` or a `requestId` guard before committing UI state. Aborting saves bandwidth, and the guard protects against timing edges cleanly.',
    hints: ['Cancelling old work saves bandwidth; checking freshness protects UI state.'],
    options: [
      'Abort the previous `AbortController` on each keystroke and guard state writes with `signal.aborted` / latest request ID',
      'Ignore old requests without cancelling, and let `Promise.any` pick whichever returns first',
      'Use `Promise.all` on every keystroke so old queries wait for each other',
      'Wrap `fetch` inside a `while` loop until results stop changing',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: cancelling stops in-flight work early, and checking freshness guarantees stale data never renders.',
      '`Promise.any` could pick `"ja"` if `"ja"` resolves first, leaving `"javascript"` ignored!',
      'Waiting for all old searches slows down the latest query.',
      'A `while` loop would spin infinitely or spam the server.',
    ],
  },
  {
    id: 'w2-pat-q8',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'trace-stale-response-race',
    learningObjective: 'Trace how an unguarded slower request overwrites a newer request in state',
    prompt: 'What is `screenText` at the end when Query A finishes slower (25ms) than Query B (5ms)?',
    codeSnippet: `let screenText = "";
function search(label, delayMs) {
  setTimeout(() => {
    screenText = label;
  }, delayMs);
}
search("Query A (old)", 25);
search("Query B (new)", 5);
setTimeout(() => console.log(screenText), 45);`,
    explanation:
      'At 5ms, Query B sets `screenText = "Query B (new)"`. Twenty milliseconds later at 25ms, slower Query A finishes and overwrites `screenText` back to `"Query A (old)"`!',
    hints: ['Notice Query A takes `25ms` while Query B finishes early at `5ms`.'],
    options: [
      'Query A (old)',
      'Query B (new)',
      'Query A (old) | Query B (new)',
      'empty string',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: without a stale-response guard, the slower old query overwrites the newer UI state!',
      'Query B runs at 5ms, then gets overwritten at 25ms.',
      'Only one `console.log(screenText)` runs at 45ms.',
      '`screenText` has already been updated by both timers before 45ms.',
    ],
    executionSequence: [
      '`5ms`: Query B writes `"Query B (new)"`.',
      '`25ms`: Slower Query A overwrites `screenText` to `"Query A (old)"`.',
      '`45ms`: Logs `"Query A (old)"`.',
    ],
  },
  {
    id: 'w2-pat-q9',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'trace-latest-id-guard',
    learningObjective: 'Trace monotonic latestId keeping newer UI state intact cleanly',
    prompt: 'With `latestId` guarding writes, what does this code print at 45ms?',
    codeSnippet: `let screenText = "";
let latestId = 0;
function safeSearch(label, delayMs) {
  const myId = ++latestId;
  setTimeout(() => {
    if (myId !== latestId) return;
    screenText = label;
  }, delayMs);
}
safeSearch("Query A (old)", 25);
safeSearch("Query B (new)", 5);
setTimeout(() => console.log(screenText), 45);`,
    explanation:
      'Query A captures `myId = 1`. Query B immediately bumps `latestId` to `2` (`myId = 2`). At 5ms, `2 === 2` passes so Query B updates `screenText`. At 25ms, `1 !== 2` returns early so stale Query A is safely dropped!',
    hints: ['Compare `myId` (1 vs 2) with `latestId` (2) when each timeout fires.'],
    options: ['Query B (new)', 'Query A (old)', 'undefined', 'Throws Error'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: stale Query A sees `1 !== 2` and skips updating `screenText`.',
      'Query A was guarded out because `myId !== latestId`.',
      'Query B wrote `"Query B (new)"` cleanly.',
      'Simple comparison guard never throws.',
    ],
    executionSequence: [
      'Query A starts (`myId = 1`, `latestId = 1`).',
      'Query B starts (`myId = 2`, `latestId = 2`).',
      '`5ms`: Query B passes (`2 === 2`) -> `"Query B (new)"`.',
      '`25ms`: Query A fails (`1 !== 2`) -> skipped!',
    ],
  },
  {
    id: 'w2-pat-q10',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'trace-in-flight-dedup-hits',
    learningObjective: 'Trace how many times the underlying loader executes when deduplicated',
    prompt: 'How many times does `serverCalls` increment when calling `getConfig()` twice before it finishes?',
    codeSnippet: `let serverCalls = 0;
const inflight = new Map();
function getConfig(key) {
  if (inflight.has(key)) return inflight.get(key);
  serverCalls++;
  const p = new Promise((r) => setTimeout(() => r("cfg:" + key), 15))
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}
Promise.all([getConfig("app"), getConfig("app")]).then((vals) => {
  console.log(serverCalls, vals.join(","));
});`,
    explanation:
      'The first `getConfig("app")` increments `serverCalls` to `1` and puts `p` inside `inflight`. The second call finds `"app"` already in `inflight` and returns the exact same Promise `p`, so `serverCalls` stays `1` while both callers receive `"cfg:app"`.',
    hints: ['Look at `if (inflight.has(key)) return inflight.get(key);` on the second call.'],
    options: [
      '1 cfg:app,cfg:app',
      '2 cfg:app,cfg:app',
      '1 cfg:app,undefined',
      '0 cfg:app,cfg:app',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: only 1 real call runs, and both awaiting callers get the shared `"cfg:app"` result.',
      'The second call reused the pending Promise in `inflight`.',
      'Sharing one Promise fulfills both entries in `Promise.all`.',
      'The first call ran the loader once.',
    ],
    executionSequence: [
      'Call 1 misses `inflight`, sets `serverCalls = 1`, stores pending `p`.',
      'Call 2 hits `inflight.has("app")`, returns same `p`.',
      'After 15ms, `Promise.all` resolves with `["cfg:app", "cfg:app"]` -> logs `1 cfg:app,cfg:app`.',
    ],
  },
  {
    id: 'w2-pat-q11',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'trace-for-await-sequential',
    learningObjective: 'Spot accidental sequential waiting inside a standard for loop vs Promise.all',
    prompt: 'In what exact order do items push into `trace` when using `await` inside a normal `for...of` loop?',
    codeSnippet: `const trace = [];
async function run() {
  for (const ms of [25, 5]) {
    const val = await new Promise((r) => setTimeout(() => r("done:" + ms), ms));
    trace.push(val);
  }
  console.log(trace.join(" | "));
}
run();`,
    explanation:
      'Even though `5` is smaller than `25`, `await` inside `for...of` pauses the entire loop on the first item (`25ms`) before it even STARTS the second item (`5ms`). So `"done:25"` always runs and finishes first!',
    hints: ['Does the second loop step start at 0ms, or only AFTER the first `await` finishes at 25ms?'],
    options: [
      'done:25 | done:5',
      'done:5 | done:25',
      'done:25',
      'Logs empty string',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `await` inside a loop runs each item sequentially one after another.',
      'Parallel `Promise.all` overlaps starts; a loop with `await` starts the second item only after the first finishes.',
      'Both iterations finish and push into `trace` cleanly.',
      'Console log waits until after the `for...of` loop ends.',
    ],
    executionSequence: [
      'Iteration 1 starts 25ms timer and pauses `run()`.',
      'At 25ms, `"done:25"` pushes, then iteration 2 starts 5ms timer.',
      'At ~30ms, `"done:5"` pushes and logs `"done:25 | done:5"`.',
    ],
  },
  {
    id: 'w2-pat-q12',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'accidental-sequential-waterfall',
    learningObjective: 'Spot unnecessary sequential waterfall slowing down page load',
    prompt:
      'Why does loading this dashboard wait 900ms even though each of the three independent endpoints takes 300ms?',
    codeSnippet: `async function loadDashboard(api) {
  const user = await api("/user");       // 300ms
  const stats = await api("/stats");     // 300ms
  const alerts = await api("/alerts");   // 300ms
  return { user, stats, alerts };
}`,
    explanation:
      'Putting `await` in front of each independent call creates a sequential waterfall: `/stats` waits 300ms to even start, and `/alerts` waits 600ms! Starting all three together with `Promise.all` finishes in ~300ms total.',
    hints: ['Does `/stats` or `/alerts` actually need anything from `user` before starting?'],
    options: [
      'Each `await` waits sequentially instead of kicking off all three independent calls in parallel with `Promise.all`',
      '`async` functions only allow one HTTP call per second',
      '`/alerts` fails unless `user` finishes first',
      'Object shorthand `{ user, stats, alerts }` takes 600ms to build',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: kick off independent Promises together with `Promise.all` to save ~600ms.',
      'Browsers happily send independent requests concurrently.',
      'None of those calls depend on previous results.',
      'Object creation takes less than a microsecond.',
    ],
  },
  {
    id: 'w2-pat-q13',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-stale-search-race',
    learningObjective: 'Fix a stale-response race condition by tracking request order and rejecting outdated writes',
    prompt:
      'Below, `createSearchUpdater` writes `onResult(results)` whenever any async `searchFn(query)` finishes—even if an older slow search resolves after a newer search! Fix it using a `latestRequestId` counter so ONLY the most recent call’s result invokes `onResult`.',
    codeSnippet: `function createSearchUpdater(searchFn, onResult) {
  return async function run(query) {
    const data = await searchFn(query);
    onResult(data);
  };
}`,
    starterCode: `function createSearchUpdater(searchFn, onResult) {
  return async function run(query) {
    const data = await searchFn(query);
    onResult(data);
  };
}`,
    explanation:
      'Track `let latestId = 0` inside `createSearchUpdater`. Capture `const id = ++latestId` before `await`, and call `onResult(data)` only when `id === latestId`.',
    hints: ['Declare `let latestId = 0;` outside `run`, assign `const id = ++latestId;`, and check `if (id === latestId) onResult(data);`.'],
    testCases: [
      {
        id: 'w2-pat-fix1-1',
        description: 'ignores slow older search response when a newer query finishes first',
        assertionCode:
          'const seen = []; const mockSearch = (q) => new Promise((r) => setTimeout(() => r("res:" + q), q === "old" ? 30 : 5)); const update = createSearchUpdater(mockSearch, (v) => seen.push(v)); const p1 = update("old"); const p2 = update("new"); await Promise.all([p1, p2]); assert.deepEqual(seen, ["res:new"]);',
      },
    ],
  },
  {
    id: 'w2-pat-q14',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-dedup-stuck-error',
    learningObjective: 'Clean pending cache entry inside finally so failed fetches can be retried cleanly',
    prompt:
      '`createDedupLoader(loader)` currently uses `.then(...)` to remove keys from `pending`, which leaves rejected requests stuck in the `pending` map forever! Fix it so `pending.delete(key)` always runs even when `loader(key)` rejects.',
    codeSnippet: `function createDedupLoader(loader) {
  const pending = new Map();
  return function load(key) {
    if (pending.has(key)) return pending.get(key);
    const p = loader(key).then((val) => {
      pending.delete(key);
      return val;
    });
    pending.set(key, p);
    return p;
  };
}`,
    starterCode: `function createDedupLoader(loader) {
  const pending = new Map();
  return function load(key) {
    if (pending.has(key)) return pending.get(key);
    const p = loader(key).then((val) => {
      pending.delete(key);
      return val;
    });
    pending.set(key, p);
    return p;
  };
}`,
    explanation:
      'Chaining `.finally(() => pending.delete(key))` clears the pending entry regardless of whether `loader(key)` succeeds or rejects, so future retries work cleanly.',
    hints: ['Replace `.then(...)` cleanup with `.finally(() => { pending.delete(key); })`.'],
    testCases: [
      {
        id: 'w2-pat-fix2-1',
        description: 'clears rejected key so subsequent call retries cleanly',
        assertionCode:
          'let n = 0; const load = createDedupLoader(async (k) => { n++; if (n === 1) throw new Error("blip"); return "ok:" + k; }); await assert.rejects(() => load("x")); const v = await load("x"); assert.equal(v, "ok:x"); assert.equal(n, 2);',
      },
    ],
  },
  {
    id: 'w2-pat-q15',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'dedup-inflight-helper',
    learningObjective: 'Implement createDedupRunner(fn) sharing one in-flight Promise per key',
    prompt:
      'Write `createDedupRunner(fn)` returning an async/Promise function `(key) => Promise` that runs `fn(key)` once while a request for `key` is already in progress, shares that exact Promise with concurrent callers, and deletes `key` in `.finally()` once settled.',
    requirements: [
      'Store pending Promises in a `Map` keyed by `key`.',
      'Clean up `key` in `.finally()` after fulfillment OR rejection.',
    ],
    examples: [
      { input: 'Promise.all([dedup("a"), dedup("a")])', output: 'Calls fn("a") only once and returns same result to both' },
    ],
    starterCode: `function createDedupRunner(fn) {
  // Use a Map of in-flight Promises keyed by key
}`,
    explanation:
      'Returning the already-stored Promise from `pending.get(key)` collapses duplicate simultaneous requests into one actual execution.',
    hints: ['`if (pending.has(key)) return pending.get(key); const p = Promise.resolve(fn(key)).finally(() => pending.delete(key)); pending.set(key, p); return p;`'],
    testCases: [
      {
        id: 'w2-pat-code1-1',
        description: 'coalesces concurrent calls and allows fresh call once finished',
        assertionCode:
          'let calls = 0; const run = createDedupRunner((k) => new Promise((r) => setTimeout(() => { calls++; r(k + ":" + calls); }, 10))); const [a, b] = await Promise.all([run("u1"), run("u1")]); assert.equal(a, "u1:1"); assert.equal(b, "u1:1"); assert.equal(calls, 1); const c = await run("u1"); assert.equal(c, "u1:2");',
      },
    ],
  },
  {
    id: 'w2-pat-q16',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    type: 'code',
    difficulty: 'advanced',
    conceptTag: 'ordered-parallel-with-waterfall',
    learningObjective: 'Implement two-stage dependency then parallel loader cleanly',
    prompt:
      'Write `async function loadUserWorkspace(fetchUser, fetchPosts, fetchPrefs)` that FIRST awaits `fetchUser()` to get `{ id, name }`, and THEN fetches `posts = fetchPosts(id)` and `prefs = fetchPrefs(id)` **in parallel** using `Promise.all`, returning `{ user, posts, prefs }`.',
    requirements: [
      'Await `fetchUser()` first to get `user.id`.',
      'Kick off `fetchPosts(user.id)` and `fetchPrefs(user.id)` concurrently with `Promise.all`.',
    ],
    examples: [
      { input: 'await loadUserWorkspace(u, p, pr)', output: '{ user, posts, prefs }' },
    ],
    starterCode: `async function loadUserWorkspace(fetchUser, fetchPosts, fetchPrefs) {
  // Fetch user first, then posts & prefs in parallel
}`,
    explanation:
      'Running dependent steps sequentially and independent follow-up calls with `Promise.all` matches real dashboard data loading at maximum speed.',
    hints: [
      '`const user = await fetchUser(); const [posts, prefs] = await Promise.all([fetchPosts(user.id), fetchPrefs(user.id)]); return { user, posts, prefs };`',
    ],
    testCases: [
      {
        id: 'w2-pat-code2-1',
        description: 'loads user then overlaps posts and prefs in parallel',
        assertionCode:
          'const starts = []; const u = async () => ({ id: 7, name: "Mia" }); const p = (id) => { starts.push("p:" + id); return new Promise((r) => setTimeout(() => r(["post1"]), 15)); }; const pr = (id) => { starts.push("pr:" + id); return new Promise((r) => setTimeout(() => r({ theme: "dark" }), 15)); }; const res = await loadUserWorkspace(u, p, pr); assert.deepEqual(starts, ["p:7", "pr:7"]); assert.deepEqual(res, { user: { id: 7, name: "Mia" }, posts: ["post1"], prefs: { theme: "dark" } });',
      },
    ],
  },
];
