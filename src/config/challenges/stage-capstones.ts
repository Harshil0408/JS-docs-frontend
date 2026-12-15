import type { ChallengeDefinition } from '@/types/curriculum';

export const STAGE_CAPSTONES: Record<number, ChallengeDefinition> = {
  1: {
    id: 'capstone-stage-1',
    topicId: 'stage-1',
    title: 'Stage 1 Capstone: Order Shipping Calculator With Input Guard',
    difficulty: 'beginner',
    skillTier: 'easy',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines Stage 1 programming logic, expressions, strict checks, and edge-case error guarding.',
    requiredConcepts: ['Input-Process-Output', 'Expressions', 'Error Guarding'],
    prompt:
      'Implement `calculateShipping(orderTotal, freeThreshold = 500)` returning `0` if `orderTotal >= freeThreshold`, `50` if `orderTotal > 0`, or throwing an `Error` if `orderTotal <= 0` or not a finite number.',
    starterCode: `function calculateShipping(orderTotal, freeThreshold = 500) {
  // Validate orderTotal and return 0 or 50
  return 0;
}`,
    hints: [
      'Check `if (typeof orderTotal !== "number" || !Number.isFinite(orderTotal) || orderTotal <= 0) throw new Error("Invalid total");`.',
      'Then return `orderTotal >= freeThreshold ? 0 : 50`.',
    ],
    testCases: [
      {
        id: 'cap-1-a',
        description: 'Returns 0 at or above threshold and 50 below threshold',
        assertionCode: `
          assert.equal(calculateShipping(500), 0);
          assert.equal(calculateShipping(750), 0);
          assert.equal(calculateShipping(250), 50);
        `,
      },
      {
        id: 'cap-1-b',
        description: 'Throws Error on zero, negative, or NaN totals',
        assertionCode: `
          assert.throws(() => calculateShipping(0));
          assert.throws(() => calculateShipping(-10));
          assert.throws(() => calculateShipping(NaN));
        `,
      },
    ],
    referenceInsight: 'Explicitly validating invalid inputs prevents silent logic errors downstream.',
    referenceSolution: `function calculateShipping(orderTotal, freeThreshold = 500) {
  if (typeof orderTotal !== "number" || !Number.isFinite(orderTotal) || orderTotal <= 0) {
    throw new Error("Invalid order total");
  }
  return orderTotal >= freeThreshold ? 0 : 50;
}`,
  },

  2: {
    id: 'capstone-stage-2',
    topicId: 'stage-2',
    title: 'Stage 2 Capstone: Safe User Price & Handle Normalizer',
    difficulty: 'beginner',
    skillTier: 'easy',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines `const`/`let`, string trimming/lowercasing, safe number parsing, and `Number.isFinite` checks.',
    requiredConcepts: ['Variables', 'Strings', 'Number Parsing & NaN'],
    prompt:
      'Implement `normalizeListing(rawTitle, rawPrice)` returning `{ title, price }` where `title` is trimmed and collapsed to single spaces, and `price` is a finite number rounded to 2 decimals (or `null` if parsing fails or `< 0`).',
    starterCode: `function normalizeListing(rawTitle, rawPrice) {
  // Trim title, parse rawPrice safely, and return { title, price }
  return { title: "", price: null };
}`,
    hints: [
      'Use `String(rawTitle ?? "").trim().replace(/\\s+/g, " ")`.',
      'Use `const n = Number(rawPrice);` and verify `Number.isFinite(n) && n >= 0`.',
    ],
    testCases: [
      {
        id: 'cap-2-a',
        description: 'Cleans whitespace and rounds valid numeric strings to 2 decimals',
        assertionCode: `
          assert.deepEqual(normalizeListing("  Wireless   Mouse  ", "29.996"), { title: "Wireless Mouse", price: 30 });
          assert.deepEqual(normalizeListing("Book", "14.5"), { title: "Book", price: 14.5 });
        `,
      },
      {
        id: 'cap-2-b',
        description: 'Returns null for NaN, negative, or non-numeric prices',
        assertionCode: `
          assert.deepEqual(normalizeListing("Pen", "abc"), { title: "Pen", price: null });
          assert.deepEqual(normalizeListing("Pen", -5), { title: "Pen", price: null });
        `,
      },
    ],
    referenceInsight: 'Always guard numeric conversions with `Number.isFinite` so `NaN` never leaks into totals.',
    referenceSolution: `function normalizeListing(rawTitle, rawPrice) {
  const title = String(rawTitle ?? "").trim().replace(/\\s+/g, " ");
  const num = typeof rawPrice === "string" && rawPrice.trim() === "" ? NaN : Number(rawPrice);
  const price = Number.isFinite(num) && num >= 0 ? Math.round(num * 100) / 100 : null;
  return { title, price };
}`,
  },

  3: {
    id: 'capstone-stage-3',
    topicId: 'stage-3',
    title: 'Stage 3 Capstone: Invoice Line-Item Summarizer',
    difficulty: 'beginner',
    skillTier: 'intermediate',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines nullish coalescing (`??`), guard clauses, `continue`, and `for...of` iteration.',
    requiredConcepts: ['Nullish Coalescing', 'Guard Clauses', 'for...of Loops'],
    prompt:
      'Implement `summarizeInvoice(items)` where each item is `{ price, qty, cancelled }`. Skip cancelled items (`continue`), default missing `qty` via `?? 1` (preserving `qty: 0`), and return `{ activeCount, total }`.',
    starterCode: `function summarizeInvoice(items) {
  let activeCount = 0;
  let total = 0;
  // Loop through items, skip cancelled, use ?? 1 for qty
  return { activeCount, total };
}`,
    hints: [
      'Use `if (item.cancelled) continue;` inside `for (const item of items)`.',
      'Use `const qty = item.qty ?? 1;` so `0` is preserved instead of turning into `1`.',
    ],
    testCases: [
      {
        id: 'cap-3-a',
        description: 'Skips cancelled items and respects qty: 0 with nullish coalescing',
        assertionCode: `
          const res = summarizeInvoice([
            { price: 100, qty: 2, cancelled: false },
            { price: 50, qty: undefined, cancelled: false },
            { price: 200, qty: 0, cancelled: false },
            { price: 500, qty: 1, cancelled: true },
          ]);
          assert.deepEqual(res, { activeCount: 3, total: 250 });
        `,
      },
    ],
    referenceInsight: 'Using `??` instead of `||` prevents `0` quantities from accidentally becoming `1`.',
    referenceSolution: `function summarizeInvoice(items) {
  let activeCount = 0;
  let total = 0;
  for (const item of items) {
    if (item.cancelled) continue;
    const qty = item.qty ?? 1;
    activeCount += 1;
    total += item.price * qty;
  }
  return { activeCount, total };
}`,
  },

  4: {
    id: 'capstone-stage-4',
    topicId: 'stage-4',
    title: 'Stage 4 Capstone: Tag Frequency & Top-K Analytics Pipeline',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines objects, array transformations (`flatMap`, `toSorted`), `Map`, and pure functions without mutating inputs.',
    requiredConcepts: ['Arrays', 'Map', 'Pure Functions'],
    prompt:
      'Implement `topTags(posts, limit)` where each post has `{ tags: string[] }`. Count unique tag frequencies across all posts using a `Map`, sort descending by count (ties alphabetically), and return the top `limit` tag names without mutating `posts`.',
    starterCode: `function topTags(posts, limit = 3) {
  // Count tags with a Map and return top limit tag names
  return [];
}`,
    hints: [
      'Accumulate counts in `const counts = new Map();`.',
      'Sort `[...counts.entries()]` by `b[1] - a[1] || a[0].localeCompare(b[0])`, then `.slice(0, limit).map(([tag]) => tag)`.',
    ],
    testCases: [
      {
        id: 'cap-4-a',
        description: 'Ranks tags by frequency with alphabetical tie-breaking',
        assertionCode: `
          const posts = [
            { tags: ["js", "dom"] },
            { tags: ["js", "async"] },
            { tags: ["dom", "css"] },
          ];
          assert.deepEqual(topTags(posts, 2), ["dom", "js"]);
          assert.deepEqual(topTags(posts, 3), ["dom", "js", "async"]);
        `,
      },
    ],
    referenceInsight: 'Maps handle arbitrary string keys cleanly without prototype key collisions.',
    referenceSolution: `function topTags(posts, limit = 3) {
  const counts = new Map();
  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([tag]) => tag);
}`,
  },

  5: {
    id: 'capstone-stage-5',
    topicId: 'stage-5',
    title: 'Stage 5 Capstone: Immutable Snapshot Ledger Using Closures',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines lexical closures, deep defensive copying, and controlled state transitions.',
    requiredConcepts: ['Closures', 'Deep Copy', 'Immutability'],
    prompt:
      'Implement `createLedger(initial)` returning `{ add(label, amount), getEntries(), total() }`. Keep entries private inside closure scope and return deep-copied entries from `getEntries()` so caller mutations never corrupt internal state.',
    starterCode: `function createLedger(initial = []) {
  // Store private copy of initial entries and expose add, getEntries, total
  return {
    add(label, amount) {},
    getEntries() { return []; },
    total() { return 0; },
  };
}`,
    hints: [
      'Copy `initial` on entry (`initial.map(e => ({ ...e }))`) so mutating the input array does not mutate the ledger.',
      'Return fresh object copies from `getEntries()`.',
    ],
    testCases: [
      {
        id: 'cap-5-a',
        description: 'Protects private ledger from input & output object mutation',
        assertionCode: `
          const seed = [{ label: "Init", amount: 100 }];
          const ledger = createLedger(seed);
          seed[0].amount = 9999;
          ledger.add("Bonus", 50);
          const snap = ledger.getEntries();
          snap[0].amount = -500;
          assert.equal(ledger.total(), 150);
          assert.equal(ledger.getEntries()[0].amount, 100);
        `,
      },
    ],
    referenceInsight: 'Cloning at both input and output boundaries ensures airtight closure encapsulation.',
    referenceSolution: `function createLedger(initial = []) {
  const entries = initial.map((e) => ({ label: e.label, amount: e.amount }));
  return {
    add(label, amount) {
      entries.push({ label, amount });
    },
    getEntries() {
      return entries.map((e) => ({ ...e }));
    },
    total() {
      return entries.reduce((sum, e) => sum + e.amount, 0);
    },
  };
}`,
  },

  6: {
    id: 'capstone-stage-6',
    topicId: 'stage-6',
    title: 'Stage 6 Capstone: Iterable Range Class With Custom Error',
    difficulty: 'intermediate',
    skillTier: 'advanced',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines ES classes, `Symbol.iterator` generator protocol, and custom Error subclasses.',
    requiredConcepts: ['Classes', 'Iterables & Generators', 'Custom Errors'],
    prompt:
      'Create a `RangeErrorCustom` subclass of `Error` and an iterable `class NumberRange` with `constructor(start, end, step = 1)` that throws `RangeErrorCustom` if `step <= 0` and implements `*[Symbol.iterator]()` yielding `start, start + step, ... <= end`.',
    starterCode: `class RangeErrorCustom extends Error {}

class NumberRange {
  constructor(start, end, step = 1) {
    // Validate step and store fields
  }
  *[Symbol.iterator]() {
    // Yield numbers from start to end by step
  }
}`,
    hints: [
      'Throw `new RangeErrorCustom("Step must be positive")` when `step <= 0`.',
      'Loop `for (let n = this.start; n <= this.end; n += this.step) yield n;`.',
    ],
    testCases: [
      {
        id: 'cap-6-a',
        description: 'Spreads cleanly with `[...new NumberRange(...)]` and throws RangeErrorCustom on invalid step',
        assertionCode: `
          assert.deepEqual([...new NumberRange(2, 8, 2)], [2, 4, 6, 8]);
          let threwCustom = false;
          try { new NumberRange(1, 5, 0); } catch (e) { threwCustom = e instanceof RangeErrorCustom; }
          assert.equal(threwCustom, true);
        `,
      },
    ],
    referenceInsight: 'Implementing `*[Symbol.iterator]()` lets custom classes work natively with `for...of`, spread `[...]`, and destructuring.',
    referenceSolution: `class RangeErrorCustom extends Error {}

class NumberRange {
  constructor(start, end, step = 1) {
    if (step <= 0) throw new RangeErrorCustom("Step must be positive");
    this.start = start;
    this.end = end;
    this.step = step;
  }
  *[Symbol.iterator]() {
    for (let n = this.start; n <= this.end; n += this.step) {
      yield n;
    }
  }
}`,
  },

  7: {
    id: 'capstone-stage-7',
    topicId: 'stage-7',
    title: 'Stage 7 Capstone: Async Task Runner With Retry & Ordered Results',
    difficulty: 'advanced',
    skillTier: 'advanced',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines `async/await`, `Promise.all`, and error recovery retries.',
    requiredConcepts: ['Promises', 'async / await', 'Error Retries'],
    prompt:
      'Implement `async function runWithRetry(taskFn, maxRetries = 2)` that awaits `taskFn()`. If it rejects, retry up to `maxRetries` additional times before rethrowing the final error.',
    starterCode: `async function runWithRetry(taskFn, maxRetries = 2) {
  // Attempt taskFn and retry on rejection up to maxRetries times
  return await taskFn();
}`,
    hints: [
      'Loop `for (let attempt = 0; attempt <= maxRetries; attempt++)` with `try { return await taskFn(); } catch (err) { ... }`.',
      'If `attempt === maxRetries`, `throw err;`.',
    ],
    testCases: [
      {
        id: 'cap-7-a',
        description: 'Succeeds after transient failures within retry budget',
        assertionCode: `
          let tries = 0;
          const val = await runWithRetry(async () => {
            tries += 1;
            if (tries < 3) throw new Error("transient");
            return "ok";
          }, 2);
          assert.equal(val, "ok");
          assert.equal(tries, 3);
        `,
      },
      {
        id: 'cap-7-b',
        description: 'Rejects when failures exceed maxRetries',
        assertionCode: `
          await assert.rejects(() => runWithRetry(async () => { throw new Error("boom"); }, 1));
        `,
      },
    ],
    referenceInsight: 'Bounding retries explicitly avoids infinite failure loops under network outages.',
    referenceSolution: `async function runWithRetry(taskFn, maxRetries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await taskFn();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}`,
  },

  8: {
    id: 'capstone-stage-8',
    topicId: 'stage-8',
    title: 'Stage 8 Capstone: Safe HTML Escaper & Query String Builder',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines XSS-safe text escaping, `URLSearchParams`, and clean parameter filtering.',
    requiredConcepts: ['XSS Safety', 'URLSearchParams', 'RegExp'],
    prompt:
      'Implement `escapeHtml(text)` replacing `&`, `<`, `>`, `"`, `\'` with HTML entities, and `buildQuery(params)` returning a query string via `URLSearchParams` skipping `null`/`undefined`/empty-string values.',
    starterCode: `function escapeHtml(text) {
  return String(text);
}

function buildQuery(params) {
  return "";
}`,
    hints: [
      'Use a lookup map for `[&<>"\']` inside `.replace(/[&<>"\']/g, ch => map[ch])`.',
      'Iterate `Object.entries(params)` and append non-empty values to `new URLSearchParams()`.',
    ],
    testCases: [
      {
        id: 'cap-8-a',
        description: 'Escapes HTML characters safely and omits null/empty query params',
        assertionCode: `
          assert.equal(escapeHtml('<script>"x" & \\'y\\'</script>'), '&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;');
          assert.equal(buildQuery({ q: "js closures", page: 2, empty: "", skip: null }), "q=js+closures&page=2");
        `,
      },
    ],
    referenceInsight: 'Escaping untrusted text and encoding URLs via `URLSearchParams` eliminates injection bugs.',
    referenceSolution: `function escapeHtml(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, (ch) => map[ch]);
}

function buildQuery(params) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v === null || v === undefined || v === "") continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}`,
  },

  9: {
    id: 'capstone-stage-9',
    topicId: 'stage-9',
    title: 'Stage 9 Capstone: Validated Reactive State Store With Proxy',
    difficulty: 'advanced',
    skillTier: 'engineering',
    ladderTier: 'build',
    kind: 'code',
    whyMatters:
      'Combines `Proxy` traps, Pub/Sub subscriptions, and runtime invariant enforcement.',
    requiredConcepts: ['Proxy & Reflect', 'Pub/Sub Architecture', 'Immutability'],
    prompt:
      'Implement `createValidatedStore(initial, validator)` returning `{ state, subscribe }`. `state` is a `Proxy` over a shallow copy of `initial`. On `state[prop] = val`, call `validator(prop, val)`—throw `TypeError` if it returns `false`; otherwise update via `Reflect.set` and notify subscribers `(prop, val)`. `subscribe(fn)` returns an unsubscribe function.',
    starterCode: `function createValidatedStore(initial, validator) {
  const target = { ...initial };
  const listeners = new Set();
  const state = target;
  return {
    state,
    subscribe(fn) { return () => {}; },
  };
}`,
    hints: [
      'Wrap `target` in `new Proxy(target, { set(obj, prop, val, recv) { ... } })`.',
      'Return `() => listeners.delete(fn)` from `subscribe(fn)`.',
    ],
    testCases: [
      {
        id: 'cap-9-a',
        description: 'Notifies subscribers on valid writes, blocks invalid writes, and supports unsubscribe',
        assertionCode: `
          const events = [];
          const { state, subscribe } = createValidatedStore({ count: 0 }, (k, v) => k === "count" && typeof v === "number" && v >= 0);
          const unsub = subscribe((k, v) => events.push(k + "=" + v));
          state.count = 5;
          assert.equal(state.count, 5);
          assert.throws(() => { state.count = -1; });
          unsub();
          state.count = 9;
          assert.deepEqual(events, ["count=5"]);
        `,
      },
    ],
    referenceInsight: '`Proxy` + `Reflect` enables transparent reactive validation without wrapper setter methods.',
    referenceSolution: `function createValidatedStore(initial, validator) {
  const target = { ...initial };
  const listeners = new Set();
  const state = new Proxy(target, {
    set(obj, prop, val, receiver) {
      if (validator && !validator(prop, val)) {
        throw new TypeError("Invalid value for " + String(prop));
      }
      const ok = Reflect.set(obj, prop, val, receiver);
      if (ok) {
        listeners.forEach((fn) => fn(prop, val));
      }
      return ok;
    },
  });
  return {
    state,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}`,
  },
};

export function getStageCapstone(stageNumber: number): ChallengeDefinition | null {
  return STAGE_CAPSTONES[stageNumber] ?? null;
}
