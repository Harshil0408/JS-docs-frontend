import type { TopicContentBundle } from '@/content/types';
import { callbacksHofQuestions } from '@/content/week-1/module-c/questions/callbacks-hof';

export const callbacksHofBundle: TopicContentBundle = {
  topicId: 'week-1/callbacks-hof',
  guide: {
    problemSolved:
      'Writing manual `for` loops everywhere forces you to repeat index setup, bounds checking, and temporary arrays while mixing *how* to iterate with *what* you want to do. Passing functions as callbacks into Higher-Order Functions separates iteration mechanics from your domain logic.',
    understanding: [
      'In JavaScript, functions are first-class values—just like strings or objects. You can store a function in a variable, put it inside an array, pass it as an argument to another function, or return a fresh function from inside one.',
      'A **callback** is simply a function you hand to another function so it can call your function later. A **Higher-Order Function (HOF)** is any function that takes a callback as an input, returns a function as an output, or both.',
      'Array methods like `.map()`, `.filter()`, `.reduce()`, `.find()`, `.some()`, and `.every()` are built-in HOFs. They handle the `for` loop internally and delegate the per-item decision—transform, keep, accumulate, or match—to your callback.',
    ],
    howItWorks: [
      'Each array HOF invokes your callback with `(currentElement, index, sourceArray)` on each step—and different HOFs decide whether to continue or stop early:',
      '- `.map()` and `.filter()` always visit every element and return a brand-new array.',
      '- `.reduce()` carries an accumulator `acc` across every element to fold the array down to one summary value (a total, lookup map, or grouped object).',
      '- `.find()`, `.some()`, and `.every()` **short-circuit**: the instant they find the answer, they exit the loop immediately without inspecting remaining items.',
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
        title: 'Rendering lists and filtering tables in React',
        scenario:
          '`todos.filter(t => !t.archived).map(t => <TodoRow key={t.id} todo={t} />)` chains pure HOFs directly in JSX without mutating props.',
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
      'Use `.map`, `.filter`, `.reduce`, `.find`, `.some`, and `.every` to express data transformations clearly and immutably.',
    ],
    whenToAvoid: [
      'Avoid `.forEach()` when you need `await` sequentially or early `break`/`return`—use a standard `for...of` loop instead (`forEach` ignores `break` and does not await async callbacks).',
    ],
    thingsWorthRemembering: [
      '`.find()`, `.some()`, and `.every()` short-circuit early; `.map()`, `.filter()`, and `.forEach()` visit all elements.',
      'Always pass an explicit `initialValue` to `.reduce()` so empty arrays don’t throw a `TypeError`.',
      '`.forEach()` always returns `undefined`.',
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
    relatedTopicIds: [
      'week-1/function-forms',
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
