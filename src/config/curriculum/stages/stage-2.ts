import { VAR_LET_CONST_TOPIC } from '@/config/weeks/week-1';
import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_2: WeekDefinition = {
  id: 'stage-2',
  number: 2,
  slug: 'stage-2',
  stageLabel: 'Stage 2',
  title: 'Stage 2: Variables, Core Data Types & Conversions',
  subtitle:
    'Build rock-solid mastery over bindings (`const`/`let`/legacy `var`), strings, IEEE-754 numbers, `NaN`, `Math`, `BigInt`, `undefined` vs. `null`, `Symbol`, and explicit conversions.',
  status: 'available',
  modules: [
    {
      id: 'js-variables',
      code: 'Group 04',
      title: 'Variables & Bindings',
      description:
        'Understand declaration vs. initialization, clear naming discipline, why `const`/`let` replaced `var`, and block vs. loop scoping.',
      topics: [
        {
          id: 'js-variables/declaration-initialization-assignment',
          weekSlug: 'js-variables',
          moduleId: 'js-variables',
          slug: 'declaration-initialization-assignment',
          title: 'Variables: Declaration, Initialization & Reassignment',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: [
            'js-syntax/statements-vs-expressions',
            'js-syntax/identifiers-keywords-comments',
          ],
          publicationStatus: 'available',
          concepts: ['Declaration', 'Initialization', 'Assignment =', 'Snapshot Copy'],
          shortProblem:
            'Confusing variable creation (`let x`) with updates (`x = 5`) and reading `=` as math equality causes `SyntaxError` redeclarations and `NaN` totals.',
          internalMechanism:
            'Declaration binds an identifier in scope (`undefined` if uninitialized); `=` evaluates the right-hand expression completely first before writing into the left-hand binding.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Distinguish one-time `let` declarations from subsequent bare `x = ...` reassignments.',
            'Trace right-to-left `=` evaluation and initial `0` counter safety.',
          ],
          thingsToNotice: [
            {
              title: 'Do not repeat `let` when updating',
              detail: 'Repeating `let count` in the same scope triggers a duplicate-identifier `SyntaxError`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Duplicate `let` declaration on reassignment',
              brokenCode: `let score = 10;\nlet score = 20;`,
              explanation: '`let` creates a binding once; reassigning uses only `score = 20;`.',
              fix: 'Drop the second `let` keyword.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-variables/naming-conventions',
          weekSlug: 'js-variables',
          moduleId: 'js-variables',
          slug: 'naming-conventions',
          title: 'Naming Rules, `camelCase` & Clear Variable Names',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'tooling-foundations',
          prerequisites: ['js-variables/declaration-initialization-assignment'],
          publicationStatus: 'available',
          concepts: ['camelCase', 'UPPER_SNAKE_CASE', 'Boolean Prefixes', 'Units'],
          shortProblem:
            'Single-letter or ambiguous names (`d`, `t`, `isNotDisabled`) force developers to re-read whole functions just to guess units or intent.',
          internalMechanism:
            'Self-documenting domain names, unit suffixes (`timeoutMs`), and affirmative boolean prefixes (`isLoaded`, `hasAccess`) turn source code into readable specifications.',
          labKind: null,
          estimatedMinutes: 7,
          learningObjectives: [
            'Apply standard JavaScript naming (`camelCase`, `UPPER_SNAKE_CASE`, `is`/`has` booleans).',
            'Include measurement units (`Ms`, `Percent`, `Cents`) cleanly.',
          ],
          thingsToNotice: [
            {
              title: 'Nouns for values, verbs for functions',
              detail: 'Makes call sites instantly scannable (`calculateTotal(cartItems)`).',
            },
          ],
          commonMistakes: [
            {
              title: 'Double-negative boolean naming',
              brokenCode: `if (!isNotHidden) {}`,
              explanation: 'Negated boolean prefixes multiply cognitive overhead.',
              fix: 'Rename affirmatively (`isVisible` / `isHidden`).',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-variables/let-and-const',
          weekSlug: 'js-variables',
          moduleId: 'js-variables',
          slug: 'let-and-const',
          title: 'Modern Declarations: `let` vs. `const`',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-variables/declaration-initialization-assignment'],
          publicationStatus: 'available',
          concepts: ['const Binding Lock', 'let Reassignment', 'Mutable Objects in const'],
          shortProblem:
            'Developers either overuse `let` for everything (risking accidental rewrites) or assume `const obj = {}` prevents updating `obj.key`.',
          internalMechanism:
            '`const` marks the identifier binding immutable against `=` reassignment and requires an immediate initializer; properties inside a referenced object remain editable.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Default safely to `const` and switch to `let` only when bindings intentionally change.',
            'Predict `TypeError` on `const` rebinding vs allowed object property updates.',
          ],
          thingsToNotice: [
            {
              title: 'Always initialize `const` right away',
              detail: 'Bare `const limit;` fails parsing before running.',
            },
          ],
          commonMistakes: [
            {
              title: 'Trying to reassign a `const` running counter',
              brokenCode: `const total = 10;\ntotal = total + 5;`,
              explanation: '`total` was declared immutable.',
              fix: 'Use `let total = 10;` whenever summing or clamping.',
            },
          ],
          challengeIds: ['ch-js-let-const-swap'],
        },
        {
          id: 'js-variables/var-legacy-quirks',
          weekSlug: 'js-variables',
          moduleId: 'js-variables',
          slug: 'var-legacy-quirks',
          title: 'Legacy `var`: Function Scope & Why Modern JS Avoids It',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-variables/let-and-const'],
          publicationStatus: 'available',
          concepts: ['Function Scope', 'Silent Redeclaration', 'Global Window Leaks'],
          shortProblem:
            'Reading legacy JS without understanding `var` makes block leaks, silent overwrites, and `undefined` early reads look baffling.',
          internalMechanism:
            '`var` attaches bindings to the enclosing function or global `VariableEnvironment`, skips `{}` block fences, initializes to `undefined` up front, and allows silent duplicate names.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Explain why `var` ignores `{}` blocks (`if`, `for`) and permits duplicate declarations.',
            'Migrate legacy `var` code safely without breaking outer reads.',
          ],
          thingsToNotice: [
            {
              title: 'Classic global `var` pollutes `window`',
              detail: 'Top-level `let`/`const` never attach onto `window` in browsers.',
            },
          ],
          commonMistakes: [
            {
              title: 'Accidental `var` collision inside an `if` branch',
              brokenCode: `var id = 1;\nif (true) { var id = 2; }`,
              explanation: 'Both declarations mutate the exact same outer slot.',
              fix: 'Use block-scoped `const`/`let` cleanly everywhere.',
            },
          ],
          challengeIds: [],
        },
        // EXISTING WEEK 1 TOPIC #6 (ID 'week-1/var-let-const' PRESERVED!)
        VAR_LET_CONST_TOPIC,
      ],
    },
    {
      id: 'js-data-types',
      code: 'Group 05',
      title: 'Core Data Types, Strings, Numbers & Conversions',
      description:
        'Master dynamic typing, immutable strings, template literals, IEEE-754 floats, `NaN`, `Math`, `BigInt`, `undefined` vs. `null`, `Symbol`, and truthy/falsy rules.',
      topics: [
        {
          id: 'js-types/dynamic-typing-and-typeof',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'dynamic-typing-and-typeof',
          title: 'What Is a Data Type? Dynamic Typing & `typeof` Quirks',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-variables/let-and-const'],
          publicationStatus: 'available',
          concepts: ['7 Primitives vs Object', 'Dynamic Typing', 'typeof null Bug', 'Array.isArray'],
          shortProblem:
            'Trusting `typeof x === "object"` alone crashes on `null` and fails to tell plain objects apart from arrays.',
          internalMechanism:
            'Values carry runtime types across 7 primitives and 1 `object` family; combine `x === null` and `Array.isArray(x)` ahead of `typeof` checks.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'List ECMAScript’s 7 primitives alongside reference Objects.',
            'Handle `typeof null === "object"` and array detection accurately.',
          ],
          thingsToNotice: [
            {
              title: '`typeof fn === "function"` exception',
              detail: 'Callable objects reliably report `"function"` under `typeof`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Letting `null` pass `typeof val === "object"` checks',
              brokenCode: `if (typeof data === "object") Object.keys(data);`,
              explanation: 'Throws `TypeError` when `data === null`.',
              fix: 'Add `data !== null && typeof data === "object"`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/string-basics-immutability',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'string-basics-immutability',
          title: 'Strings: Quotes, Escaping, Indexing, Length & Immutability',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/dynamic-typing-and-typeof'],
          publicationStatus: 'available',
          concepts: ['Zero-Indexed Chars', '.length Property', 'Immutability', '.at(-1)', 'Escapes'],
          shortProblem:
            'Calling `.toUpperCase()` without saving its return value or writing `str[-1]` confuses beginners expecting strings to act like editable arrays.',
          internalMechanism:
            'Strings are immutable UTF-16 primitive sequences: methods allocate new strings without modifying originals, and `.at(-1)` reads cleanly from the right.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Read `.length` without `()` and index cleanly with `[0]` and `.at(-1)`.',
            'Explain string immutability and escape quotes/newlines properly.',
          ],
          thingsToNotice: [
            {
              title: 'Never ignore return values of string methods',
              detail: 'Always store or return `str.trim()`—in-place edits never happen.',
            },
          ],
          commonMistakes: [
            {
              title: 'Calling `name.toUpperCase()` without saving or returning it',
              brokenCode: `const s = "hi";\ns.toUpperCase();\nconsole.log(s);`,
              explanation: 'Leaves `s` unchanged as `"hi"`.',
              fix: 'Assign `const loud = s.toUpperCase();`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/template-literals',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'template-literals',
          title: 'Template Literals, Interpolation & Multi-Line Strings',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/string-basics-immutability'],
          publicationStatus: 'available',
          concepts: ['Backticks `` ` ``', '${expr} Interpolation', 'Multi-line Strings'],
          shortProblem:
            'Gluing strings with `+` causes missing spaces and `"Total: " + 10 + 5 === "Total: 105"` concatenation traps.',
          internalMechanism:
            'Backtick literals evaluate every `${expression}` independently before assembling surrounding static text segments.',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'Build formatted dynamic strings cleanly with backticks and `${...}`.',
            'Preserve exact line layout when using multi-line strings.',
          ],
          thingsToNotice: [
            {
              title: 'Outer delimiter MUST be backticks',
              detail: 'Single/double quotes print literal `${...}` text.',
            },
          ],
          commonMistakes: [
            {
              title: 'Writing `${name}` inside double quotes',
              brokenCode: `console.log("Hi \${name}");`,
              explanation: 'Double quotes do not parse interpolation placeholders.',
              fix: 'Wrap with backticks `` `Hi ${name}` ``.',
            },
          ],
          challengeIds: ['ch-js-template-badge'],
        },
        {
          id: 'js-types/string-search-and-slice',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'string-search-and-slice',
          title: 'Searching & Extracting Strings (`includes`, `indexOf`, `slice`)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/string-basics-immutability'],
          publicationStatus: 'available',
          concepts: ['.includes / startsWith / endsWith', '.indexOf 0-Trap', '.slice(start, end)'],
          shortProblem:
            'Using `if (str.indexOf(...))` breaks silently when matches start at position `0` (falsy!) or miss (`-1`, truthy!).',
          internalMechanism:
            'Boolean search helpers eliminate `-1` guesswork, while half-open `.slice(start, end)` extracts `[start, end)` non-destructively with negative tail support.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Choose `.includes()`, `.startsWith()`, and `.endsWith()` over truthiness checks on `.indexOf()`.',
            'Slice positive and negative character intervals accurately.',
          ],
          thingsToNotice: [
            {
              title: 'Lowercase both sides for search',
              detail: '`.includes()` is strictly case-sensitive by default.',
            },
          ],
          commonMistakes: [
            {
              title: 'Evaluating `if (str.indexOf("prefix"))` directly as boolean',
              brokenCode: `if (url.indexOf("https")) {}`,
              explanation: 'Position `0` is falsy in JS `if`, rejecting valid matches at index 0.',
              fix: 'Switch cleanly to `url.startsWith("https")`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/string-transform-split',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'string-transform-split',
          title: 'Formatting Strings (`trim`, Case Conversion, `replace`, `split`)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/string-search-and-slice'],
          publicationStatus: 'available',
          concepts: ['.trim()', '.replaceAll()', '.split() & .join()', '.padStart()'],
          shortProblem:
            'Plain `.replace(" ", "-")` only updates the FIRST space in a title, and calling `.trim()` alone loses edits silently.',
          internalMechanism:
            'Chaining immutable transforms (`.trim().toLowerCase().replaceAll()` or `.split().filter().join()`) builds clean normalized outputs reliably.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Normalize messy user input with `.trim()` and `.toLowerCase()`.',
            'Distinguish first-match `.replace()` from global `.replaceAll()`, and split/join arrays cleanly.',
          ],
          thingsToNotice: [
            {
              title: 'Watch multiple consecutive spaces',
              detail: '`.split(" ").filter(Boolean).join("-")` collapses extra space runs effortlessly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assuming `.replace(" ", "-")` modifies every space',
              brokenCode: `"a b c".replace(" ", "-"); // "a-b c"`,
              explanation: 'String pattern `.replace()` stops after the first match.',
              fix: 'Use `.replaceAll(" ", "-")` (ES2021).',
            },
          ],
          challengeIds: ['ch-js-string-slug'],
        },
        {
          id: 'js-types/number-and-precision',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'number-and-precision',
          title: 'Numbers: Integers, Floats & IEEE-754 Floating-Point Precision',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/dynamic-typing-and-typeof'],
          publicationStatus: 'available',
          concepts: ['IEEE-754 binary64', '0.1 + 0.2 Drift', 'MAX_SAFE_INTEGER', 'Numeric Separators _'],
          shortProblem:
            'Checking `0.1 + 0.2 === 0.3` returns `false`, and oversized 19-digit numeric IDs silently round their trailing digits.',
          internalMechanism:
            'All regular JS numbers share IEEE-754 64-bit binary floating point, trading exact base-10 fraction storage and >53-bit integer resolution for fast universal hardware execution.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Explain why binary floating point produces `0.30000000000000004` without thinking JS math is broken.',
            'Handle currency safely via integer cents/paise or scaled rounding, and spot `MAX_SAFE_INTEGER`.',
          ],
          thingsToNotice: [
            {
              title: 'Readable numeric separators',
              detail: '`1_000_000` equals `1000000` with zero runtime overhead.',
            },
          ],
          commonMistakes: [
            {
              title: 'Strict `===` equality on unrounded float sums',
              brokenCode: `if (0.1 + 0.2 === 0.3) {}`,
              explanation: 'Binary rounding tail makes direct `===` false.',
              fix: 'Compare `Math.abs(actual - expected) < 1e-10` or sum integer cents.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/nan-infinity-and-parsing',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'nan-infinity-and-parsing',
          title: '`NaN`, `Infinity`, Parsing (`Number()`, `parseInt`) & Type Guards',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/number-and-precision'],
          publicationStatus: 'available',
          concepts: ['NaN Self-Inequality', 'Number.isNaN', 'Number.isFinite', 'Number() vs parseInt'],
          shortProblem:
            'Checking `val === NaN` never triggers, global `isNaN("hi")` misbehaves via coercion, and `Number("")` turns empty inputs into `0`.',
          internalMechanism:
            'IEEE-754 `NaN` evaluates `!==` itself everywhere; `Number.isNaN()` and `Number.isFinite()` validate strict numeric integrity without implicit coercion.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Validate numbers safely with `Number.isFinite()` and `Number.isNaN()`.',
            'Choose strict `Number()` (plus empty-string guard) vs unit-prefix `parseInt(str, 10)`.',
          ],
          thingsToNotice: [
            {
              title: 'Empty/whitespace strings coerce to `0` under `Number()`',
              detail: 'Always test `input.trim() !== ""` before parsing form text.',
            },
          ],
          commonMistakes: [
            {
              title: 'Checking `value === NaN` directly',
              brokenCode: `if (qty === NaN) return 0;`,
              explanation: '`NaN === NaN` is ALWAYS `false`.',
              fix: 'Use `Number.isNaN(qty)` cleanly.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/math-rounding-random',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'math-rounding-random',
          title: 'The `Math` Object, Rounding Methods & Random Numbers',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/number-and-precision'],
          publicationStatus: 'available',
          concepts: ['floor / ceil / round / trunc', 'Math.min / max Clamping', 'Uniform Random Range'],
          shortProblem:
            'Confusing `.toFixed(2)` strings with numeric values, mixing `Math.floor` vs `Math.trunc` on negatives, and skewing `Math.random()` with `Math.round`.',
          internalMechanism:
            '`Math` provides stateless numeric rounding, clamping, and uniform `[0, 1)` generation; integer scaling (`Math.round(n * 100) / 100`) keeps calculations numeric.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Pick `floor`, `ceil`, `round`, and `trunc` accurately (including negative inputs).',
            'Generate unbiased random integers and clamp bounds cleanly.',
          ],
          thingsToNotice: [
            {
              title: '`.toFixed()` returns `"string"`!',
              detail: 'Never add numbers to `.toFixed()` output directly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Returning `.toFixed(2)` from math functions',
              brokenCode: `return (price * 1.1).toFixed(2);`,
              explanation: 'Subsequent `+ 10` performs string concatenation instead of addition.',
              fix: 'Return `Math.round((price * 1.1 + Number.EPSILON) * 100) / 100`.',
            },
          ],
          challengeIds: ['ch-js-currency-round'],
        },
        {
          id: 'js-types/bigint',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'bigint',
          title: '`BigInt`: Arbitrary-Precision Integers, Rules & Limitations',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/number-and-precision'],
          publicationStatus: 'available',
          concepts: ['BigInt Literals 10n', 'Integer Truncation', 'No Mixed Math', 'JSON Serialization'],
          shortProblem:
            'Handling 64-bit IDs or large integer cryptography fails quietly under `Number`, yet `BigInt` throws if mixed carelessly with floats or JSON.',
          internalMechanism:
            '`BigInt` stores whole integers of unlimited length without rounding; ECMAScript forbids implicit mixing with IEEE-754 numbers and `JSON.stringify` requires `.toString()`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Create `BigInt` literals from strings safely when exceeding `MAX_SAFE_INTEGER`.',
            'Predict truncating division and enforce explicit `BigInt`/`Number` boundaries.',
          ],
          thingsToNotice: [
            {
              title: '`JSON.stringify` rejects raw `BigInt`',
              detail: 'Convert BigInt IDs using `.toString()` before JSON serialization.',
            },
          ],
          commonMistakes: [
            {
              title: 'Adding `BigInt` directly to a regular `Number`',
              brokenCode: `const total = 100n + 1;`,
              explanation: 'Mixing `bigint` and `number` in math throws `TypeError`.',
              fix: 'Keep both operands `BigInt` (`100n + 1n`).',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/boolean-fundamentals',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'boolean-fundamentals',
          title: 'Booleans: `true`, `false` & Logical Expressions',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/dynamic-typing-and-typeof'],
          publicationStatus: 'available',
          concepts: ['true / false', 'Direct Boolean Return', 'String Flag Trap'],
          shortProblem:
            'Verbose `if (cond) return true; else return false;` clutter and mistaking stored `"false"` strings for boolean `false` cause subtle state bugs.',
          internalMechanism:
            'Comparison expressions natively yield primitive `true`/`false`; test `"true"` explicitly when reading boolean flags serialized as text.',
          labKind: null,
          estimatedMinutes: 7,
          learningObjectives: [
            'Write direct boolean expressions without redundant `if` wrappers.',
            'Guard text flags (`raw === "true"`) safely instead of `Boolean("false")`.',
          ],
          thingsToNotice: [
            {
              title: 'Never wrap booleans in `new Boolean()`',
              detail: '`new Boolean(false)` creates a truthy object!',
            },
          ],
          commonMistakes: [
            {
              title: 'Testing `"false"` text as a truthy/falsy switch directly',
              brokenCode: `if ("false") console.log("Enabled!");`,
              explanation: 'Non-empty string `"false"` evaluates truthy.',
              fix: 'Check `stored === "true"`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/undefined-vs-null',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'undefined-vs-null',
          title: '`undefined` vs. `null`: Missing Values vs. Intentional Absence',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/dynamic-typing-and-typeof'],
          publicationStatus: 'available',
          concepts: ['undefined Defaults', 'Intentional null', 'Default Param Limit', 'JSON Keys'],
          shortProblem:
            'Conflating `undefined` and `null` breaks API updates, default parameters (which ignore `null`!), and strict equality assertions.',
          internalMechanism:
            'ECMAScript produces `undefined` for missing slots/omitted args/void returns, whereas developers assign `null` explicitly; `null == undefined` is `true` while `===` is `false`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Identify all 4 natural producers of `undefined` vs intentional `null`.',
            'Predict default parameter behavior (`null` bypasses `= default`) and `JSON.stringify` omissions.',
          ],
          thingsToNotice: [
            {
              title: '`??` catches both `null` and `undefined`',
              detail: 'Function default params catch `undefined` only.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting `function f(city = "Delhi")` to replace incoming API `null`',
              brokenCode: `f(null); // city remains null!`,
              explanation: 'Default parameters fire exclusively for `=== undefined`.',
              fix: 'Apply `city ?? "Delhi"` when API responses send `null`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/symbols-fundamentals',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'symbols-fundamentals',
          title: '`Symbol`: Guaranteed Unique Keys & Well-Known Symbols',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/dynamic-typing-and-typeof'],
          publicationStatus: 'available',
          concepts: ['Unique Tokens', 'Computed [sym]', 'Non-Enumerable Keys', 'Well-Known Symbols'],
          shortProblem:
            'Attaching library metadata using plain string keys collides with caller properties and pollutes `Object.keys()` or JSON serialization.',
          internalMechanism:
            '`Symbol()` allocates guaranteed-unique primitive tokens skipped by `Object.keys()`, `for...in`, and `JSON.stringify()`, while bracket syntax `[sym]` reads/writes them.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Create unique Symbol metadata keys safely using bracket notation `[sym]`.',
            'Distinguish `Symbol()` local tokens, `Symbol.for()`, and well-known protocol hooks.',
          ],
          thingsToNotice: [
            {
              title: 'Collision-safe, not secret security',
              detail: '`Object.getOwnPropertySymbols(obj)` can still inspect Symbol keys.',
            },
          ],
          commonMistakes: [
            {
              title: 'Accessing a Symbol property using dot notation (`obj.mySym`)',
              brokenCode: `const k = Symbol("id");\nconst o = { [k]: 1 };\nconsole.log(o.k); // undefined!`,
              explanation: 'Dot syntax searches literal string key `"k"`.',
              fix: 'Always index Symbols with brackets: `o[k]`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-types/type-conversion-truthy-falsy',
          weekSlug: 'js-types',
          moduleId: 'js-data-types',
          slug: 'type-conversion-truthy-falsy',
          title: 'Explicit Conversion, Implicit Coercion & Truthy/Falsy Rules',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: [
            'js-types/boolean-fundamentals',
            'js-types/undefined-vs-null',
            'js-types/number-and-precision',
          ],
          publicationStatus: 'available',
          concepts: ['8 Falsy Values', 'Empty Array Truthiness', 'Number("") === 0 Trap', '+ vs - Coercion'],
          shortProblem:
            'Naive `if (!val)` checks drop valid `0` inputs, `if (items)` passes on empty `[]`, and `Number("")` quietly produces `0`.',
          internalMechanism:
            'Only `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, and `NaN` are falsy—every object (`[]`, `{}`) and non-empty string (`"0"`, `"false"`) is truthy.',
          labKind: null,
          estimatedMinutes: 12,
          learningObjectives: [
            'Recite all 8 falsy values and explain why `[]`, `{}`, and `"0"` are truthy.',
            'Guard blank strings and booleans explicitly before converting form inputs with `Number()`.',
          ],
          thingsToNotice: [
            {
              title: 'Use explicit guards instead of loose truthiness for numbers',
              detail: 'Write `val === null || val === undefined` when `0` is valid.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using `if (!count)` when zero `0` is a real numeric input',
              brokenCode: `if (!count) return "Missing";`,
              explanation: '`!0` is `true`, erasing valid `0` counts.',
              fix: 'Check `count === null || count === undefined` (or `typeof count !== "number"`).',
            },
          ],
          challengeIds: ['ch-js-coerce-truthy'],
        },
      ],
    },
  ],
};
