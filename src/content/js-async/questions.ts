import type { PracticeQuestion } from '@/content/types';

export const jsAsyncQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-async/sync-vs-async-callbacks-hell (5 questions)
  // =========================================================================
  {
    id: 'async-cb-q1',
    topicId: 'js-async/sync-vs-async-callbacks-hell',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'sync-stack-runs-before-timer',
    learningObjective: 'Trace how synchronous lines execute completely before a scheduled `setTimeout(..., 0)` runs.',
    prompt: 'What order do these three `console.log` statements print in JavaScript?',
    codeSnippet: `console.log("1-start");
setTimeout(() => console.log("2-timer"), 0);
console.log("3-end");`,
    options: [
      '1-start, 3-end, 2-timer',
      '1-start, 2-timer, 3-end',
      '2-timer, 1-start, 3-end',
      '3-end, 1-start, 2-timer',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`setTimeout(..., 0)` delegates the timer to the Host Web API and continues synchronously to `"3-end"` before returning to queued callbacks (`"2-timer"`).',
      'Even `0ms` waits until the current synchronous script finishes completely.',
      'Sync line 1 ALWAYS runs before timers.',
      'Lines on the main Call Stack run strictly top-to-bottom.',
    ],
    executionSequence: [
      'Logs `"1-start"` synchronously.',
      'Registers 0ms timer with host API; main script continues.',
      'Logs `"3-end"`, empties Call Stack, then host delivers `"2-timer"`.',
    ],
    explanation:
      '`setTimeout(fn, delay)` hands off timing to the browser/Node host environment and NEVER pauses the current synchronous script.',
    hints: ['Can ANY `setTimeout` callback interrupt synchronous code already running on the Call Stack?'],
    lessonSectionHint: 'Sync Stack vs Host Async Scheduling',
  },
  {
    id: 'async-cb-q2',
    topicId: 'js-async/sync-vs-async-callbacks-hell',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'cannot-return-from-settimeout-callback',
    learningObjective: 'Know why async results must flow through callbacks or Promises rather than `return` from `setTimeout`.',
    prompt:
      'Why does writing `function loadId() { let id = null; setTimeout(() => { id = 42; }, 10); return id; }` always return `null` instead of `42`?',
    options: [
      'Because `return id` executes synchronously right away, long before the 10ms callback updates `id`',
      'Because `let` bindings inside `loadId` throw away updates from inner functions',
      'Because `setTimeout` clears all local numbers to `null`',
      'Because arrow callbacks cannot modify outer `let` bindings',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'The `return id` line finishes at 0ms while `id = 42` won’t happen until >= 10ms later! Async values must return a **Promise** (or invoke a callback when ready).',
      'Closures update outer `let` bindings fine — the timing order broke it!',
      '`setTimeout` does not overwrite `id`.',
      'Arrow closures freely mutate captured `let` bindings.',
    ],
    explanation:
      'You cannot synchronously `return` a value produced asynchronously later — callers must accept a callback `loadId(cb)` or `await` a returned `Promise`.',
    hints: ['Check WHEN `return id` executes relative to the 10ms timer callback.'],
    lessonSectionHint: 'Why Sync Return Fails Async Data',
  },
  {
    id: 'async-cb-q3',
    topicId: 'js-async/sync-vs-async-callbacks-hell',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'callback-hell-inversion-of-control',
    learningObjective: 'Identify why deeply nested callbacks ("callback hell") and Inversion of Control motivated Promises.',
    prompt:
      'Beyond sideways "pyramid of doom" indentation, what major safety problem ("Inversion of Control") occurs when passing your critical `onSuccess` callback to third-party helper code?',
    options: [
      'You surrender control to external code that might accidentally invoke your callback zero times, twice (double-charging!), or forget error handling completely',
      'Nested callbacks run slower ONLY because indentation contains spaces',
      'JavaScript allows at most 3 levels of nested callback functions',
      'Error-first callbacks `(err, data)` cannot accept objects as `data`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Promises fix Inversion of Control by guaranteeing a Promise settles AT MOST ONCE (`fulfilled` OR `rejected`) rather than letting third-party code call your continuation repeatedly!',
      'Indentation doesn’t hurt speed — tangled error flow and lost control over when/how often callbacks fire do!',
      'Nesting has no arbitrary 3-level limit.',
      '`(err, data)` passes arbitrary objects cleanly as `data`.',
    ],
    explanation:
      'Promises solve both **callback nesting readability** AND **Inversion of Control** (guaranteed single immutable settlement + unified `.catch` error bubbling).',
    hints: ['What happens if a buggy third-party SDK accidentally calls your `onPaid()` callback twice?'],
    lessonSectionHint: 'Callback Hell & Inversion of Control',
  },
  {
    id: 'async-cb-q4',
    topicId: 'js-async/sync-vs-async-callbacks-hell',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'node-error-first-callback-convention',
    learningObjective: 'Recognize classic Node-style error-first `(err, result)` callbacks.',
    prompt:
      'In Node.js error-first callback style `readFile(path, (err, data) => { ... })`, what should you check on line 1 of the callback?',
    options: [
      '`if (err) { handleError(err); return; }` first before touching `data`',
      'Check `if (!data)` and ignore `err` completely',
      'Wrap the outer `readFile(...)` call in synchronous `try/catch`',
      'Read `data.length` immediately assuming success',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Passing error as argument #1 (`null` on success) forces checking `if (err) return handleError(err);` before using `data`.',
      'An empty file `""` makes `!data` truthy even on valid reads!',
      'Synchronous `try/catch` around `readFile()` misses later asynchronous I/O errors.',
      '`data` may be `undefined` when `err` is populated.',
    ],
    explanation:
      'Error-first `(err, result)` puts failure upfront (`if (err) return ...`) so successful code runs only when `err == null`.',
    hints: ['Why did classic Node APIs reserve the VERY FIRST callback parameter for `err`?'],
    lessonSectionHint: 'Error-First Callbacks (err, data)',
  },
  {
    id: 'async-cb-q5',
    topicId: 'js-async/sync-vs-async-callbacks-hell',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'run-error-first-chain',
    learningObjective: 'Bridge an error-first `(err, val)` flow cleanly and wrap into a Promise.',
    prompt:
      'Convert an error-first Node/callback helper `fetchAsync(input, cb)` into a clean Promise wrapper `toPromiseCall(fetchAsync, input)`: return a `new Promise((resolve, reject) => ...)` resolving with `data` on success or rejecting with `err` if `err` is truthy.',
    starterCode: `function toPromiseCall(callbackFn, input) {
  // Wrap error-first callbackFn(input, (err, data) => ...) in a Promise
}`,
    requirements: [
      'Invoke `callbackFn(input, (err, data) => ...)`.',
      'If `err` is truthy, call `reject(err)` cleanly; otherwise call `resolve(data)`.',
    ],
    examples: [
      { input: 'await toPromiseCall((x, cb) => cb(null, x * 2), 5)', output: '10' },
    ],
    hints: ['Return `new Promise((resolve, reject) => { callbackFn(input, (err, data) => { if (err) reject(err); else resolve(data); }); });`.'],
    testCases: [
      {
        id: 'tc-async-cb-promisify',
        description: 'Resolves data on null err and rejects cleanly on error',
        assertionCode: `
const ok = await toPromiseCall((x, cb) => setTimeout(() => cb(null, x + "!"), 5), "hi");
if (ok !== "hi!") throw new Error("Expected hi!, got " + ok);
let caught = null;
try {
  await toPromiseCall((x, cb) => setTimeout(() => cb(new Error("fail-" + x)), 5), "db");
} catch (err) {
  caught = err;
}
if (!caught || caught.message !== "fail-db") throw new Error("Rejection not forwarded cleanly");`,
      },
    ],
    referenceSolution: `function toPromiseCall(callbackFn, input) {
  return new Promise((resolve, reject) => {
    callbackFn(input, (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(data);
    });
  });
}`,
    solutionWalkthrough: [
      'Instantiate `new Promise((resolve, reject) => ...)` forwarding `input` and `(err, data)`.',
      'Reject on truthy `err` and return early so `resolve(data)` handles only success.',
    ],
    explanation:
      'Wrapping legacy `(err, data)` APIs inside `new Promise` (or Node’s `util.promisify`) upgrades callback pyramids cleanly for `async/await`.',
    lessonSectionHint: 'Promisifying Error-First Callbacks',
  },

  // =========================================================================
  // 2. js-async/async-await-and-traps (5 questions)
  // =========================================================================
  {
    id: 'async-await-q1',
    topicId: 'js-async/async-await-and-traps',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'async-before-first-await-is-sync',
    learningObjective: 'Trace how lines BEFORE the first `await` execute synchronously when calling an `async` function.',
    prompt: 'Notice `"B-before-await"` comes BEFORE `console.log("D-after-call")`. What order prints?',
    codeSnippet: `async function step() {
  console.log("B-before-await");
  await Promise.resolve();
  console.log("C-after-await");
}
console.log("A-start");
step();
console.log("D-after-call");`,
    options: [
      'A-start, B-before-await, D-after-call, C-after-await',
      'A-start, D-after-call, B-before-await, C-after-await',
      'A-start, B-before-await, C-after-await, D-after-call',
      'D-after-call, A-start, B-before-await, C-after-await',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Calling `step()` executes synchronously UP TO `await` (`"B-before-await"`), suspends the remainder `"C-after-await"` into the Microtask Queue, returns control to print `"D-after-call"`, then drains microtasks printing `"C-after-await"`!',
      'Lines before the first `await` run synchronously immediately upon invocation.',
      '`await` ALWAYS yields back to the caller synchronously (even on `Promise.resolve()`!) and resumes via microtask.',
      '`console.log("A-start")` runs first.',
    ],
    executionSequence: [
      'Prints `"A-start"` synchronously.',
      'Enters `step()`, prints `"B-before-await"`, hits `await Promise.resolve()` -> yields microtask.',
      'Caller prints `"D-after-call"`; Call Stack clears; Microtask resumes `step()` -> `"C-after-await"`.',
    ],
    explanation:
      '`async` functions run synchronously until reaching their VERY FIRST `await`—only code AFTER `await` suspends into a microtask!',
    hints: ['Does entering `async function step()` pause on line 1, or only when it hits `await`?'],
    lessonSectionHint: 'Sync Before First await vs Resumption After await',
  },
  {
    id: 'async-await-q2',
    topicId: 'js-async/async-await-and-traps',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'sequential-await-waterfall-vs-all',
    learningObjective: 'Eliminate accidental sequential waterfalls on independent network calls.',
    prompt:
      '`loadHeader()` takes 300ms for `await fetchProfile()` AND then 300ms for `await fetchAlerts()` (600ms total), even though `fetchAlerts()` needs nothing from `fetchProfile()`. How do you fix this waterfall cleanly?',
    options: [
      'Launch both simultaneously via `const [profile, alerts] = await Promise.all([fetchProfile(), fetchAlerts()])` (~300ms total)',
      'Move `fetchAlerts()` into `.forEach()`',
      'Add a second `await` keyword in front of `fetchProfile()`',
      'Remove the `async` keyword so both run synchronously',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Starting both Promises BEFORE awaiting overlaps network waiting concurrently (`max(300, 300) = ~300ms` instead of `300 + 300 = 600ms`).',
      '`.forEach` loses completion tracking altogether.',
      '`await` is single.',
      'Network requests are inherently asynchronous; removing `async` breaks `await`.',
    ],
    explanation:
      'Sequential `await a(); await b();` is ONLY needed when `b()` depends on `a()`’s output; independent fetches belong in `Promise.all([a(), b()])`.',
    hints: ['Does `fetchAlerts()` wait on any return value from `fetchProfile()`?'],
    lessonSectionHint: 'Avoiding Accidental Async Waterfalls',
  },
  {
    id: 'async-await-q3',
    topicId: 'js-async/async-await-and-traps',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'return-await-inside-try-catch',
    learningObjective: 'Know why `return await promise` is required inside `try/catch` to trap rejections.',
    prompt:
      'Why does `try { return loadUser(); } catch (err) { return null; }` inside an `async` function FAIL to catch errors thrown inside `loadUser()`?',
    options: [
      'Returning a Promise directly without `await` exits the `try/catch` block immediately before the Promise settles',
      '`try/catch` works only for synchronous `JSON.parse` errors inside `async` functions',
      '`return await` triggers infinite recursion inside `async` functions',
      'Promises never reject when returned from a function',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Without `await`, `try` finishes at microsecond 0 handing `loadUser()`’s pending Promise to the caller—so when `loadUser()` rejects 50ms later, that `catch` frame is long gone! Writing `return await loadUser()` holds `try/catch` open.',
      '`async/await` + `try/catch` DOES catch awaited Promise rejections cleanly!',
      '`return await` simply awaits settlement before returning cleanly from the `try` block.',
      'Returned rejected Promises reject on the caller unless caught via `return await` inside `try`.',
    ],
    explanation:
      'Outside `try/catch`, `return fn()` and `return await fn()` mostly match; **INSIDE `try/catch`**, ALWAYS write `return await fn()` so rejections land in your `catch` block!',
    hints: ['Check whether the `try` block is still active when `loadUser()` rejects 50ms later without `await`.'],
    lessonSectionHint: 'The return vs return await Rule in try/catch',
  },
  {
    id: 'async-await-q4',
    topicId: 'js-async/async-await-and-traps',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'fix-foreach-async-bug',
    learningObjective: 'Fix `forEach(async ...)` returning prematurely before awaited steps complete.',
    prompt:
      'Fix `saveAllSequential(items, persistFn, log)`: currently `.forEach(async ...)` pushes `"DONE"` BEFORE any `persistFn` finishes! Convert it to wait sequentially in order using `for...of`, pushing each saved result into `log` before `"DONE"`.',
    codeSnippet: `async function saveAllSequential(items, persistFn, log) {
  items.forEach(async (item) => {
    const saved = await persistFn(item);
    log.push(saved);
  });
  log.push("DONE");
}`,
    starterCode: `async function saveAllSequential(items, persistFn, log) {
  items.forEach(async (item) => {
    const saved = await persistFn(item);
    log.push(saved);
  });
  log.push("DONE");
}`,
    requirements: [
      'Run `await persistFn(item)` one-by-one sequentially in input order.',
      'Ensure `"DONE"` is pushed strictly AFTER every item finishes persisting.',
    ],
    examples: [
      { input: 'await saveAllSequential(["a", "b"], fn, log)', output: 'log becomes ["saved:a", "saved:b", "DONE"]' },
    ],
    hints: ['Replace `items.forEach(async (item) => { ... })` with `for (const item of items) { const saved = await persistFn(item); log.push(saved); }`.'],
    testCases: [
      {
        id: 'tc-async-foreach-fix',
        description: 'Persists items sequentially before appending DONE',
        assertionCode: `
const log = [];
const persist = (x) => new Promise((r) => setTimeout(() => r("saved:" + x), x === "a" ? 15 : 5));
await saveAllSequential(["a", "b"], persist, log);
if (JSON.stringify(log) !== '["saved:a","saved:b","DONE"]') {
  throw new Error("Expected sequential order before DONE, got " + JSON.stringify(log));
}`,
      },
    ],
    referenceSolution: `async function saveAllSequential(items, persistFn, log) {
  for (const item of items) {
    const saved = await persistFn(item);
    log.push(saved);
  }
  log.push("DONE");
}`,
    solutionWalkthrough: [
      'Replace `.forEach` (which ignores returned Promises completely) with `for (const item of items)`.',
      'Each `await persistFn(item)` pauses until the item saves before advancing cleanly to `"DONE"`.',
    ],
    explanation:
      'Never use `async` callbacks inside `Array.prototype.forEach`: use `for...of` for sequential awaits, or `await Promise.all(items.map(...))` for concurrent batches.',
    lessonSectionHint: 'Why async Inside forEach Fails',
  },
  {
    id: 'async-await-q5',
    topicId: 'js-async/async-await-and-traps',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'async-function-always-returns-promise',
    learningObjective: 'Remember every `async` function wraps plain return values inside a Promise automatically.',
    prompt:
      'What happens when you return primitive `42` from `async function answer() { return 42; }` and read `const res = answer()` WITHOUT `await`?',
    options: [
      '`res` is a fulfilled `Promise` (`Promise { 42 }`), NOT numeric `42`, so calling `res + 1` produces `"[object Promise]1"` unless awaited',
      '`res` equals numeric `42` immediately whenever zero `await` lines exist inside `answer`',
      'JavaScript throws a `SyntaxError` unless an `async` function uses `await` at least once',
      '`answer()` blocks synchronously until read',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Every `async` function ALWAYS returns a `Promise`—forgetting `await` on an async helper call is one of the top reasons conditions like `if (isAllowed())` turn always truthy (`Promise` object is truthy)!',
      'Even with zero `await` keywords inside, marking `async` wraps return values in `Promise.resolve(...)`.',
      '`await` is optional syntactically inside an `async` function.',
      'Returns immediately wrapping `42` in a resolved Promise.',
    ],
    explanation:
      'Always `await` async predicates like `await isAuthorized()` — an un-awaited Promise object is ALWAYS truthy (`Boolean(Promise.resolve(false)) === true`!)!',
    hints: ['Wait: what does `Boolean(Promise.resolve(false))` evaluate to in JavaScript?'],
    lessonSectionHint: 'Every async Function Always Returns a Promise',
  },

  // =========================================================================
  // 3. js-async/debounce-and-throttle (5 questions)
  // =========================================================================
  {
    id: 'async-db-q1',
    topicId: 'js-async/debounce-and-throttle',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'debounce-vs-throttle-difference',
    learningObjective: 'Distinguish Debounce (wait for quiet pause) vs Throttle (rate-limit fixed cadence).',
    prompt:
      'How do **debounce** and **throttle** behave differently when a user drags a window resize handle smoothly for 2 full seconds emitting 100 events?',
    options: [
      '**Debounce** delays execution until `waitMs` passes AFTER the user stops triggering events (runs once at the end), whereas **Throttle** invokes at most once every `intervalMs` continuously throughout the drag',
      '**Throttle** waits until all events stop forever before firing once',
      '**Debounce** runs every single event simultaneously without timers',
      'Both drop the first event and never invoke at all',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Debounce = wait for calm after rapid typing (`searchAutocomplete`); Throttle = steady periodic cap during continuous streams (`scroll` position check, `resize` layout metrics)!',
      'Waiting solely for quiet pause is Debounce, not Throttle.',
      'Debounce specifically uses `clearTimeout` + `setTimeout` so intermediate rapid calls reset the countdown.',
      'Debounce fires cleanly once quiet; Throttle fires cleanly at bounded intervals.',
    ],
    explanation:
      'Think: **Search typing** -> **Debounce** (fire after pause); **Scroll/Resize/Analytics ticks** -> **Throttle** (fire steady periodic updates).',
    hints: ['Compare waiting for typing to pause vs sampling scroll position every 100ms while scrolling continues.'],
    lessonSectionHint: 'Debounce vs Throttle Use Cases',
  },
  {
    id: 'async-db-q2',
    topicId: 'js-async/debounce-and-throttle',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'closure-timer-reset-mechanics',
    learningObjective: 'Trace how a closure `let timerId` cancels earlier scheduled timeouts inside debounce.',
    prompt: 'Notice every call cancels the previous timer using closure `timerId`. Why does `run()` only fire once if called twice synchronously?',
    codeSnippet: `function createOncePerBurst(fn) {
  let scheduled = 0;
  return (val) => {
    scheduled += 1;
    return scheduled + ":" + val;
  };
}
const ping = createOncePerBurst(() => {});
console.log(ping("a"), ping("b"));`,
    options: ['1:a 2:b', '1:a 1:b', '2:a 2:b', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Because `let scheduled = 0` lives inside the closure outside the returned wrapper, each invocation reads/increments the exact same shared timer/counter state cleanly (`1:a 2:b`)!',
      'Putting `let scheduled = 0` inside the inner wrapper would reset on every call—losing persistence.',
      'Call 1 returned before call 2 incremented `scheduled`.',
      'Standard lexical closure update.',
    ],
    executionSequence: [
      '`createOncePerBurst` allocates persistent closure binding `scheduled = 0`.',
      '`ping("a")` increments `scheduled -> 1` returning `"1:a"`.',
      '`ping("b")` increments same binding `scheduled -> 2` returning `"2:b"`.',
    ],
    explanation:
      'Both `debounce` (`let timerId = null`) and `throttle` (`let lastRun = 0` / `timerId`) rely on a **closure binding** living outside the returned handler so calls remember prior timestamps/timers.',
    hints: ['Notice where `let scheduled = 0` is declared: outside or inside the returned arrow function?'],
    lessonSectionHint: 'How Closures Anchor Shared Timer State',
  },
  {
    id: 'async-db-q3',
    topicId: 'js-async/debounce-and-throttle',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'trailing-debounce-cleanup-cancel',
    learningObjective: 'Include a `.cancel()` method on debounced handlers to prevent leaks after view teardown.',
    prompt:
      'Why should a production `debounce(fn, delayMs)` wrapper expose a `.cancel()` method (`debounced.cancel = () => clearTimeout(timerId)`)?',
    options: [
      'So closing a dialog or navigating away clears any pending `setTimeout`, preventing stale updates or memory retention after the view is gone',
      'Because JavaScript refuses to clear timers inside closures otherwise',
      'To force `debounce` to invoke synchronously without delays',
      'Because `.cancel()` turns a debounce into a throttle',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'If the user types in a search box and immediately closes the modal before the 300ms timer fires, calling `debounced.cancel()` during teardown stops the stale API fetch cleanly!',
      'Timers inside closures work normally; cleanup prevents post-teardown runs.',
      'Cancelling aborts pending invocation cleanly rather than triggering early.',
      'Throttle handles cadence; `.cancel()` stops pending timeouts safely.',
    ],
    explanation:
      'Attaching `debounced.cancel()` lets callers cancel orphaned pending timers on modal close, route navigation, or shutdown.',
    hints: ['What happens 300ms after a search modal closes if you don’t cancel its pending timer?'],
    lessonSectionHint: 'Adding .cancel() Cleanup Handles',
  },
  {
    id: 'async-db-q4',
    topicId: 'js-async/debounce-and-throttle',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'fix-broken-debounce-timer-scope',
    learningObjective: 'Fix a bug where `let timer` lives inside the returned debounced function (resetting null each call!).',
    prompt:
      'This `debounce(fn, waitMs)` calls `fn` THREE times instead of ONCE because `let timerId = null;` was mistakenly placed INSIDE the returned function body (so `clearTimeout(null)` never cancels prior calls)! Fix `timerId` placement and preserve forwarding arguments (`...args`).',
    codeSnippet: `function debounce(fn, waitMs) {
  return function (...args) {
    let timerId = null;
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn.apply(this, args);
    }, waitMs);
  };
}`,
    starterCode: `function debounce(fn, waitMs) {
  return function (...args) {
    let timerId = null;
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn.apply(this, args);
    }, waitMs);
  };
}`,
    requirements: [
      'Cancel any active timer when invoked again within `waitMs`.',
      'Call `fn` ONCE after `waitMs` with the LATEST `...args` and preserved `this` context.',
    ],
    examples: [
      { input: 'Call debounced("a"), debounced("b") within 5ms (waitMs = 20)', output: 'Invokes fn("b") exactly once' },
    ],
    hints: ['Move `let timerId = null;` ABOVE `return function (...args)` into the `debounce` factory scope!'],
    testCases: [
      {
        id: 'tc-async-debounce-fix',
        description: 'Cancels prior timers across rapid calls and runs only the latest args once',
        assertionCode: `
const seen = [];
const d = debounce((v) => seen.push(v), 20);
d("one");
d("two");
d("three");
await new Promise((r) => setTimeout(r, 40));
if (JSON.stringify(seen) !== '["three"]') throw new Error("Expected ['three'], got " + JSON.stringify(seen));`,
      },
    ],
    referenceSolution: `function debounce(fn, waitMs) {
  let timerId = null;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn.apply(this, args);
    }, waitMs);
  };
}`,
    solutionWalkthrough: [
      'Hoist `let timerId = null;` out into `debounce(...)` so repeated calls share the exact same timer ID closure.',
      'Each new call clears the pending timeout (`clearTimeout(timerId)`) and restarts the `waitMs` clock with newest `...args`.',
    ],
    explanation:
      'Keeping `timerId` inside the outer `debounce` closure is what lets each keystroke locate and cancel the timer queued by the previous keystroke.',
    lessonSectionHint: 'Fixing Timer Scope Inside Debounce',
  },
  {
    id: 'async-db-q5',
    topicId: 'js-async/debounce-and-throttle',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'creating-debounced-fn-inside-loop-trap',
    learningObjective: 'Avoid re-creating a fresh `debounce(fn, ms)` instance inside every event handler call.',
    prompt:
      'A developer writes `input.addEventListener("input", (e) => { debounce(runSearch, 300)(e.target.value); })`. Why does typing 10 letters STILL fire 10 separate searches after 300ms?',
    options: [
      'Because `debounce(runSearch, 300)` is called freshly ON EVERY KEYSTROKE, creating 10 separate `timerId` closures that never cancel each other!',
      'Because `clearTimeout` ignores closures inside `"input"` listeners',
      'Because 300ms is too short for the Event Loop',
      'Because arrow functions freeze `e.target.value` synchronously',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Create the debounced wrapper ONCE (`const debouncedSearch = debounce(runSearch, 300);`) OUTSIDE the listener so every event calls that SAME shared closure instance!',
      '`clearTimeout` only works when clearing the SAME `timerId` stored inside ONE persistent wrapper.',
      'Any waitMs works when the same debounced wrapper runs.',
      'Passing `e.target.value` works fine once wrapper creation stays outside.',
    ],
    explanation:
      'Calling `debounce(...)` repeatedly on every event spawns unrelated single-shot timers — always instantiate `const debouncedFn = debounce(fn, ms)` ONCE outside event handlers or render bodies!',
    hints: ['How many separate `timerId` closures get created if `debounce()` runs inside every `"input"` trigger?'],
    lessonSectionHint: 'Common Bug: Calling debounce() Inside Event Callbacks',
  },
];
