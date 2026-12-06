import type { TopicContentBundle } from '@/content/types';
import { closuresLexicalEnvQuestions } from '@/content/week-1/module-c/questions/closures-lexical-env';

export const closuresLexicalEnvBundle: TopicContentBundle = {
  topicId: 'week-1/closures-lexical-env',
  guide: {
    sectionHeadings: {
      intro: 'How Functions Keep Private Memories After Returning',
      internals: 'Why Captured Variables Stay Alive in Memory',
      fitTitle: 'Where Closures Shine in Real Code',
      avoidTitle: 'Memory Traps to Avoid With Closures',
    },
    problemSolved:
      'Normally a function’s local variables vanish as soon as it returns. Yet apps need counters, settings, and helper state that survive across user clicks and timers—without storing everything in open global variables that any script can overwrite.',
    understanding: [
      'Imagine creating an inner function inside an outer function and returning that inner function. Even after the outer function finishes running and leaves the Call Stack, the inner function can still read and update variables from that outer function.',
      'That behavior is called a **closure**: a function paired with its remembered outer variables.',
      'Closures exist because functions hold onto live outer bindings, making true private data possible in JavaScript—outside code can only interact through the functions you return.',
    ],
    howItWorks: [
      'Every function object stores a hidden `[[Environment]]` link pointing to the outer scope where it was born.',
      'Even after `createBankAccount(1000)` returns and pops off the stack, the returned `{ deposit, getBalance }` functions still point to that `balance` variable on the Heap—keeping it safe from garbage collection until nobody needs those functions anymore. Crucially, closures share the live variable itself, not a frozen copy.',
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
      'Use closures to hide private data (`createBankAccount`, `createStore`), remember timer IDs (`debounce`, `throttle`), or build specialized helper functions.',
    ],
    whenToAvoid: [
      'Be careful keeping long-lived timers or global event closures that accidentally hang onto huge arrays or detached DOM nodes—clear those listeners when unmounting.',
    ],
    thingsWorthRemembering: [
      'Every inner function automatically forms a closure over variables it uses from outside.',
      'Closures keep a live connection to outer variables, not an old snapshot.',
      'Each call to a factory function creates its own separate closure memory.',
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
