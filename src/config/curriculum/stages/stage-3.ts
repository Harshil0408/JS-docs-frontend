import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_3: WeekDefinition = {
  id: 'stage-3',
  number: 3,
  slug: 'stage-3',
  stageLabel: 'Stage 3',
  title: 'Stage 3: Operators & Control Flow',
  subtitle:
    'Master arithmetic and precedence rules, strict equality (`===`), short-circuiting (`&&`, `||`, `??`), conditionals, guard clauses, and `for` / `while` / `for...of` iteration.',
  status: 'available',
  modules: [
    {
      id: 'js-ops',
      code: 'Group 06',
      title: 'Operators & Expressions',
      description:
        'Evaluate math, precedence, strict vs. loose equality, logical short-circuiting, nullish coalescing (`??`), and ternary/type inspection operators accurately.',
      topics: [
        {
          id: 'js-ops/arithmetic-and-assignment',
          weekSlug: 'js-ops',
          moduleId: 'js-ops',
          slug: 'arithmetic-and-assignment',
          title: 'Arithmetic (`+ - * / % **`), Compound Assignment & `++`',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/number-and-precision'],
          publicationStatus: 'available',
          concepts: ['Remainder %', 'Exponentiation **', '+= Assignment', 'Prefix vs Postfix'],
          shortProblem:
            'Negative remainder signs (`-3 % 2 === -1`) and prefix/postfix increment ambiguity cause subtle pagination and odd/even bugs.',
          internalMechanism:
            'Non-`+` arithmetic applies `ToNumber`; `%` preserves the left operand’s sign rather than performing floor modulo.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Check odd/even safely across negative integers (`n % 2 !== 0`).',
            'Use circular positive wraparound `((i % len) + len) % len` and clean standalone `+= 1`.',
          ],
          thingsToNotice: [
            {
              title: '`%` keeps the dividend sign',
              detail: '`-1 % 7` evaluates to `-1`; adjust with `+ len` before indexing arrays backward.',
            },
          ],
          commonMistakes: [
            {
              title: 'Checking `n % 2 === 1` for odd integers',
              brokenCode: `const isOdd = -3 % 2 === 1; // false!`,
              explanation: '`-3 % 2` evaluates to `-1`, so `=== 1` misses negative odd numbers.',
              fix: 'Test `n % 2 !== 0`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-ops/precedence-associativity',
          weekSlug: 'js-ops',
          moduleId: 'js-ops',
          slug: 'precedence-associativity',
          title: 'Operator Precedence & Associativity Without Guesswork',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-ops/arithmetic-and-assignment'],
          publicationStatus: 'available',
          concepts: ['Precedence', 'Associativity', 'Grouping ()', 'Short-Circuit Order'],
          shortProblem:
            'Mixing arithmetic, comparisons, `&&`/`||`, and ternary chains without grouping produces surprises that evaluate in unintended order.',
          internalMechanism:
            'Operators bind tightly by precedence table (`()` > `**` > `* / %` > `+ -` > `< <= > >=` > `===` > `&&` > `||`/`??` > `?:` > `=`), and tie-break via left/right associativity.',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'Use explicit parentheses `(...)` wherever reader clarity is uncertain.',
            'Recognize right-to-left associativity on `**` and `=` and short-circuiting of `&&`/`||`.',
          ],
          thingsToNotice: [
            {
              title: 'You cannot mix `??` directly with `&&` or `||` without parentheses',
              detail: 'ECMAScript makes `a || b ?? c` an explicit `SyntaxError` to prevent precedence bugs.',
            },
          ],
          commonMistakes: [
            {
              title: 'Mixing `||` and `??` without parentheses',
              brokenCode: `const name = user.nick || user.first ?? "Guest"; // SyntaxError!`,
              explanation: 'JS forbids unparenthesized mixing of `&&`/`||` with `??`.',
              fix: 'Group intentionally with parentheses: `(user.nick || user.first) ?? "Guest"`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-ops/comparison-and-equality',
          weekSlug: 'js-ops',
          moduleId: 'js-ops',
          slug: 'comparison-and-equality',
          title: 'Comparison, Strict (`===`) vs Loose (`==`) & Relational Pitfalls',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/type-conversion-truthy-falsy'],
          publicationStatus: 'available',
          concepts: ['=== vs ==', 'Object.is', 'Number.isNaN', 'Range Chains'],
          shortProblem:
            'Loose `==` coerces strings, booleans, and empty strings unexpectedly (`0 == ""`), while chained `1 < x < 10` always evaluates true for any number.',
          internalMechanism:
            '`===` compares both Type and Value immediately with zero coercion; relational chaining `(1 < x) < 10` collapses to `boolean < 10`, where both `0` and `1` are `< 10`!',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Default to strict equality (`===`, `!==`) everywhere except intentional `x == null`.',
            'Spot chained comparisons like `min < x < max` and split them with `&&`.',
          ],
          thingsToNotice: [
            {
              title: '`NaN === NaN` is always `false`',
              detail: 'Always check `Number.isNaN(val)` or `Object.is(a, b)` for `NaN` equality.',
            },
          ],
          commonMistakes: [
            {
              title: 'Writing math-style chained inequalities',
              brokenCode: `if (18 <= age <= 65) { /* ALWAYS runs! */ }`,
              explanation: '`18 <= age` returns `true` or `false`, which becomes `1 <= 65` or `0 <= 65` — always true!',
              fix: 'Write two explicit checks joined by `&&`: `age >= 18 && age <= 65`.',
            },
          ],
          challengeIds: ['ch-js-safe-compare'],
        },
        {
          id: 'js-ops/logical-and-short-circuit',
          weekSlug: 'js-ops',
          moduleId: 'js-ops',
          slug: 'logical-and-short-circuit',
          title: 'Logical Operators (`&&`, `||`, `!`) & Short-Circuit Evaluation',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-ops/comparison-and-equality'],
          publicationStatus: 'available',
          concepts: ['Short-Circuiting', 'Value Returning && / ||', 'Double Negation !!', 'Safe Guards'],
          shortProblem:
            'Treating `||` and `&&` as purely boolean causes subtle surprises when `||` returns actual operand values — swallowing legitimate `0` or `""` defaults.',
          internalMechanism:
            '`a && b` evaluates `a`; if falsy, stops and returns `a` unchanged; otherwise evaluates and returns `b`. `a || b` returns `a` if truthy, else `b`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Predict exact return values (not just booleans!) from `&&` and `||` expressions.',
            'Explain why `&&` skips its right-hand side when the left guard fails.',
          ],
          thingsToNotice: [
            {
              title: '`||` discards valid `0`, `""`, and `false` values',
              detail: 'Prefer `??` whenever preserving zero, empty string, or boolean `false` counts.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using `||` for numeric `0` defaults',
              brokenCode: `const retries = config.retries || 3; // when config.retries is 0, gives 3!`,
              explanation: '`0` is falsy, so `||` skips it and falls back to `3`.',
              fix: 'Use nullish coalescing: `config.retries ?? 3`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-ops/nullish-coalescing-and-assignment',
          weekSlug: 'js-ops',
          moduleId: 'js-ops',
          slug: 'nullish-coalescing-and-assignment',
          title: 'Nullish Coalescing (`??`) & Logical Assignment (`??=`, `||=`, `&&=`)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-ops/logical-and-short-circuit'],
          publicationStatus: 'available',
          concepts: ['Nullish ??', '??= / ||= / &&=', 'Preserving 0 & ""', 'Safe Fallbacks'],
          shortProblem:
            'Developers fall back with `||` on optional config settings (`0` timeout, `0` discount, `""` filter) and accidentally erase user inputs.',
          internalMechanism:
            '`a ?? b` only treats `null` and `undefined` as missing; `x ??= def` skips the property write altogether unless `x` is nullish.',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'Choose `??` over `||` cleanly for optional numbers, counts, booleans, and empty strings.',
            'Understand lazy short-circuit behavior of `??=`, `||=`, and `&&=`.',
          ],
          thingsToNotice: [
            {
              title: 'Parenthesize `??` near `&&` / `||`',
              detail: 'Syntax forces explicit `(a && b) ?? c` grouping so fallback intent is unmistakable.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assuming `??=` acts identically to `= a ?? b` on setters',
              brokenCode: `// obj.count ??= 0 does NOT run a setter if count is already 0!`,
              explanation: 'Logical assignment short-circuits before assigning if the condition fails.',
              fix: 'Keep setter side-effect awareness or use explicit `if (obj.count == null) ...`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-ops/ternary-typeof-in-instanceof',
          weekSlug: 'js-ops',
          moduleId: 'js-ops',
          slug: 'ternary-typeof-in-instanceof',
          title: 'Conditional Ternary (`?:`), `typeof`, `in` & `instanceof`',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-ops/precedence-associativity', 'js-types/dynamic-typing-and-typeof'],
          publicationStatus: 'available',
          concepts: ['Ternary ?:', 'typeof Guard', 'in Operator', 'instanceof'],
          shortProblem:
            'Deeply nested ternaries become unreadable puzzles, while confusing `in` with checking own non-undefined values misreads inherited prototype keys.',
          internalMechanism:
            'Ternary `cond ? a : b` is an expression (returns a value inside JSX/const initializers); `in` checks property keys across the entire prototype chain.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Use single-level ternaries cleanly for `const` value selection without nesting.',
            'Distinguish `typeof` (primitive tags), `in` (key existence), and `instanceof` (object prototype check).',
          ],
          thingsToNotice: [
            {
              title: '`typeof null === "object"` remains an eternal guard check',
              detail: 'Pair `val !== null && typeof val === "object"` cleanly before accessing keys.',
            },
          ],
          commonMistakes: [
            {
              title: 'Chaining nested multi-branch ternaries without helper functions',
              brokenCode: `const tier = a ? (b ? "gold" : "silver") : c ? "bronze" : "basic";`,
              explanation: 'Nested ternaries obscure branch conditions and harm maintainability.',
              fix: 'Extract an `if / else if` helper function with clear early returns.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
    {
      id: 'js-flow',
      code: 'Group 07',
      title: 'Control Flow & Iteration',
      description:
        'Branch cleanly with `if/else`, `switch`, and guard clauses, then repeat work reliably using `for`, `while`, `do...while`, `for...of`, `break`, and `continue`.',
      topics: [
        {
          id: 'js-flow/if-else-conditionals',
          weekSlug: 'js-flow',
          moduleId: 'js-flow',
          slug: 'if-else-conditionals',
          title: '`if`, `else if` & `else`: Ordered Decision Branches',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-ops/comparison-and-equality', 'js-ops/logical-and-short-circuit'],
          publicationStatus: 'available',
          concepts: ['if / else if / else', 'Branch Ordering', 'Independent vs Exclusive', 'Curly Braces {}'],
          shortProblem:
            'Checking smaller ranges before stricter ones (`>= 50` above `>= 90`) leaves high tiers unreachable, while writing single `=` mutates variables inside `if`.',
          internalMechanism:
            'In an `if / else if / else` chain, JavaScript takes the very first branch whose `ToBoolean(condition)` is `true` and skips all subsequent branches in that chain.',
          labKind: 'execution-context',
          estimatedMinutes: 11,
          learningObjectives: [
            'Order overlapping threshold conditions from strictest/highest down to fallback.',
            'Distinguish mutually exclusive `else if` chains from independent validation `if` blocks.',
          ],
          thingsToNotice: [
            {
              title: 'Always keep `{}` curly braces around blocks',
              detail: 'Eliminates dangling-line bugs when adding logging or extra lines later.',
            },
          ],
          commonMistakes: [
            {
              title: 'Putting single `=` inside `if (...)`',
              brokenCode: `if (role = "admin") { grantAccess(); }`,
              explanation: 'Single `=` overwrites `role` and evaluates truthy `"admin"` every time.',
              fix: 'Compare strictly: `if (role === "admin")`.',
            },
          ],
          challengeIds: ['ch-js-shipping-tier'],
        },
        {
          id: 'js-flow/switch-statements',
          weekSlug: 'js-flow',
          moduleId: 'js-flow',
          slug: 'switch-statements',
          title: '`switch`, Strict Matching & Intentional vs Buggy Fallthrough',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-flow/if-else-conditionals'],
          publicationStatus: 'available',
          concepts: ['switch', 'Strict === Cases', 'break', 'Block Scope {} per case'],
          shortProblem:
            'Omitting `break` sends execution cascading right into the next `case` (`fallthrough`), while sharing `const` names across bare `case` labels throws `SyntaxError`.',
          internalMechanism:
            '`switch (expr)` checks cases using strict `===`; all `case` branches share one outer `{}` switch block unless wrapped individually in `{ ... }`.',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'End every action `case` with `break` or `return` cleanly.',
            'Wrap case bodies containing `let`/`const` in braces or use an object lookup map.',
          ],
          thingsToNotice: [
            {
              title: 'Multi-label grouping (`case "sat": case "sun":`) is clean intentional fallthrough',
              detail: 'Stack matching labels above one shared body ending in `break` or `return`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using `const` with the same name in two unbraced cases',
              brokenCode: `case "a": const msg = "Hi"; break;\ncase "b": const msg = "Bye"; break; // SyntaxError!`,
              explanation: 'A `switch` statement has only one block scope unless cases add `{}`.',
              fix: 'Wrap each case block in `{ ... }` or return directly.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-flow/guard-clauses-early-return',
          weekSlug: 'js-flow',
          moduleId: 'js-flow',
          slug: 'guard-clauses-early-return',
          title: 'Guard Clauses & Early `return` for Flat Readable Functions',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'engineering',
          prerequisites: ['js-flow/if-else-conditionals'],
          publicationStatus: 'available',
          concepts: ['Guard Clauses', 'Early return', 'Flattening Nesting', 'Inverting Conditions'],
          shortProblem:
            'Deep `if { if { if { ... } } }` pyramids bury the real logic three tabs deep and force readers to track multiple negative conditions simultaneously.',
          internalMechanism:
            'Inverting invalid cases at the top of a function with immediate `return` guarantees the remaining function body runs only when prerequisites hold.',
          labKind: null,
          estimatedMinutes: 8,
          learningObjectives: [
            'Refactor 3-level nested `if / else` pyramids into clean early-return guards.',
            'Keep the happy path unindented at top level.',
          ],
          thingsToNotice: [
            {
              title: 'Functions don’t always have an early `return` value — `return;` exits void workflows cleanly',
              detail: 'Event handlers and async actions commonly bail early with bare `return;`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Keeping redundant `else` after a branch that already returns',
              brokenCode: `if (!user) return null; else { return user.name; }`,
              explanation: 'After `return`, the `else` block is pure extra indentation.',
              fix: 'Drop `else` and leave `return user.name;` at the top block level.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-flow/for-loop',
          weekSlug: 'js-flow',
          moduleId: 'js-flow',
          slug: 'for-loop',
          title: 'The `for` Loop: Init, Condition, Step & Off-by-One Indexes',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-ops/arithmetic-and-assignment', 'js-flow/if-else-conditionals'],
          publicationStatus: 'available',
          concepts: ['for (init; test; step)', 'Zero-Based Indexing', 'Off-by-One <= vs <', 'Accumulators'],
          shortProblem:
            'Writing `i <= arr.length` steps one index past the end (`undefined`), causing silent `NaN` totals or `TypeError` property reads.',
          internalMechanism:
            '`init` (`let i = 0`) runs once; before every pass `condition` (`i < len`) is checked; after the loop body finishes `update` (`i += 1`) runs and `condition` re-evaluates.',
          labKind: 'execution-context',
          estimatedMinutes: 12,
          learningObjectives: [
            'Trace all four parts (`init`, `test`, `body`, `update`) of every iteration.',
            'Explain why zero-based arrays end at `arr.length - 1` (`i < arr.length`).',
          ],
          thingsToNotice: [
            {
              title: 'Each iteration of `for (let i = ...)` gets its own fresh `i` binding',
              detail: 'Closures and callbacks created inside a `let` `for` loop remember their own iteration value.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using `<= arr.length` instead of `< arr.length`',
              brokenCode: `for (let i = 0; i <= items.length; i += 1) { sum += items[i]; }`,
              explanation: '`items[items.length]` is `undefined`, turning `sum` into `NaN` on the final pass.',
              fix: 'Iterate strictly while `i < items.length`.',
            },
          ],
          challengeIds: ['ch-js-loop-stats'],
        },
        {
          id: 'js-flow/while-do-while',
          weekSlug: 'js-flow',
          moduleId: 'js-flow',
          slug: 'while-do-while',
          title: '`while` vs `do...while`: Condition-Driven & Guaranteed-First Iteration',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-flow/for-loop'],
          publicationStatus: 'available',
          concepts: ['while', 'do...while', 'State Advancement', 'Retry Loops'],
          shortProblem:
            'Forgetting to advance the condition variable inside `while` hangs the thread forever, while reaching for `for` when step count is unknown leads to awkward loops.',
          internalMechanism:
            '`while (cond)` checks before step 1 (0+ runs); `do { ... } while (cond)` executes the body once first before evaluating `cond` (1+ runs).',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'Pick `while` when termination depends on state changing unpredictably rather than a fixed count.',
            'Remember the trailing semicolon `;` on `do { ... } while (cond);` and guarantee termination progress.',
          ],
          thingsToNotice: [
            {
              title: 'Add a `maxAttempts` safety cap on retry or parser loops',
              detail: 'Protects against hangs if malformed external data prevents the normal exit condition.',
            },
          ],
          commonMistakes: [
            {
              title: 'Omitting state advancement in a `while` loop',
              brokenCode: `let left = 3;\nwhile (left > 0) { console.log(left); } // hangs!`,
              explanation: '`left` remains `3` forever because nothing updates it inside the loop.',
              fix: 'Advance the loop variable unconditionally or on every path (`left -= 1;`).',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-flow/for-of-and-for-in',
          weekSlug: 'js-flow',
          moduleId: 'js-flow',
          slug: 'for-of-and-for-in',
          title: '`for...of` (Iterable Values) vs `for...in` (Enumerable Object Keys)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-flow/for-loop', 'js-types/string-basics-immutability'],
          publicationStatus: 'available',
          concepts: ['for...of', 'for...in', 'Iterable Values', 'Prototype Keys'],
          shortProblem:
            'Using `for...in` on arrays iterates string index keys (`"0"`, `"1"`) — breaking index math (`i + 1 === "01"`) — and accidentally walks inherited properties.',
          internalMechanism:
            '`for...of` consumes the ECMAScript `@@iterator` protocol (`Array`, `String`, `Map`, `Set`); `for...in` enumerates string keys including prototype chain properties.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Use `for...of` cleanly for array elements, characters, Sets, and Maps (`arr.entries()` when index needed).',
            'Prefer `for (const [k, v] of Object.entries(obj))` over `for...in` on plain objects.',
          ],
          thingsToNotice: [
            {
              title: 'Plain `{}` objects are NOT iterable with `for...of` directly',
              detail: 'Wrap objects with `Object.keys(obj)`, `Object.values(obj)`, or `Object.entries(obj)` first.',
            },
          ],
          commonMistakes: [
            {
              title: 'Iterating an array with `for...in`',
              brokenCode: `for (const item in [10, 20]) { total += item; } // "010" string keys!`,
              explanation: '`for...in` yields property name strings (`"0"`, `"1"`), not elements (`10`, `20`).',
              fix: 'Use `for (const item of [10, 20])`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-flow/break-continue-infinite-loops',
          weekSlug: 'js-flow',
          moduleId: 'js-flow',
          slug: 'break-continue-infinite-loops',
          title: 'Loop Control (`break`, `continue`), Labeled Exits & Preventing Infinite Loops',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-flow/for-loop', 'js-flow/while-do-while'],
          publicationStatus: 'available',
          concepts: ['break', 'continue', 'Labeled break', 'Loop Safety Caps'],
          shortProblem:
            'Putting `continue` above `i += 1` inside a `while` loop skips the increment itself and freezes execution, while `break` inside nested loops only exits the inner loop.',
          internalMechanism:
            '`break` exits the innermost enclosing loop (`switch`/`for`/`while`) immediately; `continue` jumps to the next step check (in `for`, running the `update` clause first; in `while`, jumping straight back to `cond`).',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Contrast `for` vs `while` behavior around `continue` updates.',
            'Exit nested grid searches cleanly via labeled `break` or small helper functions with `return`.',
          ],
          thingsToNotice: [
            {
              title: 'Extracting nested loops into a function makes `return` cleaner than labeled `break`',
              detail: 'Prefer `function findCell(...) { ... return [r, c]; }` when searching 2D grids.',
            },
          ],
          commonMistakes: [
            {
              title: 'Updating the `while` counter AFTER `continue`',
              brokenCode: `let i = 0; while (i < 5) { if (i === 2) continue; i++; }`,
              explanation: 'When `i === 2`, `continue` jumps back to `while (i < 5)` skipping `i++` forever.',
              fix: 'Prefer a `for` loop (update runs even after `continue`) or increment before `continue`.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
  ],
};
