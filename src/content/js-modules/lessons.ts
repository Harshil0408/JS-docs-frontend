import type { TopicContentBundle } from '@/content/types';
import { jsModulesQuestions } from '@/content/js-modules/questions';

export const JS_MODULES_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-modules/es-modules-import-export',
    guide: {
      sectionHeadings: {
        intro: 'Organizing JavaScript Across Files With Native ES Modules (`import` / `export`)',
        internals: 'Named vs Default Exports, Live Bindings, Tree-Shaking & Dynamic `import()`',
      },
      officialDefinition: {
        definition:
          'ECMAScript Modules (ESM) split JavaScript programs into isolated module-scoped files executing in implicit strict mode, exporting read-only **live bindings** via static `export` declarations (named or single `default`) and supporting asynchronous lazy code-splitting through dynamic `import(specifier)`.',
        simpleExplanation:
          'Every `.js` ES module stays cleanly private by default (`const x` won’t touch `window.x`), exposes only explicit `export`ed APIs, updates imported values live when the exporter updates them, and lets you load heavy modules on demand via `await import(...)`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Named Export (`export { fn }`) vs Default (`export default`)',
          explanation:
            'Modules allow many named exports (exact names + `{ name as alias }`, ideal for bundler tree-shaking) and at most one `default` export (`import anyName from ...`).',
        },
        {
          term: 'Live Binding',
          explanation:
            'An ESM `import { count }` stays directly linked to `export let count` in the source module (reads always stay current, while external reassignment throws `TypeError`).',
        },
      ],
      basicSyntax: {
        title: 'Named Exports, Default Exports & Lazy Dynamic `import()`',
        code: `// math.js (illustrative ESM module exports)
export const PI = 3.14159;
export function circleArea(r) { return PI * r * r; }

// Lazy feature loading only when requested:
async function loadHeavyChart(path) {
  const mod = await import(path);
  return mod;
}`,
        output: 'Static imports link upfront; dynamic import() returns a Promise cleanly',
        parts: [
          { token: 'export function circleArea', meaning: 'Named export imported as `import { circleArea } from "./math.js"`.' },
          { token: 'await import(path)', meaning: 'Asynchronously loads an optional module returning a Promise to its namespace.' },
        ],
      },
      problemSolved:
        'Historically, `<script>` files shared one giant global scope, crashed when loaded out of `<script>` tag order, and shipped huge monolithic bundles even for unused utilities.',
      understanding: [
        '**Implicit Strict Mode + `this === undefined`:** Top-level code inside ESM runs strictly automatically; global leaks throw immediately.',
        '**Tree-Shaking:** Static top-level `import { a }` lets bundlers verify which exports are unused and strip dead functions cleanly out of production bundles.',
      ],
      howItWorks: [
        'Browsers and Node execute ESM in three clear phases: (1) Parse/Fetch module graph, (2) Instantiate/link live export bindings in memory, (3) Evaluate module bodies bottom-up cleanly.',
      ],
      practicalExamples: [
        {
          title: 'Re-exporting clean barrel modules without namespace collisions',
          level: 'practical',
          context:
            'Expose cohesive utilities from a clean index entry while renaming internal helpers.',
          code: `export function trimText(s) {
  return s.trim();
}

export function slugify(text) {
  return text.trim().toLowerCase().replace(/\\s+/g, "-");
}`,
          output: 'Cleanly imports as import { trimText, slugify } from "./text.js"',
          explanation:
            'Focused named exports work cleanly with IDE autocompletion, explicit renames (`as`), and bundler tree-shaking.',
        },
      ],
      commonMistakes: [
        {
          title: 'Importing a named export WITHOUT curly braces (or vice versa)',
          brokenCode: `// Given: export function parseUser() {}
// import parseUser from "./user.js"; // SyntaxError / wrong import!`,
          explanation: 'Omitted braces always ask for `export default`; matching named exports MUST sit inside `{ ... }`.',
          fix: 'Use curly braces `{ parseUser }` matching the exact exported identifier (or alias via `as`).',
          fixedCode: `export function parseUser(raw) {
  return JSON.parse(raw);
}
// Caller imports: import { parseUser } from "./user.js";`,
          whyFixWorks: 'Curly braces align with named exports cleanly.',
        },
      ],
      thingsWorthRemembering: [
        'Prefer named exports for utilities/helpers so names stay uniform and tree-shake cleanly.',
        'ESM imports are live, read-only links—never stale value snapshots.',
        'Use dynamic `await import(...)` only when lazy-loading heavy optional features on demand.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: JavaScript Modules (ES Modules Guide)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules',
          source: 'MDN',
          note: 'Static import/export syntax, module scope, live bindings, and dynamic import().',
        },
      ],
      relatedTopicIds: [
        'js-modules/commonjs-vs-esm-circular',
        'week-1/iife-modules',
      ],
    },
    questions: jsModulesQuestions.filter(
      (q) => q.topicId === 'js-modules/es-modules-import-export'
    ),
  },
  {
    topicId: 'js-modules/commonjs-vs-esm-circular',
    guide: {
      sectionHeadings: {
        intro: 'CommonJS vs ES Modules & Untangling Circular Imports',
        internals: 'Runtime `require()` Value Copies vs Linked ESM Graphs & Singleton Caching',
      },
      officialDefinition: {
        definition:
          '**CommonJS (CJS)** loads modules synchronously at runtime via `require()` returning copied values from `module.exports`, whereas **ES Modules (ESM)** resolve dependencies statically ahead of execution with live bindings; circular imports in either system expose partially initialized modules unless broken into clean acyclic dependencies.',
        simpleExplanation:
          'You still encounter CommonJS (`require`, `module.exports`) in older Node libraries and config scripts. Knowing how CJS copies values vs ESM links live bindings prevents subtle `exports = ...` and circular-import bugs.',
        specOrigin: 'host-comparison',
      },
      keyTerms: [
        {
          term: 'CJS `require()` vs ESM `import`',
          explanation:
            '`require()` loads synchronously during runtime execution copying exported primitive values; ESM links static dependency graphs upfront with live bindings.',
        },
        {
          term: 'Module Caching (Singleton Behavior)',
          explanation:
            'Both CJS and ESM cache modules on first evaluation—every subsequent importer shares the same module instance.',
        },
      ],
      basicSyntax: {
        title: 'Understanding `exports` Alias Pitfall & Singleton Reuse',
        code: `// Simulated CommonJS module wrapper behavior:
function simulateCjs(factory) {
  const mod = { exports: {} };
  factory(mod.exports, mod);
  return mod.exports;
}

const ok = simulateCjs((_, m) => { m.exports = () => "ready"; });
const broken = simulateCjs((exp) => { exp = () => "lost"; });
console.log(typeof ok, typeof broken);`,
        output: 'function object',
        parts: [
          { token: 'm.exports = ...', meaning: 'Properly updates `module.exports` returned to callers.' },
          { token: 'exp = ...', meaning: 'Reassigns local shorthand variable only, leaving callers with `{}`!' },
        ],
      },
      problemSolved:
        'Writing `exports = helper` in Node CJS scripts silently breaks callers, while circular imports `A <-> B` trigger cryptic `ReferenceError: Cannot access "X" before initialization` (ESM) or half-empty `{}` exports (CJS).',
      understanding: [
        '**Why circular `const`s fail:** If `a.js` imports `b.js` and `b.js` imports `const CONFIG` from `a.js` at top level, `b.js` evaluates BEFORE `a.js` initializes `CONFIG` -> crash in ESM or `undefined` in CJS!',
        '**Best fix for circular dependencies:** Extract shared constants/schemas into a third leaf file (`c.js`) so `a -> c` and `b -> c` form a clean cycle-free DAG.',
      ],
      howItWorks: [
        'Loaders mark every module inside a module map before evaluating its body. If a cycle revisits an in-progress module, CJS hands back its unfinished `module.exports` object while ESM exposes unfinished TDZ bindings.',
      ],
      practicalExamples: [
        {
          title: 'Verifying acyclic dependency order cleanly',
          level: 'engineering',
          context:
            'Visualize how clean `a -> c`, `b -> c` architecture breaks `a <-> b` import cycles.',
          code: `const cleanGraph = {
  userService: ["roles"],
  authService: ["roles"],
  roles: [],
};

console.log("Leaf module deps:", cleanGraph.roles.length);`,
          output: 'Leaf module deps: 0',
          explanation:
            'Extracting `"roles"` removes the cycle completely regardless of import order.',
        },
      ],
      commonMistakes: [
        {
          title: 'Reassigning bare `exports = myFn` in a CommonJS file',
          brokenCode: `// inside legacy.cjs
exports = function greet() { return "hi"; }; // broken! caller receives {}`,
          explanation: 'Bare `exports` is just a convenience parameter referencing `module.exports`; reassigning it cuts the link.',
          fix: 'Assign `module.exports = function greet() { ... }` or attach named keys `exports.greet = ...`.',
          fixedCode: `// Correct pattern simulated cleanly:
const mod = { exports: {} };
mod.exports = function greet() { return "hi"; };
console.log(mod.exports());`,
          whyFixWorks: 'Mutating `module.exports` directly updates what `require()` receives.',
        },
      ],
      thingsWorthRemembering: [
        'Prefer ES Modules (`import`/`export`) in modern codebases.',
        'Modules execute once and share cached singletons across imports.',
        'Fix circular imports cleanly by extracting shared pieces into a third dependency-free module.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'Node.js Docs: Modules (CommonJS vs ECMAScript Modules)',
          url: 'https://nodejs.org/api/esm.html#interoperability-with-commonjs',
          source: 'Node.js',
          note: 'Official CJS vs ESM interoperability, cycles, and package type rules.',
        },
      ],
      relatedTopicIds: [
        'js-modules/es-modules-import-export',
        'week-1/pass-by-value',
      ],
    },
    questions: jsModulesQuestions.filter(
      (q) => q.topicId === 'js-modules/commonjs-vs-esm-circular'
    ),
  },
];
