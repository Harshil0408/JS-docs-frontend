import type { TopicContentBundle } from '@/content/types';
import { FOUNDATIONS_EXTRA_QUESTIONS } from '@/content/foundations-extra-questions';
import { jsSyntaxQuestions } from '@/content/js-syntax/questions';

export const JS_SYNTAX_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-syntax/statements-vs-expressions',
    guide: {
      sectionHeadings: {
        intro: 'Why Knowing Expressions From Statements Stops Syntax Errors Immediately',
        internals: 'How the JavaScript Grammar Tells Action Apart From Value',
      },
      officialDefinition: {
        definition:
          'An expression is any valid code unit that evaluates to a single value (such as `2 + 3`, `"Hi"`, or `score >= 10`), whereas a statement is a complete instruction that performs an action or controls program flow (`let`, `if`, `for`, `return`).',
        simpleExplanation:
          'Quick trick: ask "Can I put this inside `console.log( ... )` or right after `const x = ...`?" If yes, it is an expression producing a value. If JavaScript throws a `SyntaxError`, it is a statement.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Expression',
          explanation:
            'Any piece of code that reduces to a value (`42`, `a + b`, `fn()`, `ok ? "Yes" : "No"`).',
        },
        {
          term: 'Statement',
          explanation:
            'A structural instruction directing execution or declaring bindings (`let x = 1;`, `if (...) {}`, `for (...) {}`, `return x;`).',
        },
        {
          term: 'Expression Statement',
          explanation:
            'An expression executed purely on its own line (`console.log("Hi");` or `count = count + 1;`).',
        },
      ],
      basicSyntax: {
        title: 'Expression vs Statement Anatomy',
        code: `const tax = 18 * 2;          // Statement containing expression (18 * 2 -> 36)
const badge = tax > 20 ? "High" : "Low"; // Expression (? :) supplies value to const`,
        output: 'badge === "High"',
        parts: [
          { token: '18 * 2', meaning: 'Expression: evaluates immediately to `36`.' },
          { token: 'const tax = ...;', meaning: 'Declaration Statement: creates binding `tax` and stores the expression value.' },
          { token: 'tax > 20 ? "High" : "Low"', meaning: 'Conditional (Ternary) Expression: chooses and returns a value, unlike `if/else`.' },
        ],
      },
      problemSolved:
        'Almost every learner eventually tries `const label = if (isAdmin) { "Admin" } else { "User" };` (or inside template `${ if (...) }`) and gets shocked by `SyntaxError`. Knowing that JS strictly divides *value-producing* expressions from *flow-controlling* statements unlocks this instantly.',
      understanding: [
        'Think of expressions like noun phrases ("the sum of 2 and 3") and statements like complete imperative sentences ("Set `total` to the sum of 2 and 3; Check if `total > 5`...").',
        'Because JavaScript expects values on the right side of `=`, inside `console.log(...)`, inside array literals `[...]`, and inside `${...}` template placeholders, ONLY expressions work cleanly in those slots.',
      ],
      howItWorks: [
        'During parsing, JavaScript’s grammar chooses between **StatementList** (top-level or `{}` block instructions) and **Expression** contexts. Putting a keyword statement like `if`, `for`, or `switch` inside an expression slot immediately triggers a parse-time `SyntaxError`.',
      ],
      practicalExamples: [
        {
          title: 'Expressions compose inside other expressions cleanly',
          level: 'syntax',
          context:
            'Because `price * qty` and ternary expressions evaluate to values, they fit directly inside assignments and template strings.',
          code: `const price = 250;
const qty = 3;
const total = price * qty;
const status = total >= 500 ? "Free Delivery" : "Standard Shipping";

console.log(\`Order (\${total}): \${status}\`);`,
          output: 'Order (750): Free Delivery',
          explanation:
            'Inside `${...}`, both `total` and `status` are expressions producing values inserted into the string.',
        },
      ],
      commonMistakes: [
        {
          title: 'Trying to assign an `if / else` statement directly to a variable',
          brokenCode: `const points = 85;
const tier = if (points >= 80) { "Gold" } else { "Silver" };`,
          errorMessage: "SyntaxError: Unexpected token 'if'",
          explanation:
            '`if / else` is a statement that selects which block to run—it does not produce a value on the right side of `=`.',
          fix: 'Use a conditional ternary expression `? :` for simple value selection, or assign inside a `let` variable before the `if` statement.',
          fixedCode: `const points = 85;
const tier = points >= 80 ? "Gold" : "Silver";
console.log(tier);`,
          whyFixWorks: 'Ternary `? :` IS an expression: it evaluates the condition and returns `"Gold"` cleanly to `tier`.',
        },
      ],
      thingsWorthRemembering: [
        'Expressions produce values; statements execute instructions or control flow.',
        'Slots like `const x = ___`, `console.log(___)`, and `` `${___}` `` strictly require expressions.',
        'Use ternary (`cond ? a : b`) instead of `if/else` when an expression value is required.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Expressions and Operators',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Expressions_and_operators',
          source: 'MDN',
          note: 'Complete catalog of JavaScript expressions vs statements.',
        },
      ],
      relatedTopicIds: [
        'js-syntax/identifiers-keywords-comments',
        'js-ops/ternary-typeof-in-instanceof',
      ],
    },
    questions: jsSyntaxQuestions.filter((q) =>
      q.topicId === 'js-syntax/statements-vs-expressions'
    ),
  },

  {
    topicId: 'js-syntax/identifiers-keywords-comments',
    guide: {
      sectionHeadings: {
        intro: 'Naming Rules, Reserved Words, Case Sensitivity & Readable Comments',
        internals: 'How the Lexer Recognizes Identifiers vs Reserved Keywords',
      },
      officialDefinition: {
        definition:
          'An identifier is a name chosen by the programmer for a variable, function, or parameter; it must start with a letter, `_`, or `$`, avoid ECMAScript reserved keywords, and obey strict case sensitivity.',
        simpleExplanation:
          'JavaScript distinguishes `totalPrice` from `totalprice` (case-sensitive!), forbids names starting with numbers like `1stItem` or words JS already owns (`const`, `if`, `return`), and ignores `//` or `/* ... */` comments completely.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Identifier',
          explanation:
            'Custom name attached to a variable or function (`userAge`, `_temp`, `$button`).',
        },
        {
          term: 'Reserved Keyword',
          explanation:
            'Built-in language words (`if`, `let`, `const`, `function`, `return`, `class`, `await`) with fixed grammatical roles—cannot be used as variable names.',
        },
        {
          term: 'Case Sensitivity',
          explanation:
            'Capitalization matters strictly: `User`, `user`, and `USER` are three completely unrelated identifiers.',
        },
      ],
      basicSyntax: {
        title: 'Valid Identifiers & Comments Syntax',
        code: `// Single-line comment explaining the WHY behind a threshold
const maxRetries = 3; // camelCase standard identifier

/* Multi-line comment for a detailed rule:
   Do NOT name variables "return" or "1user" */
const _internalFlag = true;
const $elementCount = 2;`,
        parts: [
          { token: '// ...', meaning: 'Single-line comment: ignored from `//` to end of line.' },
          { token: '/* ... */', meaning: 'Block / multi-line comment: ignored between `/*` and `*/`.' },
          { token: 'maxRetries', meaning: 'Valid identifier starting with a letter.' },
        ],
      },
      problemSolved:
        'Two silent beginner headaches come directly from syntax basics: typing `userName` then calling `username` (throwing `ReferenceError`), or naming a variable `class` / `return` / `new` (throwing `SyntaxError`).',
      understanding: [
        '**Start rules:** Identifier names can begin with `a–z`, `A–Z`, `_`, or `$` (plus valid Unicode letters). Digits `0–9` are allowed ONLY *after* the first character (`item2` works, `2item` throws `SyntaxError`). Hyphens (`my-item`) are parsed as subtraction (`my - item`)!',
        '**Why good comments explain WHY, not WHAT:** Writing `let x = 5; // set x to 5` clutters code with noise. Good comments explain *why* a non-obvious rule exists (`// Retry cap = 3 to respect payment gateway rate limit`).',
      ],
      howItWorks: [
        'During lexing, keywords like `let` and `for` are matched before user identifiers. Notice inside nested comments (`/* a /* b */ c */`), block comments CANNOT nest: the very first `*/` closes the block immediately!',
      ],
      practicalExamples: [
        {
          title: 'Case sensitivity and clean WHY comments',
          level: 'syntax',
          context:
            'Compare how exact capitalization resolves identifiers and how comments stay helpful without repeating obvious code.',
          code: `const itemCount = 4;
// JavaScript treats ItemCount and itemCount as separate identifiers!
const ItemCount = 99;

// Delay 200ms so fast typing skips redundant API lookups
const debounceMs = 200;

console.log(itemCount, ItemCount, debounceMs);`,
          output: '4 99 200',
          explanation:
            '`itemCount` and `ItemCount` coexist peacefully because JS is strictly case-sensitive—sticking consistently to `camelCase` prevents accidental lookalikes.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using hyphens (`my-var`) or reserved keywords (`class`) as variable names',
          brokenCode: `const user-age = 25;
const class = "Math";`,
          errorMessage: "SyntaxError: Unexpected token '-'",
          explanation:
            'JavaScript reads `user-age` as subtracting `age` from `user`, and `class` is reserved for class definitions.',
          fix: 'Use `camelCase` (`userAge`, `courseName`) instead of hyphens or reserved keywords.',
          fixedCode: `const userAge = 25;
const courseName = "Math";`,
          whyFixWorks: 'Pure letters/digits/underscore/dollar identifiers parse unambiguously without colliding with operators or keywords.',
        },
      ],
      thingsWorthRemembering: [
        'Valid identifiers start with a letter, `_`, or `$` (never a digit `0–9` or hyphen `-`).',
        'JavaScript is strictly case-sensitive (`total` !== `Total`).',
        'Avoid nesting `/* ... */` comments; comment the non-obvious WHY, not the obvious WHAT.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Lexical Grammar — Identifiers & Keywords',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar',
          source: 'MDN',
          note: 'Complete list of JS reserved words, identifiers, and comment grammar.',
        },
      ],
      relatedTopicIds: [
        'js-syntax/statements-vs-expressions',
        'js-variables/naming-conventions',
      ],
    },
    questions: FOUNDATIONS_EXTRA_QUESTIONS.filter(
      (q) => q.topicId === 'js-syntax/identifiers-keywords-comments'
    ),
  },

  {
    topicId: 'js-syntax/semicolons-and-asi',
    guide: {
      sectionHeadings: {
        intro: 'Why Semicolons Exist and Where "Optional" Semicolons Surprise Developers',
        internals: 'How Automatic Semicolon Insertion (ASI) Parses Line Breaks',
      },
      officialDefinition: {
        definition:
          'Semicolons (`;`) explicitly terminate JavaScript statements; when omitted, the parser applies Automatic Semicolon Insertion (ASI) rules at specific line breaks and restricted productions—meaning JS treats semicolons as helpful safety markers rather than whitespace-free formatting.',
        simpleExplanation:
          'JavaScript lets you omit semicolons at the end of most lines—until a line starting with `(` or `[`, or a line break right after `return`, merges unintentionally with the previous line.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Statement Terminator (`;`)',
          explanation:
            'Tells the parser unambiguously where one statement finishes and the next begins.',
        },
        {
          term: 'Automatic Semicolon Insertion (ASI)',
          explanation:
            'ECMAScript parsing rule that tries adding an implicit semicolon ONLY when the next token cannot grammatically continue the current statement (or after restricted keywords like `return`, `break`, `continue`, `throw`).',
        },
      ],
      basicSyntax: {
        title: 'Where Semicolons Are Required vs Automatic',
        code: `const price = 50; const tax = 9; // Semicolon REQUIRED between two statements on one line!

function calc() {
  return {                        // Put opening { on the SAME line as return!
    total: price + tax,
  };
}`,
        parts: [
          { token: 'const price = 50;', meaning: 'Ends statement 1 cleanly before statement 2 on the same line.' },
          { token: 'return {', meaning: 'Keeping `{` on the `return` line prevents ASI from inserting `;` after `return`.' },
        ],
      },
      problemSolved:
        'Developers moving from Python often write newline-separated code everywhere—then lose hours debugging why `return \\n { ok: true }` quietly returns `undefined` or why starting a line with `["a", "b"].forEach(...)` crashes with `TypeError`.',
      understanding: [
        '**Rule 1 (ASI is greedy across lines):** If line 2 starts with `[`, `(`, `` ` ``, `/`, `+`, or `-`, JavaScript asks "Can line 1 + line 2 keep parsing together?" Since `obj[key]` and `fn(...)` ARE valid expressions, no semicolon gets inserted—and line 1 tries indexing/calling itself with line 2!',
        '**Rule 2 (No newline after `return`, `throw`, `break`, `continue`):** ECMAScript forbids line terminators directly after `return`. Writing `return` alone inserts `;` right there, turning `return` into `return;` (`undefined`)!',
      ],
      howItWorks: [
        'Explicit semicolons cost zero runtime performance—the parser resolves statement boundaries identically—while preventing 100% of cross-line expression merging bugs.',
      ],
      practicalExamples: [
        {
          title: 'Fixing the `return` newline bug and `[` line-start trap',
          level: 'behavior',
          context:
            'Compare the silent ASI bug against safe explicit style.',
          code: `function getStatus(ok) {
  return {
    ok,
    label: ok ? "Active" : "Pending",
  };
}

const header = "Menu";
["Home", "Docs"].forEach((item) => console.log(header + ":", item));`,
          output: 'Menu: Home\nMenu: Docs',
          explanation:
            'Keeping `{` on the same line as `return` preserves the return object, and `;` after `"Menu"` prevents JavaScript from evaluating `"Menu"["Home", "Docs"]`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Breaking an object literal onto the line BELOW `return`',
          brokenCode: `function makeConfig() {
  return
  {
    port: 3000
  };
}
console.log(makeConfig()); // undefined`,
          explanation:
            'ASI immediately inserts `;` after `return`, returning `undefined` and treating `{ port: 3000 }` as an unreachable dead block!',
          fix: 'Start the returned object or opening `(` on the exact same line as `return`.',
          fixedCode: `function makeConfig() {
  return {
    port: 3000,
  };
}
console.log(makeConfig()); // { port: 3000 }`,
          whyFixWorks: 'Seeing `{` right after `return` parses the object expression cleanly as the returned value.',
        },
      ],
      thingsWorthRemembering: [
        'Write explicit semicolons (`;`) at statement endings unless your project formatter intentionally omits them.',
        'NEVER put a newline immediately between `return` and its returned expression.',
        'Beware of starting lines with `(` or `[` when the previous line lacked `;`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Lexical Grammar — Automatic Semicolon Insertion',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Lexical_grammar#automatic_semicolon_insertion',
          source: 'MDN',
          note: 'Official breakdown of every ASI insertion rule and exception.',
        },
      ],
      relatedTopicIds: [
        'js-syntax/statements-vs-expressions',
        'js-syntax/strict-mode',
      ],
    },
    questions: jsSyntaxQuestions.filter((q) =>
      q.topicId === 'js-syntax/semicolons-and-asi'
    ),
  },

  {
    topicId: 'js-syntax/strict-mode',
    guide: {
      sectionHeadings: {
        intro: 'Turning Silent JavaScript Footguns Into Immediate Loud Errors',
        internals: 'What `"use strict";` Changes—and Why ES Modules Enable It Automatically',
      },
      officialDefinition: {
        definition:
          'Strict Mode is a restricted semantic mode of ECMAScript activated by the `"use strict";` directive prologue (or automatically inside ES modules and `class` definitions) that turns silent error hazards into explicit thrown exceptions.',
        simpleExplanation:
          'Classic "sloppy" JavaScript sometimes hides mistakes silently (like creating accidental globals on typos). Strict mode forces those mistakes to fail loudly right away so you fix them early.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Sloppy Mode',
          explanation:
            'Default non-strict behavior kept for backwards compatibility with 1990s scripts where some mistakes fail silently.',
        },
        {
          term: 'Strict Mode (`"use strict";`)',
          explanation:
            'Opt-in safer JS execution model throwing `ReferenceError`, `SyntaxError`, or `TypeError` on dangerous ambiguities.',
        },
      ],
      basicSyntax: {
        title: 'Enabling Strict Mode Safely',
        code: `"use strict"; // Must come FIRST (above executable statements) in classic scripts

const safeMode = true;
// misspelled = false; // Throws ReferenceError instead of polluting global scope!`,
        parts: [
          { token: '"use strict";', meaning: 'Literal directive prologue parsed at top of file or function before statements.' },
        ],
      },
      problemSolved:
        'Suppose you declared `let totalScore = 10;`, then mistyped `totlScore = 50;`. In sloppy mode, JavaScript did NOT warn you—it quietly invented a brand-new global variable `totlScore` while leaving `totalScore` at `10`! Strict mode stops that bug on the spot.',
      understanding: [
        '**Key Strict Mode Guards:**\n1. Assigning to an undeclared variable throws `ReferenceError`.\n2. Writing to frozen/read-only object properties throws `TypeError`.\n3. Duplicate function parameter names (`function f(a, a) {}`) throw `SyntaxError`.\n4. Unbound functions called normally get `this === undefined` instead of leaking the global `window`.',
        '**Good News for Modern Code:** You rarely have to type `"use strict";` manually today because **all ES Modules (`import`/`export`, `<script type="module">`) and all `class` bodies are strictly scoped automatically.** Still, add `"use strict";` at the top if authoring a standalone non-module `.js` script.',
      ],
      howItWorks: [
        'Directive prologues are checked strictly BEFORE any statement runs in that file or function. Putting `let a = 1;` above `"use strict";` turns the directive into a meaningless string that does nothing!',
      ],
      practicalExamples: [
        {
          title: 'Strict mode catches read-only mutations loudly',
          level: 'behavior',
          context:
            'Watch how `Object.freeze` plus strict mode prevents silent data corruption.',
          code: `"use strict";
const settings = Object.freeze({ role: "viewer" });

try {
  settings.role = "admin";
} catch (err) {
  console.log("Strict guard caught error:", err.name);
}`,
          output: 'Strict guard caught error: TypeError',
          explanation:
            'In sloppy mode, `settings.role = "admin"` would have done nothing with zero warning; strict mode threw `TypeError` immediately.',
        },
      ],
      commonMistakes: [
        {
          title: 'Placing `"use strict";` *after* code statements',
          brokenCode: `const version = 1;
"use strict"; // Too late — ignored by engine!
typoVar = 10; // Silently leaks to global scope!`,
          explanation:
            'Once any code statement runs above it, `"use strict";` is parsed as a harmless string literal and sloppy mode stays active.',
          fix: 'Move `"use strict";` to line 1 before any code statements, or switch the file to an ES Module.',
          fixedCode: `"use strict";
const version = 1;
let typoVar = 10;`,
          whyFixWorks: 'First-statement placement triggers strict parsing rules cleanly across the entire script.',
        },
      ],
      thingsWorthRemembering: [
        'Always write code assuming Strict Mode semantics.',
        'ES Modules (`import`/`export`) and `class` syntax are strict automatically.',
        '`"use strict";` only works if placed BEFORE the first statement in a script/function.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Strict mode',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode',
          source: 'MDN',
          note: 'Full comparison of Strict Mode vs Sloppy Mode behavior.',
        },
      ],
      relatedTopicIds: [
        'js-syntax/semicolons-and-asi',
        'js-syntax/syntax-runtime-logic-errors',
      ],
    },
    questions: jsSyntaxQuestions.filter((q) =>
      q.topicId === 'js-syntax/strict-mode'
    ),
  },

  {
    topicId: 'js-syntax/syntax-runtime-logic-errors',
    guide: {
      sectionHeadings: {
        intro: 'Reading Error Messages Like a Detective Instead of Panicking',
        internals: 'Syntax Errors vs Runtime Errors vs Logical Bugs',
      },
      officialDefinition: {
        definition:
          'JavaScript defects fall into three distinct phases: **Syntax Errors** (grammar/punctuation invalid at parse time), **Runtime Errors** (valid grammar that crashes during execution such as `ReferenceError` or `TypeError`), and **Logical Errors** (valid execution producing wrong answers).',
        simpleExplanation:
          'Not all bugs look the same: SyntaxErrors mean JS couldn’t even read your file; RuntimeErrors mean your file started running and hit an impossible operation; Logic errors run silently with wrong output.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'SyntaxError',
          explanation:
            'Parse-time failure (missing `}`, `)`, `"`) stopping the script before line 1 executes.',
        },
        {
          term: 'Runtime Error (`ReferenceError`, `TypeError`)',
          explanation:
            'Crash occurring while executing a valid line—such as reading an undeclared name or accessing `.name` on `undefined`.',
        },
        {
          term: 'Logical Error',
          explanation:
            'The hardest bug to spot at first because JavaScript shows NO red error at all—your formula, condition, or ordering is simply wrong.',
        },
      ],
      problemSolved:
        'Beginners often treat every unexpected output as a mysterious broken computer. Recognizing *which of the 3 failure types* you are looking at immediately points to the exact tool that fixes it.',
      understanding: [
        '**1. SyntaxError -> Look at brackets, commas, quotes AT OR JUST ABOVE the line number.** Because nothing started running, `console.log` debugging won’t even print yet.',
        '**2. Runtime Error -> Read the Error Name + Message + Line.** `ReferenceError` means misspelled/undeclared/TDZ variable; `TypeError` means wrong type (`null.textContent`, calling a number like a function).',
        '**3. Logical Error -> Test small known inputs & inspect midpoint values.** Example: calculating discount `price - 10%` as `price * 0.1` instead of `price * 0.9`.',
      ],
      howItWorks: [
        'Every JavaScript Error object carries a `.name`, `.message`, and `.stack` trace pointing to the exact file, line, and call sequence where the problem happened.',
      ],
      practicalExamples: [
        {
          title: 'Seeing Runtime vs Logical Bugs side-by-side cleanly',
          level: 'behavior',
          context:
            'Catch a TypeError safely and compare with an off-by-one logical defect.',
          code: `// Safe defensive check prevents Runtime TypeError:
const maybeUser = null;
const displayName = maybeUser ? maybeUser.name : "Guest";
console.log("Safe name:", displayName);

// Logical bug awareness: test boundary cases like 18!
function canVote(age) {
  return age >= 18; // '>' instead of '>=' would fail silently on 18!
}
console.log("Age 18 eligible:", canVote(18));`,
          output: 'Safe name: Guest\nAge 18 eligible: true',
          explanation:
            'Testing boundary inputs (`null`, `0`, `18`) catches both runtime crashes and off-by-one logical errors early.',
        },
      ],
      commonMistakes: [
        {
          title: 'Ignoring the first line and line number in a red error message',
          brokenCode: `// Error log:
// TypeError: Cannot read properties of undefined (reading 'toUpperCase')
//     at formatName (app.js:4:15)`,
          errorMessage: "TypeError: Cannot read properties of undefined (reading 'toUpperCase')",
          explanation:
            'That message already tells you THREE exact facts: a value was `undefined`, you tried reading `.toUpperCase` on it, right inside `formatName` at line 4 column 15!',
          fix: 'Inspect `app.js` line 4 and verify why that variable arrived as `undefined` (missing argument or typo in property key).',
          fixedCode: `function formatName(name = "Guest") {
  return name.toUpperCase();
}`,
          whyFixWorks: 'A fallback default ensures `.toUpperCase()` never runs on `undefined`.',
        },
      ],
      thingsWorthRemembering: [
        'SyntaxError = invalid code punctuation before line 1 runs.',
        'Runtime Error = crash while running (`ReferenceError`, `TypeError`).',
        'Logical Error = runs without crashing, returns wrong answer—verify edge inputs!',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: What went wrong? Troubleshooting JavaScript',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_went_wrong',
          source: 'MDN',
          note: 'Step-by-step beginner troubleshooting walkthrough.',
        },
      ],
      relatedTopicIds: [
        'js-syntax/strict-mode',
        'js-errors/built-in-errors-try-catch',
      ],
    },
    questions: jsSyntaxQuestions.filter((q) =>
      q.topicId === 'js-syntax/syntax-runtime-logic-errors'
    ),
  },
];
