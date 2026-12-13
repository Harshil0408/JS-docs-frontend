import type { PracticeQuestion } from '@/content/types';

export const jsModulesQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-modules/es-modules-import-export (5 questions)
  // =========================================================================
  {
    id: 'mod-esm-q1',
    topicId: 'js-modules/es-modules-import-export',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'named-vs-default-exports',
    learningObjective: 'Distinguish exact-brace named imports from renameable default imports.',
    prompt:
      'In ES Modules (`import` / `export`), what is the key syntax difference between a **named export** (`export function sum() {}`) and a **default export** (`export default function format() {}`)?',
    options: [
      'Named exports require curly braces matching the exported name (`import { sum } from ...`, rename with `as`), while default exports allow one per module imported without braces (`import anyName from ...`)',
      'A module can export multiple `default` values and only one named export',
      'Named exports cannot be renamed with `as` when importing',
      'Default exports support automatic tree-shaking better than small named exports when bundled into large objects',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Each module may have MANY named exports (`{ a, b as c }`) and AT MOST ONE `export default ...`. Naming consistency + IDE autocomplete + bundler dead-code removal make named exports preferred in most teams.',
      'Reversed: max ONE default export per module, unlimited named exports.',
      'Named imports rename cleanly via `import { sum as addNumbers } from "./math.js"`.',
      'Exporting individual named functions (`export function parse() {}`) enables finer bundler tree-shaking than a giant `export default { ... }`.',
    ],
    explanation:
      'Prefer **named exports** for utility libraries and shared modules (`export function formatDate() {}`) so names stay consistent across files and bundlers drop unused helpers cleanly.',
    hints: ['Compare `import { a } from ...` vs `import x from ...`.'],
    lessonSectionHint: 'Named vs Default Exports',
  },
  {
    id: 'mod-esm-q2',
    topicId: 'js-modules/es-modules-import-export',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'esm-live-bindings-vs-copies',
    learningObjective: 'Understand that ESM imports are read-only live bindings to the exporter’s variables.',
    prompt:
      'Suppose `counter.js` runs `export let count = 0; export function inc() { count += 1; }` and `app.js` imports `{ count, inc }`. What happens when `app.js` runs `inc()` and reads `count`, OR tries `count = 99`?',
    options: [
      '`app.js` sees `count` change live to `1`, because ESM exports share read-only **live bindings**, while trying `count = 99` inside `app.js` throws `TypeError`',
      '`app.js` stays stuck reading stale `0` forever because imports copy primitive numbers once',
      '`app.js` can overwrite `count = 99` cleanly across modules',
      'Importing a `let` export automatically converts it to `var`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Unlike CommonJS `require()` which copies exported primitive values on load, ES Modules bind imports as live, read-only pointers directly to the exporter module’s variable!',
      'Snapshot value copying happens in CommonJS (`const { count } = require(...)`), NOT ES Modules.',
      'Imported bindings are strictly read-only from outside the exporting module (`TypeError: Assignment to constant variable`).',
      'ESM runs strictly and retains lexical live binding rules.',
    ],
    explanation:
      'ESM imports act like live getters directly linked to the exporting module — updates inside `counter.js` stay immediately visible everywhere without allowing external mutations.',
    hints: ['Is an ES Module import a frozen primitive snapshot or a read-only live link?'],
    lessonSectionHint: 'Live Bindings vs Value Copies',
  },
  {
    id: 'mod-esm-q3',
    topicId: 'js-modules/es-modules-import-export',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'esm-implicit-strict-module-scope',
    learningObjective: 'Recognize automatic strict mode and isolated file scope inside ES Modules.',
    prompt:
      'What two guarantees do ES Modules provide automatically compared to classic non-module browser `<script>` tags?',
    options: [
      'Top-level declarations stay private to the module file (never attaching to `window`), AND the module always runs in strict mode cleanly',
      'Top-level `const` bindings become shared globals across every file automatically',
      'ES Modules force synchronous blocking downloads during HTML parsing',
      'Top-level `this` resolves to `window` inside ES Modules',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`<script type="module">` (and Node `.mjs`) isolates every top-level binding inside Module Scope, enforces `"use strict"` automatically, sets top-level `this` to `undefined`, and defers browser execution by default!',
      'Nothing leaks onto `window` unless explicitly attached (`window.x = ...`).',
      'Browser ES modules behave deferred (`defer`-like) by default without blocking HTML parsing.',
      'In ES Modules, top-level `this` is `undefined`, NOT `window`.',
    ],
    explanation:
      'Module Scope + automatic Strict Mode eliminate accidental global pollution and silent sloppy-mode errors.',
    hints: ['What happens if you declare `const helper = 1` at top level of two separate ESM files?'],
    lessonSectionHint: 'Module Scope & Strict Mode',
  },
  {
    id: 'mod-esm-q4',
    topicId: 'js-modules/es-modules-import-export',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'dynamic-import-promise',
    learningObjective: 'Know how dynamic `import("./heavy.js")` enables lazy code-splitting via Promises.',
    prompt:
      'How does dynamic `import("./chart.js")` differ from static top-level `import { renderChart } from "./chart.js"`?',
    options: [
      'Dynamic `import()` can run conditionally inside functions/handlers and returns a **Promise** resolving to the module namespace object, enabling lazy code-splitting',
      'Static `import` returns a Promise while dynamic `import()` executes synchronously before line 1',
      'Dynamic `import()` must appear only on line 1 outside `if` blocks',
      'Dynamic `import()` strips all exports except `default`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Static `import` must sit at top level (enabling static bundle analysis and tree-shaking), whereas dynamic `import(specifier)` returns a Promise resolving to `{ default, ...named }` only when executed!',
      'Reversed: static `import` runs ahead of body execution; dynamic `import()` runs asynchronously returning a Promise.',
      'Dynamic `import()` is valid inside async functions, click handlers, and conditionals.',
      'The resolved module object exposes both `.default` and every named export cleanly.',
    ],
    explanation:
      'Use static `import` by default for clear dependencies and tree-shaking, and dynamic `await import(...)` for heavy optional features (editors, PDF exporters, charts) loaded only on demand.',
    hints: ['What does `await import("./mod.js")` return at runtime?'],
    lessonSectionHint: 'Static import vs Dynamic import()',
  },
  {
    id: 'mod-esm-q5',
    topicId: 'js-modules/es-modules-import-export',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'module-namespace-extractor',
    learningObjective: 'Extract default and named exports safely from a dynamically imported module namespace object.',
    prompt:
      'Write `resolveModuleHandler(modNamespace, preferredName)` mimicking a lazy `import()` consumer: if `modNamespace?.[preferredName]` is a function, return it; otherwise fall back to `modNamespace?.default` if that is a function, or `null` if neither exists.',
    starterCode: `function resolveModuleHandler(modNamespace, preferredName) {
  // Check named export first, then .default export, else null
}`,
    requirements: [
      'Return the named export function if `typeof modNamespace?.[preferredName] === "function"`.',
      'Otherwise return `modNamespace?.default` if callable, else `null`.',
    ],
    examples: [
      { input: 'resolveModuleHandler({ render: () => "ok", default: () => "d" }, "render")()', output: '"ok"' },
      { input: 'resolveModuleHandler({ default: () => "d" }, "missing")()', output: '"d"' },
    ],
    hints: ['Check `if (typeof modNamespace?.[preferredName] === "function") return modNamespace[preferredName];` then check `.default`.'],
    testCases: [
      {
        id: 'tc-mod-esm-resolve',
        description: 'Prefers named export, falls back to default, handles null safely',
        assertionCode: `
const modA = { parse: () => "named", default: () => "def" };
if (resolveModuleHandler(modA, "parse")() !== "named") throw new Error("Failed named lookup");
if (resolveModuleHandler(modA, "missing")() !== "def") throw new Error("Failed default fallback");
if (resolveModuleHandler(null, "parse") !== null) throw new Error("Failed null guard");`,
      },
    ],
    referenceSolution: `function resolveModuleHandler(modNamespace, preferredName) {
  if (typeof modNamespace?.[preferredName] === "function") {
    return modNamespace[preferredName];
  }
  if (typeof modNamespace?.default === "function") {
    return modNamespace.default;
  }
  return null;
}`,
    solutionWalkthrough: [
      'Inspect `modNamespace?.[preferredName]` with `typeof ... === "function"` cleanly.',
      'Fall back safely to `modNamespace?.default`, returning `null` if unavailable.',
    ],
    explanation:
      'Lazy dynamic `import()` always resolves to a Module Namespace Object holding both named keys and `.default`.',
    lessonSectionHint: 'Consuming Dynamic Module Namespaces',
  },

  // =========================================================================
  // 2. js-modules/commonjs-vs-esm-circular (5 questions)
  // =========================================================================
  {
    id: 'mod-cjs-q1',
    topicId: 'js-modules/commonjs-vs-esm-circular',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'cjs-sync-vs-esm-async-graph',
    learningObjective: 'Contrast CommonJS `require()` synchronous loading with ESM static two-phase loading.',
    prompt:
      'How does module loading differ fundamentally between Node.js **CommonJS (`require` / `module.exports`)** and **ES Modules (`import` / `export`)**?',
    options: [
      'CommonJS `require()` loads and executes files **synchronously at runtime** returning value copies (`exports`), whereas ES Modules parse/link the static dependency graph upfront before executing with **live bindings**',
      'CommonJS enables static tree-shaking ahead of runtime better than ES Modules',
      'ES Modules are Node-only while CommonJS runs natively inside all modern browser HTML `<script>` tags',
      '`require()` runs asynchronously returning a Promise automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`require()` runs synchronously inline (you can call `require()` inside `if`), whereas ESM parses `import`/`export` statements before execution, links live bindings across the graph, supports top-level `await`, and works natively in browsers + Node!',
      'Dynamic runtime `require()` makes static dead-code tree-shaking much harder than static ESM `import`/`export`.',
      'Opposite: ESM is the official cross-platform ECMAScript standard across browsers and Node.',
      '`require()` is synchronous (`const pkg = require("pkg")`); dynamic `import()` returns a Promise.',
    ],
    explanation:
      'New JavaScript and Node projects standardize on **ES Modules** for browser parity, static tree-shaking, live bindings, and top-level `await`.',
    hints: ['Think: static link-before-execute vs runtime synchronous `require()`.'],
    lessonSectionHint: 'CommonJS vs ES Modules Architecture',
  },
  {
    id: 'mod-cjs-q2',
    topicId: 'js-modules/commonjs-vs-esm-circular',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'module-singleton-caching',
    learningObjective: 'Verify that repeated imports share ONE cached module instance per specifier.',
    prompt:
      'If `a.js` and `b.js` both run `import { registry } from "./shared.js"`, how many times does the top-level code inside `shared.js` execute?',
    options: [
      '**Once** — modules are evaluated once and their module exports are cached and shared across all importers',
      '**Twice** — every `import` re-runs the entire file from line 1 cleanly',
      'Zero times until a function inside `shared.js` calls `init()`',
      'Once per function invocation inside `a.js`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Both ESM and CommonJS cache module evaluations once per specifier/module instance, acting like singletons unless distinct query strings or cache clearing occur.',
      'Re-running module top-level code on every import would shatter singletons, state stores, and dependency graphs!',
      'Top-level statements execute during the module evaluation pass on first load.',
      'Imports happen at module link/evaluation, not inside regular function calls.',
    ],
    explanation:
      'Module singletons (`config`, `cache`, logger instances) work specifically because imported modules execute ONCE and cache their exports across every consumer.',
    hints: ['Think: why can two files import the same `store` and share state?'],
    lessonSectionHint: 'Module Caching & Singletons',
  },
  {
    id: 'mod-cjs-q3',
    topicId: 'js-modules/commonjs-vs-esm-circular',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'cjs-exports-reassignment-bug',
    learningObjective: 'Diagnose why `exports = myFn` breaks CommonJS exports while `module.exports = myFn` works.',
    prompt: 'Simulating CommonJS `module` and shorthand `exports`, why does reassigning `exports = fn` export `{}` instead of `fn`?',
    codeSnippet: `const moduleObj = { exports: {} };
let exportsAlias = moduleObj.exports;
exportsAlias = function greet() { return "hi"; };
console.log(typeof moduleObj.exports, typeof moduleObj.exports === "function");`,
    options: ['object false', 'function true', 'undefined false', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Rebinding shorthand `exports = fn` breaks the reference to `module.exports`! CommonJS callers ONLY inspect `module.exports`, which remains `{}` (`typeof === "object"`, `false`)!',
      '`module.exports` stayed pointing at the original empty `{}`.',
      '`module.exports` starts initialized as `{}`.',
      'Reassigning `let exportsAlias` executes silently with zero error.',
    ],
    executionSequence: [
      '`moduleObj.exports` starts as `{}`.',
      '`exportsAlias = fn` rebinds ONLY local `exportsAlias`, leaving `moduleObj.exports` untouched as `{}`.',
      '`typeof moduleObj.exports` -> `"object"`, `=== "function"` -> `false`.',
    ],
    explanation:
      'When maintaining CommonJS codebases, assign properties onto `exports.fn = ...` OR replace `module.exports = ...` directly — NEVER reassign bare `exports = ...`!',
    hints: ['Remember Pass-by-Value reference rules: reassigning `exportsAlias = ...` only changes the local variable!'],
    lessonSectionHint: 'CommonJS exports vs module.exports Trap',
  },
  {
    id: 'mod-cjs-q4',
    topicId: 'js-modules/commonjs-vs-esm-circular',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'circular-dependency-tdz-and-fix',
    learningObjective: 'Identify circular dependency symptoms in ESM vs CommonJS and refactor cleanly.',
    prompt:
      'Module `userService.js` imports `authService.js`, and `authService.js` imports a `const DEFAULT_ROLE` directly from `userService.js` and reads it immediately at module top level. Why does this circular import break, and what is the cleanest fix?',
    options: [
      'Whichever module evaluates second observes `DEFAULT_ROLE` either uninitialized (TDZ `ReferenceError` in ESM) or incomplete (`{}` in CommonJS); fix by extracting shared constants into a third `roles.js` leaf module breaking the cycle',
      'JavaScript allows unlimited circular top-level `const` execution with zero order dependencies',
      'Converting `const DEFAULT_ROLE` into a `class` evaluates both modules backwards automatically',
      'Deleting `export` fixes circular evaluation automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'A cycle `A <-> B` means one file runs top-level code while the other has NOT finished initializing its top-level `const`s! Moving shared constants/types into a clean dependency-free leaf file turns `A <-> B` into an acyclic `A -> C`, `B -> C` graph!',
      'Execution order is single-threaded, so cyclic top-level initialization inherently hits incomplete/TDZ state.',
      'A `class` declaration ALSO lives in TDZ until its declaration line finishes evaluating.',
      'Unexported values break the import altogether.',
    ],
    explanation:
      'Break circular dependencies cleanly by extracting shared constants/helpers into a third leaf module (`A -> C <- B`) rather than fighting import execution order.',
    hints: ['How can `A` and `B` both depend on `DEFAULT_ROLE` without depending on each other?'],
    lessonSectionHint: 'Breaking Circular Dependencies Cleanly',
  },
  {
    id: 'mod-cjs-q5',
    topicId: 'js-modules/commonjs-vs-esm-circular',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'acyclic-module-order-check',
    learningObjective: 'Detect simple circular import edges in a module dependency map.',
    prompt:
      'Write a simple cycle detector `hasCircularPair(graph)` where `graph` maps module names to arrays of imported module names (e.g. `{ a: ["b"], b: ["a"] }`). Return `true` if ANY two modules import each other directly or indirectly via DFS, or `false` if acyclic.',
    starterCode: `function hasCircularPair(graph) {
  // Detect cycle across module dependency graph using visiting/visited Sets
}`,
    requirements: [
      'Return `true` when any module path loops back onto an active ancestor module.',
      'Return `false` cleanly for DAGs (diamond dependencies like `a -> b, a -> c, b -> d, c -> d` are NOT cycles!).',
    ],
    examples: [
      { input: 'hasCircularPair({ a: ["b"], b: ["a"] })', output: 'true' },
      { input: 'hasCircularPair({ a: ["b", "c"], b: ["d"], c: ["d"], d: [] })', output: 'false' },
    ],
    hints: ['Track `visiting = new Set()` (active recursion path) separately from `visited = new Set()` (completed nodes) so diamonds return `false`!'],
    testCases: [
      {
        id: 'tc-mod-cycle-detect',
        description: 'Detects cycles while permitting valid diamond dependencies',
        assertionCode: `
if (hasCircularPair({ a: ["b"], b: ["a"] }) !== true) throw new Error("Failed direct cycle");
if (hasCircularPair({ a: ["b"], b: ["c"], c: ["a"] }) !== true) throw new Error("Failed 3-node cycle");
if (hasCircularPair({ a: ["b", "c"], b: ["d"], c: ["d"], d: [] }) !== false) throw new Error("Diamond DAG wrongly flagged as cycle");`,
      },
    ],
    referenceSolution: `function hasCircularPair(graph) {
  const visiting = new Set();
  const visited = new Set();

  function dfs(node) {
    if (visiting.has(node)) return true;
    if (visited.has(node)) return false;

    visiting.add(node);
    for (const dep of graph[node] ?? []) {
      if (dfs(dep)) return true;
    }
    visiting.delete(node);
    visited.add(node);
    return false;
  }

  for (const modName of Object.keys(graph)) {
    if (dfs(modName)) return true;
  }
  return false;
}`,
    solutionWalkthrough: [
      '`visiting` holds nodes currently on the DFS call stack — hitting a `visiting` node proves a cycle.',
      '`visited` caches safe completed subgraphs so shared diamond modules (`d`) do not trigger false positives.',
    ],
    explanation:
      'Bundlers and module loaders build a dependency graph identically to this DFS check to determine module instantiation and initialization order.',
    lessonSectionHint: 'Dependency Graphs & Circular Checks',
  },
];
