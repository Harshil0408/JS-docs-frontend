import type { TopicContentBundle } from '@/content/types';
import { objectReferencesMutationQuestions } from '@/content/week-1/module-b/questions/object-references-mutation';

export const objectReferencesMutationBundle: TopicContentBundle = {
  topicId: 'week-1/object-references-mutation',
  guide: {
    sectionHeadings: {
      intro: 'Why Editing One Variable Can Change Another Object',
      internals: 'How Shared Heap Boxes Update Together',
      fitTitle: 'When Changing an Object Directly Is Fine',
      avoidTitle: 'When Shared Edits Break Caches & Undo Logs',
    },
    officialDefinition: {
      definition:
        'Assigning an object binding (`const alias = original`) copies the **object reference pointer** rather than allocating a second object; mutating any property through either binding writes directly into the single shared Heap object visible across all aliases.',
      simpleExplanation:
        'Writing `const user2 = user1` gives two names to the same object in RAM: changing `user2.city` updates what `user1.city` sees, whereas reassigning `user2 = {}` disconnects `user2` onto a new object.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Reference Aliasing (`user2 = user1`)',
        explanation:
          'Two stack variables holding the exact same Heap address (`user1 === user2` is `true`).',
      },
      {
        term: 'In-Place Mutation vs Rebinding',
        explanation:
          '`user2.name = "Asha"` alters the shared Heap object (`user1` sees it); `user2 = { name: "Asha" }` aims `user2` at a brand-new Heap object (`user1` untouched).',
      },
    ],
    basicSyntax: {
      title: 'Aliasing Mutation vs Reference Rebinding',
      code: `const original = { city: "Surat" };
let alias = original;
alias.city = "Mumbai";           // Mutates shared box -> original sees "Mumbai"
alias = { city: "Pune" };        // Rebinds alias -> original stays "Mumbai"!
console.log(original.city, alias.city);`,
      output: 'Mumbai Pune',
      parts: [
        { token: 'alias.city = "Mumbai"', meaning: 'Follows pointer and mutates shared Heap object.' },
        { token: 'alias = { city: "Pune" }', meaning: 'Reassigns `alias` binding itself to a brand-new Heap object.' },
      ],
    },
    problemSolved:
      'If two parts of an app hold the same object and one of them edits a property inside it, the other part changes by surprise. This causes skipped reference-equality updates, broken Undo logs, and hard-to-trace state bugs across screens.',
    understanding: [
      'Writing `const user2 = user1` does NOT make a second object. Both `user1` and `user2` become two labels pointing to the exact same object sitting in Heap memory.',
      'When you change `user2.address.city = "Mumbai"`, you open that shared box and change its value. Next time anything reads `user1.address.city`, it sees `"Mumbai"` too.',
      'Changing `user2 = { name: "Asha" }` with `=` is completely different from changing `user2.name = "Asha"`. Using `=` moves `user2` to point at a brand-new object, leaving `user1` alone.',
    ],
    howItWorks: [
      'Nested objects live as linked boxes in Heap memory. In `user1 = { name: "John", address: { city: "Surat" } }`, `user1` points to the outer box, which holds a link to the inner `address` box.',
      'Any state subscriber comparing `prevUser === nextUser` checks only whether the outer Heap address changed! If you mutated a field inside the same box instead of allocating a fresh copy, reference checks report "no change" and skip updates.',
    ],
    practicalExamples: [
      {
        title: 'Shared alias mutating nested `address.city`',
        context:
          'Exact memory behavior when two bindings point to one nested user object.',
        code: `const user1 = {
  name: "John",
  address: { city: "Surat" }
};

const user2 = user1;
user2.address.city = "Mumbai";

console.log("user1 city:", user1.address.city);
console.log("same ref?", user1 === user2);`,
        output: 'user1 city: Mumbai | same ref? true',
        explanation:
          '`user1` and `user2` point to the same `@obj_1` Heap node, so mutating `user2.address.city` updates what `user1` sees.',
      },
      {
        title: 'Reassignment breaks an alias; property mutation does not',
        context:
          'Separating binding reassignment from Heap mutation.',
        code: `let draft = { status: "open" };
const saved = draft;

draft = { status: "closed" }; // Allocates a brand-new Heap object!
console.log("saved:", saved.status, "draft:", draft.status);
console.log("same ref?", saved === draft);`,
        output: 'saved: open draft: closed | same ref? false',
        explanation:
          'Reassigning `draft` points `draft` to a new `@obj_2` node without touching `saved` (`@obj_1`).',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const user1 = { name: "John", address: { city: "Surat" } };
const user2 = user1;
user2.address.city = "Mumbai";`,
      steps: [
        {
          label: '1. Allocate nested address & user1',
          detail:
            'Inner `{ city: "Surat" }` allocates `@obj_1`; outer `{ name: "John", address: @obj_1 }` allocates `@obj_2`; `user1` stores `@obj_2`.',
        },
        {
          label: '2. Alias user2 = user1',
          detail:
            '`user2` copies the pointer `@obj_2`. `@obj_2` now has 2 active references.',
        },
        {
          label: '3. Mutate user2.address.city = "Mumbai"',
          detail:
            'Engine follows `user2 -> @obj_2 -> address (@obj_1)` and overwrites `city` inside `@obj_1` to `"Mumbai"`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Both `user1` and `user2` point to `@obj_2`, which points to `@obj_1`. Mutating `@obj_1` is visible through both variables.',
      diagram: `Stack                 Heap
user1: @obj_2 ───┐
                 ├──▶ @obj_2 { name:"John", address: @obj_1 }
user2: @obj_2 ───┘                                     │
                                                       ▼
                                           @obj_1 { city: "Mumbai" }`,
    },
    realWorldUseCases: [
      {
        title: 'Reference-based state stores skipping updates after `.push()`',
        scenario:
          'If a store writes `items.push(newItem); commitState(items);`, any subscriber comparing `prevItems === items` sees the exact same array Heap address and assumes nothing changed. Returning `[...items, newItem]` allocates a new Heap reference cleanly.',
        exampleCode: `// Broken (mutated reference equals itself):
// items.push(next); notifyIfChanged(prevItems, items);

// Clean immutable update:
// const nextItems = [...items, next];`,
      },
      {
        title: 'Sorting or reversing shared caller arrays',
        scenario:
          '`Array.prototype.sort()` and `.reverse()` mutate arrays in place! Running `items.sort(...)` directly on shared state mutates the original caller array unexpectedly. Use `[...items].sort(...)` or ES2023 `.toSorted(...)`.',
      },
    ],
    commonMistakes: [
      {
        title: 'Mutating an array in place with `.sort()` or `.splice()` before setting state',
        brokenCode: `const prices = [300, 100, 200];
const sorted = prices.sort((a, b) => a - b);
console.log(prices); // [100, 200, 300] — original array mutated!
console.log(prices === sorted); // true`,
        explanation:
          '`.sort()` returns a reference to the exact same mutated array instead of creating a new sorted copy.',
        fix: 'Copy first with `[...prices].sort(...)` or use ES2023 `prices.toSorted(...)`.',
      },
    ],
    whenToUse: [
      'Building and filling a brand-new local object or array inside a helper before returning it is fast and completely safe because nothing else points to it yet.',
    ],
    whenToAvoid: [
      'Never edit objects or arrays directly when they come from shared application state, history snapshots, function arguments, or shared caches—make a fresh copy first.',
    ],
    thingsWorthRemembering: [
      'Writing `b = a` shares the address; it does NOT copy the object.',
      'Changing `b.x = 1` edits the shared object; writing `b = {}` creates a separate object.',
      'Methods like `.push()`, `.pop()`, `.splice()`, and `.sort()` change the original array in place.',
    ],
    furtherExperimentation: [
      {
        title: 'Test city mutation & reassignment in Memory Visualizer',
        instruction:
          'Step through `2. Object Assignment & Nested Mutation`, then change `"Mumbai"` using the city mutator or edit the code to add `user2 = { name: "New" }`.',
        whatToWatch:
          'Watch the `Shared (2 refs)` badge drop to `1 ref` as soon as `user2` is reassigned to a fresh Heap object.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Working with Objects & Reference Comparison',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects#comparing_objects',
        source: 'MDN',
        note: 'Why object bindings hold references and how identity comparisons behave.',
      },
    ],
    relatedTopicIds: [
      'week-1/primitive-vs-reference',
      'week-1/shallow-copy',
      'week-1/deep-copy-structured-clone',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: objectReferencesMutationQuestions,
};
