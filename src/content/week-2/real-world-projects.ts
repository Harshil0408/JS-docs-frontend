import type { RealWorldProjectDefinition } from '@/content/types';

export const WEEK_2_REAL_WORLD_PROJECTS: RealWorldProjectDefinition[] = [
  {
    id: 'rw-my-bind-event-emitter',
    title: 'Prototype-Safe Event Emitter & Method Binder',
    difficulty: 'intermediate',
    relatedTopicIds: [
      'week-2/object-creation-prototypes',
      'week-2/constructors-classes-static',
      'week-2/getters-setters-this',
      'week-2/call-apply-bind',
    ],
    realWorldProblem:
      'Frontend stores, modal controllers, and widget buses lose `this` when methods are destructured (`const { emit } = bus`), or risk colliding with inherited keys like `"toString"` if event maps use plain `{}` objects.',
    whyUseful:
      'Understanding null-prototype dictionaries and bound method kits prevents silent listener bugs in custom state buses and UI toolkits.',
    functionalRequirements: [
      'Build `class EventBus` storing event listener Sets inside a null-prototype lookup map (`Object.create(null)`) so event names like `"constructor"` or `"toString"` never clash with `Object.prototype`.',
      '`.on(event, listener)` registers `listener` and returns an unsubscribe cleanup function `() => void`.',
      '`.once(event, listener)` runs `listener` at most once, then removes it cleanly.',
      '`.emit(event, ...args)` invokes registered listeners with `...args` and returns the count of listeners called.',
      '`bindMethods(instance, methodNames)` binds every named method permanently onto `instance` so destructured calls like `const { emit } = bus; emit("open")` keep `this === bus`.',
    ],
    technicalConstraints: [
      'Use `Object.create(null)` for the internal listener dictionary.',
      'Calling an unsubscribe function multiple times must be harmless.',
    ],
    expectedBehavior: [
      {
        scenario: 'bus.on("toString", fn); bus.emit("toString", 42)',
        result: 'Treats "toString" safely as an ordinary event key without touching Object.prototype.',
      },
      {
        scenario: 'const { emit } = bus; emit("ping")',
        result: 'When bound via bindMethods(bus, ["emit", "on"]), detached emit keeps bus context cleanly.',
      },
    ],
    starterCode: `class EventBus {
  constructor() {
    this._events = Object.create(null);
  }
  on(event, listener) {}
  once(event, listener) {}
  off(event, listener) {}
  emit(event, ...args) {}
}

function bindMethods(instance, methodNames) {
  // Bind each methodName on instance cleanly and return instance
}`,
    testCases: [
      {
        id: 'rw-bus-1',
        description: 'Handles on, once, off, null-prototype safe keys, and listener unsubscribes',
        assertionCode: `
          const bus = new EventBus();
          const log = [];
          const unsub = bus.on('toString', (x) => log.push('on:' + x));
          bus.once('toString', (x) => log.push('once:' + x));
          assert.equal(bus.emit('toString', 1), 2);
          assert.equal(bus.emit('toString', 2), 1);
          unsub();
          assert.equal(bus.emit('toString', 3), 0);
          assert.deepEqual(log, ['on:1', 'once:1', 'on:2']);
        `,
      },
      {
        id: 'rw-bus-2',
        description: 'bindMethods keeps detached method context bound to instance',
        assertionCode: `
          const bus = new EventBus();
          bindMethods(bus, ['on', 'emit']);
          const { on, emit } = bus;
          const seen = [];
          on('save', (v) => seen.push(v));
          emit('save', 'ok');
          assert.deepEqual(seen, ['ok']);
        `,
      },
    ],
    additionalImprovements: [
      'Add a getter `get eventNames()` returning all keys currently holding at least 1 listener.',
      'Snapshot listeners with `[...set]` inside `emit` so a `.once()` removal mid-emit never skips adjacent listeners.',
    ],
    extensionTasks: [
      'Add `static merge(busA, busB)` helper returning a new `EventBus` forwarding events.',
    ],
  },
  {
    id: 'rw-promise-retry-timeout-client',
    title: 'Resilient Async Task Runner with Timeout & Backoff',
    difficulty: 'intermediate',
    relatedTopicIds: [
      'week-2/callbacks-promises-async-await',
      'week-2/promise-combinators',
      'week-2/abort-timeouts-concurrency-retries',
    ],
    realWorldProblem:
      'Production API helpers cannot leave spinners frozen for 60 seconds when a server stalls, nor retry bad `400` validation responses endlessly or retry after the user cancels.',
    whyUseful:
      'Every frontend HTTP client wrapper (TanStack Query, Axios interceptors, custom fetch wrappers) combines timeouts, retryability predicates, and cancellation.',
    functionalRequirements: [
      'Write `runWithTimeout(taskFn, timeoutMs, outerSignal)` creating a local `AbortController`, aborting on `timeoutMs` OR when `outerSignal` aborts, clearing its timer in `finally`.',
      'Write `retryAsync(taskFn, options)` supporting `{ maxRetries = 2, baseDelayMs = 10, shouldRetry = () => true, signal }`.',
      'Stop immediately without waiting or retrying if `signal?.aborted` is true or `shouldRetry(err)` returns `false`.',
      'Wait `baseDelayMs * (2 ** attempt)` between retry attempts.',
    ],
    technicalConstraints: [
      'Must accept mock async `taskFn(signal)` functions cleanly inside pure JS.',
      'Aborted `outerSignal` must stop retries promptly.',
    ],
    expectedBehavior: [
      {
        scenario: 'taskFn fails twice then succeeds with retryable error',
        result: 'Retries with doubling delay and resolves cleanly on 3rd attempt.',
      },
      {
        scenario: 'shouldRetry returns false (e.g. 400 error)',
        result: 'Rejects immediately on attempt 1 with zero retries.',
      },
    ],
    starterCode: `async function runWithTimeout(taskFn, timeoutMs, outerSignal) {
  // Wire AbortController timeout + optional outerSignal and always clearTimeout
}

async function retryAsync(taskFn, options = {}) {
  // Support maxRetries, baseDelayMs, shouldRetry(err), and signal
}`,
    testCases: [
      {
        id: 'rw-resilient-1',
        description: 'runWithTimeout resolves fast tasks and aborts stalled tasks on deadline',
        assertionCode: `
          const ok = await runWithTimeout(async () => 'fast', 50);
          assert.equal(ok, 'fast');
          await assert.rejects(() => runWithTimeout((sig) => new Promise((_, rej) => {
            sig.addEventListener('abort', () => rej(new Error('timeout')));
          }), 10));
        `,
      },
      {
        id: 'rw-resilient-2',
        description: 'retryAsync retries temporary glitches, respects shouldRetry, and stops on abort',
        assertionCode: `
          let tries = 0;
          const out = await retryAsync(async () => {
            tries++;
            if (tries < 3) throw new Error('temp');
            return 'ok';
          }, { maxRetries: 3, baseDelayMs: 5 });
          assert.equal(out, 'ok');
          assert.equal(tries, 3);

          let permTries = 0;
          await assert.rejects(() => retryAsync(async () => {
            permTries++;
            const e = new Error('bad-input');
            e.code = 400;
            throw e;
          }, { maxRetries: 3, baseDelayMs: 5, shouldRetry: (e) => e.code !== 400 }));
          assert.equal(permTries, 1);
        `,
      },
    ],
    additionalImprovements: [
      'Add optional random jitter (`Math.random() * baseDelayMs * 0.2`) to spread out simultaneous client retries.',
    ],
    extensionTasks: [
      'Expose attempt metadata `{ attempt, maxRetries }` into `taskFn(signal, meta)`.',
    ],
  },
  {
    id: 'rw-bounded-concurrency-pool',
    title: 'Bounded Concurrency Worker Pool (Order-Preserving)',
    difficulty: 'advanced',
    relatedTopicIds: [
      'week-2/event-loop-queues',
      'week-2/promise-combinators',
      'week-2/abort-timeouts-concurrency-retries',
      'week-2/race-conditions-dedup-sequential-parallel',
    ],
    realWorldProblem:
      'Uploading 100 thumbnails sequentially takes forever, while firing all 100 at once with `Promise.all` trips rate limits (`429`) and spikes browser memory.',
    whyUseful:
      'Worker pools power batch file uploads, queue consumers, prefetch schedulers, and build pipelines across frontend and Node apps.',
    functionalRequirements: [
      'Build `async function runTaskPool(taskFns, concurrencyLimit)` running at most `concurrencyLimit` async factories at once (clamp `< 1` to `1`, return `[]` immediately when `taskFns.length === 0`).',
      'Preserve exact original order in the returned array `[0..taskFns.length - 1]`.',
      'Capture settled outcomes per task just like `Promise.allSettled`: `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`, so one rejected item does not crash remaining work.',
    ],
    technicalConstraints: [
      'Active concurrent invocations must never exceed `concurrencyLimit`.',
      'No external queue packages — write clean `async/await` worker coroutines.',
    ],
    expectedBehavior: [
      {
        scenario: 'runTaskPool(tasks, 2) with 5 tasks',
        result: 'Runs 2 at a time, pulls next item cleanly as each finishes, returns 5 settled objects in original order.',
      },
    ],
    starterCode: `async function runTaskPool(taskFns, concurrencyLimit = 3) {
  // Implement N-worker coroutine pool returning Promise.allSettled-style objects in order
}`,
    testCases: [
      {
        id: 'rw-pool-1',
        description: 'Caps peak active workers at concurrencyLimit and preserves original task indices',
        assertionCode: `
          let active = 0;
          let peak = 0;
          const tasks = [30, 5, 20, 10, 5].map((ms, idx) => async () => {
            active++;
            peak = Math.max(peak, active);
            await new Promise((r) => setTimeout(r, ms));
            active--;
            if (idx === 2) throw new Error('fail-2');
            return 'job-' + idx;
          });
          const res = await runTaskPool(tasks, 2);
          assert.equal(peak <= 2, true);
          assert.equal(peak, 2);
          assert.equal(res.length, 5);
          assert.equal(res[0].status, 'fulfilled');
          assert.equal(res[0].value, 'job-0');
          assert.equal(res[1].value, 'job-1');
          assert.equal(res[2].status, 'rejected');
          assert.equal(res[4].value, 'job-4');
        `,
      },
      {
        id: 'rw-pool-2',
        description: 'Handles empty arrays cleanly',
        assertionCode: `
          assert.deepEqual(await runTaskPool([], 3), []);
        `,
      },
    ],
    additionalImprovements: [
      'Support an optional `onProgress({ completed, total })` callback fired after every settled task.',
    ],
    extensionTasks: [
      'Add `AbortSignal` support so remaining queued tasks are skipped if the batch is cancelled.',
    ],
  },
  {
    id: 'rw-dedup-latest-search-client',
    title: 'Deduplicated & Stale-Proof Search Client',
    difficulty: 'advanced',
    relatedTopicIds: [
      'week-2/abort-timeouts-concurrency-retries',
      'week-2/race-conditions-dedup-sequential-parallel',
    ],
    realWorldProblem:
      'Live autocomplete search boxes suffer two opposite bugs at once: repeated mounts trigger duplicate identical calls for the same query, while fast typing causes slow older results to overwrite faster newer ones.',
    whyUseful:
      'Combining an in-flight Promise `Map`, an `AbortController`, and a monotonic `latestId` check solves both stale writes and redundant requests cleanly — matching how production query libraries work.',
    functionalRequirements: [
      'Create `createSearchCoordinator(mockSearch)` where `mockSearch(query, signal)` returns a Promise.',
      'Track in-flight requests in a `Map` by `query` when calling `.fetchShared(query)` so parallel calls for the same pending query share ONE invocation and clean up in `.finally()`.',
      'Provide `.searchLatest(query, onApply)` cancelling any previous `AbortController` from `searchLatest`, incrementing `latestId`, and invoking `onApply(result)` ONLY if `id === latestId` and not aborted.',
    ],
    technicalConstraints: [
      'Failed `.fetchShared(query)` requests must clear from the pending `Map` so retries start fresh.',
    ],
    expectedBehavior: [
      {
        scenario: 'Two components call client.fetchShared("hooks") simultaneously',
        result: 'mockSearch runs once; both callers resolve with the shared response.',
      },
      {
        scenario: 'searchLatest("a") is slow, then searchLatest("ab") finishes fast',
        result: 'Previous signal aborts and onApply runs ONLY for "ab".',
      },
    ],
    starterCode: `function createSearchCoordinator(mockSearch) {
  return {
    fetchShared(query) {},
    async searchLatest(query, onApply) {},
  };
}`,
    testCases: [
      {
        id: 'rw-search-1',
        description: 'Deduplicates concurrent identical fetchShared calls and cleans up errors',
        assertionCode: `
          let calls = 0;
          const client = createSearchCoordinator(async (q) => {
            calls++;
            await new Promise((r) => setTimeout(r, 10));
            if (q === 'err') throw new Error('oops');
            return 'hits:' + q + ':' + calls;
          });
          const [a, b] = await Promise.all([client.fetchShared('react'), client.fetchShared('react')]);
          assert.equal(calls, 1);
          assert.equal(a, 'hits:react:1');
          assert.equal(b, 'hits:react:1');
          await assert.rejects(() => client.fetchShared('err'));
          await assert.rejects(() => client.fetchShared('err'));
          assert.equal(calls, 3);
        `,
      },
      {
        id: 'rw-search-2',
        description: 'Aborts stale request and allows only newest searchLatest to trigger onApply',
        assertionCode: `
          const applied = [];
          const abortedQueries = [];
          const client = createSearchCoordinator((q, sig) => new Promise((resolve) => {
            if (sig) sig.addEventListener('abort', () => abortedQueries.push(q));
            setTimeout(() => resolve('result:' + q), q === 'old' ? 30 : 5);
          }));
          const p1 = client.searchLatest('old', (v) => applied.push(v));
          const p2 = client.searchLatest('new', (v) => applied.push(v));
          await Promise.all([p1, p2]);
          assert.deepEqual(applied, ['result:new']);
          assert.deepEqual(abortedQueries, ['old']);
        `,
      },
    ],
    additionalImprovements: [
      'Cache successful results briefly (`staleTimeMs`) in addition to deduplicating pending requests.',
    ],
    extensionTasks: [
      'Add `.dispose()` cancelling any pending `searchLatest` controller when a component unmounts.',
    ],
  },
];
