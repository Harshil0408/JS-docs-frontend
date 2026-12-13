import type { PracticeQuestion } from '@/content/types';

export const functionFormsQuestions: PracticeQuestion[] = [
  {
    id: 'ff-q1',
    topicId: 'week-1/function-forms',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'decl-vs-expr-hoisting',
    learningObjective: 'Distinguish function declaration hoisting from const/let function expressions',
    prompt:
      'What is the key Creation Phase difference between `function add(a, b) { return a + b; }` and `const add = function(a, b) { return a + b; }`?',
    explanation:
      'A function declaration binds `add` to the ready-to-call function during Creation Phase; `const add = function ...` binds `add` in TDZ until Execution Phase evaluates the assignment.',
    hints: ['Compare calling `add(1, 2)` on line 1 above each form.'],
    options: [
      'The function declaration can be invoked before its line; the `const` expression throws `ReferenceError` until initialized',
      'Function declarations cannot take parameters',
      'Only `const` expressions create closures',
      'Function declarations run once automatically without being called',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: declaration forms pre-bind their function object; `const`/`let` expressions respect TDZ.',
      'Both accept parameters identically.',
      'All JS function forms (declarations, expressions, arrows) form closures over lexical scope.',
      'Only IIFEs invoke themselves immediately.',
    ],
  },
  {
    id: 'ff-q2',
    topicId: 'week-1/function-forms',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'arrow-implicit-object',
    learningObjective: 'Know why `x => { key: x }` returns `undefined` instead of an object',
    prompt:
      'Why does `const makeUser = (name) => { name: name };` return `undefined` when called as `makeUser("Ada")`?',
    explanation:
      'In an arrow function, curly braces `{ ... }` start a block body rather than an object literal! Wrapping in parentheses `=> ({ name })` signals an implicit object return.',
    hints: ['How does the JS parser interpret `{` immediately after `=>`?'],
    options: [
      '`{ ... }` parses as a function body with a label `name:` and no `return` statement, so wrap object literals as `=> ({ name })`',
      'Shorthand object keys do not work inside arrow functions',
      'Arrow functions can only return numbers and strings',
      '`name` is a reserved keyword in arrow bodies',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `{ name: name }` parses as statement label `name:` followed by expression `name;` and implicit `return undefined`. Use `({ name })`!',
      'Object shorthand works great inside parenthesized returns `({ name })`.',
      'Arrow functions can return any JS type.',
      '`name` is a normal identifier.',
    ],
  },
  {
    id: 'ff-q3',
    topicId: 'week-1/function-forms',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'arrow-this-lexical',
    learningObjective: 'Compare dynamic `this` on `function()` vs lexical `this` on `() =>` inside methods',
    prompt:
      'Inside a class/object method `start()`, why does `setTimeout(() => this.onTick(), 100)` work while `setTimeout(function() { this.onTick(); }, 100)` loses `this`?',
    explanation:
      'Regular functions compute `this` dynamically from how they are invoked (`setTimeout` invokes the callback without your instance, giving `window`/`undefined`), whereas arrow functions capture `this` lexically from `start()`.',
    hints: ['How does a regular callback passed to `setTimeout` get its `this`?'],
    options: [
      'Arrow callbacks capture `start()`’s `this` lexically, whereas plain `function` callbacks receive a new call-site `this` (`undefined`/global)',
      '`setTimeout` only supports arrow syntax natively',
      'Regular functions always point `this` to `Function.prototype`',
      '`const` disables `this` inside `function()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: lexical `this` is the standout strength of arrow callbacks passed inside object/class methods.',
      '`setTimeout` runs regular functions too (you’d just need `.bind(this)`).',
      '`this` defaults to `undefined` in strict mode or global object in sloppy mode.',
      'Declaration keyword is unrelated.',
    ],
  },
  {
    id: 'ff-q4',
    topicId: 'week-1/function-forms',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'arrow-limits-new-arguments',
    learningObjective: 'Identify features regular functions have that arrow functions omit',
    prompt:
      'Which statement accurately lists features that regular `function` expressions support cleanly while arrow functions omit?',
    explanation:
      'Arrow functions do NOT have their own `this`, `arguments` object, `super`, `new.target`, or prototype for `new` construction (nor can `.call(obj)` / `.bind(obj)` override an arrow’s lexical `this`).',
    hints: ['Check `new ArrowFn()`, `arguments`, and `.call(customThis)`.'],
    options: [
      'Own dynamic `this`, `arguments` binding, constructor use with `new`, and re-binding via `.call`/`.bind`',
      'Closures over outer variables and `.map()` callbacks',
      'Rest parameters (`...args`) and default parameters (`a = 1`)',
      'Async/await and returning Promises',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: calling `new arrowFn()` throws `TypeError: not a constructor`, `arguments` comes from any enclosing non-arrow scope, and `.call(ctx)` ignores `ctx` on arrows.',
      'Arrow functions support closures and array callbacks seamlessly.',
      'Arrow functions natively support `(...args) => ...` and `(a = 1) => ...`.',
      '`async () => ...` works completely normally.',
    ],
  },
  {
    id: 'ff-q5',
    topicId: 'week-1/function-forms',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'named-function-expression-scope',
    learningObjective: 'Understand Named Function Expression (NFE) inner self-reference binding',
    prompt:
      'In `const fact = function compute(n) { return n <= 1 ? 1 : n * compute(n - 1); };`, where is the identifier `compute` visible?',
    explanation:
      'In a Named Function Expression, `compute` is bound ONLY inside `compute`’s own body scope (great for reliable self-recursion and clean stack traces!), never leaking to the surrounding scope.',
    hints: ['Check calling `compute(3)` outside vs inside the expression body.'],
    options: [
      'Only inside the function body itself; calling `compute(3)` outside throws `ReferenceError`',
      'Both inside the body and in the outer enclosing scope like a function declaration',
      'Only on `window.compute`',
      'Named function expressions throw `SyntaxError` unless exported',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: NFE self-names stay local to the function body, preventing outer variable reassignments (`fact = null`) from breaking recursion.',
      'Unlike declarations, NFE names never bind into the outer scope.',
      'Nothing attaches to `window`.',
      'NFEs are standard valid JS and aid debugger stack traces.',
    ],
  },
  {
    id: 'ff-q6',
    topicId: 'week-1/function-forms',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'object-method-arrow-bug',
    learningObjective: 'Know why top-level object methods should NOT be written as arrow functions when needing `this`',
    prompt:
      'A developer defines `const counter = { value: 0, inc: () => { this.value += 1; } };` inside a module. Calling `counter.inc()` throws `TypeError: Cannot read properties of undefined` (or updates `window.value`). Why?',
    explanation:
      'An object literal `{ ... }` does NOT create a `this` scope! Defining `inc` as an arrow function inherits `this` from the surrounding module (`undefined` in strict ES modules), NOT `counter`.',
    hints: ['Does `{ value: 0, ... }` create an Execution Context `this`?'],
    options: [
      'Arrow methods do not bind `this` to `counter`; use method shorthand `inc() { this.value += 1; }` instead',
      'Object properties cannot store functions unless declared with `var`',
      '`this.value += 1` is illegal inside `const` objects',
      'Method names must begin with uppercase letters',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: use concise method syntax `inc() { ... }` so `counter.inc()` binds `this` to `counter`.',
      '`const` objects store methods cleanly.',
      '`const counter` allows mutating `counter.value`.',
      'Case makes no difference.',
    ],
  },
  {
    id: 'ff-q7',
    topicId: 'week-1/function-forms',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'detached-method-callback',
    learningObjective: 'Understand why passing `obj.method` directly to an event listener loses `this`',
    prompt:
      'A component calls `button.addEventListener("click", logger.logClick)` where `logClick()` reads `this.prefix`. On click, `this` becomes the `<button>` DOM element instead of `logger`! Which fix guarantees `this` stays `logger`?',
    explanation:
      'Passing `logger.logClick` extracts only the bare function reference without `logger`. Wrapping in `() => logger.logClick()` or `logger.logClick.bind(logger)` preserves `logger` as `this`.',
    hints: ['Compare calling `logger.logClick()` directly vs detaching the method reference.'],
    options: [
      'Pass `() => logger.logClick()` or `logger.logClick.bind(logger)` so the call retains `logger` as receiver',
      'Change `logClick()` inside `logger` to an arrow function literal on `{}`',
      'Declare `const logClick = logger.logClick;` before calling `addEventListener`',
      'Use `var logger` instead of `const logger`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: arrow wrapper invokes `logger.logClick()` with dot-notation receiver, or `.bind(logger)` hard-binds `this`.',
      'An arrow property on an object literal captures global/module `this`, still breaking `logger`.',
      'Detaching into `const logClick` suffers the exact same lost-receiver problem.',
      '`var`/`const` does not change call-site `this` binding.',
    ],
  },
  {
    id: 'ff-q8',
    topicId: 'week-1/function-forms',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'arrow-object-label-trap',
    learningObjective: 'Observe what unparenthesized `x => { a: x }` actually returns',
    prompt: 'What does `console.log` print for `f1` and `f2`?',
    codeSnippet: `const f1 = (x) => { val: x };
const f2 = (x) => ({ val: x });
console.log(f1(5), f2(5).val);`,
    explanation:
      '`f1` parses `{ val: x }` as a statement block with label `val:` and no `return`, returning `undefined`. `f2` wraps `{ val: x }` in `()` so it returns `{ val: 5 }`.',
    hints: ['Notice the parentheses around `({ val: x })` in `f2` vs missing parentheses in `f1`.'],
    options: [
      'undefined 5',
      '5 5',
      'undefined undefined',
      'SyntaxError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `f1(5)` returns `undefined`, while `f2(5).val` reads `5`.',
      '`f1` has no `return` keyword inside its block braces.',
      '`f2` parenthesized the object literal properly.',
      '`val: x;` inside a block is valid JS label syntax, so parsing succeeds silently!',
    ],
    executionSequence: [
      '`f1(5)` executes empty-return block `{ val: 5 }` -> returns `undefined`.',
      '`f2(5)` returns object literal `{ val: 5 }`, `.val` reads `5`.',
      'Logs `undefined 5`.',
    ],
  },
  {
    id: 'ff-q9',
    topicId: 'week-1/function-forms',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'arrow-ignores-call-bind',
    learningObjective: 'Verify `.call(obj)` cannot override an arrow function’s lexical `this`',
    prompt: 'What prints when calling regular vs arrow functions with `.call(target)`?',
    codeSnippet: `const target = { id: 99 };
const obj = {
  id: 1,
  getReg: function () { return this.id; },
  makeArrow() {
    return () => this.id;
  },
};
const arrow = obj.makeArrow();
console.log(obj.getReg.call(target), arrow.call(target));`,
    explanation:
      'Regular `getReg.call(target)` dynamically sets `this` to `target` (`99`). `arrow` captured `obj` lexically inside `obj.makeArrow()`, and `.call(target)` is ignored for `this`, returning `1`.',
    hints: ['Can `.call(target)` override lexical `this` inside an arrow function?'],
    options: ['99 1', '99 99', '1 1', '1 99'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `.call` overrides regular function `this` (`99`), never lexical arrow `this` (`1`).',
      'Arrow functions completely ignore the `thisArg` passed to `.call`/`.apply`/`.bind`.',
      '`getReg.call(target)` switches receiver `this` cleanly to `target`.',
      'Exact reverse of regular vs arrow `.call` rules.',
    ],
    executionSequence: [
      '`obj.makeArrow()` runs with `this = obj`, creating `arrow` bound lexically to `obj`.',
      '`obj.getReg.call(target)` invokes `getReg` with `this = target` -> `99`.',
      '`arrow.call(target)` ignores `target` and uses lexical `this` (`obj`) -> `1`.',
    ],
  },
  {
    id: 'ff-q10',
    topicId: 'week-1/function-forms',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'nfe-outer-scope',
    learningObjective: 'Trace Named Function Expression local name vs outer reassignment',
    prompt: 'What does `console.log` output?',
    codeSnippet: `let fn = function step(n) {
  return n <= 0 ? 0 : n + step(n - 1);
};
const saved = fn;
fn = null;
console.log(saved(3), typeof step);`,
    explanation:
      'Because `step` is bound locally inside the function body, setting outer `fn = null` does NOT break `saved(3)` (`3 + 2 + 1 + 0 = 6`), and outer `typeof step` stays `"undefined"`.',
    hints: ['Check both internal recursion via `step` AND outer visibility `typeof step`.'],
    options: ['6 undefined', '6 function', 'TypeError', '0 undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: internal `step` stays bound cleanly (`6`) without polluting outer scope (`typeof step === "undefined"`).',
      'Named Function Expressions do NOT bind `step` in the outer scope.',
      'Had the code recursively called `fn(n - 1)` instead of `step(n - 1)`, `fn = null` would have thrown `TypeError`.',
      '3 + 2 + 1 + 0 = 6.',
    ],
    executionSequence: [
      'Assigns NFE `step` to `fn` and copies reference to `saved`.',
      'Sets outer `fn = null`.',
      '`saved(3)` recurses cleanly using inner binding `step` -> `6`.',
      '`typeof step` outside is `"undefined"`.',
    ],
  },
  {
    id: 'ff-q11',
    topicId: 'week-1/function-forms',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'arrow-arguments-inherited',
    learningObjective: 'Trace `arguments` lookup inside a nested arrow function vs outer regular function',
    prompt: 'What logs when passing `"outer"` to `wrap` and calling the returned arrow with `"inner"`?',
    codeSnippet: `function wrap() {
  const inner = (...rest) => [arguments[0], rest[0]];
  return inner;
}
const run = wrap("outer");
console.log(run("inner").join(":"));`,
    explanation:
      'Arrow functions have NO local `arguments` binding, so referencing `arguments[0]` walks the lexical chain to `wrap`’s `arguments[0]` (`"outer"`), while `...rest` reads `inner`’s own parameter (`"inner"`).',
    hints: ['Check whether arrow functions create their own `arguments` object or inherit it lexically.'],
    options: [
      'outer:inner',
      'inner:inner',
      'undefined:inner',
      'ReferenceError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: arrow inherits `arguments` from `wrap` (`"outer"`) while rest param `...rest` receives `"inner"`.',
      'Only a regular `function` creates its own `arguments`.',
      '`wrap` supplies its own `arguments` lexically down to `inner`.',
      '`arguments` exists in `wrap`, so no ReferenceError occurs.',
    ],
    executionSequence: [
      '`wrap("outer")` binds `arguments = ["outer"]` and defines arrow `inner`.',
      '`run("inner")` sets `rest = ["inner"]`.',
      '`arguments[0]` resolves lexically to `"outer"`; `rest[0]` resolves locally to `"inner"`.',
    ],
  },
  {
    id: 'ff-q12',
    topicId: 'week-1/function-forms',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'arrow-missing-parens-object',
    learningObjective: 'Spot an unparenthesized object return in an arrow `.map()` callback',
    prompt:
      'Why does `names.map(n => { label: n })` produce `[undefined, undefined]` instead of `[{ label: "Ada" }, ...]`?',
    codeSnippet: `const items = ["Ada", "Grace"].map((n) => { label: n });`,
    explanation:
      'Braces right after `=>` open a function body block, not an object literal. Parentheses `=> ({ label: n })` are needed for implicit object return.',
    hints: ['How can you tell an arrow function to return an object literal concisely?'],
    options: [
      '`{ label: n }` is parsed as a block with label `label:`, returning `undefined`; write `(n) => ({ label: n })`',
      '`.map()` rejects strings with fewer than 5 letters',
      'Arrow callbacks require `function` keyword when returning objects',
      'Parentheses around `(n)` disable object creation',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: wrap object literals in parentheses `=> ({ label: n })` or use `{ return { label: n }; }`.',
      'String length never limits `.map()`.',
      'Arrow callbacks return objects effortlessly once wrapped in `()`.',
      'Parameter parens `(n)` are unrelated.',
    ],
  },
  {
    id: 'ff-q13',
    topicId: 'week-1/function-forms',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'fix-arrow-map-objects',
    learningObjective: 'Fix arrow object literal return + detached method `this` in a small builder',
    prompt:
      '`buildTagObjects(tags)` currently throws a `SyntaxError` because `{ tag: t, length: t.length }` parses as a function block body with a label instead of an object literal! (Even single-key `{ tag: t }` would return `[undefined, ...]`). Wrap the returned object cleanly so `map` builds `{ tag, length }` objects.',
    codeSnippet: `function buildTagObjects(tags) {
  return tags.map((t) => { tag: t, length: t.length });
}`,
    starterCode: `function buildTagObjects(tags) {
  return tags.map((t) => { tag: t, length: t.length });
}`,
    explanation:
      'Without outer parentheses `=> ({ tag: t, length: t.length })`, `{` opens an arrow block body—throwing `SyntaxError` here on two comma-separated properties (or silently returning `undefined` on a single key).',
    hints: ['Wrap `{ tag: t, length: t.length }` in parentheses `=> ({ tag: t, length: t.length })`.'],
    testCases: [
      {
        id: 'ff-fix-1',
        description: 'returns mapped array of tag metadata objects',
        assertionCode:
          'assert.deepEqual(buildTagObjects(["js", "css"]), [{ tag: "js", length: 2 }, { tag: "css", length: 3 }]);',
      },
      {
        id: 'ff-fix-2',
        description: 'returns empty array cleanly',
        assertionCode: 'assert.deepEqual(buildTagObjects([]), []);',
      },
    ],
  },
  {
    id: 'ff-q14',
    topicId: 'week-1/function-forms',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'fix-timer-method-this',
    learningObjective: 'Fix lost `this` inside a method’s callback helper',
    prompt:
      '`createService(name).delayedInvoke(run)` invokes `run(fn)` expecting `fn()` to return `this.name`, but because `callback` is a plain `function()` expression, `this` becomes undefined/global! Fix `createService` so `service.delayedInvoke(run)` returns `"Billing:ok"`.',
    codeSnippet: `function createService(name) {
  return {
    name,
    delayedInvoke(run) {
      return run(function () {
        return this.name + ":ok";
      });
    },
  };
}`,
    starterCode: `function createService(name) {
  return {
    name,
    delayedInvoke(run) {
      return run(function () {
        return this.name + ":ok";
      });
    },
  };
}`,
    explanation:
      'Converting the callback passed to `run(...)` into an arrow function `() => this.name + ":ok"` inherits `this` lexically from `delayedInvoke` (the service object).',
    hints: ['Replace `function () { ... }` with `() => ...`.'],
    testCases: [
      {
        id: 'ff-fix2-1',
        description: 'retains service name inside callback invoked plainly by runner',
        assertionCode:
          'const svc = createService("Billing"); assert.equal(svc.delayedInvoke((cb) => cb()), "Billing:ok");',
      },
      {
        id: 'ff-fix2-2',
        description: 'isolates multiple distinct service objects',
        assertionCode:
          'const a = createService("Auth"); const b = createService("Mail"); assert.equal(a.delayedInvoke((fn) => fn()), "Auth:ok"); assert.equal(b.delayedInvoke((fn) => fn()), "Mail:ok");',
      },
    ],
  },
  {
    id: 'ff-q15',
    topicId: 'week-1/function-forms',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'normalize-records-arrow',
    learningObjective: 'Use concise arrow functions returning parenthesized objects cleanly',
    prompt:
      'Write `indexUsersById(users)` taking `[{ id, name }]` and returning an array of `({ userId: u.id, label: u.name.toUpperCase() })` objects using an arrow expression.',
    requirements: [
      'Transform each user cleanly into `{ userId, label }`.',
      'Uppercase `name` into `label`.',
      'Do not mutate input array or objects.',
    ],
    examples: [
      {
        input: 'indexUsersById([{ id: 1, name: "ada" }])',
        output: '[{ userId: 1, label: "ADA" }]',
      },
    ],
    starterCode: `function indexUsersById(users) {
  // Map users into { userId, label } objects cleanly
}`,
    explanation:
      'Arrow functions shine in `.map()` / `.filter()` pipelines when returning parenthesized objects `({ ... })` cleanly.',
    hints: ['Use `users.map((u) => ({ userId: u.id, label: u.name.toUpperCase() }))`.'],
    testCases: [
      {
        id: 'ff-code1-1',
        description: 'transforms user objects with uppercased labels',
        assertionCode:
          'assert.deepEqual(indexUsersById([{ id: 1, name: "ada" }, { id: 2, name: "lin" }]), [{ userId: 1, label: "ADA" }, { userId: 2, label: "LIN" }]);',
      },
      {
        id: 'ff-code1-2',
        description: 'leaves input array and objects unmutated',
        assertionCode:
          'const src = [{ id: 7, name: "kai" }]; indexUsersById(src); assert.deepEqual(src, [{ id: 7, name: "kai" }]);',
      },
    ],
  },
  {
    id: 'ff-q16',
    topicId: 'week-1/function-forms',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'safe-method-binder',
    learningObjective: 'Bind object methods safely or explain callable wrapper semantics',
    prompt:
      'Implement `bindMethods(instance, methodNames)` returning a plain object mapping each `name` in `methodNames` to a bound function calling `instance[name]` with `this === instance` regardless of how the returned method is detached and called.',
    requirements: [
      'For each `name` in `methodNames`, bind `instance[name]` to `instance` (using `.bind(instance)` or wrapper arrow `(...args) => instance[name](...args)`).',
      'If `typeof instance[name] !== "function"`, throw `TypeError`.',
    ],
    examples: [
      {
        input: 'const { read } = bindMethods({ x: 7, read() { return this.x; } }, ["read"]); read()',
        output: '7',
      },
    ],
    starterCode: `function bindMethods(instance, methodNames) {
  // Return map of detached-safe bound methods
}`,
    explanation:
      'Detaching a regular method loses its object receiver; explicit binding guarantees callbacks like `onClick={handlers.submit}` always receive `instance`.',
    hints: [
      'Validate `typeof instance[name] === "function"`, then store `bound[name] = instance[name].bind(instance)`.',
    ],
    testCases: [
      {
        id: 'ff-code2-1',
        description: 'preserves instance `this` even when method is detached',
        assertionCode:
          'const counter = { n: 5, inc(by) { this.n += by; return this.n; } }; const { inc } = bindMethods(counter, ["inc"]); assert.equal(inc(3), 8); assert.equal(counter.n, 8);',
      },
      {
        id: 'ff-code2-2',
        description: 'throws TypeError when named property is not a function',
        assertionCode:
          'assert.throws(() => bindMethods({ value: 1 }, ["value"]));',
      },
    ],
  },
];
