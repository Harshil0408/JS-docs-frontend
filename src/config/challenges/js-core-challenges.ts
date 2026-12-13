import type { ChallengeDefinition } from '@/types/curriculum';

export const JS_CORE_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'ch-js-safe-compare',
    topicId: 'js-ops/comparison-and-equality',
    title: 'Strict Equality & Safe Discount Fallback Validator',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Loose `==` treats `0 == ""` and `false == "0"` as equal, causing coupons or access rules to match accidentally. Pairing strict `===`, `Number.isNaN`, and `??` prevents silent coercion bugs.',
    requiredConcepts: ['=== strict equality', 'Number.isNaN', 'nullish coalescing ??'],
    prompt: `Write a function \`resolveFinalPrice(basePrice, couponCode, overrideDiscount)\` that:
1. Rejects invalid \`basePrice\` values (not a finite number or negative) by returning \`null\`.
2. Uses strict equality (\`===\`) so ONLY exact \`"SAVE10"\` gives a \`10\` unit discount and \`"SAVE25"\` gives a \`25\` unit discount (ignore \`null\`, \`undefined\`, numbers like \`0\`, or lowercase mismatches).
3. Applies \`overrideDiscount\` ONLY when \`overrideDiscount\` is not \`null\` or \`undefined\` (so an explicit \`0\` override disables coupons cleanly via \`??\`).
4. Never returns a price below \`0\`.`,
    examples: [
      {
        input: 'resolveFinalPrice(100, "SAVE10", undefined)',
        output: '90',
      },
      {
        input: 'resolveFinalPrice(100, "SAVE25", 0)',
        output: '100',
      },
      {
        input: 'resolveFinalPrice(NaN, "SAVE10", undefined)',
        output: 'null',
      },
    ],
    constraints: [
      'Use `Number.isFinite(basePrice)` to reject `NaN`, `Infinity`, strings, or missing prices.',
      'An explicit `overrideDiscount` of `0` must win over `"SAVE25"` (`0 ?? ...` keeps `0`, unlike `0 || ...`).',
    ],
    beforeYouCode: {
      prerequisites: [
        '`===` never converts operands between strings, booleans, and numbers.',
        '`??` falls back ONLY on `null` or `undefined`, preserving valid `0`.',
      ],
      newSyntax: ['Number.isFinite(basePrice)', 'overrideDiscount ?? couponDiscount'],
      starterExplanation:
        'Validate `basePrice` first, determine `couponDiscount` using strict `===`, merge with `overrideDiscount ?? couponDiscount`, and clamp the final total to `0`.',
      expectedTask: 'Return the safe final numeric price or `null` for bad `basePrice`.',
    },
    starterCode: `function resolveFinalPrice(basePrice, couponCode, overrideDiscount) {
  // TODO: guard invalid basePrice, compute couponDiscount with ===, merge with ??, clamp >= 0
}`,
    hints: [
      'Start with `if (typeof basePrice !== "number" || !Number.isFinite(basePrice) || basePrice < 0) return null;`.',
      'Compute `let couponDiscount = 0; if (couponCode === "SAVE10") couponDiscount = 10; else if (couponCode === "SAVE25") couponDiscount = 25;`.',
      'Compute `const activeDiscount = overrideDiscount ?? couponDiscount;` and clamp `Math.max(0, basePrice - activeDiscount)`.',
    ],
    testCases: [
      {
        id: 'tc-safe-cmp-coupon',
        description: 'Applies strict SAVE10 coupon when overrideDiscount is nullish',
        assertionCode: `
const p = resolveFinalPrice(100, "SAVE10", undefined);
if (p !== 90) throw new Error("Expected 90, got " + p);`,
      },
      {
        id: 'tc-safe-cmp-zero-override',
        description: 'Respects explicit 0 overrideDiscount via nullish coalescing',
        assertionCode: `
const p = resolveFinalPrice(100, "SAVE25", 0);
if (p !== 100) throw new Error("Expected 100 when overrideDiscount is 0, got " + p);`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-safe-cmp-nan-clamp',
        description: 'Rejects NaN/strings and clamps discount over basePrice cleanly',
        assertionCode: `
if (resolveFinalPrice(NaN, "SAVE10", undefined) !== null) throw new Error("Expected null for NaN basePrice");
if (resolveFinalPrice("100", "SAVE10", undefined) !== null) throw new Error("Expected null for string basePrice");
if (resolveFinalPrice(15, "SAVE25", undefined) !== 0) throw new Error("Expected clamp to 0 when discount > price");`,
      },
    ],
    referenceInsight:
      '`typeof basePrice !== "number"` combined with `!Number.isFinite(basePrice)` catches strings, `NaN`, and `Infinity` at once, while `??` preserves intentional `0` discounts.',
    referenceSolution: `function resolveFinalPrice(basePrice, couponCode, overrideDiscount) {
  if (typeof basePrice !== "number" || !Number.isFinite(basePrice) || basePrice < 0) {
    return null;
  }

  let couponDiscount = 0;
  if (couponCode === "SAVE10") {
    couponDiscount = 10;
  } else if (couponCode === "SAVE25") {
    couponDiscount = 25;
  }

  const activeDiscount = overrideDiscount ?? couponDiscount;
  return Math.max(0, basePrice - activeDiscount);
}`,
    solutionExplanation: [
      'Guard invalid non-numeric, `NaN`, `Infinity`, or negative `basePrice` upfront.',
      'Use `===` so string coupon codes match strictly without accidental coercion.',
      'Combine `overrideDiscount ?? couponDiscount` so explicit `0` overrides work reliably, then clamp at `0`.',
    ],
    complexityNote: 'Time: O(1) · Space: O(1).',
  },
  {
    id: 'ch-js-shipping-tier',
    topicId: 'js-flow/if-else-conditionals',
    title: 'Priority Shipping Fee Tier Router',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Ordering thresholds incorrectly (testing smaller thresholds before larger ones) is one of the most common pricing bugs in checkout forms.',
    requiredConcepts: ['guard clauses', 'ordered if / else if', 'boolean flags'],
    prompt: `Write a function \`calculateShippingFee(orderTotal, isExpress, isMember)\` returning the shipping fee as a number:
1. If \`orderTotal\` is not a finite number or \`orderTotal <= 0\`, return \`null\`.
2. If \`isExpress\` is \`true\`, shipping ALWAYS costs \`150\` (unless \`isMember\` is \`true\` and \`orderTotal >= 2000\`, in which case express shipping is \`75\`).
3. Otherwise (standard shipping):
   - \`orderTotal >= 1000\` or \`isMember\` is \`true\` -> \`0\` (free standard shipping).
   - \`orderTotal >= 500\` -> \`40\`.
   - Below \`500\` -> \`80\`.`,
    examples: [
      {
        input: 'calculateShippingFee(1200, false, false)',
        output: '0',
      },
      {
        input: 'calculateShippingFee(700, false, false)',
        output: '40',
      },
      {
        input: 'calculateShippingFee(2200, true, true)',
        output: '75',
      },
    ],
    constraints: [
      'Check invalid \`orderTotal\` first with an early guard clause.',
      'Keep descending thresholds (`>= 1000` before `>= 500`) so higher tiers are never shadowed.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Handle invalid edge inputs with an early `return null`.',
        'Test specific strict combinations (`isExpress && isMember && orderTotal >= 2000`) before broader defaults.',
      ],
      newSyntax: ['if (typeof orderTotal !== "number" || !Number.isFinite(orderTotal) || orderTotal <= 0) return null;'],
      starterExplanation:
        'Validate `orderTotal`, branch on `isExpress` first, and route standard tiers in descending order.',
      expectedTask: 'Return the exact numeric shipping fee or `null` for non-positive/invalid order totals.',
    },
    starterCode: `function calculateShippingFee(orderTotal, isExpress, isMember) {
  // TODO: guard invalid orderTotal, handle express priority, and compute standard tier
}`,
    hints: [
      'First guard: `if (typeof orderTotal !== "number" || !Number.isFinite(orderTotal) || orderTotal <= 0) return null;`.',
      'Next handle express: `if (isExpress) { return isMember && orderTotal >= 2000 ? 75 : 150; }`.',
      'Then handle standard: free if `isMember || orderTotal >= 1000`, `40` if `orderTotal >= 500`, else `80`.',
    ],
    testCases: [
      {
        id: 'tc-ship-std-tiers',
        description: 'Routes standard shipping tiers accurately across 300, 700, and 1200',
        assertionCode: `
if (calculateShippingFee(300, false, false) !== 80) throw new Error("Expected 80 for 300");
if (calculateShippingFee(700, false, false) !== 40) throw new Error("Expected 40 for 700");
if (calculateShippingFee(1200, false, false) !== 0) throw new Error("Expected 0 for 1200");`,
      },
      {
        id: 'tc-ship-express',
        description: 'Applies express pricing and member >= 2000 express discount',
        assertionCode: `
if (calculateShippingFee(900, true, true) !== 150) throw new Error("Expected 150 for member express < 2000");
if (calculateShippingFee(2200, true, true) !== 75) throw new Error("Expected 75 for member express >= 2000");`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-ship-guards-member',
        description: 'Handles invalid totals and non-express free member shipping',
        assertionCode: `
if (calculateShippingFee(0, false, false) !== null) throw new Error("Expected null for zero orderTotal");
if (calculateShippingFee(-50, true, true) !== null) throw new Error("Expected null for negative orderTotal");
if (calculateShippingFee(200, false, true) !== 0) throw new Error("Expected 0 standard shipping for member");`,
      },
    ],
    referenceInsight:
      'Flat early returns separate validation (`orderTotal <= 0`), mode flags (`isExpress`), and ordered price thresholds without nested pyramids.',
    referenceSolution: `function calculateShippingFee(orderTotal, isExpress, isMember) {
  if (typeof orderTotal !== "number" || !Number.isFinite(orderTotal) || orderTotal <= 0) {
    return null;
  }

  if (isExpress) {
    return isMember && orderTotal >= 2000 ? 75 : 150;
  }

  if (isMember || orderTotal >= 1000) {
    return 0;
  }
  if (orderTotal >= 500) {
    return 40;
  }
  return 80;
}`,
    solutionExplanation: [
      'Early guard clause rejects `<= 0`, `NaN`, or non-number inputs immediately.',
      'Handling `isExpress` upfront eliminates half the combinations before reaching standard tiers.',
      'Checking `>= 1000` before `>= 500` avoids unreachable tier branches.',
    ],
    complexityNote: 'Time: O(1) · Space: O(1).',
  },
  {
    id: 'ch-js-loop-stats',
    topicId: 'js-flow/for-loop',
    title: 'Summarize Valid Sensor Readings With a Loop',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Real sensor feeds and API lists frequently include invalid spikes or `null` gaps alongside valid numbers. Aggregating valid entries with `continue` skips dirty items cleanly.',
    requiredConcepts: ['for / for...of loop', 'continue to skip invalid values', 'running max accumulator'],
    prompt: `Write a function \`summarizeReadings(readings)\` using a loop that scans an array \`readings\` and skips any entry that is not a finite number or is negative (\`entry < 0\`).
Return an object \`{ count, sum, max }\`:
- \`count\`: how many valid (\`>= 0\` finite number) readings existed.
- \`sum\`: exact sum of those valid readings.
- \`max\`: highest valid reading, or \`null\` if \`count === 0\`.`,
    examples: [
      {
        input: 'summarizeReadings([12, null, -5, 18, NaN, 7])',
        output: '{ count: 3, sum: 37, max: 18 }',
      },
      {
        input: 'summarizeReadings([-1, "bad"])',
        output: '{ count: 0, sum: 0, max: null }',
      },
    ],
    constraints: [
      'Initialize `max` to `null` (not `0`!) so `[0, 0]` vs empty `[]` behave accurately.',
      'Skip `NaN`, `Infinity`, `null`, strings, and negative values using `continue`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Track `count = 0`, `sum = 0`, and `max = null` before the loop starts.',
        'Check `if (typeof item !== "number" || !Number.isFinite(item) || item < 0) continue;` inside the loop.',
      ],
      newSyntax: ['for (const value of readings)', 'if (max === null || value > max) max = value;'],
      starterExplanation:
        'Iterate over `readings`, skip invalid entries cleanly with `continue`, and update `count`, `sum`, and `max`.',
      expectedTask: 'Return `{ count, sum, max }` computed across all valid non-negative finite readings.',
    },
    starterCode: `function summarizeReadings(readings) {
  let count = 0;
  let sum = 0;
  let max = null;

  // TODO: loop through readings, skip invalid entries, update accumulators

  return { count, sum, max };
}`,
    hints: [
      'Inside `for (let i = 0; i < readings.length; i += 1)`, read `const val = readings[i];`.',
      'Skip non-numbers/NaN/negatives: `if (typeof val !== "number" || !Number.isFinite(val) || val < 0) continue;`.',
      'Update `count += 1; sum += val; if (max === null || val > max) max = val;`.',
    ],
    testCases: [
      {
        id: 'tc-loop-stats-mixed',
        description: 'Skips null, NaN, and negative values while summarizing valid readings',
        assertionCode: `
const res = summarizeReadings([12, null, -5, 18, NaN, 7]);
if (!res || res.count !== 3 || res.sum !== 37 || res.max !== 18) {
  throw new Error("Expected { count: 3, sum: 37, max: 18 }, got " + JSON.stringify(res));
}`,
      },
      {
        id: 'tc-loop-stats-empty',
        description: 'Returns zero count/sum and null max when no valid readings exist',
        assertionCode: `
const res = summarizeReadings([-1, "bad", undefined]);
if (!res || res.count !== 0 || res.sum !== 0 || res.max !== null) {
  throw new Error("Expected { count: 0, sum: 0, max: null }, got " + JSON.stringify(res));
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-loop-stats-zero-reading',
        description: 'Treats valid 0 reading properly with max === 0 instead of null',
        assertionCode: `
const res = summarizeReadings([0, -2, Infinity]);
if (!res || res.count !== 1 || res.sum !== 0 || res.max !== 0) {
  throw new Error("Expected { count: 1, sum: 0, max: 0 }, got " + JSON.stringify(res));
}`,
      },
    ],
    referenceInsight:
      'Initializing `max` to `null` distinguishes an empty valid dataset (`max: null`) from a dataset whose valid maximum happens to be `0` (`max: 0`).',
    referenceSolution: `function summarizeReadings(readings) {
  let count = 0;
  let sum = 0;
  let max = null;

  for (const val of readings) {
    if (typeof val !== "number" || !Number.isFinite(val) || val < 0) {
      continue;
    }
    count += 1;
    sum += val;
    if (max === null || val > max) {
      max = val;
    }
  }

  return { count, sum, max };
}`,
    solutionExplanation: [
      '`continue` skips invalid entries cleanly before any accumulator mutates.',
      'Checking `max === null || val > max` ensures valid `0` readings overwrite `null` safely.',
    ],
    complexityNote: 'Time: O(n) single pass · Space: O(1) accumulators.',
  },
  {
    id: 'ch-js-object-report',
    topicId: 'js-objects/utilities-keys-values-entries',
    title: 'Compact Query Parameters With Object.entries & Object.fromEntries',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Checkout filters, search bars, and API payload builders routinely strip nullish or blank string fields cleanly without mutating UI form state.',
    requiredConcepts: ['Object.entries', 'Object.fromEntries', 'preserving numeric 0 and false'],
    prompt: `Write a function \`sanitizeFilterParams(rawParams)\` that takes a plain object \`rawParams\` and returns a NEW object containing ONLY own enumerable entries whose values are NOT \`null\`, \`undefined\`, or \`""\` (empty string after trimming if string).
Notice: valid \`0\` and boolean \`false\` MUST be preserved! Never mutate \`rawParams\`.`,
    examples: [
      {
        input: 'sanitizeFilterParams({ q: "closures", page: 0, archived: false, tag: "", empty: null })',
        output: '{ q: "closures", page: 0, archived: false }',
      },
    ],
    constraints: [
      'Preserve numbers like `0` and booleans like `false`.',
      'Remove `null`, `undefined`, and whitespace-only strings (`"   "`).',
    ],
    beforeYouCode: {
      prerequisites: [
        'Use `Object.entries(rawParams)` to convert key-value pairs into an array.',
        'Check `if (v === null || v === undefined) return false;` and strip empty trimmed strings.',
      ],
      newSyntax: ['Object.fromEntries(entries.filter(...))'],
      starterExplanation:
        'Filter the `[key, value]` tuples cleanly and turn them back into a plain object using `Object.fromEntries`.',
      expectedTask: 'Return a sanitized shallow object keeping `0` and `false` intact.',
    },
    starterCode: `function sanitizeFilterParams(rawParams) {
  // TODO: filter entries preserving 0 and false, dropping null/undefined/blank strings
}`,
    hints: [
      'Convert via `Object.entries(rawParams)`.',
      'Inside `.filter(([, val]) => ...)`, reject `val == null` or `(typeof val === "string" && val.trim() === "")`.',
      'Wrap the filtered array cleanly in `Object.fromEntries(...)`.',
    ],
    testCases: [
      {
        id: 'tc-obj-report-preserve',
        description: 'Preserves 0 and false while removing null, undefined, and blank strings',
        assertionCode: `
const src = { q: "js", page: 0, archived: false, tag: "   ", cursor: null, sort: undefined };
const out = sanitizeFilterParams(src);
if (JSON.stringify(out) !== '{"q":"js","page":0,"archived":false}') {
  throw new Error("Unexpected sanitized object: " + JSON.stringify(out));
}`,
      },
      {
        id: 'tc-obj-report-immutable',
        description: 'Leaves original rawParams object completely unmutated',
        assertionCode: `
const src = { a: null, b: 1 };
sanitizeFilterParams(src);
if (!("a" in src) || src.a !== null) throw new Error("Mutated source object");`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-obj-report-empty',
        description: 'Handles empty input cleanly returning {}',
        assertionCode: `
if (JSON.stringify(sanitizeFilterParams({})) !== "{}") throw new Error("Expected {} for empty object");`,
      },
    ],
    referenceInsight:
      '`Object.entries` + `.filter()` + `Object.fromEntries()` avoids mutating form objects and avoids `Boolean(val)` stripping valid `0` or `false`!',
    referenceSolution: `function sanitizeFilterParams(rawParams) {
  return Object.fromEntries(
    Object.entries(rawParams).filter(([, val]) => {
      if (val === null || val === undefined) return false;
      if (typeof val === "string" && val.trim() === "") return false;
      return true;
    })
  );
}`,
    solutionExplanation: [
      'Turn object keys and values into tuples with `Object.entries`.',
      'Explicitly reject `null`/`undefined` and trimmed blank strings while preserving `0` and `false`.',
      'Rebuild the compact record cleanly with `Object.fromEntries`.',
    ],
    complexityNote: 'Time: O(k) own keys · Space: O(k).',
  },
  {
    id: 'ch-js-array-search-filter',
    topicId: 'js-arrays/searching-and-testing',
    title: 'Active Cart Validation & First Out-of-Stock Detector',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Checkout workflows must guard against empty carts passing `[].every()` AND surface the exact blocking product with `.find()` instead of scanning needlessly.',
    requiredConcepts: ['Array.prototype.every empty guard', 'Array.prototype.find', 'short-circuit checks'],
    prompt: `Write \`inspectCartReadiness(items)\` accepting an array of items \`{ sku, qty, inStock }\`:
- Return \`{ ready: false, blockerSku: null }\` when \`items.length === 0\`.
- Check if any item is invalid (\`qty <= 0 || !inStock\`) using \`.find()\`.
- If an invalid item exists, return \`{ ready: false, blockerSku: item.sku }\`; otherwise confirm all items valid via \`.every()\` and return \`{ ready: true, blockerSku: null }\`.`,
    examples: [
      {
        input: 'inspectCartReadiness([{ sku: "A1", qty: 2, inStock: true }, { sku: "B2", qty: 1, inStock: false }])',
        output: '{ ready: false, blockerSku: "B2" }',
      },
      {
        input: 'inspectCartReadiness([])',
        output: '{ ready: false, blockerSku: null }',
      },
    ],
    constraints: [
      'An empty array MUST return `ready: false` (watch out for vacuous `[].every()`!).',
      'Use the FIRST invalid item found when multiple fail.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Handle `items.length === 0` first.',
        'Find the first blocker via `items.find((it) => it.qty <= 0 || !it.inStock)`.',
      ],
      newSyntax: ['const blocker = items.find((item) => item.qty <= 0 || !item.inStock);'],
      starterExplanation:
        'Guard empty lists first, search cleanly with `.find()`, and verify readiness accurately.',
      expectedTask: 'Return `{ ready, blockerSku }` matching cart readiness rules.',
    },
    starterCode: `function inspectCartReadiness(items) {
  // TODO: guard empty array, find first invalid SKU, return { ready, blockerSku }
}`,
    hints: [
      'Start with `if (!Array.isArray(items) || items.length === 0) return { ready: false, blockerSku: null };`.',
      'Call `const blocker = items.find((item) => item.qty <= 0 || !item.inStock);`.',
      'If `blocker`, return `{ ready: false, blockerSku: blocker.sku }`, else `{ ready: true, blockerSku: null }`.',
    ],
    testCases: [
      {
        id: 'tc-cart-empty',
        description: 'Empty array returns ready: false instead of vacuous true',
        assertionCode: `
const res = inspectCartReadiness([]);
if (res.ready !== false || res.blockerSku !== null) throw new Error("Empty cart must not be ready");`,
      },
      {
        id: 'tc-cart-blocker',
        description: 'Identifies first blocking SKU and marks ready carts true',
        assertionCode: `
const blocked = inspectCartReadiness([
  { sku: "S1", qty: 1, inStock: true },
  { sku: "S2", qty: 0, inStock: true },
  { sku: "S3", qty: 1, inStock: false },
]);
if (blocked.ready !== false || blocked.blockerSku !== "S2") throw new Error("Expected S2 blocker");
const ok = inspectCartReadiness([{ sku: "S1", qty: 2, inStock: true }]);
if (ok.ready !== true || ok.blockerSku !== null) throw new Error("Expected ready true");`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-cart-out-of-stock',
        description: 'Detects inStock: false even when qty > 0',
        assertionCode: `
const res = inspectCartReadiness([{ sku: "Z9", qty: 3, inStock: false }]);
if (res.ready !== false || res.blockerSku !== "Z9") throw new Error("Expected Z9 out-of-stock blocker");`,
      },
    ],
    referenceInsight:
      'Pairing an explicit empty guard with `.find()` prevents empty carts from slipping through vacuous `.every()` checks.',
    referenceSolution: `function inspectCartReadiness(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ready: false, blockerSku: null };
  }

  const blocker = items.find((item) => item.qty <= 0 || !item.inStock);
  if (blocker) {
    return { ready: false, blockerSku: blocker.sku };
  }

  return { ready: true, blockerSku: null };
}`,
    solutionExplanation: [
      'Explicitly return `ready: false` when `items` is empty.',
      '`find()` short-circuits cleanly on the first zero-qty or out-of-stock record.',
    ],
    complexityNote: 'Time: O(n) worst case, short-circuits on first issue · Space: O(1).',
  },
  {
    id: 'ch-js-reduce-group',
    topicId: 'js-arrays/filter-and-reduce',
    title: 'Summarize Expenses by Category With reduce()',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'Dashboard totals, invoice breakdowns, and analytics summaries aggregate raw transaction arrays into clean category dictionaries in one O(n) pass.',
    requiredConcepts: ['Array.prototype.filter', 'Array.prototype.reduce with {} seed', 'O(n) accumulator'],
    prompt: `Write \`summarizeExpensesByCategory(transactions)\` taking items \`{ category, amount, refunded }\`:
1. Exclude refunded transactions (\`refunded === true\`) and non-positive amounts (\`amount <= 0\`).
2. Group and sum remaining amounts into a plain object mapping each \`category\` to its total spent (e.g. \`{ food: 350, travel: 1200 }\`).
3. Return \`{}\` when no qualifying transactions exist without throwing.`,
    examples: [
      {
        input: 'summarizeExpensesByCategory([{ category: "food", amount: 200, refunded: false }, { category: "food", amount: 150, refunded: false }, { category: "travel", amount: 500, refunded: true }])',
        output: '{ food: 350 }',
      },
    ],
    constraints: [
      'Always provide `{}` as the initial seed to `.reduce()`.',
      'Always `return acc;` on every path inside the reducer.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Filter valid active expenses first with `.filter(...)`.',
        'Update `acc[item.category] = (acc[item.category] ?? 0) + item.amount;` cleanly inside `.reduce(..., {})`.',
      ],
      newSyntax: ['.reduce((totals, tx) => { ...; return totals; }, {})'],
      starterExplanation:
        'Filter active transactions, fold them into an initial `{}` totals object, and remember to return `totals` each step.',
      expectedTask: 'Return `{ [category]: totalAmount }` for all non-refunded positive transactions.',
    },
    starterCode: `function summarizeExpensesByCategory(transactions) {
  // TODO: filter active positive expenses and reduce into { [category]: sum }
}`,
    hints: [
      'Start with `.filter((tx) => !tx.refunded && typeof tx.amount === "number" && tx.amount > 0)`.',
      'Inside `.reduce((acc, tx) => { acc[tx.category] = (acc[tx.category] ?? 0) + tx.amount; return acc; }, {})`.',
    ],
    testCases: [
      {
        id: 'tc-red-group-sum',
        description: 'Excludes refunded rows and sums totals per category cleanly',
        assertionCode: `
const txs = [
  { category: "food", amount: 120, refunded: false },
  { category: "travel", amount: 900, refunded: true },
  { category: "food", amount: 80, refunded: false },
  { category: "books", amount: 300, refunded: false },
];
const res = summarizeExpensesByCategory(txs);
if (!res || res.food !== 200 || res.books !== 300 || "travel" in res) {
  throw new Error("Expected { food: 200, books: 300 }, got " + JSON.stringify(res));
}`,
      },
      {
        id: 'tc-red-empty',
        description: 'Handles empty transaction lists safely without crashing',
        assertionCode: `
const res = summarizeExpensesByCategory([]);
if (JSON.stringify(res) !== "{}") throw new Error("Expected {}, got " + JSON.stringify(res));`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-red-zero-neg',
        description: 'Skips 0 or negative amounts accurately',
        assertionCode: `
const res = summarizeExpensesByCategory([{ category: "misc", amount: -10, refunded: false }]);
if (JSON.stringify(res) !== "{}") throw new Error("Negative expense should be skipped");`,
      },
    ],
    referenceInsight:
      'Passing `{}` as seed and updating keys directly on that freshly created local object keeps aggregation strictly O(n) while keeping inputs untouched.',
    referenceSolution: `function summarizeExpensesByCategory(transactions) {
  return transactions
    .filter((tx) => !tx.refunded && typeof tx.amount === "number" && Number.isFinite(tx.amount) && tx.amount > 0)
    .reduce((acc, tx) => {
      acc[tx.category] = (acc[tx.category] ?? 0) + tx.amount;
      return acc;
    }, {});
}`,
    solutionExplanation: [
      'Filter non-refunded finite positive amounts before grouping.',
      'Accumulate cleanly into `{}` seed and return `acc` on every iteration.',
    ],
    complexityNote: 'Time: O(n) single pass · Space: O(k) distinct categories.',
  },
  {
    id: 'ch-js-fn-defaults-rest',
    topicId: 'js-functions/default-and-rest-params',
    title: 'Flexible Log Formatter With Defaults & Rest Arguments',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Clean utility signatures pair sensible default prefixes/delimiters with `...rest` parameters so callers never build awkward wrapper arrays manually.',
    requiredConcepts: ['default parameter =', '...rest parameter', 'string trimming & filtering'],
    prompt: `Write \`buildBadgeText(prefix = "LAB", ...tags)\` returning a formatted tag string:
- Trim each string inside \`tags\`, ignore empty/nullish entries, and keep non-empty values.
- If zero valid tags remain, return \`"[\${prefix}] Empty"\`.
- Otherwise return \`"[\${prefix}] \${validTags.join(' · ')}"\`.`,
    examples: [
      {
        input: 'buildBadgeText("JS", "  arrays ", null, "map ")',
        output: '"[JS] arrays · map"',
      },
      {
        input: 'buildBadgeText(undefined)',
        output: '"[LAB] Empty"',
      },
    ],
    constraints: [
      'Default `prefix` to `"LAB"` ONLY when omitted or `undefined`.',
      'Use `" · "` (spaces around centered dot `·`) between multiple valid tags.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Use `prefix = "LAB"` before trailing `...tags`.',
        'Filter and map `tags` into clean trimmed non-empty strings.',
      ],
      newSyntax: ['function buildBadgeText(prefix = "LAB", ...tags)'],
      starterExplanation:
        'Normalize each string in `tags`, drop nullish/blank tags, and format with `[prefix]`.',
      expectedTask: 'Return formatted badge line matching the examples.',
    },
    starterCode: `function buildBadgeText(prefix = "LAB", ...tags) {
  // TODO: clean tags, handle empty case, join with " · "
}`,
    hints: [
      'Map strings cleanly: `const cleaned = tags.filter((t) => typeof t === "string").map((t) => t.trim()).filter(Boolean);`.',
      'If `cleaned.length === 0`, return `` `[${prefix}] Empty` ``.',
      'Otherwise return `` `[${prefix}] ${cleaned.join(" · ")}` ``.',
    ],
    testCases: [
      {
        id: 'tc-fn-badge-tags',
        description: 'Trims tags, skips null/empty values, and joins with middle dot',
        assertionCode: `
const out = buildBadgeText("JS", "  arrays ", null, "", "map ");
if (out !== "[JS] arrays · map") throw new Error("Got: " + out);`,
      },
      {
        id: 'tc-fn-badge-empty',
        description: 'Applies default LAB prefix when undefined and handles empty tags',
        assertionCode: `
const out = buildBadgeText(undefined, "   ", undefined);
if (out !== "[LAB] Empty") throw new Error("Expected [LAB] Empty, got: " + out);`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-fn-badge-single',
        description: 'Formats single valid tag cleanly with zero separator trailing',
        assertionCode: `
if (buildBadgeText("CORE", "scope") !== "[CORE] scope") throw new Error("Single tag failed");`,
      },
    ],
    referenceInsight:
      'Trailing `...tags` collects variadic arguments cleanly as a genuine `Array` while `prefix = "LAB"` keeps optional call sites concise.',
    referenceSolution: `function buildBadgeText(prefix = "LAB", ...tags) {
  const cleaned = tags
    .filter((tag) => typeof tag === "string")
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

  if (cleaned.length === 0) {
    return "[" + prefix + "] Empty";
  }
  return "[" + prefix + "] " + cleaned.join(" · ");
}`,
    solutionExplanation: [
      'Default `prefix` triggers automatically when callers omit it or pass `undefined`.',
      'Clean `tags` with `.filter`, `.map(trim)`, and non-empty check before joining.',
    ],
    complexityNote: 'Time: O(n) tags · Space: O(n).',
  },
  {
    id: 'ch-js-set-unique',
    topicId: 'js-collections/set-vs-array',
    title: 'Fast Allowed-Tag Filter & Unique Merge With Set',
    difficulty: 'intermediate',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Deduplicating tags across multiple sources and checking permission allowlists in O(1) keeps client filtering fast even across large lists.',
    requiredConcepts: ['new Set()', 'Set.prototype.has()', '[...set] array spread'],
    prompt: `Write \`mergeAllowedUniqueTags(primaryTags, extraTags, blockedTags)\` returning an array of unique tags:
1. Build a \`blockedSet\` from \`blockedTags\` for O(1) lookups.
2. Combine \`primaryTags\` followed by \`extraTags\`, preserving first-seen order while skipping duplicates and any tag present in \`blockedSet\`.`,
    examples: [
      {
        input: 'mergeAllowedUniqueTags(["js", "css", "js"], ["dom", "css", "temp"], ["temp"])',
        output: '["js", "css", "dom"]',
      },
    ],
    constraints: [
      'Preserve order of first occurrence cleanly.',
      'Return a plain `Array` (never return a `Set`).',
    ],
    beforeYouCode: {
      prerequisites: [
        'Construct `const blocked = new Set(blockedTags)` upfront.',
        'Build `const resultSet = new Set()`, adding allowed tags from both arrays, and finish with `[...resultSet]`.',
      ],
      newSyntax: ['const blocked = new Set(blockedTags);', 'if (!blocked.has(tag)) result.add(tag);'],
      starterExplanation:
        'Use two Sets cleanly (`blocked` for fast exclusion and `result` for ordered uniqueness) then return `[...result]`.',
      expectedTask: 'Return ordered unique tags excluding every blocked tag.',
    },
    starterCode: `function mergeAllowedUniqueTags(primaryTags, extraTags, blockedTags) {
  // TODO: deduplicate and filter blocked tags in O(n) using Set
}`,
    hints: [
      'Create `const blocked = new Set(blockedTags);` and `const unique = new Set();`.',
      'Loop over `[...primaryTags, ...extraTags]` and add `tag` only when `!blocked.has(tag)`.',
      'Return `[...unique]`.',
    ],
    testCases: [
      {
        id: 'tc-set-merge-ok',
        description: 'Deduplicates combined tags while excluding blocked list cleanly',
        assertionCode: `
const out = mergeAllowedUniqueTags(["js", "css", "js"], ["dom", "css", "legacy"], ["legacy"]);
if (JSON.stringify(out) !== '["js","css","dom"]') {
  throw new Error('Expected ["js","css","dom"], got ' + JSON.stringify(out));
}`,
      },
      {
        id: 'tc-set-all-blocked',
        description: 'Returns empty array when all items are blocked',
        assertionCode: `
const out = mergeAllowedUniqueTags(["a"], ["b"], ["a", "b"]);
if (JSON.stringify(out) !== "[]") throw new Error("Expected []");`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-set-preserve-order',
        description: 'Keeps primary first appearance ahead of later occurrences',
        assertionCode: `
const out = mergeAllowedUniqueTags(["z", "a"], ["b", "z"], []);
if (JSON.stringify(out) !== '["z","a","b"]') throw new Error("Order lost: " + JSON.stringify(out));`,
      },
    ],
    referenceInsight:
      '`Set` combines automatic deduplication, guaranteed first-seen insertion order, and O(1) `.has()` filtering in one standard structure.',
    referenceSolution: `function mergeAllowedUniqueTags(primaryTags, extraTags, blockedTags) {
  const blocked = new Set(blockedTags);
  const unique = new Set();

  for (const tag of [...primaryTags, ...extraTags]) {
    if (!blocked.has(tag)) {
      unique.add(tag);
    }
  }

  return [...unique];
}`,
    solutionExplanation: [
      'Convert `blockedTags` once into a `Set` so each `.has()` check stays O(1).',
      'Add permitted items cleanly into `unique` in order, then spread back into a regular Array.',
    ],
    complexityNote: 'Time: O(n + m + b) linear · Space: O(n + m + b).',
  },
  {
    id: 'ch-js-try-catch-parse',
    topicId: 'js-errors/built-in-errors-try-catch',
    title: 'Resilient JSON Batch Parser With Custom Error Propagation',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    whyMatters:
      'Importing user CSV/JSON payloads or webhook batches must handle malformed entries cleanly, report which line broke without swallowing causes, and always reset state flags in `finally`.',
    requiredConcepts: ['try / catch / finally', 'JSON.parse diagnostics', 'always resetting busy state'],
    prompt: `Write a function \`parseJsonBatch(rawEntries, statusTracker)\` taking an array of JSON strings \`rawEntries\` and an object \`statusTracker\` (initializing \`statusTracker.busy = true\` at start):
1. Loop through every string entry:
   - Parse with \`JSON.parse(entry)\`.
   - If parsing succeeds, append the parsed object into \`records\`.
   - If parsing throws, record \`{ index, reason: err.message }\` inside \`errors\` (NEVER swallow silently!).
2. Use \`try / catch / finally\` so \`statusTracker.busy\` is ALWAYS reset to \`false\` inside \`finally\`, even if an unexpected non-array input causes an error (rejecting invalid non-array \`rawEntries\` cleanly by returning \`{ ok: false, records: [], errors: [{ index: -1, reason: "Invalid batch input" }] }\`).
3. On normal array input, return \`{ ok: errors.length === 0, records, errors }\`.`,
    examples: [
      {
        input: 'parseJsonBatch([\'{"id":1}\', "{bad"], tracker)',
        output: '{ ok: false, records: [{ id: 1 }], errors: [{ index: 1, reason: ... }] } (and tracker.busy === false)',
      },
    ],
    constraints: [
      'Always set `statusTracker.busy = true` on entry and reset `statusTracker.busy = false` inside `finally`.',
      'Guard invalid non-array `rawEntries` cleanly without leaving `statusTracker.busy === true`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Wrap the full body in outer `try { ... } finally { statusTracker.busy = false; }` so `busy` resets on ALL paths.',
        'Wrap each entry’s `JSON.parse(entry)` in inner `try { ... } catch (err)` to isolate malformed records cleanly.',
      ],
      newSyntax: ['try { ... } finally { statusTracker.busy = false; }'],
      starterExplanation:
        'Use an outer `try / finally` to guarantee `statusTracker.busy` resets, and an inner `try / catch` per JSON item so one corrupt record does not discard valid records.',
      expectedTask: 'Return `{ ok, records, errors }` with `statusTracker.busy === false` guaranteed.',
    },
    starterCode: `function parseJsonBatch(rawEntries, statusTracker) {
  // TODO: manage statusTracker.busy via try/finally and parse each entry cleanly
}`,
    hints: [
      'Wrap the function body in `statusTracker.busy = true; try { ... } finally { statusTracker.busy = false; }`.',
      'Check `if (!Array.isArray(rawEntries)) return { ok: false, records: [], errors: [{ index: -1, reason: "Invalid batch input" }] };`.',
      'Inside a `for (let i = 0; i < rawEntries.length; i += 1)` loop, parse `JSON.parse(rawEntries[i])` in `try/catch`.',
    ],
    testCases: [
      {
        id: 'tc-err-batch-partial',
        description: 'Collects valid records and structured parse errors while resetting busy flag',
        assertionCode: `
const tracker = { busy: false };
const res = parseJsonBatch(['{"id":1}', '{broken', '{"id":2}'], tracker);
if (tracker.busy !== false) throw new Error("tracker.busy stayed true!");
if (res.ok !== false || res.records.length !== 2 || res.errors.length !== 1 || res.errors[0].index !== 1) {
  throw new Error("Batch summary wrong: " + JSON.stringify(res));
}`,
      },
      {
        id: 'tc-err-batch-invalid-arg',
        description: 'Handles invalid non-array batch safely and resets busy in finally',
        assertionCode: `
const tracker = { busy: false };
const res = parseJsonBatch(null, tracker);
if (tracker.busy !== false || res.ok !== false || res.errors[0].index !== -1) {
  throw new Error("Failed invalid batch cleanup: " + JSON.stringify(res));
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-err-batch-all-ok',
        description: 'Returns ok: true when every entry parses validly',
        assertionCode: `
const tracker = { busy: false };
const res = parseJsonBatch(['{"name":"Asha"}'], tracker);
if (res.ok !== true || res.records[0].name !== "Asha" || tracker.busy !== false) {
  throw new Error("Valid batch failed: " + JSON.stringify(res));
}`,
      },
    ],
    referenceInsight:
      'Separating an outer `try / finally` for lifecycle cleanup from per-item `try / catch` isolation handles partial failures cleanly without corrupting loading flags.',
    referenceSolution: `function parseJsonBatch(rawEntries, statusTracker) {
  statusTracker.busy = true;
  try {
    if (!Array.isArray(rawEntries)) {
      return {
        ok: false,
        records: [],
        errors: [{ index: -1, reason: "Invalid batch input" }],
      };
    }

    const records = [];
    const errors = [];
    for (let i = 0; i < rawEntries.length; i += 1) {
      try {
        records.push(JSON.parse(rawEntries[i]));
      } catch (err) {
        errors.push({
          index: i,
          reason: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      ok: errors.length === 0,
      records,
      errors,
    };
  } finally {
    statusTracker.busy = false;
  }
}`,
    solutionExplanation: [
      'Outer `try / finally` ensures `statusTracker.busy = false` always fires even before early `return`.',
      'Inner `try / catch` per array item captures malformed indices and diagnostic messages without losing valid entries.',
    ],
    complexityNote: 'Time: O(total JSON chars) · Space: O(records + errors).',
  },
  {
    id: 'ch-js-async-await-fetch',
    topicId: 'js-async/async-await-and-traps',
    title: 'Parallel async/await Loader With Error Recovery',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    prompt:
      'Replace sequential `await` calls with parallel `Promise.all` inside `try/catch` so independent requests run concurrently and failures return structured status instead of crashing.',
    whyMatters:
      'Running independent `await fetchSummary(); await fetchAlerts();` sequentially doubles network latency, and omitting `try/catch` leaves callers with unhandled rejections.',
    requiredConcepts: ['async / await', 'Promise.all', 'try / catch error recovery'],
    examples: [
      {
        input: 'Both fetchSummary() and fetchAlerts() resolve',
        output: '{ ok: true, summary: { users: 12 }, alerts: 2 }',
      },
      {
        input: 'fetchAlerts() rejects with new Error("Alerts offline")',
        output: '{ ok: false, error: "Alerts offline" }',
      },
    ],
    constraints: [
      'Do NOT `await fetchSummary()` before starting `fetchAlerts()`.',
      'Catch rejections cleanly and never throw unhandled errors.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Wrap the concurrent call in `try { const [summary, alerts] = await Promise.all([fetchSummary(), fetchAlerts()]); return { ok: true, summary, alerts }; }`.',
        'In `catch (err)`, return `{ ok: false, error: err instanceof Error ? err.message : String(err) }`.',
      ],
      newSyntax: ['const [a, b] = await Promise.all([fnA(), fnB()]);'],
      starterExplanation:
        'Start both Promises simultaneously via `Promise.all` inside an `async` `try/catch` block so independent work overlaps and errors return cleanly.',
      expectedTask: 'Return `{ ok: true, summary, alerts }` or `{ ok: false, error }`.',
    },
    starterCode: `async function loadDashboardCards(fetchSummary, fetchAlerts) {
  // TODO: fetch in parallel with Promise.all and handle errors safely
}`,
    hints: [
      'Start with `try { const [summary, alerts] = await Promise.all([fetchSummary(), fetchAlerts()]); ... }`.',
      'On error return `{ ok: false, error: err instanceof Error ? err.message : String(err) }`.',
    ],
    testCases: [
      {
        id: 'tc-async-parallel-success',
        description: 'Fetches summary and alerts concurrently and returns structured payload',
        assertionCode: `
const events = [];
const fetchSummary = () => {
  events.push("start-summary");
  return new Promise((r) => setTimeout(() => { events.push("end-summary"); r({ users: 12 }); }, 15));
};
const fetchAlerts = () => {
  events.push("start-alerts");
  return new Promise((r) => setTimeout(() => { events.push("end-alerts"); r(2); }, 10));
};
const res = await loadDashboardCards(fetchSummary, fetchAlerts);
if (!res || res.ok !== true || res.summary.users !== 12 || res.alerts !== 2) {
  throw new Error("Wrong payload: " + JSON.stringify(res));
}
if (events.indexOf("start-alerts") > events.indexOf("end-summary")) {
  throw new Error("Calls ran sequentially instead of parallel: " + JSON.stringify(events));
}`,
      },
      {
        id: 'tc-async-parallel-catch',
        description: 'Catches Promise rejection and returns ok: false with error message',
        assertionCode: `
const fetchSummary = () => Promise.resolve({ users: 5 });
const fetchAlerts = () => Promise.reject(new Error("Alerts offline"));
const res = await loadDashboardCards(fetchSummary, fetchAlerts);
if (!res || res.ok !== false || res.error !== "Alerts offline") {
  throw new Error("Expected caught error result, got " + JSON.stringify(res));
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-async-non-error-throw',
        description: 'Handles non-Error rejection strings cleanly',
        assertionCode: `
const res = await loadDashboardCards(() => Promise.reject("Gateway timeout"), () => Promise.resolve(0));
if (!res || res.ok !== false || res.error !== "Gateway timeout") {
  throw new Error("Failed handling string rejection: " + JSON.stringify(res));
}`,
      },
    ],
    referenceInsight:
      '`await Promise.all([...])` launches independent async tasks concurrently before suspending once, preserving total latency equal to the slowest task while keeping `try/catch` linear.',
    referenceSolution: `async function loadDashboardCards(fetchSummary, fetchAlerts) {
  try {
    const [summary, alerts] = await Promise.all([fetchSummary(), fetchAlerts()]);
    return { ok: true, summary, alerts };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}`,
    solutionExplanation: [
      '`Promise.all([fetchSummary(), fetchAlerts()])` starts both requests synchronously before hitting `await`.',
      '`try / catch` captures any rejected request from `Promise.all` and normalizes `{ ok: false, error }`.',
    ],
    complexityNote: 'Latency: max(T_summary, T_alerts) instead of T_summary + T_alerts.',
  },
  {
    id: 'ch-js-debounce',
    topicId: 'js-async/debounce-and-throttle',
    title: 'Closure-Based Trailing Debounce With Cancel Support',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    prompt:
      'Implement `createDebouncedTask(fn, waitMs)` that delays invoking `fn` until `waitMs` milliseconds have passed after the latest call, forwards `this` and arguments, and exposes `.cancel()`.',
    whyMatters:
      'Every search box, autocomplete field, and window resize handler relies on closure-held timer IDs and explicit `.cancel()` cleanup to avoid flooding backends or leaking callbacks.',
    requiredConcepts: ['Closures', 'setTimeout & clearTimeout', 'Function.prototype.apply', 'Cleanup methods'],
    examples: [
      {
        input: 'd("a"); d("ab"); d("abc") within 5ms (waitMs = 20)',
        output: 'fn("abc") executes once after 20ms',
      },
      {
        input: 'd("draft"); d.cancel(); wait 40ms',
        output: 'fn never executes',
      },
    ],
    constraints: [
      'Declare `let timerId = null` in the outer `createDebouncedTask` scope (never inside the returned function).',
      'Preserve both `this` binding (`fn.apply(context, args)`) and multiple arguments.',
      'Attach `debounced.cancel = () => { ... }` returning `undefined` cleanly even when no timer is pending.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Store `let timerId = null;` inside `createDebouncedTask`.',
        'Define `function debounced(...args)` capturing `const context = this;`, calling `clearTimeout(timerId)`, and setting `timerId = setTimeout(() => { timerId = null; fn.apply(context, args); }, waitMs);`.',
        'Attach `debounced.cancel = () => { if (timerId !== null) { clearTimeout(timerId); timerId = null; } };` and `return debounced`.',
      ],
      newSyntax: ['let timerId = null;', 'debounced.cancel = () => { clearTimeout(timerId); timerId = null; };'],
      starterExplanation:
        'Keep one persistent `timerId` variable inside the factory closure shared across every call to `debounced` and `debounced.cancel`.',
      expectedTask: 'Return the debounced wrapper function with a working `.cancel()` method.',
    },
    starterCode: `function createDebouncedTask(fn, waitMs) {
  // TODO: implement closure-based debounce with this/args forwarding and .cancel()
}`,
    hints: [
      'Put `let timerId = null;` before defining `function debounced(...args) { ... }`.',
      'Remember `const context = this;` inside `debounced` so `fn.apply(context, args)` forwards method `this`.',
    ],
    testCases: [
      {
        id: 'tc-debounce-burst',
        description: 'Coalesces rapid calls into one trailing invocation with latest args',
        assertionCode: `
const seen = [];
const debounced = createDebouncedTask((val, tag) => seen.push(val + ":" + tag), 20);
debounced("a", 1);
debounced("b", 2);
debounced("c", 3);
await new Promise((r) => setTimeout(r, 45));
if (JSON.stringify(seen) !== '["c:3"]') {
  throw new Error("Expected ['c:3'], got " + JSON.stringify(seen));
}`,
      },
      {
        id: 'tc-debounce-cancel',
        description: 'Cancels pending timer when .cancel() is called',
        assertionCode: `
let count = 0;
const debounced = createDebouncedTask(() => { count += 1; }, 20);
debounced();
debounced.cancel();
await new Promise((r) => setTimeout(r, 40));
if (count !== 0) throw new Error("Pending timer was not cancelled");`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-debounce-this-context',
        description: 'Preserves method receiver `this` across delayed execution',
        assertionCode: `
const widget = {
  prefix: "SKU-",
  logs: [],
  pushId(code) { this.logs.push(this.prefix + code); },
};
widget.debouncedPush = createDebouncedTask(widget.pushId, 15);
widget.debouncedPush(42);
await new Promise((r) => setTimeout(r, 35));
if (JSON.stringify(widget.logs) !== '["SKU-42"]') {
  throw new Error("this context lost: " + JSON.stringify(widget.logs));
}`,
      },
    ],
    referenceInsight:
      'A closure binds both `timerId` state and cleanup `.cancel()` together cleanly so rapid bursts only dispatch after activity pauses and views can abort orphaned timers on teardown.',
    referenceSolution: `function createDebouncedTask(fn, waitMs) {
  let timerId = null;

  function debounced(...args) {
    const context = this;
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(context, args);
    }, waitMs);
  }

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}`,
    solutionExplanation: [
      'Declaring `timerId` in `createDebouncedTask` gives repeated triggers and `.cancel()` access to the exact active timeout handle.',
      'Capturing `const context = this` ensures `fn.apply(context, args)` works seamlessly when `debounced` is called as a method.',
    ],
    complexityNote: 'Time: O(1) per trigger · Space: O(1) pending timer handle.',
  },
  {
    id: 'ch-js-dom-delegation',
    topicId: 'js-dom/event-delegation-and-defaults',
    title: 'Event Delegation Resolver With closest() & Containment Guard',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    prompt:
      'Build a framework-free delegated action dispatcher `createDelegatedHandler(containerEl, handlersByAction)`: return `(event) => { ... }` that locates `const btn = event.target?.closest?.("[data-action]")`, ignores targets outside `containerEl` (`!containerEl.contains(btn)`), calls `event.preventDefault?.()` when `btn.tagName === "A"`, and invokes `handlersByAction[btn.dataset.action]?.(btn.dataset.id, event)` if registered (returning `{ handled: true, action, id }` or `{ handled: false }`).',
    whyMatters:
      'Real UI toolbars, dynamic tables, and rich menus have nested icon spans inside action buttons; proper delegation uses ONE ancestor listener alongside `closest()` + `contains()` instead of attaching hundreds of brittle per-row click handlers.',
    requiredConcepts: ['Event Delegation', 'closest() upward lookup', 'container.contains() boundary check', 'preventDefault() on links'],
    examples: [
      {
        input: 'Click on <span> inside <a data-action="edit" data-id="9"> inside containerEl',
        output: 'Calls event.preventDefault(), invokes handlersByAction.edit("9", event), returns { handled: true, action: "edit", id: "9" }',
      },
      {
        input: 'Click on element outside containerEl',
        output: 'Does not call any handler; returns { handled: false }',
      },
    ],
    constraints: [
      'Return `{ handled: false }` cleanly when `closest("[data-action]")` returns null or `!containerEl.contains(btn)`.',
      'Invoke `event.preventDefault()` cleanly if and only if matched `btn.tagName === "A"`.',
      'Support safe optional handling when `btn.dataset.action` is not present on `handlersByAction`.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Query `const btn = event.target?.closest?.("[data-action]");` first so inner `<span>`/`<svg>` clicks find their owning control.',
        'Guard `if (!btn || !containerEl.contains(btn)) return { handled: false };`.',
        'Lookup `const action = btn.dataset?.action; const fn = action ? handlersByAction?.[action] : undefined;`. If missing, return `{ handled: false }`.',
      ],
      newSyntax: ['const targetBtn = event.target?.closest?.("[data-action]");', 'if (!containerEl.contains(targetBtn)) return ...'],
      starterExplanation:
        'Check upward via `closest()`, verify boundary via `containerEl.contains(btn)`, optionally prevent default anchor navigation, and dispatch the registered action callback.',
      expectedTask: 'Return `{ handled: true, action, id }` when handled or `{ handled: false }` otherwise.',
    },
    starterCode: `function createDelegatedHandler(containerEl, handlersByAction) {
  // TODO: return (event) => { ... } resolving closest [data-action] inside containerEl cleanly
}`,
    hints: [
      'Check `const btn = event?.target?.closest?.("[data-action]");` then `if (!btn || !containerEl.contains(btn)) return { handled: false };`.',
      'Call `event.preventDefault?.()` when `btn.tagName === "A"` and a matching `handlersByAction[action]` handler runs.',
    ],
    testCases: [
      {
        id: 'tc-dom-del-nested-link',
        description: 'Resolves nested icon click on <A data-action> inside container and calls preventDefault()',
        assertionCode: `
let prevented = false;
const calls = [];
const linkBtn = { tagName: "A", dataset: { action: "open", id: "item-5" }, closest() { return this; } };
const iconSpan = { tagName: "SPAN", dataset: {}, closest(sel) { return sel === "[data-action]" ? linkBtn : null; } };
const container = { contains(el) { return el === linkBtn || el === iconSpan; } };
const handler = createDelegatedHandler(container, { open: (id) => calls.push(id) });
const res = handler({ target: iconSpan, preventDefault() { prevented = true; } });
if (!res.handled || res.action !== "open" || res.id !== "item-5" || !prevented || calls[0] !== "item-5") {
  throw new Error("Failed nested anchor delegation: " + JSON.stringify({ res, prevented, calls }));
}`,
      },
      {
        id: 'tc-dom-del-outside-container',
        description: 'Ignores matching action nodes sitting outside containerEl',
        assertionCode: `
let called = false;
const strayBtn = { tagName: "BUTTON", dataset: { action: "del", id: "1" }, closest() { return this; } };
const container = { contains() { return false; } };
const handler = createDelegatedHandler(container, { del: () => { called = true; } });
const res = handler({ target: strayBtn, preventDefault() {} });
if (res.handled !== false || called) {
  throw new Error("Should not dispatch handler for node outside containerEl");
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-dom-del-unknown-action-no-prevent',
        description: 'Does not call preventDefault or crash for unregistered actions',
        assertionCode: `
let prevented = false;
const btn = { tagName: "BUTTON", dataset: { action: "unknown", id: "9" }, closest() { return this; } };
const container = { contains: () => true };
const handler = createDelegatedHandler(container, { save: () => {} });
const res = handler({ target: btn, preventDefault() { prevented = true; } });
if (res.handled !== false || prevented) {
  throw new Error("Should ignore unregistered action cleanly");
}`,
      },
    ],
    referenceInsight:
      '`event.target.closest(selector)` handles nested child icons transparently, while `container.contains(match)` isolates delegated handlers to the exact subtree owned by your component.',
    referenceSolution: `function createDelegatedHandler(containerEl, handlersByAction) {
  return (event) => {
    const btn = event?.target?.closest?.("[data-action]");
    if (!btn || !containerEl?.contains?.(btn)) {
      return { handled: false };
    }
    const action = btn.dataset?.action;
    const fn = action && handlersByAction ? handlersByAction[action] : undefined;
    if (typeof fn !== "function") {
      return { handled: false };
    }
    if (btn.tagName === "A") {
      event.preventDefault?.();
    }
    const id = btn.dataset?.id;
    fn(id, event);
    return { handled: true, action, id };
  };
}`,
    solutionExplanation: [
      '`closest("[data-action]")` climbs past any `<span>` or `<svg>` icon inside an interactive button or anchor.',
      '`containerEl.contains(btn)` guarantees ancestor leakage cannot dispatch unrelated actions, and `btn.tagName === "A"` cancels native link navigation only when a real handler fires.',
    ],
    complexityNote: 'Time: O(depth to action element) per click · Space: O(1) single parent listener.',
  },
  {
    id: 'ch-js-event-bus',
    topicId: 'js-engineering/event-emitter-pub-sub-architecture',
    title: 'Resilient Event Bus (`on`, `off`, `once`, `emit`)',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    kind: 'code',
    prompt:
      'Build `createEventBus()` returning `{ on(event, fn), once(event, fn), off(event, fn), emit(event, payload) }`: store per-event listeners safely (`Map` + `Set` or deduped array), have `on` and `once` return an idempotent `unsubscribe()` function, allow `off(event, originalFn)` to cancel BOTH `.on` and unfired `.once` handlers cleanly, snapshot listeners during `emit()` so mid-emit removals never skip siblings, and return how many listeners were invoked.',
    whyMatters:
      'Decoupled event buses power notifications, keyboard shortcut coordinators, and client state stores—where snapshot iteration and `.once()` wrapper tracking separate leak-free code from subtle skipped listeners.',
    requiredConcepts: ['Map & Set collections', 'Closures & unsubscribe', 'Snapshot iteration in emit()', 'Tagging .once wrappers'],
    examples: [
      {
        input: 'bus.once("save", fn); bus.off("save", fn); bus.emit("save", 1)',
        output: '0 (cancelled before firing!)',
      },
      {
        input: 'bus.once("go", logA); bus.on("go", logB); bus.emit("go", "ok"); bus.emit("go", "again")',
        output: 'First emit logs BOTH logA & logB (returns 2); second emit logs ONLY logB (returns 1)',
      },
    ],
    constraints: [
      '`on(event, fn)` and `once(event, fn)` must ignore non-function listeners gracefully or avoid registering duplicates identically.',
      'Calling `emit(event, payload)` with zero subscribers returns `0` without throwing.',
      'Cancelling `once` via BOTH returned `unsub()` AND `bus.off(event, fn)` must work cleanly before first fire.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Use `const channels = new Map();` mapping each event name to a `Set` of active functions.',
        'For `once(event, fn)`, create `function wrapper(payload) { off(event, wrapper); fn(payload); } wrapper.original = fn;` so `off(event, fn)` can remove EITHER `fn` directly OR any stored wrapper with `entry.original === fn`!',
        'Inside `emit(event, payload)`, iterate `[...set]` cleanly so self-removing `.once` handlers never skip the next listener.',
      ],
      newSyntax: ['wrapper.original = fn;', 'for (const fn of [...listeners]) { fn(payload); }'],
      starterExplanation:
        'Keep listeners in a `Map<event, Set<fn>>`, snapshot `[...set]` on `emit`, attach `wrapper.original = fn` inside `once`, and return cleanup closures.',
      expectedTask: 'Return `{ on, once, off, emit }` passing all lifecycle & snapshot checks.',
    },
    starterCode: `function createEventBus() {
  // TODO: implement on, once, off, emit with Map/Set, snapshot emit, and once cleanup
}`,
    hints: [
      'Inside `off(event, fn)`: check `const set = channels.get(event); if (!set) return; for (const entry of [...set]) { if (entry === fn || entry.original === fn) set.delete(entry); } if (set.size === 0) channels.delete(event);`.',
      'Return `() => off(event, fn)` from `on`, and `() => off(event, wrapper)` from `once`!',
    ],
    testCases: [
      {
        id: 'tc-event-bus-once-snapshot',
        description: 'Fires once + on listeners without skipping siblings, then drops once listener afterward',
        assertionCode: `
const bus = createEventBus();
const seen = [];
bus.once("ready", (v) => seen.push("once:" + v));
bus.on("ready", (v) => seen.push("always:" + v));
const c1 = bus.emit("ready", 1);
const c2 = bus.emit("ready", 2);
if (c1 !== 2 || c2 !== 1 || JSON.stringify(seen) !== '["once:1","always:1","always:2"]') {
  throw new Error("Snapshot or once mismatch: " + JSON.stringify({ c1, c2, seen }));
}`,
      },
      {
        id: 'tc-event-bus-off-cancels-once',
        description: 'Cancels unfired once() listener cleanly via bus.off(ev, originalFn) AND returned unsubscribe',
        assertionCode: `
const bus = createEventBus();
let hits = 0;
const handler = () => { hits += 1; };
bus.once("save", handler);
bus.off("save", handler);
if (bus.emit("save", null) !== 0 || hits !== 0) throw new Error("off(ev, handler) failed cancelling once!");
const unsub = bus.on("save", handler);
unsub();
unsub(); // idempotent double cleanup check
if (bus.emit("save", null) !== 0 || hits !== 0) throw new Error("Returned unsub failed!");`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-event-bus-missing-channel',
        description: 'Handles emit/off on unknown channels cleanly returning 0 without errors',
        assertionCode: `
const bus = createEventBus();
bus.off("ghost", () => {});
if (bus.emit("ghost", { a: 1 }) !== 0) throw new Error("Empty channel should return 0");`,
      },
    ],
    referenceInsight:
      'Snapshotting `[...listeners]` before invoking handlers prevents `.once()` mutations from shifting iteration, while `wrapper.original = fn` makes `.off(ev, fn)` uniform for both `.on` and `.once`.',
    referenceSolution: `function createEventBus() {
  const channels = new Map();

  function off(event, fn) {
    const set = channels.get(event);
    if (!set) return;
    for (const entry of [...set]) {
      if (entry === fn || entry.original === fn) {
        set.delete(entry);
      }
    }
    if (set.size === 0) {
      channels.delete(event);
    }
  }

  function on(event, fn) {
    if (typeof fn !== "function") return () => {};
    if (!channels.has(event)) {
      channels.set(event, new Set());
    }
    channels.get(event).add(fn);
    return () => off(event, fn);
  }

  function once(event, fn) {
    if (typeof fn !== "function") return () => {};
    function wrapper(payload) {
      off(event, wrapper);
      fn(payload);
    }
    wrapper.original = fn;
    return on(event, wrapper);
  }

  function emit(event, payload) {
    const set = channels.get(event);
    if (!set || set.size === 0) return 0;
    const snapshot = [...set];
    for (const listener of snapshot) {
      listener(payload);
    }
    return snapshot.length;
  }

  return { on, once, off, emit };
}`,
    solutionExplanation: [
      'Using `Map<event, Set<fn>>` prevents duplicate direct listener bindings cleanly and prunes empty channels when `set.size === 0`.',
      'Iterating `[...set]` in `emit()` ensures `.once()` unsubscribes never drop subsequent handlers, and `wrapper.original = fn` lets `off(event, handler)` cancel pending `.once()` registrations cleanly.',
    ],
    complexityNote: 'Time: O(listeners on channel) per emit · Space: O(active subscriptions).',
  },
];

