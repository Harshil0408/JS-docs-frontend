import type { PracticeQuestion } from '@/content/types';

export const closuresLexicalEnvQuestions: PracticeQuestion[] = [
  // ── PREDICT THE OUTPUT (Misconception-targeted) ─────────────────────────
  {
    id: 'q-c2-predict-live-binding',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'live-binding-vs-snapshot',
    learningObjective:
      'Predict closure output when a captured outer variable is reassigned after function creation.',
    prompt: 'What does this code print to the console?',
    codeSnippet: `let multiplier = 2;
function scale(n) {
  return n * multiplier;
}
multiplier = 5;
console.log(scale(4));`,
    options: ['8', '20', 'NaN', 'ReferenceError'],
    correctOptionIndex: 1,
    optionExplanations: [
      'Incorrect (Snapshot misconception): closures do NOT freeze `multiplier = 2` at definition time—they hold a live reference to the binding.',
      'Correct! `scale` reads the live `multiplier` binding when invoked (`4 * 5 = 20`).',
      'Incorrect: `multiplier` is a valid number (`5`), not `undefined`.',
      'Incorrect: `multiplier` is declared in the outer scope before `scale(4)` runs.',
    ],
    executionSequence: [
      '`multiplier` is initialized to `2`.',
      '`scale` is defined with `[[Environment]]` pointing to the outer scope.',
      '`multiplier` is reassigned to `5` in that same outer scope.',
      '`scale(4)` resolves `multiplier` → `5`, returning `20`.',
    ],
    explanation:
      'Closures capture live variable bindings, not frozen copies. Reassigning `multiplier` updates what `scale` reads later.',
    hints: [
      'Ask yourself: does `scale` read `multiplier` when `scale` is defined, or when `scale(4)` is called?',
    ],
    lessonSectionHint: 'Step 2: Closures capture live bindings, not snapshots',
  },
  {
    id: 'q-c2-predict-independent',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'independent-environments',
    learningObjective:
      'Verify that separate factory calls allocate separate closure environments.',
    prompt: 'What does this snippet log?',
    codeSnippet: `function makeAdder(base) {
  let calls = 0;
  return (x) => {
    calls += 1;
    return base + x + calls;
  };
}
const addA = makeAdder(10);
const addB = makeAdder(10);
console.log(addA(1), addA(1), addB(1));`,
    options: ['12 13 14', '12 12 12', '12 13 12', '11 12 11'],
    correctOptionIndex: 2,
    optionExplanations: [
      'Incorrect (Shared-state misconception): `addA` and `addB` do NOT share `calls`; each `makeAdder(10)` call allocates its own environment.',
      'Incorrect: `calls` persists across invocations of `addA`, so the second `addA(1)` sees `calls === 2`.',
      'Correct! `addA` increments its own `calls` (1 → 12, 2 → 13), while `addB` starts fresh with `calls = 1` → 12.',
      'Incorrect: `calls += 1` runs before returning, so the first call adds `1`, not `0`.',
    ],
    executionSequence: [
      '`makeAdder(10)` creates Env #1 (`base = 10, calls = 0`) for `addA`.',
      '`makeAdder(10)` creates Env #2 (`base = 10, calls = 0`) for `addB`.',
      'First `addA(1)` → Env #1 `calls` becomes `1`, returns `12`.',
      'Second `addA(1)` → Env #1 `calls` becomes `2`, returns `13`.',
      'First `addB(1)` → Env #2 `calls` becomes `1`, returns `12`.',
    ],
    explanation:
      'Every invocation of an outer function creates a fresh Lexical Environment, isolating `addA` and `addB`.',
    hints: ['Count how many times `makeAdder` is called—each call gets its own `calls` variable.'],
    lessonSectionHint: 'Step 3: Each outer call creates a separate private environment',
  },
  {
    id: 'q-c2-predict-var-loop',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'loop-var-vs-let',
    learningObjective:
      'Distinguish shared `var` loop bindings from per-iteration `let` bindings.',
    prompt: 'What is logged when both callback arrays are invoked?',
    codeSnippet: `const a = [];
for (var i = 0; i < 3; i++) a.push(() => i);

const b = [];
for (let j = 0; j < 3; j++) b.push(() => j);

console.log(a[0]() + "-" + b[0]());`,
    options: ['0-0', '3-0', '3-3', '2-0'],
    correctOptionIndex: 1,
    optionExplanations: [
      'Incorrect: `var i` does not create a new binding per loop iteration—`a[0]()` reads the final value `3`.',
      'Correct! `a[0]()` reads the single shared `var i` (which ended at `3`), while `b[0]()` reads its own per-iteration `let j` (`0`).',
      'Incorrect: `for (let j ...)` creates a fresh Lexical Environment for every iteration, so `b[0]()` returns `0`.',
      'Incorrect: the loop exits only after `i++` increments `i` to `3` (failing `i < 3`).',
    ],
    executionSequence: [
      'The `var` loop runs 3 times mutating one shared `i` until `i === 3`.',
      'The `let` loop allocates 3 separate bindings: `j=0`, `j=1`, `j=2`.',
      '`a[0]()` returns `3`; `b[0]()` returns `0` → `"3-0"`.',
    ],
    explanation:
      '`for (var ...)` shares one binding across all iterations; `for (let ...)` creates a fresh binding per iteration.',
    hints: ['Check what value `i` holds the moment the `for (var i = 0; i < 3; i++)` loop terminates.'],
    lessonSectionHint: 'Step 5: Closures inside loops: why var fails and let works',
  },
  {
    id: 'q-c2-predict-param-snapshot',
    topicId: 'week-1/closures-lexical-env',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'stale-closure-snapshot',
    learningObjective:
      'Recognize when a closure captures a copied primitive parameter instead of an outer variable.',
    prompt: 'What does `show()` log?',
    codeSnippet: `function createPrinter(label) {
  return () => console.log(label);
}
let status = "draft";
const show = createPrinter(status);
status = "published";
show();`,
    options: ['published', 'draft', 'undefined', 'TypeError'],
    correctOptionIndex: 1,
    optionExplanations: [
      'Incorrect (Live-parameter misconception): `status` was passed by value into `createPrinter`’s own parameter `label`. Reassigning `status` does not touch `label`.',
      'Correct! `show` closed over `createPrinter`’s local parameter `label`, which still holds `"draft"`.',
      'Incorrect: `label` was initialized to `"draft"` and remains reachable via `show`.',
      'Incorrect: calling `show()` is completely valid.',
    ],
    executionSequence: [
      '`status` is `"draft"`.',
      '`createPrinter("draft")` copies `"draft"` into its local parameter `label`.',
      '`status` is reassigned to `"published"`, leaving `label` untouched.',
      '`show()` logs `label` → `"draft"`.',
    ],
    explanation:
      'The inner arrow function closes over `label`, not `status`. Passing a primitive argument copies its value into the parameter.',
    hints: ['Which exact variable name does `() => console.log(label)` reference?'],
    lessonSectionHint: 'Variations & Edge Cases: Capturing a function parameter',
  },

  // ── FILL THE CODE ────────────────────────────────────────────────────────
  {
    id: 'q-c2-fill-counter',
    topicId: 'week-1/closures-lexical-env',
    type: 'fill-the-code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'private-closure-syntax',
    learningObjective:
      'Complete a closure factory that keeps state private and returns an updater function.',
    prompt:
      'Fill in the two blanks so `createStepCounter(2)` starts at `0` and adds `step` on each call.',
    codeWithBlanks: `function createStepCounter(step) {
  ___1___ total = 0;
  ___2___ function () {
    total += step;
    return total;
  };
}`,
    blanks: [
      { id: '1', placeholder: 'keyword (mutable binding)', acceptedAnswers: ['let'] },
      { id: '2', placeholder: 'keyword to expose inner fn', acceptedAnswers: ['return'] },
    ],
    explanation:
      'Blank 1 must be `let` because `total` is reassigned (`total += step`)—`const` would throw a TypeError. Blank 2 must be `return` so callers receive the inner closure.',
    hints: [
      'Can a `const` variable be reassigned with `total += step`?',
      'How does an outer function hand its inner function to the caller?',
    ],
    lessonSectionHint: 'Anatomy of a Closure',
  },
  {
    id: 'q-c2-fill-defensive-copy',
    topicId: 'week-1/closures-lexical-env',
    type: 'fill-the-code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'defensive-copy-privacy',
    learningObjective:
      'Prevent callers from mutating an internal array stored inside a closure.',
    prompt:
      'Complete the getter so callers receive a shallow copy of `tags` instead of the private array reference.',
    codeWithBlanks: `function createTagList() {
  const tags = [];
  return {
    add(tag) { tags.push(tag); },
    getAll() { return [___1___]; },
  };
}`,
    blanks: [
      { id: '1', placeholder: 'spread private array', acceptedAnswers: ['...tags'] },
    ],
    explanation:
      'Returning `[...tags]` creates a fresh shallow array copy so external `.push()` or `.pop()` calls cannot corrupt the private `tags` array.',
    hints: ['Use ES6 spread syntax inside `[ ... ]` to clone `tags`.'],
    lessonSectionHint: 'Common Mistakes: Returning an internal array directly',
  },
  {
    id: 'q-c2-fill-once',
    topicId: 'week-1/closures-lexical-env',
    type: 'fill-the-code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'once-wrapper-pattern',
    learningObjective:
      'Complete a `once(fn)` closure utility that invokes `fn` at most once and caches its result.',
    prompt:
      'Fill in the two blanks to guard `fn` so it only runs on the first call.',
    codeWithBlanks: `function once(fn) {
  let called = false;
  let result;
  return function (...args) {
    if (___1___) return result;
    called = ___2___;
    result = fn(...args);
    return result;
  };
}`,
    blanks: [
      { id: '1', placeholder: 'guard condition', acceptedAnswers: ['called', 'called === true'] },
      { id: '2', placeholder: 'mark as invoked', acceptedAnswers: ['true'] },
    ],
    explanation:
      'On subsequent calls, `if (called) return result;` short-circuits and returns the cached result without re-running `fn`.',
    hints: ['Check the boolean flag before running `fn`, then flip it to `true`.'],
    lessonSectionHint: 'Cheat Sheet: Run-once wrapper',
  },

  // ── ORDER THE EXECUTION ──────────────────────────────────────────────────
  {
    id: 'q-c2-order-counter-lifecycle',
    topicId: 'week-1/closures-lexical-env',
    type: 'order-the-execution',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'execution-lifecycle',
    learningObjective:
      'Trace the exact Call Stack and Heap sequence when a closure is created and invoked.',
    prompt:
      'Arrange these engine steps in the exact order they happen when running this code:',
    codeSnippet: `function make() {
  let n = 0;
  return () => ++n;
}
const inc = make();
inc();`,
    steps: [
      '`inc()` pushes onto the Call Stack and increments `n` from `0` to `1` via `[[Environment]]`.',
      '`make()` pops off the Call Stack, but its environment `{ n: 0 }` stays alive on the Heap.',
      '`make()` pushes onto the Call Stack, allocates `{ n: 0 }`, and creates the arrow function pointing to it.',
      'Global variable `inc` receives the returned arrow function.',
    ],
    correctOrder: [2, 1, 3, 0],
    explanation:
      'First `make()` runs and attaches `[[Environment]]` to the arrow function. Then `make()` returns and pops while its heap environment stays reachable via `inc`. Finally `inc()` runs and mutates `n`.',
    hints: ['What must happen BEFORE `make()` can return the arrow function?'],
    lessonSectionHint: 'Under the Hood: Engine Trace',
  },
  {
    id: 'q-c2-order-sibling-mutation',
    topicId: 'week-1/closures-lexical-env',
    type: 'order-the-execution',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'shared-sibling-env',
    learningObjective:
      'Order how two sibling closures interact with the same heap Lexical Environment.',
    prompt: 'Put these runtime events in chronological order:',
    codeSnippet: `function createSwitch() {
  let on = false;
  return {
    toggle: () => { on = !on; },
    isOn: () => on,
  };
}
const sw = createSwitch();
sw.toggle();
console.log(sw.isOn());`,
    steps: [
      '`sw.isOn()` reads `on` (`true`) from the shared environment and logs `true`.',
      '`createSwitch()` allocates `{ on: false }` and stamps both `toggle` and `isOn` with the same `[[Environment]]`.',
      '`sw.toggle()` mutates the shared binding `on` from `false` to `true`.',
      '`createSwitch()` returns `{ toggle, isOn }` and pops from the Call Stack.',
    ],
    correctOrder: [1, 3, 2, 0],
    explanation:
      'Both `toggle` and `isOn` are created inside the same `createSwitch()` call, so `toggle()` updates the exact binding `isOn()` later reads.',
    hints: ['When are both `toggle` and `isOn` stamped with `[[Environment]]`?'],
    lessonSectionHint: 'Step 4: Multiple sibling functions sharing one private state',
  },

  // ── FIND THE BUG (Diagnosis + Code-Fix) ──────────────────────────────────
  {
    id: 'q-c2-bug-leaked-array-diag',
    topicId: 'week-1/closures-lexical-env',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'defensive-copy-privacy',
    learningObjective:
      'Spot why returning a private array directly breaks closure encapsulation.',
    prompt:
      'Even though `logs` is declared inside `createAuditLog`, callers can still erase all entries. Why?',
    codeSnippet: `function createAuditLog() {
  const logs = [];
  return {
    add(entry) { logs.push(entry); },
    list() { return logs; },
  };
}`,
    options: [
      '`const` arrays are automatically placed on `globalThis`.',
      '`list()` returns the live reference to `logs`, so `audit.list().length = 0` mutates the private array.',
      'Closures only protect primitive variables, never objects or arrays.',
      '`add` and `list` have separate Lexical Environments.',
    ],
    correctOptionIndex: 1,
    optionExplanations: [
      'Incorrect: `const logs` stays strictly scoped to `createAuditLog`.',
      'Correct! Returning `logs` directly hands callers a pointer to the internal array. Return `[...logs]` instead.',
      'Incorrect: closures protect the variable binding itself; the leak happens only because `list()` returns the reference.',
      'Incorrect: sibling methods returned from the same call share one Lexical Environment.',
    ],
    explanation:
      'Lexical privacy prevents callers from naming `logs`, but returning `logs` directly hands them a live reference to mutate it.',
    hints: ['What happens if a caller runs `const arr = audit.list(); arr.pop();`?'],
    lessonSectionHint: 'Common Mistakes: Returning an internal array directly',
  },
  {
    id: 'q-c2-bug-fix-loop',
    topicId: 'week-1/closures-lexical-env',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'loop-var-vs-let',
    learningObjective:
      'Fix a broken closure loop so each generated function returns its own index.',
    prompt:
      'Fix `buildGetters(n)` so `buildGetters(3).map(fn => fn())` returns `[0, 1, 2]` instead of `[3, 3, 3]`.',
    codeSnippet: `function buildGetters(n) {
  const list = [];
  for (var i = 0; i < n; i++) {
    list.push(() => i);
  }
  return list;
}`,
    requirements: [
      'Each function in the returned array must return its own index `0 .. n - 1`.',
    ],
    examples: [
      { input: 'buildGetters(3).map(fn => fn())', output: '[0, 1, 2]' },
    ],
    starterCode: `function buildGetters(n) {
  const list = [];
  for (var i = 0; i < n; i++) {
    list.push(() => i);
  }
  return list;
}`,
    testCases: [
      {
        id: 'tc-fix-loop-1',
        description: 'Returns distinct indices [0, 1, 2] for n = 3',
        assertionCode: `assert.deepEqual(buildGetters(3).map(fn => fn()), [0, 1, 2]);`,
      },
      {
        id: 'tc-fix-loop-2',
        description: 'Works for n = 5',
        assertionCode: `assert.deepEqual(buildGetters(5).map(fn => fn()), [0, 1, 2, 3, 4]);`,
      },
    ],
    explanation:
      'Changing `var i` to `let i` creates a fresh per-iteration Lexical Environment so each arrow function closes over its own `i`.',
    hints: ['Look closely at the variable keyword inside the `for (...)` header.'],
    referenceSolution: `function buildGetters(n) {
  const list = [];
  for (let i = 0; i < n; i++) {
    list.push(() => i);
  }
  return list;
}`,
    lessonSectionHint: 'Common Mistakes: Using var inside a loop',
  },

  // ── ENGINEERING SCENARIOS ────────────────────────────────────────────────
  {
    id: 'q-c2-scenario-memory-leak',
    topicId: 'week-1/closures-lexical-env',
    type: 'scenario',
    difficulty: 'advanced',
    skillTier: 'advanced',
    conceptTag: 'closure-memory-retention',
    learningObjective:
      'Identify why a long-lived event listener closure retains unexpected memory.',
    prompt:
      'A dashboard component registers a `window.addEventListener("resize", handler)` inside an init function that also parsed a 40MB raw CSV buffer into a local variable `rawCsv` referenced by a sibling helper. After the user navigates away, memory stays 40MB higher. What is the root cause?',
    options: [
      'JavaScript never garbage-collects variables declared with `const`.',
      'The unremoved `window` resize listener keeps the closure alive, and its shared Context retains `rawCsv` until the listener is removed.',
      '`window.addEventListener` always clones all local variables into `localStorage`.',
      'Closures are stored on the Call Stack permanently.',
    ],
    correctOptionIndex: 1,
    optionExplanations: [
      'Incorrect: `const` bindings are garbage-collected normally once unreachable.',
      'Correct! As long as `window` holds a reference to `handler`, the closure’s shared Context stays reachable—preventing `rawCsv` from being collected.',
      'Incorrect: event listeners never write to `localStorage`.',
      'Incorrect: captured environments live on the Heap, not the Call Stack.',
    ],
    explanation:
      'Always remove long-lived event listeners on cleanup (`removeEventListener`) and avoid sharing closure scope with huge temporary buffers.',
    hints: ['What global object still holds a live reference to `handler`?'],
    lessonSectionHint: 'Variations & Edge Cases: Shared context & releasing references',
  },
  {
    id: 'q-c2-scenario-closure-vs-class',
    topicId: 'week-1/closures-lexical-env',
    type: 'scenario',
    difficulty: 'advanced',
    skillTier: 'engineering',
    conceptTag: 'closures-vs-classes',
    learningObjective:
      'Choose appropriately between a closure factory and an ES class based on instance scale.',
    prompt:
      'You are building a canvas particle simulator that spawns 50,000 `Particle` objects per frame, each needing `update()` and `draw()` methods. Which pattern avoids allocating 100,000 duplicate method closures per frame?',
    options: [
      'A closure factory returning `{ update() {}, draw() {} }` for each particle.',
      'An ES `class Particle` whose `update()` and `draw()` live once on `Particle.prototype`.',
      'Using `var` instead of `let` inside the closure factory.',
      'Wrapping every particle in an IIFE.',
    ],
    correctOptionIndex: 1,
    optionExplanations: [
      'Incorrect: a closure factory allocates brand-new `update` and `draw` function objects for every single particle.',
      'Correct! Class methods are stored once on the prototype and shared across all 50,000 instances.',
      'Incorrect: `var` vs `let` does not stop a factory from allocating new method closures per call.',
      'Incorrect: an IIFE per particle still creates per-instance closures.',
    ],
    explanation:
      'Closures shine for callbacks, middleware, and small factories, whereas classes shine when creating thousands of uniform instances that should share prototype methods.',
    hints: ['Where are ES class methods stored in memory compared to methods returned inside a factory function?'],
    lessonSectionHint: 'Comparisons: Closures vs. ES Classes vs. ES Modules',
  },
  {
    id: 'q-c2-scenario-stale-timer',
    topicId: 'week-1/closures-lexical-env',
    type: 'scenario',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'stale-closure-snapshot',
    learningObjective:
      'Resolve a stale closure in a long-lived timer callback.',
    prompt:
      'A timer callback was created with `function start(count) { setInterval(() => log(count), 1000); }`. Even though the app updates state elsewhere, the timer prints `0` every second. What is the cleanest fix?',
    options: [
      'Pass a live getter `() => getCount()` or store the changing value on a shared container/ref read inside the callback.',
      'Replace `setInterval` with `var`.',
      'Call `Object.freeze(count)` before starting the timer.',
      'Rename the parameter from `count` to `n`.',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Reading via a getter or mutable ref ensures each tick reads the latest state instead of the initial primitive parameter `0`.',
      'Incorrect: `var` is a declaration keyword, not a timer API.',
      'Incorrect: `Object.freeze` has no effect on a primitive number.',
      'Incorrect: renaming a parameter does not change that a primitive argument is copied by value.',
    ],
    explanation:
      'A primitive parameter is fixed to the value passed at call time. Reading from a getter or shared state container avoids stale snapshots.',
    hints: ['How can the interval callback read the latest value on each tick instead of the original argument?'],
    lessonSectionHint: 'Variations & Edge Cases: Capturing a function parameter',
  },
  {
    id: 'q-c2-mcq-spec-slot',
    topicId: 'week-1/closures-lexical-env',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'environment-internal-slot',
    learningObjective:
      'Identify the ECMAScript internal mechanism that links a function to its outer lexical scope.',
    prompt:
      'According to the ECMAScript specification, what allows a returned inner function to locate variables from its outer scope even after the outer function has popped off the Call Stack?',
    options: [
      'The engine scans the Call Stack from bottom to top at call time.',
      'The function object’s hidden `[[Environment]]` internal slot points to the enclosing Lexical Environment on the Heap.',
      'Outer variables are copied into the function’s `arguments` object.',
      'JavaScript keeps popped stack frames frozen on the Call Stack forever.',
    ],
    correctOptionIndex: 1,
    optionExplanations: [
      'Incorrect (Dynamic-scope misconception): JavaScript uses lexical scope, not Call Stack scanning—and the outer frame is already popped!',
      'Correct! `OrdinaryFunctionCreate` stamps `fn.[[Environment]]` with the active Lexical Environment when the function is created.',
      'Incorrect: `arguments` only holds values passed into the function at call time.',
      'Incorrect: stack frames pop immediately on return; only captured bindings are retained on the Heap.',
    ],
    explanation:
      'Every function stores an internal `[[Environment]]` reference to the Lexical Environment where it was defined.',
    hints: ['Remember the difference between the Call Stack (temporary frames) and the Heap (retained Lexical Environments).'],
    lessonSectionHint: 'Under the Hood: [[Environment]]',
  },
  {
    id: 'q-c2-mcq-garbage-collection',
    topicId: 'week-1/closures-lexical-env',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'closure-memory-retention',
    learningObjective:
      'Understand when a closure’s captured Lexical Environment becomes eligible for Garbage Collection.',
    prompt:
      'When does JavaScript’s Garbage Collector reclaim the outer variables captured by a closure?',
    options: [
      'Never — closures stay in memory until the browser tab closes.',
      'Immediately when the outer function finishes executing.',
      'Once no reachable references remain to any inner function that closes over that environment.',
      'Only after you manually call `delete` on each outer variable.',
    ],
    correctOptionIndex: 2,
    optionExplanations: [
      'Incorrect (Permanent-leak misconception): closures are normal heap objects and are collected once unreachable.',
      'Incorrect: if an inner function is still reachable, the captured environment must stay alive.',
      'Correct! Dropping the last reference (e.g., removing a listener or setting the variable to `null`) makes the environment eligible for GC.',
      'Incorrect: `delete` cannot remove lexical `let`/`const` bindings and is not how GC works.',
    ],
    explanation:
      'Captured environments follow normal reachability rules: once no reachable function references them, GC reclaims them.',
    hints: ['Think about reachability: what keeps the Heap environment alive in the first place?'],
    lessonSectionHint: 'Variations & Edge Cases: Releasing references',
  },
  {
    id: 'q-c2-code-once',
    topicId: 'week-1/closures-lexical-env',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'once-wrapper-pattern',
    learningObjective:
      'Implement a `once(fn)` closure helper that invokes `fn` at most once and caches its return value.',
    prompt:
      'Write `once(fn)` returning a wrapper function that calls `fn(...args)` only on the first invocation and returns that first cached result on every subsequent call.',
    requirements: [
      'Invoke `fn` at most once even if the returned function is called multiple times.',
      'Forward all arguments on the first call and cache the returned result (including falsy values like `0`).',
    ],
    examples: [
      { input: 'const init = once((x) => x * 2); [init(5), init(99)]', output: '[10, 10]' },
    ],
    starterCode: `function once(fn) {
  // Keep called flag & cached result private inside closure
  return function (...args) {
    return fn(...args);
  };
}`,
    testCases: [
      {
        id: 'tc-q-once-1',
        description: 'Calls fn exactly once and returns cached result on repeat calls',
        assertionCode: `
          let count = 0;
          const runOnce = once((n) => { count += 1; return n * 2; });
          assert.equal(runOnce(5), 10);
          assert.equal(runOnce(99), 10);
          assert.equal(count, 1);
        `,
      },
      {
        id: 'tc-q-once-2',
        description: 'Preserves falsy cached return value (0)',
        assertionCode: `
          let count = 0;
          const zeroOnce = once(() => { count += 1; return 0; });
          assert.equal(zeroOnce(), 0);
          assert.equal(zeroOnce(), 0);
          assert.equal(count, 1);
        `,
      },
    ],
    explanation:
      'Closing over `let called = false` and `let cached` lets the wrapper short-circuit on every call after the first.',
    hints: ['Track `let called = false;` rather than checking `if (cached !== undefined)` so falsy values still cache.'],
    referenceSolution: `function once(fn) {
  let called = false;
  let cached;
  return function (...args) {
    if (!called) {
      called = true;
      cached = fn(...args);
    }
    return cached;
  };
}`,
    lessonSectionHint: 'Cheat Sheet: Run-once wrapper',
  },
];
