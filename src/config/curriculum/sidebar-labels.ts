import type { TopicDefinition } from '@/types/curriculum';

/**
 * Crisp MDN / modern-docs style sidebar labels so every page is immediately
 * scannable in the left navigation tree without awkward mid-sentence truncation.
 */
const TOPIC_SIDEBAR_LABELS: Record<string, string> = {
  // Stage 1: Foundations, Runtime & Syntax
  'js-foundations/what-is-programming': 'What Is Programming?',
  'js-foundations/languages-and-execution': 'Languages & Execution',
  'js-foundations/pseudocode-flowcharts-ipo': 'Algorithms, Pseudocode & IPO',
  'js-foundations/core-building-blocks': 'Core Building Blocks',
  'js-runtime/what-is-javascript': 'What Is JavaScript?',
  'js-runtime/js-vs-ecmascript': 'JavaScript vs ECMAScript',
  'js-runtime/engines-and-runtimes': 'Engines & Runtimes',
  'js-runtime/tools-and-first-file': 'Setup & First JS File',
  'js-runtime/html-script-async-defer': '<script>, async & defer',
  'js-runtime/devtools-terminal-npm': 'DevTools, Terminal & npm',
  'js-syntax/statements-vs-expressions': 'Statements vs Expressions',
  'js-syntax/identifiers-keywords-comments': 'Identifiers, Keywords & Comments',
  'js-syntax/semicolons-and-asi': 'Semicolons & ASI',
  'js-syntax/strict-mode': 'Strict Mode ("use strict")',
  'js-syntax/syntax-runtime-logic-errors': 'Syntax, Runtime & Logic Errors',

  // Stage 2: Variables & Data Types
  'js-variables/declaration-initialization-assignment': 'Declaration & Assignment',
  'js-variables/naming-conventions': 'Naming Conventions',
  'js-variables/let-and-const': 'let & const',
  'js-variables/var-legacy-quirks': 'var (Legacy Quirks)',
  'week-1/var-let-const': 'var vs let vs const',
  'js-types/dynamic-typing-and-typeof': 'Dynamic Typing & typeof',
  'js-types/string-basics-immutability': 'Strings & Immutability',
  'js-types/template-literals': 'Template Literals',
  'js-types/string-search-and-slice': 'String Search & Slice',
  'js-types/string-transform-split': 'String Transform & Split',
  'js-types/number-and-precision': 'Numbers & Precision',
  'js-types/nan-infinity-and-parsing': 'NaN, Infinity & Parsing',
  'js-types/math-rounding-random': 'Math, Rounding & Random',
  'js-types/bigint': 'BigInt',
  'js-types/boolean-fundamentals': 'Booleans',
  'js-types/undefined-vs-null': 'undefined vs null',
  'js-types/symbols-fundamentals': 'Symbols',
  'js-types/type-conversion-truthy-falsy': 'Type Coercion & Truthy/Falsy',

  // Stage 3: Operators & Control Flow (Conditionals + Loops)
  'js-ops/arithmetic-and-assignment': 'Arithmetic & Assignment',
  'js-ops/precedence-associativity': 'Operator Precedence',
  'js-ops/comparison-and-equality': 'Equality (== vs ===)',
  'js-ops/logical-and-short-circuit': 'Logical Operators (&&, ||, !)',
  'js-ops/nullish-coalescing-and-assignment': 'Nullish Coalescing (??)',
  'js-ops/ternary-typeof-in-instanceof': 'Ternary, typeof, in & instanceof',
  'js-flow/if-else-conditionals': 'if / else',
  'js-flow/switch-statements': 'switch',
  'js-flow/guard-clauses-early-return': 'Guard Clauses & Early Return',
  'js-flow/for-loop': 'for Loop',
  'js-flow/while-do-while': 'while & do...while',
  'js-flow/for-of-and-for-in': 'for...of & for...in',
  'js-flow/break-continue-infinite-loops': 'break & continue',

  // Stage 4: Objects, Arrays, Functions & Collections
  'js-objects/literals-and-properties': 'Object Literals & Keys',
  'js-objects/nested-methods-optional-chaining': 'Optional Chaining (?.)',
  'js-objects/destructuring-shorthand-computed': 'Object Destructuring & Spread',
  'js-objects/utilities-keys-values-entries': 'Object.keys / values / entries',
  'js-arrays/basics-indexing-mutability': 'Arrays & Indexing',
  'js-arrays/destructuring-spread-like': 'Array Destructuring & Spread',
  'js-arrays/slice-splice-concat-flat': 'slice, splice, concat & flat',
  'js-arrays/searching-and-testing': 'find, includes, some & every',
  'js-arrays/foreach-vs-map': 'forEach vs map',
  'js-arrays/filter-and-reduce': 'filter & reduce',
  'js-arrays/sorting-and-es2023-immutable': 'sort & ES2023 Immutable Methods',
  'js-functions/declaration-params-return': 'Functions, Params & Return',
  'week-1/function-forms': 'Declarations, Expressions & Arrows',
  'js-functions/default-and-rest-params': 'Default & Rest Parameters',
  'week-1/callbacks-hof': 'Callbacks & Higher-Order Functions',
  'week-1/pure-functions-side-effects': 'Pure Functions & Side Effects',
  'js-functions/recursion-fundamentals': 'Recursion',
  'js-collections/map-vs-object': 'Map vs Object',
  'js-collections/set-vs-array': 'Set vs Array',
  'js-collections/weakmap-and-weakset': 'WeakMap & WeakSet',

  // Stage 5: Memory, Execution & Closures
  'week-1/primitive-vs-reference': 'Primitives vs References',
  'week-1/object-references-mutation': 'Object References & Mutation',
  'week-1/pass-by-value': 'Pass by Value (and Reference)',
  'week-1/shallow-copy': 'Shallow Copy',
  'week-1/deep-copy-structured-clone': 'Deep Copy & structuredClone',
  'week-1/garbage-collection': 'Garbage Collection',
  'week-1/execution-contexts': 'Execution Contexts',
  'week-1/creation-execution-phases': 'Creation & Execution Phases',
  'week-1/call-stack': 'Call Stack',
  'week-1/hoisting-tdz': 'Hoisting & TDZ',
  'week-1/lexical-scope-chain': 'Lexical Scope & Scope Chain',
  'week-1/closures-lexical-env': 'Closures',
  'week-1/iife-modules': 'IIFEs & Module Pattern',
  'week-1/currying-partial-application': 'Currying & Partial Application',
  'week-1/function-composition': 'Function Composition & pipe',

  // Stage 6: OOP, Modules, Iterators & Errors
  'week-2/object-creation-prototypes': 'Prototypes & Prototype Chain',
  'week-2/constructors-classes-static': 'Classes, extends & static',
  'js-oop/getters-setters-and-descriptors': 'Getters, Setters & Descriptors',
  'week-2/getters-setters-this': 'The this Keyword',
  'week-2/call-apply-bind': 'call, apply & bind',
  'js-oop/composition-vs-inheritance': 'Composition vs Inheritance',
  'js-modules/es-modules-import-export': 'ES Modules (import / export)',
  'js-modules/commonjs-vs-esm-circular': 'CommonJS vs ESM & Cycles',
  'js-iterators/iterable-and-iterator-protocol': 'Iterables & Iterator Protocol',
  'js-iterators/generators-yield-for-await': 'Generators (function* & yield)',
  'js-errors/built-in-errors-try-catch': 'Errors & try / catch / finally',
  'js-errors/custom-errors-cause-propagation': 'Custom Errors & Error Cause',

  // Stage 7: Async & Event Loop
  'js-async/sync-vs-async-callbacks-hell': 'Sync vs Async Callbacks',
  'week-2/callbacks-promises-async-await': 'Promises & Chaining',
  'week-2/event-loop-queues': 'Event Loop & Queues',
  'js-async/async-await-and-traps': 'async / await & Traps',
  'week-2/promise-combinators': 'Promise Combinators',
  'week-2/abort-timeouts-concurrency-retries': 'AbortController, Timeouts & Retries',
  'week-2/race-conditions-dedup-sequential-parallel': 'Race Conditions & Deduplication',
  'js-async/debounce-and-throttle': 'Debounce & Throttle',

  // Stage 8: Browser DOM, Network & Built-Ins
  'js-dom/document-dom-tree-traversal': 'DOM Tree & querySelector',
  'js-dom/dom-creation-mutation-xss-safety': 'DOM Mutation & XSS Safety',
  'js-dom/events-bubbling-capturing': 'Events: Capture & Bubble',
  'js-dom/event-delegation-and-defaults': 'Event Delegation & closest()',
  'js-dom/web-storage-and-cookies-limits': 'Web Storage & Cookies',
  'js-dom/timers-raf-and-web-workers': 'Timers, rAF & Web Workers',
  'js-network/fetch-requests-responses-status': 'fetch() & HTTP Responses',
  'js-network/cors-json-serialization-pitfalls': 'CORS & JSON Pitfalls',
  'js-network/urls-searchparams-formdata': 'URL, URLSearchParams & FormData',
  'js-builtins/regex-fundamentals-and-pitfalls': 'Regular Expressions (RegExp)',
  'js-builtins/dates-intl-localization': 'Dates & Intl Formatting',
  'js-builtins/typed-arrays-buffers-intro': 'ArrayBuffer, Uint8Array & UTF-8',

  // Stage 9: Engineering & ECMAScript Internals
  'js-engineering/security-xss-prototype-pollution-eval': 'XSS, Prototype Pollution & CSP',
  'js-engineering/debugging-devtools-breakpoints-profiling': 'DevTools Debugging & Source Maps',
  'js-engineering/testing-unit-mocking-boundaries': 'Unit Testing & Mocking',
  'js-engineering/performance-dom-paint-memory-leaks': 'Performance, Reflows & Leaks',
  'js-engineering/functional-patterns-and-immutability': 'Immutability & Structural Sharing',
  'js-engineering/event-emitter-pub-sub-architecture': 'Event Bus (Pub/Sub)',
  'js-internals/strict-mode-and-sloppy-quirks': 'Strict vs Sloppy Internals',
  'js-internals/property-attributes-and-proxies': 'Proxy & Reflect',
  'js-internals/symbols-well-known-hooks': 'Well-Known Symbols',
  'js-internals/realms-engines-jit-hidden-classes': 'Realms, JIT & Object Shapes',
  'js-internals/ecmascript-spec-and-tc39-stages': 'ECMA-262 Spec & TC39 Stages',
};

export function getSidebarLabelForTopic(topic: TopicDefinition): string {
  const mapped = TOPIC_SIDEBAR_LABELS[topic.id];
  if (mapped) return mapped;

  // Clean fallback: strip markdown backticks and long colon subtitles
  return topic.title
    .replace(/`/g, '')
    .split(/:\s+/)[0]
    ?.trim() || topic.title;
}
