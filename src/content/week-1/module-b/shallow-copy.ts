import type { TopicContentBundle } from '@/content/types';
import { shallowCopyQuestions } from '@/content/week-1/module-b/questions/shallow-copy';

export const shallowCopyBundle: TopicContentBundle = {
  topicId: 'week-1/shallow-copy',
  guide: {
    problemSolved:
      'You often want to update one field on an object or add an item to an array without mutating the original. Spread syntax (`{ ...obj }`, `[...arr]`) and `Object.assign()` give you a quick new top-level container—but hiding inside them is a classic nested-mutation trap.',
    understanding: [
      'A shallow copy creates a brand-new outer object or array on the Heap, then copies each top-level property value from the source into that new container—just one level deep.',
      'For top-level primitive properties (like `name: "John"` or `age: 25`), the copy is completely independent. Changing `copy.name = "Asha"` will not affect `original.name`.',
      'However, if a top-level property holds an object or array pointer (like `address: @obj_2` or `tags: @arr_1`), the shallow copy copies that exact pointer! Both `original` and `copy` now share the same nested object—so `copy.address.city = "Mumbai"` still mutates `original.address.city`.',
    ],
    howItWorks: [
      'Both `{ ...original }` and `Object.assign({}, original)` do the same one-level property copy for enumerable own keys (with one subtle difference: `Object.assign(target, src)` mutates `target` in place and triggers setters on `target`, whereas object spread always creates a fresh plain object).',
      'Similarly, `[...items]` and `items.slice()` shallow-copy an array: pushing a new item onto the outer array is safe, while mutating an object element inside the array (`copy[0].done = true`) mutates the original’s element too.',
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
        title: 'Immutable form & state updates in React (`setForm`)',
        scenario:
          'Updating `form.billing.zip` requires spreading both `form` and `form.billing`, whereas flat fields like `form.email` only need one spread `{ ...form, email }`.',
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
      'Use spread (`{ ...obj }`, `[...arr]`) for flat updates and layered structural-sharing updates in React state.',
    ],
    whenToAvoid: [
      'Avoid single-level shallow copies when the copy will undergo arbitrary deep mutations (such as cloning draft trees or nested configs)—use `structuredClone()` or layered updates instead.',
    ],
    thingsWorthRemembering: [
      'Spread and `Object.assign({}, src)` copy ONLY one level deep.',
      'Nested objects and arrays remain shared references after a shallow copy.',
      'Structural sharing copies only the ancestor path you actually modify.',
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
