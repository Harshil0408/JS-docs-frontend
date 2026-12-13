import type { TopicContentBundle } from '@/content/types';
import { callbacksHofQuestions } from '@/content/week-1/module-c/questions/callbacks-hof';

export const callbacksHofBundle: TopicContentBundle = {
  topicId: 'week-1/callbacks-hof',
  guide: {
    sectionHeadings: {
      intro: 'Passing Functions as Steps Instead of Repeating Loops',
      internals: 'How map, filter, reduce, and find Run Your Function',
      fitTitle: 'Best Uses for Built-In Array Helpers',
      avoidTitle: 'When a Regular Loop Works Better',
    },
    officialDefinition: {
      definition:
        'JavaScript functions are first-class Heap objects that can be assigned to bindings, passed as **callback** arguments into other functions, or returned as results; any function accepting or returning another function is a **Higher-Order Function (HOF)**.',
      simpleExplanation:
        'Instead of writing manual `for` loops everywhere, you hand a tiny behavior callback (`(item) => ...`) to a reusable Higher-Order Function like `.map()`, `.filter()`, or an event listener.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'First-Class Function',
        explanation:
          'A function treated identically to numbers/objects as data: storable in variables/arrays, passable as arguments, and returnable from calls.',
      },
      {
        term: 'Callback & Inversion of Control',
        explanation:
          'Passing the function reference (`handleClick` without `()`) so the receiver calls it at the right moment (NOT executing `handleClick()` prematurely at setup time!).',
      },
    ],
    basicSyntax: {
      title: 'Callback Reference vs Deferred Thunk Invocation',
      code: `function runTwice(stepFn, value) {
  return stepFn(stepFn(value));
}

const double = (n) => n * 2;
console.log(runTwice(double, 5)); // pass double WITHOUT () -> 20`,
      output: '20',
      parts: [
        { token: 'runTwice(double, 5)', meaning: 'Passes the function object `double` itself so `runTwice` controls when it executes.' },
        { token: 'stepFn(stepFn(value))', meaning: 'Invokes `double(5) -> 10`, then `double(10) -> 20`.' },
      ],
    },
    problemSolved:
      'Writing `for (let i = 0; ...)` loops everywhere mixes up loop counters with your business rules and clutters code with temporary arrays. Passing small functions into `.map()`, `.filter()`, and `.reduce()` lets you focus only on what to do with each item.',
    understanding: [
      'In JavaScript, functions can be saved in variables or handed into other functions just like numbers or strings.',
      'A callback is a function you pass into another function so it runs when needed. Any function that takes a callback or returns a new function is called a Higher-Order Function (HOF).',
      'Built-in array helpers like `.map()`, `.filter()`, and `.find()` are Higher-Order Functions. They run the loop behind the scenes and call your function for each element.',
    ],
    howItWorks: [
      'Array helpers pass `(item, index, originalArray)` into your function step by step, though they finish differently:',
      '- `.map()` transforms every element into a brand-new array of the same length.',
      '- `.filter()` keeps only elements where your callback returns `true`.',
      '- `.reduce()` combines every item into one summary value (a total, object, or lookup map).',
      '- `.find()`, `.some()`, and `.every()` stop early the moment they find the match.',
    ],
    practicalExamples: [
      {
        title: 'Custom `myMap` and `myFilter` side-by-side',
        context:
          'Seeing how array HOFs work internally removes any magic around `.map()` and `.filter()`.',
        code: `function myMap(arr, cb) {
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    out.push(cb(arr[i], i, arr));
  }
  return out;
}

function myFilter(arr, cb) {
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    if (cb(arr[i], i, arr)) out.push(arr[i]);
  }
  return out;
}

const prices = [120, 450, 80, 300];
const premiumWithTax = myMap(myFilter(prices, (p) => p >= 200), (p) => p * 1.18);
console.log(premiumWithTax);`,
        output: '[531, 354]',
        explanation:
          '`myFilter` keeps `[450, 300]`, then `myMap` transforms each item into a tax-included price without mutating `prices`.',
      },
      {
        title: 'Using `.reduce()` to index records by ID for O(1) lookup',
        context:
          'Real frontend normalization pattern converting an API array into an ID dictionary.',
        code: `const users = [
  { id: "u1", name: "Asha" },
  { id: "u2", name: "Dev" }
];

const byId = users.reduce((acc, user) => {
  acc[user.id] = user;
  return acc;
}, {});

console.log(byId.u2.name);`,
        output: 'Dev',
        explanation:
          'Starting from `{}`, each callback invocation adds one entry and returns the accumulator for the next element.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `[4, 9, 12, 18].find((n) => n > 10);`,
      steps: [
        {
          label: 'Index 0: item = 4',
          detail: 'Callback evaluates `4 > 10` -> `false`. Continue.',
        },
        {
          label: 'Index 1: item = 9',
          detail: 'Callback evaluates `9 > 10` -> `false`. Continue.',
        },
        {
          label: 'Index 2: item = 12',
          detail: 'Callback evaluates `12 > 10` -> `true`. Return `12` immediately.',
        },
        {
          label: 'Short-circuit',
          detail: 'Index 3 (`18`) is never visited.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'A Higher-Order Function owns the loop and delegates each item test/transform to your callback.',
      diagram: `[4, 9, 12, 18] ──▶ HOF Loop
                     ├── i=0: cb(4)  -> false
                     ├── i=1: cb(9)  -> false
                     └── i=2: cb(12) -> true  ──▶ Short-circuit & return 12!`,
    },
    realWorldUseCases: [
      {
        title: 'Filtering and transforming UI data collections cleanly',
        scenario:
          '`const visibleItems = todos.filter((t) => !t.archived).map((t) => ({ id: t.id, title: t.title }));` chains pure HOFs cleanly without mutating source arrays.',
      },
      {
        title: 'Validating permissions or form fields with `.every()` / `.some()`',
        scenario:
          '`const allValid = fields.every((f) => f.errors.length === 0)` stops at the very first invalid field.',
      },
    ],
    commonMistakes: [
      {
        title: 'Using `.map()` purely for side effects instead of `.forEach()`',
        brokenCode: `items.map((item) => {
  saveToCache(item); // Missing return, builds useless [undefined, ...] array!
});`,
        explanation:
          '`.map()` allocates a new result array of equal length. Ignoring its return value wastes memory and misleads readers.',
        fix: 'Use `.forEach()` (or a `for...of` loop) when performing side effects, and reserve `.map()` strictly for returning transformed values.',
      },
      {
        title: 'Forgetting `return` inside `.reduce()` when updating an accumulator',
        brokenCode: `const sum = [1, 2, 3].reduce((acc, n) => {
  acc + n; // Forgot return! Next acc is undefined -> NaN
}, 0);`,
        explanation:
          'Whatever your callback returns becomes the next `acc`. Missing `return` passes `undefined` to iteration 2.',
        fix: 'Return explicitly (`{ return acc + n; }`) or use a concise arrow (`(acc, n) => acc + n`).',
      },
    ],
    whenToUse: [
      'Use `.map`, `.filter`, `.reduce`, `.find`, `.some`, and `.every` to turn arrays cleanly without mutating the original list.',
    ],
    whenToAvoid: [
      'Avoid `.forEach()` when you need `await` step by step or want to stop early with `break`—use a plain `for...of` loop instead.',
    ],
    thingsWorthRemembering: [
      '`.find()`, `.some()`, and `.every()` stop as soon as they know the answer; `.map()` and `.filter()` check all items.',
      'Give `.reduce()` a starting value (`0`, `{}`, `[]`) so empty arrays do not throw.',
      '`.forEach()` returns `undefined`—use `.map()` when building a new array.',
    ],
    furtherExperimentation: [
      {
        title: 'Compare `myFilter`, `myFind`, and `myReduce` traces',
        instruction:
          'Switch between `myFilter`, `myFind`, `mySome`, and `myReduce` in the HOF Playground and edit the callback condition.',
        whatToWatch:
          'Watch `Short-circuited` appear on `myFind` and `mySome` the instant a match hits.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Callback Function Glossary & First-Class Functions',
        url: 'https://developer.mozilla.org/en-US/docs/Glossary/Callback_function',
        source: 'MDN',
        note: 'How synchronous and asynchronous callbacks pass control to Higher-Order Functions.',
      },
    ],
    relatedTopicIds: [
      'week-1/function-forms',
      'js-arrays/foreach-vs-map',
      'week-1/closures-lexical-env',
      'week-1/function-composition',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: callbacksHofQuestions,
};
