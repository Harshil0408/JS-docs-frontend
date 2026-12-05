import type { PracticeQuestion } from '@/content/types';

export const closuresLexicalEnvQuestions: PracticeQuestion[] = [
  {
    id: 'cl-q1',
    topicId: 'week-1/closures-lexical-env',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'closure-definition',
    learningObjective: 'Explain how inner functions retain access to outer variables after return',
    prompt:
      'When `makeCounter()` finishes running and pops off the Call Stack, how can the returned `increment()` function still update `count`?',
    explanation:
      'Every function carries a hidden internal `[[Environment]]` link to the Lexical Environment where it was defined. While `increment` stays reachable, `makeCounter`’s Lexical Environment remains alive in memory.',
    hints: ['Did returning `increment` destroy `makeCounter`’s Lexical Environment or keep a link to it?'],
    options: [
      'The returned function holds a hidden reference (`[[Environment]]`) keeping `makeCounter`’s Lexical Environment alive in Heap memory',
      'JavaScript moves `count` onto `globalThis` when `makeCounter` exits',
      'Returning copies the initial numeric snapshot of `count` permanently',
      'The Call Stack leaves `makeCounter`’s stack frame open permanently',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: closures pair a function with its preserved Lexical Environment, letting private bindings outlive stack pop.',
      '`count` stays completely private—never exposed globally.',
      'Closures keep a live mutable binding, NOT a frozen copy.',
      'The Call Stack frame pops immediately; only the enclosing Lexical Environment stays in memory.',
    ],
  },
  {
    id: 'cl-q2',
    topicId: 'week-1/closures-lexical-env',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'independent-factory-closures',
    learningObjective: 'Recognize that each outer factory invocation allocates a separate closure state',
    prompt:
      'If you run `const c1 = makeCounter(); const c2 = makeCounter();`, and call `c1()` three times, what does calling `c2()` return?',
    explanation:
      'Calling `makeCounter()` twice creates TWO separate Function Execution Contexts and therefore two isolated Lexical Environments, so `c1` and `c2` each own private `count` state.',
    hints: ['How many separate Lexical Environments were allocated by two calls to `makeCounter()`?'],
    options: [
      '`1`, because each call to `makeCounter()` creates an independent Lexical Environment for its returned closure',
      '`4`, because closures returned from the same function share one state object',
      '`0`, because `c1()` already exhausted `makeCounter`',
      '`ReferenceError` on `c2()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: per-call Lexical Environments isolate instance state cleanly without classes.',
      'State is only shared between closures created INSIDE the *same* invocation (e.g. `inc` and `dec` returned together).',
      'Each invocation creates fresh initial bindings.',
      '`c2` works independently without error.',
    ],
  },
  {
    id: 'cl-q3',
    topicId: 'week-1/closures-lexical-env',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'shared-sibling-closures',
    learningObjective: 'Distinguish sibling closures sharing one outer environment vs separate factory calls',
    prompt:
      'Suppose `createWallet()` declares `let balance = 100` and returns `{ deposit, getBalance }`. When you call `deposit(50)` then `getBalance()`, why does `getBalance()` see `150`?',
    explanation:
      'Both `deposit` and `getBalance` were born inside the exact same `createWallet()` invocation, so their `[[Environment]]` links point to the identical Lexical Environment containing `balance`.',
    hints: ['Check whether `deposit` and `getBalance` were created in one `createWallet()` call or two.'],
    options: [
      'Sibling functions returned from the same `createWallet()` call share one Lexical Environment for `balance`',
      '`deposit` pushes `50` onto `Object.prototype`',
      '`getBalance()` reads `deposit`’s local stack variables',
      'JavaScript syncs all closures inside objects automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: returning `{ deposit, getBalance }` lets multiple public methods collaborate over one encapsulated private variable.',
      '`balance` stays lexical and private, never on prototypes.',
      'Only `createWallet`’s shared enclosing environment is seen by both.',
      'Sharing requires originating in the exact same outer scope invocation.',
    ],
  },
  {
    id: 'cl-q4',
    topicId: 'week-1/closures-lexical-env',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'encapsulation-privacy',
    learningObjective: 'Compare closure privacy vs plain object property protection',
    prompt:
      'With `const wallet = createWallet(100)` using a closed-over `let balance`, why can external callers NOT corrupt `balance` by writing `wallet.balance = -9999`?',
    explanation:
      'Unlike plain properties on `wallet`, closed-over lexical variables cannot be accessed or overwritten from outside via dot notation; writing `wallet.balance = -9999` merely attaches an unrelated property leaving the enclosed `balance` untouched.',
    hints: ['Can external code reach inside another function’s private Lexical Environment?'],
    options: [
      'Private lexical bindings inside closures are inaccessible from outside except through the returned methods',
      '`Object.freeze` runs automatically on every object returned from functions',
      'Dot notation forbids negative numbers',
      'Closures rewrite `wallet` as a Symbol',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: only functions defined inside `createWallet` can read or update the closed-over `balance` binding.',
      'The returned object `{ deposit, getBalance }` isn’t frozen; `balance` simply doesn’t live as a property on it.',
      'Plain object properties accept negative numbers.',
      '`wallet` remains a plain object whose methods guard `balance` invariants.',
    ],
  },
  {
    id: 'cl-q5',
    topicId: 'week-1/closures-lexical-env',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'memoize-closure-pattern',
    learningObjective: 'Understand how closures power stateful utilities like `memoize`, `debounce`, and `once`',
    prompt:
      'In `function debounce(fn, delay) { let timerId; return (...args) => { clearTimeout(timerId); timerId = setTimeout(() => fn(...args), delay); }; }`, why is `let timerId` declared inside `debounce` rather than inside the returned arrow function?',
    explanation:
      '`timerId` must persist *between* keystrokes so the next call can cancel the previous call’s timer. Putting `let timerId` inside the returned arrow would reset it on every event!',
    hints: ['Compare scope lifetime: per outer `debounce()` setup vs per returned callback invocation.'],
    options: [
      'Putting `timerId` in the enclosing `debounce` scope keeps it alive across repeated calls to the returned debounced handler',
      'Arrow functions forbid declaring `let` variables inside their body',
      'Inside `setTimeout`, only outer `let` bindings survive over 100ms',
      '`clearTimeout` only reads global or outer bindings',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: separating once-per-instance state (`debounce` scope) from per-invocation args (`returned` scope) is the essence of closure utilities.',
      'Arrow functions support `let` normally—it would just reset on every keystroke!',
      'Delay length has no relation to variable survival.',
      '`clearTimeout` takes whatever timer ID value is passed to it.',
    ],
  },
  {
    id: 'cl-q6',
    topicId: 'week-1/closures-lexical-env',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'stale-closure-react-event',
    learningObjective: 'Diagnose "stale closure" bugs when a timer or callback closes over an immutable primitive snapshot',
    prompt:
      'In a UI component re-rendering per state update, `let count = 0` on render #1 attaches `setTimeout(() => console.log(count), 3000)`. User clicks increment three times quickly so render #4 has `let count = 3`. At t = 3s, the timer prints `0`! Why?',
    explanation:
      'Each render creates a brand-new `count` binding in that render’s Execution Context. The timer from render #1 closed over render #1’s `count = 0` environment forever, completely unaware of render #4’s separate `count = 3` binding!',
    hints: ['Notice each render re-invokes the component function, allocating a NEW `count` binding rather than mutating render #1’s binding.'],
    options: [
      'The callback closed over render #1’s own `count` environment (`0`), whereas subsequent renders created brand-new `count` bindings',
      '`setTimeout` rounds values below 5 down to 0',
      'Clicking rapidly clears closure references in the Heap',
      'Numbers become immutable across `setTimeout` calls automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: stale closures happen when long-lived callbacks hold an older render’s separate Execution Context binding instead of reading a mutable `ref.current` or resetting via cleanup/updater (`c => c + 1`).',
      '`setTimeout` never modifies numbers.',
      'Closures preserve their captured environment reliably—that’s why `0` printed!',
      'Render #1’s `count` never mutated because each render ran a fresh function call.',
    ],
  },
  {
    id: 'cl-q7',
    topicId: 'week-1/closures-lexical-env',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'rate-limiter-closure',
    learningObjective: 'Design an isolated sliding-counter / rate-limiter closure per API route',
    prompt:
      'You need independent rate limiters for `loginApi` (max 5/min) and `searchApi` (max 30/min). Why does `const checkLogin = createRateLimiter(5); const checkSearch = createRateLimiter(30);` naturally keep their hit counters separated?',
    explanation:
      'Each call to `createRateLimiter(limit)` produces a distinct Lexical Environment enclosing both its specific `limit` and its private `calls` counter/timestamps.',
    hints: ['Recall how separate invocations of a factory function allocate Lexical Environments.'],
    options: [
      'Each invocation creates an isolated Lexical Environment enclosing its own `limit` and private state for that returned limiter function',
      'Functions with different names in `const` share automatic prefixes in Heap',
      'Closure state isolates based on the numeric value `5` vs `30`',
      'ES modules freeze numeric counters per export line',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: factory functions + closures give clean per-instance encapsulation without boilerplate class fields.',
      'Even anonymous factories isolate per call cleanly.',
      'Even `createRateLimiter(5)` called twice gives two completely separate limiters.',
      'State isolation comes from distinct Execution Context Lexical Environments per factory call.',
    ],
  },
  {
    id: 'cl-q8',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'two-counters-isolated',
    learningObjective: 'Trace two separate closure instances incrementing independently',
    prompt: 'What is logged by this snippet?',
    codeSnippet: `function makeAdder(step) {
  let acc = 0;
  return () => {
    acc += step;
    return acc;
  };
}
const add2 = makeAdder(2);
const add5 = makeAdder(5);
console.log(add2(), add2(), add5());`,
    explanation:
      '`add2` closes over `{ step: 2, acc: 0 }`, returning `2` then `4`. `add5` owns its own environment `{ step: 5, acc: 0 }`, returning `5`.',
    hints: ['Keep `add2`’s private `acc` completely separate from `add5`’s private `acc`.'],
    options: ['2 4 5', '2 4 9', '2 2 5', '7 9 5'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `add2()` -> `2`, `add2()` -> `4`, `add5()` -> `5`.',
      '`9` assumes `add2` and `add5` shared `acc`.',
      '`add2` persists `acc` across calls (`2 -> 4`).',
      '`step` stays `2` for `add2` and `5` for `add5`.',
    ],
    executionSequence: [
      '`makeAdder(2)` creates Env#1 (`step=2, acc=0`) for `add2`.',
      '`makeAdder(5)` creates Env#2 (`step=5, acc=0`) for `add5`.',
      '`add2()` updates Env#1 `acc` to `2`; second `add2()` -> `4`.',
      '`add5()` updates Env#2 `acc` to `5`.',
    ],
  },
  {
    id: 'cl-q9',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'sibling-methods-share-env',
    learningObjective: 'Trace shared outer binding updated by sibling methods inside one closure',
    prompt: 'What prints after calling `.next()` and `.reset()`?',
    codeSnippet: `function createSeq(start) {
  let n = start;
  return {
    next: () => ++n,
    reset: () => { n = start; },
  };
}
const s = createSeq(10);
console.log(s.next(), s.next());
s.reset();
console.log(s.next());`,
    explanation:
      'Both `.next` and `.reset` share the same `n` and `start` bindings inside `createSeq(10)`’s Lexical Environment: `11, 12`, then `reset()` sets `n = 10`, so next `.next()` returns `11`.',
    hints: ['Notice `++n` increments BEFORE returning (`pre-increment`).'],
    options: [
      '11 12 then 11',
      '10 11 then 10',
      '11 12 then 13',
      '11 12 then 1',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `++n` returns `11`, `12`; `reset()` restores `n = 10`, so `++n` returns `11` again.',
      '`++n` is prefix increment, returning incremented values `11, 12`.',
      '`s.reset()` updates shared `n` in the closure environment back to `start` (`10`).',
      '`start` is `10`, not `0`.',
    ],
    executionSequence: [
      '`createSeq(10)` binds `start = 10`, `n = 10`.',
      'First `s.next()` increments `n` to `11`; second increments to `12`.',
      '`s.reset()` assigns `n = 10`.',
      'Third `s.next()` increments `10` to `11`.',
    ],
  },
  {
    id: 'cl-q10',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'secret-property-shadow-trap',
    learningObjective: 'Demonstrate external property write cannot breach closure privacy',
    prompt: 'What gets logged?',
    codeSnippet: `function createVault() {
  let code = "SECRET";
  return {
    read: () => code,
  };
}
const vault = createVault();
vault.code = "HACKED";
console.log(vault.read(), vault.code);`,
    explanation:
      '`vault.code = "HACKED"` merely sets a plain property on the returned object `{ read, code }`. `vault.read()` resolves lexical variable `code` inside `createVault`’s closure -> `"SECRET"`.',
    hints: ['Separate lexical identifier `code` inside `read()` from object property `vault.code`.'],
    options: [
      'SECRET HACKED',
      'HACKED HACKED',
      'SECRET undefined',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: lexical closure binding `code` stays untouched (`"SECRET"`), while public object property `vault.code` becomes `"HACKED"`.',
      '`read()` resolves bare identifier `code` via Lexical Environment, NOT `this.code`.',
      '`vault.code = "HACKED"` added a normal property onto `vault`.',
      '`vault` is not frozen, so adding property `.code` throws no error.',
    ],
    executionSequence: [
      '`createVault()` binds private `code = "SECRET"` and returns `{ read }`.',
      '`vault.code = "HACKED"` attaches a new property onto `vault` object.',
      '`vault.read()` evaluates bare variable `code` from closure -> `"SECRET"`; `vault.code` -> `"HACKED"`.',
    ],
  },
  {
    id: 'cl-q11',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'multi-level-closure-chain',
    learningObjective: 'Trace nested three-level closures mutating outer vs middle bindings',
    prompt: 'Carefully trace `outer` and `middle` bindings. What logs?',
    codeSnippet: `function outer(x) {
  let total = x;
  return function middle(y) {
    let mult = 2;
    return function inner(z) {
      total += (y + z) * mult;
      return total;
    };
  };
}
const runA = outer(10)(5);
console.log(runA(1), runA(2));`,
    explanation:
      '`outer(10)` initializes `total = 10`; `middle(5)` locks `y = 5, mult = 2` and returns `inner`. Call `runA(1)`: `total += (5 + 1)*2 = 10 + 12 = 22`. Call `runA(2)`: `total += (5 + 2)*2 = 22 + 14 = 36`.',
    hints: ['`runA` reuses the single `total` from `outer(10)` and `y=5, mult=2` from `middle(5)`!'],
    options: ['22 36', '22 24', '12 14', '22 14'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `10 + 12 = 22`, then `22 + 14 = 36`.',
      'Second call receives `z = 2` -> `(5 + 2) * 2 = 14` added to `22` = `36`.',
      '`outer(10)` started `total` at `10`, not `0`.',
      '`total` persists and accumulates across `runA(1)` and `runA(2)`.',
    ],
    executionSequence: [
      '`outer(10)` sets `total = 10`.',
      '`(5)` runs `middle(5)` (`y = 5, mult = 2`) and returns `runA = inner`.',
      '`runA(1)`: `total = 10 + (5 + 1) * 2 = 22`.',
      '`runA(2)`: `total = 22 + (5 + 2) * 2 = 36`.',
    ],
  },
  {
    id: 'cl-q12',
    topicId: 'week-1/closures-lexical-env',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'counter-shared-outer-bug',
    learningObjective: 'Spot declaring closure state at module top level instead of inside the factory function',
    prompt:
      'Why do `counterA()` and `counterB()` interfere with each other’s counts here?',
    codeSnippet: `let count = 0;
function createCounter() {
  return () => ++count;
}
const counterA = createCounter();
const counterB = createCounter();`,
    explanation:
      '`let count = 0` sits in module scope outside `createCounter()`, so every closure created by `createCounter()` shares that single global/module `count`!',
    hints: ['Where is `let count = 0` declared?'],
    options: [
      '`count` was declared outside `createCounter()`, so all returned closures share one module-level `count` instead of per-call environments',
      'Arrow functions always share outer bindings globally',
      'Prefix `++count` skips closure isolation',
      '`const` breaks closure isolation',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: moving `let count = 0;` INSIDE `createCounter()` gives each call its own independent Lexical Environment.',
      'Arrow functions isolate per-factory-call just like `function` expressions.',
      'Pre-increment updates whichever `count` binding lives on the lexical chain.',
      '`const` has zero effect on closure encapsulation.',
    ],
  },
  {
    id: 'cl-q13',
    topicId: 'week-1/closures-lexical-env',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'memoize-falsy-cache-bug',
    learningObjective: 'Fix a memoization closure using truthy check `if (cache[key])` instead of `in`/`has`',
    prompt:
      '`memoizeOne(fn)` skips returning cached `0`, `false`, or `""` results because it checks `if (cache[arg])` instead of `arg in cache` / `cache.has(arg)`! Fix `memoizeOne` so falsy return values (`0`, `false`, `""`, `undefined`) cache cleanly and `fn` runs only once per distinct argument.',
    codeSnippet: `function memoizeOne(fn) {
  const cache = {};
  return (arg) => {
    if (cache[arg]) return cache[arg];
    const res = fn(arg);
    cache[arg] = res;
    return res;
  };
}`,
    starterCode: `function memoizeOne(fn) {
  const cache = {};
  return (arg) => {
    if (cache[arg]) return cache[arg];
    const res = fn(arg);
    cache[arg] = res;
    return res;
  };
}`,
    explanation:
      'Replacing the plain object truthiness check with `const cache = new Map(); if (cache.has(arg)) return cache.get(arg);` handles falsy results (`0`, `false`, `""`, `null`, `undefined`) AND preserves `"1"` vs `1` key types cleanly!',
    hints: [
      'Use `const cache = new Map();` and `if (cache.has(arg)) return cache.get(arg);`.',
    ],
    testCases: [
      {
        id: 'cl-fix-1',
        description: 'caches falsy return values like 0 and false without recomputing',
        assertionCode:
          'let runs = 0; const fn = memoizeOne((n) => { runs += 1; return n * 0; }); assert.equal(fn(5), 0); assert.equal(fn(5), 0); assert.equal(runs, 1);',
      },
      {
        id: 'cl-fix-2',
        description: 'distinguishes string "5" vs number 5 using Map',
        assertionCode:
          'let runs = 0; const fn = memoizeOne((x) => { runs += 1; return typeof x; }); assert.equal(fn(5), "number"); assert.equal(fn("5"), "string"); assert.equal(runs, 2);',
      },
    ],
  },
  {
    id: 'cl-q14',
    topicId: 'week-1/closures-lexical-env',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'bank-negative-withdrawal-fix',
    learningObjective: 'Fix invariant enforcement and shared closure state inside a factory account',
    prompt:
      '`createAccount(initial)` exposes `balance` via `deposit` and `withdraw`, but currently allows negative deposits/withdrawals AND doesn’t block overdrafts when `amount > balance`. Fix `createAccount(initial)` so invalid amounts (`<= 0` or `withdraw > balance`) return `false` without mutating balance, while valid updates return `true`, and `getBalance()` returns current balance.',
    codeSnippet: `function createAccount(initial) {
  let balance = initial;
  return {
    deposit(amount) {
      balance += amount;
      return true;
    },
    withdraw(amount) {
      balance -= amount;
      return true;
    },
    getBalance() {
      return balance;
    },
  };
}`,
    starterCode: `function createAccount(initial) {
  let balance = initial;
  return {
    deposit(amount) {
      balance += amount;
      return true;
    },
    withdraw(amount) {
      balance -= amount;
      return true;
    },
    getBalance() {
      return balance;
    },
  };
}`,
    explanation:
      'Validating inputs (`typeof amount === "number" && amount > 0`, and `amount <= balance` in `withdraw`) guarantees state invariants strictly inside the closure.',
    hints: [
      'Check `if (amount <= 0 || Number.isNaN(amount)) return false;` in both methods, and `if (amount > balance) return false;` in `withdraw`.',
    ],
    testCases: [
      {
        id: 'cl-fix2-1',
        description: 'handles valid deposit and withdrawal cleanly',
        assertionCode:
          'const acc = createAccount(100); assert.equal(acc.deposit(50), true); assert.equal(acc.withdraw(40), true); assert.equal(acc.getBalance(), 110);',
      },
      {
        id: 'cl-fix2-2',
        description: 'blocks negative amounts and overdrafts preserving private balance',
        assertionCode:
          'const acc = createAccount(50); assert.equal(acc.deposit(-10), false); assert.equal(acc.withdraw(60), false); assert.equal(acc.withdraw(0), false); assert.equal(acc.getBalance(), 50);',
      },
    ],
  },
  {
    id: 'cl-q15',
    topicId: 'week-1/closures-lexical-env',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'once-wrapper-impl',
    learningObjective: 'Implement the classic `once(fn)` closure decorator',
    prompt:
      'Implement `once(fn)` returning a wrapped function that executes `fn(...args)` ONLY on its first call, caches its return value in a closure, and returns that same cached result on every subsequent call without invoking `fn` again.',
    requirements: [
      'Forward all arguments (`...args`) on the first invocation.',
      'Preserve and return the first invocation’s return value (even if falsy like `0`, `false`, or `undefined`) on subsequent calls.',
      'Ensure `fn` executes at most once per wrapper instance.',
    ],
    examples: [
      {
        input: 'const init = once((x) => x * 2); init(5); init(99)',
        output: '10 (on both calls)',
      },
    ],
    starterCode: `function once(fn) {
  // Run fn at most once using private closure flags
}`,
    explanation:
      'Because `ran` and `result` live privately in `once`’s Lexical Environment, `once` guarantees idempotent single-run initialization anywhere.',
    hints: ['Track `let ran = false; let result;` and check `if (!ran) { ran = true; result = fn(...args); }`.'],
    testCases: [
      {
        id: 'cl-code1-1',
        description: 'executes fn once and caches result across subsequent calls',
        assertionCode:
          'let count = 0; const init = once((a, b) => { count += 1; return a + b; }); assert.equal(init(3, 4), 7); assert.equal(init(10, 20), 7); assert.equal(count, 1);',
      },
      {
        id: 'cl-code1-2',
        description: 'handles falsy return values without re-invoking fn',
        assertionCode:
          'let count = 0; const f = once(() => { count += 1; return 0; }); assert.equal(f(), 0); assert.equal(f(), 0); assert.equal(count, 1);',
      },
    ],
  },
  {
    id: 'cl-q16',
    topicId: 'week-1/closures-lexical-env',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'undoable-state-closure',
    learningObjective: 'Build a stateful closure managing private history & undo capability',
    prompt:
      'Implement `createUndoBox(initialValue)` returning `{ get(), set(nextValue), undo(), canUndo() }` backed strictly by private closure state (`current` and `history` stack). Calling `undo()` pops the last saved prior value cleanly (or returns `false` if history is empty; returns `true` if undone).',
    requirements: [
      '`get()` returns current value.',
      '`set(nextValue)` pushes previous `current` to private history stack and updates `current = nextValue`.',
      '`undo()` restores previous value when `history.length > 0` and returns `true`; otherwise returns `false`.',
      '`canUndo()` returns boolean.',
    ],
    examples: [
      {
        input: 'const box = createUndoBox("a"); box.set("b"); box.undo(); box.get()',
        output: '"a"',
      },
    ],
    starterCode: `function createUndoBox(initialValue) {
  // Encapsulate current value and undo history via closure
}`,
    explanation:
      'Closures let you build clean, tamper-proof state machines (`undo`/`redo`, caches, queues) where callers can only transition state through explicit methods.',
    hints: ['Keep `let current = initialValue; const history = [];` inside `createUndoBox`.'],
    testCases: [
      {
        id: 'cl-code2-1',
        description: 'supports set, canUndo, and undo accurately',
        assertionCode:
          'const b = createUndoBox(1); assert.equal(b.canUndo(), false); b.set(2); b.set(3); assert.equal(b.canUndo(), true); assert.equal(b.undo(), true); assert.equal(b.get(), 2); assert.equal(b.undo(), true); assert.equal(b.get(), 1); assert.equal(b.undo(), false);',
      },
      {
        id: 'cl-code2-2',
        description: 'isolates separate undo box instances',
        assertionCode:
          'const a = createUndoBox("x"); const b = createUndoBox("y"); a.set("z"); assert.equal(a.get(), "z"); assert.equal(b.get(), "y"); assert.equal(b.canUndo(), false);',
      },
    ],
  },
];
