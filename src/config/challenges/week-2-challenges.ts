import type { ChallengeDefinition } from '@/types/curriculum';

export const WEEK_2_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'ch-w2-proto-lookup',
    topicId: 'week-2/object-creation-prototypes',
    title: 'Build Prototype-Linked Config Defaults',
    difficulty: 'beginner',
    kind: 'code',
    prompt:
      'Write `createInheritedConfig(baseDefaults, userOverrides)` so the returned config object inherits properties from `baseDefaults` via `Object.create`, sets `userOverrides` as own properties, and does not mutate `baseDefaults` when changed.',
    starterCode: `function createInheritedConfig(baseDefaults, userOverrides) {
  // Link baseDefaults as prototype via Object.create and copy own overrides
}`,
    hints: [
      'Create the child object with `const cfg = Object.create(baseDefaults);`.',
      'Copy own keys with `Object.assign(cfg, userOverrides);` and return `cfg`.',
    ],
    testCases: [
      {
        id: 'tc-w2-proto-1',
        description: 'Inherits defaults and reads own overrides without mutating baseDefaults',
        assertionCode: `
          const defaults = { theme: 'light', timeout: 3000, retries: 2 };
          const cfg = createInheritedConfig(defaults, { retries: 5 });
          assert.equal(Object.getPrototypeOf(cfg), defaults);
          assert.equal(cfg.theme, 'light');
          assert.equal(cfg.retries, 5);
          assert.equal(Object.hasOwn(cfg, 'theme'), false);
          assert.equal(Object.hasOwn(cfg, 'retries'), true);
          cfg.theme = 'dark';
          assert.equal(defaults.theme, 'light');
        `,
      },
    ],
    referenceInsight:
      '`Object.create(baseDefaults)` creates a zero-copy live prototype link, while own assignments shadow on the child without touching shared defaults.',
  },
  {
    id: 'ch-w2-class-inheritance',
    topicId: 'week-2/constructors-classes-static',
    title: 'Bank Account Class Hierarchy & Static Helper',
    difficulty: 'intermediate',
    kind: 'code',
    prompt:
      'Create class `Account(owner, balance = 0)` with `.deposit(amount)` returning updated balance, `.summary()` returning `"<owner>: $<balance>"`, and `static isAccount(obj)` returning `obj instanceof Account`. Then create `SavingsAccount extends Account` taking `(owner, balance, rate)` (`rate` like `0.1` for 10%) with `.applyInterest()` adding `balance * rate` and `.summary()` returning `${super.summary()} (+rate%)` rounded integer rate (e.g. `"Mia: $110 (10%)"`).',
    starterCode: `class Account {
  constructor(owner, balance = 0) {
    // Initialize owner and balance
  }
  deposit(amount) {}
  summary() {}
  static isAccount(val) {}
}

class SavingsAccount extends Account {
  constructor(owner, balance, rate) {
    // Call super first, then store rate
  }
  applyInterest() {}
  summary() {}
}`,
    hints: [
      'Remember `super(owner, balance)` must run before using `this` inside `SavingsAccount`.',
      'In `SavingsAccount.summary()`, call `super.summary()` and append `` (${Math.round(this.rate * 100)}%) ``.',
    ],
    testCases: [
      {
        id: 'tc-w2-cls-1',
        description: 'Handles deposit, static instanceof check, interest math, and super.summary()',
        assertionCode: `
          const sav = new SavingsAccount('Mia', 100, 0.1);
          assert.equal(Account.isAccount(sav), true);
          assert.equal(Account.isAccount({ owner: 'Mia' }), false);
          assert.equal(sav.deposit(50), 150);
          sav.applyInterest();
          assert.equal(sav.balance, 165);
          assert.equal(sav.summary(), 'Mia: $165 (10%)');
        `,
      },
    ],
    referenceInsight:
      'Methods sit once on the class prototype (`Account.prototype`, `SavingsAccount.prototype`), `super` lets subclasses reuse parent logic, and `static` keeps utility checks on the constructor itself.',
  },
  {
    id: 'ch-w2-this-getter',
    topicId: 'week-2/getters-setters-this',
    title: 'Validated Temperature Gauge with Getter & Setter',
    difficulty: 'beginner',
    kind: 'code',
    prompt:
      'Write `createThermostat(initialC)` returning an object storing internal `_c` (clamped at minimum `-273.15`), with `get celsius()`, `set celsius(val)` (clamping values below `-273.15` to `-273.15`), and `get fahrenheit()` returning `this.celsius * 9 / 5 + 32`.',
    starterCode: `function createThermostat(initialC = 0) {
  return {
    _c: Math.max(-273.15, initialC),
    // Add getter & setter for celsius, plus getter for fahrenheit
  };
}`,
    hints: [
      'Use `get celsius() { return this._c; }` and `set celsius(v) { this._c = Math.max(-273.15, v); }`.',
      '`get fahrenheit() { return (this._c * 9) / 5 + 32; }`.',
    ],
    testCases: [
      {
        id: 'tc-w2-this-1',
        description: 'Reads fahrenheit cleanly and clamps invalid cold temperatures in setter',
        assertionCode: `
          const t = createThermostat(20);
          assert.equal(t.celsius, 20);
          assert.equal(t.fahrenheit, 68);
          t.celsius = -500;
          assert.equal(t.celsius, -273.15);
          t.celsius = 0;
          assert.equal(t.fahrenheit, 32);
        `,
      },
    ],
    referenceInsight:
      'Getters let computed conversions read like simple properties, while setters protect invariants whenever callers assign `t.celsius = value`.',
  },
  {
    id: 'ch-w2-this-prediction',
    topicId: 'week-2/getters-setters-this',
    title: 'Predict Lost Context vs Arrow Wrapper',
    difficulty: 'intermediate',
    kind: 'prediction',
    prompt: `Trace how \`this\` behaves when detaching a method vs calling via dot notation:

\`\`\`js
const counter = {
  value: 10,
  read() {
    return this ? this.value : 'no-this';
  },
};
const detached = counter.read;
const arrowCall = () => counter.read();
console.log(counter.read(), detached(), arrowCall());
\`\`\``,
    options: [
      '10 "no-this" 10',
      '10 10 10',
      '10 undefined 10',
      'Throws SyntaxError',
    ],
    correctOptionIndex: 0,
    predictionExplanation:
      '`counter.read()` has `counter` before the dot so `this` is `counter` (`10`). Calling `detached()` alone sets `this` to `undefined` in strict mode (`"no-this"`). Wrapping in `() => counter.read()` keeps the dot call intact (`10`).',
    hints: [
      'Look at what sits to the left of the parentheses at each call site.',
    ],
    referenceInsight:
      '`this` is decided when a function is CALLED, never when it is copied to a variable (`const detached = counter.read`).',
  },
  {
    id: 'ch-w2-my-bind',
    topicId: 'week-2/call-apply-bind',
    title: 'Implement Custom myBind Utility',
    difficulty: 'intermediate',
    kind: 'code',
    prompt:
      'Write `myBind(fn, thisArg, ...presetArgs)` using `.apply()` (do NOT call native `.bind()`) so calling the returned wrapper passes `thisArg` as `this`, followed by `presetArgs`, then any arguments supplied at call time.',
    starterCode: `function myBind(fn, thisArg, ...presetArgs) {
  // Return a function invoking fn.apply(thisArg, [...presetArgs, ...laterArgs])
}`,
    hints: [
      'Return `function (...laterArgs) { return fn.apply(thisArg, [...presetArgs, ...laterArgs]); }`.',
    ],
    testCases: [
      {
        id: 'tc-w2-bind-1',
        description: 'Locks thisArg and combines preset arguments with call-time arguments',
        assertionCode: `
          const shop = { prefix: 'INV' };
          function formatCode(year, num) {
            return this.prefix + '-' + year + '-' + num;
          }
          const bound = myBind(formatCode, shop, 2026);
          assert.equal(bound(42), 'INV-2026-42');
          assert.equal(bound(99), 'INV-2026-99');
        `,
      },
    ],
    referenceInsight:
      'Native `Function.prototype.bind` simply wraps the target function in a closure storing `thisArg` and preset arguments, then delegates via `.apply()`.',
  },
  {
    id: 'ch-w2-event-loop-order',
    topicId: 'week-2/event-loop-queues',
    title: 'Predict Event Loop Microtask vs Timer Order',
    difficulty: 'intermediate',
    kind: 'prediction',
    prompt: `In what exact order do logs appear when synchronous code, microtasks, and timers mix?

\`\`\`js
console.log('1:sync');
setTimeout(() => console.log('2:timer'), 0);
Promise.resolve()
  .then(() => {
    console.log('3:micro1');
    Promise.resolve().then(() => console.log('4:micro2'));
  });
console.log('5:sync-end');
\`\`\``,
    options: [
      '1:sync -> 5:sync-end -> 3:micro1 -> 4:micro2 -> 2:timer',
      '1:sync -> 5:sync-end -> 2:timer -> 3:micro1 -> 4:micro2',
      '1:sync -> 3:micro1 -> 4:micro2 -> 5:sync-end -> 2:timer',
      '1:sync -> 5:sync-end -> 3:micro1 -> 2:timer -> 4:micro2',
    ],
    correctOptionIndex: 0,
    predictionExplanation:
      'All synchronous logs run first (`1:sync`, `5:sync-end`). Next, the Event Loop drains the ENTIRE Microtask Queue (`3:micro1`, plus the newly queued `4:micro2`) BEFORE picking the next Task (`2:timer`) from the Task Queue.',
    hints: [
      'A microtask scheduled INSIDE another microtask still finishes before the next `setTimeout` task starts.',
    ],
    referenceInsight:
      'The Event Loop empties the Microtask Queue completely after every task before running timers or painting frames.',
  },
  {
    id: 'ch-w2-delay-promise',
    topicId: 'week-2/callbacks-promises-async-await',
    title: 'Promisify Node-Style Callback Function',
    difficulty: 'beginner',
    kind: 'code',
    prompt:
      'Write `promisify(fn)` that accepts a single-argument callback-based function `fn(arg, (err, value) => ...)` and returns a new function `(arg) => Promise` resolving with `value` when `err` is falsy, or rejecting with `err` when `err` is truthy.',
    starterCode: `function promisify(fn) {
  // Return (arg) => new Promise(...) wrapping callback (err, val)
}`,
    hints: [
      'Inside `new Promise((resolve, reject) => { fn(arg, (err, val) => { if (err) reject(err); else resolve(val); }); })`.',
    ],
    testCases: [
      {
        id: 'tc-w2-prom-1',
        description: 'Resolves clean values and rejects error callbacks properly',
        assertionCode: `
          const loadOk = (id, cb) => setTimeout(() => cb(null, 'item:' + id), 5);
          const loadFail = (id, cb) => setTimeout(() => cb(new Error('not-found')), 5);
          const okAsync = promisify(loadOk);
          const failAsync = promisify(loadFail);
          assert.equal(await okAsync(9), 'item:9');
          await assert.rejects(() => failAsync(9), 'not-found');
        `,
      },
    ],
    referenceInsight:
      '`new Promise` bridges legacy callback APIs into modern `async/await` chains with `try/catch` error handling.',
  },
  {
    id: 'ch-w2-combinators-summary',
    topicId: 'week-2/promise-combinators',
    title: 'Summarize Mixed Batch Outcomes with allSettled',
    difficulty: 'intermediate',
    kind: 'code',
    prompt:
      'Write `async function runBatchSafe(taskFns)` that runs all task factories `() => Promise` in parallel using `Promise.allSettled`, returning `{ succeeded: valuesArray, failedCount: number }` in input order.',
    starterCode: `async function runBatchSafe(taskFns) {
  // Run tasks concurrently with Promise.allSettled and collect succeeded + failedCount
}`,
    hints: [
      'Invoke tasks with `await Promise.allSettled(taskFns.map((fn) => fn()))`.',
      'Filter `r.status === "fulfilled"` for `r.value`, and count `r.status === "rejected"`.',
    ],
    testCases: [
      {
        id: 'tc-w2-comb-1',
        description: 'Collects successful results and counts failures without throwing',
        assertionCode: `
          const out = await runBatchSafe([
            async () => 'A',
            async () => { throw new Error('boom'); },
            async () => 'C',
          ]);
          assert.deepEqual(out, { succeeded: ['A', 'C'], failedCount: 1 });
        `,
      },
    ],
    referenceInsight:
      'Unlike `Promise.all`, `Promise.allSettled` waits for every parallel task and exposes individual success or error outcomes cleanly.',
  },
  {
    id: 'ch-w2-retry-backoff',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    title: 'Cancel-Aware Exponential Backoff Retry',
    difficulty: 'advanced',
    kind: 'code',
    prompt:
      'Write `async function retryWithSignal(fn, maxRetries, baseMs, signal)` that: (1) throws an Error right away if `signal?.aborted` is true; (2) retries `await fn(signal)` up to `maxRetries` extra times on failure; (3) waits `baseMs * (2 ** attempt)` ms between retries, aborting immediately if `signal` triggers during the backoff wait.',
    starterCode: `async function retryWithSignal(fn, maxRetries, baseMs, signal) {
  // Check signal?.aborted before each attempt and abort backoff timer cleanly on signal abort
}`,
    hints: [
      'Write a helper `waitWithSignal(ms, signal)` that cleans up `clearTimeout` and rejects immediately when `signal` emits `"abort"`.',
      'Check `if (signal && signal.aborted) throw new Error("Aborted");` at the start of every iteration and right after catching.',
    ],
    testCases: [
      {
        id: 'tc-w2-res-1',
        description: 'Recovers on retry and cancels promptly on AbortController.abort()',
        assertionCode: `
          let tries = 0;
          const ok = await retryWithSignal(async () => {
            tries++;
            if (tries < 3) throw new Error('temp');
            return 'recovered';
          }, 3, 5);
          assert.equal(ok, 'recovered');

          const ctrl = new AbortController();
          setTimeout(() => ctrl.abort(), 8);
          await assert.rejects(() => retryWithSignal(async () => {
            throw new Error('always fails');
          }, 5, 60, ctrl.signal));
        `,
      },
    ],
    referenceInsight:
      'Always clear backoff sleep timers when an `AbortSignal` fires so cancelled requests stop retrying and free memory immediately.',
  },
  {
    id: 'ch-w2-stale-dedup',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    title: 'Latest-Wins Runner Guarding Against Stale Responses',
    difficulty: 'advanced',
    kind: 'code',
    prompt:
      'Write `createLatestRunner(asyncFn)` that tracks monotonically rising call IDs (`++latestId`). Each time the returned async function `(arg) => Promise` finishes `await asyncFn(arg)`, resolve `{ fresh: true, value }` ONLY if it is still the latest call—otherwise resolve `{ fresh: false, value }`.',
    starterCode: `function createLatestRunner(asyncFn) {
  // Track latestId so only the newest call resolves { fresh: true, value }
}`,
    hints: [
      'Store `let latestId = 0;` inside `createLatestRunner`.',
      'Capture `const myId = ++latestId;` before calling `await asyncFn(arg)` and return `{ fresh: myId === latestId, value }`.',
    ],
    testCases: [
      {
        id: 'tc-w2-pat-1',
        description: 'Marks out-of-order slow calls fresh: false and newest call fresh: true',
        assertionCode: `
          const run = createLatestRunner(
            (q) => new Promise((r) => setTimeout(() => r('data:' + q), q === 'slow' ? 30 : 5))
          );
          const pSlow = run('slow');
          const pFast = run('fast');
          const [resSlow, resFast] = await Promise.all([pSlow, pFast]);
          assert.deepEqual(resFast, { fresh: true, value: 'data:fast' });
          assert.deepEqual(resSlow, { fresh: false, value: 'data:slow' });
        `,
      },
    ],
    referenceInsight:
      'Tagging each request with an incrementing counter catches stale responses regardless of network arrival order.',
  },
];
