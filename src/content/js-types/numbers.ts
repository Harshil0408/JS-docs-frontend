import type { TopicContentBundle } from '@/content/types';
import { jsTypesNumbersQuestions } from '@/content/js-types/questions-numbers';

export const JS_TYPES_NUMBERS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-types/number-and-precision',
    guide: {
      sectionHeadings: {
        intro: 'Why JavaScript Has One `Number` Type—and Why `0.1 + 0.2` Is Not `0.3`',
        internals: 'IEEE-754 Double Precision, `MAX_SAFE_INTEGER` & Integer Money Strategies',
      },
      officialDefinition: {
        definition:
          'JavaScript’s `Number` type implements IEEE-754 64-bit binary double-precision floating point (`binary64`), representing both integers (`42`) and decimals (`3.14`) alongside special values `NaN`, `Infinity`, and `-Infinity`, with exact integer safety up to `Number.MAX_SAFE_INTEGER` ($2^{53} - 1$).',
        simpleExplanation:
          'Unlike languages that separate whole integers from decimals, JavaScript uses one universal `number` format everywhere. Because it encodes numbers in binary (base-2) rather than base-10, tenths like `0.1` carry tiny rounding dust (`0.30000000000000004`).',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'IEEE-754 binary64',
          explanation:
            'Hardware numeric format storing 1 sign bit, 11 exponent bits, and 52 fraction/significand bits.',
        },
        {
          term: 'Number.MAX_SAFE_INTEGER',
          explanation:
            '`9,007,199,254,740,991` ($2^{53} - 1$): the largest integer guaranteed to compare and increment (`n + 1`) accurately without losing single-digit resolution.',
        },
        {
          term: 'Numeric Separator (`_`)',
          explanation:
            'Visual grouping syntax (`1_000_000`, `30_000`) introduced in ES2021 that improves readability with zero runtime difference.',
        },
      ],
      basicSyntax: {
        title: 'Numbers, Separators & Safe Integer Bounds',
        code: `const whole = 42;
const decimal = 19.99;
const budget = 1_500_000; // Numeric separator improves readability!
console.log(typeof whole === typeof decimal, budget); // true 1500000`,
        output: 'true 1500000',
        parts: [
          { token: '42 / 19.99', meaning: 'Both have `typeof === "number"`.' },
          { token: '1_500_000', meaning: 'Parsed identically to `1500000` cleanly.' },
        ],
      },
      problemSolved:
        'Imagine a unit test checking `cartTotal(0.1, 0.2) === 0.3` failing mysteriously in red, or a database returning 19-digit user IDs where the last digits suddenly round to zeros (`...9000`). Knowing binary floats explains both immediately.',
      understanding: [
        '**Why `0.1 + 0.2 === 0.30000000000000004`:** In base-10, `1/3` cannot terminate (`0.333333...`). In base-2 (binary), `1/10` (`0.1`) is an infinite repeating binary fraction! Rounding to 64 bits introduces tiny dust at decimal place ~17.',
        '**Two production ways to handle decimals cleanly:**\n1. **Store currency in integer minor units (cents or paise):** `10 + 20 === 30` has zero float error!\n2. **Scale and round cleanly:** `Math.round((amount + Number.EPSILON) * 100) / 100`.',
      ],
      howItWorks: [
        'For integers above `Number.MAX_SAFE_INTEGER` (`9007199254740991`), IEEE-754 runs out of significand precision bits (`9007199254740992 + 1 === 9007199254740992` returns `true`!). Represent oversized database IDs as strings or `BigInt`s.',
      ],
      practicalExamples: [
        {
          title: 'Seeing float drift vs clean integer-paise calculation',
          level: 'practical',
          context:
            'Always convert money amounts to integer paise/cents before summing line items.',
          code: `// Naive decimal addition drifts:
console.log("Raw float 0.1 + 0.2:", 0.1 + 0.2);

// Clean integer minor-unit math (paise / cents):
const itemAPaise = 10;
const itemBPaise = 20;
const totalRupees = (itemAPaise + itemBPaise) / 100;
console.log("Exact rupees:", totalRupees);`,
          output: 'Raw float 0.1 + 0.2: 0.30000000000000004\nExact rupees: 0.3',
          explanation:
            'Integer additions never experience repeating base-2 fraction errors.',
        },
      ],
      commonMistakes: [
        {
          title: 'Comparing unrounded floating-point additions with strict `===`',
          brokenCode: `if (0.1 + 0.2 === 0.3) {
  console.log("Paid in full!"); // Never runs!
}`,
          explanation:
            '`0.1 + 0.2` computes `0.30000000000000004`, so exact `=== 0.3` evaluates to `false`.',
          fix: 'Compare within a small epsilon tolerance OR round scaled integers before comparing.',
          fixedCode: `const diff = Math.abs((0.1 + 0.2) - 0.3);
if (diff < 1e-10) {
  console.log("Paid in full!");
}`,
          whyFixWorks: 'Epsilon comparison checks mathematical closeness within tiny representation noise.',
        },
      ],
      thingsWorthRemembering: [
        'Every `Number` in JS is 64-bit IEEE-754 floating point.',
        'Use integer cents/paise or `Math.round(n * 100) / 100` for financial totals.',
        'Store IDs larger than `Number.MAX_SAFE_INTEGER` (`9007199254740991`) as `string` or `BigInt`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Number Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number',
          source: 'MDN',
          note: 'Complete static constants (`MAX_SAFE_INTEGER`, `EPSILON`) and instance methods.',
        },
      ],
      relatedTopicIds: [
        'js-types/nan-infinity-and-parsing',
        'js-types/math-rounding-random',
        'js-types/bigint',
      ],
    },
    questions: jsTypesNumbersQuestions.filter((q) =>
      q.topicId === 'js-types/number-and-precision'
    ),
  },

  {
    topicId: 'js-types/nan-infinity-and-parsing',
    guide: {
      sectionHeadings: {
        intro: 'Detecting Broken Math (`NaN`), Overflow (`Infinity`) & Safe Text Parsing',
        internals: '`Number.isNaN`, `Number.isFinite`, `Number()` vs `parseInt(str, 10)`',
      },
      officialDefinition: {
        definition:
          '`NaN` ("Not-a-Number") represents an invalid numeric computation result, `Infinity`/`-Infinity` represent overflow or division by zero, and strict ECMAScript guards (`Number.isNaN`, `Number.isFinite`, `Number.isInteger`) validate numeric values without unexpected string coercion.',
        simpleExplanation:
          'When converting user input like `"abc"` or dividing `1 / 0`, JavaScript rarely throws—instead it produces `NaN` or `Infinity` silently. Catching those early stops broken UI labels like `Total: ₹NaN`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'NaN (Not-a-Number)',
          explanation:
            'Invalid number token (`Number("abc")`, `0 / 0`, `undefined + 1`). Paradoxically has `typeof NaN === "number"`, AND `NaN !== NaN` (`NaN === NaN` is always `false`!).',
        },
        {
          term: 'Number.isNaN() vs global isNaN()',
          explanation:
            'Always prefer `Number.isNaN(x)`: it returns `true` ONLY when `x` is literally `NaN`, whereas old `isNaN("abc")` coerces strings first and misleadingly returns `true`.',
        },
        {
          term: 'Number.isFinite(x)',
          explanation:
            'Gold-standard check returning `true` ONLY for real finite numbers—rejecting `NaN`, `Infinity`, strings, booleans, and `null` in one call.',
        },
      ],
      basicSyntax: {
        title: 'Parsing & Validating Safely',
        code: `console.log(Number("42"), Number("42px"), parseInt("42px", 10)); // 42 NaN 42
console.log(Number.isNaN(NaN), Number.isNaN("abc"));               // true false
console.log(Number.isFinite(100), Number.isFinite(1 / 0));         // true false`,
        output: '42 NaN 42\ntrue false\ntrue false',
        parts: [
          { token: 'Number("42px")', meaning: 'Strict parser: rejects trailing letters cleanly with `NaN`.' },
          { token: 'parseInt("42px", 10)', meaning: 'Prefix parser: reads leading base-10 integer digits before `"px"` (always pass radix `10`!).' },
          { token: 'Number.isFinite(v)', meaning: 'Rejects `NaN`, `Infinity`, `-Infinity`, `"100"`, `null`, and `undefined` simultaneously.' },
        ],
      },
      problemSolved:
        'A form input arrives as text `"  "` or `"12px"`. Checking `Number("  ")` silently yields `0`, `x === NaN` is ALWAYS `false`, and `1 / 0` yields `Infinity` instead of crashing. Learning strict `Number.*` helpers handles every edge case safely.',
      understanding: [
        '**Guard blank strings BEFORE `Number(str)`:** Because `Number("") === 0` and `Number("   ") === 0`, always reject `str.trim() === ""` before numeric conversion if blank inputs are not zero!',
        '**Why `Number.isNaN` replaced global `isNaN`:** Writing `isNaN("hello")` returns `true` because global `isNaN` first tries `Number("hello")` -> `NaN`! `Number.isNaN("hello")` accurately says `false` (`"hello"` is a string, not `NaN`).',
      ],
      howItWorks: [
        '`NaN` is "contagious": almost any arithmetic combining `NaN` (`NaN + 1`, `NaN * 5`) stays `NaN`. One single unvalidated `undefined + 1` propagates `₹NaN` across your entire shopping cart unless validated at input boundaries.',
      ],
      practicalExamples: [
        {
          title: 'Bulletproof numeric input validator',
          level: 'practical',
          context:
            'Guard empty strings, booleans, `NaN`, and `Infinity` cleanly in one helper.',
          code: `function parseQuantity(raw) {
  if (typeof raw === "string" && raw.trim() === "") return null;
  if (typeof raw !== "string" && typeof raw !== "number") return null;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

console.log(parseQuantity(" 3 "), parseQuantity(" "), parseQuantity("12px"));`,
          output: '3 null null',
          explanation:
            'Checks string emptiness explicitly first so `" "` returns `null` rather than `0`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Testing `value === NaN` directly instead of `Number.isNaN(value)`',
          brokenCode: `const qty = Number("ten");
if (qty === NaN) {
  console.log("Invalid!"); // Never executes because NaN !== NaN!
}`,
          explanation:
            'By IEEE-754 rules, `NaN === NaN` evaluates to `false`!',
          fix: 'Use `Number.isNaN(qty)` (or `!Number.isFinite(qty)` to block `Infinity` too).',
          fixedCode: `const qty = Number("ten");
if (!Number.isFinite(qty)) {
  console.log("Invalid or non-finite number!");
}`,
          whyFixWorks: '`Number.isNaN` and `Number.isFinite` handle `NaN` accurately regardless of self-inequality.',
        },
      ],
      thingsWorthRemembering: [
        'NEVER write `x === NaN`—use `Number.isNaN(x)` or `Number.isFinite(x)`.',
        'Use `Number(s)` for strict full-string validation (plus blank-string guard); pass radix `10` to `parseInt(s, 10)`.',
        'Division by zero gives `Infinity`/`-Infinity`, caught cleanly by `Number.isFinite()`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Number.isNaN()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isNaN',
          source: 'MDN',
          note: 'Explains why `Number.isNaN` outperforms global `isNaN`.',
        },
        {
          label: 'MDN: Number.isFinite()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite',
          source: 'MDN',
          note: 'Strict finite number validator reference.',
        },
      ],
      relatedTopicIds: [
        'js-types/number-and-precision',
        'js-types/type-conversion-truthy-falsy',
      ],
    },
    questions: jsTypesNumbersQuestions.filter((q) =>
      q.topicId === 'js-types/nan-infinity-and-parsing'
    ),
  },

  {
    topicId: 'js-types/math-rounding-random',
    guide: {
      sectionHeadings: {
        intro: 'Rounding, Clamping & Generating Uniform Random Integers With `Math`',
        internals: '`floor` vs `ceil` vs `round` vs `trunc` & `.toFixed()` Trap',
      },
      officialDefinition: {
        definition:
          'The built-in `Math` namespace object provides stateless mathematical constants and functions including rounding (`Math.floor`, `Math.ceil`, `Math.round`, `Math.trunc`), bounds (`Math.min`, `Math.max`, `Math.abs`), powers (`Math.sqrt`, `Math.pow`), and uniform floats `[0, 1)` via `Math.random()`.',
        simpleExplanation:
          '`Math` is a ready-to-use toolkit built into JavaScript (never called with `new Math()`) for rounding decimals cleanly, finding min/max ranges, and rolling uniform random numbers.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Math.floor vs Math.trunc',
          explanation:
            '`floor` steps DOWN toward `-Infinity` (`Math.floor(-4.2) === -5`), whereas `trunc` cleanly cuts off decimal digits (`Math.trunc(-4.2) === -4`).',
        },
        {
          term: 'Math.ceil vs Math.round',
          explanation:
            '`ceil` always rounds UP toward `+Infinity` (great for page counts!), whereas `round` picks nearest integer (rounding `.5` upward).',
        },
        {
          term: 'Uniform Random Range',
          explanation:
            '`Math.floor(Math.random() * (max - min + 1)) + min` produces equal-probability integers from `min` through `max` inclusive.',
        },
      ],
      basicSyntax: {
        title: 'Rounding, Clamping & Bounded Random Integers',
        code: `console.log(Math.floor(4.9), Math.ceil(4.1), Math.round(4.5), Math.trunc(-4.9));
const clamped = Math.min(100, Math.max(0, 125)); // Clamp into 0..100 -> 100
const dieRoll = Math.floor(Math.random() * 6) + 1; // 1..6 inclusive`,
        output: '4 5 5 -4',
        parts: [
          { token: 'Math.ceil(4.1)', meaning: 'Rounds UP to `5`—useful for `Math.ceil(items / perPage)`.' },
          { token: 'Math.trunc(-4.9)', meaning: 'Strips `.9` leaving `-4`.' },
          { token: 'Math.floor(Math.random() * N) + min', meaning: 'Uniform integer selection without biased edge buckets.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Remember `num.toFixed(2)` returns a `"string"`, NOT a `"number"`!',
          'Use `Math.round((val + Number.EPSILON) * 100) / 100` whenever you must return a 2-decimal **number** cleanly.',
        ],
        newSyntax: ['Math.round((amount + Number.EPSILON) * 100) / 100', 'Math.ceil(totalItems / pageSize)'],
        starterExplanation:
          'When computing currency totals or page counts, always check what return type tests assert (`number` vs `string`).',
        expectedTask:
          'Round computed percentages/totals accurately to numbers cleanly avoiding binary floating-point tails.',
      },
      problemSolved:
        'Using `Math.round` inside `Math.random() * 6` skews edge numbers (`0` and `6` occur half as often as `1..5`), and using `.toFixed(2)` inside math turns later additions into string concatenation. Using each `Math` method intentionally prevents both bugs.',
      understanding: [
        '**Security boundary warning:** `Math.random()` is pseudo-random and **predictable**—fine for UI shuffles, dice, and sample animations, NEVER safe for passwords, OTPs, session IDs, or lottery draws (use Web Crypto `crypto.getRandomValues()` instead).',
      ],
      howItWorks: [
        'All `Math` functions work directly on IEEE-754 `Number` values (`Math` throws `TypeError` if passed a `BigInt`!). Note `Math.max()` with zero args returns `-Infinity` and `Math.min()` with zero args returns `Infinity`.',
      ],
      practicalExamples: [
        {
          title: '2-decimal numeric rounding + uniform item picker',
          level: 'practical',
          context:
            'Keep calculation values numeric with `Math.round` and format strings strictly at output display time.',
          code: `const subtotal = 19.99 + 5.01;
const withTax = subtotal * 1.075;
const numericRounded = Math.round((withTax + Number.EPSILON) * 100) / 100;

const choices = ["Fast", "Safe", "Clear"];
const pick = choices[Math.floor(Math.random() * choices.length)];

console.log({ numericRounded, display: numericRounded.toFixed(2), pick });`,
          output: '{ numericRounded: 26.88, display: "26.88", pick: "..." }',
          explanation:
            '`numericRounded` remains `"number"` (`26.88`) for arithmetic, while `.toFixed(2)` formats strictly for display.',
        },
      ],
      commonMistakes: [
        {
          title: 'Returning `.toFixed(2)` from a calculation function instead of a number',
          brokenCode: `function addFee(price) {
  return (price * 1.05).toFixed(2); // Returns STRING "105.00"!
}
console.log(addFee(100) + 10); // "105.0010"!`,
          explanation:
            '`.toFixed()` returns a formatted string, breaking downstream `+` math silently.',
          fix: 'Return `Math.round((price * 1.05 + Number.EPSILON) * 100) / 100` cleanly from calculation functions.',
          fixedCode: `function addFee(price) {
  return Math.round((price * 1.05 + Number.EPSILON) * 100) / 100;
}
console.log(addFee(100) + 10); // 115`,
          whyFixWorks: 'Scaling by 100 with `Math.round` keeps the return value numeric (`"number"`).',
        },
      ],
      thingsWorthRemembering: [
        '`.toFixed(2)` returns a `"string"`—use `Math.round(n * 100) / 100` for numbers.',
        'Use `Math.floor(Math.random() * N)` (never `Math.round`) for uniform dice/array picks.',
        'Use `Math.ceil(total / pageSize)` for pagination counts.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Math Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math',
          source: 'MDN',
          note: 'Complete documentation for `Math.floor`, `ceil`, `round`, `trunc`, and `random`.',
        },
      ],
      relatedTopicIds: [
        'js-types/number-and-precision',
        'js-types/nan-infinity-and-parsing',
      ],
    },
    questions: jsTypesNumbersQuestions.filter((q) =>
      q.topicId === 'js-types/math-rounding-random'
    ),
  },

  {
    topicId: 'js-types/bigint',
    guide: {
      sectionHeadings: {
        intro: 'Handling Massive Whole Integers Beyond `9,007,199,254,740,991` With `BigInt`',
        internals: 'Integer Truncation Division, Strict Mixing Rules & JSON Limits',
      },
      officialDefinition: {
        definition:
          '`BigInt` (ES2020) is a primitive numeric type representing whole integers of arbitrary magnitude—free from the 53-bit significand precision limit of IEEE-754 `Number`—created with an `n` suffix (`10n`) or `BigInt(value)`.',
        simpleExplanation:
          'When dealing with huge 64-bit database IDs, cryptography keys, or nanosecond timers where normal `Number` starts rounding last digits incorrectly, `BigInt` stores every digit accurately.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'n Suffix (`9007199254740993n`)',
          explanation:
            'Creates an arbitrary-precision integer literal cleanly (`typeof 10n === "bigint"`).',
        },
        {
          term: 'No Implicit Mixing Rule',
          explanation:
            'Arithmetic (`+`, `-`, `*`, `/`) throws `TypeError` if one side is `BigInt` and the other is `Number`—always convert explicitly.',
        },
        {
          term: 'Truncating Division',
          explanation:
            '`7n / 2n === 3n`: BigInt holds zero fractions, dropping remainders toward zero.',
        },
      ],
      basicSyntax: {
        title: 'Creating & Computing With BigInt Safely',
        code: `const hugeA = 9007199254740993n;
const hugeB = BigInt("9007199254740995");
console.log(hugeB - hugeA, 7n / 2n); // 2n 3n
console.log(10n === 10, 10n == 10);  // false true`,
        output: '2n 3n\nfalse true',
        parts: [
          { token: 'BigInt("...")', meaning: 'Pass oversized IDs as **strings** (never floats!) into `BigInt("...")` so digits aren’t lost first.' },
          { token: '7n / 2n', meaning: 'Produces integer `3n` (truncating decimals toward 0).' },
        ],
      },
      problemSolved:
        'Suppose a backend returns a 64-bit integer transaction ID `9007199254740993`. Storing it as regular JS `Number` silently shifts it to `9007199254740992`—linking the wrong record! `BigInt` (or strings) keeps every digit exact.',
      understanding: [
        '**Watch these 4 strict boundaries when using `BigInt`:**\n1. **No decimals:** `3.5n` is a SyntaxError and division drops remainders (`5n / 2n === 2n`).\n2. **No mixing with `Number` in math or `Math.*`:** `10n + 2` and `Math.max(10n, 2n)` both throw `TypeError`.\n3. **Unary `+` fails (`+10n` throws `TypeError`)** so old asm/float tricks don’t silently drop precision.\n4. **`JSON.stringify({ id: 10n })` throws `TypeError`:** convert explicitly via `.toString()` before JSON serialization.',
      ],
      howItWorks: [
        'Engines allocate variable-length byte arrays on the heap for large `BigInt` values, sacrificing constant-time FPU speed and decimals in exchange for exact arbitrary integer length.',
      ],
      practicalExamples: [
        {
          title: 'Explicit conversion + safe JSON serialization',
          level: 'practical',
          context:
            'Always serialize BigInts to `.toString()` inside API JSON responses.',
          code: `const txId = 9007199254740991n + 4n;
const payload = { transactionId: txId.toString(), ok: true };

console.log(JSON.stringify(payload));`,
          output: '{"transactionId":"9007199254740995","ok":true}',
          explanation:
            'Converting with `.toString()` preserves every digit safely over JSON APIs.',
        },
      ],
      commonMistakes: [
        {
          title: 'Mixing `BigInt` and `Number` in arithmetic or passing `BigInt` directly to `JSON.stringify`',
          brokenCode: `const count = 100n;
// const next = count + 1; // TypeError: Cannot mix BigInt and other types!
// JSON.stringify({ count }); // TypeError: Do not know how to serialize a BigInt`,
          errorMessage: 'TypeError: Cannot mix BigInt and other types, use explicit conversions',
          explanation:
            'JavaScript refuses implicit conversions between `BigInt` and `Number` or JSON.',
          fix: 'Use matching `1n` literals (or `BigInt(n)`) for math, and `.toString()` when serializing to JSON.',
          fixedCode: `const count = 100n;
const next = count + 1n;
console.log(JSON.stringify({ count: next.toString() }));`,
          whyFixWorks: 'Explicit matching types eliminate hidden overflow/precision surprises.',
        },
      ],
      thingsWorthRemembering: [
        'Use `BigInt` ONLY for whole integers exceeding `Number.MAX_SAFE_INTEGER` (never decimals or UI prices).',
        'Never mix `BigInt` + `Number` in math (`10n + 1n`, not `10n + 1`), and convert via `.toString()` before `JSON.stringify`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: BigInt Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt',
          source: 'MDN',
          note: 'Complete spec details on BigInt operators, comparisons, and JSON limits.',
        },
      ],
      relatedTopicIds: [
        'js-types/number-and-precision',
        'js-types/type-conversion-truthy-falsy',
      ],
    },
    questions: jsTypesNumbersQuestions.filter((q) =>
      q.topicId === 'js-types/bigint'
    ),
  },
];
