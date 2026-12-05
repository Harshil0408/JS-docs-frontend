import type { TopicContentBundle } from '@/content/types';
import { objectReferencesMutationQuestions } from '@/content/week-1/module-b/questions/object-references-mutation';

export const objectReferencesMutationBundle: TopicContentBundle = {
  topicId: 'week-1/object-references-mutation',
  guide: {
    problemSolved:
      'In frontend apps, mutating an object that another component, hook, or cache still points to causes some of the hardest-to-trace UI bugs: skipped React re-renders, corrupted undo histories, and mysterious cross-screen state changes.',
    understanding: [
      'When you write `const user2 = user1`, JavaScript does NOT duplicate the `user1` object. Both `user1` and `user2` end up holding the exact same Heap pointer—two variable names acting as aliases for one shared object in memory.',
      'Because both variables point to the same Heap node, editing `user2.address.city = "Mumbai"` alters the shared Heap record directly. When anything later reads `user1.address.city`, it reads `"Mumbai"`, even though you never touched `user1` directly.',
      'Reassigning a variable (`user2 = { name: "Asha" }`) is completely different from mutating a property (`user2.name = "Asha"`). Reassigning changes which Heap box `user2` points to on the Stack; mutating changes what is inside the existing Heap box.',
    ],
    howItWorks: [
      'In the Heap, nested objects are stored as separate Heap nodes connected by pointers. In `user1 = { name: "John", address: { city: "Surat" } }`, `user1` points to `@obj_1`, and `@obj_1.address` points to `@obj_2`.',
      'Any alias—whether `const user2 = user1`, an element inside an array, or a React `useState` snapshot—pointing to `@obj_1` or `@obj_2` immediately sees in-place mutations. Meanwhile, React’s `setUser(user2)` compares `Object.is(prevUser, user2)`: if both still point to `@obj_1`, React assumes nothing changed and skips re-rendering.',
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
        title: 'React `useState` skipping re-renders after `.push()` or direct edits',
        scenario:
          'If you run `items.push(newItem); setItems(items);`, React sees the exact same array Heap pointer (`prevItems === items`) and bails out of re-rendering. Returning `[...items, newItem]` creates a new Heap reference so React knows state changed.',
        exampleCode: `// Broken in React:
// items.push(next); setItems(items);

// Correct:
// setItems((prev) => [...prev, next]);`,
      },
      {
        title: 'Sorting or reversing prop arrays inside components',
        scenario:
          '`Array.prototype.sort()` and `.reverse()` mutate arrays in place! Running `props.items.sort(...)` mutates your parent component’s array directly—breaking React’s immutability rules and triggering strict-mode bugs. Use `[...props.items].sort(...)` or `.toSorted(...)`.',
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
      'Mutating a freshly created local object/array before returning it from a helper is fast, clean, and safe because no external alias points to it yet.',
    ],
    whenToAvoid: [
      'Never mutate objects or arrays passed in as React props, Zustand/Redux state, function arguments owned by callers, or cached API responses.',
    ],
    thingsWorthRemembering: [
      'Assigning `b = a` copies the Heap reference, creating an alias—not a clone.',
      'Property writes (`b.x = 1`) mutate the shared Heap object; variable reassignment (`b = {}`) breaks the alias.',
      'Methods like `.push()`, `.pop()`, `.splice()`, `.sort()`, and `.reverse()` mutate arrays in place.',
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
