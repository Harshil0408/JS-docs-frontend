import type { TopicContentBundle } from '@/content/types';
import { pureFunctionsSideEffectsQuestions } from '@/content/week-1/module-c/questions/pure-functions-side-effects';

export const pureFunctionsSideEffectsBundle: TopicContentBundle = {
  topicId: 'week-1/pure-functions-side-effects',
  guide: {
    problemSolved:
      'Have you ever called a function twice with the exact same arguments and gotten two different answers, or watched a UI component break because another function secretly mutated a shared array? Separating pure computations from intentional side effects makes code testable, cacheable, and predictable.',
    understanding: [
      'A **pure function** obeys two strict promises: (1) Same inputs always produce the exact same output, and (2) It causes zero observable **side effects** outside its return value.',
      'A side effect is anything a function does besides computing and returning a value—mutating an argument object/array, changing a variable in outer scope, writing to `localStorage`, firing a `fetch` request, logging to the console, or reading `Date.now()` / `Math.random()`.',
      'Side effects aren’t bad—real apps exist to render DOM, fetch APIs, and save data! The engineering skill is pushing pure logic (validation, pricing, sorting, state derivation) into pure functions, and isolating side effects at clear boundaries like React `useEffect`, event handlers, or API layers.',
    ],
    howItWorks: [
      'Because pure functions depend ONLY on their parameters and mutate nothing outside, they possess **referential transparency**: you could replace `calculateTotal(100, 18)` with `118` or cache its result in a memoization table (`Map`) without changing program behavior.',
      'React’s entire rendering model assumes your component render functions and `useMemo` callbacks are pure—which is why React Strict Mode intentionally double-invokes renders in development to expose hidden mutations or side effects.',
    ],
    practicalExamples: [
      {
        title: 'Pure discount calculation vs impure mutating calculation',
        context:
          'Calling both functions twice with the same cart reveals drift and input corruption.',
        code: `function applyDiscountPure(items, pct) {
  return items.map((item) => ({
    ...item,
    price: Number((item.price * (1 - pct / 100)).toFixed(2))
  }));
}

let calls = 0;
function applyDiscountImpure(items, pct) {
  calls += 1; // Side effect 1: mutates external state
  items.forEach((item) => {
    item.price -= calls * 10; // Side effect 2: mutates caller objects!
  });
  return items;
}

const cart = [{ name: "Mouse", price: 1000 }];
console.log("Pure 1:", applyDiscountPure(cart, 10)[0].price);
console.log("Pure 2:", applyDiscountPure(cart, 10)[0].price);
console.log("Original cart untouched:", cart[0].price);`,
        output: 'Pure 1: 900 | Pure 2: 900 | Original cart untouched: 1000',
        explanation:
          'Every call to `applyDiscountPure` returns `900` without touching `cart`, whereas `applyDiscountImpure` breaks determinism and mutates `cart`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const items = [{ price: 200 }];
const next = items.map(i => ({ ...i, price: i.price * 0.9 }));`,
      steps: [
        {
          label: '1. Input items untouched',
          detail: '`items` points to `@arr_1` holding `@obj_1 { price: 200 }`.',
        },
        {
          label: '2. Map creates fresh copies',
          detail:
            'Callback creates `@obj_2 { price: 180 }` and `.map` places it into `@arr_2`.',
        },
        {
          label: '3. Compare original vs output',
          detail: '`items[0].price` is still `200`; `next[0].price` is `180`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Pure functions read inputs and emit fresh outputs without touching external state or mutating inputs.',
      diagram: `Pure:   (cart, 10) ──▶ [No mutations, no globals] ──▶ New Cart (always identical)
Impure: (cart, 10) ──▶ [Mutates cart + changes externalCount] ──▶ Drifting Output`,
    },
    realWorldUseCases: [
      {
        title: 'React state reducers and `useMemo` selectors',
        scenario:
          'Derived data (filtered search results, shopping cart subtotals) should be computed purely from state and props—never mutating `state.items` or kicking off `fetch` inside render.',
      },
      {
        title: 'Memoizing expensive calculations cleanly',
        scenario:
          'You can only cache `memoize(fn)` safely if `fn` is pure; caching an impure function returns stale wrong answers when external state changes.',
      },
    ],
    commonMistakes: [
      {
        title: 'Using `items.sort()` directly inside a React render or selector',
        brokenCode: `function Leaderboard({ players }) {
  // Mutates props.players array in place during render!
  const ranked = players.sort((a, b) => b.score - a.score);
  return ranked[0]?.name;
}`,
        explanation:
          'Mutating a prop violates React purity and causes bugs when Strict Mode renders components twice or other components read `players`.',
        fix: 'Copy first: `[...players].sort(...)` or `players.toSorted(...)`.',
      },
      {
        title: 'Reading `new Date()` directly inside a business calculation',
        brokenCode: `function isExpired(expiryIso) {
  return Date.now() > Date.parse(expiryIso); // Depends on hidden clock!
}`,
        explanation:
          'Hardcoding `Date.now()` makes unit tests flaky across timezones and dates.',
        fix: 'Accept `nowMs = Date.now()` as an optional parameter (`isExpired(expiryIso, nowMs = Date.now())`) so tests can pass deterministic timestamps.',
      },
    ],
    whenToUse: [
      'Keep business calculations, formatters, validators, reducers, and React render bodies strictly pure.',
    ],
    whenToAvoid: [
      'Do not avoid side effects altogether—isolate I/O (`fetch`, DOM focus, analytics, persistence) cleanly inside event handlers, effects, or dedicated service functions.',
    ],
    thingsWorthRemembering: [
      'Pure = deterministic output + zero observable side effects.',
      'Even reading mutable outer variables makes a function impure if those variables can change.',
      'Isolating pure logic makes unit testing instant with zero mocks.',
    ],
    furtherExperimentation: [
      {
        title: 'Call Pure vs Impure 3 times in a row',
        instruction:
          'Click `Call applyDiscountPure` 3 times, then click `Call applyDiscountImpure` 3 times.',
        whatToWatch:
          'Notice Pure’s output stays identical while Impure drifts downward and corrupts `impureCart` on every click.',
      },
    ],
    relatedTopicIds: [
      'week-1/shallow-copy',
      'week-1/pass-by-value',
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
  questions: pureFunctionsSideEffectsQuestions,
};
