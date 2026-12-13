import type { TopicContentBundle } from '@/content/types';
import { deepCopyStructuredCloneQuestions } from '@/content/week-1/module-b/questions/deep-copy-structured-clone';

export const deepCopyStructuredCloneBundle: TopicContentBundle = {
  topicId: 'week-1/deep-copy-structured-clone',
  guide: {
    sectionHeadings: {
      intro: 'Cloning Nested Trees Safely Without JSON Tricks',
      internals: 'How structuredClone Walks Objects and Cycles',
      fitTitle: 'Best Uses for Deep Cloning',
      avoidTitle: 'When Deep Cloning Is Overkill or Throws',
    },
    officialDefinition: {
      definition:
        '`structuredClone(value)` executes the standard HTML Structured Serialize algorithm to allocate an independent **deep copy** across nested objects, arrays, `Date`, `RegExp`, `Map`, `Set`, and circular references, throwing `DataCloneError` on non-cloneable functions, DOM nodes, or symbols.',
      simpleExplanation:
        'Unlike `{ ...obj }` (which shares nested objects) or `JSON.parse(JSON.stringify(x))` (which breaks `Date`, `Map`, `Set`, and crashes on cycles), `structuredClone()` creates a clean, total clone natively.',
      specOrigin: 'whatwg-web',
    },
    keyTerms: [
      {
        term: 'Deep Copy Independence',
        explanation:
          'Every nested object and array allocates its own separate Heap memory—zero shared references remain with the source.',
      },
      {
        term: '`DataCloneError` Limits',
        explanation:
          'Functions, EventTargets/DOM elements, and Symbols cannot be cloned by `structuredClone()`, and custom class prototypes collapse to plain objects.',
      },
    ],
    basicSyntax: {
      title: 'Deep Cloning Nested Structures With structuredClone()',
      code: `const original = { created: new Date(1000), tags: new Set(["js"]) };
const cloned = structuredClone(original);
cloned.tags.add("dom");
console.log(original.tags.has("dom"), cloned.created instanceof Date);`,
      output: 'false true',
      parts: [
        { token: 'structuredClone(original)', meaning: 'Deeply duplicates `Date` and `Set` cleanly.' },
        { token: 'cloned.tags.add("dom")', meaning: 'Zero spill back onto `original.tags` (`false`).' },
      ],
    },
    problemSolved:
      'When you need a completely fresh snapshot of nested data—for example, letting a user edit a form draft and click "Cancel" cleanly—shallow spread leaks nested edits. Meanwhile, old `JSON.parse(JSON.stringify(x))` breaks `Date`, `Map`, `Set`, `undefined`, and crashes on circular links. `structuredClone()` exists to fix all of that natively.',
    understanding: [
      'A deep copy walks down every nested object and array and builds brand-new memory containers at every depth. The original and clone share zero objects.',
      'Built directly into browsers and Node, `structuredClone(value)` keeps `Date`, `RegExp`, `Map`, `Set`, `undefined` keys, and even circular objects working properly.',
      'There are a few clear limits to remember: `structuredClone()` throws a `DataCloneError` on functions, DOM elements, and symbols, and it converts custom class instances into plain objects.',
    ],
    howItWorks: [
      'While copying recursively, the built-in structured clone engine keeps a lookup table of `(originalObject -> clonedObject)`.',
      'If it meets the same object again (a loop/circular reference), it reuses the clone it already made instead of looping forever. Building your own `deepClone(val, seen = new WeakMap())` follows the same idea.',
    ],
    practicalExamples: [
      {
        title: 'Total mutation isolation with `structuredClone()`',
        context:
          'Modifying deep properties on `draft` leaves `initialSnapshot` untouched.',
        code: `const initialSnapshot = {
  name: "John",
  address: { city: "Surat" },
  tags: ["frontend"]
};

const draft = structuredClone(initialSnapshot);
draft.address.city = "Mumbai";
draft.tags.push("react");

console.log("initial:", initialSnapshot.address.city, initialSnapshot.tags);
console.log("draft:", draft.address.city, draft.tags);`,
        output: 'initial: Surat ["frontend"] | draft: Mumbai ["frontend","react"]',
        explanation:
          'Every nested object and array received its own independent Heap node.',
      },
      {
        title: 'Where `structuredClone()` beats `JSON.parse(JSON.stringify())`',
        context:
          'Preserving circular objects, `Date` instances, and `undefined` values.',
        code: `const report = { createdAt: new Date("2026-01-01"), note: undefined };
report.self = report;

const cloned = structuredClone(report);
console.log(cloned.createdAt instanceof Date); // true
console.log(cloned.self === cloned); // true
console.log("note" in cloned); // true`,
        output: 'true | true | true',
        explanation:
          'JSON round-tripping turns `Date` into a string, deletes `note: undefined`, and throws `TypeError: Converting circular structure to JSON`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const original = { address: { city: "Surat" } };
const deepCopy = structuredClone(original);
deepCopy.address.city = "Mumbai";`,
      steps: [
        {
          label: '1. Allocate original',
          detail: '`@obj_1 { city: "Surat" }` and `@obj_2 { address: @obj_1 }`.',
        },
        {
          label: '2. Run structuredClone(original)',
          detail:
            'Allocates `@obj_3 { city: "Surat" }` and `@obj_4 { address: @obj_3 }`. Zero shared Heap nodes.',
        },
        {
          label: '3. Mutate deepCopy.address.city',
          detail:
            'Modifies `@obj_3` only; `@obj_1` remains `"Surat"`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'After `structuredClone()`, every level gets detached Heap boxes with zero shared edges.',
      diagram: `original: @obj_2 ──▶ @obj_1 { city: "Surat" }

deepCopy: @obj_4 ──▶ @obj_3 { city: "Mumbai" }   (100% detached)`,
    },
    realWorldUseCases: [
      {
        title: 'Resettable multi-step form / Undo baseline snapshots',
        scenario:
          'Taking `const baseline = structuredClone(formValues)` on dialog open lets the user edit deeply nested arrays/sections and click "Cancel" to restore the exact uncorrupted baseline.',
      },
      {
        title: 'Preparing payloads before sending across `postMessage` / Web Workers',
        scenario:
          'Web Workers actually use the same structured clone algorithm implicitly under `worker.postMessage()`, which is why functions cannot be sent into a Worker.',
      },
    ],
    commonMistakes: [
      {
        title: 'Passing objects with callbacks or event handlers to `structuredClone()`',
        brokenCode: `const fieldConfig = {
  label: "Email",
  validate: (v) => v.includes("@")
};
const copy = structuredClone(fieldConfig); // Throws DataCloneError!`,
        explanation:
          'Functions close over lexical environments and cannot be serialized or cloned by `structuredClone()`.',
        fix: 'Keep pure serializable data separate from callback/handler functions before cloning.',
      },
    ],
    whenToUse: [
      'Use `structuredClone()` when you need an isolated copy of plain nested data (form drafts, undo snapshots, test data).',
    ],
    whenToAvoid: [
      'Avoid deep cloning huge trees on every keystroke or inside tight state loops—shallow layered spread (`{ ... }`) is much faster and preserves unchanged object identities.',
      'Do not pass objects containing callback functions or DOM nodes into `structuredClone()`.',
    ],
    thingsWorthRemembering: [
      '`structuredClone()` handles nested objects, circular links, `Date`, `Map`, `Set`, and `undefined`.',
      'Functions, DOM nodes, and symbols cause `structuredClone()` to throw an error.',
      'Prefer layered shallow copies for routine UI state updates where unchanged branches keep their references.',
    ],
    furtherExperimentation: [
      {
        title: 'Compare `structuredClone()` vs spread in Memory Visualizer',
        instruction:
          'Run `5. Deep Copy with structuredClone()` and examine every Heap ID.',
        whatToWatch:
          'Confirm both `original === deepCopy` and `original.address === deepCopy.address` log `false`.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: structuredClone() Global Function',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone',
        source: 'MDN',
        note: 'Supported types, circular cycle preservation, and DataCloneError constraints.',
      },
    ],
    relatedTopicIds: [
      'week-1/shallow-copy',
      'week-1/object-references-mutation',
      'week-1/garbage-collection',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: deepCopyStructuredCloneQuestions,
};
