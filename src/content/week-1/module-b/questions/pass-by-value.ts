import type { PracticeQuestion } from '@/content/types';

export const passByValueQuestions: PracticeQuestion[] = [
  {
    id: 'pbv-q1',
    topicId: 'week-1/pass-by-value',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'call-by-sharing-core',
    learningObjective: 'Describe JavaScript’s exact argument-passing mechanism accurately',
    prompt:
      'How does JavaScript pass arguments into function parameters for primitives AND objects?',
    explanation:
      'JavaScript is strictly pass-by-value everywhere: for primitives, the parameter receives a copy of the primitive value; for objects, the parameter receives a copy of the object’s reference address (often called "pass-by-sharing").',
    hints: [
      'Test mentally: if you reassign `param = newObj` inside a function, does the caller’s variable change?',
    ],
    options: [
      'Always pass-by-value: parameters receive a copy of the primitive value or a copy of the reference address',
      'Pass-by-value for `let`, pass-by-reference for `const`',
      'True pass-by-reference for objects so `param = {}` overwrites the caller variable',
      'Deep cloning on every function call',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: reassigning the parameter only redirects the local copy; mutating properties through that reference mutates the shared Heap object.',
      'Declaration keyword of the caller variable has zero effect on parameter passing.',
      'True pass-by-reference would rebind the caller’s variable on `param = {}`, which JavaScript NEVER does.',
      'JavaScript never deep-clones arguments automatically.',
    ],
  },
  {
    id: 'pbv-q2',
    topicId: 'week-1/pass-by-value',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'rebind-param-vs-mutate',
    learningObjective: 'Predict caller state when a parameter is reassigned inside a function',
    prompt:
      'If `function reset(obj) { obj = { active: false }; }` runs with `let cfg = { active: true }; reset(cfg);`, what does `cfg.active` equal afterward?',
    explanation:
      '`obj = { active: false }` only reassigns `reset`’s local parameter `obj` to a newly allocated object. The caller’s `cfg` binding still points to `{ active: true }`.',
    hints: ['Trace `obj` inside `reset`’s stack frame vs `cfg` in the outer stack frame.'],
    options: [
      '`true`, because reassigning parameter `obj` only affects the local parameter inside `reset`',
      '`false`, because objects are passed by true reference',
      '`undefined`, because `reset` cleared `cfg`',
      '`TypeError` because `reset` attempted reassignment',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: reassigning a function parameter never modifies the caller’s binding.',
      'Only `obj.active = false` (mutating the shared object) would change `cfg.active`.',
      '`cfg` remains intact.',
      'Reassigning non-const function parameters is legal locally.',
    ],
  },
  {
    id: 'pbv-q3',
    topicId: 'week-1/pass-by-value',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'in-place-swap-impossibility',
    learningObjective: 'Explain why `swap(a, b)` cannot swap two caller primitive variables directly',
    prompt:
      'Why does `function swap(a, b) { const tmp = a; a = b; b = tmp; }` fail to swap `let x = 1, y = 2` after calling `swap(x, y)`?',
    explanation:
      '`a` and `b` are independent parameter slots holding copies of `1` and `2`. Swapping `a` and `b` ends as soon as `swap`’s frame pops off the stack.',
    hints: ['Do `a` and `b` share variable slots with `x` and `y`?'],
    options: [
      '`a` and `b` receive copied values inside `swap`’s frame; swapping them never alters `x` or `y` in the caller',
      'Missing `var` inside `swap` prevented swapping',
      'JavaScript optimizes out `tmp` assignments at compile time',
      'Numbers over 0 are read-only in parameters',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: to return swapped values in JS, return `[b, a]` (`[x, y] = [y, x]`) or swap properties on a shared container object.',
      '`var` inside `swap` would still be local to `swap`.',
      'Reassignments executed locally on `a` and `b`, then popped when `swap` exited.',
      'Numeric parameters can be reassigned locally inside functions.',
    ],
  },
  {
    id: 'pbv-q4',
    topicId: 'week-1/pass-by-value',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'mutate-vs-replace-array',
    learningObjective: 'Contrast `arr.length = 0` / `.push()` against `arr = []` inside helpers',
    prompt:
      'Given `const tags = ["a", "b"]`, you call two functions: `clearReassign(tags)` containing `list = []` vs `clearMutate(tags)` containing `list.length = 0`. What happens after each?',
    explanation:
      '`list = []` merely breaks the local alias inside the function, leaving `tags` as `["a", "b"]`. `list.length = 0` mutates the Heap array in place, emptying `tags` to `[]`.',
    hints: ['One statement replaces a local pointer; the other modifies the shared Heap array object.'],
    options: [
      '`clearReassign` leaves `tags` unchanged (`["a", "b"]`); `clearMutate` empties `tags` (`[]`)',
      'Both functions empty `tags` to `[]`',
      'Both functions leave `tags` as `["a", "b"]`',
      '`clearMutate` throws `TypeError` because `tags` was declared with `const`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: heap mutations via a copied reference reach the caller’s object; parameter reassignments do not.',
      'Parameter reassignment never alters caller variables.',
      '`list.length = 0` truncates the shared Heap array immediately.',
      '`const tags` only prevents `tags = ...`, not `.length = 0`.',
    ],
  },
  {
    id: 'pbv-q5',
    topicId: 'week-1/pass-by-value',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'rest-params-shallow-copy',
    learningObjective: 'Identify how rest parameters (`...args`) interact with object arguments',
    prompt:
      'When calling `combine(...items)` where each argument passed in is `{ count: 1 }`, is mutating `items[0].count = 9` visible to the caller?',
    explanation:
      'Rest parameters create a new outer `items` array, so `items.push(...)` won’t change caller variables, BUT the elements inside `items` are still copied references to the caller’s `{ count: 1 }` objects!',
    hints: ['Think: rest syntax wraps references into a fresh array container, like a shallow array copy.'],
    options: [
      'Yes — `items` is a fresh array wrapper, but `items[0]` still holds the reference to the caller’s object',
      'No — rest syntax `...items` automatically deep-clones every argument object',
      'No — rest arrays freeze object properties inside them',
      'Yes, ONLY if the caller declared its objects with `var`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: rest parameters collect passed values/references by value—never deep cloning object arguments.',
      'Spread/rest only copies one array container level.',
      'Elements inside rest arrays remain fully mutable.',
      '`var`/`let`/`const` does not alter object reference sharing.',
    ],
  },
  {
    id: 'pbv-q6',
    topicId: 'week-1/pass-by-value',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'middleware-mutating-req',
    learningObjective: 'Understand deliberate vs accidental argument mutation in middleware chains',
    prompt:
      'An Express-style middleware `enrichRequest(req)` runs `req.userId = "u1"` (which downstream handlers see) AND then accidentally sets `req = { userId: "u1", admin: false }` before calling `next()`. Why do downstream handlers see `req.userId === "u1"` instead of seeing `admin: false`?',
    explanation:
      '`req.userId = "u1"` mutated the shared Heap object held by the caller pipeline. Then `req = { ... }` reassigned only `enrichRequest`’s local parameter `req`, which vanished when `enrichRequest` finished!',
    hints: ['Separate property mutation on `req` vs reassigning the parameter `req`.'],
    options: [
      'Mutating `req.userId` updated the shared request object, while `req = { ... }` only changed the local parameter variable',
      '`admin` is a blocked property name in middleware',
      'Downstream handlers drop boolean properties automatically',
      'Calling `next()` resets local and heap properties created earlier',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: never reassign parameter objects expecting callers to see the replacement—either mutate explicitly if designed as a mutable bag or return the new object.',
      '`admin` is an ordinary property name.',
      'Booleans are retained normally when attached to the shared object.',
      '`next()` does not revert Heap mutations already performed on `req`.',
    ],
  },
  {
    id: 'pbv-q7',
    topicId: 'week-1/pass-by-value',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'unexpected-arg-side-effect',
    learningObjective: 'Recognize defensive parameter copying before formatting or sorting',
    prompt:
      'A chart library asks for `renderChart(series)` and expects `series` passed by caller state. Inside `formatSeries(data)`, someone filters out zero entries via `data.splice(i, 1)` inside a loop, causing the parent app’s saved preset to lose items forever. Why did calling a helper hurt the parent?',
    explanation:
      'Because `data` holds a copied reference to the parent’s Heap array, `.splice()` mutates the caller’s array directly unless `formatSeries` copies or returns a new array.',
    hints: ['What did `data.splice(i, 1)` operate on?'],
    options: [
      '`data` aliases the parent’s array reference, so `.splice()` mutated caller state directly',
      'Loops automatically push edits upward into parent scope',
      'Passing an array to a function attaches a hidden two-way sync observer',
      'Zero values cannot exist in caller arrays after passing to functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: helpers accepting caller state must treat inputs as read-only and build new collections (`.filter()`, `.map()`).',
      'Only shared object/array references propagate mutations.',
      'No hidden observer exists; both bindings simply hold the identical array reference.',
      'Zero values are removed solely because `.splice()` deleted them from the shared array.',
    ],
  },
  {
    id: 'pbv-q8',
    topicId: 'week-1/pass-by-value',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'mutate-vs-rebind-predict',
    learningObjective: 'Trace property mutation followed by parameter reassignment inside one call',
    prompt: 'Trace `box` before and after `tweak(box)`. What prints?',
    codeSnippet: `function tweak(item) {
  item.count = 2;
  item = { count: 99 };
  return item.count;
}
const box = { count: 1 };
const res = tweak(box);
console.log(box.count, res);`,
    explanation:
      'Line 2 (`item.count = 2`) mutates `box` in the Heap to `2`. Line 3 (`item = { count: 99 }`) only rebinds local `item`, returning `99` while `box.count` stays `2`.',
    hints: ['Notice `return item.count` runs after `item` was redirected to `{ count: 99 }`.'],
    options: ['2 99', '99 99', '1 99', '2 2'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `box` received the first mutation (`2`), while local `item` switched to `{ count: 99 }` and returned `99`.',
      'Rebinding `item` on line 3 does not rebind `box`.',
      'Line 2 mutated `box.count` to `2` before line 3 broke the link.',
      'Line 3 switched `item` to `{ count: 99 }` before `return item.count`.',
    ],
    executionSequence: [
      '`box` points to `{ count: 1 }`.',
      '`tweak(box)` receives copied reference `item -> box`.',
      '`item.count = 2` mutates `box.count` to `2`.',
      '`item = { count: 99 }` creates a new object in local `item` only and returns `99`.',
      'Result: `box.count === 2`, `res === 99`.',
    ],
  },
  {
    id: 'pbv-q9',
    topicId: 'week-1/pass-by-value',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'primitive-param-no-leak',
    learningObjective: 'Confirm primitive mutations inside helpers never affect outer variables',
    prompt: 'What is logged?',
    codeSnippet: `function increment(num) {
  num += 10;
  return num;
}
let total = 5;
const after = increment(total);
console.log(total, after);`,
    explanation:
      '`total` passes a copy of `5` into `num`. Inside `increment`, `num` becomes `15` and returns `15`, leaving `total` at `5`.',
    hints: ['Is `num` linked to `total`’s variable slot?'],
    options: ['5 15', '15 15', '5 5', '10 15'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: caller primitive `total` remains `5` while returned value `after` is `15`.',
      'Primitives copy by value; updating `num` never mutates `total`.',
      '`increment(total)` adds `10` and returns `15`.',
      '`total` started at `5`.',
    ],
    executionSequence: [
      '`total = 5`.',
      '`increment(5)` creates local `num = 5 -> 15` and returns `15`.',
      '`total` stays `5` and `after` is `15`.',
    ],
  },
  {
    id: 'pbv-q10',
    topicId: 'week-1/pass-by-value',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'array-alias-params',
    learningObjective: 'Trace two functions receiving the same array vs re-slicing',
    prompt: 'What is printed?',
    codeSnippet: `function addTag(list, tag) {
  list.push(tag);
}
function replaceAll(list) {
  list = ["reset"];
  return list;
}
const tags = ["init"];
addTag(tags, "v1");
const out = replaceAll(tags);
console.log(tags.join(","), out.join(","));`,
    explanation:
      '`addTag` mutates the shared `tags` array to `["init", "v1"]`. `replaceAll` rebinds only its local `list` parameter to `["reset"]` and returns it, leaving `tags` intact.',
    hints: ['Check which helper calls `.push()` vs reassigns `list = ...`.'],
    options: [
      'init,v1 reset',
      'reset reset',
      'init reset',
      'init,v1 init,v1',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `tags` keeps `["init", "v1"]` and `out` receives the newly allocated `["reset"]`.',
      '`list = ["reset"]` cannot rebind the caller’s `const tags`.',
      '`addTag` mutated `tags` in place with `"v1"`.',
      '`replaceAll` returned its new local `["reset"]` array.',
    ],
    executionSequence: [
      '`tags` starts as `["init"]`.',
      '`addTag(tags, "v1")` pushes `"v1"` onto `tags`.',
      '`replaceAll(tags)` sets local `list = ["reset"]` and returns it.',
      '`tags` is `["init", "v1"]`, `out` is `["reset"]`.',
    ],
  },
  {
    id: 'pbv-q11',
    topicId: 'week-1/pass-by-value',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'nested-ref-swap',
    learningObjective: 'Predict output when one function swaps properties on a container vs rebinds child',
    prompt: 'Look carefully at which line mutates a property vs reassigns a parameter. What prints?',
    codeSnippet: `function touch(holder, val) {
  val = { x: 50 };
  holder.item.x = 20;
}
const obj = { x: 1 };
const box = { item: obj };
touch(box, obj);
console.log(obj.x, box.item.x);`,
    explanation:
      '`val = { x: 50 }` only switches parameter `val` to a throwaway object. `holder.item` still points to `obj`, so `holder.item.x = 20` updates `obj.x` (and `box.item.x`) to `20`.',
    hints: ['Remember `box.item` and `obj` both point to `{ x: 1 }` initially.'],
    options: ['20 20', '50 20', '1 20', '50 50'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `val = { x: 50 }` is completely local, while `holder.item.x = 20` mutates `{ x: 1 }` shared by `obj` and `box.item`.',
      'Rebinding `val` does not alter `obj`.',
      '`box.item` is `obj`, so mutating `holder.item.x` mutates `obj.x` too.',
      '`{ x: 50 }` was never returned or stored in `box`.',
    ],
    executionSequence: [
      '`obj` -> Heap#1 `{ x: 1 }`; `box.item` -> Heap#1.',
      '`val = { x: 50 }` changes local `val` only.',
      '`holder.item.x = 20` updates Heap#1.`x` to `20`.',
      'Both `obj.x` and `box.item.x` read `20`.',
    ],
  },
  {
    id: 'pbv-q12',
    topicId: 'week-1/pass-by-value',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'caller-expects-rebind',
    learningObjective: 'Identify why trying to reset a caller’s object via `obj = {}` silently does nothing',
    prompt: 'Why does `clearDraft(myDraft)` fail to reset `myDraft` to an empty object?',
    codeSnippet: `function clearDraft(draft) {
  draft = { title: "", body: "" };
}
let myDraft = { title: "Hello", body: "World" };
clearDraft(myDraft);`,
    explanation:
      '`draft = { ... }` reassigns `clearDraft`’s local parameter variable only, leaving `myDraft` still pointing at `{ title: "Hello", body: "World" }`.',
    hints: ['Does `clearDraft` return anything or mutate `draft` properties?'],
    options: [
      'Reassigning parameter `draft` only redirects the local parameter; it must either return the new object or mutate properties',
      '`myDraft` was declared with `let` instead of `var`',
      'Object literals inside functions are always frozen',
      '`clearDraft` runs after `console.log` automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: return `{ title: "", body: "" }` and write `myDraft = clearDraft(myDraft);` (or assign `draft.title = ""; draft.body = "";` if in-place mutation is desired).',
      'Variable declaration keyword doesn’t enable pass-by-reference in JS.',
      'Object literals are mutable.',
      'Functions execute synchronously when called.',
    ],
  },
  {
    id: 'pbv-q13',
    topicId: 'week-1/pass-by-value',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'return-reassigned-state',
    learningObjective: 'Fix a helper that tried to replace caller state by reassigning its parameter',
    prompt:
      '`mergeDefaults(opts)` tries `opts = { retries: 3, ...opts }`, which ignores any return and leaves `opts` missing `retries` if called expecting return or clean usage. Update `mergeDefaults(opts)` so it returns the merged object AND never mutates caller `opts`.',
    codeSnippet: `function mergeDefaults(opts) {
  opts = { retries: 3, ...opts };
}`,
    starterCode: `function mergeDefaults(opts) {
  opts = { retries: 3, ...opts };
}`,
    explanation:
      'Returning `{ retries: 3, ...opts }` directly delivers the defaulted object cleanly without side-effecting caller `opts`.',
    hints: ['`mergeDefaults` had no `return` statement!'],
    testCases: [
      {
        id: 'pbv-fix-1',
        description: 'fills missing default retries cleanly',
        assertionCode:
          'assert.deepEqual(mergeDefaults({ timeout: 500 }), { retries: 3, timeout: 500 });',
      },
      {
        id: 'pbv-fix-2',
        description: 'preserves caller override and does not mutate caller opts',
        assertionCode:
          'const input = { retries: 1 }; const res = mergeDefaults(input); assert.equal(res.retries, 1); assert.deepEqual(input, { retries: 1 });',
      },
    ],
  },
  {
    id: 'pbv-q14',
    topicId: 'week-1/pass-by-value',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'helper-mutating-arg-fix',
    learningObjective: 'Eliminate accidental in-place mutation inside a list-normalization helper',
    prompt:
      '`addFallbackTag(tags, fallback)` pushes `fallback` onto the passed-in array when missing, unexpectedly mutating the caller’s original array. Fix it so it ALWAYS returns a brand-new array and leaves `tags` untouched.',
    codeSnippet: `function addFallbackTag(tags, fallback) {
  if (!tags.includes(fallback)) {
    tags.push(fallback);
  }
  return tags;
}`,
    starterCode: `function addFallbackTag(tags, fallback) {
  if (!tags.includes(fallback)) {
    tags.push(fallback);
  }
  return tags;
}`,
    explanation:
      'Copying (`tags.includes(fallback) ? [...tags] : [...tags, fallback]`) guarantees caller isolation and consistent new-array return semantics.',
    hints: ['Use `[...tags]` and `[...tags, fallback]` instead of `tags.push()`.'],
    testCases: [
      {
        id: 'pbv-fix2-1',
        description: 'adds fallback when missing without mutating caller array',
        assertionCode:
          'const src = ["ui"]; const res = addFallbackTag(src, "core"); assert.deepEqual(res, ["ui", "core"]); assert.deepEqual(src, ["ui"]);',
      },
      {
        id: 'pbv-fix2-2',
        description: 'returns a fresh array even when fallback is already present',
        assertionCode:
          'const src = ["ui", "core"]; const res = addFallbackTag(src, "core"); assert.deepEqual(res, ["ui", "core"]); assert.notEqual(res, src);',
      },
    ],
  },
  {
    id: 'pbv-q15',
    topicId: 'week-1/pass-by-value',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'pure-swap-pair',
    learningObjective: 'Swap two values cleanly in JS via array return / destructuring',
    prompt:
      'Implement `swapValues(pair)` taking a 2-element tuple `[a, b]` and returning a NEW 2-element array `[b, a]` without mutating the input array.',
    requirements: [
      'Return `[pair[1], pair[0]]` as a new array.',
      'Do NOT mutate the original `pair` array.',
    ],
    examples: [
      { input: 'swapValues([10, 20])', output: '[20, 10]' },
    ],
    starterCode: `function swapValues(pair) {
  // Return swapped pair without mutating input
}`,
    explanation:
      'Because JavaScript cannot rebind two separate primitive caller variables inside a function, returning `[b, a]` (or `[a, b] = [b, a]` at the call site) is the idiomatic JS pattern.',
    hints: ['Return `[pair[1], pair[0]]`.'],
    testCases: [
      {
        id: 'pbv-code1-1',
        description: 'swaps tuple values',
        assertionCode: 'assert.deepEqual(swapValues([10, 20]), [20, 10]);',
      },
      {
        id: 'pbv-code1-2',
        description: 'does not mutate input tuple',
        assertionCode:
          'const orig = ["first", "second"]; const swapped = swapValues(orig); assert.deepEqual(orig, ["first", "second"]); assert.notEqual(swapped, orig);',
      },
    ],
  },
  {
    id: 'pbv-q16',
    topicId: 'week-1/pass-by-value',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'explicit-mutate-vs-copy',
    learningObjective: 'Demonstrate the semantic difference between pure copy update and in-place mutation',
    prompt:
      'Implement `applyDiscountPure(cart, rate)` where `cart` is `{ total: number, coupon: string | null }`. Return a NEW cart object with `total` multiplied by `(1 - rate)` and `coupon` set to `"APPLIED"`, leaving the caller’s `cart` object completely unmodified.',
    requirements: [
      'Compute `Math.round(cart.total * (1 - rate) * 100) / 100` for clean rounding.',
      'Return a new object `{ ...cart, total: ..., coupon: "APPLIED" }`.',
      'Caller’s `cart` must preserve its original `total` and `coupon`.',
    ],
    examples: [
      {
        input: 'applyDiscountPure({ total: 100, coupon: null }, 0.2)',
        output: '{ total: 80, coupon: "APPLIED" }',
      },
    ],
    starterCode: `function applyDiscountPure(cart, rate) {
  // Return discounted copy without mutating caller cart
}`,
    explanation:
      'Even though `cart` passes by copied reference, spreading `{ ...cart, ... }` avoids mutating caller state across function boundaries.',
    hints: ['Return `{ ...cart, total: Math.round(cart.total * (1 - rate) * 100) / 100, coupon: "APPLIED" }`.'],
    testCases: [
      {
        id: 'pbv-code2-1',
        description: 'returns discounted copy cleanly',
        assertionCode:
          'assert.deepEqual(applyDiscountPure({ total: 100, coupon: null }, 0.2), { total: 80, coupon: "APPLIED" });',
      },
      {
        id: 'pbv-code2-2',
        description: 'preserves original caller object properties untouched',
        assertionCode:
          'const c = { total: 50, coupon: null }; const next = applyDiscountPure(c, 0.1); assert.deepEqual(c, { total: 50, coupon: null }); assert.notEqual(next, c);',
      },
    ],
  },
];
