import type { PracticeQuestion } from '@/content/types';

export const jsFunctionsQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-functions/declaration-params-return (5 questions)
  // =========================================================================
  {
    id: 'fn-decl-q1',
    topicId: 'js-functions/declaration-params-return',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'missing-return-undefined',
    learningObjective: 'Distinguish computing local variables from returning them with `return`.',
    prompt: 'What does `console.log` print when `addTwo` omits the `return` keyword?',
    codeSnippet: `function addTwo(a, b) {
  const sum = a + b;
}
const result = addTwo(3, 4);
console.log(result);`,
    options: ['undefined', '7', 'null', 'ReferenceError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'A function without an explicit `return expr;` statement completes by returning `undefined` automatically.',
      '`sum` stays local inside `addTwo` and is never returned to the caller.',
      'JavaScript defaults missing returns to `undefined`, never `null`.',
      '`addTwo` executes cleanly without throwing; `result` receives `undefined`.',
    ],
    executionSequence: [
      '`addTwo(3, 4)` computes local `sum = 7`.',
      'Closing `}` reached with no `return` -> returns `undefined` into `result`.',
    ],
    explanation:
      'Printing with `console.log()` shows text in the terminal/console; returning with `return` hands an actual value back so callers can compute with it (`addTwo(3, 4) * 2`).',
    hints: ['Look at the last line inside `addTwo`: is there a `return` statement?'],
    lessonSectionHint: 'return vs console.log()',
  },
  {
    id: 'fn-decl-q2',
    topicId: 'js-functions/declaration-params-return',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'parameters-vs-arguments',
    learningObjective: 'Distinguish parameters in definitions from call-site arguments.',
    prompt:
      'In `function greet(userName) { ... }` called with `greet("Kavi")`, which label matches `"Kavi"` vs `userName`?',
    options: [
      '`userName` is the PARAMETER in the function definition; `"Kavi"` is the ARGUMENT passed at the call site',
      '`"Kavi"` is the parameter; `userName` is the argument',
      'Both are called global variables',
      'Parameters must match the caller’s exact variable name',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Parameters are named placeholders inside the function signature; arguments are actual values supplied when invoking the function.',
      'Reversed: definition lists parameters, call site supplies arguments.',
      'Parameters live in the function’s local execution scope only.',
      'Callers pass any expression regardless of variable name.',
    ],
    explanation:
      'Keep **P**arameter (**P**laceholder in definition) and **A**rgument (**A**ctual value in call) clear when reading API documentation.',
    hints: ['Mnemonic: Parameter = Placeholder, Argument = Actual value.'],
    lessonSectionHint: 'Parameters vs Arguments',
  },
  {
    id: 'fn-decl-q3',
    topicId: 'js-functions/declaration-params-return',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'function-declaration-hoisting',
    learningObjective: 'Observe that `function` declarations can be called cleanly before their definition line.',
    prompt: 'What does calling `multiply(4, 5)` above its `function multiply` declaration log?',
    codeSnippet: `console.log(multiply(4, 5));
function multiply(x, y) {
  const localFactor = 1;
  return x * y * localFactor;
}`,
    options: ['20', 'undefined', 'ReferenceError', 'NaN'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Function declarations are initialized during the Creation Phase (hoisted completely), so calling `multiply(4, 5)` above its declaration works and returns `20`.',
      '`return` returns `4 * 5 * 1 = 20`.',
      'Only function expressions assigned to `let`/`const` (or reading `localFactor` outside `multiply`) trigger `ReferenceError`.',
      'All three operands are valid finite numbers.',
    ],
    executionSequence: [
      'Creation Phase registers `multiply` with its callable function body upfront.',
      'Line 1 calls `multiply(4, 5)` -> `4 * 5 * 1` returns `20`.',
    ],
    explanation:
      'Function declarations hoist both their name and function body to the top of their enclosing scope, whereas `const localFactor` stays isolated inside each call.',
    hints: ['Unlike `const fn = () => {}`, plain `function multiply() {}` prepares ahead of line 1!'],
    lessonSectionHint: 'Local Function Scope & Hoisting',
  },
  {
    id: 'fn-decl-q4',
    topicId: 'js-functions/declaration-params-return',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'return-newline-asi-bug',
    learningObjective: 'Fix Automatic Semicolon Insertion breaking `return` followed by a newline.',
    prompt:
      'Automatic Semicolon Insertion (ASI) breaks `formatReceipt()` because the returned `{` starts on the NEXT line after `return` — turning `{ amount: price * qty }` into a dead labeled block and returning `undefined`! Fix `formatReceipt` so it returns `{ amount: price * qty }`.',
    codeSnippet: `function formatReceipt(price, qty) {
  return
  {
    amount: price * qty
  };
}`,
    starterCode: `function formatReceipt(price, qty) {
  return
  {
    amount: price * qty
  };
}`,
    requirements: [
      'Ensure `{` starts on the SAME line as `return` (or wrap cleanly in `return (...)`).',
      'Return `{ amount: price * qty }`.',
    ],
    examples: [
      { input: 'formatReceipt(50, 3)', output: '{ amount: 150 }' },
    ],
    hints: ['Move `{` up onto the exact same line right after `return` (`return {`).'],
    testCases: [
      {
        id: 'tc-fn-decl-asi',
        description: 'Avoids ASI semicolon insertion after bare return line',
        assertionCode: `
const r = formatReceipt(50, 3);
if (!r || r.amount !== 150) {
  throw new Error("Expected { amount: 150 }, got " + JSON.stringify(r));
}`,
      },
    ],
    referenceSolution: `function formatReceipt(price, qty) {
  return {
    amount: price * qty,
  };
}`,
    solutionWalkthrough: [
      'Put the opening `{` on the same line immediately after `return` so ASI never turns `return` into `return;`.',
    ],
    explanation:
      'A bare `return` followed by a newline triggers Automatic Semicolon Insertion (`return;`), making everything below unreachable!',
    lessonSectionHint: 'Return Statements & ASI Trap',
  },
  {
    id: 'fn-decl-q5',
    topicId: 'js-functions/declaration-params-return',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'missing-extra-arguments',
    learningObjective: 'Know how JavaScript handles omitted or extra positional arguments.',
    prompt:
      'What happens when fewer or extra arguments are passed to `function add(a, b) { return a + b; }` in JavaScript?',
    options: [
      'Missing parameters receive `undefined` (`add(5)` -> `5 + undefined === NaN`), and extra positional arguments (`add(1, 2, 99)`) are silently ignored by named params',
      'JavaScript throws an argument-count `TypeError` immediately',
      'Missing numeric parameters default to `0` automatically',
      'Extra arguments are concatenated onto the last parameter',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'JavaScript never validates argument counts automatically — omitted parameters become `undefined` unless defaults (`= ...`) or validation guards are added.',
      'Unlike strictly arity-checked languages, JS allows passing fewer or extra arguments freely.',
      'Parameters NEVER default to `0` unless written `b = 0`.',
      'Extra arguments require `...rest` parameters to capture.',
    ],
    explanation:
      'Missing parameters default to `undefined` unless you specify `= defaultVal`, and unexpected extra arguments are ignored unless collected via `...rest`.',
    hints: ['Does JavaScript throw when `add(5)` omits `b`? What is `5 + undefined`?'],
    lessonSectionHint: 'Missing & Extra Arguments',
  },

  // =========================================================================
  // 2. js-functions/default-and-rest-params (5 questions)
  // =========================================================================
  {
    id: 'fn-rest-q1',
    topicId: 'js-functions/default-and-rest-params',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'default-param-undefined-only',
    learningObjective: 'Observe that default parameters trigger strictly on `undefined`, preserving `null`.',
    prompt: 'What do `badge("Ria")` and `badge("Ria", null)` output when `title = "Member"` is a default parameter?',
    codeSnippet: `function badge(name, title = "Member") {
  return name + ":" + title;
}
console.log(badge("Ria"), badge("Ria", null));`,
    options: [
      'Ria:Member Ria:null',
      'Ria:Member Ria:Member',
      'Ria:undefined Ria:null',
      'TypeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Default parameters trigger STRICTLY when an argument is omitted or `=== undefined`. Passing `null` keeps `null` (`"Ria:null"`)!',
      '`null` does NOT trigger default parameters (`undefined` only).',
      'Omitted `badge("Ria")` passes `undefined`, which triggers `title = "Member"`.',
      'Passing `null` is valid.',
    ],
    executionSequence: [
      '`badge("Ria")` sees `title === undefined` -> uses `"Member"` -> `"Ria:Member"`.',
      '`badge("Ria", null)` sees `title === null` (not `undefined`) -> keeps `null` -> `"Ria:null"`.',
    ],
    explanation:
      'Just like destructuring defaults, ES2015 default parameters check `arg === undefined` strictly — `null`, `0`, `false`, and `""` keep their passed values.',
    hints: ['Does `null === undefined` evaluate true or false?'],
    lessonSectionHint: 'Default Parameters Fire Only on undefined',
  },
  {
    id: 'fn-rest-q2',
    topicId: 'js-functions/default-and-rest-params',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'rest-params-vs-arguments',
    learningObjective: 'Explain why `...rest` improves over legacy `arguments`.',
    prompt:
      'Why does modern JavaScript prefer rest parameters (`function logAll(prefix, ...tags)`) over the legacy `arguments` keyword?',
    options: [
      '`tags` is a real Array supporting `.map`/`.filter`, works inside arrow functions, and captures only the remaining arguments AFTER named parameters',
      '`arguments` is a real Array with `.reduce()` while `...tags` is not',
      'Rest parameters work anywhere at the start of the parameter list like `(...tags, prefix)`',
      'Arrow functions support `arguments` cleanly whereas regular functions don’t',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`...tags` produces a clean `Array`, excludes `prefix`, and works in both normal and arrow functions (`arguments` lacks array methods and does NOT exist inside arrow functions!).',
      '`arguments` is merely an array-like object lacking `.map`/`.filter` without conversion.',
      'A `...rest` parameter MUST be the very LAST parameter (`SyntaxError` otherwise).',
      'Arrow functions have NO own `arguments` binding; they inherit outer `arguments` if any.',
    ],
    explanation:
      'Use `...rest` parameters at the end of a signature instead of `arguments` — you get a genuine Array scoped cleanly after your named parameters.',
    hints: ['Is `arguments` a real Array with `.map()`, and does it exist in arrow functions?'],
    lessonSectionHint: 'Rest Parameters vs Legacy arguments',
  },
  {
    id: 'fn-rest-q3',
    topicId: 'js-functions/default-and-rest-params',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'call-time-default-eval',
    learningObjective: 'Confirm JavaScript evaluates default parameter expressions fresh on every call.',
    prompt: 'What happens when a default parameter expression creates an array per call (`list = []`)?',
    codeSnippet: `function addTag(tag, list = []) {
  list.push(tag);
  return list;
}
const a = addTag("ui");
const b = addTag("api");
console.log(a.length, b.length);`,
    options: ['1 1', '1 2', '2 2', 'TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'In JavaScript, default parameter expressions evaluate FRESH AT CALL TIME on every call missing that argument — `a` and `b` receive distinct `[]` arrays (`1 1`)!',
      'Shared mutable default pitfalls happen in Python, NOT JavaScript ES2015 default parameters.',
      'Each omitted call constructs a brand-new `[]` instance.',
      'Valid ES2015 default parameter evaluation.',
    ],
    executionSequence: [
      '`addTag("ui")` evaluates fresh `[]` #1 -> `["ui"]` (`a.length === 1`).',
      '`addTag("api")` evaluates fresh `[]` #2 -> `["api"]` (`b.length === 1`).',
    ],
    explanation:
      'Unlike Python, JavaScript evaluates default parameter expressions freshly during EACH invocation, so `list = []` gives every caller its own isolated array!',
    hints: ['Does JS evaluate `list = []` once at parse time or freshly on each call?'],
    lessonSectionHint: 'Call-Time Evaluation of Defaults',
  },
  {
    id: 'fn-rest-q4',
    topicId: 'js-functions/default-and-rest-params',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'defaults-plus-rest-formatter',
    learningObjective: 'Pair a default parameter with trailing `...rest` variadic items.',
    prompt:
      'Write `formatList(separator = ", ", ...items)` that filters out nullish (`null`/`undefined`) items and joins the remaining values cleanly using `separator`.',
    starterCode: `function formatList(separator = ", ", ...items) {
  // Filter nullish entries and join with separator
}`,
    requirements: [
      'Preserve valid `0` or `false` items if passed (filter only `item != null`).',
      'Respect the default `separator = ", "` when `undefined` is explicitly passed as first arg.',
    ],
    examples: [
      { input: 'formatList(" | ", "a", null, "b", 0)', output: '"a | b | 0"' },
      { input: 'formatList(undefined, "x", "y")', output: '"x, y"' },
    ],
    hints: ['Return `items.filter((x) => x != null).join(separator)`.'],
    testCases: [
      {
        id: 'tc-fn-rest-join',
        description: 'Handles undefined default separator and variadic items cleanly',
        assertionCode: `
if (formatList(" | ", "a", null, "b", 0) !== "a | b | 0") throw new Error("Custom separator failed");
if (formatList(undefined, "x", undefined, "y") !== "x, y") throw new Error("Default separator failed");`,
      },
    ],
    referenceSolution: `function formatList(separator = ", ", ...items) {
  return items.filter((item) => item != null).join(separator);
}`,
    solutionWalkthrough: [
      'Rest `...items` captures every variadic value past `separator` into a real `Array`.',
      'Filter strictly `item != null` (`null`/`undefined` removed, `0` kept) then call `.join(separator)`.',
    ],
    explanation:
      'Combining a leading default config parameter with a trailing `...rest` array makes variadic helper APIs ergonomic and concise.',
    lessonSectionHint: 'Combining Defaults & Rest Params',
  },
  {
    id: 'fn-rest-q5',
    topicId: 'js-functions/default-and-rest-params',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'parameter-left-to-right-tdz',
    learningObjective: 'Trace left-to-right parameter scope when referencing earlier params.',
    prompt:
      'Can a later default parameter safely reference an earlier parameter (like `function rect(w, h = w)`)?',
    options: [
      'Yes — left-to-right initialization allows later parameters to reference earlier ones, though an earlier parameter cannot read a later TDZ parameter',
      'No — default parameters exist outside parameter scope and cannot see `w`',
      'Yes, in any order (`function rect(w = h, h = 10)` also works cleanly)',
      'Only if declared with `var` inside the function body',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Parameters evaluate strictly left to right inside their own scope: `h = w` reads initialized `w`, whereas `w = h` before `h` throws a Temporal Dead Zone `ReferenceError`!',
      'Earlier parameters are already initialized and readable.',
      '`rect(undefined, 10)` with `w = h, h = 10` throws `ReferenceError: Cannot access "h" before initialization`!',
      'Parameters do not use `var` syntax.',
    ],
    explanation:
      'Parameter defaults evaluate left to right — reference earlier parameters freely (`h = w`), never later ones.',
    hints: ['Think in parameter order: at `h = w`, has `w` already been initialized?'],
    lessonSectionHint: 'Parameter Left-to-Right Scope',
  },

  // =========================================================================
  // 3. js-functions/recursion-fundamentals (5 questions)
  // =========================================================================
  {
    id: 'fn-rec-q1',
    topicId: 'js-functions/recursion-fundamentals',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'recursion-base-and-step',
    learningObjective: 'Identify the two non-negotiable components of safe recursion.',
    prompt:
      'What are the two mandatory pieces EVERY valid recursive function must combine to avoid infinite stack overflow?',
    options: [
      'A reachable **base case** (stopping condition) and a **recursive step** that moves inputs strictly closer to that base case',
      'A `while` loop and a global counter variable',
      'At least three parameters and a `try/catch` block',
      'An arrow function assigned to `var`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Without a base case (or if the recursive call passes the exact same unreduced input), frames pile onto the call stack until `RangeError: Maximum call stack size exceeded`!',
      'Recursive functions don’t need global counters; state flows via parameters and return values.',
      'Recursion depends on termination condition + smaller subproblem, not `try/catch`.',
      'Regular declarations and arrow expressions both support recursion equally.',
    ],
    explanation:
      'Every recursion rests on two rules: **When do I stop (`base case`)?** and **How do I shrink the input (`recursive step`)?**',
    hints: ['Think: what stops infinite calls, and what makes the input smaller each step?'],
    lessonSectionHint: 'Base Case & Shrinking Step',
  },
  {
    id: 'fn-rec-q2',
    topicId: 'js-functions/recursion-fundamentals',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'recursion-unwinding',
    learningObjective: 'Trace nested recursive calls unwinding back up the Call Stack.',
    prompt: 'Trace `sumTo(3)` down the call stack and back up: what does `console.log` print?',
    codeSnippet: `function sumTo(n) {
  if (n <= 1) return n;
  return n + sumTo(n - 1);
}
console.log(sumTo(3));`,
    options: ['6', '3', '1', 'RangeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`sumTo(3)` -> `3 + sumTo(2)` -> `3 + (2 + sumTo(1))` -> `3 + (2 + 1) = 6`.',
      '`sumTo(3)` adds `3 + 2 + 1`, not just `3`.',
      'Only `sumTo(1)` returns `1` directly at the bottom frame.',
      '`n - 1` shrinks cleanly from `3 -> 2 -> 1`, hitting base case `n <= 1`.',
    ],
    executionSequence: [
      '`sumTo(3)` pauses waiting for `3 + sumTo(2)`.',
      '`sumTo(2)` pauses waiting for `2 + sumTo(1)`.',
      '`sumTo(1)` hits `n <= 1` base case -> returns `1` -> unwinds `2 + 1 = 3` -> `3 + 3 = 6`.',
    ],
    explanation:
      'Each recursive call waits paused for the inner return value, then adds its own `n` cleanly as frames unwind off the stack.',
    hints: ['Expand `sumTo(3)` = `3 + sumTo(2)` = `3 + 2 + sumTo(1)`.'],
    lessonSectionHint: 'Stack Unwinding & Return Flow',
  },
  {
    id: 'fn-rec-q3',
    topicId: 'js-functions/recursion-fundamentals',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'missing-return-and-negative-guard',
    learningObjective: 'Fix missing `return` and negative base case bounds in recursive `factorial`.',
    prompt:
      'This recursive `factorial(n)` crashes with `RangeError` for negative integers AND forgets `return` on the recursive branch! Fix both issues so `factorial(0) === 1` and `factorial(-1) === null`.',
    codeSnippet: `function factorial(n) {
  if (n === 0) return 1;
  n * factorial(n - 1);
}`,
    starterCode: `function factorial(n) {
  if (n === 0) return 1;
  n * factorial(n - 1);
}`,
    requirements: [
      'Return `null` cleanly if `n < 0` or `!Number.isInteger(n)`.',
      'Ensure `return n * factorial(n - 1);` returns the computed product!',
    ],
    examples: [
      { input: 'factorial(5)', output: '120' },
      { input: 'factorial(-3)', output: 'null' },
    ],
    hints: ['Guard `n < 0 || !Number.isInteger(n)` upfront and prepend `return` before `n * factorial(n - 1)`.'],
    testCases: [
      {
        id: 'tc-fn-rec-fact',
        description: 'Handles base case 0, positive integers, and invalid negative inputs cleanly',
        assertionCode: `
if (factorial(0) !== 1) throw new Error("factorial(0) should be 1");
if (factorial(5) !== 120) throw new Error("Expected factorial(5) === 120, got " + factorial(5));
if (factorial(-3) !== null) throw new Error("Expected null for negative factorial");`,
      },
    ],
    referenceSolution: `function factorial(n) {
  if (typeof n !== "number" || !Number.isInteger(n) || n < 0) return null;
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}`,
    solutionWalkthrough: [
      'Reject negative or non-integer inputs immediately so `n - 1` never spirals down `-1 -> -2 -> -3 -> ...` forever.',
      'Return `n * factorial(n - 1)` explicitly instead of discarding the expression.',
    ],
    explanation:
      'Always validate invalid boundary inputs (`n < 0`) BEFORE stepping recursively, and remember `return` on recursive steps.',
    lessonSectionHint: 'Guard Cases & Return on Recursive Step',
  },
  {
    id: 'fn-rec-q4',
    topicId: 'js-functions/recursion-fundamentals',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'recursive-tree-count',
    learningObjective: 'Traverse arbitrary-depth nested tree objects cleanly with recursion.',
    prompt:
      'Recursion shines on nested trees of unknown depth! Write `countNestedNodes(node)` where each `node` looks like `{ name: string, children?: node[] }`, returning total node count (self + all descendants).',
    starterCode: `function countNestedNodes(node) {
  // Base check + count 1 + recursive counts of node.children
}`,
    requirements: [
      'Return `0` if `!node`.',
      'Count the node itself (`1`) plus every child subtree cleanly regardless of nesting depth.',
    ],
    examples: [
      { input: 'countNestedNodes({ name: "root", children: [{ name: "a" }] })', output: '2' },
      { input: 'countNestedNodes(null)', output: '0' },
    ],
    hints: ['Start with `if (!node) return 0; let total = 1;` then loop `node.children ?? []` adding `countNestedNodes(child)`.'],
    testCases: [
      {
        id: 'tc-fn-rec-tree',
        description: 'Counts flat and multi-level nested comment/file trees accurately',
        assertionCode: `
const tree = {
  name: "src",
  children: [
    { name: "app", children: [{ name: "page.js" }, { name: "layout.js" }] },
    { name: "index.js" },
  ],
};
if (countNestedNodes(tree) !== 5) throw new Error("Expected 5 nodes, got " + countNestedNodes(tree));
if (countNestedNodes(null) !== 0) throw new Error("Expected 0 for null tree");`,
      },
    ],
    referenceSolution: `function countNestedNodes(node) {
  if (!node) return 0;
  let total = 1;
  for (const child of node.children ?? []) {
    total += countNestedNodes(child);
  }
  return total;
}`,
    solutionWalkthrough: [
      'Return `0` if `node` is null/undefined (safe guard base case).',
      'Start `total = 1` for `node` itself, then add `countNestedNodes(child)` across optional `node.children ?? []` (leaf nodes with no children stop naturally!).',
    ],
    explanation:
      'Trees (DOM trees, folder structures, nested comments) are where recursion makes code far clearer than manual stacks—use simple `for` loops instead of recursion for flat 1D sums!',
    lessonSectionHint: 'When Recursion Beats Flat Loops (Trees)',
  },
  {
    id: 'fn-rec-q5',
    topicId: 'js-functions/recursion-fundamentals',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'recursion-stack-limit-vs-loops',
    learningObjective: 'Decide cleanly between `for` iteration and recursion based on depth and stack bounds.',
    prompt:
      'When is an ordinary `for` / `while` loop usually BETTER than recursion in production JavaScript?',
    options: [
      'For flat linear sequences (`sum(100_000 items)`), because standard browser/Node engines do NOT enforce tail-call optimization and recursion can blow the call stack (~10k frames)',
      'Recursion is always faster and uses zero extra memory in V8',
      'Loops cannot traverse arrays reliably past 1,000 items',
      'Recursion bypasses the JavaScript call stack automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'V8 (Chrome/Node) and SpiderMonkey do NOT ship ES2015 Proper Tail Calls, so deep 20,000-level recursion triggers `RangeError: Maximum call stack size exceeded` where an O(1)-space `for` loop finishes cleanly!',
      'Every recursive call allocates a new stack frame until the base case unwinds.',
      '`for` loops handle millions of array elements in constant stack space.',
      'Recursive calls push onto the exact same Call Stack.',
    ],
    explanation:
      'Choose loops for flat sequential iterations (constant stack space, zero overflow risk), and reserve recursion for naturally branching/nested trees of bounded depth (or convert deep traversals to an explicit stack `while (stack.length)`).',
    hints: ['Think about Call Stack memory frames when recursing 100,000 items deep!'],
    lessonSectionHint: 'Stack Limits vs Iteration',
  },
];
