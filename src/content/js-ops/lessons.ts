import type { TopicContentBundle } from '@/content/types';
import { jsOpsQuestions } from '@/content/js-ops/questions';

export const JS_OPS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-ops/arithmetic-and-assignment',
    guide: {
      sectionHeadings: {
        intro: 'Math Operators (`+ - * / % **`) & Updating Bindings Concisely',
        internals: 'Remainder `%` Negative Sign Rule & Postfix vs Prefix `++`',
      },
      officialDefinition: {
        definition:
          'JavaScript’s arithmetic operators compute numeric results (`+`, `-`, `*`, `/`, remainder `%`, exponentiation `**`), unary increment/decrement (`++`, `--`) mutate numeric `let` bindings by 1, and compound assignments (`+=`, `-=`, `*=`, `/=`, `%=`, `**=`) compute and assign in one step.',
        simpleExplanation:
          'Beyond basic `+ - * /`, `%` gives division remainders (handy for even/odd and wrapping clock/array indexes) and `**` computes powers cleanly without `Math.pow()`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Remainder (`%`)',
          explanation:
            'Returns what stays leftover after integer division (`17 % 5 === 2`). Keeps the dividend’s sign (`-1 % 7 === -1`).',
        },
        {
          term: 'Exponentiation (`**`)',
          explanation:
            'Raises left base to right power (`2 ** 3 === 8`). Right-associative (`2 ** 3 ** 2 === 512`).',
        },
        {
          term: 'Prefix `++x` vs Postfix `x++`',
          explanation:
            'Both add 1 to `x`: `++x` returns the NEW value; `x++` returns the OLD value first, then increments `x`. Prefer clear `x += 1` statements outside nested expressions.',
        },
      ],
      basicSyntax: {
        title: 'Arithmetic & Compound Assignment Syntax',
        code: `let coins = 10;
coins += 5;       // 15 (same as coins = coins + 5)
coins *= 2;       // 30
console.log(coins % 7, 3 ** 2); // 2 9`,
        output: '2 9',
        parts: [
          { token: 'coins += 5', meaning: 'Adds `5` back into `let coins`.' },
          { token: 'coins % 7', meaning: 'Remainder of `30 / 7` (`7 * 4 = 28`, remainder `2`).' },
          { token: '3 ** 2', meaning: 'Calculates $3^2 = 9$.' },
        ],
      },
      problemSolved:
        'Three little quirks surprise newcomers here: `x++` returning old values inside expressions, `-3 % 2 === -1` breaking naive `=== 1` odd checks, and forgetting `const` cannot use `+=`.',
      understanding: [
        '**Odd/Even safely:** Use `n % 2 === 0` for even and `n % 2 !== 0` for odd so negative integers like `-3` (`-3 % 2 === -1`) still detect accurately!',
        '**Positive cyclic wraparound:** Notice `-1 % 7` produces `-1`, NOT `6`! Whenever wrapping backward around array indexes or calendar days, use `((idx % len) + len) % len`.',
      ],
      howItWorks: [
        'Non-`+` arithmetic operators (`-`, `*`, `/`, `%`, `**`) coerce non-numeric operands using `ToNumber` (except `BigInt`, which forbids mixing with `Number`). Always parse string inputs explicitly first.',
      ],
      practicalExamples: [
        {
          title: 'Even/odd check & clean circular index wrap',
          level: 'syntax',
          context:
            'Wrap carousel slides cleanly in both forward and backward directions.',
          code: `function nextSlide(current, delta, total) {
  return (((current + delta) % total) + total) % total;
}

console.log("Backward from 0 (total 5):", nextSlide(0, -1, 5)); // 4!
console.log("Forward from 4 (total 5):", nextSlide(4, 2, 5));   // 1!`,
          output: 'Backward from 0 (total 5): 4\nForward from 4 (total 5): 1',
          explanation:
            'Adding `+ total` before outer `% total` ensures stepping backward never outputs negative array indexes.',
        },
      ],
      commonMistakes: [
        {
          title: 'Checking oddness via `n % 2 === 1` and failing on negative numbers',
          brokenCode: `function isOdd(n) { return n % 2 === 1; }
console.log(isOdd(-3)); // false!! (-3 % 2 === -1)`,
          explanation: 'In ECMAScript, `%` is the Remainder operator (preserves left sign), not true mathematical Modulo.',
          fix: 'Test `n % 2 !== 0` cleanly (after verifying `Number.isInteger(n)`).',
          fixedCode: `function isOdd(n) {
  return Number.isInteger(n) && n % 2 !== 0;
}
console.log(isOdd(-3)); // true`,
          whyFixWorks: '`!== 0` matches both `1` and `-1` remainders symmetrically.',
        },
      ],
      thingsWorthRemembering: [
        'Use `n % 2 !== 0` (not `=== 1`) when testing odd integers including negatives.',
        'Prefer `((i % len) + len) % len` for circular array/calendar wrapping.',
        'Keep `++` / `--` on their own standalone lines rather than embedding inside tricky formulas.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Remainder (%) & Exponentiation (**)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Remainder',
          source: 'MDN',
          note: 'Official spec details including negative dividend signs.',
        },
      ],
      relatedTopicIds: [
        'js-ops/precedence-associativity',
        'js-flow/for-loop',
      ],
    },
    questions: jsOpsQuestions.filter((q) =>
      q.topicId === 'js-ops/arithmetic-and-assignment'
    ),
  },

  {
    topicId: 'js-ops/precedence-associativity',
    guide: {
      sectionHeadings: {
        intro: 'How JavaScript Decides Which Operator Runs First Inside Complex Expressions',
        internals: 'The Precedence Ladder & Left vs Right Associativity',
      },
      officialDefinition: {
        definition:
          '**Operator precedence** defines which operator binds more tightly inside an unparenthesized expression, while **associativity** breaks ties among equal-precedence operators (either left-to-right like `/`, `-`, `&&`, or right-to-left like `**`, `=`, `? :`).',
        simpleExplanation:
          'Just like school arithmetic runs `*` before `+` (`2 + 3 * 4 === 14`), JavaScript uses a strict order ladder—and adding clear `(...)` parentheses makes your intent obvious to every reader.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Operator Precedence',
          explanation:
            'Tightness order: `()` Grouping -> `!`/Unary -> `**` -> `* / %` -> `+ -` -> `< <= > >=` -> `=== !==` -> `&&` -> `||` -> `? :` -> `=`.',
        },
        {
          term: 'Associativity',
          explanation:
            'Tie-break direction when precedence ties: `12 / 3 / 2` runs left-to-right `(12 / 3) / 2 = 2`, whereas `2 ** 3 ** 2` runs right-to-left `2 ** (3 ** 2) = 512`.',
        },
      ],
      basicSyntax: {
        title: 'Using Parentheses for Crystal-Clear Precedence',
        code: `const gross = (100 + 20) * 1.18; // Explicit () guarantees addition first
const isAllowed = (isAdmin || isEditor) && !isBanned;`,
        output: 'gross === 141.6',
        parts: [
          { token: '(100 + 20)', meaning: 'Parentheses hold highest priority (18) above every operator.' },
          { token: '(isAdmin || isEditor)', meaning: 'Critical! Without `()`, `isEditor && !isBanned` would bind tighter than `isAdmin ||`!' },
        ],
      },
      problemSolved:
        'Unparenthesized `isAdmin || isEditor && !isBanned` silently checks `isAdmin || (isEditor && !isBanned)`—letting a BANNED admin slip past the ban check!! Writing explicit `(...)` kills precedence security bugs cleanly.',
      understanding: [
        '**Watch `&&` vs `||` dangerously:** Because `&&` binds tighter than `||`, `isAdmin || isEditor && !isBanned` lets a banned `isAdmin === true` return `true` immediately without even checking `!isBanned`!',
        '**Always put each `let`/`const` declaration on its own line:** Writing `let a = b = 10;` applies `let` ONLY to `a`, leaving `b` undeclared (`ReferenceError` under strict mode, silent global leak in sloppy mode!).',
      ],
      howItWorks: [
        'Precedence builds the parse tree **structure** before execution starts; within any single level, evaluation still flows left-to-right (even for `a() + b() * c()`, `a()` evaluates first, then `b()`, then `c()`, then `*`, then `+`). Always keep expressions side-effect free!',
      ],
      practicalExamples: [
        {
          title: 'Fixing an authorization condition precedence bug with parentheses',
          level: 'practical',
          context:
            'Even if someone IS banned, sloppy unparenthesized `||` before `&&` leaks access!',
          code: `const isAdmin = true;
const isEditor = false;
const isBanned = true;

// BUGGY without parens: evaluates as isAdmin || (isEditor && !isBanned) -> true!!
const buggyAllow = isAdmin || isEditor && !isBanned;

// SAFE with explicit parens: checks role first, AND requires !isBanned:
const safeAllow = (isAdmin || isEditor) && !isBanned;

console.log({ buggyAllow, safeAllow });`,
          output: '{ buggyAllow: true, safeAllow: false }',
          explanation:
            'Because `&&` binds tighter than `||`, grouping `(isAdmin || isEditor)` ensures `!isBanned` guards both roles.',
        },
      ],
      commonMistakes: [
        {
          title: 'Chaining variable initializations (`let x = y = 5`)',
          brokenCode: `"use strict";
function broken() {
  let x = y = 5; // y has NO declaration keyword!
}`,
          errorMessage: 'ReferenceError: y is not defined',
          explanation: '`let` only binds `x`; `y = 5` attempts assigning an undeclared identifier.',
          fix: 'Declare each binding cleanly on its own line.',
          fixedCode: `"use strict";
function safe() {
  const x = 5;
  const y = 5;
  return x + y;
}`,
          whyFixWorks: 'Separate declarations leave zero accidental undeclared assignments.',
        },
      ],
      thingsWorthRemembering: [
        'Use explicit parentheses `(...)` whenever mixing `&&` with `||`, or arithmetic combinations.',
        'Never chain `let a = b = 0`; declare one binding per line.',
        'Order of tightness: `()` -> `!` -> `**` -> `* / %` -> `+ -` -> `< >` -> `===` -> `&&` -> `||` -> `=`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Operator precedence table',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_precedence',
          source: 'MDN',
          note: 'Full precedence & associativity reference table.',
        },
      ],
      relatedTopicIds: [
        'js-ops/arithmetic-and-assignment',
        'js-ops/logical-and-short-circuit',
      ],
    },
    questions: jsOpsQuestions.filter((q) =>
      q.topicId === 'js-ops/precedence-associativity'
    ),
  },

  {
    topicId: 'js-ops/comparison-and-equality',
    guide: {
      sectionHeadings: {
        intro: 'Strict Equality (`===`), Loose Traps (`==`), `Object.is` & Chaining Rules',
        internals: 'Why `===` Should Be Your Default & How String Comparison Works',
      },
      officialDefinition: {
        definition:
          'Strict equality (`===` / `!==`) compares both type and value with zero conversion; loose equality (`==` / `!=`) performs complex ECMAScript coercion rules; relational operators (`<`, `>`, `<=`, `>=`) compare numbers numerically or strings lexicographically by UTF-16 code units.',
        simpleExplanation:
          'Strict `===` says "exact same type AND value—no magic guessing." Loose `==` tries converting `"0" == false` -> `true`, causing weird bugs everywhere.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Strict Equality (`===` / `!==`)',
          explanation:
            'Immediately returns `false` if types differ (`"5" === 5` -> `false`). Compares heap references (pointers) for objects/arrays!',
        },
        {
          term: 'Object.is(a, b)',
          explanation:
            'SameValue equality used by React state: matches `===` except `Object.is(NaN, NaN) === true` and `Object.is(+0, -0) === false`.',
        },
        {
          term: 'Chained Comparison Bug (`a < x < b`)',
          explanation:
            'JS evaluates `(a < x)` into a boolean (`true`/`false`), then coerces that boolean to `1`/`0` when comparing `< b`! Always write `x > a && x < b`.',
        },
      ],
      basicSyntax: {
        title: 'Safe Comparisons & Range Checks',
        code: `const age = 25;
const inRange = age >= 18 && age <= 65; // NEVER write 18 <= age <= 65!
console.log("5" === 5, "5" == 5, Object.is(NaN, NaN)); // false true true`,
        output: 'false true true',
        parts: [
          { token: 'age >= 18 && age <= 65', meaning: 'Explicit `&&` range check avoids boolean-to-number coercion.' },
          { token: 'Object.is(NaN, NaN)', meaning: 'Safely recognizes `NaN` equal to `NaN`.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Always use `===` / `!==`, parse number strings before `<` / `>`, and write two-sided range checks (`x >= min && x <= max`).',
        ],
        newSyntax: ['Number.isNaN(x)', 'x >= min && x <= max', 'val === null || val === undefined'],
        starterExplanation:
          'Write clean strict equality and numeric range helpers that distinguish `NaN`, type mismatches (`"5"` vs `5`), and valid `0` boundaries.',
        expectedTask:
          'Implement predictable equality and range helper logic using `===`, `Object.is`, and `&&` bounds.',
      },
      problemSolved:
        'Newcomers from Python try `if (10 <= score <= 20)` or `if ("10" < "2")` and get shocked when `5` passes `10 <= 5 <= 20` (`false <= 20` -> `0 <= 20` -> `true`!). Explicit `&&` bounds + `===` prevent every coercion surprise.',
      understanding: [
        '**Remember reference identity:** `{ id: 1 } === { id: 1 }` is ALWAYS **`false`** because two distinct objects live at different memory locations! Compare IDs (`a.id === b.id`) or compare keys explicitly.',
      ],
      howItWorks: [
        'Notice the single common place experienced engineers tolerate `==`: checking `val == null` cleanly captures `val === null || val === undefined` without touching `0`, `false`, or `""`—though writing `val === null || val === undefined` explicitly is even clearer.',
      ],
      practicalExamples: [
        {
          title: 'Avoiding `"10" < "2"` string sorting traps & range traps',
          level: 'practical',
          context:
            'Always normalize numeric values explicitly before ordering or range checking.',
          code: `function isWithinPriceRange(rawPrice, min, max) {
  const price = typeof rawPrice === "string" && rawPrice.trim() !== ""
    ? Number(rawPrice)
    : rawPrice;
  if (!Number.isFinite(price)) return false;
  return price >= min && price <= max;
}

console.log(isWithinPriceRange("10", 5, 20), isWithinPriceRange(5, 10, 20));`,
          output: 'true false',
          explanation:
            'Converting `"10"` -> `10` first and joining bounds with `&&` behaves cleanly across all inputs.',
        },
      ],
      commonMistakes: [
        {
          title: 'Writing math-style chained inequalities (`min <= x <= max`)',
          brokenCode: `function isValidPercent(p) {
  return 0 <= p <= 100; // Returns true for -999!! (0 <= -999 is false; 0 <= 100 is true!)
}`,
          explanation: 'Left pair evaluates to boolean `false` (`0`), and `0 <= 100` evaluates `true`!',
          fix: 'Split into two comparisons joined by `&&`.',
          fixedCode: `function isValidPercent(p) {
  return p >= 0 && p <= 100;
}
console.log(isValidPercent(-999)); // false`,
          whyFixWorks: 'Both `p >= 0` AND `p <= 100` must evaluate true independently.',
        },
      ],
      thingsWorthRemembering: [
        'Use `===` and `!==` everywhere cleanly.',
        'Never chain `a < x < b`; always write `x > a && x < b`.',
        'Parse numeric strings before `<`/`>`; remember `{ a: 1 } === { a: 1 }` is `false`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Equality comparisons and sameness',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness',
          source: 'MDN',
          note: 'Complete comparison of `==`, `===`, and `Object.is`.',
        },
      ],
      relatedTopicIds: [
        'js-types/type-conversion-truthy-falsy',
        'js-ops/logical-and-short-circuit',
        'js-flow/if-else-conditionals',
      ],
    },
    questions: jsOpsQuestions.filter((q) =>
      q.topicId === 'js-ops/comparison-and-equality'
    ),
  },

  {
    topicId: 'js-ops/logical-and-short-circuit',
    guide: {
      sectionHeadings: {
        intro: 'Combining Conditions With `&&`, `||`, `!` & How Short-Circuiting Actually Evaluates',
        internals: 'Returning the Deciding Operand Value (Not Always `true` / `false`)',
      },
      officialDefinition: {
        definition:
          'Logical operators `&&` (AND), `||` (OR), and `!` (NOT) evaluate truthiness lazily left-to-right: `!` always returns a strict boolean inverse, whereas `&&` and `||` return the actual **deciding operand value** (`&&` returns first falsy or last; `||` returns first truthy or last).',
        simpleExplanation:
          'When checking multiple rules at once, JS stops evaluating the moment the outcome is already guaranteed ("short-circuiting")—and hands back whichever operand made that decision.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Short-Circuit Evaluation',
          explanation:
            'In `A && B`, if `A` is falsy, `B` NEVER executes; in `A || B`, if `A` is truthy, `B` NEVER executes.',
        },
        {
          term: 'Operand Value Preservation',
          explanation:
            '`"hi" && 42` returns `42` (not `true`); `"" || "Guest"` returns `"Guest"` (not `true`).',
        },
      ],
      basicSyntax: {
        title: 'AND (`&&`), OR (`||`), and NOT (`!`) Syntax',
        code: `const canPublish = hasAccount && isVerified && !isSuspended;
const title = customTitle || "Untitled"; // Warning: falls back on "" too!`,
        parts: [
          { token: 'a && b', meaning: 'Stops immediately if `a` is falsy; otherwise evaluates and returns `b`.' },
          { token: 'a || b', meaning: 'Stops immediately if `a` is truthy; otherwise evaluates and returns `b`.' },
          { token: '!x', meaning: 'Coerces `x` to boolean and inverts (`!0 === true`, `!"no" === false`).' },
        ],
      },
      problemSolved:
        'Understanding why `const x = "" || "Default"` returns `"Default"` (instead of `true`!)—and why `count || 10` accidentally replaces `0` with `10`—prevents silent config and conditional bugs.',
      understanding: [
        '**Guard vs Defaulting:** Use `&&` in `if` checks and `obj && obj.nested` guards (or better yet `obj?.nested`); avoid misusing `||` for numeric/boolean defaults where `0`, `""`, or `false` should survive—reach for `??` instead!',
      ],
      howItWorks: [
        'For `left && right`: engine computes `ToBoolean(left)`. If `false`, returns original `left` value without touching `right`. Otherwise evaluates `right` and returns `right`. Symmetrically `left || right` stops on truthy `left`.',
      ],
      practicalExamples: [
        {
          title: 'Seeing exact operand values returned by `&&` and `||`',
          level: 'behavior',
          context:
            'Predict each return value before running!',
          code: `console.log("AND truthy:", "user" && "logged-in"); // "logged-in"
console.log("AND falsy :", 0 && "never-runs");         // 0
console.log("OR truthy :", "custom" || "default");     // "custom"
console.log("OR falsy  :", "" || "default");           // "default"`,
          output: 'AND truthy: logged-in\nAND falsy : 0\nOR truthy : custom\nOR falsy  : default',
          explanation:
            'Every result equals the exact JavaScript operand that decided the expression—not converted to `true` or `false`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using `value || 10` when `0` is a meaningful numeric setting',
          brokenCode: `const retries = 0;
const effective = retries || 3; // Overwrites 0 -> 3!`,
          explanation: 'Because `0` is falsy, `||` skips it and returns `3`.',
          fix: 'Use nullish coalescing (`retries ?? 3`) so only `null` or `undefined` fall back to `3`.',
          fixedCode: `const retries = 0;
const effective = retries ?? 3; // 0 preserved!`,
          whyFixWorks: '`??` tests nullishness rather than truthiness.',
        },
      ],
      thingsWorthRemembering: [
        '`&&` stops at first falsy value; `||` stops at first truthy value.',
        'Both `&&` and `||` return the **deciding operand**, NOT strictly `true`/`false`.',
        'Prefer `??` over `||` whenever `0`, `""`, or `false` are valid settings.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Logical AND (&&) & OR (||)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Logical_AND',
          source: 'MDN',
          note: 'Explains short-circuit operand preservation.',
        },
      ],
      relatedTopicIds: [
        'js-ops/nullish-coalescing-and-assignment',
        'js-flow/if-else-conditionals',
      ],
    },
    questions: jsOpsQuestions.filter((q) =>
      q.topicId === 'js-ops/logical-and-short-circuit'
    ),
  },

  {
    topicId: 'js-ops/nullish-coalescing-and-assignment',
    guide: {
      sectionHeadings: {
        intro: 'Replacing Fragile `||` Defaults With Precise `??` and Logical Assignments',
        internals: 'Nullish Checks (`null` / `undefined` Only) & ES2021 `??=`, `||=`, `&&=`',
      },
      officialDefinition: {
        definition:
          'Nullish coalescing (`a ?? b`, ES2020) returns `a` unless `a` is `null` or `undefined`, in which case it evaluates and returns `b`. Logical assignment operators (`x ??= y`, `x ||= y`, `x &&= y`, ES2021) perform short-circuit assignment only when triggered.',
        simpleExplanation:
          '`??` behaves like a polite fallback: it rescues truly missing settings (`null` or `undefined`), while leaving valid zeros (`0`), empty strings (`""`), and `false` intact.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Nullish Coalescing (`??`)',
          explanation:
            'Evaluates right side ONLY when left side is strictly `null` or `undefined`. Preserves `0`, `""`, `false`, and `NaN`? Wait—note `NaN` is NOT nullish (`NaN ?? 5 === NaN`!).',
        },
        {
          term: 'Logical Assignment (`??=`, `||=`, `&&=`)',
          explanation:
            '`cfg.port ??= 3000` assigns `3000` ONLY when `cfg.port` is `null`/`undefined`—skipping both evaluation AND property writes otherwise.',
        },
      ],
      basicSyntax: {
        title: '`??` & `??=` Clean Usage Syntax',
        code: `const count = 0 ?? 10;       // 0 preserved!
const label = undefined ?? "Guest"; // "Guest"
const opts = { retries: 0 };
opts.retries ??= 3;          // Keeps 0; skips assignment!
opts.mode ??= "fast";        // Missing -> becomes "fast"`,
        output: 'count === 0, opts === { retries: 0, mode: "fast" }',
        parts: [
          { token: '0 ?? 10', meaning: 'Evaluates to `0` (`0` is neither `null` nor `undefined`).' },
          { token: 'opts.mode ??= "fast"', meaning: 'Short-circuits assignment when already defined.' },
        ],
      },
      problemSolved:
        'A slider set to `0` volume, a price discount set to `0%`, or a feature explicitly set `enabled: false` all vanish under `val || defaultVal`! Switching to `??` and `??=` keeps valid falsy settings safe.',
      understanding: [
        '**Watch mixing rule:** JavaScript throws a `SyntaxError` if you write `a || b ?? c` without parentheses—intentionally forcing `(a || b) ?? c` so operator priority stays unmistakable!',
        '**Watch `NaN`!** Remember `NaN` is NOT `null` or `undefined` (`NaN ?? 0 === NaN`). Validate `Number.isFinite()` explicitly after user math.',
      ],
      howItWorks: [
        '`a ??= b` is NOT identically compiled as `a = a ?? b`: when `a` is already non-nullish, `??=` executes ZERO setter write (`obj.a = ...`), avoiding unnecessary proxy/getter side effects!',
      ],
      practicalExamples: [
        {
          title: 'Merging user options cleanly with `?.` and `??`',
          level: 'practical',
          context:
            'Safely read nested config fields while keeping `0` and `false` intact.',
          code: `function applySettings(userCfg) {
  return {
    volume: userCfg?.audio?.volume ?? 50,
    muted: userCfg?.audio?.muted ?? false,
  };
}

console.log(applySettings({ audio: { volume: 0, muted: true } }));
console.log(applySettings(null));`,
          output: '{ volume: 0, muted: true }\n{ volume: 50, muted: false }',
          explanation:
            'Passing `null` cleanly applies `{ volume: 50, muted: false }`, while passing `{ volume: 0 }` preserves `0`!',
        },
      ],
      commonMistakes: [
        {
          title: 'Mixing `&&` or `||` directly with `??` without parentheses',
          brokenCode: `// SyntaxError: Cannot mix '||' and '??' unparenthesized!
// const name = user.nick || user.first ?? "Guest";`,
          errorMessage: 'SyntaxError: Unexpected token \'??\'',
          explanation:
            'ECMAScript forbids unparenthesized precedence mixing between logical `&&`/`||` and `??`.',
          fix: 'Add clear parentheses around the inner `||` group.',
          fixedCode: `const user = { nick: "", first: null };
const name = (user.nick || user.first) ?? "Guest";
console.log(name); // "Guest"`,
          whyFixWorks: 'Explicit `( ... ) ?? "Guest"` clarifies evaluation grouping unambiguously.',
        },
      ],
      thingsWorthRemembering: [
        '`??` falls back strictly on `null` and `undefined`, preserving `0`, `""`, and `false`.',
        'Add parentheses whenever mixing `??` with `&&` or `||`.',
        'Remember `NaN ?? fallback` still returns `NaN`—guard invalid math with `Number.isFinite()`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Nullish coalescing operator (??)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing',
          source: 'MDN',
          note: 'Complete spec rules including grouping restrictions.',
        },
      ],
      relatedTopicIds: [
        'js-ops/logical-and-short-circuit',
        'js-objects/nested-methods-optional-chaining',
      ],
    },
    questions: jsOpsQuestions.filter((q) =>
      q.topicId === 'js-ops/nullish-coalescing-and-assignment'
    ),
  },

  {
    topicId: 'js-ops/ternary-typeof-in-instanceof',
    guide: {
      sectionHeadings: {
        intro: 'Conditional Expressions (`? :`) and Inspection Operators (`typeof`, `in`, `instanceof`, `delete`)',
        internals: 'Choosing Safe Own-Key Checks, Non-Mutating Array Removal & Class Checks',
      },
      officialDefinition: {
        definition:
          'The ternary operator (`cond ? a : b`) chooses one of two expressions inline; `typeof` inspects primitive/function type labels; `in` checks property presence anywhere along an object’s prototype chain; `instanceof` checks constructor prototype inheritance; `delete` removes an own object property cleanly.',
        simpleExplanation:
          'These compact operators let you branch inside expressions (`? :`) or inspect types, keys, and class instances—when you know subtle hazards like `"toString" in {} === true` and `delete arr[1]` leaving holes!',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Ternary (`cond ? valA : valB`)',
          explanation:
            'JavaScript’s only 3-operand expression—evaluates cleanly to `valA` or `valB`. Keep to one un-nested level for clarity.',
        },
        {
          term: '`in` vs `Object.hasOwn()`',
          explanation:
            '`in` checks own keys PLUS inherited keys (`"toString" in {} === true`!). `Object.hasOwn(obj, key)` checks ONLY the object’s own keys.',
        },
        {
          term: '`delete obj.key`',
          explanation:
            'Removes an own key from an object cleanly—NEVER use `delete` on Array indexes (it leaves empty `undefined` holes without shrinking `.length`!).',
        },
      ],
      basicSyntax: {
        title: 'Ternary & Inspection Operators Together',
        code: `const roleBadge = isAdmin ? "Admin" : "User";
const d = new Date();
console.log(d instanceof Date, Object.hasOwn({ a: 1 }, "a"), "toString" in {});`,
        output: 'true true true',
        parts: [
          { token: 'cond ? "Admin" : "User"', meaning: 'Inline expression choice without mutable `let`.' },
          { token: 'd instanceof Date', meaning: 'Checks `Date.prototype` on `d`’s chain.' },
          { token: 'Object.hasOwn(obj, "a")', meaning: 'Safe own-key existence check (ignores inherited keys).' },
        ],
      },
      problemSolved:
        'Using `delete arr[1]` breaks `.length` and renders ugly holes in loops; checking `key in dictionary` matches inherited `"constructor"` or `"toString"` surprisingly! Using `Object.hasOwn()` and array `.filter()` prevents both traps.',
      understanding: [
        '**Removing keys immutably without `delete`:** Instead of mutating `delete user.password`, write `const { password, ...publicUser } = user;` to produce a clean object without mutating the original!',
        '**Why `void 0` exists in legacy code:** You may occasionally see `void 0` inside minified bundles—`void expr` simply evaluates `expr` and always returns `undefined` (shorter than writing `"undefined"` in old ES3 minifiers). Write clear `undefined` directly in source code.',
      ],
      howItWorks: [
        '`instanceof` walks `Object.getPrototypeOf(left)` upward comparing against `Constructor.prototype` until matching or reaching `null`. Note primitives like `"hi" instanceof String` return `false` immediately.',
      ],
      practicalExamples: [
        {
          title: 'Safe own-key lookup & immutable property omission',
          level: 'practical',
          context:
            'Avoid inherited `"constructor"` collisions and array `delete` holes.',
          code: `const counts = { apples: 2 };
console.log("Has 'constructor' via in?", "constructor" in counts);        // true!
console.log("Has own 'constructor'?", Object.hasOwn(counts, "constructor")); // false!

// Remove item at index 1 WITHOUT delete holes:
const arr = ["A", "B", "C"];
const cleanArr = arr.filter((_, i) => i !== 1);
console.log("Clean array:", cleanArr, "length:", cleanArr.length);`,
          output: "Has 'constructor' via in? true\nHas own 'constructor'? false\nClean array: [ 'A', 'C' ] length: 2",
          explanation:
            '`Object.hasOwn` skips inherited prototype methods cleanly, and `.filter()` avoids `delete arr[1]` holes.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using `delete items[i]` to drop an item from an array',
          brokenCode: `const list = [10, 20, 30];
delete list[1];
console.log(list.length, list[1]); // 3, undefined (sparse hole!)`,
          explanation: '`delete` does NOT shift elements down or update `.length`.',
          fix: 'Use `.filter((_, idx) => idx !== 1)` (pure) or `.splice(1, 1)` (mutating).',
          fixedCode: `const list = [10, 20, 30];
const updated = list.filter((_, idx) => idx !== 1);
console.log(updated, updated.length); // [10, 30] 2`,
          whyFixWorks: '`.filter()` allocates a dense new array cleanly of length `2`.',
        },
      ],
      thingsWorthRemembering: [
        'Use single-level ternaries (`a ? b : c`) for crisp value selection; avoid nested ternaries.',
        'Prefer `Object.hasOwn(obj, k)` over `k in obj` when guarding user-controlled dictionary keys.',
        'Never run `delete` on Array elements—use `.filter()` or `.splice()`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Object.hasOwn()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn',
          source: 'MDN',
          note: 'Official modern replacement for `Object.prototype.hasOwnProperty`.',
        },
        {
          label: 'MDN: Conditional (ternary) operator',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Conditional_operator',
          source: 'MDN',
          note: 'Syntax and nesting guidance.',
        },
      ],
      relatedTopicIds: [
        'js-ops/comparison-and-equality',
        'js-objects/nested-methods-optional-chaining',
      ],
    },
    questions: jsOpsQuestions.filter((q) =>
      q.topicId === 'js-ops/ternary-typeof-in-instanceof'
    ),
  },
];
