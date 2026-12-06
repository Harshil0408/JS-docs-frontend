import type { PracticeQuestion } from '@/content/types';

export const promiseCombinatorsQuestions: PracticeQuestion[] = [
  {
    id: 'w2-comb-q1',
    topicId: 'week-2/promise-combinators',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'promise-all-fail-fast',
    learningObjective: 'Know that Promise.all fails immediately if any input rejects',
    prompt:
      'You run `await Promise.all([p1, p2, p3])`. If `p2` rejects in 50ms while `p1` succeeds in 300ms and `p3` succeeds in 400ms, what happens?',
    explanation:
      '`Promise.all` is "fail-fast": the instant ANY promise rejects (`p2` at 50ms), `Promise.all` rejects right away without waiting for `p1` or `p3`.',
    hints: ['Does `Promise.all` wait for slower tasks once one fails?'],
    options: [
      '`Promise.all` rejects at 50ms with `p2`’s error (fail-fast)',
      '`Promise.all` waits until 400ms and returns `[p1, Error, p3]`',
      '`Promise.all` ignores `p2` and returns `[p1, p3]`',
      '`Promise.all` automatically retries `p2`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: all tasks must succeed for `Promise.all` to fulfill.',
      'Waiting for every outcome regardless of failure is `Promise.allSettled()`, not `Promise.all()`.',
      'Ignoring failures until one succeeds is `Promise.any()`.',
      'Built-in combinators never automatically retry functions.',
    ],
  },
  {
    id: 'w2-comb-q2',
    topicId: 'week-2/promise-combinators',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'all-settled-never-rejects',
    learningObjective: 'Know Promise.allSettled waits for every promise and returns status objects',
    prompt:
      'Which Promise combinator ALWAYS fulfills once every input finishes, giving `{ status: "fulfilled", value }` or `{ status: "rejected", reason }` for each item?',
    explanation:
      '`Promise.allSettled()` waits until EVERY promise finishes (whether pass or fail) and returns a summary array of `{ status, value | reason }` objects.',
    hints: ['Think about which word literally means "wait until all items are settled".'],
    options: [
      '`Promise.allSettled()`',
      '`Promise.all()`',
      '`Promise.race()`',
      '`Promise.any()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `allSettled` inspects every outcome without failing early.',
      '`Promise.all` rejects immediately on the first rejection.',
      '`Promise.race` settles on whichever task finishes first.',
      '`Promise.any` rejects with `AggregateError` if all inputs fail.',
    ],
  },
  {
    id: 'w2-comb-q3',
    topicId: 'week-2/promise-combinators',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'race-vs-any',
    learningObjective: 'Distinguish Promise.race (first settled) from Promise.any (first fulfilled)',
    prompt:
      'Task A rejects in 20ms and Task B succeeds in 100ms. Compare `Promise.race([A, B])` vs `Promise.any([A, B])`.',
    explanation:
      '`Promise.race` cares only about who finishes FIRST—even if it’s an error (`A` rejects at 20ms). `Promise.any` cares about the FIRST **success**—so it ignores `A`’s error and fulfills with `B` at 100ms.',
    hints: ['Compare "first to finish (pass or fail)" vs "first to succeed".'],
    options: [
      '`Promise.race` rejects at 20ms with A’s error; `Promise.any` fulfills at 100ms with B’s value',
      'Both reject at 20ms with A’s error',
      'Both fulfill at 100ms with B’s value',
      '`Promise.race` fulfills with B, while `Promise.any` rejects with A',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `race` settles on ANY first outcome; `any` waits for the first fulfilled win.',
      '`Promise.any` ignores early failures as long as at least one task might succeed.',
      '`Promise.race` stops immediately on A’s 20ms rejection.',
      'They behave the exact opposite way.',
    ],
  },
  {
    id: 'w2-comb-q4',
    topicId: 'week-2/promise-combinators',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'any-aggregate-error',
    learningObjective: 'Know what Promise.any rejects with when every single input rejects',
    prompt:
      'What happens if ALL promises passed to `Promise.any([p1, p2, p3])` reject?',
    explanation:
      'When every promise fails, `Promise.any` rejects with a special `AggregateError` object holding every individual error inside `.errors`.',
    hints: ['Check what error class groups all failure reasons together.'],
    options: [
      'Rejects with an `AggregateError` containing an `.errors` array of all reasons',
      'Fulfills with an empty array `[]`',
      'Rejects silently with `undefined`',
      'Returns only the very first error and drops the rest',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `AggregateError` holds every rejection inside `err.errors`.',
      '`Promise.any` rejects cleanly when zero promises succeed.',
      'It rejects with a clear `AggregateError`.',
      'Returning only the first failure happens with `Promise.race`, not `Promise.any`.',
    ],
  },
  {
    id: 'w2-comb-q5',
    topicId: 'week-2/promise-combinators',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'combinator-order-preservation',
    learningObjective: 'Verify Promise.all preserves input array order even when later items finish faster',
    prompt:
      'In `await Promise.all([slowFirst, fastSecond])`, where `slowFirst` takes 200ms and returns `"A"` and `fastSecond` takes 20ms and returns `"B"`, what array order is returned?',
    explanation:
      '`Promise.all` (and `Promise.allSettled`) ALWAYS matches the input array order (`["A", "B"]`), never completion speed.',
    hints: ['Does `Promise.all` shuffle results by finish speed?'],
    options: [
      '`["A", "B"]` — always matches the input array order',
      '`["B", "A"]` — ordered from fastest to slowest',
      'Throws because items finished out of order',
      'Returns `"B"` only',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: output index always lines up 1-to-1 with input index (`const [user, posts] = await Promise.all(...)`).',
      'Out-of-order completion never reorders the returned array.',
      'Parallel tasks naturally finish at different times and `Promise.all` aligns them cleanly.',
      'All resolved values are included in the array.',
    ],
  },
  {
    id: 'w2-comb-q6',
    topicId: 'week-2/promise-combinators',
    type: 'scenario',
    difficulty: 'beginner',
    conceptTag: 'dashboard-partial-tolerance',
    learningObjective: 'Pick Promise.allSettled for dashboards where optional widgets can fail independently',
    prompt:
      'A dashboard loads 4 cards together: User Profile, Recent Orders, Notifications, and Weather Widget. If Weather fails, the other 3 cards should still display cleanly. Which combinator fits best?',
    explanation:
      '`Promise.allSettled` gives you all 4 results cleanly (`fulfilled` or `rejected`) so one broken widget never hides the entire dashboard.',
    hints: ['Which combinator avoids failing the whole group when 1 optional task fails?'],
    options: [
      '`Promise.allSettled([loadUser(), loadOrders(), loadAlerts(), loadWeather()])`',
      '`Promise.all([loadUser(), loadOrders(), loadAlerts(), loadWeather()])`',
      '`Promise.race([loadUser(), loadOrders(), loadAlerts(), loadWeather()])`',
      '`Promise.any([loadUser(), loadOrders(), loadAlerts(), loadWeather()])`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `allSettled` returns every widget’s status individually so partial success works.',
      '`Promise.all` would crash all 4 cards if Weather returned 500.',
      '`race` would stop as soon as the 1st card arrived and drop the other 3.',
      '`any` resolves with only 1 card total.',
    ],
  },
  {
    id: 'w2-comb-q7',
    topicId: 'week-2/promise-combinators',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'fastest-mirror-any',
    learningObjective: 'Pick Promise.any when fetching the same data from multiple fallback servers',
    prompt:
      'You want to download a config file from whichever CDN mirror responds with valid data fastest, ignoring errors if Mirror 1 is down as long as Mirror 2 succeeds. What fits best?',
    explanation:
      '`Promise.any([mirror1, mirror2, mirror3])` grabs the very first successful mirror and ignores failed mirrors unless all three fail.',
    hints: ['Compare `race` (might lose immediately if Mirror 1 throws 500 quickly!) vs `any`.'],
    options: [
      '`Promise.any()` — returns the first mirror that fulfills successfully',
      '`Promise.race()` — even if Mirror 1 fails in 5ms, you want the fast error immediately',
      '`Promise.all()` — wait for ALL 3 mirrors to finish downloading duplicate copies',
      'Run mirrors strictly sequentially inside a `for` loop',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `Promise.any` ignores Mirror 1’s quick 500 error and uses Mirror 2’s win.',
      '`Promise.race` would reject the whole lookup if Mirror 1 failed fast!',
      '`Promise.all` waits for the slowest mirror.',
      'Running sequentially wastes time when you only need one working mirror.',
    ],
  },
  {
    id: 'w2-comb-q8',
    topicId: 'week-2/promise-combinators',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'all-preserves-order-output',
    learningObjective: 'Verify Promise.all preserves index positions regardless of delay',
    prompt: 'What gets logged?',
    codeSnippet: `const slow = new Promise((r) => setTimeout(() => r("First"), 20));
const fast = Promise.resolve("Second");
Promise.all([slow, fast]).then((res) => console.log(res.join(",")));`,
    explanation:
      '`slow` sits at index 0 and `fast` sits at index 1, so `Promise.all` always resolves to `["First", "Second"]`.',
    hints: ['Input order determines output order!'],
    options: [
      'First,Second',
      'Second,First',
      'Second',
      'First',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `[slow, fast]` always resolves to `["First", "Second"]`.',
      'Completion speed does not reorder `Promise.all` results.',
      'Both values are returned in the array.',
      'Both values are returned in the array.',
    ],
    executionSequence: [
      '`fast` settles first (`"Second"`), saved at slot 1.',
      '`slow` settles at 20ms (`"First"`), saved at slot 0.',
      'Logs `"First,Second"`.',
    ],
  },
  {
    id: 'w2-comb-q9',
    topicId: 'week-2/promise-combinators',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'race-rejection-wins',
    learningObjective: 'Observe Promise.race settling with whichever finishes first—value or error',
    prompt: 'Which message logs when `fastFail` runs in 5ms and `slowOk` takes 25ms?',
    codeSnippet: `const fastFail = new Promise((_, rej) => setTimeout(() => rej(new Error("boom")), 5));
const slowOk = new Promise((res) => setTimeout(() => res("ok"), 25));
Promise.race([fastFail, slowOk])
  .then((v) => console.log("OK:", v))
  .catch((e) => console.log("ERR:", e.message));`,
    explanation:
      'In `Promise.race`, `fastFail` settles first at 5ms—so `.catch()` catches `"boom"` right away.',
    hints: ['Who crossed the finish line first at 5ms?'],
    options: [
      'ERR: boom',
      'OK: ok',
      'ERR: AggregateError',
      'Nothing logs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `race` adopts the first settled promise whether fulfilled or rejected.',
      '`slowOk` finishes too late (25ms vs 5ms).',
      '`AggregateError` only comes from `Promise.any`, not `Promise.race`.',
      '`.catch` runs cleanly at 5ms.',
    ],
    executionSequence: [
      '`fastFail` rejects after 5ms.',
      '`Promise.race` immediately rejects -> `.catch` logs `"ERR: boom"`.',
    ],
  },
  {
    id: 'w2-comb-q10',
    topicId: 'week-2/promise-combinators',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'allsettled-output-shape',
    learningObjective: 'Inspect exact status strings in Promise.allSettled',
    prompt: 'What status summary prints?',
    codeSnippet: `Promise.allSettled([
  Promise.resolve(10),
  Promise.reject(new Error("bad"))
]).then((items) => console.log(items.map((x) => x.status).join("|")));`,
    explanation:
      '`Promise.allSettled` wraps every outcome into `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.',
    hints: ['Notice the two exact status labels used by `allSettled`.'],
    options: [
      'fulfilled|rejected',
      'resolved|rejected',
      'ok|error',
      'fulfilled|fulfilled',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: exact status strings are `"fulfilled"` and `"rejected"`.',
      'The spec word is `"fulfilled"`, not `"resolved"`.',
      'The property uses `"fulfilled"` / `"rejected"`.',
      'The second promise rejected.',
    ],
    executionSequence: [
      'Item 0 -> `{ status: "fulfilled", value: 10 }`.',
      'Item 1 -> `{ status: "rejected", reason: Error("bad") }`.',
      'Logs `"fulfilled|rejected"`.',
    ],
  },
  {
    id: 'w2-comb-q11',
    topicId: 'week-2/promise-combinators',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'empty-array-edge-cases',
    learningObjective: 'Check behavior of Promise combinators when given an empty array []',
    prompt: 'Check what `Promise.all([])` and `Promise.allSettled([])` resolve to.',
    codeSnippet: `Promise.all([
  Promise.all([]),
  Promise.allSettled([])
]).then(([a, b]) => console.log(a.length, b.length));`,
    explanation:
      'Passing `[]` to `Promise.all([])` or `Promise.allSettled([])` resolves cleanly right away with `[]`! (Watch out: `Promise.race([])` stays pending FOREVER, and `Promise.any([])` rejects immediately!).',
    hints: ['Does `Promise.all([])` resolve with `[]` immediately?'],
    options: ['0 0', 'Throws TypeError', 'Hangs forever', '1 1'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: both `Promise.all([])` and `Promise.allSettled([])` fulfill with empty array `[]` (length `0`).',
      'Both handle empty arrays cleanly.',
      'Only `Promise.race([])` hangs forever.',
      'Both output arrays are empty (`0`).',
    ],
    executionSequence: [
      '`Promise.all([])` resolves to `[]`.',
      '`Promise.allSettled([])` resolves to `[]`.',
      'Logs `0 0`.',
    ],
  },
  {
    id: 'w2-comb-q12',
    topicId: 'week-2/promise-combinators',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'sequential-await-instead-of-all',
    learningObjective: 'Spot accidental sequential waiting when requests do not depend on each other',
    prompt:
      '`loadProfilePage()` takes 2 seconds even though `fetchUser()` and `fetchSettings()` take 1 second each and do NOT depend on each other. Why?',
    codeSnippet: `async function loadProfilePage() {
  const user = await fetchUser();       // waits 1s
  const settings = await fetchSettings(); // waits another 1s!
  return { user, settings };
}`,
    explanation:
      'Writing two separate `await` statements one after another forces `fetchSettings()` to sit idle until `fetchUser()` finishes. Use `Promise.all([fetchUser(), fetchSettings()])` to run both at the same time in 1 second total!',
    hints: ['Do `fetchUser()` and `fetchSettings()` need each other’s results first?'],
    options: [
      'Two back-to-back `await` calls wait sequentially; `Promise.all` runs independent calls together',
      '`async` functions always take double time per variable',
      '`fetchSettings()` resets `fetchUser()` unless placed second',
      '`return { user, settings }` triggers a third network request',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: fire independent requests together with `Promise.all()` to cut wait time in half.',
      'Delay came from waiting for step 1 before even starting step 2.',
      'Order in memory does not reset results.',
      'Returning the object is instant.',
    ],
  },
  {
    id: 'w2-comb-q13',
    topicId: 'week-2/promise-combinators',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-with-allsettled',
    learningObjective: 'Fix a batch job reporter that crashes on one failed item using Promise.allSettled',
    prompt:
      '`collectSuccessful(promises)` crashes completely whenever ANY promise in `promises` rejects because it uses `Promise.all`! Update `collectSuccessful` to return an array containing ONLY the values of promises that fulfilled cleanly (keeping order).',
    codeSnippet: `async function collectSuccessful(promises) {
  return await Promise.all(promises);
}`,
    starterCode: `async function collectSuccessful(promises) {
  return await Promise.all(promises);
}`,
    explanation:
      '`await Promise.allSettled(promises)` captures every outcome safely so you can filter `r.status === "fulfilled"` and map `.value`.',
    hints: ['Switch `Promise.all` to `Promise.allSettled`, then filter `item.status === "fulfilled"` and map `item.value`.'],
    testCases: [
      {
        id: 'w2-comb-fix1-1',
        description: 'collects all successful values and ignores failures',
        assertionCode:
          'const out = await collectSuccessful([Promise.resolve("A"), Promise.reject(new Error("fail")), Promise.resolve("C")]); assert.deepEqual(out, ["A", "C"]);',
      },
      {
        id: 'w2-comb-fix1-2',
        description: 'returns empty array if every promise rejects',
        assertionCode:
          'const out = await collectSuccessful([Promise.reject(new Error("x")), Promise.reject(new Error("y"))]); assert.deepEqual(out, []);',
      },
    ],
  },
  {
    id: 'w2-comb-q14',
    topicId: 'week-2/promise-combinators',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'race-vs-any-fallback-fix',
    learningObjective: 'Replace Promise.race with Promise.any when looking for first successful backup mirror',
    prompt:
      '`fetchFastestSuccess(mirrors)` uses `Promise.race(mirrors)`, which fails completely if mirror #1 rejects in 5ms even though mirror #2 succeeds in 15ms! Fix `fetchFastestSuccess` so it returns the first successful mirror, or rejects only if ALL mirrors fail.',
    codeSnippet: `function fetchFastestSuccess(mirrors) {
  return Promise.race(mirrors);
}`,
    starterCode: `function fetchFastestSuccess(mirrors) {
  return Promise.race(mirrors);
}`,
    explanation:
      '`Promise.any(mirrors)` ignores individual rejections until one succeeds, rejecting cleanly with `AggregateError` only if every mirror fails.',
    hints: ['Swap `Promise.race` for `Promise.any`.'],
    testCases: [
      {
        id: 'w2-comb-fix2-1',
        description: 'ignores quick rejection and resolves with fastest fulfillment',
        assertionCode:
          'const fastFail = new Promise((_, rej) => setTimeout(() => rej(new Error("503")), 5)); const ok = new Promise((res) => setTimeout(() => res("cdn-2"), 15)); assert.equal(await fetchFastestSuccess([fastFail, ok]), "cdn-2");',
      },
      {
        id: 'w2-comb-fix2-2',
        description: 'rejects if every mirror fails',
        assertionCode:
          'await assert.rejects(() => fetchFastestSuccess([Promise.reject(new Error("1")), Promise.reject(new Error("2"))]));',
      },
    ],
  },
  {
    id: 'w2-comb-q15',
    topicId: 'week-2/promise-combinators',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'parallel-summary-allsettled',
    learningObjective: 'Partition allSettled results into { succeeded, failedCount }',
    prompt:
      'Write `async function summarizeTasks(promises)` using `Promise.allSettled` that returns `{ succeeded: [...fulfilledValues], failedCount }` where `failedCount` is how many promises rejected.',
    requirements: [
      'Return fulfilled values inside `succeeded` in original order.',
      'Count all rejected items in `failedCount`.',
    ],
    examples: [
      {
        input: 'await summarizeTasks([Promise.resolve(1), Promise.reject("x"), Promise.resolve(2)])',
        output: '{ succeeded: [1, 2], failedCount: 1 }',
      },
    ],
    starterCode: `async function summarizeTasks(promises) {
  // Implement using Promise.allSettled
}`,
    explanation:
      '`Promise.allSettled` lets you gather every fulfilled value and count every error cleanly in a single pass.',
    hints: ['Loop through `const settled = await Promise.allSettled(promises)`.'],
    testCases: [
      {
        id: 'w2-comb-code1-1',
        description: 'separates fulfilled values and counts rejections accurately',
        assertionCode:
          'const res = await summarizeTasks([Promise.resolve("ok"), Promise.reject(new Error("bad")), Promise.resolve(42)]); assert.deepEqual(res, { succeeded: ["ok", 42], failedCount: 1 });',
      },
    ],
  },
  {
    id: 'w2-comb-q16',
    topicId: 'week-2/promise-combinators',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'race-timeout-pattern',
    learningObjective: 'Use Promise.race cleanly with timer cleanup to enforce a deadline',
    prompt:
      'Write `raceWithDeadline(promise, limitMs)` that races `promise` against a `setTimeout` rejecting with `new Error("Timeout")` after `limitMs`. Clean up the timer (`clearTimeout`) in `.finally()` if `promise` finishes early!',
    requirements: [
      'Resolve with `promise`’s value if it finishes before `limitMs`.',
      'Reject with `"Timeout"` error if `limitMs` expires first.',
      'Clear the timeout handle when `promise` finishes early.',
    ],
    examples: [
      { input: 'await raceWithDeadline(Promise.resolve("ok"), 100)', output: '"ok"' },
    ],
    starterCode: `function raceWithDeadline(promise, limitMs) {
  // Use Promise.race and clearTimeout cleanup
}`,
    explanation:
      'Racing against a timer rejects promptly on slow tasks, and calling `clearTimeout(id)` stops dangling background timers.',
    hints: [
      'Store `let id;`, build `const timer = new Promise((_, rej) => { id = setTimeout(() => rej(new Error("Timeout")), limitMs); });`, and return `Promise.race([promise, timer]).finally(() => clearTimeout(id))`.',
    ],
    testCases: [
      {
        id: 'w2-comb-code2-1',
        description: 'returns fast value and rejects slow task cleanly',
        assertionCode:
          'assert.equal(await raceWithDeadline(Promise.resolve("fast"), 50), "fast"); const slow = new Promise((r) => setTimeout(() => r("late"), 60)); await assert.rejects(() => raceWithDeadline(slow, 15));',
      },
    ],
  },
];
