import type { TopicContentBundle } from '@/content/types';
import { deepCopyStructuredCloneQuestions } from '@/content/week-1/module-b/questions/deep-copy-structured-clone';

export const deepCopyStructuredCloneBundle: TopicContentBundle = {
  topicId: 'week-1/deep-copy-structured-clone',
  guide: {
    problemSolved:
      'When you need a completely detached snapshot of a complex nested object—for example, resetting a multi-step form back to its initial state or running experimental edits—shallow copies leak nested mutations, and the old `JSON.parse(JSON.stringify(x))` trick silently corrupts Dates, Maps, Sets, and crashes on circular references.',
    understanding: [
      'A deep copy walks down through every nested object and array, allocating a brand-new Heap container at every level so the original and the copy share zero mutable references.',
      'Modern browsers and Node.js ship `structuredClone(value)` built into the platform. Unlike the JSON serialization hack, `structuredClone()` handles `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, `Error`, `undefined` properties, AND circular references out of the box.',
      'Still, deep cloning has strict boundaries you need to know: `structuredClone()` throws a `DataCloneError` if your object contains functions, DOM nodes, or symbols, and it strips prototypes (turning class instances into plain objects).',
    ],
    howItWorks: [
      'Under the hood, the HTML Structured Clone algorithm maintains an internal map of `(originalObject -> clonedObject)` while recursively traversing properties. If it encounters an object it has already seen during traversal, it reuses the already-created clone pointer—preserving circular structures and shared internal sub-references without infinite recursion.',
      'If you build a custom `deepClone(value, seen = new WeakMap())` utility yourself in JavaScript, using a `WeakMap` for cycle detection mirrors that exact mechanism.',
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
      'Use `structuredClone()` when you need full detachment of serializable nested data (form resets, test fixtures, undo snapshots).',
    ],
    whenToAvoid: [
      'Avoid calling `structuredClone()` on every keystroke or inside tight React state updates on huge trees—structural sharing (`{ ... }`) is much faster and lets React memoization skip unchanged subtrees.',
    ],
    thingsWorthRemembering: [
      '`structuredClone()` clones deeply, handles circular references, and preserves `Date`, `Map`, `Set`, and `undefined`.',
      'It throws `DataCloneError` on functions, DOM nodes, and symbols, and drops class prototypes.',
      'Deep cloning destroys structural sharing, so avoid it for high-frequency React state updates where unchanged branches should keep their reference identity.',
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
