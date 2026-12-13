import type { TopicContentBundle } from '@/content/types';
import { shallowCopyQuestions } from '@/content/week-1/module-b/questions/shallow-copy';

export const shallowCopyBundle: TopicContentBundle = {
  topicId: 'week-1/shallow-copy',
  guide: {
    sectionHeadings: {
      intro: 'Quick One-Level Copies—And Their Hidden Nested Catch',
      internals: 'What Spread Syntax Actually Copies',
      fitTitle: 'Best Places for Shallow Copies',
      avoidTitle: 'When Shallow Copying Is Not Enough',
    },
    officialDefinition: {
      definition:
        'A **shallow copy** (`{ ...obj }`, `Object.assign({}, obj)`, `[...arr]`, `arr.slice()`) allocates a fresh outer container and duplicates ONLY direct top-level properties; nested object or array values continue referencing the exact same Heap instances as the source.',
      simpleExplanation:
        'Shallow spread lets you swap top-level properties safely (`{ ...user, name: "Ava" }`) without editing the original object, yet any nested objects (`user.address`) remain shared unless explicitly spread layer-by-layer.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Top-Level Isolation',
        explanation:
          '`copy.name = "Ava"` changes only the newly allocated outer box—`original.name` stays intact.',
      },
      {
        term: 'Shared Nested Pointers',
        explanation:
          '`copy.address === original.address` remains `true` after spread `{ ...original }`, so modifying `copy.address.city` leaks into `original`.',
      },
    ],
    basicSyntax: {
      title: 'One-Level Object Spread vs Layered Nested Copy',
      code: `const original = { name: "John", address: { city: "Surat" } };
const layered = { ...original, address: { ...original.address, city: "Pune" } };
console.log(original.address.city, layered.address.city);`,
      output: 'Surat Pune',
      parts: [
        { token: '...original', meaning: 'Copies outer keys (`name`, `address` reference).' },
        { token: 'address: { ...original.address }', meaning: 'Clones the modified nested level too so `original` stays isolated.' },
      ],
    },
    problemSolved:
      'You often want to change one property on an object or add an item to an array without changing the original data. Spread (`{ ...obj }`, `[...arr]`) solves this cleanly for top-level fields, while leaving nested objects shared if you do not watch out.',
    understanding: [
      'A shallow copy creates one brand-new outer object or array, then copies each top-level property into it—just one level deep.',
      'Top-level strings, numbers, and booleans (`name`, `age`) become completely separate. Changing `copy.name` never changes `original.name`.',
      'The surprise comes from nested objects and arrays (`address`, `tags`). Because the outer object only holds their memory addresses, a shallow copy copies those addresses too—so changing `copy.address.city` still changes `original.address.city`.',
    ],
    howItWorks: [
      '`{ ...original }` and `Object.assign({}, original)` both copy own enumerable properties one level deep. Notice `Object.assign(target, src)` writes straight into `target`, whereas `{ ... }` always creates a new plain object.',
      'For arrays, `[...items]` and `items.slice()` create a new outer array, while any object elements sitting inside still point to the same Heap boxes.',
    ],
    practicalExamples: [
      {
        title: 'Top-level isolation vs nested leak with spread',
        context:
          'Editing a top-level string stays isolated while editing a nested object leaks back.',
        code: `const original = {
  name: "John",
  address: { city: "Surat" }
};

const copy = { ...original };
copy.name = "Asha";
copy.address.city = "Mumbai";

console.log("original:", original.name, original.address.city);
console.log("copy:", copy.name, copy.address.city);`,
        output: 'original: John Mumbai | copy: Asha Mumbai',
        explanation:
          '`copy.name` changed independently, but `copy.address` and `original.address` pointed to the exact same nested Heap object.',
      },
      {
        title: 'Safe nested update using layered spread (structural sharing)',
        context:
          'How React/Redux/Zustand update nested state immutably without cloning the entire tree.',
        code: `const state = {
  user: { name: "John", address: { city: "Surat" } },
  settings: { theme: "dark" }
};

const nextState = {
  ...state,
  user: {
    ...state.user,
    address: { ...state.user.address, city: "Mumbai" }
  }
};

console.log(state.user.address.city, "->", nextState.user.address.city);
console.log("settings shared:", state.settings === nextState.settings);`,
        output: 'Surat -> Mumbai | settings shared: true',
        explanation:
          'We copied only the modified path (`state -> user -> address`), leaving `state.settings` untouched and safely shared.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const a = { count: 1, meta: { active: true } };
const b = { ...a };
b.count = 2;
b.meta.active = false;`,
      steps: [
        {
          label: '1. Allocate a',
          detail: '`meta` allocates `@obj_1`; `a` allocates `@obj_2 { count: 1, meta: @obj_1 }`.',
        },
        {
          label: '2. Shallow spread b = { ...a }',
          detail:
            'Allocates `@obj_3 { count: 1, meta: @obj_1 }`. Note both `@obj_2` and `@obj_3` point to `@obj_1`!',
        },
        {
          label: '3. b.count = 2',
          detail: 'Updates `count` inside `@obj_3` only. `a.count` stays `1`.',
        },
        {
          label: '4. b.meta.active = false',
          detail: 'Mutates `@obj_1` directly. Both `a.meta.active` and `b.meta.active` become `false`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Top-level copies diverge (`@obj_2` vs `@obj_3`), yet nested `meta`/`address` stays shared (`@obj_1`).',
      diagram: `a: @obj_2 { count: 1, meta: @obj_1 } ──┐
                                         ├──▶ @obj_1 { active: false }
b: @obj_3 { count: 2, meta: @obj_1 } ──┘`,
    },
    realWorldUseCases: [
      {
        title: 'Immutable form & UI state updates (`updateForm`)',
        scenario:
          'Updating `form.billing.zip` immutably requires spreading both `form` and `form.billing`, whereas flat fields like `form.email` only need one spread `{ ...form, email }`.',
      },
      {
        title: 'Merging default options in reusable functions',
        scenario:
          'Writing `const opts = { ...DEFAULT_OPTIONS, ...userOptions }` safely creates a merged config object without mutating `DEFAULT_OPTIONS`.',
      },
    ],
    commonMistakes: [
      {
        title: 'Passing a non-empty target as the first arg to `Object.assign(defaults, overrides)`',
        brokenCode: `const defaults = { timeout: 3000 };
const config = Object.assign(defaults, { timeout: 5000 });
console.log(defaults.timeout); // 5000 — mutated defaults in place!`,
        explanation:
          '`Object.assign` mutates and returns its VERY FIRST argument. Always pass `{}` first when creating a copy.',
        fix: 'Use `{ ...defaults, ...overrides }` or `Object.assign({}, defaults, overrides)`.',
      },
      {
        title: 'Spreading an array of objects and thinking elements are cloned',
        brokenCode: `const tasks = [{ title: "Write tests", done: false }];
const next = [...tasks];
next[0].done = true; // Mutates tasks[0] too!`,
        explanation:
          '`[...tasks]` copies the element object references into a new array.',
        fix: 'Map over items when editing an element: `tasks.map((t, i) => (i === 0 ? { ...t, done: true } : t))`.',
      },
    ],
    whenToUse: [
      'Use spread (`{ ...obj }`, `[...arr]`) for quick flat edits and layered updates in app state (`{ ...state, user: { ...state.user, name: "Ava" } }`).',
    ],
    whenToAvoid: [
      'Avoid plain one-level shallow copies when another part of your code will mutate deeply nested properties—use `structuredClone()` or copy each changed nested layer.',
    ],
    thingsWorthRemembering: [
      'Spread syntax and `Object.assign({}, src)` copy only ONE level deep.',
      'Any nested object or array inside stays shared between original and copy.',
      'For safe nested updates in application state, copy every parent level along the path you change.',
    ],
    furtherExperimentation: [
      {
        title: 'Watch nested shared edge in Spread vs Object.assign',
        instruction:
          'Run `3. Shallow Copy with Spread` and `4. Shallow Copy with Object.assign()` in the Memory Visualizer.',
        whatToWatch:
          'Notice top-level boxes are separate (`1 ref` each), while the nested `address`/`flags` box displays `Shared (2 refs)`.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Shallow Copy Glossary & Spread Syntax',
        url: 'https://developer.mozilla.org/en-US/docs/Glossary/Shallow_copy',
        source: 'MDN',
        note: 'Exact structural difference between 1-level shallow copies and deep copies.',
      },
    ],
    relatedTopicIds: [
      'week-1/object-references-mutation',
      'week-1/deep-copy-structured-clone',
      'week-1/pure-functions-side-effects',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: shallowCopyQuestions,
};
