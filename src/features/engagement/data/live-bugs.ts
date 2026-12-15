export interface LiveBugScenario {
  id: string;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  symptom: string;
  reproduceSteps: string;
  expectedBehavior: string;
  relatedLessonSlug: string;
  /** HTML body rendered inside the sandboxed live preview iframe. */
  previewHtml: string;
  /** Editable JS code that powers BOTH the live preview and automated verification. */
  buggyCode: string;
  /** Working reference fix (revealed only on request). */
  solutionCode: string;
  /** Bridge JS appended inside the preview iframe to wire the user's function to the DOM. */
  previewMountJs: string;
  /** Automated verification code executed in the isolated Web Worker sandbox. */
  verificationCode: string;
  hints: [string, string];
}

export const LIVE_BUG_SCENARIOS: readonly LiveBugScenario[] = [
  {
    id: 'bug-stale-closure',
    title: 'Stale Closure Async Counter',
    category: 'Closures & Timers',
    difficulty: 'intermediate',
    symptom: 'Clicking "+1 (Async)" 3 times rapidly leaves the counter at 1 instead of 3.',
    reproduceSteps: 'Click "+1 (Async)" three times quickly before 250ms passes.',
    expectedBehavior: 'Every click should increment the latest counter value so 3 rapid clicks reach 3.',
    relatedLessonSlug: 'closures',
    previewHtml: `
      <div class="card">
        <div class="row">
          <span class="label">Live Count</span>
          <strong id="count" class="big">0</strong>
        </div>
        <div class="actions">
          <button id="inc">+1 (Async 250ms)</button>
          <button id="reset" class="ghost">Reset</button>
        </div>
        <p id="log" class="hint">Click "+1 (Async 250ms)" 3 times quickly to see the stale closure bug.</p>
      </div>
    `,
    buggyCode: `function createAsyncCounter(onUpdate) {
  let count = 0;

  return {
    incrementAsync(delayMs = 250) {
      // BUG: captures current count before the timer fires!
      const snapshot = count;
      setTimeout(() => {
        count = snapshot + 1;
        onUpdate(count);
      }, delayMs);
    },
    getCount() {
      return count;
    },
    reset() {
      count = 0;
      onUpdate(count);
    },
  };
}`,
    solutionCode: `function createAsyncCounter(onUpdate) {
  let count = 0;

  return {
    incrementAsync(delayMs = 250) {
      setTimeout(() => {
        count += 1;
        onUpdate(count);
      }, delayMs);
    },
    getCount() {
      return count;
    },
    reset() {
      count = 0;
      onUpdate(count);
    },
  };
}`,
    previewMountJs: `
      const countEl = document.getElementById('count');
      const logEl = document.getElementById('log');
      let clicks = 0;
      const counter = createAsyncCounter((val) => {
        countEl.textContent = String(val);
        logEl.textContent = 'Clicks triggered: ' + clicks + ' · Rendered count: ' + val;
      });
      document.getElementById('inc').addEventListener('click', () => {
        clicks += 1;
        counter.incrementAsync(250);
      });
      document.getElementById('reset').addEventListener('click', () => {
        clicks = 0;
        counter.reset();
        logEl.textContent = 'Counter reset.';
      });
    `,
    verificationCode: `
      return await new Promise((resolve, reject) => {
        const updates = [];
        const c = createAsyncCounter((v) => updates.push(v));
        c.incrementAsync(15);
        c.incrementAsync(15);
        c.incrementAsync(15);
        setTimeout(() => {
          if (c.getCount() !== 3) {
            reject(new Error('Expected final count to be 3 after 3 rapid async increments, got ' + c.getCount()));
          } else {
            resolve('PASS: 3 rapid async clicks reached count 3!');
          }
        }, 80);
      });
    `,
    hints: [
      'Look at `const snapshot = count;` — all three timers capture `0` before any timer runs.',
      'Remove `snapshot` and increment the live `count` binding inside the `setTimeout` callback (`count += 1`).',
    ],
  },
  {
    id: 'bug-broken-debounce',
    title: 'Un-Debounced Search API Flood',
    category: 'Closures & Performance',
    difficulty: 'intermediate',
    symptom: 'Every keystroke fires a separate search request instead of waiting for typing to pause.',
    reproduceSteps: 'Type "react" quickly in the search box and watch the API Calls counter jump to 5.',
    expectedBehavior: 'Rapid typing should cancel pending timers and fire only 1 request after the user pauses.',
    relatedLessonSlug: 'closures',
    previewHtml: `
      <div class="card">
        <input id="search" type="text" placeholder="Type 'react' quickly…" />
        <div class="row" style="margin-top:10px">
          <span class="label">API Calls Fired</span>
          <strong id="calls" class="big">0</strong>
        </div>
        <p id="lastQuery" class="hint">Last query sent: (none)</p>
      </div>
    `,
    buggyCode: `function debounce(fn, delayMs) {
  // BUG: timerId is recreated inside the returned function, so clearTimeout never cancels previous calls!
  return function (...args) {
    let timerId = null;
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn(...args);
    }, delayMs);
  };
}`,
    solutionCode: `function debounce(fn, delayMs) {
  let timerId = null;
  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn(...args);
    }, delayMs);
  };
}`,
    previewMountJs: `
      const input = document.getElementById('search');
      const callsEl = document.getElementById('calls');
      const lastEl = document.getElementById('lastQuery');
      let calls = 0;
      const runSearch = debounce((q) => {
        calls += 1;
        callsEl.textContent = String(calls);
        lastEl.textContent = 'Last query sent: "' + q + '"';
      }, 300);
      input.addEventListener('input', (e) => runSearch(e.target.value));
    `,
    verificationCode: `
      return await new Promise((resolve, reject) => {
        let calls = 0;
        let lastArg = '';
        const debounced = debounce((v) => { calls += 1; lastArg = v; }, 35);
        debounced('r');
        debounced('re');
        debounced('rea');
        debounced('react');
        setTimeout(() => {
          if (calls !== 1 || lastArg !== 'react') {
            reject(new Error('Expected 1 debounced call with "react", got ' + calls + ' calls (last="' + lastArg + '")'));
          } else {
            resolve('PASS: Collapsed 4 rapid keystrokes into 1 request ("react")!');
          }
        }, 95);
      });
    `,
    hints: [
      'Where is `let timerId = null;` declared? Right now each invocation gets its own fresh `timerId`.',
      'Hoist `let timerId = null;` outside the returned function so it lives in the closure across calls.',
    ],
  },
  {
    id: 'bug-cart-mutation',
    title: 'Shared Cart Reference Mutation',
    category: 'Memory & Immutability',
    difficulty: 'beginner',
    symptom: 'Applying a draft discount mutates the saved original order at the same time.',
    reproduceSteps: 'Click "Preview 20% Draft Discount" and notice the Original Saved Order price drops too!',
    expectedBehavior: 'Draft preview should update independently without mutating the saved original order.',
    relatedLessonSlug: 'shallow-vs-deep-copy',
    previewHtml: `
      <div class="card">
        <div class="grid2">
          <div class="mini"><span class="label">Saved Order</span><strong id="orig">$100</strong></div>
          <div class="mini"><span class="label">Draft Preview</span><strong id="draft">$100</strong></div>
        </div>
        <div class="actions" style="margin-top:10px">
          <button id="apply">Preview 20% Draft Discount</button>
          <button id="reset" class="ghost">Reset</button>
        </div>
        <p id="status" class="hint">Saved Order must stay $100 when previewing a draft.</p>
      </div>
    `,
    buggyCode: `function createDiscountDraft(order, percentOff) {
  // BUG: shallow spread shares the nested pricing object!
  const draft = { ...order };
  draft.pricing.total = Math.round(
    draft.pricing.total * (1 - percentOff / 100)
  );
  return draft;
}`,
    solutionCode: `function createDiscountDraft(order, percentOff) {
  const draft = {
    ...order,
    pricing: {
      ...order.pricing,
      total: Math.round(order.pricing.total * (1 - percentOff / 100)),
    },
  };
  return draft;
}`,
    previewMountJs: `
      let savedOrder = { id: 'ORD-1', pricing: { total: 100 } };
      const origEl = document.getElementById('orig');
      const draftEl = document.getElementById('draft');
      const statusEl = document.getElementById('status');
      document.getElementById('apply').addEventListener('click', () => {
        const draft = createDiscountDraft(savedOrder, 20);
        origEl.textContent = '$' + savedOrder.pricing.total;
        draftEl.textContent = '$' + draft.pricing.total;
        statusEl.textContent = savedOrder.pricing.total === 100
          ? 'Clean! Saved order stayed $100.'
          : 'BUG: Saved order was mutated to $' + savedOrder.pricing.total + '!';
      });
      document.getElementById('reset').addEventListener('click', () => {
        savedOrder = { id: 'ORD-1', pricing: { total: 100 } };
        origEl.textContent = '$100';
        draftEl.textContent = '$100';
        statusEl.textContent = 'Reset to $100.';
      });
    `,
    verificationCode: `
      const original = { id: 'ORD-1', pricing: { total: 100 } };
      const draft = createDiscountDraft(original, 20);
      if (draft.pricing.total !== 80) {
        throw new Error('Expected draft.pricing.total to be 80, got ' + draft.pricing.total);
      }
      if (original.pricing.total !== 100) {
        throw new Error('BUG: original.pricing.total was mutated to ' + original.pricing.total);
      }
      return 'PASS: Draft is $80 while original order remains safely $100!';
    `,
    hints: [
      '`{ ...order }` copies top-level keys only — `draft.pricing` still points to `original.pricing`.',
      'Clone the nested `pricing` object (`pricing: { ...order.pricing }`) or use `structuredClone(order)`.',
    ],
  },
  {
    id: 'bug-tab-race',
    title: 'Async Tab Switcher Race Condition',
    category: 'Async JavaScript',
    difficulty: 'advanced',
    symptom: 'Clicking a slow tab then quickly switching to a fast tab causes stale data to overwrite the active tab.',
    reproduceSteps: 'Click "Profile (450ms)" then immediately click "Billing (80ms)" — watch Billing get overwritten by Profile!',
    expectedBehavior: 'Ignore stale responses from superseded requests so the latest clicked tab always wins.',
    relatedLessonSlug: 'async-await',
    previewHtml: `
      <div class="card">
        <div class="actions">
          <button id="tabProfile">Profile (slow 450ms)</button>
          <button id="tabBilling">Billing (fast 80ms)</button>
        </div>
        <div class="mini" style="margin-top:10px">
          <span class="label">Active Panel Output</span>
          <strong id="panel">Click Profile, then immediately click Billing</strong>
        </div>
      </div>
    `,
    buggyCode: `function createTabLoader(fetchTab, onRender) {
  // BUG: does not track which request is the latest!
  return {
    async selectTab(tabName) {
      const data = await fetchTab(tabName);
      onRender(data);
    },
  };
}`,
    solutionCode: `function createTabLoader(fetchTab, onRender) {
  let latestRequestId = 0;
  return {
    async selectTab(tabName) {
      const requestId = ++latestRequestId;
      const data = await fetchTab(tabName);
      if (requestId === latestRequestId) {
        onRender(data);
      }
    },
  };
}`,
    previewMountJs: `
      const panel = document.getElementById('panel');
      const fakeFetch = (tab) => new Promise((resolve) => {
        const ms = tab === 'Profile' ? 450 : 80;
        setTimeout(() => resolve(tab + ' data loaded (' + ms + 'ms)'), ms);
      });
      const loader = createTabLoader(fakeFetch, (text) => {
        panel.textContent = text;
      });
      document.getElementById('tabProfile').addEventListener('click', () => {
        panel.textContent = 'Loading Profile…';
        loader.selectTab('Profile');
      });
      document.getElementById('tabBilling').addEventListener('click', () => {
        panel.textContent = 'Loading Billing…';
        loader.selectTab('Billing');
      });
    `,
    verificationCode: `
      const rendered = [];
      const fakeFetch = (tab) => new Promise((resolve) => {
        setTimeout(() => resolve(tab), tab === 'Profile' ? 50 : 10);
      });
      const loader = createTabLoader(fakeFetch, (d) => rendered.push(d));
      const p1 = loader.selectTab('Profile');
      const p2 = loader.selectTab('Billing');
      await Promise.all([p1, p2]);
      if (rendered[rendered.length - 1] !== 'Billing') {
        throw new Error('Race condition! Expected final render "Billing", got "' + rendered[rendered.length - 1] + '"');
      }
      return 'PASS: Stale Profile response was safely ignored; Billing stayed active!';
    `,
    hints: [
      'Increment a `let latestRequestId = 0` counter every time `selectTab` is called.',
      'After `await fetchTab(tabName)`, only call `onRender(data)` if `requestId === latestRequestId`.',
    ],
  },
  {
    id: 'bug-float-checkout',
    title: 'Floating-Point Checkout Total',
    category: 'Numbers & Precision',
    difficulty: 'beginner',
    symptom: 'Adding $0.10 + $0.20 displays $0.30000000000000004 and fails the exact $0.30 check.',
    reproduceSteps: 'Click "Compute Total ($0.10 + $0.20)" and inspect the rendered price.',
    expectedBehavior: 'Compute totals accurately in integer cents so $0.10 + $0.20 equals exactly 0.30.',
    relatedLessonSlug: 'number-fundamentals',
    previewHtml: `
      <div class="card">
        <div class="row">
          <span class="label">Checkout Total</span>
          <strong id="total" class="big">$0.00</strong>
        </div>
        <div class="actions" style="margin-top:10px">
          <button id="calc">Compute $0.10 + $0.20</button>
        </div>
        <p id="check" class="hint">Exact $0.30 check: waiting…</p>
      </div>
    `,
    buggyCode: `function sumPrices(prices) {
  // BUG: raw binary floating-point addition produces 0.30000000000000004!
  let total = 0;
  for (const price of prices) {
    total += price;
  }
  return total;
}`,
    solutionCode: `function sumPrices(prices) {
  let cents = 0;
  for (const price of prices) {
    cents += Math.round(price * 100);
  }
  return cents / 100;
}`,
    previewMountJs: `
      const totalEl = document.getElementById('total');
      const checkEl = document.getElementById('check');
      document.getElementById('calc').addEventListener('click', () => {
        const res = sumPrices([0.1, 0.2]);
        totalEl.textContent = '$' + String(res);
        checkEl.textContent = res === 0.3
          ? 'Exact $0.30 match: PASSED'
          : 'Exact $0.30 match: FAILED (got ' + res + ')';
      });
    `,
    verificationCode: `
      const a = sumPrices([0.1, 0.2]);
      const b = sumPrices([19.99, 0.01, 5.1]);
      if (a !== 0.3) throw new Error('Expected sumPrices([0.1, 0.2]) === 0.3, got ' + a);
      if (b !== 25.1) throw new Error('Expected sumPrices([19.99, 0.01, 5.1]) === 25.1, got ' + b);
      return 'PASS: Integer-cents arithmetic eliminated floating-point drift!';
    `,
    hints: [
      'Convert each dollar amount into integer cents using `Math.round(price * 100)`.',
      'Sum the integer cents, then divide by `100` at the end.',
    ],
  },
  {
    id: 'bug-promise-all',
    title: 'Fail-Fast Dashboard (`Promise.all` Crash)',
    category: 'Promises',
    difficulty: 'intermediate',
    symptom: 'When 1 of 3 dashboard API calls rejects, the entire dashboard crashes instead of showing the 2 healthy cards.',
    reproduceSteps: 'Click "Load Dashboard" — notice that even healthy widgets vanish because Promise.all rejects completely.',
    expectedBehavior: 'Render healthy widgets and show a graceful "Unavailable" fallback for any failed widget.',
    relatedLessonSlug: 'promises',
    previewHtml: `
      <div class="card">
        <button id="load">Load 3 Dashboard Widgets</button>
        <div id="widgets" class="grid3" style="margin-top:10px"></div>
      </div>
    `,
    buggyCode: `async function loadDashboardWidgets(loaders) {
  // BUG: Promise.all rejects everything if a single widget fails!
  const values = await Promise.all(loaders.map((fn) => fn()));
  return values.map((value) => ({ ok: true, value }));
}`,
    solutionCode: `async function loadDashboardWidgets(loaders) {
  const settled = await Promise.allSettled(loaders.map((fn) => fn()));
  return settled.map((entry) =>
    entry.status === 'fulfilled'
      ? { ok: true, value: entry.value }
      : { ok: false, value: 'Unavailable' }
  );
}`,
    previewMountJs: `
      const box = document.getElementById('widgets');
      document.getElementById('load').addEventListener('click', async () => {
        const loaders = [
          async () => 'Users: 1,240',
          async () => { throw new Error('Analytics 503'); },
          async () => 'Uptime: 99.9%',
        ];
        try {
          const cards = await loadDashboardWidgets(loaders);
          box.innerHTML = cards.map((c) =>
            '<div class="mini"><span class="label">' + (c.ok ? 'OK' : 'FALLBACK') + '</span><strong>' + c.value + '</strong></div>'
          ).join('');
        } catch (err) {
          box.innerHTML = '<div class="mini" style="grid-column:1/-1;color:#e11d48"><strong>CRASH: ' + err.message + '</strong></div>';
        }
      });
    `,
    verificationCode: `
      const res = await loadDashboardWidgets([
        async () => 'A',
        async () => { throw new Error('boom'); },
        async () => 'C',
      ]);
      if (!Array.isArray(res) || res.length !== 3) {
        throw new Error('Expected 3 widget results');
      }
      if (!res[0].ok || res[0].value !== 'A' || res[1].ok !== false || !res[2].ok || res[2].value !== 'C') {
        throw new Error('Expected [ok A, failed fallback, ok C], got ' + JSON.stringify(res));
      }
      return 'PASS: Healthy widgets rendered while failed widget degraded gracefully!';
    `,
    hints: [
      'Replace `Promise.all(...)` with `Promise.allSettled(...)`.',
      'Map `entry.status === "fulfilled"` to `{ ok: true, value: entry.value }` and rejected entries to `{ ok: false, value: "Unavailable" }`.',
    ],
  },
] as const;
