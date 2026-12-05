import type { PracticeQuestion } from '@/content/types';

export const varLetConstQuestions: PracticeQuestion[] = [
  {
    id: 'vlc-q1',
    topicId: 'week-1/var-let-const',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'scope-unit',
    learningObjective: 'Contrast function scope of `var` vs block scope of `let`/`const`',
    prompt:
      'What happens when you declare `var x = 1; let y = 2; const z = 3;` inside an `if (true) { ... }` block inside a function?',
    explanation:
      '`var` ignores `{ ... }` blocks (it binds to the enclosing function or global scope), while `let` and `const` stay confined to the `if` block.',
    hints: ['Recall which declaration keyword is function-scoped vs block-scoped.'],
    options: [
      '`x` leaks outside the `if` block to the enclosing function; `y` and `z` stay inside the `if` block',
      'All three stay scoped inside the `if` block',
      'All three leak out to the global object',
      'Only `const z` stays block-scoped; `let` leaks with `var`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: only `var` escapes non-function blocks such as `if`, `for`, or standalone `{}`.',
      '`var` does not respect block boundaries.',
      '`let` and `const` are block-scoped; even `var` stays inside the enclosing function.',
      'Both `let` and `const` are strictly block-scoped.',
    ],
  },
  {
    id: 'vlc-q2',
    topicId: 'week-1/var-let-const',
    type: 'mcq',
    difficulty: 'beginner',
    conceptTag: 'const-binding-immutability',
    learningObjective: 'Distinguish binding reassignment from heap object mutation for `const`',
    prompt:
      'You declare `const user = { role: "viewer" };`. What happens if you run `user.role = "admin"` vs `user = { role: "admin" }`?',
    explanation:
      '`const` locks the variable binding (pointer to the object) against reassignment (`user = ...` throws `TypeError`), but does NOT freeze the object’s properties (`user.role = ...` succeeds).',
    hints: ['Separate the pointer binding on the stack from the object properties in the heap.'],
    options: [
      '`user.role = "admin"` succeeds, while `user = { role: "admin" }` throws `TypeError`',
      'Both lines throw `TypeError` because `const` deeply freezes objects',
      'Both lines succeed inside functions',
      '`user.role = "admin"` throws `TypeError`, while reassigning `user` works',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `const` prevents re-pointing the binding; use `Object.freeze()` to stop top-level property mutation.',
      '`const` only protects binding reassignment, not heap mutation.',
      'Reassigning a `const` variable throws `TypeError` everywhere.',
      'The opposite is true: property mutation succeeds unless frozen.',
    ],
  },
  {
    id: 'vlc-q3',
    topicId: 'week-1/var-let-const',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'for-loop-closures',
    learningObjective: 'Explain why `for (let i = ...)` fixes classic async loop bugs over `var`',
    prompt:
      'When attaching three click handlers inside a loop, why does `for (let i = 0; i < 3; i++)` log `0, 1, 2` whereas `for (var i = 0; i < 3; i++)` logs `3, 3, 3`?',
    explanation:
      '`let` creates a fresh per-iteration lexical environment binding `i` for each pass of the loop, whereas `var` creates one single shared binding overwritten on every increment.',
    hints: ['How many distinct `i` bindings exist after 3 iterations with `var` vs `let`?'],
    options: [
      '`let` allocates a new per-iteration binding captured by each handler; `var` shares one outer binding ending at `3`',
      '`var` runs loops asynchronously while `let` runs them synchronously',
      '`let` freezes `i` globally across all future clicks',
      'Click handlers rewrite `var` bindings backwards',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: ECMAScript creates a fresh iteration scope per pass for `for (let ...)`, isolating each closure.',
      'Both loops run synchronously; only the click handlers run later after the loop finishes.',
      'Each handler gets its own `0`, `1`, or `2` binding, not a global freeze.',
      'Handlers simply read the single `var i` whose final post-loop value is `3`.',
    ],
  },
  {
    id: 'vlc-q4',
    topicId: 'week-1/var-let-const',
    type: 'mcq',
    difficulty: 'intermediate',
    conceptTag: 'redeclaration-rules',
    learningObjective: 'Compare same-scope redeclaration rules across `var`, `let`, and `const`',
    prompt:
      'Which pair of declarations inside the SAME block scope is syntactically valid (does NOT throw SyntaxError)?',
    explanation:
      '`var` permits duplicate declarations in the same scope, whereas `let` and `const` forbid re-declaring any existing identifier in the same scope.',
    hints: ['Check which declarations reject duplicate names at parse time.'],
    options: [
      '`var count = 1; var count = 2;`',
      '`let count = 1; let count = 2;`',
      '`var count = 1; let count = 2;`',
      '`const count = 1; var count = 2;`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: redundant `var` declarations in the same scope silently share one binding.',
      'Duplicate `let` in the same scope throws `SyntaxError`.',
      'Mixing `var` and `let` for the same identifier in the same scope throws `SyntaxError`.',
      'Re-declaring a `const` identifier with `var` in the same scope throws `SyntaxError`.',
    ],
  },
  {
    id: 'vlc-q5',
    topicId: 'week-1/var-let-const',
    type: 'mcq',
    difficulty: 'advanced',
    conceptTag: 'global-window-attachment',
    learningObjective: 'Understand `globalThis` property creation with `var` vs `let`/`const` in scripts',
    prompt:
      'In a non-module browser `<script>`, if you declare top-level `var a = 1; let b = 2; const c = 3;`, what happens on `window` / `globalThis`?',
    explanation:
      'Top-level non-module `var` creates a property on `window`/`globalThis` (`window.a === 1`), while `let` and `const` bind to the Global Lexical Environment without attaching properties onto `window`.',
    hints: ['Recall why libraries in classic scripts avoided global namespace pollution by switching from `var` to `const`/`let`.'],
    options: [
      '`window.a` is `1`, while `window.b` and `window.c` are `undefined`',
      'All three become properties on `window` (`1`, `2`, `3`)',
      'None of them exist outside `document.body`',
      '`window.b` and `window.c` overwrite built-ins, while `var a` stays private',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: top-level `let`/`const` avoid polluting `window` properties.',
      'Only non-module top-level `var` (and function declarations) attach properties to the global object.',
      'All three are accessible as bare identifiers globally; only object-property mirroring differs.',
      'Only `var` mirrors onto `window` (and ES modules isolate even `var`).',
    ],
  },
  {
    id: 'vlc-q6',
    topicId: 'week-1/var-let-const',
    type: 'scenario',
    difficulty: 'intermediate',
    conceptTag: 'accidental-global-collision',
    learningObjective: 'Choose `const`/`let` by default in team codebases to prevent bug classes',
    prompt:
      'A senior engineer reviews a PR that reads: `let baseUrl = "https://api.myapp.com"; let items = []; items.push("a");` and leaves a review comment: "Prefer `const` for both." Why is `const` better even for `items` when we push into it?',
    explanation:
      'Using `const` for `items` communicates that the reference slot itself is never reassigned to a different array, catching accidental `items = ...` bugs while still allowing `.push()`.',
    hints: ['Does `.push()` reassign `items`, or mutate the array object it references?'],
    options: [
      '`const` signals intent never to reassign the variable binding and catches accidental `items = ...` overrides while allowing `.push()`',
      '`const` arrays run 10x faster and prevent `.push()` mutations automatically',
      '`let` is disallowed in modern browsers',
      '`const` prevents `baseUrl` from leaking into block scopes',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: defaulting to `const` narrows mutable surface area to variables that genuinely need reassignment (`let`).',
      '`const` neither guarantees deep immutability nor disables `.push()`.',
      '`let` is still standard when reassignment is needed (counters, accumulators, conditional assignments).',
      'Both `let` and `const` share identical block scoping.',
    ],
  },
  {
    id: 'vlc-q7',
    topicId: 'week-1/var-let-const',
    type: 'scenario',
    difficulty: 'advanced',
    conceptTag: 'block-case-switch',
    learningObjective: 'Spot shared-switch-block `let`/`const` redeclaration bugs in real code',
    prompt:
      'A developer writes two `case` branches inside a `switch (status)` where both declare `const msg = ...;` directly under `case`, causing `SyntaxError: Identifier "msg" has already been declared`. Why?',
    explanation:
      'A `switch` statement’s `{ ... }` is a SINGLE block scope shared across all `case` labels unless each `case` wraps its statements in its own `{ ... }`.',
    hints: ['Count how many `{ }` pairs wrap the `case` bodies in a standard `switch`.'],
    options: [
      'All `case` clauses share the `switch` block scope unless each case uses its own `{ ... }` braces',
      '`const` is forbidden inside `switch` statements in JavaScript',
      '`case` labels declare `var` internally',
      '`switch` evaluates every branch during Creation Phase and merges strings',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: wrapping `case "ok": { const msg = ...; break; }` gives each branch its own block scope.',
      '`const` works great inside `{ ... }` blocks within `case` labels.',
      'Labels do not rewrite declarations.',
      'Creation Phase finds duplicate `const msg` declarations inside the single `{ ... }` switch block.',
    ],
  },
  {
    id: 'vlc-q8',
    topicId: 'week-1/var-let-const',
    type: 'predict-output',
    difficulty: 'beginner',
    conceptTag: 'var-block-leak',
    learningObjective: 'Observe `var` leaking out of an `if` block',
    prompt: 'What is printed by this snippet?',
    codeSnippet: `function check() {
  if (true) {
    var result = "ok";
    let temp = "tmp";
  }
  console.log(result, typeof temp);
}
check();`,
    explanation:
      '`var result` attaches to `check`’s function scope, remaining `"ok"` outside the `if`. `let temp` died with the `if` block, so `typeof temp` safely reports `"undefined"`.',
    hints: ['Notice `typeof temp` checks an identifier whose block already exited.'],
    options: [
      'ok undefined',
      'ok tmp',
      'ReferenceError',
      'undefined undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `var result` leaked to function scope (`"ok"`), whereas `temp` is out of scope (`typeof temp === "undefined"`).',
      '`let temp` stayed confined inside the `if` block.',
      'Reading `typeof` of an identifier that does not exist in active scopes returns `"undefined"` without throwing.',
      '`var result` was initialized to `"ok"` when `if (true)` ran.',
    ],
    executionSequence: [
      '`check()` allocates `var result` on function entry.',
      'Inside `if (true)`, `result = "ok"` and block-local `temp = "tmp"`.',
      'Block exits and destroys `temp`.',
      '`console.log(result, typeof temp)` logs `"ok undefined"`.',
    ],
  },
  {
    id: 'vlc-q9',
    topicId: 'week-1/var-let-const',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'loop-var-vs-let',
    learningObjective: 'Predict exact array output produced by delayed callbacks with `var` vs `let`',
    prompt: 'What does `results` contain?',
    codeSnippet: `const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map((fn) => fn()).join(","));`,
    explanation:
      'All three arrow functions share the single `var i` binding. By the time `.map()` calls them after the loop terminates, `i` is `3`.',
    hints: ['What is `i` immediately after `for (var i = 0; i < 3; i++)` exits?'],
    options: ['3,3,3', '0,1,2', '2,2,2', 'undefined,undefined,undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: all closures read the same post-loop `i === 3`.',
      '`0,1,2` only prints when using `for (let i = 0; ...)`.',
      'The loop increment `i++` runs one final time from `2` to `3` before `i < 3` fails.',
      '`i` is initialized and stays `3` in the outer scope.',
    ],
    executionSequence: [
      'Single `var i` increments `0 -> 1 -> 2 -> 3` while pushing 3 closures sharing that binding.',
      'Loop ends with `i === 3`.',
      'Calling each closure returns current `i` (`3`), joining to `"3,3,3"`.',
    ],
  },
  {
    id: 'vlc-q10',
    topicId: 'week-1/var-let-const',
    type: 'predict-output',
    difficulty: 'intermediate',
    conceptTag: 'let-loop-isolation',
    learningObjective: 'Trace `for (let i = ...)` closure isolation including post-loop check',
    prompt: 'What does this script print?',
    codeSnippet: `const getters = [];
for (let i = 1; i <= 3; i++) {
  getters.push(() => i * 10);
}
console.log(getters.map((g) => g()).join("-"), typeof i);`,
    explanation:
      'Each loop iteration creates a fresh `let i` (`1`, `2`, `3`), and `i` does not exist outside the loop, so `typeof i` is `"undefined"`.',
    hints: ['Check both the closure values and whether `i` survives after the `for (let ...)` finishes.'],
    options: [
      '10-20-30 undefined',
      '40-40-40 number',
      '10-20-30 number',
      'ReferenceError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: `let` isolates each closure (`10`, `20`, `30`) and keeps `i` scoped strictly to the loop.',
      'That behavior happens with `var i`, where `i` leaks outside as `4`.',
      '`i` is scoped to the loop block, so outside `typeof i` is `"undefined"`.',
      '`typeof` of an out-of-scope variable never throws.',
    ],
    executionSequence: [
      'Loop runs for `i = 1, 2, 3`, binding separate per-iteration `i` slots for each arrow closure.',
      'Loop finishes; `i` goes out of scope.',
      '`getters.map` prints `"10-20-30"` and `typeof i` is `"undefined"`.',
    ],
  },
  {
    id: 'vlc-q11',
    topicId: 'week-1/var-let-const',
    type: 'predict-output',
    difficulty: 'advanced',
    conceptTag: 'const-object-vs-rebind',
    learningObjective: 'Trace mutating a `const` object vs trying to rebind it inside try/catch',
    prompt: 'What is printed?',
    codeSnippet: `const cfg = { retries: 1 };
cfg.retries = 3;
try {
  cfg = { retries: 5 };
} catch (err) {
  console.log(cfg.retries, err.name);
}`,
    explanation:
      'Line 2 updates the heap object property `retries` to `3` cleanly. Line 4 tries to rebind `const cfg`, throwing `TypeError`, leaving `cfg.retries` at `3`.',
    hints: ['Track what `cfg.retries` equals before line 4 throws.'],
    options: ['3 TypeError', '3 ReferenceError', '5 TypeError', '1 TypeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: mutating property succeeded (`3`), reassigning `const` binding threw `TypeError`.',
      'Const reassignment throws `TypeError: Assignment to constant variable`, not `ReferenceError`.',
      'Line 4 failed before completing reassignment.',
      'Line 2 already updated `cfg.retries` to `3`.',
    ],
    executionSequence: [
      '`const cfg` points to `{ retries: 1 }`.',
      '`cfg.retries = 3` mutates the heap object property.',
      '`cfg = { retries: 5 }` attempts binding reassignment and throws `TypeError`.',
      '`catch` logs `3` and `"TypeError"`.',
    ],
  },
  {
    id: 'vlc-q12',
    topicId: 'week-1/var-let-const',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    conceptTag: 'missing-const-init',
    learningObjective: 'Spot why `const` without an initializer fails parsing',
    prompt: 'Why does JavaScript refuse to run this function before even entering it?',
    codeSnippet: `function pickTier(points) {
  const tier;
  if (points > 100) tier = "gold";
  else tier = "silver";
  return tier;
}`,
    explanation:
      '`const` declarations MUST have an initializer right on the declaration line; `const tier;` causes an immediate `SyntaxError`. (`let tier;` allows delayed single initialization, or a ternary allows `const tier = ...`.)',
    hints: ['Can `const tier;` stay uninitialized on declaration line?'],
    options: [
      '`const` declarations require an immediate `= value` initializer (`SyntaxError`)',
      '`tier` cannot hold strings in `const`',
      '`if/else` blocks cannot read variables declared outside them',
      '`const` can only be declared globally',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct: either use `const tier = points > 100 ? "gold" : "silver";` or `let tier;`.',
      '`const` holds any value type.',
      'Inner blocks can read/write outer `let` bindings.',
      '`const` is heavily used inside functions and blocks.',
    ],
  },
  {
    id: 'vlc-q13',
    topicId: 'week-1/var-let-const',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    conceptTag: 'var-loop-closure-fix',
    learningObjective: 'Fix a classic `for (var i = ...)` shared-binding bug',
    prompt:
      '`buildTagPrinters(tags)` uses `var` in its loop, so every returned function returns `"#undefined"`. Fix it so each closure preserves its matching index/tag.',
    codeSnippet: `function buildTagPrinters(tags) {
  const printers = [];
  for (var i = 0; i < tags.length; i += 1) {
    printers.push(() => "#" + tags[i]);
  }
  return printers;
}`,
    starterCode: `function buildTagPrinters(tags) {
  const printers = [];
  for (var i = 0; i < tags.length; i += 1) {
    printers.push(() => "#" + tags[i]);
  }
  return printers;
}`,
    explanation:
      'Changing `var i` to `let i` creates a fresh binding per iteration so `tags[i]` captures `0, 1, 2...` accurately.',
    hints: ['Replace `var i` with `let i` (or capture `const tag = tags[i]`).'],
    testCases: [
      {
        id: 'vlc-fix-1',
        description: 'each printer captures its own tag',
        assertionCode:
          'const fns = buildTagPrinters(["js", "ts", "css"]); assert.deepEqual(fns.map((f) => f()), ["#js", "#ts", "#css"]);',
      },
      {
        id: 'vlc-fix-2',
        description: 'works for empty array',
        assertionCode: 'assert.deepEqual(buildTagPrinters([]), []);',
      },
    ],
  },
  {
    id: 'vlc-q14',
    topicId: 'week-1/var-let-const',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'advanced',
    conceptTag: 'const-reassign-conditional',
    learningObjective: 'Fix an accidental `const` reassignment inside conditional logic',
    prompt:
      '`computeShipping(total)` tries to reassign a `const fee` binding inside an `if`, throwing `TypeError`. Fix it cleanly so totals >= 50 get free shipping (`0`), totals < 50 pay `8`, and empty/zero totals pay `0`.',
    codeSnippet: `function computeShipping(total) {
  const fee = 8;
  if (total <= 0 || total >= 50) {
    fee = 0;
  }
  return fee;
}`,
    starterCode: `function computeShipping(total) {
  const fee = 8;
  if (total <= 0 || total >= 50) {
    fee = 0;
  }
  return fee;
}`,
    explanation:
      'Either compute `const fee = total <= 0 || total >= 50 ? 0 : 8;` in one expression or use `let fee = 8;` when reassignment is intentional.',
    hints: ['A `const` binding cannot be assigned twice (`fee = 0`).'],
    testCases: [
      {
        id: 'vlc-fix2-1',
        description: 'returns 8 for subtotal under 50',
        assertionCode: 'assert.equal(computeShipping(30), 8);',
      },
      {
        id: 'vlc-fix2-2',
        description: 'returns 0 for free shipping threshold (>= 50)',
        assertionCode: 'assert.equal(computeShipping(50), 0);',
      },
      {
        id: 'vlc-fix2-3',
        description: 'returns 0 for empty order (<= 0)',
        assertionCode: 'assert.equal(computeShipping(0), 0);',
      },
    ],
  },
  {
    id: 'vlc-q15',
    topicId: 'week-1/var-let-const',
    type: 'code',
    difficulty: 'beginner',
    conceptTag: 'freeze-config',
    learningObjective: 'Understand `const` vs `Object.freeze` to protect flat config objects',
    prompt:
      'Write `createLockedSettings(initial)` returning a frozen shallow copy of `initial` so neither property updates nor extra keys succeed quietly (under strict mode they throw, and values stay unchanged).',
    requirements: [
      'Return a new shallow copy (`{ ...initial }`) frozen with `Object.freeze`.',
      'Do not freeze or mutate the caller’s original `initial` object directly.',
    ],
    examples: [
      {
        input: 'const s = createLockedSettings({ port: 3000 }); Object.isFrozen(s)',
        output: 'true',
      },
    ],
    starterCode: `function createLockedSettings(initial) {
  // Return a frozen shallow copy
}`,
    explanation:
      '`const` locks only the variable reference; `Object.freeze({ ...initial })` locks the object properties themselves without side-effecting the caller’s input object.',
    hints: ['Return `Object.freeze({ ...initial });`.'],
    testCases: [
      {
        id: 'vlc-code1-1',
        description: 'returns a frozen object preserving properties',
        assertionCode:
          'const input = { port: 3000 }; const locked = createLockedSettings(input); assert.equal(Object.isFrozen(locked), true); assert.equal(locked.port, 3000);',
      },
      {
        id: 'vlc-code1-2',
        description: 'leaves original input object unfrozen',
        assertionCode:
          'const input = { env: "dev" }; createLockedSettings(input); assert.equal(Object.isFrozen(input), false);',
      },
    ],
  },
  {
    id: 'vlc-q16',
    topicId: 'week-1/var-let-const',
    type: 'code',
    difficulty: 'intermediate',
    conceptTag: 'declaration-recommender',
    learningObjective: 'Apply `const` -> `let` -> avoid `var` rule programmatically',
    prompt:
      'Implement `recommendKeyword(usage)` taking `{ reassigned: boolean, mutatedInsideObject: boolean }` and returning `"const"` when `reassigned` is `false` (even if `mutatedInsideObject` is `true`), or `"let"` when `reassigned` is `true`.',
    requirements: [
      'Return `"const"` whenever `usage.reassigned === false`.',
      'Return `"let"` whenever `usage.reassigned === true`.',
      'Never recommend `"var"`.',
    ],
    examples: [
      {
        input: 'recommendKeyword({ reassigned: false, mutatedInsideObject: true })',
        output: '"const"',
      },
      {
        input: 'recommendKeyword({ reassigned: true, mutatedInsideObject: false })',
        output: '"let"',
      },
    ],
    starterCode: `function recommendKeyword(usage) {
  // Choose const vs let cleanly
}`,
    explanation:
      '`const` governs whether the binding is reassigned (`x = ...`), not whether an object or array held by `x` has properties added or modified.',
    hints: ['Return `usage.reassigned ? "let" : "const"`.'],
    testCases: [
      {
        id: 'vlc-code2-1',
        description: 'prefers const when binding is not reassigned even if object mutates',
        assertionCode:
          'assert.equal(recommendKeyword({ reassigned: false, mutatedInsideObject: true }), "const");',
      },
      {
        id: 'vlc-code2-2',
        description: 'uses let when binding is reassigned',
        assertionCode:
          'assert.equal(recommendKeyword({ reassigned: true, mutatedInsideObject: false }), "let");',
      },
    ],
  },
];
