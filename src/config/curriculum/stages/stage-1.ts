import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_1: WeekDefinition = {
  id: 'stage-1',
  number: 1,
  slug: 'stage-1',
  stageLabel: 'Stage 1',
  title: 'Stage 1: Programming & JavaScript Foundations',
  subtitle:
    'Start from zero prior coding experience: understand algorithms, source code translation, JS engines vs. runtimes, syntax rules, and first debugging habits.',
  status: 'available',
  modules: [
    {
      id: 'js-foundations-intro',
      code: 'Group 01',
      title: 'How Programming & Computers Work',
      description:
        'Build a clear mental model of literal computer execution, source code translation, IPO problem design, and the 5 universal program building blocks.',
      topics: [
        {
          id: 'js-foundations/what-is-programming',
          weekSlug: 'js-foundations',
          moduleId: 'js-foundations-intro',
          slug: 'what-is-programming',
          title: 'What Is Programming, Algorithms & Logic?',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'tooling-foundations',
          prerequisites: [],
          publicationStatus: 'available',
          concepts: ['Algorithms', 'Literal Execution', 'Logical Steps', 'Bugs'],
          shortProblem:
            'Beginners often think computers understand vague human intent, leading to frustration when missing steps or unhandled inputs break simple scripts.',
          internalMechanism:
            'Processors follow explicit, finite sequences of instructions literally one step at a time, leaving zero room for guesswork.',
          labKind: null,
          estimatedMinutes: 8,
          learningObjectives: [
            'Explain why computers require exact unambiguous step-by-step instructions.',
            'Define algorithms independently of specific programming syntax.',
            'Identify edge-case assumptions (such as division by zero) early.',
          ],
          thingsToNotice: [
            {
              title: 'Zero guesswork at runtime',
              detail:
                'Computers do precisely what source instructions state, not what the programmer casually hoped.',
            },
          ],
          commonMistakes: [
            {
              title: 'Skipping zero/empty edge guards in arithmetic steps',
              brokenCode: `const diners = 0;\nconsole.log(900 / diners);`,
              explanation: 'Dividing by zero produces `Infinity` unless guarded explicitly.',
              fix: 'Verify `if (diners > 0)` before dividing.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-foundations/languages-and-execution',
          weekSlug: 'js-foundations',
          moduleId: 'js-foundations-intro',
          slug: 'languages-and-execution',
          title: 'Source Code, Machine Code & Compiled vs. Interpreted',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'tooling-foundations',
          prerequisites: ['js-foundations/what-is-programming'],
          publicationStatus: 'available',
          concepts: ['Source Code', 'Machine Code', 'Bytecode & JIT', 'Parse vs Runtime'],
          shortProblem:
            'Without knowing how high-level text becomes CPU operations, parse-time syntax errors and cross-platform execution feel mysterious.',
          internalMechanism:
            'JavaScript engines parse human text into an AST (checking full-file syntax before line 1 runs), convert AST to fast bytecode, and JIT-compile hot loops into native CPU machine code.',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'Explain why CPUs need compilers/interpreters instead of reading English source files directly.',
            'Describe how modern JavaScript combines fast bytecode parsing with JIT optimization.',
            'Predict why syntax errors stop the entire script before line 1 prints.',
          ],
          thingsToNotice: [
            {
              title: 'Parse-first guarantee',
              detail:
                'Every JavaScript script parses completely before executing statement 1.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting line 1 to print when line 40 has invalid punctuation',
              brokenCode: `console.log("Start");\nconst bad = ;`,
              explanation: 'Syntax validation parses the whole script ahead of execution.',
              fix: 'Resolve all parse-time `SyntaxError` punctuation issues first.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-foundations/pseudocode-flowcharts-ipo',
          weekSlug: 'js-foundations',
          moduleId: 'js-foundations-intro',
          slug: 'pseudocode-flowcharts-ipo',
          title: 'Input, Processing, Output, Pseudocode & Flowcharts',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'tooling-foundations',
          prerequisites: ['js-foundations/what-is-programming'],
          publicationStatus: 'available',
          concepts: ['IPO Model', 'Pseudocode', 'Branch Flowcharts'],
          shortProblem:
            'Jumping straight to typing syntax mixes problem logic confusion with punctuation errors, causing dead-end branches.',
          internalMechanism:
            'Separating **Input -> Process -> Output** and sketching plain-language pseudocode clarifies all branches and edge outputs before committing to code syntax.',
          labKind: null,
          estimatedMinutes: 8,
          learningObjectives: [
            'Break problem prompts into Input, Process rules, and expected Output.',
            'Translate short pseudocode comments directly into JavaScript.',
          ],
          thingsToNotice: [
            {
              title: 'Check every branch output',
              detail:
                'Whenever an `if` branch exists, verify what the fallback (`else`) path produces.',
            },
          ],
          commonMistakes: [
            {
              title: 'Leaving an `else` path returning `undefined` unintentionally',
              brokenCode: `function doublePositive(n) {\n  if (n > 0) return n * 2;\n}`,
              explanation: 'Inputs <= 0 silently fall off the end returning `undefined`.',
              fix: 'Add an explicit fallback return `return 0;` for non-positive inputs.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-foundations/core-building-blocks',
          weekSlug: 'js-foundations',
          moduleId: 'js-foundations-intro',
          slug: 'core-building-blocks',
          title: 'Building Blocks: Data, Instructions, Expressions & Control',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'tooling-foundations',
          prerequisites: ['js-foundations/pseudocode-flowcharts-ipo'],
          publicationStatus: 'available',
          concepts: ['Data vs Logic', 'Sequential Order', 'State Snapshots'],
          shortProblem:
            'Newcomers often memorize features in isolation without seeing how data, operations, conditions, loops, and functions combine sequentially.',
          internalMechanism:
            'Instructions run strictly top-to-bottom in sequence unless redirected; variables read snapshots as they stand on that exact line.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Categorize data values vs operations, conditionals, loops, and functions.',
            'Trace sequential variable snapshots line by line.',
          ],
          thingsToNotice: [
            {
              title: 'Assignments capture snapshots, not live formulas',
              detail:
                'Changing `price` on line 3 does not retroactively alter an earlier `let copy = price` on line 2.',
            },
          ],
          commonMistakes: [
            {
              title: 'Computing derived totals before source inputs update',
              brokenCode: `let price = 100;\nlet final = price;\nprice = 80;`,
              explanation: '`final` copied `100` before `price = 80` executed.',
              fix: 'Compute derived bindings after updating inputs.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
    {
      id: 'js-runtime-setup',
      code: 'Group 02',
      title: 'Introduction to JavaScript & Runtimes',
      description:
        'See what makes JavaScript unique, how ECMA-262 differs from browser/Node host APIs, how `<script defer>` loads safely, and how to run files smoothly.',
      topics: [
        {
          id: 'js-runtime/what-is-javascript',
          weekSlug: 'js-runtime',
          moduleId: 'js-runtime-setup',
          slug: 'what-is-javascript',
          title: 'What Is JavaScript? History & Capabilities',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'host-comparison',
          prerequisites: ['js-foundations/languages-and-execution'],
          publicationStatus: 'available',
          concepts: ['Client-Side Interactivity', 'Full-Stack JS', 'HTML vs CSS vs JS'],
          shortProblem:
            'Beginners frequently mix up what belongs to HTML structure, CSS styling, and interactive JavaScript logic.',
          internalMechanism:
            'Browsers render static HTML/CSS layouts while the JS engine runs responsive behavior across tabs, whereas server runtimes reuse JS syntax cleanly for APIs and tooling.',
          labKind: null,
          estimatedMinutes: 8,
          learningObjectives: [
            'Separate HTML structure, CSS presentation, and JavaScript behavior cleanly.',
            'Describe where JavaScript executes (browser tabs, servers, CLI tools).',
          ],
          thingsToNotice: [
            {
              title: 'Multi-paradigm versatility',
              detail:
                'Start with plain sequential scripts before progressively layering functional and OO tools.',
            },
          ],
          commonMistakes: [
            {
              title: 'Dropping bare HTML markup directly inside `.js` files',
              brokenCode: `<h1>Hello</h1>`,
              explanation: 'JavaScript parses `.js` strictly as JS syntax, throwing `SyntaxError`.',
              fix: 'Keep HTML in `.html` documents or quote strings inside JS.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-runtime/js-vs-ecmascript',
          weekSlug: 'js-runtime',
          moduleId: 'js-runtime-setup',
          slug: 'js-vs-ecmascript',
          title: 'JavaScript vs. ECMAScript vs. Java',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-runtime/what-is-javascript'],
          publicationStatus: 'available',
          concepts: ['ECMA-262', 'TC39', 'ES6 / ES2015+', 'Host APIs vs Core JS'],
          shortProblem:
            'Developers routinely mistake `document` or `setTimeout` for ECMAScript core features or assume Java and JavaScript are related.',
          internalMechanism:
            'ECMA-262 specifies universal language types and structures; JavaScript hosts layer platform APIs (`DOM`, `fetch`, `fs`) onto that shared core.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Distinguish ECMAScript specification rules from browser/Node host capabilities.',
            'Clarify why ES6/ES2015+ versioning matters and why Java is unrelated.',
          ],
          thingsToNotice: [
            {
              title: '`document` is Browser DOM, not core JS',
              detail: 'Running DOM calls directly under plain Node.js throws `ReferenceError`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Calling `document.querySelector()` inside server-side Node scripts',
              brokenCode: `const btn = document.querySelector("#save");`,
              explanation: 'Node.js has no browser HTML page DOM.',
              fix: 'Guard with `typeof document !== "undefined"` or run strictly inside browser code.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-runtime/engines-and-runtimes',
          weekSlug: 'js-runtime',
          moduleId: 'js-runtime-setup',
          slug: 'engines-and-runtimes',
          title: 'JS Engines & Runtimes: Browser vs. Node.js',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'host-comparison',
          prerequisites: ['js-runtime/js-vs-ecmascript'],
          publicationStatus: 'available',
          concepts: ['V8 Engine', 'SpiderMonkey', 'JavaScriptCore', 'globalThis'],
          shortProblem:
            'Confusing the JS engine with its runtime leaves learners unclear why browsers sandbox files while Node.js can access OS disks.',
          internalMechanism:
            'The engine manages ECMAScript Stack and Heap execution, while the host runtime connects surrounding OS/web capabilities and standardizes global access via `globalThis`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Compare V8, SpiderMonkey, and JavaScriptCore across browsers and Node.js.',
            'Use `globalThis` safely instead of assuming `window` always exists.',
          ],
          thingsToNotice: [
            {
              title: 'Security sandbox isolation',
              detail:
                'Browsers isolate webpage scripts away from OS files, while Node.js explicitly grants filesystem APIs.',
            },
          ],
          commonMistakes: [
            {
              title: 'Reading `window.innerWidth` directly in universal utility helpers',
              brokenCode: `const w = window.innerWidth;`,
              explanation: '`window` is undefined inside Node.js and Web Workers.',
              fix: 'Check `typeof window !== "undefined"` cleanly first.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-runtime/tools-and-first-file',
          weekSlug: 'js-runtime',
          moduleId: 'js-runtime-setup',
          slug: 'tools-and-first-file',
          title: 'Code Editor Setup, Running JS in Browser Console & Node.js',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'tooling-foundations',
          prerequisites: ['js-runtime/engines-and-runtimes'],
          publicationStatus: 'available',
          concepts: ['VS Code', 'Browser Console REPL', 'Node CLI Execution'],
          shortProblem:
            'Unsaved buffers or running `node` from the wrong working folder stall complete beginners before their first script prints.',
          internalMechanism:
            'The browser Console runs REPL expressions straight in the tab; `node file.js` executes saved disk source directly inside V8.',
          labKind: null,
          estimatedMinutes: 8,
          learningObjectives: [
            'Run immediate experiments in DevTools Console (`Shift+Enter`).',
            'Save `.js` files cleanly and execute via `node filename.js`.',
          ],
          thingsToNotice: [
            {
              title: 'Save before running CLI scripts',
              detail:
                'Check editor unsaved markers (`Ctrl+S`) so Node reads your latest changes.',
            },
          ],
          commonMistakes: [
            {
              title: 'Running `node hello.js` from an unrelated directory',
              brokenCode: `// Error: Cannot find module '.../hello.js'`,
              explanation: 'CLI commands resolve file paths relative to the current terminal folder.',
              fix: 'Navigate with `cd folder` or open the project folder directly in VS Code.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-runtime/html-script-async-defer',
          weekSlug: 'js-runtime',
          moduleId: 'js-runtime-setup',
          slug: 'html-script-async-defer',
          title: 'Loading JavaScript in HTML: `<script>`, `async` & `defer`',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'browser-web-api',
          prerequisites: ['js-runtime/tools-and-first-file'],
          publicationStatus: 'available',
          concepts: ['HTML Parser Blocking', 'defer Order', 'async Race Risk', 'type="module"'],
          shortProblem:
            'Placing plain `<script>` tags inside `<head>` halts HTML rendering and causes `Cannot read properties of null` when querying missing `<body>` elements.',
          internalMechanism:
            '`defer` (and automatic behavior on `type="module"`) fetches scripts in parallel while HTML keeps parsing, then runs scripts in document order after the DOM tree is ready.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Contrast blocking default scripts, unordered `async`, and ordered non-blocking `defer`.',
            'Understand why `<script type="module">` automatically defers cleanly.',
          ],
          thingsToNotice: [
            {
              title: 'Never chain dependent scripts with `async`',
              detail: '`async` executes whichever file finishes downloading over the network first.',
            },
          ],
          commonMistakes: [
            {
              title: 'Querying `#title` inside an un-deferred `<head>` script',
              brokenCode: `<head><script src="header.js"></script></head>\n<body><h1 id="title">Hi</h1></body>`,
              explanation: 'Parser paused before `<body>`, returning `null` for `#title`.',
              fix: 'Add `defer` (or `type="module"`) to the `<script>` tag.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-runtime/devtools-terminal-npm',
          weekSlug: 'js-runtime',
          moduleId: 'js-runtime-setup',
          slug: 'devtools-terminal-npm',
          title: 'Browser DevTools, Console & Intro to Terminal / npm',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'tooling-foundations',
          prerequisites: ['js-runtime/tools-and-first-file'],
          publicationStatus: 'available',
          concepts: ['Console Inspect', 'Breakpoints', 'npm Scripts', 'package.json'],
          shortProblem:
            'Guessing through dozens of blind `console.log` prints wastes hours compared to DevTools step inspection and clean project scripts.',
          internalMechanism:
            'DevTools pauses execution cleanly on breakpoints while `package.json` coordinates `npm` project dependencies and scripts.',
          labKind: null,
          estimatedMinutes: 8,
          learningObjectives: [
            'Use labeled object logs (`console.log({ x, y })`) and DevTools breakpoints.',
            'Recognize `package.json` as the central npm scripts and dependencies manifest.',
          ],
          thingsToNotice: [
            {
              title: 'Prefer click breakpoints over leftover `debugger;` statements',
              detail: 'Source `debugger;` statements pause live browsers whenever DevTools opens.',
            },
          ],
          commonMistakes: [
            {
              title: 'Shipping committed `debugger;` lines to users',
              brokenCode: `function submit() {\n  debugger;\n}`,
              explanation: 'Freezes execution for visitors who inspect the page.',
              fix: 'Use temporary click breakpoints inside DevTools Sources instead.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
    {
      id: 'js-syntax',
      code: 'Group 03',
      title: 'JavaScript Syntax & Program Structure',
      description:
        'Master statements vs. expressions, identifier & comment rules, ASI semicolon traps, strict mode guards, and systematic debugging.',
      topics: [
        {
          id: 'js-syntax/statements-vs-expressions',
          weekSlug: 'js-syntax',
          moduleId: 'js-syntax',
          slug: 'statements-vs-expressions',
          title: 'Syntax Rules: Statements vs. Expressions',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-foundations/core-building-blocks', 'js-runtime/tools-and-first-file'],
          publicationStatus: 'available',
          concepts: ['Expressions (Values)', 'Statements (Actions)', 'Ternary Expression'],
          shortProblem:
            'Putting `if / else` statements on the right side of `=` or inside `${...}` triggers immediate `SyntaxError` confusion.',
          internalMechanism:
            'Expressions always evaluate to a value valid inside `const x = ___` and `${___}`, whereas statements direct control flow or declarations.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Distinguish expressions from control statements using the value-slot test.',
            'Use ternary (`? :`) expressions cleanly inside assignments and templates.',
          ],
          thingsToNotice: [
            {
              title: 'Expressions work inside `${...}`, statements do not',
              detail: 'Any value-producing code fits template slots cleanly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assigning `if / else` directly with `=`',
              brokenCode: `const tier = if (p > 80) { "A" } else { "B" };`,
              explanation: '`if` is a statement yielding no expression value.',
              fix: 'Use ternary `p > 80 ? "A" : "B"` or assign inside `let` above.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-syntax/identifiers-keywords-comments',
          weekSlug: 'js-syntax',
          moduleId: 'js-syntax',
          slug: 'identifiers-keywords-comments',
          title: 'Identifiers, Reserved Keywords, Case & Comments',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-syntax/statements-vs-expressions'],
          publicationStatus: 'available',
          concepts: ['Identifiers', 'Reserved Keywords', 'Case Sensitivity', 'WHY Comments'],
          shortProblem:
            'Casing typos (`userName` vs `username`), leading digits (`2ndItem`), hyphens (`my-var`), or keyword names crash beginners immediately.',
          internalMechanism:
            'The lexer validates start characters (letter, `_`, `$`), reserves JS keywords before identifiers, preserves exact letter casing, and strips comments cleanly.',
          labKind: null,
          estimatedMinutes: 8,
          learningObjectives: [
            'Apply valid JavaScript identifier rules cleanly.',
            'Write concise comments explaining WHY non-obvious invariants exist.',
          ],
          thingsToNotice: [
            {
              title: 'Block comments never nest',
              detail: 'The first closing `*/` ends a `/* ... */` comment immediately.',
            },
          ],
          commonMistakes: [
            {
              title: 'Putting hyphens inside variable names (`user-age`)',
              brokenCode: `const user-age = 20;`,
              explanation: '`-` is subtraction operator, not a name character.',
              fix: 'Use `camelCase`: `const userAge = 20;`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-syntax/semicolons-and-asi',
          weekSlug: 'js-syntax',
          moduleId: 'js-syntax',
          slug: 'semicolons-and-asi',
          title: 'Semicolons, Whitespace & Automatic Semicolon Insertion (ASI)',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-syntax/statements-vs-expressions'],
          publicationStatus: 'available',
          concepts: ['Semicolons', 'ASI Line Merging', 'return Newline Trap'],
          shortProblem:
            'Omitting semicolons appears harmless until `return \\n { ok: true }` returns `undefined` or a line beginning with `[` merges upward silently.',
          internalMechanism:
            'ASI inserts semicolons after restricted keywords (`return`, `throw`, `break`) across line breaks, yet merges subsequent lines starting with `[` or `(` as indexing/calling!',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Avoid breaking `return` from its object/expression onto the next line.',
            'Understand why explicit `;` protects `[` and `(` line starts.',
          ],
          thingsToNotice: [
            {
              title: 'Explicit semicolons prevent subtle cross-line merges',
              detail: 'Prettier/ESLint enforce one consistent project rule cleanly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Putting `{` on the line BELOW `return`',
              brokenCode: `return\n{\n  ok: true\n};`,
              explanation: 'ASI turns bare `return` into `return;` (`undefined`).',
              fix: 'Start `{` on the exact `return` line: `return {`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-syntax/strict-mode',
          weekSlug: 'js-syntax',
          moduleId: 'js-syntax',
          slug: 'strict-mode',
          title: 'Strict Mode (`"use strict"`) & Silent Error Guards',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-syntax/identifiers-keywords-comments'],
          publicationStatus: 'available',
          concepts: ['"use strict"', 'Implicit Global Prevention', 'ES Module Strict Default'],
          shortProblem:
            'Classic sloppy-mode JS turns accidental undeclared assignments or frozen-object writes into silent bugs instead of loud errors.',
          internalMechanism:
            'Directive `"use strict";` at statement 1 (or automatically inside ES modules/`class`) converts hidden bugs into immediate thrown exceptions.',
          labKind: null,
          estimatedMinutes: 9,
          learningObjectives: [
            'Predict which sloppy-mode footguns throw `ReferenceError` or `TypeError` in Strict Mode.',
            'Know why ES modules and classes automatically enable Strict Mode.',
          ],
          thingsToNotice: [
            {
              title: 'Line-1 prologue placement matters',
              detail: 'Putting `"use strict";` on line 2 after any statement silently disables it.',
            },
          ],
          commonMistakes: [
            {
              title: 'Placing `"use strict";` below initialization statements',
              brokenCode: `let a = 1;\n"use strict";\nbad = 2;`,
              explanation: 'Too late—`bad = 2` silently creates a sloppy global.',
              fix: 'Place `"use strict";` first above code, or use ES Modules.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-syntax/syntax-runtime-logic-errors',
          weekSlug: 'js-syntax',
          moduleId: 'js-syntax',
          slug: 'syntax-runtime-logic-errors',
          title: 'Syntax, Runtime & Logical Errors: First Debugging Habits',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'ecmascript',
          prerequisites: ['js-syntax/statements-vs-expressions'],
          publicationStatus: 'available',
          concepts: ['SyntaxError', 'Runtime ReferenceError/TypeError', 'Logic Bugs', 'Systematic Debugging'],
          shortProblem:
            'Treating syntax crashes, runtime exceptions, and silent wrong formulas the same leads to random guessing instead of targeted fixes.',
          internalMechanism:
            'SyntaxErrors stop pre-execution parsing; RuntimeErrors halt at a failing execution expression; Logic errors complete cleanly with unexpected answers.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Classify failures cleanly into Syntax, Runtime, or Logical defects.',
            'Read error line numbers, stack origins, and trace midpoint state calmly.',
          ],
          thingsToNotice: [
            {
              title: 'Unclosed brackets surface a few lines lower',
              detail: 'Always inspect the 2–5 lines above a reported `Unexpected token` line.',
            },
          ],
          commonMistakes: [
            {
              title: 'Missing edge case boundaries (`>` vs `>=`)',
              brokenCode: `function canVote(age) { return age > 18; }`,
              explanation: 'Logical off-by-one excludes exact `18` cleanly.',
              fix: 'Verify edge cases like `18` using `age >= 18`.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
  ],
};
