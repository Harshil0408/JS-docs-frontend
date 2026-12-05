import type { PracticeQuestion } from '@/content/types';

export const executionContextsQuestions: PracticeQuestion[] = [
  {
    id: 'ec-q1',
    topicId: 'week-1/execution-contexts',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'global-execution-context',
    learningObjective: 'Distinguish global context creation from function context creation',
    prompt:
      'How many Global Execution Contexts does a browser tab create while running a single script bundle with five helper functions?',
    explanation:
      'A JavaScript realm creates one Global Execution Context when a script starts. Each call to one of the five functions pushes a separate Function Execution Context onto the Call Stack.',
    hints: [
      'Think about the single shared environment where top-level bindings live.',
      'Function declarations do not create new contexts until invoked.',
    ],
    options: [
      'Exactly one Global Execution Context for the script',
      'Five, one created per declared helper function',
      'Six, counting the main script plus one per function definition',
      'Zero until the first function is invoked',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: JavaScript enters one Global Execution Context first, and only allocates Function Execution Contexts per invocation.',
      'Declaring a function creates a function object in memory, not an Execution Context.',
      'Contexts are tied to execution calls, not static function declarations.',
      'Top-level code itself runs inside the Global Execution Context before any function runs.',
    ],
  },
  {
    id: 'ec-q2',
    topicId: 'week-1/execution-contexts',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'context-lifecycle',
    learningObjective: 'Identify what triggers creation of a Function Execution Context',
    prompt:
      'Suppose `function computeDiscount(total) { return total * 0.9; }` is declared in your module, and you call `computeDiscount(100)` followed by `computeDiscount(200)`. What happens at runtime?',
    explanation:
      'Calling a function always creates a brand-new Function Execution Context with its own parameters and local variables, and destroys that frame once it returns.',
    hints: [
      'Focus on the difference between declaration time and invocation time.',
    ],
    options: [
      'Two independent Function Execution Contexts are created and popped sequentially',
      'One context is created during parsing and reused for both calls',
      'The second call mutates the parameter slot inside the first context',
      'Only top-level code runs in an execution context; helper calls do not',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: each call gets an isolated Function Execution Context on the Call Stack.',
      'Parsing allocates the function object, not an active call frame.',
      'Parameters live inside each invocation frame, so successive calls never share slots.',
      'Every function invocation creates its own Function Execution Context.',
    ],
  },
  {
    id: 'ec-q3',
    topicId: 'week-1/execution-contexts',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'context-components',
    learningObjective: 'Identify core components inside an Execution Context',
    prompt:
      'Which combination accurately describes what a newly created Function Execution Context tracks?',
    explanation:
      'Each Execution Context records local variable/lexical bindings, an outer environment reference for scope lookup, and its `this` binding.',
    hints: [
      'Think about variables inside the function, where outer variables are looked up, and how `this` works.',
    ],
    options: [
      'Local Environment bindings, outer lexical reference, and `this` binding',
      'HTML DOM nodes, CSS cascade rules, and HTTP request headers',
      'Only primitive numbers; objects always bypass execution contexts',
      'Compiled machine instructions shared identically across every call',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: Variable/Lexical Environments hold locals, the outer link powers the scope chain, and `this` is bound per invocation.',
      'DOM, CSS, and network headers belong to browser Web APIs, not JS Execution Context internals.',
      'Identifiers referencing heap objects are still bound inside the environment record.',
      'Even calling the same function twice creates distinct runtime environment records.',
    ],
  },
  {
    id: 'ec-q4',
    topicId: 'week-1/execution-contexts',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'outer-reference',
    learningObjective: 'Understand why lexical outer reference depends on definition location',
    prompt:
      'A utility function `formatTag` reads a module constant `PREFIX`. Regardless of where another module calls `formatTag`, how does `formatTag` resolve `PREFIX`?',
    explanation:
      'A function Execution Context links its outer environment reference to the scope where the function was lexically defined, not where it was called.',
    hints: [
      'JavaScript uses lexical scoping, not dynamic call-site scoping.',
    ],
    options: [
      'Through its lexical outer reference pointing to the module environment where it was defined',
      'By searching backwards through whichever function called it on the Call Stack',
      'By copying every global variable into local parameters during creation',
      'By delaying lookup until garbage collection finishes',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: lexical outer links are locked at function creation time based on source placement.',
      'That describes dynamic scoping; JavaScript scopes variables lexically (except `this`).',
      'JavaScript walks outer links lazily when identifiers are referenced; it does not clone outer variables.',
      'Garbage collection reclaims unreachable memory and has no role in identifier lookup.',
    ],
  },
  {
    id: 'ec-q5',
    topicId: 'week-1/execution-contexts',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'this-binding-context',
    learningObjective: 'Distinguish arrow functions from regular functions regarding `this`',
    prompt:
      'Why does an arrow function inside a method inherit the surrounding `this` instead of getting its own `this` from the call site?',
    explanation:
      'Arrow functions do not establish their own `this` binding in their Execution Context; resolving `this` walks the outer lexical environment just like a normal variable.',
    hints: [
      'Compare how regular functions bind `this` vs how lexical lookup resolves identifiers.',
    ],
    options: [
      'Arrow function Execution Contexts omit a local `this` binding and resolve `this` lexically from the outer context',
      'Arrow functions never create an Execution Context at all when called',
      'The JavaScript parser rewrites every arrow function body directly into global scope',
      'Arrow functions permanently bind `this` to `window` in strict mode',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: arrow functions still get an Execution Context for parameters and locals, but delegate `this` lookup lexically.',
      'Calling an arrow function still pushes a frame onto the Call Stack for parameters and local variables.',
      'Rewriting into global scope would break closures and local parameters.',
      'Lexical `this` comes from the enclosing scope (e.g., an object method or class instance), not automatically `window`.',
    ],
  },
  {
    id: 'ec-q6',
    topicId: 'week-1/execution-contexts',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'state-isolation',
    learningObjective: 'Diagnose accidental shared state across calls via global context',
    prompt:
      'A checkout handler updates `let runningTax = 0;` at module top level instead of inside `calculateOrder(items)`. Two concurrent async UI flows call `calculateOrder` before either finishes awaiting a discount check. Why does the second flow corrupt the first flow’s tax?',
    explanation:
      'Because `runningTax` lives in the single shared outer/Global Execution Context rather than each invocation’s isolated Function Execution Context.',
    hints: [
      'Compare where top-level variables live versus where local variables live per invocation.',
    ],
    options: [
      'Both calls read and mutate the same binding in the shared outer Execution Context',
      'Function parameters are shared globally whenever `async` is omitted',
      'Each function call clears the Global Execution Context when it returns',
      'JavaScript merges two stack frames automatically when values are numbers',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: top-level mutable bindings persist across all invocations, allowing interleaved calls to overwrite one another.',
      'Parameters live in each Function Execution Context, not globally.',
      'Returning destroys only the Function Execution Context, never the Global context.',
      'Stack frames never merge automatically; shared outer variables caused the bug.',
    ],
  },
  {
    id: 'ec-q7',
    topicId: 'week-1/execution-contexts',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'stack-overflow-vs-heap',
    learningObjective: 'Recognize how unpopped recursive contexts exhaust stack capacity',
    prompt:
      'A tree serializer recurses infinitely on a cyclic category object (`parent.child = parent`) and crashes with `RangeError: Maximum call stack size exceeded`. Which resource ran out?',
    explanation:
      'Each recursive call creates a new Function Execution Context frame that waits on the Call Stack until the inner call returns, exhausting fixed stack frame memory.',
    hints: [
      'Did individual objects run out of heap space, or did suspended calls accumulate?',
    ],
    options: [
      'The Call Stack ran out of space holding thousands of suspended Function Execution Contexts',
      'The browser ran out of Global Execution Contexts',
      'Object properties stopped resolving because lexical outer links only go two levels deep',
      'Strict mode caps any function at 100 invocations total',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: unbounded recursion accumulates active Function Execution Contexts on the stack until stack capacity overflows.',
      'There is only ever one Global Execution Context.',
      'Lexical chains have no artificial two-level limit.',
      'Strict mode does not restrict total non-recursive calls.',
    ],
  },
  {
    id: 'ec-q8',
    topicId: 'week-1/execution-contexts',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'local-isolation',
    learningObjective: 'Trace local shadowing inside a Function Execution Context',
    prompt: 'What does this script print to the console?',
    codeSnippet: `let rate = 10;
function applyTax(amount) {
  let rate = 5;
  return amount + rate;
}
console.log(applyTax(20), rate);`,
    explanation:
      'Inside `applyTax`, `let rate = 5` creates a local binding inside its Function Execution Context, shadowing the global `rate = 10` without modifying it.',
    hints: [
      'Notice the `let` keyword inside `applyTax`. Does it reassign the global `rate` or declare a local one?',
    ],
    options: ['25 10', '25 5', '30 10', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `applyTax(20)` uses local `rate = 5` to return `25`, while global `rate` stays `10`.',
      'Local `let rate = 5` never mutates the global `rate` variable.',
      '`applyTax` sees local `rate` first (5), not global `rate` (10).',
      'Both `rate` bindings are initialized before use, so no ReferenceError occurs.',
    ],
    executionSequence: [
      'Global Execution Context allocates `rate = 10` and `applyTax`.',
      'Calling `applyTax(20)` pushes a Function Execution Context with `amount = 20` and local `rate = 5`.',
      '`applyTax` returns `25` and its stack frame pops.',
      'Global `console.log(25, rate)` reads global `rate` (`10`) and prints `25 10`.',
    ],
  },
  {
    id: 'ec-q9',
    topicId: 'week-1/execution-contexts',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'nested-contexts',
    learningObjective: 'Trace nested Execution Context creation and return order',
    prompt: 'What exact sequence of numbers is logged?',
    codeSnippet: `const label = "G";
function outer(n) {
  const step = n * 2;
  function inner(v) {
    console.log(label, step, v);
  }
  inner(step + 1);
}
outer(3);`,
    explanation:
      '`outer(3)` sets `step = 6` in its own context and calls `inner(7)`. `inner` reads `v` locally (7), `step` from `outer` (6), and `label` from Global (`"G"`).',
    hints: [
      'Trace `step` inside `outer(3)` first, then pass `step + 1` into `inner`.',
    ],
    options: ['G 6 7', 'G 3 7', 'undefined 6 7', 'G 6 6'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `label` comes from Global (`"G"`), `step` from `outer` (`6`), and `v` from `inner` (`7`).',
      '`n` is 3, so `step` becomes `n * 2` = `6`, not `3`.',
      '`label` is reachable through the Global Execution Context via the lexical outer chain.',
      '`inner` receives `step + 1`, which is `7`.',
    ],
    executionSequence: [
      'Global context binds `label = "G"` and `outer`.',
      '`outer(3)` pushes a context with `n = 3`, `step = 6`, and inner function `inner`.',
      '`inner(7)` pushes on top with `v = 7`.',
      '`console.log(label, step, v)` resolves `label` (Global), `step` (`outer`), `v` (`inner`) -> `G 6 7`.',
    ],
  },
  {
    id: 'ec-q10',
    topicId: 'week-1/execution-contexts',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'fresh-per-call',
    learningObjective: 'Verify local bindings reset on every call unless closed over',
    prompt: 'What is printed after calling `bump()` twice?',
    codeSnippet: `let total = 1;
function bump() {
  let count = 0;
  count += 1;
  total += count;
  return count;
}
console.log(bump(), bump(), total);`,
    explanation:
      'Every call to `bump()` creates a fresh local `count = 0` inside its Execution Context, returning `1` each time while incrementing global `total` twice from `1` to `3`.',
    hints: [
      'Separate `count` (inside `bump`) from `total` (in the global context).',
    ],
    options: ['1 1 3', '1 2 4', '1 2 3', '1 1 2'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: local `count` resets to `0` on each call (`1`, `1`), while global `total` persists (`1 -> 2 -> 3`).',
      '`count` is local to `bump`, so it does not preserve `1` between calls.',
      'Second `bump()` initializes a fresh `count = 0`, returning `1`, not `2`.',
      'Global `total` increases by `1` on each call (`1 + 1 + 1 = 3`).',
    ],
    executionSequence: [
      'Global sets `total = 1`.',
      'First `bump()` pushes a frame (`count = 0 -> 1`), sets global `total = 2`, pops returning `1`.',
      'Second `bump()` pushes a new frame (`count = 0 -> 1`), sets global `total = 3`, pops returning `1`.',
      '`console.log(1, 1, 3)` prints `1 1 3`.',
    ],
  },
  {
    id: 'ec-q11',
    topicId: 'week-1/execution-contexts',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'reassignment-vs-shadowing',
    learningObjective: 'Notice how omitting declaration keyword mutates outer context',
    prompt: 'Carefully read both variable statements inside `update()`. What prints?',
    codeSnippet: `let score = 10;
let bonus = 2;
function update() {
  let score = 50;
  bonus = 5;
  return score + bonus;
}
console.log(update(), score, bonus);`,
    explanation:
      '`let score = 50` shadows the outer `score`, leaving global `score` at `10`. `bonus = 5` has no `let`/`const`, so it reassigns the outer `bonus` to `5`.',
    hints: [
      'Compare `let score = 50` (declaration) against `bonus = 5` (assignment).',
    ],
    options: ['55 10 5', '55 50 5', '55 10 2', '15 10 5'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `update()` returns `50 + 5 = 55`; global `score` stays `10` because of shadowing, while global `bonus` updates to `5`.',
      'Global `score` was never reassigned because `let score` created a local variable.',
      '`bonus = 5` has no `let`, so JavaScript traverses outward and mutates global `bonus`.',
      '`score` inside `update` resolves to local `50`, not global `10`.',
    ],
    executionSequence: [
      'Global binds `score = 10` and `bonus = 2`.',
      '`update()` creates local `score = 50`.',
      '`bonus = 5` finds no local `bonus`, walks to Global, and mutates `bonus` to `5`.',
      '`update()` returns `55`; global `score` is `10` and `bonus` is `5`.',
    ],
  },
  {
    id: 'ec-q12',
    topicId: 'week-1/execution-contexts',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'shared-context-bug',
    learningObjective: 'Spot unintentional outer-context mutation inside helper calls',
    prompt: 'Why does calling `summarize()` multiple times double-count totals?',
    codeSnippet: `let sum = 0;
function summarize(prices) {
  for (const p of prices) {
    sum += p;
  }
  return sum;
}`,
    explanation:
      'Declaring `let sum = 0` outside `summarize` binds it to the outer Execution Context, so every call accumulates on top of previous calls instead of starting fresh.',
    hints: [
      'Where is `sum` initialized? Does it reset when `summarize` runs again?',
    ],
    options: [
      '`sum` lives in the outer Execution Context instead of inside `summarize`, so state leaks across calls',
      'The `for...of` loop does not run inside Function Execution Contexts',
      '`return sum` locks `sum` in the Call Stack forever',
      '`prices` needs to be declared with `var` to reset automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: moving `let sum = 0;` inside `summarize` ensures a fresh accumulator in every call’s Function Execution Context.',
      '`for...of` works normally in Function Execution Contexts.',
      'Returning copies the primitive value and pops the frame cleanly.',
      'Function parameter behavior does not depend on `var`.',
    ],
  },
  {
    id: 'ec-q13',
    topicId: 'week-1/execution-contexts',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'context-leak-fix',
    learningObjective: 'Isolate helper accumulation inside a Function Execution Context',
    prompt:
      'Fix `sumOrder` so calling it repeatedly with different arrays never leaks state from earlier invocations.',
    codeSnippet: `let runningTotal = 0;
function sumOrder(items) {
  for (const item of items) {
    runningTotal += item;
  }
  return runningTotal;
}`,
    starterCode: `let runningTotal = 0;
function sumOrder(items) {
  for (const item of items) {
    runningTotal += item;
  }
  return runningTotal;
}`,
    explanation:
      'Moving `let runningTotal = 0;` inside `sumOrder` creates a brand-new local binding inside each Function Execution Context.',
    hints: [
      'Move `runningTotal` from global scope into the body of `sumOrder`.',
    ],
    testCases: [
      {
        id: 'ec-fix-1',
        description: 'sums first order cleanly',
        assertionCode: 'assert.equal(sumOrder([10, 20]), 30);',
      },
      {
        id: 'ec-fix-2',
        description: 'second call starts from 0 instead of accumulating from 30',
        assertionCode: 'assert.equal(sumOrder([5, 15]), 20);',
      },
      {
        id: 'ec-fix-3',
        description: 'handles empty array',
        assertionCode: 'assert.equal(sumOrder([]), 0);',
      },
    ],
  },
  {
    id: 'ec-q14',
    topicId: 'week-1/execution-contexts',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'outer-this-context',
    learningObjective: 'Preserve enclosing `this` context for nested callback invocation',
    prompt:
      '`timer.formatAfter` returns `undefined: 200ms` because the inner regular function creates its own Execution Context `this`. Fix `formatAfter` so `invoke()` receives the object’s `prefix` property.',
    codeSnippet: `function buildFormatter(prefix) {
  return {
    prefix,
    formatAfter(ms) {
      function inner() {
        return this.prefix + ': ' + ms + 'ms';
      }
      return inner();
    },
  };
}`,
    starterCode: `function buildFormatter(prefix) {
  return {
    prefix,
    formatAfter(ms) {
      function inner() {
        return this.prefix + ': ' + ms + 'ms';
      }
      return inner();
    },
  };
}`,
    explanation:
      'Switching `inner` to an arrow function (or capturing `prefix` lexically) lets `inner` read `this` from `formatAfter`’s Execution Context instead of losing it to a plain call.',
    hints: [
      'Plain `inner()` binds `this` to `undefined`/global instead of the method’s object.',
      'Use `const inner = () => ...` so `this` resolves lexically from `formatAfter`.',
    ],
    testCases: [
      {
        id: 'ec-fix2-1',
        description: 'preserves formatter prefix on method call',
        assertionCode:
          'const f = buildFormatter("Latency"); assert.equal(f.formatAfter(200), "Latency: 200ms");',
      },
      {
        id: 'ec-fix2-2',
        description: 'works for multiple independent formatters',
        assertionCode:
          'const a = buildFormatter("API"); const b = buildFormatter("DB"); assert.equal(a.formatAfter(12), "API: 12ms"); assert.equal(b.formatAfter(4), "DB: 4ms");',
      },
    ],
  },
  {
    id: 'ec-q15',
    topicId: 'week-1/execution-contexts',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'local-context-factory',
    learningObjective: 'Write a function whose per-call Execution Context isolates formatting parameters',
    prompt:
      'Implement `formatInvoiceLine(name, unitPrice, qty)` so each invocation computes its own `subtotal = unitPrice * qty` cleanly without relying on any shared state, returning `"<name>: $<subtotal>"`.',
    requirements: [
      'Compute `subtotal` strictly inside `formatInvoiceLine`’s local context.',
      'Return `"<name>: $<subtotal>"` with exact spacing.',
      'Support back-to-back calls without cross-call interference.',
    ],
    examples: [
      {
        input: 'formatInvoiceLine("Notebook", 12, 3)',
        output: '"Notebook: $36"',
      },
      {
        input: 'formatInvoiceLine("Pen", 2, 5)',
        output: '"Pen: $10"',
      },
    ],
    starterCode: `function formatInvoiceLine(name, unitPrice, qty) {
  // Compute subtotal locally and return formatted string
}`,
    explanation:
      'Because `unitPrice`, `qty`, and `subtotal` are declared inside `formatInvoiceLine`, each call creates and discards its own isolated Execution Context.',
    hints: [
      'Declare `const subtotal = unitPrice * qty;` inside the function body.',
    ],
    testCases: [
      {
        id: 'ec-code1-1',
        description: 'formats multi-item invoice line',
        assertionCode: 'assert.equal(formatInvoiceLine("Notebook", 12, 3), "Notebook: $36");',
      },
      {
        id: 'ec-code1-2',
        description: 'subsequent call stays completely isolated',
        assertionCode: 'assert.equal(formatInvoiceLine("Pen", 2, 5), "Pen: $10");',
      },
      {
        id: 'ec-code1-3',
        description: 'handles zero quantity cleanly',
        assertionCode: 'assert.equal(formatInvoiceLine("Cable", 15, 0), "Cable: $0");',
      },
    ],
  },
  {
    id: 'ec-q16',
    topicId: 'week-1/execution-contexts',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'execution-context-counter',
    learningObjective: 'Track active context trace using entry/exit calls around a callback',
    prompt:
      'Write `traceContext(name, fn)` that pushes `enter:<name>` into a returned log array before calling `fn`, captures `fn()`’s return value, appends `exit:<name>`, and returns `{ value, trace }`.',
    requirements: [
      'Return `{ value, trace }` where `trace` is `[`enter:${name}`, `exit:${name}`]`.',
      'Pass `fn`’s exact return value through `value`.',
      'Do not share `trace` across multiple calls to `traceContext`.',
    ],
    examples: [
      {
        input: 'traceContext("loadUser", () => 42)',
        output: '{ value: 42, trace: ["enter:loadUser", "exit:loadUser"] }',
      },
    ],
    starterCode: `function traceContext(name, fn) {
  // Your implementation here
}`,
    explanation:
      'Allocating `const trace = []` inside `traceContext` ensures every wrapped call builds its own entry/exit trace before `fn` runs and after `fn` returns.',
    hints: [
      'Create a fresh `trace` array per `traceContext` invocation.',
      'Push `"enter:" + name`, call `const value = fn()`, push `"exit:" + name`, then return `{ value, trace }`.',
    ],
    testCases: [
      {
        id: 'ec-code2-1',
        description: 'records enter and exit around callback return value',
        assertionCode:
          'assert.deepEqual(traceContext("loadUser", () => 42), { value: 42, trace: ["enter:loadUser", "exit:loadUser"] });',
      },
      {
        id: 'ec-code2-2',
        description: 'keeps separate traces across sequential calls',
        assertionCode:
          'const a = traceContext("A", () => "ok"); const b = traceContext("B", () => 99); assert.deepEqual(a.trace, ["enter:A", "exit:A"]); assert.deepEqual(b, { value: 99, trace: ["enter:B", "exit:B"] });',
      },
    ],
  },
];
