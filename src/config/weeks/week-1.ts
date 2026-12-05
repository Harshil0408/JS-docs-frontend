import type { WeekDefinition } from '@/types/curriculum';

export const WEEK_1: WeekDefinition = {
  id: 'week-1',
  number: 1,
  slug: 'week-1',
  title: 'Week 1: JavaScript Execution, Memory & Functional Foundations',
  subtitle:
    'Master how JavaScript creates execution contexts, allocates stack & heap memory, resolves scope chains, and preserves lexical environments via closures.',
  status: 'available',
  modules: [
    {
      id: 'module-a',
      code: 'Module A',
      title: 'Execution Context & Scope',
      description:
        'Step inside the call stack, hoisting creation phase, TDZ errors, and lexical scope chain lookup.',
      topics: [
        {
          id: 'week-1/execution-contexts',
          weekSlug: 'week-1',
          moduleId: 'module-a',
          slug: 'execution-contexts',
          title: 'Global & Function Execution Contexts',
          concepts: [
            'Global Execution Context',
            'Function Execution Context',
            'Execution Stack',
          ],
          shortProblem:
            'When code calls nested functions, developers often confuse where variables live and why local variables vanish after a return.',
          internalMechanism:
            'Every script starts by creating one Global Execution Context. Each function invocation pushes a brand-new Function Execution Context with its own Variable & Lexical Environment onto the Call Stack.',
          labKind: 'execution-context',
          defaultPresetId: 'nested-calls',
          estimatedMinutes: 10,
          learningObjectives: [
            'Distinguish the single Global Execution Context from transient Function Execution Contexts.',
            'Observe new local bindings being created per function invocation.',
            'Verify that returning from a function pops its execution frame.',
          ],
          thingsToNotice: [
            {
              title: 'Two invocations = two distinct contexts',
              detail:
                'Calling the same function twice creates two separate execution contexts in sequence, each with fresh parameter and local variable bindings.',
            },
            {
              title: 'Global survives until script completion',
              detail:
                'The Global frame sits at the bottom of the Call Stack while function frames are pushed above it and popped on return.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assuming parameters share state across invocations',
              brokenCode: `function greet(user) {
  let prefix = "Hi, ";
  console.log(prefix + user);
}
greet("Asha");
greet("Dev");
console.log(prefix); // ReferenceError`,
              explanation:
                'Local bindings live inside the Function Execution Context and are inaccessible outside once the context pops.',
              fix: 'Return needed values explicitly instead of trying to read local variables from outer scope.',
            },
          ],
          challengeIds: ['ch-a-ec-identify', 'ch-a-hoist-predict'],
        },
        {
          id: 'week-1/creation-execution-phases',
          weekSlug: 'week-1',
          moduleId: 'module-a',
          slug: 'creation-execution-phases',
          title: 'Memory Creation vs. Execution Phase',
          concepts: ['Memory Creation Phase', 'Execution Phase', 'Binding Initialization'],
          shortProblem:
            'Reading code top-to-bottom fails to explain why function declarations can be called before their line while variables evaluate differently.',
          internalMechanism:
            'Before line 1 runs, the engine performs a Creation Phase over the current scope: allocating bindings for declarations (`var` -> `undefined`, `function` -> function reference, `let`/`const` -> `<uninitialized>`). Only then does the Execution Phase assign values line by line.',
          labKind: 'execution-context',
          defaultPresetId: 'creation-vs-execution',
          estimatedMinutes: 10,
          learningObjectives: [
            'Inspect memory slots immediately after the Creation Phase before line 1 executes.',
            'Watch `undefined` placeholders turn into concrete values during Execution Phase.',
            'Trace how nested functions also get their own Creation Phase upon invocation.',
          ],
          thingsToNotice: [
            {
              title: 'Declarations happen before statements run',
              detail:
                'In step 1 (Creation Phase), every identifier in the current scope already exists in the Environment Record before a single statement runs.',
            },
            {
              title: 'Assignment happens in Execution Phase',
              detail:
                'Initialization expressions like `= 42` or `= compute()` only run when the execution pointer reaches that statement.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting `var` initialization to hoist with its value',
              brokenCode: `console.log(total); // undefined, not 100
var total = 100;`,
              explanation:
                'Only the variable binding `total` is created in the Memory Creation Phase (initialized to `undefined`). The assignment `= 100` stays at its line.',
              fix: 'Declare and initialize variables with `const` or `let` at the top of their usage scope.',
            },
          ],
          challengeIds: ['ch-a-hoist-predict'],
        },
        {
          id: 'week-1/call-stack',
          weekSlug: 'week-1',
          moduleId: 'module-a',
          slug: 'call-stack',
          title: 'Call Stack & Frame Lifecycle',
          concepts: ['Call Stack', 'LIFO Execution', 'Stack Unwinding'],
          shortProblem:
            'Understanding stack traces, synchronous blocking, and recursion overflow requires tracking exact push/pop order.',
          internalMechanism:
            'JavaScript executes synchronously on a single thread using a Last-In, First-Out (LIFO) Call Stack. Entering a function pushes a frame with the return site; hitting `return` or reaching the function end pops that frame and resumes the caller.',
          labKind: 'execution-context',
          defaultPresetId: 'call-stack-trace',
          estimatedMinutes: 8,
          learningObjectives: [
            'Trace LIFO frame push and pop order across multi-level calls.',
            'Inspect how control returns to the exact call-site line.',
            'See how recursive calls stack independent frames until base case returns.',
          ],
          thingsToNotice: [
            {
              title: 'Caller pauses at the call site',
              detail:
                'While `stepTwo()` executes, `stepOne()` remains frozen on the Call Stack directly beneath it.',
            },
            {
              title: 'Stack depth reflects active invocations',
              detail:
                'Only currently running functions (not merely defined ones) occupy Call Stack frames.',
            },
          ],
          commonMistakes: [
            {
              title: 'Missing base case in recursion',
              brokenCode: `function countdown(n) {
  console.log(n);
  countdown(n - 1); // Never terminates
}
countdown(3);`,
              explanation:
                'Every recursive invocation pushes another frame without popping prior ones, exhausting stack capacity.',
              fix: 'Always guard recursive functions with an explicit base case `if (n <= 0) return;`.',
            },
          ],
          challengeIds: ['ch-a-ec-identify'],
        },
        {
          id: 'week-1/hoisting-tdz',
          weekSlug: 'week-1',
          moduleId: 'module-a',
          slug: 'hoisting-tdz',
          title: 'Hoisting & Temporal Dead Zone (TDZ)',
          concepts: ['Hoisting', 'Temporal Dead Zone', 'ReferenceError'],
          shortProblem:
            'Many developers believe `let` and `const` are "not hoisted", which breaks down when shadowing outer variables.',
          internalMechanism:
            'Both `let` and `const` ARE hoisted into the scope’s Creation Phase, but remain `<uninitialized>` in the Temporal Dead Zone until execution evaluates their declaration statement. Accessing them before that throws a `ReferenceError` instead of falling back to outer scope.',
          labKind: 'execution-context',
          defaultPresetId: 'tdz-trap',
          estimatedMinutes: 12,
          learningObjectives: [
            'Observe `<uninitialized>` TDZ state for `let` and `const` during Creation Phase.',
            'Watch a real `ReferenceError` occur when reading a TDZ binding before initialization.',
            'Compare `var` (`undefined`) vs `let`/`const` (TDZ) vs `function` (callable).',
          ],
          thingsToNotice: [
            {
              title: 'Inner `let` shadows outer bindings even in TDZ',
              detail:
                'Because `let` registers in the local block during Creation Phase, an early `console.log(x)` hits the local TDZ rather than resolving an outer `x`.',
            },
            {
              title: 'TDZ ends at declaration execution, not lexical distance',
              detail:
                'Even `let x;` with no initializer exits TDZ once executed and becomes `undefined`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Reading a shadowed `let` before its declaration',
              brokenCode: `let mode = "prod";
function printMode() {
  console.log(mode); // ReferenceError!
  let mode = "dev";
}
printMode();`,
              explanation:
                'The inner `let mode` is hoisted to the top of `printMode` in `<uninitialized>` TDZ state, shadowing the outer `mode`.',
              fix: 'Avoid shadowing outer variables with the same name or declare local bindings at the top of the block.',
            },
          ],
          challengeIds: ['ch-a-hoist-predict'],
        },
        {
          id: 'week-1/lexical-scope-chain',
          weekSlug: 'week-1',
          moduleId: 'module-a',
          slug: 'lexical-scope-chain',
          title: 'Lexical Scope & Scope Chain',
          concepts: ['Lexical Scope', 'Scope Chain', 'Outer Environment Reference'],
          shortProblem:
            'Developers often assume a function looks up variables inside whichever function called it (dynamic scope) instead of where it was authored.',
          internalMechanism:
            'JavaScript uses lexical (static) scoping: each Lexical Environment stores an `outer` pointer determined by where the function or block is written in source code. Identifier lookup walks from the innermost environment along parent links until found or reaching Global.',
          labKind: 'execution-context',
          defaultPresetId: 'outer-inner-scope',
          estimatedMinutes: 12,
          learningObjectives: [
            'Trace step-by-step variable lookup from `inner` -> `outer` -> `Global`.',
            'Verify why call site location does NOT change a function’s lexical parent.',
            'Inspect multi-hop scope chain connectors visually.',
          ],
          thingsToNotice: [
            {
              title: 'Authored position defines the chain',
              detail:
                'Even if a function is passed around and invoked elsewhere, its `[[Environment]]` still points to the scope where it was declared.',
            },
            {
              title: 'Lookup stops at the first match',
              detail:
                'Shadowing a variable name in an inner scope terminates lookup before reaching outer environments.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting dynamic scope from the caller',
              brokenCode: `const label = "global";
function logLabel() {
  console.log(label); // logs "global", not "local"
}
function runner() {
  const label = "local";
  logLabel();
}
runner();`,
              explanation:
                '`logLabel` was defined in Global scope, so its lexical parent is Global—not `runner`.',
              fix: 'Pass changing values as explicit function parameters or define the helper inside the lexical scope you intend to capture.',
            },
          ],
          challengeIds: ['ch-a-ec-identify', 'ch-a-scope-debug'],
        },
        {
          id: 'week-1/var-let-const',
          weekSlug: 'week-1',
          moduleId: 'module-a',
          slug: 'var-let-const',
          title: '`var`, `let`, and `const` Semantics',
          concepts: ['var', 'let', 'const', 'Block Scope'],
          shortProblem:
            'Subtle bugs in loops, `if` blocks, and object bindings come from misunderstanding function scope vs block scope and binding vs value immutability.',
          internalMechanism:
            '`var` attaches to the nearest function (or global) environment and ignores `{}` blocks. `let` and `const` attach to the nearest `{}` block environment; `const` locks the binding against reassignment while still allowing heap object property mutation.',
          labKind: 'execution-context',
          defaultPresetId: 'var-vs-let-block',
          estimatedMinutes: 10,
          learningObjectives: [
            'Compare block environment creation for `let`/`const` vs function-scoped `var`.',
            'Observe `TypeError` on `const` binding reassignment.',
            'Understand why `const obj = {}` prevents rebinding `obj` but not mutating `obj.key`.',
          ],
          thingsToNotice: [
            {
              title: '`const` freezes the binding, not the object',
              detail:
                '`const user = { name: "Ada" }; user.name = "Grace";` succeeds because the stack binding still points to the same heap object.',
            },
            {
              title: '`var` leaks out of `if` and `for` blocks',
              detail:
                'Declaring `var` inside an `if` block creates the binding in the enclosing function or global environment.',
            },
          ],
          commonMistakes: [
            {
              title: 'Using `var` inside `for` loops with delayed callbacks',
              brokenCode: `const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns[0](), fns[1](), fns[2]()); // 3, 3, 3`,
              explanation:
                'A single `var i` binding is shared across all loop iterations; `let i` allocates a fresh lexical environment per iteration.',
              fix: 'Replace `var i` with `let i` in loop headers.',
            },
          ],
          challengeIds: ['ch-a-scope-debug'],
        },
      ],
    },
    {
      id: 'module-b',
      code: 'Module B',
      title: 'Data Types, Memory & References',
      description:
        'Visualize stack bindings vs heap allocations, aliasing mutations, shallow/deep copies, and GC reachability.',
      topics: [
        {
          id: 'week-1/primitive-vs-reference',
          weekSlug: 'week-1',
          moduleId: 'module-b',
          slug: 'primitive-vs-reference',
          title: 'Primitive vs. Reference Types',
          concepts: ['Primitive Types', 'Reference Types', 'Stack vs Heap'],
          shortProblem:
            'Reassigning a copied number leaves the original untouched, whereas editing a copied object unexpectedly changes both variables.',
          internalMechanism:
            'Primitives (string, number, boolean, null, undefined, symbol, bigint) store independent immutable values in variable bindings. Objects, arrays, and functions allocate on the Heap, while variable bindings store a reference pointer to that Heap address.',
          labKind: 'memory-visualizer',
          defaultPresetId: 'primitive-assignment',
          estimatedMinutes: 10,
          learningObjectives: [
            'Compare direct value copying for primitives vs pointer copying for objects.',
            'Read Stack bindings alongside Heap object nodes.',
            'Inspect how `===` compares values for primitives and references for objects.',
          ],
          thingsToNotice: [
            {
              title: 'Two identical `{ x: 1 }` literals are unequal with `===`',
              detail:
                'Each object literal allocates a separate Heap node with a distinct identity, so `a === b` checks reference equality, not deep value equality.',
            },
          ],
          commonMistakes: [
            {
              title: 'Comparing two fresh objects with `===`',
              brokenCode: `const a = { id: 1 };
const b = { id: 1 };
console.log(a === b); // false`,
              explanation:
                '`a` and `b` point to two distinct Heap objects even though their properties look identical.',
              fix: 'Compare stable primitive identifiers (`a.id === b.id`) or implement explicit structural comparison.',
            },
          ],
          challengeIds: ['ch-b-ref-explain'],
        },
        {
          id: 'week-1/object-references-mutation',
          weekSlug: 'week-1',
          moduleId: 'module-b',
          slug: 'object-references-mutation',
          title: 'Object References, Aliasing & Mutation',
          concepts: ['Object References', 'Shared References', 'Object Mutation', 'Reference Comparison'],
          shortProblem:
            'React state bugs often stem from mutating an object alias instead of creating a new reference, causing stale renders or unexpected cross-component changes.',
          internalMechanism:
            'Assigning `const user2 = user1` copies the Heap reference pointer—not the object. Both `user1` and `user2` point to the exact same Heap record, so mutating `user2.address.city` changes what `user1` reads.',
          labKind: 'memory-visualizer',
          defaultPresetId: 'shared-user-mutation',
          estimatedMinutes: 12,
          learningObjectives: [
            'Visualize `user1` and `user2` pointing to a single Heap object.',
            'Trace nested property mutation across shared aliases.',
            'Distinguish mutating a property (`obj.x = 2`) from reassigning the binding (`obj = {}`).',
          ],
          thingsToNotice: [
            {
              title: 'Reassigning `user2 = {}` breaks the alias; mutating `user2.name` does not',
              detail:
                'Reassignment changes where `user2` points on the Stack, whereas property mutation alters the shared Heap object in place.',
            },
          ],
          commonMistakes: [
            {
              title: 'Mutating React/Zustand state directly before setting it',
              brokenCode: `const nextUser = user;
nextUser.address.city = "Mumbai";
setUser(nextUser); // Same reference -> React bails out!`,
              explanation:
                '`Object.is(prevUser, nextUser)` returns `true` because both variables hold the exact same Heap pointer.',
              fix: 'Create new object references along every updated path (`{ ...user, address: { ...user.address, city: "Mumbai" } }`).',
            },
          ],
          challengeIds: ['ch-b-ref-explain', 'ch-b-debug-shared-mutation'],
        },
        {
          id: 'week-1/pass-by-value',
          weekSlug: 'week-1',
          moduleId: 'module-b',
          slug: 'pass-by-value',
          title: 'Pass-by-Value & Function Arguments',
          concepts: ['Pass-by-Value', 'Function Parameters', 'Parameter Reassignment'],
          shortProblem:
            'Developers debate whether JavaScript is "pass-by-reference" because functions can mutate object arguments yet fail to reassign the caller’s variable.',
          internalMechanism:
            'JavaScript always passes arguments by value: for primitives it copies the value, and for objects it copies the reference pointer value. A parameter receives its own local Stack slot pointing to the same Heap object—so property mutation is visible to the caller, while parameter reassignment only rebinds the local slot.',
          labKind: 'memory-visualizer',
          defaultPresetId: 'function-argument-behavior',
          estimatedMinutes: 10,
          learningObjectives: [
            'Observe a function parameter creating a separate Stack binding pointing to the caller’s Heap object.',
            'Watch parameter mutation affect the caller while parameter reassignment leaves the caller unchanged.',
          ],
          thingsToNotice: [
            {
              title: 'Reassigning a parameter never changes the caller variable',
              detail:
                '`function reset(u) { u = { name: "New" }; }` only updates `u` inside `reset`’s frame; the caller variable keeps its original pointer.',
            },
          ],
          commonMistakes: [
            {
              title: 'Expecting `param = newValue` inside a helper to replace caller state',
              brokenCode: `let items = [1, 2];
function clearList(arr) {
  arr = [];
}
clearList(items);
console.log(items); // still [1, 2]`,
              explanation:
                '`arr = []` reassigns the local parameter binding rather than mutating or returning the new array.',
              fix: 'Return the new array from the helper and assign it in the caller: `items = clearList()`.',
            },
          ],
          challengeIds: ['ch-b-debug-shared-mutation'],
        },
        {
          id: 'week-1/shallow-copy',
          weekSlug: 'week-1',
          moduleId: 'module-b',
          slug: 'shallow-copy',
          title: 'Shallow Copy: Spread & `Object.assign()`',
          concepts: ['Shallow Copy', 'Spread Syntax', 'Object.assign()', 'Nested Mutation'],
          shortProblem:
            'Using `{ ...obj }` or `Object.assign({}, obj)` detaches top-level keys, yet nested objects or arrays remain silently shared.',
          internalMechanism:
            'Spread (`{ ...src }`) and `Object.assign({}, src)` allocate a new top-level Heap object and copy property values one level deep. Any property whose value is a Heap pointer copies that pointer—sharing nested sub-objects between original and copy.',
          labKind: 'memory-visualizer',
          defaultPresetId: 'shallow-copy-spread',
          estimatedMinutes: 12,
          learningObjectives: [
            'Compare top-level Heap node separation vs shared nested Heap nodes.',
            'Verify `copy !== original` while `copy.address === original.address`.',
            'Test both `{ ...user }` and `Object.assign({}, user)` side by side.',
          ],
          thingsToNotice: [
            {
              title: 'Top-level edits stay isolated; nested edits leak',
              detail:
                'Changing `copy.name` only updates the new Heap object, while `copy.address.city = "Delhi"` mutates the shared nested Heap object.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assuming `{ ...state }` makes nested arrays safe to `.push()`',
              brokenCode: `const next = { ...state };
next.tags.push("new"); // Also mutates state.tags!`,
              explanation:
                '`next.tags` still points to the exact same Heap array as `state.tags`.',
              fix: 'Clone the nested array explicitly: `{ ...state, tags: [...state.tags, "new"] }`.',
            },
          ],
          challengeIds: ['ch-b-debug-shared-mutation'],
        },
        {
          id: 'week-1/deep-copy-structured-clone',
          weekSlug: 'week-1',
          moduleId: 'module-b',
          slug: 'deep-copy-structured-clone',
          title: 'Deep Copy & `structuredClone()`',
          concepts: ['Deep Copy', 'structuredClone()', 'Detached Copies'],
          shortProblem:
            'Writing ad-hoc `JSON.parse(JSON.stringify(x))` drops `undefined`, `Date`, `Map`, `Set`, and crashes on circular references.',
          internalMechanism:
            '`structuredClone(value)` recursively traverses reachable nested objects and allocates completely independent Heap nodes across all levels, preserving cyclic graphs and built-in types (while throwing `DataCloneError` on functions or DOM nodes).',
          labKind: 'memory-visualizer',
          defaultPresetId: 'structured-clone-deep',
          estimatedMinutes: 10,
          learningObjectives: [
            'Observe every nested Heap object receiving a fresh Heap ID after `structuredClone()`.',
            'Verify total mutation isolation between original and cloned graphs.',
            'Recognize limitations of recursive deep-clone utilities (cycles, functions, non-JSON types).',
          ],
          thingsToNotice: [
            {
              title: 'Zero shared Heap edges after `structuredClone()`',
              detail:
                'Both `copy !== original` and `copy.address !== original.address` hold true.',
            },
          ],
          commonMistakes: [
            {
              title: 'Passing functions inside an object to `structuredClone()`',
              brokenCode: `const config = { timeout: 500, onDone: () => {} };
const cloned = structuredClone(config); // DataCloneError`,
              explanation:
                'Functions carry lexical closures and cannot be serialized by the structured clone algorithm.',
              fix: 'Clone only serializable data state, or keep callbacks separate from cloned config objects.',
            },
          ],
          challengeIds: ['ch-b-deep-clone'],
        },
        {
          id: 'week-1/garbage-collection',
          weekSlug: 'week-1',
          moduleId: 'module-b',
          slug: 'garbage-collection',
          title: 'Garbage Collection & Reachability',
          concepts: ['Garbage Collection', 'Reachable Objects', 'Unreachable Objects', 'Mark-and-Sweep'],
          shortProblem:
            'Memory leaks happen when objects remain unexpectedly reachable via closures, caches, or stale references long after UI components unmount.',
          internalMechanism:
            'JS engines manage memory automatically using Mark-and-Sweep reachability: starting from roots (Global + active Call Stack frames), the collector marks every reachable object via references and reclaims unreachable islands. Our simulator models reachability directly; actual GC scheduling is engine-managed.',
          labKind: 'memory-visualizer',
          defaultPresetId: 'gc-reachability',
          estimatedMinutes: 12,
          learningObjectives: [
            'Watch Heap objects remain reachable while at least one root path exists.',
            'Observe an object become unreachable only after its final reference is cleared or overwritten.',
            'Understand why cyclic unreachable islands are still reclaimed by Mark-and-Sweep.',
          ],
          thingsToNotice: [
            {
              title: 'Clearing one of two references does NOT free the object',
              detail:
                'If `a` and `b` both point to `@obj_1`, setting `a = null` leaves `@obj_1` reachable via `b`.',
            },
            {
              title: 'Simulator disclaimer: reachability model vs V8 physical GC',
              detail:
                'This visualizer demonstrates reachability semantics; JavaScript provides no deterministic API to force or observe physical V8 garbage collection.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assuming `delete obj.prop` frees memory immediately',
              brokenCode: `let cache = { big: new Array(1000) };
let ref = cache.big;
cache = null; // big array is STILL reachable via ref!`,
              explanation:
                'As long as any active root (`ref`) points directly or indirectly to a Heap object, it cannot be collected.',
              fix: 'Release all retained references (or use `WeakMap`/`WeakRef` when caching keyed by objects).',
            },
          ],
          challengeIds: ['ch-b-ref-explain'],
        },
      ],
    },
    {
      id: 'module-c',
      code: 'Module C',
      title: 'Functions & Functional Programming',
      description:
        'Experiment with first-class functions, closures, currying, HOFs, composition pipelines, IIFEs, and purity.',
      topics: [
        {
          id: 'week-1/function-forms',
          weekSlug: 'week-1',
          moduleId: 'module-c',
          slug: 'function-forms',
          title: 'Declarations, Expressions & Arrow Functions',
          concepts: ['Function Declarations', 'Function Expressions', 'Arrow Functions'],
          shortProblem:
            'Choosing among function declarations, expressions, and arrows affects hoisting behavior, recursion readability, and `this`/scope ergonomics.',
          internalMechanism:
            'Function declarations bind a callable reference during Creation Phase (hoisted). Function expressions and arrow functions obey `var`/`let`/`const` variable binding rules and only become callable once their assignment executes.',
          labKind: 'execution-context',
          defaultPresetId: 'function-forms-hoisting',
          estimatedMinutes: 9,
          learningObjectives: [
            'Compare Creation Phase hoisting of declarations vs expressions/arrows.',
            'Observe `TypeError` (`var` expression invoked early) vs `ReferenceError` (`const` arrow invoked early).',
          ],
          thingsToNotice: [
            {
              title: 'Three different early-call outcomes',
              detail:
                'Calling before declaration: `function fn()` succeeds, `var fn = () => {}` throws `TypeError`, and `const fn = () => {}` throws `ReferenceError` (TDZ).',
            },
          ],
          commonMistakes: [
            {
              title: 'Calling an arrow utility before its `const` declaration',
              brokenCode: `const total = sum(2, 3); // ReferenceError
const sum = (a, b) => a + b;`,
              explanation:
                'Arrow functions assigned to `const` sit in the Temporal Dead Zone until the assignment executes.',
              fix: 'Define helper arrow functions above call sites or use hoisted function declarations where intentional.',
            },
          ],
          challengeIds: ['ch-a-hoist-predict'],
        },
        {
          id: 'week-1/callbacks-hof',
          weekSlug: 'week-1',
          moduleId: 'module-c',
          slug: 'callbacks-hof',
          title: 'Callbacks & Higher-Order Functions',
          concepts: ['Callbacks', 'Higher-Order Functions', 'map', 'filter', 'reduce'],
          shortProblem:
            'Developers use `.map()`, `.filter()`, and `.reduce()` daily without realizing how callbacks invert control and avoid imperative loop bugs.',
          internalMechanism:
            'Functions in JS are first-class Heap objects that can be passed as arguments or returned. A Higher-Order Function (HOF) abstracts iteration or control flow and invokes the caller’s callback on each element with `(value, index, array)`.',
          labKind: 'hof',
          defaultPresetId: 'hof-custom-pipeline',
          estimatedMinutes: 14,
          learningObjectives: [
            'Inspect custom implementations of `map`, `filter`, `reduce`, `forEach`, `find`, `some`, and `every`.',
            'Modify callback predicates and reducers live and trace every iteration step.',
            'Compare short-circuiting (`find`, `some`, `every`) vs full-traversal (`map`, `filter`, `reduce`).',
          ],
          thingsToNotice: [
            {
              title: '`some` and `every` stop early',
              detail:
                'Notice in the step trace that `find`, `some`, and `every` halt iteration the moment the outcome is determined.',
            },
            {
              title: '`forEach` returns `undefined`, whereas `map` allocates a new array',
              detail:
                'Use `map` for pure 1-to-1 transforms and `forEach` only for intentional side effects.',
            },
          ],
          commonMistakes: [
            {
              title: 'Forgetting `return` inside `.filter()` or `.map()` block bodies',
              brokenCode: `const doubled = [1, 2, 3].map((n) => {
  n * 2; // missing return -> [undefined, undefined, undefined]
});`,
              explanation:
                'Adding curly braces `{}` turns an implicit arrow return into a block body that returns `undefined` unless `return` is explicit.',
              fix: 'Either omit `{}` (`n => n * 2`) or write `{ return n * 2; }`.',
            },
          ],
          challengeIds: ['ch-c-custom-map-filter'],
        },
        {
          id: 'week-1/closures-lexical-env',
          weekSlug: 'week-1',
          moduleId: 'module-c',
          slug: 'closures-lexical-env',
          title: 'Closures & Captured Lexical Environments',
          concepts: ['Closures', 'Lexical Environments', 'Encapsulated State'],
          shortProblem:
            'If a function’s Execution Context pops off the Call Stack when it returns, how do inner functions still read and update its local variables later?',
          internalMechanism:
            'Every function stores an internal `[[Environment]]` reference to the Lexical Environment where it was created. Even after the outer Call Stack frame pops, any returned inner function keeps that Lexical Environment reachable on the Heap—creating a Closure.',
          labKind: 'closure-bank',
          defaultPresetId: 'closure-bank-account',
          estimatedMinutes: 15,
          learningObjectives: [
            'Create an encapsulated bank account with private `balance` and `transactions`.',
            'Observe the outer factory pop off the Call Stack while the captured Lexical Environment stays alive.',
            'Verify that external code cannot tamper with `account.balance` directly.',
          ],
          thingsToNotice: [
            {
              title: 'Closures capture live variable bindings, not frozen snapshots',
              detail:
                'Calling `deposit(200)` updates the exact same `balance` binding inside the captured Lexical Environment that `getBalance()` reads.',
            },
            {
              title: 'Each factory call creates an independent closure environment',
              detail:
                'Creating two bank accounts allocates two isolated Lexical Environments that never collide.',
            },
          ],
          commonMistakes: [
            {
              title: 'Stale closure capturing an outdated state value in React handlers',
              brokenCode: `function createLogger(count) {
  return () => console.log("Count is", count);
}
let n = 1;
const log = createLogger(n);
n = 2; // Rebinding outer n does NOT change createLogger's parameter binding`,
              explanation:
                '`createLogger` captured its own parameter `count` (1), not the caller’s `n` binding.',
              fix: 'Read from the shared closed-over state binding or pass functional updaters.',
            },
          ],
          challengeIds: ['ch-c-bank-closure', 'ch-c-state-store'],
        },
        {
          id: 'week-1/iife-modules',
          weekSlug: 'week-1',
          moduleId: 'module-c',
          slug: 'iife-modules',
          title: 'IIFEs & Module Scope Patterns',
          concepts: ['IIFEs', 'Isolated Scopes', 'Private Variables', 'Revealing Module Pattern'],
          shortProblem:
            'Before ES modules (and still in inline scripts or one-off initializers), top-level variables polluted the global namespace and collided.',
          internalMechanism:
            'An Immediately Invoked Function Expression (`(function () { ... })()`) creates an anonymous Function Execution Context that runs once, encapsulates private state inside its closure, and optionally exposes a clean public API object.',
          labKind: 'iife-module',
          defaultPresetId: 'iife-counter-module',
          estimatedMinutes: 10,
          learningObjectives: [
            'Compare global variable leakage against an IIFE-isolated module.',
            'Inspect which symbols stay private inside the closure vs which are returned in the public API.',
          ],
          thingsToNotice: [
            {
              title: 'Wrap function expressions in parentheses so the parser allows immediate call',
              detail:
                '`(function(){})()` parses as an expression rather than a `FunctionDeclaration` syntax error.',
            },
          ],
          commonMistakes: [
            {
              title: 'Returning a primitive directly instead of a getter/method',
              brokenCode: `const Counter = (() => {
  let count = 0;
  return { count, inc: () => ++count };
})();
Counter.inc();
console.log(Counter.count); // 0!`,
              explanation:
                '`count` was copied as primitive `0` onto the returned object when the IIFE ran.',
              fix: 'Expose a getter method `getCount: () => count` (or `get count()`) so it reads the live closure binding.',
            },
          ],
          challengeIds: ['ch-c-bank-closure'],
        },
        {
          id: 'week-1/currying-partial-application',
          weekSlug: 'week-1',
          moduleId: 'module-c',
          slug: 'currying-partial-application',
          title: 'Currying & Partial Application',
          concepts: ['Currying', 'Partial Application', 'Argument Capture'],
          shortProblem:
            'Repeating configuration arguments (like tax rules, API headers, or discounts) across dozens of call sites causes noisy duplication.',
          internalMechanism:
            'Currying transforms `f(a, b, c)` into chained unary closures `a => b => c => result`. Partial application fixes a subset of arguments upfront, producing specialized reusable functions via closure capture.',
          labKind: 'currying',
          defaultPresetId: 'price-calculator-curry',
          estimatedMinutes: 12,
          learningObjectives: [
            'Compare a standard multi-argument price calculator against a curried pipeline.',
            'Inspect captured arguments inside each nested closure frame (tax -> discount -> base -> qty).',
            'Reuse partially applied pricing presets across multiple orders.',
          ],
          thingsToNotice: [
            {
              title: 'Currying enables point-free reuse and configuration specialization',
              detail:
                'Fixing `withTax(18)` once produces a specialized pricing function you can pass anywhere.',
            },
          ],
          commonMistakes: [
            {
              title: 'Confusing currying (`f(a)(b)(c)`) with partial application (`f(a, b) -> (c)`)',
              brokenCode: `const calc = (tax) => (discount) => (price) => price;
calc(18, 10, 500); // Returns a function instead of 500!`,
              explanation:
                'Calling a strictly curried function with multiple comma-separated arguments ignores the extra arguments and returns the next inner function.',
              fix: 'Invoke curried functions one argument per call (`calc(18)(10)(500)`) or wrap with an auto-curry helper.',
            },
          ],
          challengeIds: ['ch-c-composition-system'],
        },
        {
          id: 'week-1/function-composition',
          weekSlug: 'week-1',
          moduleId: 'module-c',
          slug: 'function-composition',
          title: 'Function Composition Pipelines',
          concepts: ['Function Composition', 'pipe', 'compose', 'Data Pipelines'],
          shortProblem:
            'Deeply nested calls like `format(validate(normalize(user)))` read inside-out and make debugging intermediate values painful.',
          internalMechanism:
            '`pipe(...fns)` executes unary functions left-to-right using `reduce`, threading each stage’s output as the next stage’s input (`compose` runs right-to-left). Every stage stays small, testable, and declarative.',
          labKind: 'composition',
          defaultPresetId: 'user-transform-pipeline',
          estimatedMinutes: 12,
          learningObjectives: [
            'Trace raw user input through Normalize -> Validate Email -> Calculate Age -> Final User Object.',
            'Reorder, toggle, or edit individual transform steps and inspect intermediate payloads.',
          ],
          thingsToNotice: [
            {
              title: 'Unary shape keeps pipelines composable',
              detail:
                'When each transform accepts one value and returns the next value, functions snap together without glue code.',
            },
          ],
          commonMistakes: [
            {
              title: 'Breaking a pipeline with a void (`undefined`) stage',
              brokenCode: `const logStep = (u) => { console.log(u); }; // returns undefined!
pipe(normalize, logStep, validateEmail)(rawUser);`,
              explanation:
                'Because `logStep` has no return value, `validateEmail` receives `undefined` as its input.',
              fix: 'Tap functions in a pipeline must return their input untouched: `const tap = (fn) => (x) => { fn(x); return x; };`.',
            },
          ],
          challengeIds: ['ch-c-composition-system', 'ch-c-user-pipeline'],
        },
        {
          id: 'week-1/pure-functions-side-effects',
          weekSlug: 'week-1',
          moduleId: 'module-c',
          slug: 'pure-functions-side-effects',
          title: 'Pure Functions & Side Effects',
          concepts: ['Pure Functions', 'Side Effects', 'Determinism', 'Immutability'],
          shortProblem:
            'Functions that secretly mutate external state or depend on hidden globals produce flaky tests and non-deterministic UI bugs.',
          internalMechanism:
            'A pure function obeys two rules: (1) given identical inputs it always returns identical outputs, and (2) it produces zero observable side effects (no mutating arguments, no changing external variables, no I/O).',
          labKind: 'pure-impure',
          defaultPresetId: 'pure-vs-impure',
          estimatedMinutes: 10,
          learningObjectives: [
            'Experiment with identical inputs across pure vs impure implementations.',
            'Observe external state drift and argument mutation caused by impure functions.',
          ],
          thingsToNotice: [
            {
              title: 'Pure functions are trivially memoizable and predictable',
              detail:
                'Calling `calculatePure(cart, 0.18)` 10 times produces the same output without changing `cart` or any external counter.',
            },
          ],
          commonMistakes: [
            {
              title: 'Sorting an array prop directly inside a React render/memo',
              brokenCode: `function TopItems({ items }) {
  const sorted = items.sort((a, b) => b.score - a.score); // Mutates items!
  return sorted.slice(0, 3);
}`,
              explanation:
                '`Array.prototype.sort()` mutates the array in place—corrupting caller state or props.',
              fix: 'Use `[...items].sort(...)` or `items.toSorted(...)` to keep the transformation pure.',
            },
          ],
          challengeIds: ['ch-c-state-store'],
        },
      ],
    },
  ],
};
