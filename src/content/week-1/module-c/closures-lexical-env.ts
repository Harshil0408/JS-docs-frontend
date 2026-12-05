import type { TopicContentBundle } from '@/content/types';
import { closuresLexicalEnvQuestions } from '@/content/week-1/module-c/questions/closures-lexical-env';

export const closuresLexicalEnvBundle: TopicContentBundle = {
  topicId: 'week-1/closures-lexical-env',
  guide: {
    problemSolved:
      'Normal local variables disappear the moment a function returns. Yet real programs need functions that remember private state across future clicks, timers, or API calls—without dumping everything into fragile global variables where any script can tamper with it.',
    understanding: [
      'Imagine creating a function inside another function. Normally, the outer function finishes executing and disappears from the call stack. But what happens if you return the inner function and call it later?',
      'The inner function can still access and even update variables declared in the outer function—long after the outer function has returned.',
      'This happens because JavaScript functions retain a live link to the lexical environment in which they were created. That combination of a function and its captured lexical environment is called a **closure**.',
    ],
    howItWorks: [
      'Every function object in the Heap stores an internal `[[Environment]]` pointer referring to the scope that was active when that function was defined.',
      'Normally, when `createBankAccount(1000)` returns, its Call Stack frame pops off. If nothing held onto inner functions, its `balance` variable would become unreachable and garbage-collected. Because `createBankAccount` returns `{ deposit, withdraw, getBalance }`, those methods stay reachable in the caller—and their `[[Environment]]` keeps `createBankAccount`’s Lexical Environment alive on the Heap.',
      'Crucially, closures capture the *live binding*, not a frozen copy of the value. Calling `deposit(250)` mutates the exact same `balance` binding that `getBalance()` reads next.',
    ],
    practicalExamples: [
      {
        title: 'Private Bank Account factory with encapsulated balance & history',
        context:
          'Outer code can only interact through the returned methods—never mutate `balance` directly.',
        code: `function createBankAccount(initialBalance) {
  let balance = initialBalance;
  const history = [];

  return {
    deposit(amount) {
      if (amount <= 0) return false;
      balance += amount;
      history.push({ type: "deposit", amount, balance });
      return true;
    },
    getBalance() {
      return balance;
    },
    getHistory() {
      return history.map((entry) => ({ ...entry }));
    }
  };
}

const account = createBankAccount(1000);
account.deposit(250);
account.balance = 999999; // Only adds an unrelated public key!
console.log(account.getBalance());`,
        output: '1250',
        explanation:
          '`deposit` and `getBalance` share the same retained Lexical Environment created by `createBankAccount(1000)`.',
      },
      {
        title: 'Two factory calls create two independent closures',
        context:
          'Each invocation allocates a separate Lexical Environment so accounts never bleed into each other.',
        code: `function makeCounter(start = 0) {
  let count = start;
  return () => ++count;
}

const counterA = makeCounter(0);
const counterB = makeCounter(100);
console.log(counterA(), counterA(), counterB());`,
        output: '1 2 101',
        explanation:
          '`counterA` and `counterB` hold pointers to two completely separate `makeCounter()` environments.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `function createCounter() {
  let n = 0;
  return function inc() {
    n += 1;
    return n;
  };
}
const next = createCounter();
console.log(next());`,
      steps: [
        {
          label: '1. Call createCounter()',
          detail:
            'Pushes `createCounter()`, allocates `n = 0`, and creates `inc` with `[[Environment]] -> createCounter() Env`.',
        },
        {
          label: '2. createCounter() returns inc',
          detail:
            '`createCounter()` pops off the Call Stack, yet its environment stays reachable because `next` references `inc`.',
        },
        {
          label: '3. Call next()',
          detail:
            '`inc()` pushes on the stack, looks up `n` via its captured `[[Environment]]`, updates `n` from `0` to `1`, and returns `1`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Even after `createBankAccount()` pops from the Call Stack, the returned methods keep its environment alive.',
      diagram: `Call Stack                       Heap / Captured Closure Env
┌─────────────────────────┐      ┌─────────────────────────────────┐
│ createBankAccount()     │      │ createBankAccount Env (ALIVE)   │
│ [POPPED after return]   │      │   let balance = 1250            │
├─────────────────────────┤      │   const history = [...]         │
│ Global                  │      └───────────────▲─────────────────┘
│   account ──▶ { deposit ├──────────────────────┘ ([[Environment]])
└─────────────────────────┘`,
    },
    realWorldUseCases: [
      {
        title: 'Debouncing search inputs & rate limiters',
        scenario:
          'A `debounce(fn, delay)` helper closes over `let timerId;` so every keystroke clears the previous timeout and schedules a fresh one.',
      },
      {
        title: 'Understanding React "stale closures" in `useEffect` and event handlers',
        scenario:
          'When a `setInterval` inside `useEffect(..., [])` captures `count` from the initial render’s execution context, it forever logs `0` because that closure captured render #1’s `count` binding. Passing a functional updater `setCount(c => c + 1)` or adding `count` to dependencies solves it.',
      },
      {
        title: 'Lightweight state stores (like Zustand’s `createStore`)',
        scenario:
          'A closure holds `let state` and `const listeners = new Set()` privately, exposing only `getState`, `setState`, and `subscribe`.',
      },
    ],
    commonMistakes: [
      {
        title: 'Stale closure capturing an old render/argument snapshot',
        brokenCode: `function setupLogger(val) {
  return () => console.log("Logged:", val);
}
let current = "A";
const log = setupLogger(current);
current = "B";
log(); // Logs "A", not "B"!`,
        explanation:
          '`setupLogger` captured its own local parameter `val` (which received `"A"`), not the caller’s `current` variable.',
        fix: 'Capture a shared getter or mutable container object, or recreate the closure when the value changes.',
      },
      {
        title: 'Returning internal mutable arrays directly from a closure',
        brokenCode: `function createCart() {
  const items = [];
  return {
    add: (item) => items.push(item),
    getItems: () => items // Leaks mutable reference!
  };
}`,
        explanation:
          'Returning `items` directly lets external callers run `cart.getItems().length = 0`, bypassing private control.',
        fix: 'Return a defensive copy: `getItems: () => items.map((i) => ({ ...i }))`.',
      },
    ],
    whenToUse: [
      'Use closures to encapsulate private state, build factories (`createLogger`, `createStore`), implement debounce/throttle/memoize utilities, and attach context to event callbacks.',
    ],
    whenToAvoid: [
      'Be careful holding long-lived closures (timers, global listeners) that reference huge DOM nodes or megabyte datasets—because the closure keeps its entire captured environment alive against garbage collection.',
    ],
    thingsWorthRemembering: [
      'Closures are created automatically whenever a function retains access to outer bindings.',
      'Closures capture live variable bindings (so mutations inside or outside that shared binding are visible), not static value copies.',
      'Every outer invocation produces a separate closure environment.',
    ],
    furtherExperimentation: [
      {
        title: 'Test private balance encapsulation in the Bank Account Lab',
        instruction:
          'Deposit ₹250, withdraw ₹100, then click "Test Encapsulation: Try account.balance = 999999".',
        whatToWatch:
          'Observe `getBalance()` still return the exact private closure balance while transaction history stays intact.',
      },
    ],
    relatedTopicIds: [
      'week-1/lexical-scope-chain',
      'week-1/iife-modules',
      'week-1/currying-partial-application',
      'week-1/garbage-collection',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: closuresLexicalEnvQuestions,
};
