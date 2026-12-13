import type { PracticeQuestion } from '@/content/types';

export const jsVariablesQuestions: PracticeQuestion[] = [
  // Lesson 16: js-variables/declaration-initialization-assignment
  {
    id: 'jsv-decl-q1',
    topicId: 'js-variables/declaration-initialization-assignment',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Declaration vs Initialization',
    learningObjective: 'Distinguish creating a variable from assigning its value.',
    prompt: 'What happens in memory when you write `let score;` without `= 0` and immediately print `console.log(score);`?',
    options: [
      'The variable `score` is **declared** and exists in memory with the default initial value `undefined`',
      'JavaScript assigns `0` automatically to every uninitialized variable',
      'JavaScript throws `ReferenceError: score is not defined`',
      'The file fails syntax parsing',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `let score;` creates the named storage slot (`score`) without giving it an explicit value, so JS assigns `undefined`.',
      'Unlike some low-level stats tools, JS does NOT initialize variables to `0`; uninitialized `let` holds `undefined`.',
      '`score` WAS declared—reading it prints `undefined` rather than throwing.',
      '`let score;` is valid syntax (`const score;` without `=` WOULD be a SyntaxError!).',
    ],
    explanation: '**Declaration** creates the named variable (`let score;`); **Initialization** gives it its first value (`score = 0;`). Together in one line: `let score = 0;`.',
    hints: ['Distinguish `let score;` (declared without value) from never mentioning `score` at all.'],
  },
  {
    id: 'jsv-decl-q2',
    topicId: 'js-variables/declaration-initialization-assignment',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Assignment vs Math Equality',
    learningObjective: 'Understand `=` as right-to-left assignment, not algebraic equality.',
    prompt: 'What does `console.log(count)` print at the end of these 3 lines?',
    codeSnippet: `let count = 1;
count = count + 1;
count = count * 5;
console.log(count);`,
    options: ['10', '6', '5', '1'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Line 1 sets `1`; line 2 evaluates right side `1 + 1` -> `2` and saves `2` into `count`; line 3 evaluates `2 * 5` -> `10` and saves `10` into `count`.',
      'Line 3 multiplies the updated `2` by `5` -> `10`.',
      '`count` became `2` before `* 5` ran.',
      'Reassignment updates `count` on lines 2 and 3.',
    ],
    executionSequence: [
      'Line 1 initializes `count` with `1`.',
      'Line 2 evaluates RHS `count + 1` (`2`) -> stores `2` in `count`.',
      'Line 3 evaluates RHS `count * 5` (`10`) -> stores `10` in `count`.',
    ],
    explanation: 'In JavaScript, `=` does NOT assert mathematical equality (`count = count + 1` is impossible in math!). It evaluates the expression on the right FIRST, then saves that result into the variable on the left.',
    hints: ['Always evaluate the RIGHT side of `=` completely first!'],
  },
  {
    id: 'jsv-decl-q3',
    topicId: 'js-variables/declaration-initialization-assignment',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Re-declaring with let',
    learningObjective: 'Recognize duplicate `let` declaration vs valid reassignment.',
    prompt: 'Why does line 2 throw `SyntaxError: Identifier \'items\' has already been declared`?',
    codeSnippet: `let items = 3;
let items = 5;
console.log(items);`,
    options: [
      'Using `let` a second time attempts to create a SECOND variable with the same name; omit `let` when reassigning (`items = 5;`)',
      'You can never change the value of a `let` variable',
      '`let` only holds strings, not numbers',
      'Missing semicolons on line 3 caused it',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Write `let` ONCE to create a binding, then reassign by writing just `items = 5;` without repeating `let`.',
      '`let` allows reassignment cleanly—only REDECLARATION (`let x` twice in the same scope) is forbidden.',
      '`let` holds any value type.',
      'Semicolons are present cleanly.',
    ],
    explanation: 'Use `let` or `const` ONLY when creating a new variable name. To update an existing `let` variable, assign without `let`: `items = 5;`.',
    hints: ['Compare `let items = 5;` (redeclaring) vs `items = 5;` (reassigning).'],
  },
  {
    id: 'jsv-decl-q4',
    topicId: 'js-variables/declaration-initialization-assignment',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Independent Copies on Primitives',
    learningObjective: 'Trace primitive copying between two variables.',
    prompt: 'If `let a = 10; let b = a; b = 99;`, what does `a` equal afterward?',
    options: ['`10`', '`99`', '`undefined`', '`109`'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `let b = a` copied the number `10` into `b`’s own slot. Changing `b = 99` later only updates `b`, leaving `a` untouched at `10`.',
      'Reassigning `b` never changes primitive variable `a`.',
      '`a` remains initialized as `10`.',
      'Assigning does not add values.',
    ],
    explanation: 'Variables holding primitive values (`number`, `string`, `boolean`) copy independent values when assigned to another variable.',
    hints: ['Two separate sticky notes: changing what’s written on card `b` never erases card `a`.'],
  },
  {
    id: 'jsv-decl-q5',
    topicId: 'js-variables/declaration-initialization-assignment',
    type: 'scenario',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Assign Before Reading',
    learningObjective: 'Avoid accidental `undefined` arithmetic bugs (`undefined + 1 -> NaN`).',
    prompt: 'Why should you initialize counter variables as `let clicks = 0;` instead of `let clicks;` before adding `clicks = clicks + 1`?',
    options: [
      'Because `let clicks;` initializes to `undefined`, and `undefined + 1` evaluates to `NaN` (Not a Number) instead of `1`!',
      'Because `let clicks;` throws SyntaxError immediately',
      'Because `let clicks = 0;` makes the variable faster than `const`',
      'Because numbers cannot be negative otherwise',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Forgetting `= 0` leaves `clicks` as `undefined`, silently turning all subsequent arithmetic into `NaN`.',
      '`let clicks;` is valid syntax—the bug strikes at runtime when doing math on `undefined`.',
      'Initialization speed is identical; correctness (`0` vs `NaN`) is what matters.',
      'Negatives work fine on initialized numbers too.',
    ],
    explanation: 'Initializing numeric accumulators to `0` (and string accumulators to `""`) avoids `undefined + 1 === NaN` surprises.',
    hints: ['What does JavaScript compute for `undefined + 1`?'],
  },

  // Lesson 18: js-variables/let-and-const
  {
    id: 'jsv-lc-q1',
    topicId: 'js-variables/let-and-const',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'const Syntax Rule',
    learningObjective: 'Know why `const` requires immediate initialization.',
    prompt: 'What happens when you write `const apiTimeout;` without `= ...`?',
    options: [
      'Throws `SyntaxError: Missing initializer in const declaration` before running',
      'Initializes `apiTimeout` to `undefined` like `let`',
      'Waits for you to assign `apiTimeout = 5000` on line 2',
      'Sets `apiTimeout` to `null`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Since a `const` binding cannot be reassigned later, leaving it uninitialized would trap it empty forever—so ECMAScript forbids uninitialized `const`.',
      'Only `let` and `var` permit uninitialized declarations.',
      'You cannot reassign a `const` on line 2.',
      'No variable defaults to `null` automatically.',
    ],
    explanation: '`const` MUST be initialized at the exact line you declare it (`const apiTimeout = 5000;`).',
    hints: ['If a `const` cannot change later with `=`, can you declare it empty?'],
  },
  {
    id: 'jsv-lc-q2',
    topicId: 'js-variables/let-and-const',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'const Reassignment vs Property Mutation',
    learningObjective: 'Distinguish rebinding `const x = ...` from editing an object inside `const`.',
    prompt: 'What does this code print to the console?',
    codeSnippet: `const profile = { name: "Asha", level: 1 };
profile.level = 2;
console.log(profile.level);`,
    options: [
      '`2` (succeeds cleanly!)',
      '`TypeError: Assignment to constant variable`',
      '`1`',
      '`undefined`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `const` locks the binding pointing to `{ ... }`, NOT the fields inside that object. `profile.level = 2` edits the object property without reassigning `profile`.',
      '`TypeError` only occurs if you try `profile = { name: "Dev" }` (replacing what `profile` itself points to).',
      'Line 2 mutated `.level` cleanly to `2`.',
      'Property exists and holds `2`.',
    ],
    executionSequence: [
      'Line 1 binds `const profile` to a new object `{ name: "Asha", level: 1 }`.',
      'Line 2 updates property `level` inside that same object to `2`.',
      'Line 3 logs `2`.',
    ],
    explanation: 'Think of `const` as locking the **label assignment (`=`)**, not freezing the object’s properties (`Object.freeze` does that later).',
    hints: ['Did line 2 write `profile = ...` or `profile.level = ...`?'],
  },
  {
    id: 'jsv-lc-q3',
    topicId: 'js-variables/let-and-const',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Choosing const by Default',
    learningObjective: 'Adopt modern engineering discipline: `const` first, `let` only when reassigned.',
    prompt: 'Why do experienced JavaScript developers default to `const` for 80–90% of bindings and switch to `let` only when needed?',
    options: [
      '`const` guarantees a name won’t be accidentally overwritten below, making code easier to read and audit at a glance',
      '`let` is deprecated and removed in modern Node.js',
      '`const` makes numbers hold bigger decimals',
      '`const` prevents functions from accepting parameters',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Seeing `let total = 0` immediately warns you and teammates "watch closely—this value changes below," whereas `const` communicates stability.',
      '`let` is essential for genuine loop counters and changing state.',
      'Number precision is identical regardless of `let` vs `const`.',
      'Unrelated to function parameters.',
    ],
    explanation: 'Choosing `const` by default reduces mental overhead when reading functions: only `let` variables ever change bindings.',
    hints: ['Think readability and preventing accidental `=` overwrites.'],
  },
  {
    id: 'jsv-lc-q4',
    topicId: 'js-variables/let-and-const',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Fixing const Counter Reassignment',
    learningObjective: 'Fix `TypeError: Assignment to constant variable` properly.',
    prompt: 'Fix `applyBonus` so `total` can be updated when `hasBonus` is `true` without crashing.',
    codeSnippet: `function applyBonus(points, hasBonus) {
  const total = points;
  if (hasBonus) {
    total = total + 50;
  }
  return total;
}`,
    requirements: [
      'Return `points + 50` when `hasBonus` is `true`.',
      'Return `points` unchanged when `hasBonus` is `false`.',
    ],
    examples: [
      { input: 'applyBonus(100, true)', output: '150' },
      { input: 'applyBonus(100, false)', output: '100' },
    ],
    starterCode: `function applyBonus(points, hasBonus) {
  const total = points;
  if (hasBonus) {
    total = total + 50;
  }
  return total;
}`,
    testCases: [
      {
        id: 'tc-lc-fix-true',
        description: 'Adds 50 bonus points without Assignment TypeError',
        assertionCode: `if (applyBonus(100, true) !== 150) throw new Error("Expected 150");`,
      },
      {
        id: 'tc-lc-fix-false',
        description: 'Returns original points when hasBonus is false',
        assertionCode: `if (applyBonus(100, false) !== 100) throw new Error("Expected 100");`,
      },
    ],
    explanation: 'Because `total` must change inside the `if` block, declare it with `let` (`let total = points;`)—or compute `const bonus = hasBonus ? 50 : 0; return points + bonus;`.',
    hints: [
      'Trying to reassign a `const` variable throws `TypeError: Assignment to constant variable`.',
      'Change `const total = points;` to `let total = points;`.',
    ],
    lessonSectionHint: 'Code in Action — Choosing Between const and let',
    referenceSolution: `function applyBonus(points, hasBonus) {
  let total = points;
  if (hasBonus) {
    total = total + 50;
  }
  return total;
}`,
    solutionWalkthrough: [
      'Declaring `let total = points;` allows safe reassignment inside `if (hasBonus)`.',
      'Both `hasBonus === true` and `false` return clean numeric totals.',
    ],
  },
  {
    id: 'jsv-lc-q5',
    topicId: 'js-variables/let-and-const',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Swapping Two let Values',
    learningObjective: 'Use a temporary `const` binding to swap two `let` variables cleanly.',
    prompt: 'Write `swapPair(first, second)` that initializes `let a = first; let b = second;`, swaps their values using a `const` temp variable (or array destructuring), and returns `[a, b]`.',
    requirements: [
      'Return `[second, first]` cleanly after swapping.',
      'Handle numbers, strings, or booleans identically.',
    ],
    examples: [
      { input: 'swapPair("tea", "coffee")', output: '["coffee", "tea"]' },
      { input: 'swapPair(1, 9)', output: '[9, 1]' },
    ],
    starterCode: `function swapPair(first, second) {
  let a = first;
  let b = second;
  // Swap a and b without overwriting first!
  return [a, b];
}`,
    testCases: [
      {
        id: 'tc-swap-str',
        description: 'Swaps two string values cleanly',
        assertionCode: `
const out = swapPair("tea", "coffee");
if (!Array.isArray(out) || out[0] !== "coffee" || out[1] !== "tea") {
  throw new Error("Expected ['coffee', 'tea'], got " + JSON.stringify(out));
}`,
      },
      {
        id: 'tc-swap-num',
        description: 'Swaps two numbers cleanly',
        assertionCode: `
const out = swapPair(1, 9);
if (out[0] !== 9 || out[1] !== 1) throw new Error("Expected [9, 1]");`,
      },
    ],
    explanation: 'If you write `a = b; b = a;` without saving `a` first, `a`’s original value is lost forever (`[b, b]`). Storing `const saved = a; a = b; b = saved;` preserves both.',
    hints: [
      'Save `a` into `const saved = a;` BEFORE assigning `a = b;`.',
      'Then set `b = saved;` and return `[a, b]`.',
    ],
    referenceSolution: `function swapPair(first, second) {
  let a = first;
  let b = second;
  const saved = a;
  a = b;
  b = saved;
  return [a, b];
}`,
    solutionWalkthrough: [
      'Save `a` temporarily into `const saved` so overwriting `a` does not destroy its initial value.',
      'Copy `b` into `a`, then restore `saved` into `b`, returning `[a, b]`.',
    ],
  },

  // Lesson 19: js-variables/var-legacy-quirks
  {
    id: 'jsv-var-q1',
    topicId: 'js-variables/var-legacy-quirks',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Function Scope vs Block Scope',
    learningObjective: 'Identify why `var` leaks out of `if` and `for` blocks.',
    prompt: 'What is the fundamental scoping difference between legacy `var` and modern `let` / `const`?',
    options: [
      '`var` ignores `{}` blocks (`if`, `for`, `while`) and belongs to the entire enclosing function (or global scope), whereas `let`/`const` stay trapped inside `{}` blocks',
      '`var` only works inside CSS files',
      '`var` cannot hold numbers or objects',
      '`var` prevents reassignment like `const`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Because `var` is function-scoped rather than block-scoped, declarations inside an `if` branch leak out to the whole function.',
      '`var` is standard legacy JS syntax.',
      '`var` holds any value type.',
      '`var` allows both reassignment and redeclaration silently.',
    ],
    explanation: 'Ignoring `{}` blocks was a huge source of unintended overwrites in pre-2015 JavaScript, directly motivating ES2015 `let` and `const`.',
    hints: ['Think about `if (true) { var x = 1; }` followed by reading `x` outside `}`.'],
  },
  {
    id: 'jsv-var-q2',
    topicId: 'js-variables/var-legacy-quirks',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Silent Redeclaration',
    learningObjective: 'Predict `var` silent redeclaration overwrite.',
    prompt: 'What does `console.log(status)` output when `var` is redeclared inside an `if` block?',
    codeSnippet: `function runCheck() {
  var status = "ready";
  if (true) {
    var status = "broken";
  }
  console.log(status);
}
runCheck();`,
    options: ['"broken"', '"ready"', 'SyntaxError: Identifier already declared', 'undefined'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Both `var status` declarations refer to the exact same single variable inside `runCheck()`, so line 4 silently overwrote `"ready"` with `"broken"`.',
      'Had both used `let status`, `"ready"` would have stayed intact outside the `if` block!',
      'Only `let` and `const` forbid same-scope redeclaration.',
      'Value was overwritten to `"broken"`.',
    ],
    executionSequence: [
      '`runCheck()` creates one single `status` variable for the whole function.',
      'Line 2 sets `"ready"`, line 4 overwrites that exact same slot with `"broken"`.',
      'Line 6 logs `"broken"`.',
    ],
    explanation: '`var` permits duplicate declarations in the same scope without error, quietly colliding with earlier code.',
    hints: ['Both `var` lines sit inside the same function (`runCheck`), and `var` ignores `{}`!'],
  },
  {
    id: 'jsv-var-q3',
    topicId: 'js-variables/var-legacy-quirks',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'var Default undefined Before Line',
    learningObjective: 'See how reading `var` above its line yields `undefined` instead of catching mistakes.',
    prompt: 'What prints when reading a `var` variable BEFORE its initialization line?',
    codeSnippet: `console.log(label);
var label = "Header";`,
    options: ['undefined', 'ReferenceError', '"Header"', 'null'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `var` allocates and auto-initializes to `undefined` before line 1 executes, hiding ordering bugs until later (`let` catches this cleanly with a `ReferenceError`!).',
      '`ReferenceError` happens with `let` / `const`, not `var`.',
      'Only the declaration rises, not `"Header"`.',
      '`var` initializes to `undefined`, never `null`.',
    ],
    executionSequence: [
      'Before line 1 runs, `var label` is registered and initialized to `undefined`.',
      'Line 1 logs `undefined`.',
      'Line 2 later assigns `"Header"`.',
    ],
    explanation: 'Silently returning `undefined` when reading variables out of order caused confusing downstream `NaN` / `TypeError` bugs, which is why modern JS uses `let` and `const`.',
    hints: ['What placeholder does `var` hold before its `=` line executes?'],
  },
  {
    id: 'jsv-var-q4',
    topicId: 'js-variables/var-legacy-quirks',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Global Window Pollution',
    learningObjective: 'Recognize top-level `var` attaching properties onto global `window`.',
    prompt: 'In a classic browser `<script>` (not a module), what unintended side effect happens when declaring `var status = "active";` at the top level?',
    options: [
      'It becomes a property on the global `window` object (`window.status`), potentially colliding with built-in browser window properties!',
      'It stays private to that line only',
      'It deletes existing browser cookies',
      'It throws `SyntaxError` immediately',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Top-level classic `var` leaks directly onto `window` (and fun fact: `window.status` historically forced non-string values into `"..."` strings in older browsers!). `let` and `const` never attach onto `window`.',
      'It attaches globally in classic scripts.',
      'Does not touch cookies.',
      'Valid syntax.',
    ],
    explanation: 'Preferring `let`/`const` (and ES modules) stops top-level helpers from polluting or colliding with built-in browser `window` properties.',
    hints: ['Check whether top-level `var` creates properties on `window` vs `let`/`const`.'],
  },
  {
    id: 'jsv-var-q5',
    topicId: 'js-variables/var-legacy-quirks',
    type: 'scenario',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Legacy Code Maintenance',
    learningObjective: 'Know how to read existing `var` safely vs write new modern code.',
    prompt: 'You open an older utility library at work that uses `var` everywhere. When maintaining it, what is the practical takeaway?',
    options: [
      'Understand `var`’s function-scoping rules so you don’t misread old bugs, use `const`/`let` for all new code, and avoid blindly find-and-replacing `var` -> `let` without checking whether outer code read variables declared inside `if`/`for` blocks',
      'Never open any codebase written before 2020',
      'Blindly run Find & Replace `var` -> `const` across the whole project without testing',
      'Switch your new React components to `var` for compatibility',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Blindly replacing `var` with `let` or `const` in old code can crash if downstream lines depended on `var` leaking out of an `if` block—understand first, verify tests, then migrate.',
      'Millions of active repos still have legacy `var` files to maintain safely.',
      'Blind Find & Replace breaks reassignments and outer reads.',
      'New modern code should strictly prefer `const` and `let`.',
    ],
    explanation: 'Knowing WHY `var` behaves differently lets you read legacy files accurately AND refactor safely without blind breaks.',
    hints: ['Remember: old code might accidentally rely on `var` leaking outside a block!'],
  },
];
