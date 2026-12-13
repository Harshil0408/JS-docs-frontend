import type { ChallengeDefinition } from '@/types/curriculum';

export const WEEK_2_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'ch-w2-proto-lookup',
    topicId: 'week-2/object-creation-prototypes',
    title: 'Build Prototype-Linked Config Defaults',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Linking instances cleanly via `Object.create()` avoids copying shared default methods/settings onto every individual child object while protecting the shared prototype from mutations.',
    requiredConcepts: ['Prototype Chain ([[Prototype]])', 'Object.create()', 'Own Property Shadowing', 'Object.hasOwn()'],
    prompt:
      'Write `createInheritedConfig(baseDefaults, userOverrides)` so the returned config object inherits properties from `baseDefaults` via `Object.create`, sets `userOverrides` as own properties, and does not mutate `baseDefaults` when changed.',
    examples: [
      { input: 'createInheritedConfig({ theme: "light", retries: 2 }, { retries: 5 })', output: 'Object inheriting theme: "light" (not own) with own retries: 5' },
    ],
    constraints: [
      'Return an object whose `Object.getPrototypeOf(cfg) === baseDefaults`.',
      'Copy `userOverrides` keys cleanly onto the child as own properties without mutating `baseDefaults`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Instantiate child object linked upward via `const cfg = Object.create(baseDefaults);`.',
        'Copy overrides directly onto `cfg` using `Object.assign(cfg, userOverrides);`.',
      ],
      newSyntax: ['const cfg = Object.create(baseDefaults);', 'Object.assign(cfg, userOverrides);'],
      starterExplanation:
        'Connect `cfg` upward to `baseDefaults` via `Object.create`, copy override keys onto `cfg`, and return `cfg`.',
      expectedTask: 'Return prototype-linked child object with own override keys.',
    },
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
    referenceSolution: `function createInheritedConfig(baseDefaults, userOverrides) {
  const cfg = Object.create(baseDefaults);
  Object.assign(cfg, userOverrides);
  return cfg;
}`,
    solutionExplanation: [
      '`Object.create(baseDefaults)` sets `cfg.[[Prototype]] = baseDefaults` cleanly without invoking any constructor.',
      '`Object.assign(cfg, userOverrides)` writes overrides solely as own properties on `cfg`.',
    ],
  },
  {
    id: 'ch-w2-class-inheritance',
    topicId: 'week-2/constructors-classes-static',
    title: 'Bank Account Class Hierarchy & Static Helper',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'ES6 `class`, `extends`, `super()`, and `static` cleanly organize reusable instance methods onto shared prototypes while supporting specialized subclasses.',
    requiredConcepts: ['ES6 class & constructor', 'extends & super()', 'static Utility Methods', 'instanceof Check'],
    prompt:
      'Create class `Account(owner, balance = 0)` with `.deposit(amount)` returning updated balance, `.summary()` returning `"<owner>: $<balance>"`, and `static isAccount(obj)` returning `obj instanceof Account`. Then create `SavingsAccount extends Account` taking `(owner, balance, rate)` (`rate` like `0.1` for 10%) with `.applyInterest()` adding `balance * rate` and `.summary()` returning `${super.summary()} (${Math.round(this.rate * 100)}%)` (e.g. `"Mia: $110 (10%)"`).',
    examples: [
      { input: 'const s = new SavingsAccount("Mia", 100, 0.1); s.applyInterest(); s.summary()', output: '"Mia: $110 (10%)"' },
    ],
    constraints: [
      'Invoke `super(owner, balance)` inside `SavingsAccount` constructor BEFORE accessing `this`.',
      'Include the space and exact integer percent format: `"<owner>: $<balance> (<percent>%)"`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Store `this.owner = owner; this.balance = balance;` inside `Account` constructor.',
        'Use `static isAccount(val) { return val instanceof Account; }` on `Account`.',
        'Call `super(owner, balance);` first inside `SavingsAccount` constructor.',
      ],
      newSyntax: ['super(owner, balance);', 'super.summary()'],
      starterExplanation:
        'Implement parent `Account` state & `static isAccount`, then extend `SavingsAccount` adding `.rate`, `.applyInterest()`, and overriding `.summary()` via `super.summary()`.',
      expectedTask: 'Implement `Account` and `SavingsAccount` hierarchy passing all balance & format checks.',
    },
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
    referenceSolution: `class Account {
  constructor(owner, balance = 0) {
    this.owner = owner;
    this.balance = balance;
  }
  deposit(amount) {
    this.balance += amount;
    return this.balance;
  }
  summary() {
    return this.owner + ": $" + this.balance;
  }
  static isAccount(val) {
    return val instanceof Account;
  }
}

class SavingsAccount extends Account {
  constructor(owner, balance, rate) {
    super(owner, balance);
    this.rate = rate;
  }
  applyInterest() {
    this.balance += this.balance * this.rate;
    return this.balance;
  }
  summary() {
    return super.summary() + " (" + Math.round(this.rate * 100) + "%)";
  }
}`,
    solutionExplanation: [
      'Calling `super(owner, balance)` initializes `this` cleanly via parent `Account`.',
      '`super.summary()` delegates formatting to `Account.prototype.summary` without duplicating `<owner>: $<balance>`.',
    ],
  },
  {
    id: 'ch-w2-this-getter',
    topicId: 'week-2/getters-setters-this',
    title: 'Validated Temperature Gauge with Getter & Setter',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Accessors (`get`/`set`) expose derived properties (`fahrenheit`) dynamically while enforcing domain invariants (minimum physical temperature `-273.15°C`) right at assignment time.',
    requiredConcepts: ['Object Accessors (`get` / `set`)', 'Derived Values', 'Invariant Clamping (`Math.max`)'],
    prompt:
      'Write `createThermostat(initialC)` returning an object storing internal `_c` (clamped at minimum `-273.15`), with `get celsius()`, `set celsius(val)` (clamping values below `-273.15` to `-273.15`), and `get fahrenheit()` returning `this.celsius * 9 / 5 + 32`.',
    examples: [
      { input: 'const t = createThermostat(20); t.fahrenheit; t.celsius = -500; t.celsius', output: '68, then clamped to -273.15' },
    ],
    constraints: [
      'Keep `fahrenheit` dynamically computed via getter rather than stale duplicated state.',
      'Clamp both constructor initialization and setter updates at `-273.15`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Define `get celsius() { return this._c; }` and `set celsius(v) { this._c = Math.max(-273.15, v); }`.',
        'Define `get fahrenheit() { return (this._c * 9) / 5 + 32; }`.',
      ],
      newSyntax: ['get fahrenheit() { ... }', 'set celsius(v) { ... }'],
      starterExplanation:
        'Use `get`/`set` shorthand properties inside the returned object literal so reads/writes look like plain properties while running validation/conversion logic.',
      expectedTask: 'Return object with `celsius` getter/setter and `fahrenheit` getter.',
    },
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
    referenceSolution: `function createThermostat(initialC = 0) {
  return {
    _c: Math.max(-273.15, initialC),
    get celsius() {
      return this._c;
    },
    set celsius(v) {
      this._c = Math.max(-273.15, v);
    },
    get fahrenheit() {
      return (this._c * 9) / 5 + 32;
    },
  };
}`,
    solutionExplanation: [
      'Clamping inside `set celsius(v)` guarantees `_c` can never drop below absolute zero.',
      'Computing `fahrenheit` lazily from `_c` prevents stale temperature drift.',
    ],
  },
  {
    id: 'ch-w2-this-prediction',
    topicId: 'week-2/getters-setters-this',
    title: 'Predict Lost Context vs Arrow Wrapper',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'prediction',
    whyMatters:
      'Detaching an object method loses its receiver `this` cleanly unless re-bound via `bind` or invoked through a method call `counter.read()`.',
    requiredConcepts: ['Dynamic `this` Binding', 'Detached Method Loss', 'Strict `this === undefined`'],
    constraints: ['Inspect the call expression cleanly at each call site.'],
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
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'Rebuilding `Function.prototype.bind` proves concretely how binding combines a lexical closure holding `thisArg` + preset args with runtime `.apply()`.',
    requiredConcepts: ['Explicit this Binding (.apply)', 'Closures', 'Rest / Spread Parameters'],
    prompt:
      'Write `myBind(fn, thisArg, ...presetArgs)` using `.apply()` (do NOT call native `.bind()`) so calling the returned wrapper passes `thisArg` as `this`, followed by `presetArgs`, then any arguments supplied at call time.',
    examples: [
      { input: 'myBind(format, { prefix: "INV" }, 2026)(42)', output: '"INV-2026-42"' },
    ],
    constraints: ['Concatenate `[...presetArgs, ...laterArgs]` in exact order inside `fn.apply(thisArg, ...)`.'],
    beforeYouCode: {
      prerequisites: [
        'Accept `(fn, thisArg, ...presetArgs)` and return `function (...laterArgs) { ... }`.',
        'Invoke `return fn.apply(thisArg, [...presetArgs, ...laterArgs]);`.',
      ],
      newSyntax: ['fn.apply(thisArg, [...presetArgs, ...laterArgs])'],
      starterExplanation:
        'Capture `fn`, `thisArg`, and `presetArgs` in a closure and apply them together with call-time arguments.',
      expectedTask: 'Return a reusable pre-bound function delegating through `.apply()`.',
    },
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
    referenceSolution: `function myBind(fn, thisArg, ...presetArgs) {
  return function (...laterArgs) {
    return fn.apply(thisArg, [...presetArgs, ...laterArgs]);
  };
}`,
    solutionExplanation: [
      'Returning an outer closure locks `thisArg` permanently regardless of how the wrapper is called later.',
      '`[...presetArgs, ...laterArgs]` preserves partial application cleanly before every call.',
    ],
  },
  {
    id: 'ch-w2-event-loop-order',
    topicId: 'week-2/event-loop-queues',
    title: 'Predict Event Loop Microtask vs Timer Order',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'prediction',
    whyMatters:
      'Predicting synchronous stack execution, nested Microtask draining, and Host Task order eliminates async timing surprises in UI & network handlers.',
    requiredConcepts: ['Call Stack', 'Microtask Queue Drain', 'Host Task Queue (setTimeout)'],
    constraints: ['Drain ALL microtasks including newly queued ones before moving to timers.'],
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
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Wrapping legacy `(err, data)` callbacks inside `new Promise` unlocks clean `async/await` control flow and `try/catch` error handling cleanly.',
    requiredConcepts: ['Promise Constructor (resolve / reject)', 'Error-First Callbacks'],
    prompt:
      'Write `promisify(fn)` that accepts a single-argument callback-based function `fn(arg, (err, value) => ...)` and returns a new function `(arg) => Promise` resolving with `value` when `err` is falsy, or rejecting with `err` when `err` is truthy.',
    examples: [
      { input: 'await promisify(loadOk)(9)', output: '"item:9"' },
    ],
    constraints: ['Reject cleanly when `err` is truthy; resolve `value` otherwise.'],
    beforeYouCode: {
      prerequisites: [
        'Return `(arg) => new Promise((resolve, reject) => { ... })`.',
        'Pass `(err, value) => { if (err) reject(err); else resolve(value); }` cleanly.',
      ],
      newSyntax: ['return new Promise((resolve, reject) => { ... });'],
      starterExplanation:
        'Invoke `fn(arg, callback)` inside the `Promise` executor and forward `(err, value)` directly into `reject` / `resolve`.',
      expectedTask: 'Return `(arg) => Promise` adapter for legacy error-first callbacks.',
    },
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
    referenceSolution: `function promisify(fn) {
  return function (arg) {
    return new Promise((resolve, reject) => {
      fn(arg, (err, value) => {
        if (err) reject(err);
        else resolve(value);
      });
    });
  };
}`,
    solutionExplanation: [
      'Returning an outer wrapper `(arg) => new Promise(...)` defers execution cleanly until callers invoke the promisified function.',
      'Checking `if (err) reject(err)` first keeps error propagation explicit.',
    ],
  },
  {
    id: 'ch-w2-combinators-summary',
    topicId: 'week-2/promise-combinators',
    title: 'Summarize Mixed Batch Outcomes with allSettled',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'Partial-failure dashboards and bulk notifications shouldn’t discard healthy results just because one sub-request rejected—`Promise.allSettled` inspects every outcome cleanly.',
    requiredConcepts: ['Promise.allSettled', 'Status Discrimination ("fulfilled" vs "rejected")', 'Concurrent Invocation'],
    prompt:
      'Write `async function runBatchSafe(taskFns)` that runs all task factories `() => Promise` in parallel using `Promise.allSettled`, returning `{ succeeded: valuesArray, failedCount: number }` in input order.',
    examples: [
      { input: 'runBatchSafe([async () => "A", async () => { throw new Error("x"); }, async () => "C"])', output: '{ succeeded: ["A", "C"], failedCount: 1 }' },
    ],
    constraints: [
      'Launch all `taskFns` concurrently (`taskFns.map(fn => fn())`), never sequentially.',
      'Handle empty `[]` cleanly returning `{ succeeded: [], failedCount: 0 }`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Start all Promises via `await Promise.allSettled(taskFns.map(fn => fn()))`.',
        'Collect `item.value` whenever `item.status === "fulfilled"` and increment `failedCount` otherwise.',
      ],
      newSyntax: ['await Promise.allSettled(taskFns.map((fn) => fn()))'],
      starterExplanation:
        'Wait for every concurrent batch task regardless of rejections, then separate fulfilled values from rejected counts cleanly.',
      expectedTask: 'Return `{ succeeded, failedCount }` preserving fulfilled order.',
    },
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
    referenceSolution: `async function runBatchSafe(taskFns) {
  const settled = await Promise.allSettled(taskFns.map((fn) => fn()));
  const succeeded = [];
  let failedCount = 0;
  for (const r of settled) {
    if (r.status === "fulfilled") succeeded.push(r.value);
    else failedCount++;
  }
  return { succeeded, failedCount };
}`,
    solutionExplanation: [
      '`taskFns.map(fn => fn())` invokes all task factories simultaneously before `Promise.allSettled` awaits settlement.',
      'Checking `r.status === "fulfilled"` safely preserves valid falsy return values too (e.g. `0` or `false`).',
    ],
  },
  {
    id: 'ch-w2-retry-backoff',
    topicId: 'week-2/abort-timeouts-concurrency-retries',
    title: 'Cancel-Aware Exponential Backoff Retry',
    difficulty: 'advanced',
    skillTier: 'engineering',
    kind: 'code',
    whyMatters:
      'Production retry loops MUST support `AbortSignal` both before calling the endpoint AND while sleeping between exponential backoff delays so cancelled UI views stop hammering servers immediately.',
    requiredConcepts: ['Exponential Backoff', 'AbortController / AbortSignal', 'Promise Timer Cancellation & Cleanup'],
    prompt:
      'Write `async function retryWithSignal(fn, maxRetries, baseMs, signal)` that: (1) throws an Error right away if `signal?.aborted` is true; (2) retries `await fn(signal)` up to `maxRetries` extra times on failure; (3) waits `baseMs * (2 ** attempt)` ms between retries, aborting immediately if `signal` triggers during the backoff wait.',
    examples: [
      { input: 'Flaky fn fails twice then returns "recovered" with maxRetries=3', output: 'Resolves "recovered" cleanly' },
      { input: 'ctrl.abort() triggers mid-backoff sleep', output: 'Rejects promptly instead of finishing retries' },
    ],
    constraints: [
      'Reject promptly on `signal` `"abort"` events even while sleeping cleanly AND remove `"abort"` event listeners after timeout completes!',
    ],
    beforeYouCode: {
      prerequisites: [
        'Write `waitWithSignal(ms, signal)` listening `{ once: true }` on `signal`’s `"abort"` event to `clearTimeout` and `reject` immediately.',
        'Check `if (signal?.aborted)` before `fn(signal)` and inside `catch` before sleeping `baseMs * 2 ** attempt`.',
      ],
      newSyntax: ['signal?.addEventListener("abort", onAbort, { once: true })'],
      starterExplanation:
        'Loop `attempt = 0 .. maxRetries`, short-circuit on `signal?.aborted`, and cancel pending sleep timers immediately when abort fires.',
      expectedTask: 'Implement cancel-safe exponential backoff retry helper.',
    },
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
    referenceSolution: `function waitWithSignal(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal && signal.aborted) {
      reject(new Error("Aborted"));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error("Aborted"));
    };
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    if (signal) signal.addEventListener("abort", onAbort, { once: true });
  });
}

async function retryWithSignal(fn, maxRetries, baseMs, signal) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (signal && signal.aborted) throw new Error("Aborted");
    try {
      return await fn(signal);
    } catch (err) {
      if ((signal && signal.aborted) || attempt === maxRetries) throw err;
      await waitWithSignal(baseMs * Math.pow(2, attempt), signal);
    }
  }
}`,
    solutionExplanation: [
      '`waitWithSignal` cleans up BOTH `clearTimeout(timer)` on abort AND `removeEventListener("abort", onAbort)` on timer completion so neither retains references.',
      'Checking `signal?.aborted` at the start and end of every retry prevents wasted extra attempts.',
    ],
  },
  {
    id: 'ch-w2-stale-dedup',
    topicId: 'week-2/race-conditions-dedup-sequential-parallel',
    title: 'Latest-Wins Runner Guarding Against Stale Responses',
    difficulty: 'advanced',
    skillTier: 'advanced',
    kind: 'code',
    whyMatters:
      'Live search inputs and pagination filters frequently encounter slow earlier responses arriving AFTER newer requests; monotonic request IDs ensure outdated replies never overwrite fresher results.',
    requiredConcepts: ['Async Race Conditions', 'Monotonic Counter in Closure', 'Stale Check Before Commit'],
    prompt:
      'Write `createLatestRunner(asyncFn)` that tracks monotonically rising call IDs (`++latestId`). Each time the returned async function `(arg) => Promise` finishes `await asyncFn(arg)`, resolve `{ fresh: true, value }` ONLY if it is still the latest call—otherwise resolve `{ fresh: false, value }`.',
    examples: [
      { input: 'run("slow") resolves after run("fast")', output: 'slow gets { fresh: false, ... }, fast gets { fresh: true, ... }' },
    ],
    constraints: [
      'Capture `myId = ++latestId` synchronously BEFORE awaiting `asyncFn(arg)`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Store `let latestId = 0;` in `createLatestRunner` outer closure scope.',
        'Return `async (arg) => { const myId = ++latestId; const value = await asyncFn(arg); return { fresh: myId === latestId, value }; }`.',
      ],
      newSyntax: ['const myId = ++latestId;', 'fresh: myId === latestId'],
      starterExplanation:
        'Assign a rising ID to each call before suspending at `await`; when it wakes back up, compare `myId === latestId`.',
      expectedTask: 'Return latest-wins async runner flagging stale replies `fresh: false`.',
    },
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
    referenceSolution: `function createLatestRunner(asyncFn) {
  let latestId = 0;
  return async function (arg) {
    const myId = ++latestId;
    const value = await asyncFn(arg);
    return { fresh: myId === latestId, value };
  };
}`,
    solutionExplanation: [
      'Incrementing `latestId` immediately on entry marks any earlier in-flight call as stale the instant a newer call begins.',
      'Checking `myId === latestId` right after `await` safely prevents out-of-order commits.',
    ],
  },
];
