import type { ChallengeDefinition } from '@/types/curriculum';

export const JS_FOUNDATION_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'ch-js-let-const-swap',
    topicId: 'js-variables/let-and-const',
    title: 'Profile Formatter With Safe const & let Updates',
    difficulty: 'beginner',
    skillTier: 'beginner',
    kind: 'code',
    whyMatters:
      'Knowing when a value must stay locked (`const`) versus when it genuinely changes (`let`) prevents accidental overwrites in form handlers and UI state updates.',
    requiredConcepts: ['const declaration', 'let reassignment', 'string concatenation'],
    prompt: `Write a function \`formatAccountSummary(username, initialPoints, bonusPoints)\` that:
1. Keeps \`username\` stored in a \`const\` binding (never reassigned).
2. Computes \`totalPoints\` starting from \`initialPoints\` using \`let\`, adds \`bonusPoints\`, and clamps negative totals up to \`0\`.
3. Returns an object \`{ username, totalPoints, tier }\` where \`tier\` is \`"Pro"\` when \`totalPoints >= 100\` and \`"Starter"\` otherwise.`,
    examples: [
      {
        input: 'formatAccountSummary("Asha", 80, 30)',
        output: '{ username: "Asha", totalPoints: 110, tier: "Pro" }',
      },
      {
        input: 'formatAccountSummary("Dev", 10, -25)',
        output: '{ username: "Dev", totalPoints: 0, tier: "Starter" }',
      },
    ],
    constraints: [
      'Return a plain object with keys `username`, `totalPoints`, and `tier`.',
      'Clamp any negative total to 0 so account points never drop below zero.',
    ],
    beforeYouCode: {
      prerequisites: [
        'Use `const` for bindings whose value will not be reassigned.',
        'Use `let` when a binding intentionally changes step by step.',
      ],
      newSyntax: ['const label = value;', 'let total = initialPoints;', 'if (total < 0) total = 0;'],
      starterExplanation:
        'The starter function gives you `username`, `initialPoints`, and `bonusPoints` as inputs. Your job is to compute `totalPoints` and `tier`, then return the result object.',
      expectedTask:
        'Declare fixed values with `const`, adjust `totalPoints` with `let`, and return `{ username, totalPoints, tier }`.',
    },
    starterCode: `function formatAccountSummary(username, initialPoints, bonusPoints) {
  const safeName = username;
  let totalPoints = initialPoints + bonusPoints;

  // TODO: clamp totalPoints so it never goes below 0, determine tier, and return the object
}`,
    hints: [
      'Check whether `totalPoints < 0`. If so, reassign `totalPoints = 0;`.',
      'Declare `let tier = "Starter";` (or use `if (totalPoints >= 100) { tier = "Pro"; }`).',
      'Finish with `return { username: safeName, totalPoints, tier };`.',
    ],
    testCases: [
      {
        id: 'tc-letconst-pro',
        description: 'Calculates Pro tier when total reaches 100 or above',
        assertionCode: `
const res = formatAccountSummary("Asha", 80, 30);
if (!res || res.username !== "Asha" || res.totalPoints !== 110 || res.tier !== "Pro") {
  throw new Error("Expected { username: 'Asha', totalPoints: 110, tier: 'Pro' }, got " + JSON.stringify(res));
}`,
      },
      {
        id: 'tc-letconst-clamp',
        description: 'Clamps negative point totals cleanly to 0',
        assertionCode: `
const res = formatAccountSummary("Dev", 10, -25);
if (!res || res.totalPoints !== 0 || res.tier !== "Starter") {
  throw new Error("Expected totalPoints 0 and Starter tier, got " + JSON.stringify(res));
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-letconst-boundary',
        description: 'Treats exact boundary totalPoints === 100 as Pro',
        assertionCode: `
const res = formatAccountSummary("Meera", 50, 50);
if (!res || res.totalPoints !== 100 || res.tier !== "Pro") {
  throw new Error("Expected exact boundary 100 to return Pro tier, got " + JSON.stringify(res));
}`,
      },
    ],
    referenceInsight:
      'Use `const` for inputs and derived constants that never rebind, and save `let` for bindings that intentionally change during calculation.',
    referenceSolution: `function formatAccountSummary(username, initialPoints, bonusPoints) {
  const safeName = username;
  let totalPoints = initialPoints + bonusPoints;
  if (totalPoints < 0) {
    totalPoints = 0;
  }
  const tier = totalPoints >= 100 ? "Pro" : "Starter";
  return {
    username: safeName,
    totalPoints,
    tier,
  };
}`,
    solutionExplanation: [
      'Store `username` in `const safeName` so the identifier cannot be accidentally overwritten later in the function.',
      'Use `let totalPoints` because we may reassign it to `0` if penalties push the balance negative.',
      'Derive `const tier` after `totalPoints` settles and return the formatted summary object.',
    ],
    complexityNote: 'Time: O(1) constant steps · Space: O(1) fixed primitives and small result object.',
  },
  {
    id: 'ch-js-template-badge',
    topicId: 'js-types/template-literals',
    title: 'Build a Multi-Line Notification Banner Using Template Literals',
    difficulty: 'beginner',
    skillTier: 'beginner',
    kind: 'code',
    whyMatters:
      'UI components, emails, log lines, and API error messages constantly embed variables into readable strings without messy `+` concatenation chains.',
    requiredConcepts: ['backticks ` `', 'expression interpolation ${...}', 'multi-line strings'],
    prompt: `Write a function \`formatOrderAlert(customerName, itemCount, totalRupees)\` that returns a clean two-line message using a template literal:

\`\`\`js
"Order ready for Asha\\nItems: 3 | Total: ₹450"
\`\`\`

Notice the exact newline between line 1 and line 2, spacing around \`|\`, and the currency symbol \`₹\`.`,
    examples: [
      {
        input: 'formatOrderAlert("Asha", 3, 450)',
        output: '"Order ready for Asha\\nItems: 3 | Total: ₹450"',
      },
      {
        input: 'formatOrderAlert("Kiran", 1, 99)',
        output: '"Order ready for Kiran\\nItems: 1 | Total: ₹99"',
      },
    ],
    constraints: [
      'Do not add trailing spaces or trailing newlines after `totalRupees`.',
      'Use backticks (`...`) with `${...}` interpolation.',
    ],
    beforeYouCode: {
      prerequisites: ['Strings hold text; backticks let `${...}` evaluate expressions inside text.'],
      newSyntax: ['`Line 1 ${name}\nLine 2 ${count}`'],
      starterExplanation:
        'Accept three parameters and interpolate each one cleanly inside a single backtick string.',
      expectedTask: 'Return the exact two-line summary string using template literal syntax.',
    },
    starterCode: `function formatOrderAlert(customerName, itemCount, totalRupees) {
  // Use backticks (\`...\`) and \${...} placeholders
  return "";
}`,
    hints: [
      'Wrap the string in backticks `` ` `` rather than quotes so line breaks or `\\n` work naturally.',
      'Line 1 should read ``Order ready for ${customerName}``.',
      'Line 2 should read ``Items: ${itemCount} | Total: ₹${totalRupees}``.',
    ],
    testCases: [
      {
        id: 'tc-tpl-asha',
        description: 'Formats multi-line message with customer, count, and total',
        assertionCode: `
const actual = formatOrderAlert("Asha", 3, 450);
const expected = "Order ready for Asha\\nItems: 3 | Total: ₹450";
if (actual !== expected) {
  throw new Error("Expected " + JSON.stringify(expected) + " but got " + JSON.stringify(actual));
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-tpl-zero',
        description: 'Handles numeric 0 counts without skipping interpolation',
        assertionCode: `
const actual = formatOrderAlert("Rohan", 0, 0);
const expected = "Order ready for Rohan\\nItems: 0 | Total: ₹0";
if (actual !== expected) {
  throw new Error("Expected zero values formatted cleanly, got " + JSON.stringify(actual));
}`,
      },
    ],
    referenceInsight:
      'Template literals evaluate every `${expression}` using JS string conversion rules and keep newlines readable in source code.',
    referenceSolution: `function formatOrderAlert(customerName, itemCount, totalRupees) {
  return \`Order ready for \${customerName}\\nItems: \${itemCount} | Total: ₹\${totalRupees}\`;
}`,
    solutionExplanation: [
      'Backticks preserve both line layout and inline `${...}` placeholders.',
      'Each `${...}` slot runs its expression first and inserts its string form directly in place.',
    ],
    complexityNote: 'Time: O(n) relative to final string length · Space: O(n).',
  },
  {
    id: 'ch-js-string-slug',
    topicId: 'js-types/string-transform-split',
    title: 'Clean a Messy Headline Into a Safe URL Slug',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'User titles often arrive with extra leading spaces, uppercase letters, and inconsistent gaps. Every blog, docs site, and e-commerce product route normalizes slugs like this.',
    requiredConcepts: ['trim()', 'toLowerCase()', 'replaceAll() or split/join', 'string immutability'],
    prompt: `Write a function \`toUrlSlug(rawTitle)\` that:
1. Removes leading and trailing whitespace.
2. Converts all characters to lowercase.
3. Replaces spaces between words with single hyphens \`-\` (collapsing multiple spaces into one hyphen).
4. Remember that JS strings are immutable—assign or return the transformed string!`,
    examples: [
      {
        input: 'toUrlSlug("  Learn JavaScript Basics  ")',
        output: '"learn-javascript-basics"',
      },
      {
        input: 'toUrlSlug("React   Hooks   Guide")',
        output: '"react-hooks-guide"',
      },
    ],
    constraints: [
      'Collapse consecutive internal spaces into a single hyphen `-`.',
      'Return lowercase output with no leading or trailing hyphens.',
    ],
    beforeYouCode: {
      prerequisites: ['Strings never mutate in place—chain or store method return values.'],
      newSyntax: ['str.trim().toLowerCase().split(" ")', 'arr.filter(Boolean).join("-")'],
      starterExplanation:
        'A simple trick for beginners without complex regex: `.trim().toLowerCase()`, `.split(" ")`, drop empty strings if there were extra spaces, and `.join("-")`.',
      expectedTask: 'Normalize whitespace and casing, then join words with single hyphens.',
    },
    starterCode: `function toUrlSlug(rawTitle) {
  // Step 1: trim outer whitespace and lowercase
  // Step 2: collapse spaces into single "-" hyphens
  return rawTitle;
}`,
    hints: [
      'Calling `rawTitle.trim()` without saving or returning the result does nothing because strings are immutable.',
      'You can split on spaces (`trimmed.split(" ")`), keep non-empty chunks, and `.join("-")`—or use `.replace(/\\s+/g, "-")`.',
    ],
    testCases: [
      {
        id: 'tc-slug-basic',
        description: 'Trims, lowercases, and hyphenates multi-word titles',
        assertionCode: `
const actual = toUrlSlug("  Learn JavaScript Basics  ");
if (actual !== "learn-javascript-basics") {
  throw new Error("Expected 'learn-javascript-basics', got " + JSON.stringify(actual));
}`,
      },
      {
        id: 'tc-slug-spaces',
        description: 'Collapses multiple internal spaces cleanly',
        assertionCode: `
const actual = toUrlSlug("React   Hooks   Guide");
if (actual !== "react-hooks-guide") {
  throw new Error("Expected 'react-hooks-guide', got " + JSON.stringify(actual));
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-slug-single',
        description: 'Handles single whitespace-padded word without stray hyphens',
        assertionCode: `
const actual = toUrlSlug("   JavaScript   ");
if (actual !== "javascript") {
  throw new Error("Expected 'javascript', got " + JSON.stringify(actual));
}`,
      },
    ],
    referenceInsight:
      'String methods always return new strings; chaining `.trim().toLowerCase()` keeps each step clear and bug-free.',
    referenceSolution: `function toUrlSlug(rawTitle) {
  return rawTitle
    .trim()
    .toLowerCase()
    .split(" ")
    .filter((word) => word.length > 0)
    .join("-");
}`,
    solutionExplanation: [
      '`.trim()` removes outer whitespace on both ends; `.toLowerCase()` normalizes casing.',
      'Splitting on `" "` and keeping `word.length > 0` eliminates duplicate consecutive spaces cleanly.',
      '`.join("-")` stitches the clean word tokens into one URL slug.',
    ],
    complexityNote: 'Time: O(n) character passes · Space: O(n) tokens array.',
  },
  {
    id: 'ch-js-currency-round',
    topicId: 'js-types/math-rounding-random',
    title: 'Exact Subtotal Rounding Without Binary Float Drift',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Because IEEE-754 floats store `0.1 + 0.2` as `0.30000000000000004`, naive checkout totals break equality checks and invoice PDFs unless rounded carefully.',
    requiredConcepts: ['Math.round', 'integer scaling (* 100 / 100)', 'float precision awareness'],
    prompt: `Write a function \`calculateCartTotal(priceA, priceB, taxRatePercent)\` that:
1. Adds \`priceA + priceB\` to form the subtotal.
2. Applies \`taxRatePercent\` (for example \`18\` means \`18%\`).
3. Uses \`Math.round(amount * 100) / 100\` so the returned **number** never leaks binary floating-point tails like \`.00000000000004\`.`,
    examples: [
      {
        input: 'calculateCartTotal(0.1, 0.2, 0)',
        output: '0.3',
      },
      {
        input: 'calculateCartTotal(100, 50, 18)',
        output: '177',
      },
    ],
    constraints: [
      'Return a numeric `number`, NOT a string from `.toFixed()`!',
      'Round accurately to 2 decimal places.',
    ],
    beforeYouCode: {
      prerequisites: ['`.toFixed(2)` returns a string (`"0.30"`), whereas `Math.round(n * 100) / 100` returns a `number`.'],
      newSyntax: ['Math.round((value + Number.EPSILON) * 100) / 100'],
      starterExplanation:
        'Compute `subtotal + tax`, scale up by `100`, apply `Math.round()`, and divide back by `100`.',
      expectedTask: 'Calculate tax and return a rounded `number` with max 2 decimal places.',
    },
    starterCode: `function calculateCartTotal(priceA, priceB, taxRatePercent) {
  const subtotal = priceA + priceB;
  const withTax = subtotal * (1 + taxRatePercent / 100);
  // TODO: return rounded numeric value (2 decimals max)
  return withTax;
}`,
    hints: [
      'Watch `typeof`: returning `withTax.toFixed(2)` fails because `.toFixed()` returns a `"string"`.',
      'Multiply by `100`, pass into `Math.round(...)`, then divide by `100`.',
    ],
    testCases: [
      {
        id: 'tc-round-float',
        description: 'Avoids 0.1 + 0.2 binary drift and returns numeric 0.3',
        assertionCode: `
const total = calculateCartTotal(0.1, 0.2, 0);
if (typeof total !== "number" || total !== 0.3) {
  throw new Error("Expected numeric 0.3, got " + typeof total + " " + total);
}`,
      },
      {
        id: 'tc-round-tax',
        description: 'Adds 18% GST/tax accurately on sample items',
        assertionCode: `
const total = calculateCartTotal(100, 50, 18);
if (total !== 177) {
  throw new Error("Expected 177, got " + total);
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-round-frac',
        description: 'Rounds repeating decimals cleanly to 2 fractional digits',
        assertionCode: `
const total = calculateCartTotal(19.99, 5.01, 7.5);
if (total !== 26.88) {
  throw new Error("Expected 26.88, got " + total);
}`,
      },
    ],
    referenceInsight:
      'Use `Math.round(n * 100) / 100` (or work in integer cents/paise) whenever storing money values as JS numbers, and save `.toFixed()` strictly for final string display.',
    referenceSolution: `function calculateCartTotal(priceA, priceB, taxRatePercent) {
  const subtotal = priceA + priceB;
  const withTax = subtotal * (1 + taxRatePercent / 100);
  return Math.round((withTax + Number.EPSILON) * 100) / 100;
}`,
    solutionExplanation: [
      'Compute the combined price including percentage tax.',
      'Scale up by 100 (working at cent precision), add `Number.EPSILON` to stabilize halfway binaries, `Math.round()`, and scale down by 100.',
    ],
    complexityNote: 'Time: O(1) · Space: O(1).',
  },
  {
    id: 'ch-js-coerce-truthy',
    topicId: 'js-types/type-conversion-truthy-falsy',
    title: 'Explicit Boolean & Number Parsing (Avoiding Falsy Traps)',
    difficulty: 'beginner',
    skillTier: 'easy',
    kind: 'code',
    whyMatters:
      'Checking `!input` breaks real user values like `0` or `"false"` in form fields. Knowing explicit parsing versus truthy checks fixes subtle checkout and preference bugs.',
    requiredConcepts: ['Boolean conversion', 'Number.isNaN', 'nullish/undefined distinction'],
    prompt: `Write a function \`parseSeatCount(rawInput)\` that safely converts an untrusted string or number into a valid non-negative integer seat count:
- Return the parsed integer when \`rawInput\` is a valid non-negative finite number (or trimmed numeric string like \`" 0 "\`, \`"4"\`). Notice \`0\` MUST be accepted cleanly as \`0\`, not rejected!
- Return \`null\` for blank strings \`""\` / \`"   "\`, booleans, \`null\`, \`undefined\`, \`NaN\`, \`Infinity\`, fractional numbers (\`1.5\`), or negatives (\`-2\`).`,
    examples: [
      { input: 'parseSeatCount(" 0 ")', output: '0' },
      { input: 'parseSeatCount("")', output: 'null' },
      { input: 'parseSeatCount("3")', output: '3' },
      { input: 'parseSeatCount("abc")', output: 'null' },
    ],
    constraints: [
      'Do not treat `Number("") === 0` or `Number(" ") === 0` as a valid seat count!',
      'Accept numeric `0` explicitly.',
    ],
    beforeYouCode: {
      prerequisites: [
        'In JS, `Number("")` and `Number("   ")` coerce to `0`, and `Number(true)` coerces to `1`. Guard those explicitly before calling `Number()`.',
      ],
      newSyntax: ['Number.isInteger(n)', 'typeof rawInput === "string"', 'rawInput.trim() === ""'],
      starterExplanation:
        'Validate input type (`number` vs non-empty `string`), convert explicitly with `Number(...)`, and verify `Number.isInteger(n) && n >= 0`.',
      expectedTask: 'Guard empty strings and non-numeric types before converting with `Number()`, then return the integer or `null`.',
    },
    starterCode: `function parseSeatCount(rawInput) {
  // Watch out: Number("") === 0 and Number(true) === 1!
  return null;
}`,
    hints: [
      'First check `if (typeof rawInput === "string")`. If `rawInput.trim() === ""`, immediately return `null`.',
      'If `typeof rawInput !== "number" && typeof rawInput !== "string"`, return `null` (this rejects booleans, `null`, `undefined`, objects).',
      'Once converted via `const num = Number(rawInput)`, return `Number.isInteger(num) && num >= 0 ? num : null`.',
    ],
    testCases: [
      {
        id: 'tc-coerce-zero',
        description: 'Accepts valid 0 without falsy rejection, yet rejects blank strings',
        assertionCode: `
if (parseSeatCount(0) !== 0) throw new Error("Numeric 0 must return 0");
if (parseSeatCount(" 0 ") !== 0) throw new Error("Trimmed ' 0 ' must return 0");
if (parseSeatCount("   ") !== null) throw new Error("Blank whitespace string must return null");`,
      },
      {
        id: 'tc-coerce-invalid',
        description: 'Rejects booleans, null, decimals, negatives, and text',
        assertionCode: `
for (const bad of [true, false, null, undefined, "abc", "1.5", -1, Infinity, NaN]) {
  if (parseSeatCount(bad) !== null) {
    throw new Error("Expected null for " + JSON.stringify(bad) + ", got " + parseSeatCount(bad));
  }
}`,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-coerce-int',
        description: 'Accepts trimmed positive numeric strings and whole numbers',
        assertionCode: `
if (parseSeatCount(" 12 ") !== 12) throw new Error("Expected 12");
if (parseSeatCount(4) !== 4) throw new Error("Expected 4");`,
      },
    ],
    referenceInsight:
      'Because `Number("") === 0` and `Number(true) === 1`, always validate types and blank strings before converting untrusted form input.',
    referenceSolution: `function parseSeatCount(rawInput) {
  if (typeof rawInput !== "number" && typeof rawInput !== "string") {
    return null;
  }
  if (typeof rawInput === "string" && rawInput.trim() === "") {
    return null;
  }
  const num = Number(rawInput);
  return Number.isInteger(num) && num >= 0 ? num : null;
}`,
    solutionExplanation: [
      'Allow only `"number"` or `"string"` types first so booleans, `null`, `undefined`, and objects cannot coerce to `0` or `1`.',
      'Reject empty or whitespace-only strings before calling `Number()`, avoiding the `Number(" ") === 0` trap.',
      'Convert and verify `Number.isInteger(num) && num >= 0` (eliminating `NaN`, `Infinity`, decimals, and negatives in one check).',
    ],
    complexityNote: 'Time: O(k) where k is input string length · Space: O(1).',
  },
];
