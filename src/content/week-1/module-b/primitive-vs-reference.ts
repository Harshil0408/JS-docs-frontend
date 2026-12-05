import type { TopicContentBundle } from '@/content/types';
import { primitiveVsReferenceQuestions } from '@/content/week-1/module-b/questions/primitive-vs-reference';

export const primitiveVsReferenceBundle: TopicContentBundle = {
  topicId: 'week-1/primitive-vs-reference',
  guide: {
    problemSolved:
      'Every time you copy a string or number in JavaScript, the copy lives completely on its own. Yet when you assign an object or array to a new variable, editing the copy often changes the original too. Knowing the split between primitive values and heap references prevents most accidental state corruption.',
    understanding: [
      'JavaScript splits all values into two camps: 7 primitive types (`string`, `number`, `boolean`, `undefined`, `null`, `symbol`, `bigint`) and everything else—objects, arrays, functions, `Date`, `Map`, `Set`—which are Reference types.',
      'Primitives are small, immutable values. When you run `let a = 42; let b = a;`, `b` receives its own independent copy of `42`. Changing `b = 99` leaves `a` untouched at `42`. Even `"hello".toUpperCase()` never modifies `"hello"` in place; it produces a brand-new string.',
      'Reference types can grow arbitrarily large and change shape over time, so JavaScript allocates them in Heap memory instead of squeezing them directly into a variable slot. The variable binding on the Stack simply stores an internal pointer (reference) to that Heap location.',
    ],
    howItWorks: [
      'Because variable bindings hold direct values for primitives vs pointers for objects, strict equality (`===`) behaves accordingly:',
      '- For primitives, `===` compares the actual value (`"hi" === "hi"` is `true`).',
      '- For objects, `===` compares whether both variables hold the *same Heap pointer*, NOT whether their keys and values happen to match (`{ id: 1 } === { id: 1 }` is `false` because two literals allocate two distinct Heap objects).',
      'That single rule explains why React’s `useEffect` dependency array, `React.memo`, and `Object.is` care deeply about whether an object kept the same reference or got recreated.',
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
        title: 'React `useEffect` and `useMemo` dependency checks',
        scenario:
          'React checks dependencies using `Object.is` (nearly identical to `===`). Passing an inline `{ page: 1 }` object literal on every render creates a new Heap reference each render, causing `useEffect` to re-run infinitely unless memoized or broken into primitive dependencies (`page`).',
        exampleCode: `// Avoid: new object reference every render
// useEffect(() => { fetchPage(filter); }, [{ page }]);

// Better: depend on the primitive value directly
// useEffect(() => { fetchPage({ page }); }, [page]);`,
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
      'Pass and compare primitives (IDs, strings, numbers, booleans) in React dependency arrays and map keys whenever possible—equality checks stay O(1) and predictable.',
    ],
    whenToAvoid: [
      'Avoid using fresh object/array literals as dependency values or Map keys unless you intentionally want identity-per-allocation.',
    ],
    thingsWorthRemembering: [
      'All 7 primitives are immutable and compared by value.',
      'Objects, arrays, and functions are reference types stored on the Heap and compared by reference identity (`===`).',
      '`typeof null === "object"` is a historical quirk; `null` is a primitive.',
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
