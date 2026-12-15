import type { TopicContentBundle } from '@/content/types';
import { FOUNDATIONS_EXTRA_QUESTIONS } from '@/content/foundations-extra-questions';
import { jsRuntimeQuestions } from '@/content/js-runtime/questions';

export const JS_RUNTIME_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-runtime/what-is-javascript',
    guide: {
      sectionHeadings: {
        intro: 'Why HTML and CSS Needed JavaScript to Bring Web Pages Alive',
        internals: 'What JavaScript Actually Controls Today',
      },
      officialDefinition: {
        definition:
          'JavaScript is a high-level, dynamically typed, multi-paradigm programming language originally created in 1995 to add interactive logic to web browsers—and now used across browsers, servers, APIs, and developer tools.',
        simpleExplanation:
          'If HTML builds a page’s skeleton and CSS styles its appearance, JavaScript provides the brain and nervous system: reacting to clicks, validating forms, updating content live, and fetching data.',
        specOrigin: 'host-comparison',
      },
      keyTerms: [
        {
          term: 'Static Page',
          explanation:
            'HTML + CSS alone displaying fixed text and links without reacting dynamically on the client.',
        },
        {
          term: 'Client-Side Interactivity',
          explanation:
            'Code running right inside the visitor’s browser tab to respond instantly without reloading the entire page.',
        },
        {
          term: 'Full-Stack / Host Runtime',
          explanation:
            'Environments like Node.js enabling the same JavaScript language to power servers, APIs, build tools, and CLIs.',
        },
      ],
      problemSolved:
        'In the early 1990s web, clicking "Submit" on a broken empty form had to send an entire HTTP request over a slow dial-up modem just to wait seconds for a server page reload saying "Missing email." JavaScript was invented so pages could inspect inputs, update visible text, and respond immediately inside the browser.',
      understanding: [
        'Over the past three decades, JavaScript expanded far beyond small form alerts. Today it powers single-page applications, real-time collaborative editors, backend REST/GraphQL servers via Node.js, and frontend build toolchains.',
        'Notice that **JavaScript is multi-paradigm**: you can write simple top-to-bottom scripts as a beginner, functional pipelines with `map`/`filter`/closures, or object-oriented blueprints with `class`—and mix what fits best.',
      ],
      howItWorks: [
        'Every time you type a URL in Chrome, Firefox, or Safari, the browser creates a dedicated tab sandbox containing a rendering engine (for HTML/CSS) paired with a JavaScript engine (for scripts).',
      ],
      practicalExamples: [
        {
          title: 'What JavaScript logic looks like before any framework',
          level: 'syntax',
          context:
            'Clean readable JavaScript calculating live totals and checking eligibility.',
          code: `const unitPrice = 250;
const quantity = 3;
const subtotal = unitPrice * quantity;
const freeGift = subtotal >= 500;

console.log("Total:", subtotal, "Free gift?", freeGift);`,
          output: 'Total: 750 Free gift? true',
          explanation:
            'The same core syntax drives simple shopping calculators in browser tabs and API responses on backend servers.',
        },
      ],
      commonMistakes: [
        {
          title: 'Confusing JavaScript with HTML tags or CSS selectors',
          brokenCode: `// Not valid JavaScript: HTML tags cannot float bare inside .js files
<h1>Hello</h1>`,
          errorMessage: 'SyntaxError: Unexpected token \'<\'',
          explanation:
            'HTML (`<h1>`), CSS (`color: red;`), and JavaScript (`console.log(...)`) are three separate languages with distinct syntax rules. Inside `.js` files, text goes inside quotes `"<h1>Hello</h1>"`, never bare tags.',
          fix: 'Keep markup in `.html` files or store strings inside quotes inside JavaScript.',
          fixedCode: `const headingText = "Hello";
console.log(headingText);`,
          whyFixWorks: 'Quotes tell JavaScript to treat text as a String value rather than unexpected syntax tokens.',
        },
      ],
      thingsWorthRemembering: [
        'HTML = content structure, CSS = styling layout, JavaScript = interactive logic and behavior.',
        'Modern JavaScript runs inside browsers, backend servers (Node.js/Deno/Bun), and CLI build tools.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: What is JavaScript?',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript',
          source: 'MDN',
          note: 'Official beginner-friendly overview of how JavaScript fits into web development.',
        },
      ],
      relatedTopicIds: [
        'js-runtime/js-vs-ecmascript',
        'js-runtime/engines-and-runtimes',
      ],
    },
    questions: FOUNDATIONS_EXTRA_QUESTIONS.filter(
      (q) => q.topicId === 'js-runtime/what-is-javascript'
    ),
  },

  {
    topicId: 'js-runtime/js-vs-ecmascript',
    guide: {
      sectionHeadings: {
        intro: 'Why Two Names Exist: Language Rulebook vs Platform Reality',
        internals: 'Separating ECMA-262 Core Features From Host APIs',
      },
      officialDefinition: {
        definition:
          'ECMAScript (standardized as ECMA-262 by TC39) defines the core JavaScript programming language—syntax, types, operators, objects, promises, and modules—while JavaScript in real hosts pairs that standard with platform APIs.',
        simpleExplanation:
          'ECMAScript is the official recipe book for how JS language features work (`let`, functions, `Array`, `Promise`). JavaScript is what you actually run when a browser or Node.js connects that language to buttons, network calls, or files.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'TC39 (Technical Committee 39)',
          explanation:
            'The standards group of browser engineers, runtime maintainers, and developers who review and standardize new ECMAScript features.',
        },
        {
          term: 'ECMA-262',
          explanation:
            'The formal specification document describing every detail of core JavaScript behavior.',
        },
        {
          term: 'Host API',
          explanation:
            'Extra capabilities supplied by the environment running JS—such as `document` in browsers or `fs` in Node.js.',
        },
      ],
      problemSolved:
        'Without a shared specification, Netscape Navigator and Microsoft Internet Explorer implemented incompatible quirks in the 1990s ("works in one browser, crashes in the other"). Standardizing core language behavior under ECMA International meant every engine agrees on what `0.1 + 0.2`, loops, classes, and promises do.',
      understanding: [
        'You will frequently hear terms like **ES6** (officially ES2015, which introduced `let`/`const`, classes, arrow functions, modules, and Promises) or **ES2023** (which added immutable array methods like `toSorted`). Since 2015, TC39 ships yearly editions every June.',
        'Equally important: **Java has zero technical connection to JavaScript.** Netscape named it JavaScript in 1995 purely to ride the marketing buzz of Sun’s Java language. Their types, memory models, and design philosophies are completely different.',
      ],
      howItWorks: [
        'Keep a clear mental boundary between **Core ECMAScript** (`const`, `Array`, `Map`, `Promise`, `Math`, `JSON`) and **Host APIs** (`document`, `window`, `localStorage`, `setTimeout`, `fetch`, `node:fs`). Core ECMAScript works identically in every environment; Host APIs depend on where your code runs.',
      ],
      practicalExamples: [
        {
          title: 'Core ECMAScript works everywhere; host APIs belong to one runtime',
          level: 'behavior',
          context:
            'Compare universal JS array transformation against a host-specific browser global check.',
          code: `// Core ECMAScript — works in Browser, Node.js, Deno, Web Workers:
const scores = [10, 25, 40];
const doubled = scores.map((n) => n * 2);
console.log("Core JS works:", doubled);

// Safe host feature check before touching browser-only APIs:
const inBrowser = typeof document !== "undefined";
console.log("Has Browser DOM?", inBrowser);`,
          output: 'Core JS works: [20, 50, 80]\nHas Browser DOM? ...',
          explanation:
            '`Array.prototype.map` belongs to ECMA-262 everywhere, whereas checking `typeof document !== "undefined"` protects Node.js scripts from crashing when DOM doesn’t exist.',
        },
      ],
      commonMistakes: [
        {
          title: 'Expecting browser DOM globals like `document` inside plain Node.js',
          brokenCode: `// Run this inside Node.js CLI -> ReferenceError!
const btn = document.querySelector("#save");`,
          errorMessage: 'ReferenceError: document is not defined',
          explanation:
            '`document` belongs to the Browser Web API (HTML DOM), NOT ECMAScript. Plain Node.js executes ECMAScript + server APIs, not webpages.',
          fix: 'Use DOM APIs exclusively inside browser scripts, or test safely using `typeof document !== "undefined"`.',
          fixedCode: `if (typeof document !== "undefined") {
  const btn = document.querySelector("#save");
}`,
          whyFixWorks:
            'Guard checks let shared JavaScript modules skip browser DOM queries safely on servers.',
        },
      ],
      thingsWorthRemembering: [
        'ECMAScript = official language specification; JavaScript = implementation + host platform APIs.',
        'ES6 / ES2015 marked modern JavaScript (`let`, `const`, classes, arrows, modules, Promises).',
        'Java and JavaScript are completely unrelated languages.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'ECMA-262 Official Language Specification',
          url: 'https://tc39.es/ecma262/',
          source: 'ECMA-262',
          note: 'Canonical specification maintained by TC39.',
        },
        {
          label: 'MDN: JavaScript Technologies Overview',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Introduction',
          source: 'MDN',
          note: 'Explains JavaScript vs ECMAScript clearly.',
        },
      ],
      relatedTopicIds: [
        'js-runtime/what-is-javascript',
        'js-runtime/engines-and-runtimes',
      ],
    },
    questions: jsRuntimeQuestions.filter((q) =>
      q.topicId === 'js-runtime/js-vs-ecmascript'
    ),
  },

  {
    topicId: 'js-runtime/engines-and-runtimes',
    guide: {
      sectionHeadings: {
        intro: 'Why the Exact Same JS Code Behaves Differently in Chrome vs. Node.js',
        internals: 'Inside a Runtime: Engine + Host APIs + Event Scheduling',
      },
      officialDefinition: {
        definition:
          'A JavaScript Engine (such as V8, SpiderMonkey, or JavaScriptCore) compiles and executes ECMAScript with a Call Stack and Memory Heap, whereas a Runtime (Browser or Node.js) surrounds that engine with host APIs and an Event Loop.',
        simpleExplanation:
          'Think of the JS engine as a car’s motor and the runtime as the whole vehicle. Chrome and Node.js both bolt Google’s V8 motor onto completely different frames: Chrome plugs in HTML tabs, buttons, and `fetch`; Node.js plugs in hard-drive files and network servers.',
        specOrigin: 'host-comparison',
      },
      keyTerms: [
        {
          term: 'V8 / SpiderMonkey / JavaScriptCore',
          explanation:
            'The three major JavaScript engines: V8 powers Chrome, Edge & Node.js; SpiderMonkey powers Firefox; JavaScriptCore powers Safari.',
        },
        {
          term: 'Browser Sandbox',
          explanation:
            'Security boundary isolating webpage JavaScript so random websites cannot silently read or delete files from your computer.',
        },
        {
          term: 'globalThis',
          explanation:
            'Unified standard global reference pointing to `window` in browser tabs and `global` in Node.js.',
        },
      ],
      problemSolved:
        'When beginners hear `setTimeout`, `console.log`, and `fetch` daily, it feels like JavaScript itself owns them. Knowing the Engine vs. Runtime distinction clarifies why a server runtime can read files while a browser runtime can render UI buttons—even when both run V8.',
      understanding: [
        '**Browser Runtime:** Includes JS Engine + DOM (`document`), BOM (`window`, `location`, `history`), Web Storage (`localStorage`), Timers (`setTimeout`), and `fetch`. Strictly sandboxed per site origin.',
        '**Node.js Runtime:** Includes V8 + C++ bindings (libuv) exposing OS file systems (`node:fs`), `process.env`, HTTP servers, and CLI standard streams—with no DOM or CSS engine.',
      ],
      howItWorks: [
        'Inside the JS engine sit two core structures you will explore deeply later: the **Call Stack** (tracks what step is running right now) and the **Memory Heap** (stores objects and arrays). Host APIs live *outside* the bare engine and schedule callbacks back into the engine when timers finish or network responses arrive.',
      ],
      practicalExamples: [
        {
          title: 'Inspecting runtime capabilities cleanly with `globalThis`',
          level: 'behavior',
          context:
            'Check which standard host features exist in whichever runtime runs this snippet.',
          code: `console.log("Standard ECMAScript Array exists:", typeof Array === "function");
console.log("Host timer exists:", typeof setTimeout === "function");
console.log("Host fetch exists:", typeof fetch === "function");
console.log("Browser document exists:", typeof document !== "undefined");`,
          output: 'Standard ECMAScript Array exists: true\nHost timer exists: true ...',
          explanation:
            'Checking `typeof globalName !== "undefined"` safely inspects host capabilities without throwing errors.',
        },
      ],
      commonMistakes: [
        {
          title: 'Assuming `window` always exists in shared JavaScript utility files',
          brokenCode: `// Fails in Web Workers and Node.js server scripts!
const width = window.innerWidth;`,
          errorMessage: 'ReferenceError: window is not defined',
          explanation:
            '`window` belongs strictly to browser main threads. Server scripts, SSR frameworks, and background workers lack `window`.',
          fix: 'Use `globalThis` for standard globals or guard `typeof window !== "undefined"` before touching viewport APIs.',
          fixedCode: `const width = typeof window !== "undefined" ? window.innerWidth : 0;`,
          whyFixWorks: 'Guards ensure server or worker environments gracefully skip browser-only window properties.',
        },
      ],
      thingsWorthRemembering: [
        'Engine = executes JS code (`Call Stack` + `Heap`).',
        'Runtime = Engine + Host APIs (`DOM`/`fs`/`fetch`) + Event Loop.',
        'Prefer `globalThis` when referencing the global object across hosts.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'Node.js Docs: Introduction to Node.js',
          url: 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
          source: 'Node.js',
          note: 'Explains how Node.js builds a server runtime around V8.',
        },
        {
          label: 'MDN: globalThis',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/globalThis',
          source: 'MDN',
          note: 'Standard cross-runtime reference to the global object.',
        },
      ],
      relatedTopicIds: [
        'js-runtime/js-vs-ecmascript',
        'js-runtime/tools-and-first-file',
      ],
    },
    questions: jsRuntimeQuestions.filter((q) =>
      q.topicId === 'js-runtime/engines-and-runtimes'
    ),
  },

  {
    topicId: 'js-runtime/tools-and-first-file',
    guide: {
      sectionHeadings: {
        intro: 'Two Instant Ways to Practice JavaScript on Any Computer',
        internals: 'Setting Up a Smooth Edit → Save → Run Loop',
      },
      officialDefinition: {
        definition:
          'Developers execute JavaScript either interactively via REPLs (Read-Eval-Print Loop, such as the Browser DevTools Console or Node REPL) or by saving `.js` source files and executing them in an HTML page or `node filename.js`.',
        simpleExplanation:
          'You don’t need complicated servers to run JS. Open DevTools in any browser (`F12`) for instant 1-line tests, or save `hello.js` in VS Code and run `node hello.js` in the terminal.',
        specOrigin: 'tooling-foundations',
      },
      keyTerms: [
        {
          term: 'REPL (Read-Eval-Print Loop)',
          explanation:
            'An interactive prompt where each expression you type runs immediately and displays its result.',
        },
        {
          term: 'VS Code / Code Editor',
          explanation:
            'A developer text editor offering syntax coloring, bracket matching, file explorer, and an integrated terminal—unlike Word docs which corrupt plain code.',
        },
        {
          term: '.js File Extension',
          explanation:
            'Standard file suffix marking plain-text JavaScript modules or scripts.',
        },
      ],
      problemSolved:
        'A surprisingly common hurdle for total beginners is typing code in Notes/Word, forgetting to save the file before running it, or not knowing where `console.log` text actually prints.',
      understanding: [
        '**Method 1 — Browser Console (Zero Setup):** Right-click any webpage -> **Inspect** -> **Console** tab. Type `2 + 2` or `console.log("Hi!")` and press `Enter` (hold `Shift + Enter` to write multiple lines without running yet).',
        '**Method 2 — Saving a `.js` File + Node.js:** Install the LTS version of Node.js and VS Code. Create a folder (`js-practice`), add `hello.js`, write `console.log("Hello!");`, press `Ctrl+S` to save, and run `node hello.js` in your terminal.',
      ],
      howItWorks: [
        'In VS Code, always check for the unsaved dot next to a filename tab before running `node`. Node reads the **saved disk file**, not unsaved typing sitting in the editor buffer!',
      ],
      practicalExamples: [
        {
          title: 'Your first standalone JavaScript script (`hello.js`)',
          level: 'syntax',
          fileName: 'hello.js',
          howToRun: 'Save as `hello.js`, then run `node hello.js` in your terminal or paste into Chrome Console.',
          context:
            'Keep your very first file focused: compute one thing and print it cleanly.',
          code: `const learnerName = "Developer";
const day = 1;

console.log("Welcome,", learnerName);
console.log("Day", day, "starts cleanly.");`,
          output: 'Welcome, Developer\nDay 1 starts cleanly.',
          explanation:
            '`console.log(...)` accepts multiple comma-separated values and prints them neatly separated by spaces.',
        },
      ],
      commonMistakes: [
        {
          title: 'Forgetting to save `hello.js` or running `node` from the wrong folder',
          brokenCode: `// Terminal output:
// Error: Cannot find module '.../hello.js'`,
          errorMessage: "Error: Cannot find module 'hello.js'",
          explanation:
            'Node looks inside your **current working directory**. If `hello.js` lives inside `Desktop/practice` while your terminal points at your home folder, Node cannot see the file.',
          fix: 'Use `cd path/to/folder` (or open VS Code’s Integrated Terminal inside your project folder) and save (`Ctrl+S`) before running `node hello.js`.',
          fixedCode: `// Inside folder containing hello.js:
// > node hello.js`,
          whyFixWorks: 'Matching working directory + saved disk file ensures Node reads your latest code.',
        },
      ],
      thingsWorthRemembering: [
        'Use Chrome/Firefox Console (`Shift+Enter` for multi-line) for fast 10-second experiments.',
        'Save `.js` files cleanly (`Ctrl+S`) before executing `node filename.js`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'Node.js: How to run scripts from command line',
          url: 'https://nodejs.org/en/learn/command-line/run-nodejs-scripts-from-the-command-line',
          source: 'Node.js',
          note: 'Step-by-step official CLI guide.',
        },
      ],
      relatedTopicIds: [
        'js-runtime/html-script-async-defer',
        'js-runtime/devtools-terminal-npm',
      ],
    },
    questions: FOUNDATIONS_EXTRA_QUESTIONS.filter(
      (q) => q.topicId === 'js-runtime/tools-and-first-file'
    ),
  },

  {
    topicId: 'js-runtime/html-script-async-defer',
    guide: {
      sectionHeadings: {
        intro: 'Why Putting `<script>` in the Wrong Place Crashes DOM Code',
        internals: 'Timeline Comparison: Default vs `defer` vs `async` vs `type="module"`',
      },
      officialDefinition: {
        definition:
          'HTML loads external JavaScript via `<script>`. Default scripts pause HTML parsing immediately; `defer` (and `type="module"`) downloads in parallel and executes in order after HTML parsing completes; `async` downloads in parallel and executes immediately upon arrival in any order.',
        simpleExplanation:
          'Using `<script defer src="app.js"></script>` inside `<head>` lets the browser start downloading JS early WITHOUT blocking HTML elements from appearing first, and guarantees scripts run in top-to-bottom order once the DOM is ready.',
        specOrigin: 'browser-web-api',
      },
      keyTerms: [
        {
          term: 'HTML Parser',
          explanation:
            'The browser subsystem reading HTML tags top-to-bottom to build the live DOM page tree.',
        },
        {
          term: 'defer',
          explanation:
            'Attribute that downloads the script in the background while HTML finishes parsing, then runs scripts in exact document order right before `DOMContentLoaded`.',
        },
        {
          term: 'async',
          explanation:
            'Attribute that downloads in the background and pauses HTML right whenever that file finishes downloading—order is NOT guaranteed.',
        },
      ],
      problemSolved:
        'Imagine putting `<script src="app.js"></script>` inside `<head>` where `app.js` tries to find `<button id="save">`. Because the browser paused parsing HTML inside `<head>`, `<body>` has not even been read yet—so `document.querySelector("#save")` returns `null` and crashes.',
      understanding: [
        'Years ago, tutorials told everyone to put `<script>` right before `</body>` as a workaround. That fixed DOM access, but delayed starting script downloads until the entire HTML file arrived.',
        '**`defer` solves both problems cleanly:** place `<script defer src="app.js"></script>` right inside `<head>`. The browser begins fetching `app.js` immediately in parallel while finishing HTML parsing, and executes scripts sequentially once all HTML tags exist.',
        'Only use **`async`** for completely standalone scripts (like an analytics ping) that neither share globals with other scripts nor depend on full `<body>` DOM setup.',
      ],
      howItWorks: [
        'Note one subtle spec rule: `<script type="module" src="main.js"></script>` includes `defer` behavior automatically—no need to write `defer` again on ES modules.',
      ],
      practicalExamples: [
        {
          title: 'Recommended `<head>` placement for modern multi-script apps',
          level: 'practical',
          context:
            'Compare safe `defer` ordering vs risky `async` race behavior.',
          code: `// In HTML <head>:
// <script defer src="helpers.js"></script>
// <script defer src="app.js"></script>
//
// Execution timeline guaranteed:
// 1. HTML parses completely from top to </html>
// 2. helpers.js runs first
// 3. app.js runs second (can safely query DOM and call helpers)`,
          output: 'Deterministic DOM availability + guaranteed script execution order',
          explanation:
            'Even if `app.js` is tiny and finishes downloading from network first, `defer` holds `app.js` until `helpers.js` finishes running.',
        },
      ],
      visualExplanation: {
        caption: 'Download vs HTML parse vs execution timing by `<script>` attribute.',
        diagram: `Plain <script> : [HTML]───(PAUSE: download + run)───[rest of HTML]
<script async> : [HTML + parallel dl]──(PAUSE: run ASAP when dl ends!)──[HTML]
<script defer> : [HTML + parallel dl───────────────────────][Run script 1 -> 2]`,
      },
      commonMistakes: [
        {
          title: 'Using `async` across two scripts that depend on each other',
          brokenCode: `<!-- Race condition: whichever arrives faster runs first! -->
<script async src="utils.js"></script>
<script async src="dashboard.js"></script>`,
          errorMessage: 'ReferenceError: formatCurrency is not defined (intermittently!)',
          explanation:
            'If `utils.js` is cached or larger than `dashboard.js`, `dashboard.js` can arrive and run first on slow networks—working on your fast laptop and crashing in production.',
          fix: 'Switch order-dependent scripts from `async` to `defer` or ES modules (`type="module"`).',
          fixedCode: `<script defer src="utils.js"></script>
<script defer src="dashboard.js"></script>`,
          whyFixWorks: '`defer` strictly preserves HTML document order regardless of network download finish timing.',
        },
      ],
      thingsWorthRemembering: [
        'Default `<script>` pauses HTML parsing immediately.',
        'Prefer `defer` (or `type="module"`) inside `<head>` for order-safe DOM scripts.',
        'Reserve `async` strictly for independent analytics/metrics scripts.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: <script> Element Reference (`async` & `defer`)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/script',
          source: 'MDN',
          note: 'Authoritative HTML loading behavior documentation.',
        },
      ],
      relatedTopicIds: [
        'js-runtime/tools-and-first-file',
        'js-dom/document-dom-tree-traversal',
      ],
    },
    questions: jsRuntimeQuestions.filter((q) =>
      q.topicId === 'js-runtime/html-script-async-defer'
    ),
  },

  {
    topicId: 'js-runtime/devtools-terminal-npm',
    guide: {
      sectionHeadings: {
        intro: 'Everyday Developer Instruments: DevTools, CLI Terminal & npm',
        internals: 'What `console`, Breakpoints, `package.json`, and `npm` Do',
      },
      officialDefinition: {
        definition:
          'Browser DevTools provide live inspection (Console logs, Elements DOM tree, Network requests, and Sources step debugger), while the Terminal and npm (Node Package Manager) let developers run local scripts and manage third-party packages via `package.json`.',
        simpleExplanation:
          'Instead of guessing why code failed, professionals watch it run step by step inside DevTools and manage tools cleanly with terminal commands and `package.json`.',
        specOrigin: 'tooling-foundations',
      },
      keyTerms: [
        {
          term: 'Console Methods (`log`, `warn`, `error`, `table`)',
          explanation:
            'Built-in host debugging outputs formatting messages, warnings, errors, or tabular object previews cleanly.',
        },
        {
          term: 'Breakpoint / Step Debugger',
          explanation:
            'Pauses code on a chosen line inside DevTools Sources so you inspect exact live variable values instead of guessing.',
        },
        {
          term: 'package.json & npm',
          explanation:
            '`package.json` is a JSON manifest listing project scripts (`npm test`, `npm run build`) and third-party package dependencies downloaded by npm.',
        },
      ],
      problemSolved:
        'Writing 50 `console.log("HERE 1")`, `console.log("HERE 2")` statements wastes hours when code fails quietly or handles large arrays. Learning a handful of DevTools tabs and basic terminal commands turns opaque errors into visible, inspectable state.',
      understanding: [
        '**DevTools Console (`Ctrl+Shift+J` / `Cmd+Option+J`):** Not just for `console.log`! Try `console.table(items)` on an array of objects, `console.warn()` for non-fatal alerts, and `console.error()` for distinct red failure entries.',
        '**DevTools Sources & Network:** Set a click breakpoint on any line in **Sources** (or write `debugger;` temporarily in dev) to freeze execution and hover variables live. Use **Network** later to inspect HTTP API requests and status codes.',
        '**Terminal & `npm`:** `pwd` / `cd` navigate folders, `node index.js` runs files, `npm install <pkg>` installs libraries listed in `package.json`, and `npm run <script>` executes project commands safely.',
      ],
      howItWorks: [
        'Neither DevTools Console methods nor `npm` alter ECMAScript syntax itself—they are surrounding workflow instruments provided by browsers and Node.js tooling.',
      ],
      practicalExamples: [
        {
          title: 'Using `console.table`, `warn`, and labeled object logs effectively',
          level: 'practical',
          context:
            'Wrapping variables inside `{ name, age }` prints both label AND value together automatically.',
          code: `const user = { name: "Asha", role: "editor" };
const retries = 3;

// Object shorthand log prints clear variable labels!
console.log({ user, retries });
console.warn("Approaching max retries:", retries);`,
          output: '{ user: { name: "Asha", role: "editor" }, retries: 3 }',
          explanation:
            '`console.log({ user, retries })` stops you from staring at mysterious unnamed outputs in a busy log.',
        },
      ],
      commonMistakes: [
        {
          title: 'Leaving `debugger;` statements committed into production code',
          brokenCode: `function checkout(cart) {
  debugger; // Freezes browser for anyone with DevTools open!
  return cart.length;
}`,
          explanation:
            'When DevTools is open, `debugger;` acts as a hard pause breakpoint.',
          fix: 'Remove temporary `debugger;` lines before committing, or set temporary click breakpoints directly inside DevTools Sources.',
          fixedCode: `function checkout(cart) {
  return cart.length;
}`,
          whyFixWorks: 'Click breakpoints live in your browser UI rather than polluting source files.',
        },
      ],
      thingsWorthRemembering: [
        '`console.log({ myVar })` labels your output automatically.',
        'Prefer DevTools click breakpoints over forgetting `debugger;` in code.',
        '`package.json` tracks scripts and dependencies managed by `npm`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: What are browser developer tools?',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Tools_and_setup/What_are_browser_developer_tools',
          source: 'MDN',
          note: 'Step-by-step tour of Console, Inspector, Debugger, and Network tabs.',
        },
      ],
      relatedTopicIds: [
        'js-runtime/tools-and-first-file',
        'js-syntax/syntax-runtime-logic-errors',
      ],
    },
    questions: FOUNDATIONS_EXTRA_QUESTIONS.filter(
      (q) => q.topicId === 'js-runtime/devtools-terminal-npm'
    ),
  },
];
