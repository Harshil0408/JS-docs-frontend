import type { TopicContentBundle } from '@/content/types';
import { jsTypesStringsQuestions } from '@/content/js-types/questions-strings';

export const JS_TYPES_STRINGS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-types/dynamic-typing-and-typeof',
    guide: {
      sectionHeadings: {
        intro: 'Why Values Carry Types in JavaScript Instead of Variables',
        internals: 'The 7 Primitives vs Objects + Reliable `typeof` Patterns',
      },
      officialDefinition: {
        definition:
          'ECMAScript defines 8 built-in types: 7 **primitive** types (`string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`) plus `object`. JavaScript is **dynamically typed**, meaning variable bindings can hold values of any type over time while the values themselves determine runtime behavior.',
        simpleExplanation:
          'Variables in JS don’t carry fixed labels like "Numbers Only" (`let x = 5; x = "hello"` works freely). Instead, JS inspects whatever value currently sits inside the variable at runtime.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Primitive Value',
          explanation:
            'An immutable, single value (`"hi"`, `42`, `true`, `null`, `undefined`, `10n`, `Symbol()`). Cannot carry custom fields and copies independently on assignment.',
        },
        {
          term: 'Object Type',
          explanation:
            'Structured mutable collections (plain `{}` objects, `[]` arrays, `function`s, `Date`, `Map`, `Set`) stored and passed via references.',
        },
        {
          term: 'typeof Operator',
          explanation:
            'Returns a lowercase type label string (`"string"`, `"number"`, `"boolean"`, `"undefined"`, `"function"`, `"bigint"`, `"symbol"`, `"object"`). Watch out: `typeof null === "object"`!',
        },
      ],
      basicSyntax: {
        title: 'Checking Types Safely With `typeof`, `=== null`, and `Array.isArray()`',
        code: `console.log(typeof "hi", typeof 42, typeof true);
console.log(typeof (() => {}), typeof Symbol());

// Safe runtime checks for typeof's two famous blind spots:
const empty = null;
const tags = ["js", "css"];
console.log(empty === null, Array.isArray(tags));`,
        output: 'string number boolean\nfunction symbol\ntrue true',
        parts: [
          { token: 'typeof x', meaning: 'Checks primitive types + `"function"` cleanly.' },
          { token: 'x === null', meaning: 'Mandatory because legacy `typeof null` misleadingly returns `"object"`!' },
          { token: 'Array.isArray(x)', meaning: 'Distinguishes arrays cleanly from plain `{}` objects (both yield `typeof === "object"`).' },
        ],
      },
      problemSolved:
        'Because forms, URLs, and APIs can deliver unexpected types—and because calling `.toUpperCase()` on `42` or `null` immediately crashes—knowing JS’s exact type family and `typeof` quirks prevents runtime crashes.',
      understanding: [
        '**Historical quirk you must know:** In 1995 JS tagged objects with bit prefix `000`, and `null` was all zeros—so `typeof null` returned `"object"`. Changing it later would have broken existing websites, so ECMAScript kept `"object"` forever. Always test `value === null` explicitly!',
        '**Why Arrays return `"object"`:** Arrays, Dates, RegExps, and Maps are specialized objects underneath, so `typeof []` returns `"object"`. Use `Array.isArray(value)` every time.',
      ],
      howItWorks: [
        '`typeof` safely evaluates even undeclared global identifiers without throwing (`typeof maybeUndefinedGlobal === "undefined"`), making feature detection clean across runtimes.',
      ],
      practicalExamples: [
        {
          title: 'Writing a safe runtime helper `describeValueType(v)`',
          level: 'practical',
          context:
            'Combine `=== null`, `Array.isArray`, and `typeof` cleanly for reliable guards.',
          code: `function describeType(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

console.log(describeType(null), describeType([1, 2]), describeType("ok"), describeType(10));`,
          output: 'null array string number',
          explanation:
            'Checking `=== null` and `Array.isArray()` BEFORE `typeof` gives 100% accurate runtime branching.',
        },
      ],
      commonMistakes: [
        {
          title: 'Trusting `if (typeof x === "object")` without rejecting `null`',
          brokenCode: `function readKeyCount(obj) {
  if (typeof obj === "object") {
    return Object.keys(obj).length; // Crashes if obj is null!
  }
  return 0;
}
readKeyCount(null);`,
          errorMessage: 'TypeError: Cannot convert undefined or null to object',
          explanation:
            '`typeof null === "object"` returns `true`, letting `null` enter `Object.keys(null)`.',
          fix: 'Always add `obj !== null && typeof obj === "object"`.',
          fixedCode: `function readKeyCount(obj) {
  if (obj !== null && typeof obj === "object") {
    return Object.keys(obj).length;
  }
  return 0;
}`,
          whyFixWorks: 'Explicitly ruling out `null` guarantees `obj` is safe to inspect.',
        },
      ],
      thingsWorthRemembering: [
        'ECMAScript has 7 primitives + 1 Object family (`{}` objects, `[]` arrays, `function`s).',
        'Check `val === null` for `null` and `Array.isArray(val)` for arrays—never rely on `typeof` alone for them.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: JavaScript Data Types and Data Structures',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures',
          source: 'MDN',
          note: 'Official breakdown of all 8 ECMAScript types.',
        },
        {
          label: 'MDN: typeof operator',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof',
          source: 'MDN',
          note: 'Complete return table for `typeof`.',
        },
      ],
      relatedTopicIds: [
        'js-types/string-basics-immutability',
        'js-types/undefined-vs-null',
      ],
    },
    questions: jsTypesStringsQuestions.filter((q) =>
      q.topicId === 'js-types/dynamic-typing-and-typeof'
    ),
  },

  {
    topicId: 'js-types/string-basics-immutability',
    guide: {
      sectionHeadings: {
        intro: 'Working With Text Strings, Character Indexing & Why Strings Never Mutate',
        internals: 'Immutable Primitive Strings, Quote Escapes & `.at(-1)`',
      },
      officialDefinition: {
        definition:
          'A JavaScript `string` is an immutable, zero-indexed primitive sequence of 16-bit UTF-16 code units enclosed in single quotes (`\'`), double quotes (`"`), or backticks (`` ` ``).',
        simpleExplanation:
          'Strings hold readable text like names and URLs. Because strings are **immutable**, methods never alter characters inside an existing string—they always hand back a brand-new string.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Immutability',
          explanation:
            'Once `"hello"` exists, its letters cannot be overwritten (`str[0] = "H"` does nothing / fails in strict mode). You always create a new string and save or return it.',
        },
        {
          term: 'Zero-Based Index',
          explanation:
            'First character sits at position `0` (`"Hi"[0] === "H"`), last sits at `str.length - 1` (or cleanly `str.at(-1)`).',
        },
        {
          term: 'Escape Sequence (`\\`)',
          explanation:
            'Backslash markers encoding newlines (`\\n`), literal quotes (`\\"` / `\\\'`), tabs (`\\t`), or literal backslashes (`\\\\`).',
        },
      ],
      basicSyntax: {
        title: 'Creating, Inspecting & Escaping Strings',
        code: `const brand = "Mastery";
console.log(brand.length, brand[0], brand.at(-1)); // 7 "M" "y"

const note = 'It\\'s ready\\nLine 2'; // Backslash escapes quote & newline
console.log(note);`,
        output: "7 'M' 'y'\nIt's ready\nLine 2",
        parts: [
          { token: '.length', meaning: 'Numeric property (NO `()` parentheses!) returning character length.' },
          { token: 'brand[0] / .at(-1)', meaning: 'Read first character (`0`) or last character (`.at(-1)`).' },
          { token: "\\n / \\'", meaning: 'Escape sequences inside normal quotes.' },
        ],
      },
      problemSolved:
        'Almost every first bug involving strings comes from one rule: calling `str.trim()` or `str.toUpperCase()` without storing the return value, then wondering why `str` still prints lowercase spaces.',
      understanding: [
        '**1. Choose consistent quotes (`"` or `\'`), and use opposing quotes inside:** `"It\'s simple"` needs zero backslashes compared with `\'It\\\'s simple\'`.',
        '**2. Read `.length` without parentheses:** Writing `name.length()` throws `TypeError: name.length is not a function` because `.length` is a data property, not a method!',
        '**3. Capture every string transformation:** Think `name = name.trim();` or `const upper = name.toUpperCase();`. Methods NEVER edit the variable you called them on.',
      ],
      howItWorks: [
        'Internally ECMAScript represents string characters as UTF-16 code units. For ASCII characters (`A-Z`, `0-9`), `.length` equals visible character count cleanly; note certain emojis (`"😀".length === 2`) occupy two 16-bit surrogate units!',
      ],
      practicalExamples: [
        {
          title: 'Returning a new uppercase value instead of attempting in-place edit',
          level: 'syntax',
          context:
            'Notice how immutable transformations store or return the new result string.',
          code: `const rawCode = "  ab-12 ";
const cleaned = rawCode.trim().toUpperCase();

console.log("Original stays intact:", JSON.stringify(rawCode));
console.log("Cleaned new string:", cleaned, "Last char:", cleaned.at(-1));`,
          output: 'Original stays intact: "  ab-12 "\nCleaned new string: AB-12 Last char: 2',
          explanation:
            '`rawCode` stays untouched while `cleaned` captures the newly returned transformed string.',
        },
      ],
      commonMistakes: [
        {
          title: 'Writing `str.length()` with parentheses or `str[-1]` for the last letter',
          brokenCode: `const title = "Basics";
console.log(title[-1]);       // undefined!
// console.log(title.length()); // TypeError!`,
          errorMessage: 'TypeError: title.length is not a function',
          explanation:
            '`.length` is a numeric property (no `()`), and bracket `[-1]` reads missing key `"-1"` instead of the final character.',
          fix: 'Read `title.length` without `()` and use `title.at(-1)` (or `title[title.length - 1]`).',
          fixedCode: `const title = "Basics";
console.log(title.length, title.at(-1)); // 6 "s"`,
          whyFixWorks: '`.at(-1)` cleanly supports negative offsets backward from string length.',
        },
      ],
      thingsWorthRemembering: [
        'Strings are immutable—always assign or return the result of string methods.',
        'Read `.length` WITHOUT `()`, and use `.at(-1)` for the last character.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: String Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String',
          source: 'MDN',
          note: 'Complete catalog of string properties and methods.',
        },
      ],
      relatedTopicIds: [
        'js-types/template-literals',
        'js-types/string-search-and-slice',
      ],
    },
    questions: jsTypesStringsQuestions.filter((q) =>
      q.topicId === 'js-types/string-basics-immutability'
    ),
  },

  {
    topicId: 'js-types/template-literals',
    guide: {
      sectionHeadings: {
        intro: 'Replacing Ugly Quote-Plus Chains With Backtick Template Literals',
        internals: '`${expression}` Evaluation & Multi-Line Strings',
      },
      officialDefinition: {
        definition:
          'Template literals (introduced in ES2015) are string literals delimited by backticks (`` ` ``) supporting multi-line text directly and embedded JavaScript expression interpolation via `${expression}` placeholders.',
        simpleExplanation:
          'Instead of gluing variables with brittle `"Hi " + first + " " + last + "!"` and worrying about missing spaces, backticks let you drop any expression directly inside `${...}`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Backtick (`` ` ``)',
          explanation:
            'Quote character located next to `1` / below `Esc` on standard keyboards; unlocks template interpolation.',
        },
        {
          term: 'Interpolation (`${expr}`)',
          explanation:
            'Evaluates any JavaScript expression inside `${...}`, converts its result to a string, and embeds it cleanly in place.',
        },
      ],
      basicSyntax: {
        title: 'Template Literal Syntax Breakdown',
        code: `const name = "Asha";
const items = 3;
const badge = \`User: \${name} (\${items > 1 ? items + " items" : "1 item"})\`;`,
        output: 'User: Asha (3 items)',
        parts: [
          { token: '`...`', meaning: 'Outer backticks REQUIRED—double or single quotes ignore `${...}`!' },
          { token: '${items > 1 ? ...}', meaning: 'Accepts any expression (variables, math, ternary, calls), never statements like `if`.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Wrap the whole string in backticks `` ` `` rather than `"` or `\'`.',
          'Use `\\n` (or a line break inside backticks) carefully without adding unintended indentation spaces.',
        ],
        newSyntax: ['`Line 1 ${varA}\\nLine 2 ${varB}`'],
        starterExplanation:
          'The challenge starter receives customer name, count, and total rupees cleanly as parameters—assemble one multi-line backtick string and return it.',
        expectedTask: 'Build an exact formatted multi-line notification string using template interpolation.',
      },
      problemSolved:
        'Concatenating text and numbers with `+` introduces two chronic bugs: forgotten spaces (`"Hi" + name` -> `"HiAsha"`) and accidental string conversion swallowing arithmetic (`"Sum: " + 10 + 5` -> `"Sum: 105"`!). Template literals solve both.',
      understanding: [
        'Because each `${...}` evaluates independently before merging into text, arithmetic inside `${10 + 5}` evaluates to `15` cleanly—never `"105"`.',
        'Watch multi-line indentation: pressing `Enter` inside a backtick block nested 4 spaces inside a function adds those 4 leading spaces directly into the string! When strict exact lines matter, either un-indent line 2 or write `\\n` explicitly on one line.',
      ],
      howItWorks: [
        'At runtime the JS engine evaluates each `${...}` left-to-right, converts non-string expression results via internal `ToString`, and concatenates static chunks and interpolated segments cleanly.',
      ],
      practicalExamples: [
        {
          title: 'Avoiding `+` concatenation precedence bugs with `${...}`',
          level: 'syntax',
          context:
            'Compare broken `"Sum: " + a + b` concatenation against clean `${a + b}`.',
          code: `const a = 10;
const b = 5;

console.log("Buggy + chain:", "Sum: " + a + b); // "Sum: 105"!
console.log("Clean template:", \`Sum: \${a + b}\`); // "Sum: 15"`,
          output: 'Buggy + chain: Sum: 105\nClean template: Sum: 15',
          explanation:
            'Separating expression `${a + b}` ensures addition executes mathematically BEFORE converting `15` into string output.',
        },
      ],
      commonMistakes: [
        {
          title: 'Writing `${...}` inside double or single quotes instead of backticks',
          brokenCode: `const role = "Admin";
console.log("Access: \${role}"); // Prints literal \${role}!`,
          explanation:
            'Normal quotes never inspect `${...}`—only backticks activate template placeholders.',
          fix: 'Switch `"..."` to backticks `` `...` ``.',
          fixedCode: `const role = "Admin";
console.log(\`Access: \${role}\`);`,
          whyFixWorks: 'Backticks tell the parser to treat `${role}` as an expression placeholder.',
        },
      ],
      thingsWorthRemembering: [
        'Use backticks (`` ` ``) whenever embedding variables or expressions into text.',
        'Any expression (`a + b`, ternary `? :`, function calls) fits inside `${...}`.',
        'Watch leading indentation spaces when spreading backtick strings across source lines.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Template literals (Template strings)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals',
          source: 'MDN',
          note: 'Complete syntax guide including multi-line and tagged templates.',
        },
      ],
      relatedTopicIds: [
        'js-types/string-basics-immutability',
        'js-types/string-search-and-slice',
      ],
    },
    questions: jsTypesStringsQuestions.filter((q) =>
      q.topicId === 'js-types/template-literals'
    ),
  },

  {
    topicId: 'js-types/string-search-and-slice',
    guide: {
      sectionHeadings: {
        intro: 'Finding Substrings and Extracting Clean Slices Without Mutating Strings',
        internals: 'includes / startsWith / endsWith / indexOf & Half-Open `.slice(start, end)`',
      },
      officialDefinition: {
        definition:
          'Modern JavaScript inspects strings with boolean checks (`.includes()`, `.startsWith()`, `.endsWith()`), locates positions via `.indexOf()` / `.lastIndexOf()`, and extracts new substrings cleanly with half-open `.slice(start, end)`.',
        simpleExplanation:
          'Ask boolean questions with `.includes()`, check prefixes/suffixes with `.startsWith()`/`.endsWith()`, and carve slices using `.slice(start, end)` (which handles negative end offsets like `.slice(-4)` effortlessly).',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`.includes()` / `.startsWith()` / `.endsWith()`',
          explanation:
            'Case-sensitive boolean helpers (`true`/`false`) for substring checks without dealing with `-1` magic numbers.',
        },
        {
          term: '`.indexOf()` (`-1` when missing)',
          explanation:
            'Returns 0-based position of first match, or `-1` if missing. NEVER write `if (s.indexOf(x))` because index `0` is falsy and `-1` is truthy!',
        },
        {
          term: 'Half-Open Slice `[start, end)`',
          explanation:
            '`str.slice(start, end)` includes `start` and stops right BEFORE `end`. Length = `end - start`.',
        },
      ],
      basicSyntax: {
        title: 'Searching & Slicing Methods at a Glance',
        code: `const file = "report-2026.pdf";
console.log(file.startsWith("report"), file.endsWith(".pdf")); // true true
console.log(file.slice(0, 6), file.slice(-4));                // "report" ".pdf"`,
        output: 'true true\nreport .pdf',
        parts: [
          { token: '.startsWith("report")', meaning: 'Clean prefix check—always safer than checking `indexOf === 0`.' },
          { token: '.slice(0, 6)', meaning: 'Extracts indexes `0..5` (count = 6 chars), excluding index `6`.' },
          { token: '.slice(-4)', meaning: 'Extracts last 4 characters cleanly (extension `.pdf`).' },
        ],
      },
      problemSolved:
        'Before ES2015 `.includes()`, everyone tested `str.indexOf("abc") !== -1`—and forgetting `!== -1` silently inverted `0` (found at start!) into false and `-1` (missing!) into true. Knowing modern checks + `.slice()` wipes out those errors permanently.',
      understanding: [
        '**1. Case-sensitivity rule:** `"JavaScript".includes("script")` returns `false`! For user search bars, lowercase both strings first: `title.toLowerCase().includes(query.toLowerCase())`.',
        '**2. Prefer `.slice()` over deprecated `.substr()`:** `.slice(start, end)` never mutates, behaves identically on Strings AND Arrays, and handles negative indexes naturally.',
      ],
      howItWorks: [
        '`.slice(start, end)` maps negative bounds internally to `Math.max(length + idx, 0)`, so `slice(-4)` automatically finds the final 4 positions without verbose `str.length - 4` arithmetic.',
      ],
      practicalExamples: [
        {
          title: 'Case-insensitive filename & search filtering',
          level: 'practical',
          context:
            'Safe extension and keyword checks common in upload forms and search inputs.',
          code: `const query = "hook";
const articleTitle = "React Custom Hooks";

const matchesSearch = articleTitle.toLowerCase().includes(query.trim().toLowerCase());
const slugStart = "blog-post-12".slice(5, 9); // "post"

console.log({ matchesSearch, slugStart });`,
          output: '{ matchesSearch: true, slugStart: "post" }',
          explanation:
            'Lowercasing both title and query handles mixed-case user typing consistently.',
        },
      ],
      commonMistakes: [
        {
          title: 'Putting raw `.indexOf(...)` directly inside `if (...)`',
          brokenCode: `const path = "/dashboard/settings";
if (path.indexOf("/dashboard")) { // Returns 0 -> FALSY!
  console.log("Matched!");
}`,
          explanation:
            'Because `"/dashboard"` starts right at index `0`, `path.indexOf(...)` returns `0`—which `if (0)` treats as false! Worse, a missing path returns `-1` which is truthy!',
          fix: 'Use `.startsWith()`, `.includes()`, or compare `!== -1` explicitly.',
          fixedCode: `const path = "/dashboard/settings";
if (path.startsWith("/dashboard")) {
  console.log("Matched!");
}`,
          whyFixWorks: '`.startsWith()` returns a genuine `boolean` (`true` when found at position 0).',
        },
      ],
      thingsWorthRemembering: [
        'Use `.includes()`, `.startsWith()`, and `.endsWith()` instead of raw `if (str.indexOf(...))`.',
        'Remember `.slice(start, end)` excludes `end`, and negative args count from the end.',
        'Lowercase both sides (`toLowerCase()`) for case-insensitive search.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: String.prototype.slice()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/slice',
          source: 'MDN',
          note: 'Docs for slice indexes and negative offsets.',
        },
        {
          label: 'MDN: String.prototype.includes()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/includes',
          source: 'MDN',
          note: 'Docs for boolean substring checks.',
        },
      ],
      relatedTopicIds: [
        'js-types/string-transform-split',
        'js-types/template-literals',
      ],
    },
    questions: jsTypesStringsQuestions.filter((q) =>
      q.topicId === 'js-types/string-search-and-slice'
    ),
  },

  {
    topicId: 'js-types/string-transform-split',
    guide: {
      sectionHeadings: {
        intro: 'Normalizing Messy User Input With `trim`, Casing, `replaceAll`, and `split`',
        internals: 'Chaining Immutable String Transforms Cleanly',
      },
      officialDefinition: {
        definition:
          'JavaScript cleans and reformats text via `.trim()` / `.trimStart()` / `.trimEnd()`, `.toLowerCase()` / `.toUpperCase()`, `.replace()` / `.replaceAll()`, `.padStart()` / `.padEnd()`, and `.split()` (converting a string into an array of substrings).',
        simpleExplanation:
          'Users type `"  Admin@Mail.com "` with stray spaces and weird capitals. Chaining immutable transforms turns raw text into clean, predictable values ready for storage or URL slugs.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`.trim()`',
          explanation:
            'Strips whitespace (spaces, tabs, newlines) from BOTH start and end—never touching spaces in the middle.',
        },
        {
          term: '`.replace()` vs `.replaceAll()`',
          explanation:
            'With plain strings, `.replace("a", "b")` swaps ONLY the FIRST match; `.replaceAll("a", "b")` (ES2021) swaps EVERY occurrence.',
        },
        {
          term: '`.split(separator)`',
          explanation:
            'Splits a string at each `separator` and returns an Array of pieces—pair with `.join(glue)` to rebuild formatted text.',
        },
      ],
      basicSyntax: {
        title: 'Common Normalization Pipeline Syntax',
        code: `const dirty = "  Hello World  ";
const clean = dirty.trim().toLowerCase().replaceAll(" ", "-");
console.log(clean, "9".padStart(2, "0")); // "hello-world" "09"`,
        output: 'hello-world 09',
        parts: [
          { token: '.trim()', meaning: 'Removes leading & trailing spaces (`"Hello World"`).' },
          { token: '.toLowerCase()', meaning: 'Standardizes case (`"hello world"`).' },
          { token: '.replaceAll(" ", "-")', meaning: 'Replaces ALL spaces cleanly (`"hello-world"`).' },
          { token: '.padStart(2, "0")', meaning: 'Pads left up to length `2` (`"09"`).' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Remember `.replace(" ", "-")` only changes the FIRST space—use `.replaceAll` or `.split(" ").filter(Boolean).join("-")` when multiple consecutive spaces can appear.',
        ],
        newSyntax: ['rawTitle.trim().toLowerCase()', '.split(" ").filter((w) => w.length > 0).join("-")'],
        starterExplanation:
          'When transforming strings with repeated internal spaces like `"React   Hooks"`, `.split(" ")` produces empty `""` tokens between extra spaces—filtering `word.length > 0` drops extra blanks before `.join("-")`.',
        expectedTask:
          'Normalize messy casing, outer padding, and variable internal spacing into a clean hyphenated slug.',
      },
      problemSolved:
        'Without input normalization, registering `"asha@dev.io"` and `" Asha@Dev.IO "` creates duplicate accounts or broken search filters. Clean string pipelines normalize messy inputs reliably.',
      understanding: [
        '**Why chaining works nicely:** Since `.trim()` returns a brand-new string, you can immediately invoke `.toLowerCase()` on that returned string (`input.trim().toLowerCase()`), staying crisp and readable.',
        '**Locale awareness note:** For sorting or Unicode languages with accents/special case rules (like Turkish `i`/`İ`), JavaScript also provides `.toLocaleLowerCase()`, though `.toLowerCase()` is standard for technical identifiers, URLs, and emails.',
      ],
      howItWorks: [
        'Each step allocates a new short-lived string in memory; unless processing multi-megabyte files in tight loops, readability beats manual character loops every time.',
      ],
      practicalExamples: [
        {
          title: 'CSV tag cleanup with split + trim + join',
          level: 'practical',
          context:
            'Split comma-separated tags cleanly even with inconsistent spacing.',
          code: `const rawTags = " js , React , next.js ";
const cleanTags = rawTags
  .split(",")
  .map((tag) => tag.trim().toLowerCase());

console.log(cleanTags, cleanTags.join(" / "));`,
          output: '[ "js", "react", "next.js" ] js / react / next.js',
          explanation:
            'Splitting on `","` and calling `.trim()` on each item cleans messy spaces cleanly.',
        },
      ],
      commonMistakes: [
        {
          title: 'Expecting `.replace(" ", "-")` to replace ALL spaces in a sentence',
          brokenCode: `const title = "One Two Three";
console.log(title.replace(" ", "-")); // "One-Two Three"!`,
          explanation:
            'Plain string `.replace()` stops immediately after replacing the very first `" "`.',
          fix: 'Use `.replaceAll(" ", "-")` (or split/filter/join for multiple consecutive spaces).',
          fixedCode: `const title = "One Two Three";
console.log(title.replaceAll(" ", "-")); // "One-Two-Three"`,
          whyFixWorks: '`.replaceAll()` visits every matching occurrence in the string.',
        },
      ],
      thingsWorthRemembering: [
        'Prefer `.replaceAll(str, sub)` over `.replace(str, sub)` when replacing multiple occurrences.',
        'Combine `.trim().toLowerCase()` when normalizing usernames, emails, and search queries.',
        'Pair `.split(sep)` + `.join(glue)` to restructure tokenized text cleanly.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: String.prototype.replaceAll()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll',
          source: 'MDN',
          note: 'Standard multi-occurrence string replacement reference.',
        },
        {
          label: 'MDN: String.prototype.split()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split',
          source: 'MDN',
          note: 'Splitting strings cleanly into arrays.',
        },
      ],
      relatedTopicIds: [
        'js-types/string-search-and-slice',
        'js-arrays/slice-splice-concat-flat',
      ],
    },
    questions: jsTypesStringsQuestions.filter((q) =>
      q.topicId === 'js-types/string-transform-split'
    ),
  },
];
