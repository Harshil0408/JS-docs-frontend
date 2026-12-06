import type { WeekDefinition } from '@/types/curriculum';

export const WEEK_2: WeekDefinition = {
  id: 'week-2',
  number: 2,
  slug: 'week-2',
  title: 'Objects, Prototypes & Asynchronous JavaScript',
  subtitle:
    'Understand object inheritance chains, classes, dynamic `this` binding, the event loop queues, Promises, combinators, cancellation, and production race-free async patterns.',
  status: 'available',
  modules: [
    {
      id: 'module-d',
      code: 'Module D',
      title: 'Objects & Prototypes',
      description:
        'Master how JavaScript objects share behavior via prototype links, how classes wrap constructors cleanly, how getters/setters guard state, and how call-site rules control `this`.',
      topics: [
        {
          id: 'week-2/object-creation-prototypes',
          slug: 'object-creation-prototypes',
          moduleId: 'module-d',
          weekSlug: 'week-2',
          title: 'Object Creation, Prototypes & Inheritance',
          shortProblem:
            'Objects need a way to share methods and fallback defaults live without copying properties onto every single object.',
          internalMechanism:
            'Every object holds an internal `[[Prototype]]` link. Reading a property checks the object itself first, then walks up `[[Prototype]]` until found or hitting `null`. Writing always lands on the child object itself.',
          labKind: 'prototype-chain',
          defaultPresetId: 'animal-dog',
          estimatedMinutes: 25,
          concepts: [
            'Object Literals vs Object.create',
            '[[Prototype]] Link & Object.getPrototypeOf',
            'Prototype Chain Lookup & Shadowing',
            'Null-Prototype Safe Maps (Object.create(null))',
            'Own Properties vs Inherited Properties',
          ],
          learningObjectives: [
            'Explain why objects store a hidden `[[Prototype]]` link instead of copying parent methods.',
            'Trace property reads step-by-step up the prototype chain until finding a key or hitting `null`.',
            'Explain why assigning `child.key = value` shadows a property on the child rather than editing the parent.',
            'Use `Object.create(null)` for untrusted lookup dictionaries to avoid `Object.prototype` collisions.',
          ],
          thingsToNotice: [
            {
              title: 'Reads walk UP, writes stay LOCAL',
              detail:
                'Reading missing keys walks the `[[Prototype]]` chain, while assigning `child.prop = val` creates an own property on `child`.',
            },
            {
              title: 'Safe dictionaries with Object.create(null)',
              detail:
                'Objects created from `null` have zero inherited helpers like `toString` or `constructor`, preventing key collisions.',
            },
            {
              title: 'Inspecting links cleanly',
              detail:
                'Prefer `Object.getPrototypeOf(obj)` and `Object.hasOwn(obj, key)` over legacy `__proto__`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Mutating nested objects sitting on a shared prototype',
              brokenCode: `const base = { tags: ['js'] };
const a = Object.create(base);
const b = Object.create(base);
a.tags.push('ts'); // Mutates shared base.tags for b too!`,
              explanation:
                '`a.tags` reads the shared array on `base` and mutates it in place instead of creating an own array on `a`.',
              fix: 'Give each instance its own mutable array/object inside constructor or factory setup (`a.tags = [...base.tags]`).',
            },
            {
              title: 'Using for...in without checking own properties',
              brokenCode: `for (const key in child) {
  console.log(key); // Includes inherited keys too!
}`,
              explanation:
                '`for...in` walks up the prototype chain and emits inherited enumerable keys.',
              fix: 'Use `Object.keys(child)` or check `if (Object.hasOwn(child, key))` cleanly.',
            },
          ],
          challengeIds: ['ch-w2-proto-lookup'],
        },
        {
          id: 'week-2/constructors-classes-static',
          slug: 'constructors-classes-static',
          moduleId: 'module-d',
          weekSlug: 'week-2',
          title: 'Constructors, Classes, Inheritance & Static Methods',
          shortProblem:
            'Creating thousands of similar objects manually duplicates methods and breaks consistency unless blueprints share one prototype cleanly.',
          internalMechanism:
            'Calling `new Fn()` creates an empty object linked to `Fn.prototype`, binds `this`, runs constructor setup, and returns `this`. ES6 `class` and `extends` build that exact two-tier prototype chain with strict safety checks.',
          labKind: 'class-inheritance',
          defaultPresetId: 'class-extend',
          estimatedMinutes: 30,
          concepts: [
            'What new Fn() Does in 4 Steps',
            'class Sugar & Shared Class.prototype Methods',
            'Subclasses with extends & super()',
            'Instance vs Static Utility Methods',
            'Private #Fields for Encapsulation',
          ],
          learningObjectives: [
            'Walk through the 4 exact steps JavaScript runs when calling `new Constructor()`.',
            'Understand how `class` puts methods once on `ClassName.prototype` so 10,000 instances share one copy.',
            'Know why subclasses MUST invoke `super(...)` before reading or setting `this`.',
            'Decide when a helper belongs on the prototype (needs `this`) vs `static` on the class itself.',
          ],
          thingsToNotice: [
            {
              title: 'Class constructors guard against missing `new`',
              detail:
                'Calling `new User()` works; calling `User()` without `new` throws a helpful `TypeError` immediately.',
            },
            {
              title: 'Inside static methods, `this` is the class',
              detail:
                '`static` methods attach to the constructor (`Account.isAccount`), never to `Account.prototype` instances.',
            },
            {
              title: 'Strict mode & non-enumerable methods',
              detail:
                '`class` code automatically runs in strict mode and skips methods in `Object.keys(instance)`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using `this` before `super()` in a subclass constructor',
              brokenCode: `class Dog extends Animal {
  constructor(name) {
    this.name = name; // ReferenceError!
    super(name);
  }
}`,
              explanation:
                'In subclasses, parent initialization via `super()` creates `this` before the child constructor may access it.',
              fix: 'Always put `super(...)` first inside any `extends` constructor.',
            },
            {
              title: 'Calling a static helper on an instance',
              brokenCode: `const u = new User('Mia');
u.isUser(u); // TypeError: u.isUser is not a function`,
              explanation:
                'Static helpers sit on the class constructor (`User.isUser`), not on instances.',
              fix: 'Call `User.isUser(u)` directly on the class.',
            },
          ],
          challengeIds: ['ch-w2-class-inheritance'],
        },
        {
          id: 'week-2/getters-setters-this',
          slug: 'getters-setters-this',
          moduleId: 'module-d',
          weekSlug: 'week-2',
          title: 'Getters, Setters & How `this` Works',
          shortProblem:
            'Objects need computed properties, guarded assignments, and methods that lose or swap `this` unexpectedly when passed as callbacks.',
          internalMechanism:
            '`get` and `set` intercept property reads/writes smoothly. For regular functions, `this` depends strictly on HOW the function is called (`new`, explicit, dot call, or `undefined`/global), whereas arrow functions inherit `this` from their outer scope.',
          labKind: 'this-binding',
          defaultPresetId: 'method',
          estimatedMinutes: 30,
          concepts: [
            'get & set Accessor Properties',
            '4 Rules Determining `this`',
            'Detached Method Bug (`const fn = obj.method`)',
            'Arrow Functions Inheriting Lexical `this`',
            'Callback Context Pitfalls in Timers & Listeners',
          ],
          learningObjectives: [
            'Use `get` and `set` to compute derived values cleanly and reject invalid property updates.',
            'Determine `this` at any call site using the 4 lookup rules (`new`, explicit, dot call, default).',
            'Diagnose why passing `obj.method` into `setTimeout` or `onClick` loses `this`.',
            'Pick arrow functions inside callbacks vs normal methods on objects.',
          ],
          thingsToNotice: [
            {
              title: 'Call site beats definition site',
              detail:
                'Detaching `const fn = obj.method` drops `obj` before the dot, so calling `fn()` turns `this` into `undefined` in strict mode.',
            },
            {
              title: 'Arrow functions freeze outer `this`',
              detail:
                'Arrow functions inside callbacks stay locked to the surrounding method’s `this`, making them great inside `.map` or `setTimeout`.',
            },
            {
              title: 'Avoid self-referential getters/setters',
              detail:
                'Writing `this.price = v` inside `set price(v)` loops infinitely! Always store data in a backing field like `_price` or `#price`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Passing an object method directly to setTimeout or addEventListener',
              brokenCode: `const timer = {
  sec: 10,
  show() { console.log(this.sec); }
};
setTimeout(timer.show, 100); // Prints undefined!`,
              explanation:
                'Passing `timer.show` hands over just the bare function without `timer` before the dot.',
              fix: 'Wrap with `() => timer.show()` or bind via `timer.show.bind(timer)`.',
            },
            {
              title: 'Using arrow functions as top-level object methods',
              brokenCode: `const user = {
  name: 'Kai',
  sayHi: () => console.log(this.name) // Outer lexical this, not user!
};`,
              explanation:
                'Object `{}` blocks do not create `this` scope, so arrow methods look outside to the module/window `this`.',
              fix: 'Use normal method shorthand `sayHi() { console.log(this.name); }`.',
            },
          ],
          challengeIds: ['ch-w2-this-getter', 'ch-w2-this-prediction'],
        },
        {
          id: 'week-2/call-apply-bind',
          slug: 'call-apply-bind',
          moduleId: 'module-d',
          weekSlug: 'week-2',
          title: 'Controlling `this` with call(), apply() & bind()',
          shortProblem:
            'Passing object methods as callbacks loses their `this`, and shared helper functions often need to act on different objects or dynamic argument lists.',
          internalMechanism:
            '`call(ctx, a, b)` and `apply(ctx, [a, b])` invoke the function immediately with `this = ctx`. `bind(ctx, preset)` returns a permanently bound wrapper function for later invocation.',
          labKind: 'call-apply-bind',
          defaultPresetId: 'bind-preset',
          estimatedMinutes: 25,
          concepts: [
            'Immediate Invocation: fn.call(ctx, a, b)',
            'Array Argument Invocation: fn.apply(ctx, args)',
            'Permanent Wrapper: fn.bind(ctx, presetArg)',
            'Method Borrowing from Built-In Prototypes',
            'Partial Application & Pre-Filled Listeners',
          ],
          learningObjectives: [
            'Distinguish immediate runners (`call`, `apply`) from wrapper creator (`bind`).',
            'Know why `bind()` locks `this` on first call—later `.call()`/`bind()` calls cannot re-bind it.',
            'Write a clean `myBind` polyfill using rest parameters and `.apply()`.',
            'Borrow prototype helpers or pass fixed IDs into UI event callbacks cleanly.',
          ],
          thingsToNotice: [
            {
              title: 'C-A-B mnemonic',
              detail:
                '**C**all uses **C**ommas right now; **A**pply uses an **A**rray right now; **B**ind builds a wrapped copy for later.',
            },
            {
              title: 'First bind locks `this` permanently',
              detail:
                'Calling `boundFn.call(otherObj)` or `boundFn.bind(otherObj)` keeps the original bound `this` (unless invoked with `new`).',
            },
            {
              title: 'Arrow functions ignore call/apply/bind `thisArg`',
              detail:
                'You can still pass extra preset arguments via `.bind(null, arg1)`, though `this` never changes.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using .call() inside a callback prop or setTimeout',
              brokenCode: `setTimeout(user.greet.call(user), 200); // Runs immediately, passes return value!`,
              explanation:
                '`.call()` executes immediately right on that line instead of waiting 200ms.',
              fix: 'Use `.bind(user)` (returns a function) or an arrow wrapper `() => user.greet()`.',
            },
            {
              title: 'Forgetting native spread when using modern equivalents',
              brokenCode: `Math.max.apply(null, list);`,
              explanation:
                'Still works cleanly for dynamic arrays, though modern JS spreads `Math.max(...list)` nicely for small/medium arrays.',
              fix: 'Use `...args` for readability or `.apply(ctx, args)` when writing custom proxies/polyfills.',
            },
          ],
          challengeIds: ['ch-w2-my-bind'],
        },
      ],
    },
    {
      id: 'module-e',
      code: 'Module E',
      title: 'Asynchronous JavaScript',
      description:
        'Trace how single-threaded JavaScript stays smooth using Event Loop queues, master Promise chains and combinators, and handle timeouts, cancellations, retries, and stale responses cleanly.',
      topics: [
        {
          id: 'week-2/event-loop-queues',
          slug: 'event-loop-queues',
          moduleId: 'module-e',
          weekSlug: 'week-2',
          title: 'Event Loop, Call Stack, Microtasks & Task Queues',
          shortProblem:
            'Single-threaded JavaScript must handle clicks, timers, and Promises concurrently without freezing the screen, yet developers often mispredict execution order.',
          internalMechanism:
            'Sync code clears the Call Stack first. Next, the Event Loop drains the ENTIRE Microtask Queue (Promise callbacks, `queueMicrotask`) before picking ONE Task (`setTimeout`, DOM click) and letting the browser paint.',
          labKind: 'event-loop',
          defaultPresetId: 'sync-micro-macro',
          estimatedMinutes: 30,
          concepts: [
            'Single-Threaded JS + Browser Web APIs',
            'Call Stack Sync Execution Rules',
            'Microtask Queue (Promises & queueMicrotask)',
            'Task / Macrotask Queue (setTimeout, Clicks, Network)',
            'Why Microtasks Starve Timers & Repaints',
          ],
          learningObjectives: [
            'Predict exact log ordering across synchronous statements, `Promise.then()`, and `setTimeout(..., 0)`.',
            'Explain why `setTimeout(fn, 100)` guarantees a *minimum* delay of 100ms, never exact timing.',
            'See why draining ALL microtasks happens right after the Call Stack clears, before the next Task or repaint.',
            'Diagnose UI freezes caused by recursive infinite microtasks or heavy sync loops.',
          ],
          thingsToNotice: [
            {
              title: 'Priority order is deterministic',
              detail:
                '1. Run synchronous Call Stack -> 2. Drain EVERY queued Microtask -> 3. Take ONE Task -> repeat.',
            },
            {
              title: 'New microtasks run right inside the current microtask turn',
              detail:
                'Calling `Promise.resolve().then(...)` inside another `.then()` still executes BEFORE `setTimeout(..., 0)`.',
            },
            {
              title: 'setTimeout delay is a minimum wait',
              detail:
                'Heavy sync work on the Call Stack delays already-expired timers until the stack is completely clear.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting setTimeout(..., 0) to run before Promise.then()',
              brokenCode: `setTimeout(() => console.log('A'), 0);
Promise.resolve().then(() => console.log('B'));
// Expects A then B, actually prints B then A!`,
              explanation:
                'Promises queue in the Microtask Queue, which drains completely before the Task Queue timer runs.',
              fix: 'Remember microtasks always beat timers queued in the Task Queue.',
            },
            {
              title: 'Starving rendering with endless recursive microtasks',
              brokenCode: `function loop() {
  Promise.resolve().then(loop); // Never yields to Tasks or Paint!
}`,
              explanation:
                'Because the Event Loop will not leave the microtask drain until empty, timers and UI clicks never run.',
              fix: 'Yield across macrotasks (`setTimeout(..., 0)`) or split work safely.',
            },
          ],
          challengeIds: ['ch-w2-event-loop-order'],
        },
        {
          id: 'week-2/callbacks-promises-async-await',
          slug: 'callbacks-promises-async-await',
          moduleId: 'module-e',
          weekSlug: 'week-2',
          title: 'Timers, Callbacks, Promises & async/await',
          shortProblem:
            'Nested callbacks twist async workflows into deep pyramids where errors get dropped and sequential cleanup turns brittle.',
          internalMechanism:
            'A Promise settles cleanly once (`pending` -> `fulfilled` or `rejected`). Chaining returns fresh Promises, while `async/await` pauses just its own function cleanly on each `await` using microtask resumption.',
          labKind: 'promises-async',
          defaultPresetId: 'promise-chain',
          estimatedMinutes: 30,
          concepts: [
            'Callback Pyramid & Inversion of Control',
            'Promise States (pending, fulfilled, rejected)',
            'Flat .then().catch().finally() Chaining',
            'async/await Pause Semantics',
            'try/catch vs Returning Rejected Promises',
          ],
          learningObjectives: [
            'Explain how Promises move through `pending` -> `fulfilled` or `rejected` cleanly once.',
            'Chain multi-step async work cleanly with `.then()`, catching errors in `.catch()`, and cleaning up in `.finally()`.',
            'Trace how `await` pauses only its own `async` function cleanly while keeping the rest of the page responsive.',
            'Handle errors in `async/await` with `try/catch/finally` without swallowing bugs silently.',
          ],
          thingsToNotice: [
            {
              title: 'Code before the first await runs synchronously',
              detail:
                'Only the expression to the right of `await` suspends the rest of the `async` function into a microtask continuation.',
            },
            {
              title: 'Promises settle permanently once',
              detail:
                'Calling `resolve()` after `reject()` (or `resolve()` twice) has zero effect.',
            },
            {
              title: 'Always return inside .then() chains',
              detail:
                'Forgetting `return` passes `undefined` to the next `.then()` immediately instead of waiting for your inner Promise.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using async/await inside Array.prototype.forEach',
              brokenCode: `items.forEach(async (id) => {
  await saveItem(id);
});
console.log('Done too early!');`,
              explanation:
                '`.forEach` fires async callbacks without awaiting the returned Promises.',
              fix: 'Use `for (const id of items) await saveItem(id)` (sequential) or `await Promise.all(items.map(saveItem))` (parallel).',
            },
            {
              title: 'Returning without await inside try/catch',
              brokenCode: `async function safeLoad() {
  try {
    return riskyFetch(); // try/catch misses rejections!
  } catch (err) {
    return null;
  }
}`,
              explanation:
                'Returning the Promise directly leaves `try/catch` before the rejection arrives.',
              fix: 'Write `return await riskyFetch();` whenever errors should hit that `catch` block.',
            },
          ],
          challengeIds: ['ch-w2-delay-promise'],
        },
        {
          id: 'week-2/promise-combinators',
          slug: 'promise-combinators',
          moduleId: 'module-e',
          weekSlug: 'week-2',
          title: 'Promise.all, race, allSettled & any',
          shortProblem:
            'Running multiple async tasks in parallel needs different rules: sometimes one failure should fail all, sometimes partials are fine, and sometimes only the fastest response counts.',
          internalMechanism:
            '`all` collects every value in input order or fails fast; `allSettled` waits for all outcomes safely; `race` takes the very first settlement (even errors); `any` waits for the first success.',
          labKind: 'promise-combinators',
          defaultPresetId: 'combinators',
          estimatedMinutes: 25,
          concepts: [
            'Promise.all (All Must Succeed)',
            'Promise.allSettled (Never Short-Circuits)',
            'Promise.race (First Settlement Wins)',
            'Promise.any (First Fulfillment Wins / AggregateError)',
            'Empty Array [] Edge Cases',
          ],
          learningObjectives: [
            'Pick the exact right combinator across `all`, `allSettled`, `race`, and `any` for any UI requirement.',
            'Spot how `Promise.all` short-circuits immediately on first error while other promises keep running.',
            'Read `status: "fulfilled" | "rejected"` objects cleanly from `Promise.allSettled`.',
            'Handle `AggregateError` cleanly when EVERY Promise passed to `Promise.any` rejects.',
          ],
          thingsToNotice: [
            {
              title: 'Output order matches input array order',
              detail:
                'In `Promise.all([slow, fast])`, index `0` is ALWAYS `slow`’s value regardless of completion timing.',
            },
            {
              title: 'race vs any on quick failure',
              detail:
                'A fast rejection beats a slow success in `Promise.race`, while `Promise.any` ignores early failures until one succeeds.',
            },
            {
              title: 'Empty array edge case: Promise.race([])',
              detail:
                '`Promise.all([])` and `allSettled([])` resolve immediately to `[]`, `Promise.any([])` rejects with `AggregateError`, and `Promise.race([])` hangs forever!',
            },
          ],
          commonMistakes: [
            {
              title: 'Crashing an entire dashboard with Promise.all when partial failure is okay',
              brokenCode: `const [profile, recs] = await Promise.all([loadProfile(), loadRecs()]);
// If recommendations API blips, whole profile screen breaks!`,
              explanation:
                '`Promise.all` rejects completely if even one optional widget rejects.',
              fix: 'Use `Promise.allSettled` when optional sections can fail gracefully.',
            },
            {
              title: 'Using Promise.race instead of Promise.any across mirrors',
              brokenCode: `await Promise.race([brokenFastMirror(), healthySlowMirror()]);`,
              explanation:
                'A 5ms `500` error settles `Promise.race` as rejected before the 80ms healthy mirror resolves.',
              fix: 'Use `Promise.any` when looking for the first healthy success.',
            },
          ],
          challengeIds: ['ch-w2-combinators-summary'],
        },
        {
          id: 'week-2/abort-timeouts-concurrency-retries',
          slug: 'abort-timeouts-concurrency-retries',
          moduleId: 'module-e',
          weekSlug: 'week-2',
          title: 'AbortController, Timeouts, Concurrency & Retries',
          shortProblem:
            'Real networks hang, tabs close mid-fetch, bulk jobs hit rate limits (`429`), and naive instant retries flood struggling backends.',
          internalMechanism:
            '`AbortController` flips `signal.aborted` and fires `"abort"` events to cancel timers/fetches. Worker pools bound active Promises at once, and exponential backoff (`base * 2^attempt`) spaces retries safely.',
          labKind: 'async-resilience',
          defaultPresetId: 'retry-backoff',
          estimatedMinutes: 35,
          concepts: [
            'AbortController & AbortSignal Cleanup',
            'Deadlines & Timeout Clearing with finally',
            'Bounded Concurrency Worker Pools',
            'Exponential Backoff & Jitter',
            'Which Errors Should NEVER Retry',
          ],
          learningObjectives: [
            'Cancel in-flight timers and fetches cleanly with `new AbortController()` and `signal`.',
            'Enforce request deadlines without leaving leaked timers or hung sockets.',
            'Cap parallel batches cleanly with a bounded worker pool so rate limits stay happy.',
            'Retry temporary failures gently with doubling delays while aborting immediately on `4xx` or `AbortError`.',
          ],
          thingsToNotice: [
            {
              title: 'AbortController is single-use',
              detail:
                'Once `.abort()` runs, `signal.aborted` stays `true` forever—always create a new controller per fresh call.',
            },
            {
              title: 'Always clear deadline timers in finally',
              detail:
                'Clearing `clearTimeout(timer)` in `finally` keeps solved fast requests from keeping stale timers alive.',
            },
            {
              title: 'Never retry permanent 4xx errors or payment mutations blindly',
              detail:
                'Wrong inputs (`400`/`404`) won’t fix themselves, and retrying `POST /charge` without an idempotency key risks double charges.',
            },
          ],
          commonMistakes: [
            {
              title: 'Reusing an aborted AbortController across clicks',
              brokenCode: `const ac = new AbortController();
ac.abort();
fetch('/api/items', { signal: ac.signal }); // Rejects before sending!`,
              explanation:
                'An already-aborted signal instantly fails every subsequent call attached to it.',
              fix: 'Allocate `const ac = new AbortController()` fresh inside each request trigger.',
            },
            {
              title: 'Firing 500 concurrent requests with unbounded Promise.all',
              brokenCode: `await Promise.all(urls.map((u) => fetch(u)));`,
              explanation:
                'Overwhelms user bandwidth, browser sockets, and backend rate limits.',
              fix: 'Run a bounded worker pool limiting active requests to e.g. 3–5.',
            },
          ],
          challengeIds: ['ch-w2-retry-backoff'],
        },
        {
          id: 'week-2/race-conditions-dedup-sequential-parallel',
          slug: 'race-conditions-dedup-sequential-parallel',
          moduleId: 'module-e',
          weekSlug: 'week-2',
          title: 'Race Conditions, Deduplication & Async Ordering',
          shortProblem:
            'Out-of-order network responses overwrite newer searches, repeated component fetches spam the server, and `await` inside loops creates slow waterfalls.',
          internalMechanism:
            'Monotonic `latestId` counters (plus `AbortController`) guard shared UI targets, in-flight `Map`s share one pending Promise across identical callers (with `.finally()` cleanup), and `Promise.all` overlaps independent waits.',
          labKind: 'async-patterns',
          defaultPresetId: 'stale-race',
          estimatedMinutes: 30,
          concepts: [
            'Out-of-Order Network Responses & Stale UI',
            'Monotonic Request ID Guard + AbortController',
            'In-Flight Promise Deduplication Map',
            'Sequential Dependencies vs Parallel Starts',
            'Accidental await-in-loop Waterfalls',
          ],
          learningObjectives: [
            'Explain why an older slow response arriving late corrupts search UIs unless guarded.',
            'Combine `AbortController` and `latestId` counters to guarantee only the newest request writes UI.',
            'Deduplicate identical in-flight calls with a pending `Promise` Map and clean up in `.finally()`.',
            'Avoid accidental waterfalls by running independent calls via `Promise.all` after dependent steps.',
          ],
          thingsToNotice: [
            {
              title: 'Guard state AFTER every await',
              detail:
                'Check `if (myId !== latestId)` right after `await` so slow older replies quietly drop.',
            },
            {
              title: 'Clean up dedup Maps inside .finally()',
              detail:
                'If you delete only inside `.then()`, one temporary failure leaves a permanently stuck rejected Promise in cache.',
            },
            {
              title: 'Await only true data dependencies sequentially',
              detail:
                'Fetch `user` first if needed, then kick off `posts` and `settings` together via `Promise.all`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Awaiting independent calls sequentially one-by-one',
              brokenCode: `const user = await fetchUser();
const stats = await fetchStats(); // Independent! Could run at the same time.`,
              explanation:
                'Total wait time adds up (`user + stats`) instead of running concurrently (`max(user, stats)`).',
              fix: 'Use `const [user, stats] = await Promise.all([fetchUser(), fetchStats()])`.',
            },
            {
              title: 'Forgetting .finally() cleanup in a deduplication cache',
              brokenCode: `const p = api(key).then((res) => { pending.delete(key); return res; });`,
              explanation:
                'On rejection, `pending.delete(key)` never executes, breaking all later retries for `key`.',
              fix: 'Chain `.finally(() => pending.delete(key))` instead.',
            },
          ],
          challengeIds: ['ch-w2-stale-dedup'],
        },
      ],
    },
  ],
};
