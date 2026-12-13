import type { TopicContentBundle } from '@/content/types';
import { primitiveVsReferenceQuestions } from '@/content/week-1/module-b/questions/primitive-vs-reference';

export const primitiveVsReferenceBundle: TopicContentBundle = {
  topicId: 'week-1/primitive-vs-reference',
  guide: {
    sectionHeadings: {
      intro: 'Why Numbers Copy Themselves While Objects Share One Location',
      internals: 'How Equality Checks Differ for Values vs Pointers',
      fitTitle: 'When Simple Values Make Apps Faster',
      avoidTitle: 'Watch Out With Object Comparisons',
    },
    officialDefinition: {
      definition:
        'ECMAScript separates all runtime values into seven immutable primitive types (`string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`) stored/copied by value, and `Object` types (plain objects, arrays, functions, maps, sets) manipulated via shared Heap memory references.',
      simpleExplanation:
        'Copying a primitive (`let b = a`) gives `b` its own completely independent value; assigning an object (`let obj2 = obj1`) copies only its pointer address so both variables view the exact same Heap object.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Value Comparison (`===` on Primitives)',
        explanation:
          'Compares actual content directly: `"abc" === "abc"` is `true` regardless of where each string originated.',
      },
      {
        term: 'Reference Identity (`===` on Objects)',
        explanation:
          'Compares pointer addresses rather than contents: `{ id: 1 } === { id: 1 }` is `false` because two separate Heap boxes were allocated.',
      },
    ],
    basicSyntax: {
      title: 'Primitive Value Equality vs Object Reference Equality',
      code: `const x = "js";
const y = "js";
const objA = { id: 1 };
const objB = { id: 1 };
console.log(x === y, objA === objB); // true false`,
      output: 'true false',
      parts: [
        { token: 'x === y', meaning: 'Primitives match directly by value (`true`).' },
        { token: 'objA === objB', meaning: 'Two separate `{ id: 1 }` object literals point to distinct Heap addresses (`false`).' },
      ],
    },
    problemSolved:
      'Think about copying a price number into a new variable: changing the second number never touches the first. Yet doing the exact same thing with a user object often changes the original too. Knowing how JavaScript stores small values vs big objects stops surprise data edits before they happen.',
    understanding: [
      'JavaScript divides all data into two groups: 7 simple primitives (`string`, `number`, `boolean`, `undefined`, `null`, `symbol`, `bigint`) and reference objects (plain objects `{}` , arrays `[]`, functions, `Date`, `Map`, `Set`).',
      'Simple values like numbers and strings cannot be modified inside. When you copy `let b = a`, `b` gets its very own separate copy of that value.',
      'Objects and arrays can grow large and change over time, so copying the whole object on every assignment would be slow. Instead, JavaScript stores the object in Heap memory and puts only its address pointer inside your variable.',
    ],
    howItWorks: [
      'Because variables store direct values for numbers/strings versus addresses for objects, `===` compares them differently:',
      '- For primitives, `===` checks if both values match (`"hi" === "hi"` is `true`).',
      '- For objects, `===` checks if both variables point to the EXACT same memory box, NOT whether they look identical inside (`{ id: 1 } === { id: 1 }` is `false`).',
      'That is why dependency checks, memoization caches (`WeakMap`), and state selectors treat inline `{ page: 1 }` literals created inside loops/callbacks as brand-new distinct keys every time.',
    ],
    practicalExamples: [
      {
        title: 'Independent primitive copy vs shared object reference',
        context:
          'Comparing reassignment on numbers against property writes on objects.',
        code: `let priceA = 100;
let priceB = priceA;
priceB = 200;

const itemA = { price: 100 };
const itemB = itemA;
itemB.price = 200;

console.log("Primitives:", priceA, priceB);
console.log("Objects:", itemA.price, itemB.price);`,
        output: 'Primitives: 100 200 | Objects: 200 200',
        explanation:
          '`priceA` and `priceB` hold separate numbers, whereas `itemA` and `itemB` both hold the same Heap pointer.',
      },
      {
        title: 'Two identical object literals still fail `===`',
        context:
          'Why creating a fresh object inside a React render triggers downstream re-renders even when properties didn’t change.',
        code: `const config1 = { retries: 3 };
const config2 = { retries: 3 };
const configAlias = config1;

console.log("Different allocations:", config1 === config2);
console.log("Same allocation:", config1 === configAlias);`,
        output: 'Different allocations: false | Same allocation: true',
        explanation:
          '`config1` and `config2` live at different Heap addresses (`@obj_1` vs `@obj_2`). Only `configAlias` shares `@obj_1`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `let score = 10;
let copyScore = score;
copyScore = 25;`,
      steps: [
        {
          label: '1. Declare score = 10',
          detail: 'Stack binding `score` holds primitive `10`.',
        },
        {
          label: '2. Declare copyScore = score',
          detail: 'Value `10` is copied directly into `copyScore`’s slot.',
        },
        {
          label: '3. Reassign copyScore = 25',
          detail:
            '`copyScore` updates to `25`; `score` remains `10` because no Heap object is shared.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Primitives live directly inside Stack bindings; objects allocate on the Heap and leave pointers behind.',
      diagram: `Stack Bindings                  Heap Memory
┌───────────────────┐
│ priceA: 100       │           (Primitives need no Heap box)
│ priceB: 200       │
├───────────────────┤           ┌───────────────────────────┐
│ itemA:  @obj_1 ───┼──────────▶│ @obj_1  { price: 200 }    │
│ itemB:  @obj_1 ───┼──────────▶│                           │
└───────────────────┘           └───────────────────────────┘`,
    },
    realWorldUseCases: [
      {
        title: 'Memoization caches & UI selector change detection (`Object.is` / `===`)',
        scenario:
          'Caching utilities and change-detection engines check dependencies using `Object.is` (nearly identical to `===`). Constructing an inline `{ page: 1 }` object literal on every invocation allocates a fresh Heap reference each run, causing caches to miss unless keyed by primitive values (`page`).',
        exampleCode: `// Unstable identity: fresh object address every call
const buildKey = (page) => ({ page });
console.log(Object.is(buildKey(1), buildKey(1))); // false!

// Stable check: depend on primitive value directly
console.log(Object.is(1, 1)); // true!`,
      },
    ],
    commonMistakes: [
      {
        title: 'Checking `typeof null === "object"` and treating `null` like an object',
        brokenCode: `function readName(user) {
  if (typeof user === "object") {
    return user.name; // Crashes if user is null!
  }
}`,
        explanation:
          '`null` is a primitive value, even though `typeof null` historically returns `"object"` due to a legacy JS quirk.',
        fix: 'Always guard with `if (user !== null && typeof user === "object")` or optional chaining `user?.name`.',
      },
    ],
    whenToUse: [
      'Pass and check simple IDs, strings, numbers, and booleans in cache dependency lists and `Map` keys—checking equality stays super fast and clear.',
    ],
    whenToAvoid: [
      'Avoid putting brand-new `{ ... }` or `[ ... ]` literals directly into lookup tables or `Map` keys unless you really want a fresh lookup key every run.',
    ],
    thingsWorthRemembering: [
      'The 7 simple types copy by value and stay independent.',
      'Objects, arrays, and functions save a pointer address in memory and compare by identity (`===`).',
      '`typeof null === "object"` is just an old JavaScript quirk; `null` is a primitive value.',
    ],
    furtherExperimentation: [
      {
        title: 'Inspect primitive vs object allocation',
        instruction:
          'Switch between `1. Primitive Assignment` and `7. Reference Comparison` in the Memory Visualizer.',
        whatToWatch:
          'Notice how primitives show no Heap boxes at all, while `{ id: 1 }` literals produce distinct `@obj_1` and `@obj_2` cards.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: JavaScript Data Types & Reference Semantics',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures',
        source: 'MDN',
        note: 'The 7 primitive types, Object reference behavior, and equality checks.',
      },
    ],
    relatedTopicIds: [
      'week-1/object-references-mutation',
      'week-1/pass-by-value',
      'week-1/shallow-copy',
    ],
  },
  questionDistribution: {
    mcq: 2,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: primitiveVsReferenceQuestions,
};
