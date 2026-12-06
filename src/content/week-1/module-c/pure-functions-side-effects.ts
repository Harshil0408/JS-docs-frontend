import type { TopicContentBundle } from '@/content/types';
import { pureFunctionsSideEffectsQuestions } from '@/content/week-1/module-c/questions/pure-functions-side-effects';

export const pureFunctionsSideEffectsBundle: TopicContentBundle = {
  topicId: 'week-1/pure-functions-side-effects',
  guide: {
    sectionHeadings: {
      intro: 'Keeping Math & Rules Separate From Real-World Side Effects',
      internals: 'Why Predictable Functions Make React & Caching Safe',
      fitTitle: 'Code That Should Always Stay Pure',
      avoidTitle: 'Where Side Effects Belong Instead',
    },
    problemSolved:
      'If calling the exact same function twice with the exact same cart returns two different prices, or secretly changes another part of the page, bugs become frustrating to track down. Separating predictable helper functions from network, timer, and DOM updates keeps your app reliable and easy to test.',
    understanding: [
      'A **pure function** keeps two simple promises: (1) Give it the same inputs and it always gives the exact same output, and (2) It changes nothing outside itself.',
      'A **side effect** is anything else a function touches outside returning a value—editing a caller array, changing an outer variable, fetching an API, writing to storage, or reading `Date.now()`.',
      'Real apps obviously need side effects (showing toast alerts, saving files, fetching data). The trick is keeping business rules (taxes, filters, validations) in pure functions, and putting side effects cleanly inside event handlers or React effects.',
    ],
    howItWorks: [
      'Because pure functions rely ONLY on their inputs and change nothing outside, their answers are safe to cache by input (`Map`) and never break when React runs components twice in development Strict Mode.',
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
      'Keep price math, validation checks, formatters, array sorting, and React component rendering strictly pure.',
    ],
    whenToAvoid: [
      'Do not avoid real-world actions altogether—put API calls, timers, logging, and storage writes intentionally inside click handlers, `useEffect`, or Server Actions.',
    ],
    thingsWorthRemembering: [
      'Pure = same inputs always give the same answer + changes nothing outside.',
      'Reading mutable outer variables or `Date.now()` inside a helper makes tests flaky—pass them as inputs instead.',
      'Pure functions are effortless to unit test with zero setup.',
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
