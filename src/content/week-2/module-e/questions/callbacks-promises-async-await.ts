import type { PracticeQuestion } from '@/content/types';

export const callbacksPromisesAsyncAwaitQuestions: PracticeQuestion[] = [
  {
    id: 'w2-prom-q1',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'promise-three-states',
    learningObjective: 'Know the three Promise states and that settling is permanent',
    prompt:
      'What are the three possible states of a JavaScript `Promise`, and can a fulfilled Promise later reject?',
    explanation:
      'A Promise starts `pending`, then settles once into either `fulfilled` (success) or `rejected` (error). Once settled, its state never changes again.',
    hints: ['Think about pending vs settled (`fulfilled` or `rejected`).'],
    options: [
      '`pending`, `fulfilled`, `rejected`—once settled, it can never change again',
      '`waiting`, `running`, `completed`—and it resets back to `waiting` after `.then()`',
      '`pending`, `resolved`, `retrying`—and it can fail again later',
      '`idle`, `active`, `paused`—toggled anytime by `.finally()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: a Promise settles once forever (`fulfilled` or `rejected`).',
      'Those are not JavaScript Promise state names.',
      'Once `resolve()` or `reject()` settles it, later calls are ignored.',
      '`.finally()` runs cleanup without changing the Promise’s settled result.',
    ],
  },
  {
    id: 'w2-prom-q2',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'then-returns-new-promise',
    learningObjective: 'Know why .then() chaining avoids deeply nested callback pyramids',
    prompt:
      'Why does calling `.then()` allow writing a flat chain (`a().then(b).then(c)`) instead of deeply nested callbacks?',
    explanation:
      'Every `.then()` call always returns a brand-new `Promise` wrapping whatever your callback returned—so if your callback returns another Promise, the chain waits automatically!',
    hints: ['Check what `.then(...)` gives back to the caller.'],
    options: [
      'Every `.then()` returns a new `Promise`, passing returned values or awaiting returned Promises cleanly',
      '`.then()` pauses the JavaScript thread synchronously like a `for` loop',
      '`.then()` returns the original `Promise` object unchanged',
      '`.then()` only allows 2 chained steps maximum',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: returning a value resolves the next `.then()`, and returning a Promise unwraps it automatically.',
      'Promise chaining never blocks the main thread.',
      '`.then()` creates a fresh Promise for the next step in the pipeline.',
      'Chains can be as long as needed.',
    ],
  },
  {
    id: 'w2-prom-q3',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'catch-recovery',
    learningObjective: 'Know how .catch() handles errors and can recover the chain',
    prompt:
      'In `step1().then(step2).catch(recover).then(step3)`, what happens if `step1()` rejects with an error and `recover()` returns `"fallback"`?',
    explanation:
      '`step2` is skipped because the error jumps straight down to `.catch(recover)`. Because `recover` returns `"fallback"` normally (without throwing), `step3` runs next receiving `"fallback"`!',
    hints: ['Does `.catch()` stop the chain or turn a returned recovery value back into a fulfilled Promise?'],
    options: [
      '`step2` is skipped, `recover` runs, and `step3` runs next receiving `"fallback"`',
      '`step2` runs with `undefined` and `step3` never runs',
      '`step3` crashes automatically even after `.catch()`',
      'The entire chain stops permanently after `recover` runs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: returning a plain value inside `.catch()` heals the chain so `.then(step3)` runs with `"fallback"`.',
      'Rejections jump straight past `.then(step2)` until a `.catch` handles them.',
      'If `recover` does not rethrow, `.catch()` handles the failure cleanly.',
      'Only if `.catch()` throws a new error (or returns a rejected Promise) do downstream `.then()` steps get skipped.',
    ],
  },
  {
    id: 'w2-prom-q4',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'async-always-returns-promise',
    learningObjective: 'Know that every async function returns a Promise even when returning a plain value',
    prompt:
      'Suppose `async function getPort() { return 3000; }`. What does calling `const p = getPort()` return right away?',
    explanation:
      'Marking a function `async` guarantees it ALWAYS returns a `Promise`. Returning `3000` simply returns a `Promise` fulfilled with `3000`.',
    hints: ['Does calling an `async` function return `3000` directly or `Promise<3000>`?'],
    options: [
      'A `Promise` resolved to `3000`—callers need `await getPort()` or `.then()` to read `3000`',
      'The number `3000` directly',
      '`undefined` unless there is an `await` inside the body',
      'Throws a SyntaxError if no `await` keyword appears inside',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `async` functions always wrap their return value (or thrown error) in a `Promise`.',
      'Without `await`, `p` is a Promise object (`p instanceof Promise === true`), not `3000`.',
      'Returning `3000` resolves the Promise to `3000`.',
      'An `async` function is valid even with zero `await` keywords inside.',
    ],
  },
  {
    id: 'w2-prom-q5',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'finally-ignores-return-value',
    learningObjective: 'Know that .finally() passes through the original value or error without receiving arguments',
    prompt:
      'What does `Promise.resolve("A").finally(() => "B").then((v) => console.log(v))` print?',
    explanation:
      '`.finally()` receives ZERO arguments and its normal return value (`"B"`) is ignored! It exists only for cleanup (like turning off a loading spinner) and lets `"A"` pass right through.',
    hints: ['Does `.finally()` change the resolved value of the Promise chain?'],
    options: [
      '"A" — `.finally()` passes the original settled value straight through',
      '"B" — `.finally()` replaces `"A"` with `"B"`',
      '`undefined` — `.finally()` takes no args and clears `"A"`',
      'Throws TypeError because `.finally()` cannot return a string',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `"A"` flows right past `.finally()` (`.finally()` only alters outcome if it throws or returns a rejected Promise).',
      'Returning `"B"` in `.finally()` is ignored.',
      'The upstream value `"A"` continues cleanly to the next `.then()`.',
      'Strings returned from `.finally()` are safely ignored.',
    ],
  },
  {
    id: 'w2-prom-q6',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'scenario',
    difficulty: 'beginner',
    conceptTag: 'callback-hell-to-async',
    learningObjective: 'Understand why Promises/async-await replaced deeply nested error-first callbacks',
    prompt:
      'You have 3 nested callbacks (`getUser(id, (err, u) => getOrders(u, (err2, o) => getInvoice(o, ...)))`) where every level repeats `if (err) return onError(err)`. What problem does rewriting with `async/await` + one `try/catch` solve?',
    explanation:
      'Writing flat `await` lines inside one `try/catch` removes sideways pyramid nesting and lets one `catch (err)` catch failures from ALL three async steps in one place.',
    hints: ['Compare repeated `if (err)` checks at 3 indentation depths against one `try { ... } catch (err)`.'],
    options: [
      'Flattens deep nested pyramids and catches errors from every step in one `try/catch` block',
      'Makes the server respond 10x faster over Wi-Fi',
      'Deletes the need for error handling completely',
      'Forces timers to run synchronously',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: unified error bubbling and clean top-to-bottom readability are why Promises and `async/await` exist.',
      'Code style does not speed up physical network latency.',
      'Network requests can still fail—`try/catch` handles them cleanly.',
      '`await` stays non-blocking on the Event Loop.',
    ],
  },
  {
    id: 'w2-prom-q7',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'try-catch-needs-await',
    learningObjective: 'Notice why return promise without await skips an enclosing try/catch',
    prompt:
      'Inside `async function save() { try { return apiCall(); } catch (e) { return "safe"; } }`, when `apiCall()` rejects, why does `catch (e)` NEVER catch the error?',
    explanation:
      'Without `await`, `return apiCall()` returns the rejected Promise immediately BEFORE `try/catch` finishes—so the caller gets the unhandled rejection! Use `return await apiCall();` inside `try/catch`.',
    hints: ['Compare `return apiCall()` vs `return await apiCall()` inside a `try/catch` block.'],
    options: [
      'Missing `await` exits `try` immediately with the raw Promise before it rejects—write `return await apiCall()`',
      '`try/catch` blocks never work inside `async` functions',
      'Calling `return` ignores `finally` and `catch` syntax in ES6',
      '`apiCall()` rejected synchronously instead of asynchronously',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: inside `try/catch`, `return await` is essential so rejections pause and land inside `catch (e)`.',
      '`try/catch` works cleanly on every `await` expression inside `async` functions.',
      '`return` exits synchronously only if you skip `await`.',
      'Both sync throws and awaited rejections hit `catch` if `await` is used.',
    ],
  },
  {
    id: 'w2-prom-q8',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'chain-value-passing',
    learningObjective: 'Trace value transformation along a .then() chain',
    prompt: 'What does the final `.then()` log?',
    codeSnippet: `Promise.resolve(5)
  .then((x) => x * 2)
  .then((x) => x + 3)
  .then((x) => console.log(x));`,
    explanation:
      'First `.then` receives `5` and returns `10`. Second `.then` receives `10` and returns `13`. Final `.then` logs `13`.',
    hints: ['Each `.then()` receives whatever the previous `.then()` returned.'],
    options: ['13', '8', '5', 'undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `5 -> 10 -> 13`.',
      'Must multiply by 2 first (`5 * 2 = 10`, then `+ 3`).',
      'Each `.then` transforms the value cleanly.',
      'Implicit arrow returns pass the computed number along.',
    ],
    executionSequence: [
      'Starts fulfilled with `5`.',
      'First `.then` returns `10`.',
      'Second `.then` returns `13`.',
      'Logs `13`.',
    ],
  },
  {
    id: 'w2-prom-q9',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'skip-then-on-reject',
    learningObjective: 'Trace rejection jumping past multiple .then handlers straight to .catch()',
    prompt: 'Which letters get printed when line 2 throws?',
    codeSnippet: `Promise.resolve("ok")
  .then(() => { throw new Error("boom"); })
  .then(() => console.log("A"))
  .catch(() => { console.log("B"); return "fixed"; })
  .then((val) => console.log(val));`,
    explanation:
      'Line 2 throws, skipping `"A"` completely. `.catch` logs `"B"` and returns `"fixed"`, so the final `.then` logs `"fixed"`.',
    hints: ['Errors skip `.then()`, and returning a normal value from `.catch()` heals the chain!'],
    options: ['B then fixed', 'A then B then fixed', 'B only', 'boom then A'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `"A"` is skipped, `"B"` runs inside `.catch`, then `"fixed"` logs in the final `.then`.',
      'Throwing inside step 1 skips downstream `.then(() => log("A"))`.',
      'Returning `"fixed"` from `.catch` resumes the following `.then`.',
      'The error is caught cleanly.',
    ],
    executionSequence: [
      'Step 1 throws `"boom"`.',
      '`.then("A")` skipped.',
      '`.catch` logs `"B"` and resolves `"fixed"`.',
      'Final `.then` logs `"fixed"`.',
    ],
  },
  {
    id: 'w2-prom-q10',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'try-catch-finally-async',
    learningObjective: 'Trace try / catch / finally inside an async function',
    prompt: 'What words log in order?',
    codeSnippet: `async function save() {
  try {
    await Promise.reject(new Error("fail"));
    console.log("OK");
  } catch (_err) {
    console.log("CATCH");
  } finally {
    console.log("FINALLY");
  }
}
save();`,
    explanation:
      'The rejected Promise jumps straight to `catch` (skipping `"OK"`), logs `"CATCH"`, and then `finally` always runs (`"FINALLY"`).',
    hints: ['Does `finally` run even after `catch` handled an error?'],
    options: [
      'CATCH then FINALLY',
      'OK then FINALLY',
      'CATCH only',
      'FINALLY then CATCH',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `"OK"` is skipped, `catch` prints `"CATCH"`, then `finally` prints `"FINALLY"`.',
      '`await Promise.reject(...)` throws inside `try`, skipping `"OK"`.',
      '`finally` runs whether `try` passes or fails.',
      '`catch` runs before `finally`.',
    ],
    executionSequence: [
      '`await Promise.reject(...)` jumps to `catch`.',
      '`catch` logs `"CATCH"`.',
      '`finally` logs `"FINALLY"`.',
    ],
  },
  {
    id: 'w2-prom-q11',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'settle-once-ignore-second',
    learningObjective: 'Verify resolve/reject after the first call is ignored',
    prompt: 'What does this Promise resolve to?',
    codeSnippet: `const p = new Promise((resolve, reject) => {
  resolve("first");
  reject(new Error("late error"));
  resolve("second");
});
p.then((v) => console.log("val:", v)).catch(() => console.log("err"));`,
    explanation:
      'A Promise locks on the very first `resolve("first")`. Later calls to `reject(...)` and `resolve("second")` do nothing at all.',
    hints: ['Can a Promise settle more than once?'],
    options: [
      'val: first',
      'err',
      'val: second',
      'val: first then err',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: the first `resolve("first")` settles `p` forever.',
      '`reject` came too late after `resolve("first")`.',
      'The second `resolve` is ignored.',
      'A Promise never fires both `.then` and `.catch` for one settlement.',
    ],
    executionSequence: [
      '`resolve("first")` fulfills `p`.',
      '`reject` and second `resolve` are ignored.',
      '`.then` prints `"val: first"`.',
    ],
  },
  {
    id: 'w2-prom-q12',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'missing-return-in-then',
    learningObjective: 'Spot forgetting return inside a curly-brace .then() block',
    prompt:
      'Why does the second `.then` log `undefined` instead of `20`?',
    codeSnippet: `Promise.resolve(10)
  .then((n) => {
    n * 2;
  })
  .then((val) => console.log(val)); // Logs undefined!`,
    explanation:
      'Inside `{ ... }` curly braces, you MUST write `return n * 2;`. Without `return`, the callback returns `undefined` to the next `.then()`.',
    hints: ['Look at lines 2–4: is anything returned from `{ n * 2; }`?'],
    options: [
      'Curly braces `{ n * 2; }` need an explicit `return n * 2;` so the next `.then` gets `20`',
      'Promises cannot pass numbers across two `.then` steps',
      'Multiplication `*` always breaks inside Promises',
      '`.then()` deletes primitives automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: write `{ return n * 2; }` or drop braces `(n) => n * 2`.',
      'Chained `.then()` passes any returned value cleanly.',
      'Normal math works identically inside callbacks.',
      'Only the missing `return` caused `undefined`.',
    ],
  },
  {
    id: 'w2-prom-q13',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'missing-return-await-try',
    learningObjective: 'Fix a try/catch async helper that missed await before returning',
    prompt:
      '`safeParseUser(loader)` forgets `await` before `return loader()`, so when `loader()` rejects, `catch` never catches the error and returns `"fallback"`! Fix `safeParseUser` cleanly.',
    codeSnippet: `async function safeParseUser(loader) {
  try {
    return loader();
  } catch (_err) {
    return "fallback";
  }
}`,
    starterCode: `async function safeParseUser(loader) {
  try {
    return loader();
  } catch (_err) {
    return "fallback";
  }
}`,
    explanation:
      'Changing `return loader();` to `return await loader();` pauses `safeParseUser` inside the `try` block until `loader()` settles, letting `catch` return `"fallback"` when it fails.',
    hints: ['Add `await` right before `loader()` inside the `try` block.'],
    testCases: [
      {
        id: 'w2-prom-fix1-1',
        description: 'returns resolved value on success and "fallback" on rejection',
        assertionCode:
          'assert.equal(await safeParseUser(() => Promise.resolve("Asha")), "Asha"); assert.equal(await safeParseUser(() => Promise.reject(new Error("down"))), "fallback");',
      },
    ],
  },
  {
    id: 'w2-prom-q14',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'promisify-callback-cleanup',
    learningObjective: 'Convert an error-first Node/browser callback function into a Promise cleanly',
    prompt:
      '`loadItemAsync(fetchWithCb, id)` passes `(err, data)` wrong—ignoring `err` and resolving `undefined`! Fix `loadItemAsync` so `fetchWithCb(id, cb)` rejects with `err` if `err` is truthy, and resolves with `data` otherwise.',
    codeSnippet: `function loadItemAsync(fetchWithCb, id) {
  return new Promise((resolve, _reject) => {
    fetchWithCb(id, (err, data) => {
      resolve(data);
    });
  });
}`,
    starterCode: `function loadItemAsync(fetchWithCb, id) {
  return new Promise((resolve, _reject) => {
    fetchWithCb(id, (err, data) => {
      resolve(data);
    });
  });
}`,
    explanation:
      'Checking `if (err) { reject(err); return; }` before `resolve(data)` properly propagates callback errors to `.catch()` / `try/catch`.',
    hints: ['Check `if (err) return reject(err);` inside the `(err, data)` callback, and rename `_reject` to `reject`.'],
    testCases: [
      {
        id: 'w2-prom-fix2-1',
        description: 'resolves data when err is null and rejects when err is provided',
        assertionCode:
          'const ok = (id, cb) => setTimeout(() => cb(null, "item-" + id), 5); const fail = (_id, cb) => setTimeout(() => cb(new Error("404")), 5); assert.equal(await loadItemAsync(ok, 7), "item-7"); await assert.rejects(() => loadItemAsync(fail, 7));',
      },
    ],
  },
  {
    id: 'w2-prom-q15',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'async-chain-steps',
    learningObjective: 'Compose sequential async steps cleanly using async/await and error handling',
    prompt:
      'Write `async function runPipeline(getUser, getScore, userId)` that awaits `user = await getUser(userId)`, awaits `score = await getScore(user.name)`, and returns `{ name: user.name, score }`. If either call throws/rejects, catch the error and return `{ name: "Guest", score: 0 }`.',
    requirements: [
      'Call `getUser(userId)` first, then `getScore(user.name)`.',
      'Return `{ name: "Guest", score: 0 }` inside `catch` if anything fails.',
    ],
    examples: [
      { input: 'await runPipeline(uFn, sFn, 1)', output: '{ name: "Asha", score: 95 }' },
    ],
    starterCode: `async function runPipeline(getUser, getScore, userId) {
  // Implement async/await with try/catch fallback
}`,
    explanation:
      'Using one `try/catch` around both dependent `await` lines handles failures at either step in one readable place.',
    hints: ['Use `try { const user = await getUser(userId); const score = await getScore(user.name); return { name: user.name, score }; } catch { return { name: "Guest", score: 0 }; }`.'],
    testCases: [
      {
        id: 'w2-prom-code1-1',
        description: 'resolves combined object or fallback on either failure',
        assertionCode:
          'const okUser = async (id) => ({ name: "U" + id }); const okScore = async (n) => n.length * 10; assert.deepEqual(await runPipeline(okUser, okScore, 5), { name: "U5", score: 20 }); assert.deepEqual(await runPipeline(async () => { throw new Error("fail"); }, okScore, 5), { name: "Guest", score: 0 });',
      },
    ],
  },
  {
    id: 'w2-prom-q16',
    topicId: 'week-2/callbacks-promises-async-await',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'always-cleanup-finally',
    learningObjective: 'Ensure cleanup callback runs whether async task passes or fails without swallowing errors',
    prompt:
      'Write `async function withLoadingFlag(taskFn, state)` that sets `state.loading = true` before awaiting `taskFn()`, returns its result if it succeeds, lets any error re-throw if `taskFn()` rejects, and ALWAYS sets `state.loading = false` inside `finally`.',
    requirements: [
      'Set `state.loading = true` right away and `state.loading = false` in `finally`.',
      'Do NOT swallow errors—let rejections bubble cleanly.',
    ],
    examples: [
      { input: 'await withLoadingFlag(async () => "ok", state)', output: '"ok" and state.loading === false' },
    ],
    starterCode: `async function withLoadingFlag(taskFn, state) {
  // Use try / finally without swallowing errors
}`,
    explanation:
      '`try { return await taskFn(); } finally { state.loading = false; }` guarantees cleanup even when `taskFn()` fails, while preserving both return values and thrown errors.',
    hints: ['Notice `try / finally` (without `catch`) runs cleanup while letting errors continue upward!'],
    testCases: [
      {
        id: 'w2-prom-code2-1',
        description: 'clears loading flag on both success and failure while preserving errors',
        assertionCode:
          'const s1 = { loading: false }; const res = await withLoadingFlag(async () => { assert.equal(s1.loading, true); return 99; }, s1); assert.equal(res, 99); assert.equal(s1.loading, false); const s2 = { loading: false }; await assert.rejects(() => withLoadingFlag(async () => { throw new Error("err"); }, s2)); assert.equal(s2.loading, false);',
      },
    ],
  },
];
