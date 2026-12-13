import type { PracticeQuestion } from '@/content/types';

export const jsFlowQuestions: PracticeQuestion[] = [
  // Lesson 40: js-flow/if-else-conditionals
  {
    id: 'jsf-if-q1',
    topicId: 'js-flow/if-else-conditionals',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Else-If Top-Down Exclusivity',
    learningObjective: 'Trace mutually exclusive `if / else if / else` branching.',
    prompt: 'What does `gradeLabel(88)` print when conditions run top-to-bottom?',
    codeSnippet: `function gradeLabel(score) {
  if (score >= 90) {
    return "A";
  } else if (score >= 80) {
    return "B";
  } else if (score >= 70) {
    return "C";
  }
  return "Review";
}
console.log(gradeLabel(88));`,
    options: ['`"B"`', '`"B"` and `"C"`', '`"C"`', '`"Review"`'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! First `score >= 90` fails; then `score >= 80` succeeds for `88` and returns `"B"`—remaining `else if` branches never execute even though `88 >= 70` is also true!',
      'In an `if / else if` chain, at most ONE branch runs.',
      'Only reaches `score >= 70` if `score < 80`.',
      'Matches `>= 80` cleanly.',
    ],
    executionSequence: [
      '`88 >= 90` -> `false`.',
      '`88 >= 80` -> `true` -> immediately executes branch and returns `"B"`.',
    ],
    explanation: 'Order overlapping numeric ranges intentionally (`>= 90` -> `>= 80` -> `>= 70`) because the FIRST matching branch wins and skips all remaining `else if` checks.',
    hints: ['Check from top down: where is the FIRST condition that evaluates true for 88?'],
  },
  {
    id: 'jsf-if-q2',
    topicId: 'js-flow/if-else-conditionals',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Assignment Inside Condition (if (x = 5))',
    learningObjective: 'Catch accidental single `=` inside `if (...)`.',
    prompt: 'Why does `checkStatus("inactive")` always print `"Active user"` here?!',
    codeSnippet: `function checkStatus(status) {
  if (status = "active") {
    return "Active user";
  }
  return "Inactive user";
}`,
    options: [
      'Single `=` **assigned** `"active"` into `status` (returning truthy `"active"`) instead of comparing with `===` (`status === "active"`)',
      'String values cannot be compared inside `if`',
      '`function` rebinds `status` automatically',
      'Missing `else` keyword caused both branches to run',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `=` writes `"active"` into `status` and evaluates to `"active"` (which is truthy!), skipping comparison completely. Always use `===`!',
      'Strings compare cleanly using `===`.',
      'Parameters stay untouched unless assigned with `=`.',
      'The `return` inside `if` exits cleanly when the condition enters.',
    ],
    explanation: 'ESLint catches `no-cond-assign` immediately—whenever every input mysteriously hits the `if` branch, inspect `=` vs `===`!',
    hints: ['Count how many equals signs sit inside `if (status = "active")`!'],
  },
  {
    id: 'jsf-if-q3',
    topicId: 'js-flow/if-else-conditionals',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Order of Specific -> General Conditions',
    learningObjective: 'Fix overlapping `else if` branch order hiding a more specific check.',
    prompt: '`classifyTemp(tempC)` puts `tempC >= 20` BEFORE `tempC >= 35`, so `40` returns `"Warm"` instead of `"Hot"`! Fix the branch order cleanly.',
    codeSnippet: `function classifyTemp(tempC) {
  if (tempC >= 20) {
    return "Warm";
  } else if (tempC >= 35) {
    return "Hot";
  }
  return "Cool";
}`,
    requirements: [
      'Return `"Hot"` when `tempC >= 35`.',
      'Return `"Warm"` when `tempC >= 20 && tempC < 35`.',
      'Return `"Cool"` when `tempC < 20`.',
    ],
    examples: [
      { input: 'classifyTemp(40)', output: '"Hot"' },
      { input: 'classifyTemp(25)', output: '"Warm"' },
      { input: 'classifyTemp(10)', output: '"Cool"' },
    ],
    starterCode: `function classifyTemp(tempC) {
  if (tempC >= 20) {
    return "Warm";
  } else if (tempC >= 35) {
    return "Hot";
  }
  return "Cool";
}`,
    testCases: [
      {
        id: 'tc-temp-hot',
        description: 'Returns Hot for temperatures >= 35 rather than swallowing them in Warm',
        assertionCode: `if (classifyTemp(40) !== "Hot") throw new Error("Expected 'Hot' for 40");`,
      },
      {
        id: 'tc-temp-warm-cool',
        description: 'Returns Warm and Cool cleanly for lower bounds',
        assertionCode: `
if (classifyTemp(25) !== "Warm") throw new Error("Expected 'Warm'");
if (classifyTemp(10) !== "Cool") throw new Error("Expected 'Cool'");`,
      },
    ],
    explanation: 'Put the stricter/higher threshold (`tempC >= 35`) FIRST above `tempC >= 20`, otherwise `40 >= 20` matches early and never reaches line 4.',
    hints: ['Which condition (`>= 35` vs `>= 20`) is stricter? Put the strictest threshold first!'],
    referenceSolution: `function classifyTemp(tempC) {
  if (tempC >= 35) {
    return "Hot";
  } else if (tempC >= 20) {
    return "Warm";
  }
  return "Cool";
}`,
    solutionWalkthrough: [
      'Test highest threshold `tempC >= 35` first so `40` returns `"Hot"`.',
      'Values `< 35` drop safely to `tempC >= 20` (`"Warm"`), and anything `< 20` returns `"Cool"`.',
    ],
  },
  {
    id: 'jsf-if-q4',
    topicId: 'js-flow/if-else-conditionals',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Always Using Curly Braces {}',
    learningObjective: 'Understand why omitting `{}` on multi-line `if` causes indentation bugs.',
    prompt: 'Even though JS allows omitting `{}` for a single statement (`if (ok) run();`), why do teams strongly prefer always writing `{ ... }`?',
    options: [
      'Adding a second indented line below an unbraced `if` runs UNCONDITIONALLY every time, creating subtle misleading indentation bugs',
      'Omitting `{}` crashes browsers with `SyntaxError`',
      'Curly braces double CPU performance',
      '`else` refuses to compile after `{}`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! In `if (false) logA(); logB();`, JavaScript ignores whitespace indentation—`logB()` runs unconditionally! Consistent `{}` braces prevent accidental dangling lines.',
      'Single unbraced statements parse legally, making the indentation bug silent and sneaky.',
      'Braces have zero performance cost.',
      '`if (...) { ... } else { ... }` is standard style.',
    ],
    explanation: 'Consistent `{ ... }` braces around every `if`/`else` block prevent famous "dangling line" bugs (like Apple’s historic `goto fail` TLS bug!).',
    hints: ['Does JavaScript care about visual indentation when braces `{}` are missing?'],
  },
  {
    id: 'jsf-if-q5',
    topicId: 'js-flow/if-else-conditionals',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Separate if vs else if',
    learningObjective: 'Choose multiple independent checks vs mutually exclusive `else if`.',
    prompt: 'You want form validation to collect ALL broken rules (bad email AND short password) into an `errors` list rather than stopping after the first error. Which structure fits?',
    options: [
      'Independent sequential `if (...) { errors.push(...); }` checks (NOT `else if`, which skips checking password once email fails!)',
      'One big `if / else if` chain',
      'Wrapping both in `delete`',
      'Putting both inside `switch(true)`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Use `else if` when choices are mutually exclusive (`grade` = A, B, or C); use independent `if` statements when multiple independent conditions can apply together.',
      '`else if` stops checking subsequent rules after the first failure.',
      'Unrelated.',
      'Switch exits on first match cleanly too—wrong for collecting multiple simultaneous rules.',
    ],
    explanation: 'Match control structure to logic: **exclusive** outcomes -> `if / else if`; **additive independent rules** -> consecutive `if` checks.',
    hints: ['If `else if` skips password check when email fails, can the user see BOTH errors at once?'],
  },

  // Lesson 41: js-flow/switch-statements
  {
    id: 'jsf-sw-q1',
    topicId: 'js-flow/switch-statements',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Missing break Fallthrough Bug',
    learningObjective: 'Trace what happens when `break` is omitted inside `switch`.',
    prompt: 'Notice `case "admin":` forgot `break;` (and does not `return`). What prints when calling `getRole("admin")`?',
    codeSnippet: `function getRole(role) {
  let label = "";
  switch (role) {
    case "admin":
      label = "Full Access";
    case "viewer":
      label = "Read Only";
      break;
    default:
      label = "Guest";
  }
  return label;
}
console.log(getRole("admin"));`,
    options: ['`"Read Only"`', '`"Full Access"`', '`"Guest"`', 'SyntaxError'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! After matching `"admin"` and setting `"Full Access"`, missing `break;` causes **fallthrough** straight into `case "viewer"`, overwriting `label = "Read Only"` before stopping at `break;`!',
      'Without `break` or `return`, execution drops down into the next case unconditionally.',
      '`break;` under `"viewer"` prevented dropping into `default`.',
      'Fallthrough is valid ECMAScript behavior (intentional when grouping cases!).',
    ],
    executionSequence: [
      '`switch` matches `case "admin"` using strict `===` -> sets `label = "Full Access"`.',
      'No `break;` present -> falls directly through into `case "viewer"` body -> overwrites `label = "Read Only"`.',
      'Hits `break;` -> exits `switch` cleanly returning `"Read Only"`.',
    ],
    explanation: 'Always end each non-empty `switch` branch with `break;` or `return`—or prefer an object lookup dictionary (`ROLE_LABELS[role] ?? "Guest"`) for simple key-to-value mappings!',
    hints: ['Follow execution down from line 4 cleanly: where is the first `break;`?'],
  },
  {
    id: 'jsf-sw-q2',
    topicId: 'js-flow/switch-statements',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Strict Comparison Inside switch',
    learningObjective: 'Know `switch` compares using `===` strictly.',
    prompt: 'How does `switch (statusCode)` match against `case 200:` if `statusCode` arrives as the string `"200"`?',
    options: [
      'It drops straight to `default` (fails to match!) because `switch` uses strict `===` (`"200" === 200` is `false`)',
      'It loosely coerces `"200" == 200` and enters `case 200`',
      'It converts `200` to `"200"` automatically',
      'It throws `TypeError` on type mismatch',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `switch` ALWAYS tests cases via strict equality `===`, never loose coercion.',
      'No loose coercion happens in `switch`.',
      'No automatic string conversion occurs.',
      'No error is thrown; it simply checks next case or `default`.',
    ],
    explanation: 'Ensure the value passed into `switch (x)` shares the exact type of your `case` values (`Number(code)` if parsing string codes!).',
    hints: ['Does `switch` use `==` or `===`?'],
  },
  {
    id: 'jsf-sw-q3',
    topicId: 'js-flow/switch-statements',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Grouping Cases Intentionally',
    learningObjective: 'Group multiple matching cases onto one shared handler cleanly.',
    prompt: 'When IS empty fallthrough inside a `switch` statement helpful and idiomatic?',
    options: [
      'When multiple exact values share identical handling: `case "Sat": case "Sun": return "Weekend";`',
      'When forgetting `break` saves typing on unrelated blocks',
      'When matching numeric inequality ranges like `x > 50` (better with `if/else if`)',
      'Never allowed in ES6 modules',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Stacking empty `case` labels intentionally groups multiple discrete inputs onto one shared code block cleanly.',
      'Accidental fallthrough after non-empty code causes bugs.',
      '`if / else if` expresses numeric inequalities (`>=`, `<`) far more clearly than `switch(true)`.',
      'Empty stacked cases are explicitly accepted everywhere cleanly.',
    ],
    explanation: 'Stack empty `case` tags (`case 401: case 403:`) intentionally; never skip `break`/`return` after statements.',
    hints: ['Think Saturday and Sunday sharing one `"Weekend"` label!'],
  },
  {
    id: 'jsf-sw-q4',
    topicId: 'js-flow/switch-statements',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Switch Block Scope Hazard With const/let',
    learningObjective: 'Understand why declaring `const msg` inside two cases without `{}` throws `SyntaxError`!',
    prompt: 'Why does declaring `const msg = ...;` directly inside `case "a":` AND `const msg = ...;` directly inside `case "b":` trigger `SyntaxError: Identifier \'msg\' has already been declared`?',
    options: [
      'Because the entire `switch (...) { ... }` shares ONE block scope unless each `case` wraps its local bindings inside curly braces `{ const msg = ...; }`',
      '`const` does not work anywhere inside functions',
      '`switch` deletes variables between cases',
      'All `case` strings must differ alphabetically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Each `case` is merely a jump label inside the single `switch { ... }` block! Wrap case-local `const`/`let` bindings inside `case "a": { const msg = ...; break; }` whenever two branches share a variable name (or return directly).',
      '`const` works great inside block braces `{}`.',
      'It shares ONE block scope, which is precisely why colliding `const` names clash!',
      'Not alphabetical.',
    ],
    explanation: 'Wrap multi-line `case` branches containing `let`/`const` inside braces (`case "x": { ... break; }`) cleanly!',
    hints: ['How many curly-brace `{ ... }` blocks exist on a standard `switch (v) { case 1: ... case 2: ... }`? Just ONE!'],
  },
  {
    id: 'jsf-sw-q5',
    topicId: 'js-flow/switch-statements',
    type: 'scenario',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Switch vs Lookup Map Object',
    learningObjective: 'Compare verbose `switch` with a clean lookup object / `Map` for simple 1-to-1 mappings.',
    prompt: 'You have 12 status codes mapping directly to short label strings (`200 -> "OK"`, `404 -> "Not Found"`). Which approach is cleanest and avoids `break` boilerplate?',
    options: [
      'A `Map` or frozen lookup object (`const STATUS_LABELS = { 200: "OK", ... }; STATUS_LABELS[code] ?? "Unknown";`)',
      '12 nested ternary `? :` operators',
      '12 `switch` cases omitting `break`',
      'A `for` loop printing strings manually',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Data-driven dictionary objects or `Map`s cleanly replace giant repetitive `switch` statements when every branch simply maps a key to a static value; keep `switch` for branching actions (`dispatch(action.type)` reducers!).',
      'Deep nested ternaries are terrible for 12 choices.',
      'Omitting `break` guarantees fallthrough bugs.',
      'Not needed.',
    ],
    explanation: 'Rule of thumb: 1-to-1 static value mapping -> lookup object / `Map`; multi-step imperative branching -> `switch` or `if/else if`.',
    hints: ['Think data table vs repetitive `case ... break` boilerplate.'],
  },

  // Lesson 42: js-flow/guard-clauses-early-return
  {
    id: 'jsf-guard-q1',
    topicId: 'js-flow/guard-clauses-early-return',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Flattening Nested Pyramids',
    learningObjective: 'Explain why early guard returns beat deeply nested `if/else` pyramids.',
    prompt: 'What problem do **guard clauses** (`if (!user) return null;`) with **early returns** solve inside functions?',
    options: [
      'They handle invalid/edge cases up front and exit early, keeping the happy-path logic flat at minimal indentation instead of buried 5 tabs deep ("pyramid of doom")',
      'They eliminate the `function` keyword completely',
      'They make code run inside loops twice as fast automatically',
      'They convert synchronous functions into Promises',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Failing fast at the top (`if (!valid) return ...;`) means readers don’t have to juggle 4 nested open `else` conditions in short-term memory down at line 45.',
      'Functions still declare cleanly.',
      'Focuses on human readability, reduced nesting, and fewer forgotten `else` bugs.',
      'Unrelated to async.',
    ],
    explanation: 'Guard clauses answer "what stops us from continuing?" at the top of a function cleanly before running main logic.',
    hints: ['Contrast 4 nested `if { if { if { ... } } }` blocks with flat top-level early `return` checks.'],
  },
  {
    id: 'jsf-guard-q2',
    topicId: 'js-flow/guard-clauses-early-return',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Refactor Nested Else Chain to Guard Clauses',
    learningObjective: 'Convert nested checks into flat guard clauses cleanly.',
    prompt: 'Rewrite `canDownload(user)` flatly using early guard `return` clauses (handling `null` user, `!user.isActive`, and `!user.hasLicense` cleanly without deep nesting).',
    codeSnippet: `function canDownload(user) {
  if (user) {
    if (user.isActive) {
      if (user.hasLicense) {
        return true;
      }
    }
  }
  return false;
}`,
    requirements: [
      'Use flat early return guards checking invalid conditions up front (`if (!user) return false;`, etc.).',
      'Preserve exact behavior (`true` ONLY when `user` is non-null AND `isActive` AND `hasLicense`, else `false`).',
    ],
    examples: [
      { input: 'canDownload({ isActive: true, hasLicense: true })', output: 'true' },
      { input: 'canDownload(null)', output: 'false' },
    ],
    starterCode: `function canDownload(user) {
  // Replace pyramid nesting with flat guard clauses (return false early!):
  return false;
}`,
    testCases: [
      {
        id: 'tc-guard-ok',
        description: 'Returns true only when all conditions pass',
        assertionCode: `if (canDownload({ isActive: true, hasLicense: true }) !== true) throw new Error("Expected true");`,
      },
      {
        id: 'tc-guard-fail',
        description: 'Handles null, inactive, and missing license cleanly',
        assertionCode: `
if (canDownload(null) !== false) throw new Error("Expected false for null");
if (canDownload({ isActive: false, hasLicense: true }) !== false) throw new Error("Expected false for inactive");
if (canDownload({ isActive: true, hasLicense: false }) !== false) throw new Error("Expected false for unlicensed");`,
      },
    ],
    explanation: 'Checking `if (!user) return false; if (!user.isActive) return false; return Boolean(user.hasLicense);` keeps indentation at level 1 and never triggers null crashes.',
    hints: ['Invert each prerequisite check up front to return `false` immediately!'],
    referenceSolution: `function canDownload(user) {
  if (!user) return false;
  if (!user.isActive) return false;
  if (!user.hasLicense) return false;
  return true;
}`,
    solutionWalkthrough: [
      'Guard missing `user` first so checking `.isActive` below can never throw.',
      'Check `!user.isActive` and `!user.hasLicense` flatly, returning `true` cleanly once every prerequisite passes.',
    ],
  },
  {
    id: 'jsf-guard-q3',
    topicId: 'js-flow/guard-clauses-early-return',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Early Return Halts Function Execution',
    learningObjective: 'Verify lines below an executed `return` never run.',
    prompt: 'What does `processOrder(0)` log when line 2 returns early?',
    codeSnippet: `function processOrder(qty) {
  if (qty <= 0) return "Skipped";
  console.log("Charging card...");
  return "Done";
}
console.log(processOrder(0));`,
    options: [
      '`"Skipped"` ONLY (`"Charging card..."` never runs!)',
      '`"Charging card..."` then `"Skipped"`',
      '`"Charging card..."` then `"Done"`',
      'Nothing logs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! The moment `return` runs on line 2, `processOrder` pops immediately and hands `"Skipped"` back to the caller—lines 3–4 never execute!',
      'Execution leaves the function right at `return`.',
      'Because `0 <= 0` is true, line 2 returned immediately.',
      'Outer `console.log(processOrder(0))` prints `"Skipped"`.',
    ],
    executionSequence: [
      '`processOrder(0)` tests `0 <= 0` -> `true`.',
      'Executes `return "Skipped"`, exiting `processOrder` immediately without running line 3.',
    ],
    explanation: 'Remember why we do NOT even need an `else` after `if (...) return ...;`: because `return` guarantees lines below are unreachable for that branch!',
    hints: ['Does execution continue down to line 3 after hitting `return "Skipped"` on line 2?'],
  },
  {
    id: 'jsf-guard-q4',
    topicId: 'js-flow/guard-clauses-early-return',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Redundant Else After Return',
    learningObjective: 'Eliminate redundant `else` blocks right after early `return`.',
    prompt: 'When an `if` branch already ends with `return ...;` (or `throw ...;`), what improves readability cleanly for the normal path afterward?',
    options: [
      'Omit the `else` keyword completely and keep the normal happy path flat inside the function body',
      'Keep wrapping inside `else { ... }` nested deeper',
      'Wrap the entire function in `try/catch`',
      'Add a `break;` after `return`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Because `return` exits immediately, wrapping the rest of the function inside `else { ... }` adds extra indentation with zero behavioral difference (`no-else-return` lint rule!).',
      'Redundant nesting makes multi-guard functions harder to read.',
      'Not needed for normal validation guards.',
      '`break` is invalid outside loops/`switch` and unreachable after `return`.',
    ],
    explanation: 'Pattern: guard invalid inputs with `if (bad) return ...;`, then proceed directly with flat un-nested code below!',
    hints: ['If the `if` branch already returned, can execution ever enter the rest of the function in that case?'],
  },
  {
    id: 'jsf-guard-q5',
    topicId: 'js-flow/guard-clauses-early-return',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Input Validation Ordering',
    learningObjective: 'Check `null`/`type` BEFORE reading properties inside guard chains.',
    prompt: 'Which guard order is SAFE when `email` could arrive as `null` or `""`?',
    options: [
      '`if (typeof email !== "string") return false; if (!email.includes("@")) return false;`',
      '`if (!email.includes("@")) return false; if (typeof email !== "string") return false;`',
      '`if (email.trim() === "") return false;` (when `email` can be `null`!)',
      'Order between guards never matters',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Always place the type / non-null guard FIRST before invoking string/array methods like `.includes()` or `.trim()`.',
      'Calling `null.includes("@")` throws `TypeError` BEFORE reaching the type check!',
      'Calling `null.trim()` immediately crashes with `TypeError`.',
      'Guard order critically avoids `TypeError` crashes!',
    ],
    explanation: 'Put existence & type guards FIRST (`!x` / `typeof x !== "string"`), then format/domain checks second (`.trim()`, `.includes()`).',
    hints: ['What happens if `null.trim()` runs BEFORE `typeof email !== "string"`?'],
  },

  // Lesson 43: js-flow/for-loop
  {
    id: 'jsf-for-q1',
    topicId: 'js-flow/for-loop',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'For Loop Execution Parts',
    learningObjective: 'Trace `(init; condition; step)` execution sequence step-by-step.',
    prompt: 'What does this `for` loop print?',
    codeSnippet: `let sum = 0;
for (let i = 1; i <= 4; i += 1) {
  sum += i;
}
console.log(sum);`,
    options: ['10', '6', '4', '15'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Because condition is `i <= 4`, iterations run for `i = 1`, `2`, `3`, and `4`: `1 + 2 + 3 + 4 = 10`!',
      '`i < 4` would stop after `3` (`6`); `i <= 4` includes `4` (`10`).',
      'It sums all four turns (`1+2+3+4`).',
      '`5` fails `i <= 4`, stopping loop before adding `5`.',
    ],
    executionSequence: [
      'Init `let i = 1` runs ONCE.',
      'Check `1 <= 4` -> add `1` -> step `i = 2`.',
      'Repeats for `2` (`sum=3`), `3` (`sum=6`), `4` (`sum=10`) -> step `i = 5`.',
      '`5 <= 4` fails -> loop exits cleanly; logs `10`.',
    ],
    explanation: 'In every `for (init; cond; update)`: **init** runs ONCE at the start; **cond** checks BEFORE EVERY iteration; **update** runs AFTER the body before the next check.',
    hints: ['Check `<= 4` (inclusive) vs `< 4`: what numbers does `i` take?'],
  },
  {
    id: 'jsf-for-q2',
    topicId: 'js-flow/for-loop',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Off-by-One <= arr.length Trap',
    learningObjective: 'Spot why `i <= arr.length` reads past the last array index returning `undefined`.',
    prompt: 'Why does adding `total += prices[i]` produce `NaN` (!?!) on this loop?',
    codeSnippet: `const prices = [100, 200, 300];
let total = 0;
for (let i = 0; i <= prices.length; i += 1) {
  total += prices[i];
}
console.log(total); // NaN!`,
    options: [
      '`prices.length` is `3`, valid indexes are `0, 1, 2`; using `<=` runs an extra pass `i = 3` where `prices[3]` is `undefined`, turning `600 + undefined` into `NaN`! Use `i < prices.length`',
      '`prices` needs `prices[1]` to start',
      '`total` must start at `null`',
      '`for` loops cannot sum arrays',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Zero-indexed arrays of length `N` occupy indexes `0 .. N - 1`. Always loop `for (let i = 0; i < arr.length; i += 1)` (strictly `<`, NEVER `<=`!).',
      'Arrays start cleanly at index `0`.',
      'Numeric accumulators start at `0`.',
      'Loops sum arrays cleanly once bounds use `< arr.length`.',
    ],
    explanation: 'Memorize standard array indexing: `let i = 0; i < arr.length; i += 1`—zero-indexed from `0` strictly `< length`!',
    hints: ['What is `prices[3]` on a 3-element array `[100, 200, 300]`, and what is `600 + undefined`?'],
  },
  {
    id: 'jsf-for-q3',
    topicId: 'js-flow/for-loop',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Order of Loop Step Evaluation',
    learningObjective: 'Know WHEN `update` runs inside `for (init; cond; update)`.',
    prompt: 'When does the step expression (`i += 1`) execute during a `for` loop?',
    options: [
      'AFTER the loop body finishes each turn, right BEFORE re-evaluating the loop condition',
      'BEFORE the very first iteration runs',
      'Only once after the entire loop finishes',
      'At a random point mid-body',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Init -> Check Cond -> Body -> Update -> Check Cond -> Body -> Update ... Notice on iteration 1, `i` STILL equals its initial `0` inside the body before `Update` bumps it to `1`!',
      'First turn runs directly with the initial value from `init` before any `update`.',
      'Runs after EVERY iteration body (unless `break`/`return` exits early!).',
      'Strictly deterministic after body execution.',
    ],
    explanation: 'Even if a turn hits `continue`, the `update` (`i += 1`) still executes cleanly before checking the next condition!',
    hints: ['Trace step 0: if `i = 0` incremented BEFORE the body ran, index `0` would be skipped!'],
  },
  {
    id: 'jsf-for-q4',
    topicId: 'js-flow/for-loop',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Fixing Reverse Loop Bounds',
    learningObjective: 'Fix a backward `for` loop that stops early or reads undefined.',
    prompt: 'Fix `reverseWord(text)` so it loops backwards cleanly from the last character (`text.length - 1`) down to `0` inclusive (`i >= 0`), returning `"olleh"` for `"hello"`.',
    codeSnippet: `function reverseWord(text) {
  let out = "";
  for (let i = text.length; i > 0; i -= 1) {
    out += text[i];
  }
  return out;
}`,
    requirements: [
      'Start at `text.length - 1` (last index, not `text.length` which is `undefined`!).',
      'Stop only when `i < 0` (`i >= 0`) so index `0` is included.',
    ],
    examples: [
      { input: 'reverseWord("hello")', output: '"olleh"' },
      { input: 'reverseWord("a")', output: '"a"' },
    ],
    starterCode: `function reverseWord(text) {
  let out = "";
  for (let i = text.length; i > 0; i -= 1) {
    out += text[i];
  }
  return out;
}`,
    testCases: [
      {
        id: 'tc-rev-hello',
        description: 'Reverses multi-character word accurately without undefined or dropped first char',
        assertionCode: `if (reverseWord("hello") !== "olleh") throw new Error("Expected 'olleh', got " + reverseWord("hello"));`,
      },
      {
        id: 'tc-rev-single',
        description: 'Handles single character and empty strings cleanly',
        assertionCode: `
if (reverseWord("a") !== "a") throw new Error("Expected 'a'");
if (reverseWord("") !== "") throw new Error("Expected ''");`,
      },
    ],
    explanation: 'Both ends had off-by-one bugs: start at `text.length - 1` (not `text.length` -> `"undefined"`) and continue while `i >= 0` (so index `0` is included!).',
    hints: [
      'Change start `let i = text.length - 1`.',
      'Change stop condition to `i >= 0` so index `0` is included.',
    ],
    referenceSolution: `function reverseWord(text) {
  let out = "";
  for (let i = text.length - 1; i >= 0; i -= 1) {
    out += text[i];
  }
  return out;
}`,
    solutionWalkthrough: [
      'Initialize index at the valid final index `text.length - 1`.',
      'Decrement down through `0` (`i >= 0`), appending `text[i]` on each step.',
    ],
  },
  {
    id: 'jsf-for-q5',
    topicId: 'js-flow/for-loop',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Filtering Numbers With a Basic For Loop',
    learningObjective: 'Count and collect matching array items using a `for` loop before HOFs.',
    prompt: 'Write `countAbove(nums, threshold)` using a `for` loop that counts how many numbers in `nums` are strictly greater than `threshold`. Return `0` on empty arrays.',
    requirements: [
      'Return total integer count where `nums[i] > threshold`.',
      'Do not modify `nums`.',
    ],
    examples: [
      { input: 'countAbove([10, 50, 25, 80], 30)', output: '2' },
      { input: 'countAbove([], 10)', output: '0' },
    ],
    starterCode: `function countAbove(nums, threshold) {
  let count = 0;
  // Loop from 0 while i < nums.length and increment count when nums[i] > threshold
  return count;
}`,
    testCases: [
      {
        id: 'tc-cnt-above',
        description: 'Counts strictly greater entries accurately',
        assertionCode: `if (countAbove([10, 50, 30, 80], 30) !== 2) throw new Error("Expected 2 (30 is not strictly > 30)");`,
      },
      {
        id: 'tc-cnt-empty',
        description: 'Returns 0 on empty array',
        assertionCode: `if (countAbove([], 5) !== 0) throw new Error("Expected 0");`,
      },
    ],
    explanation: 'Accumulating matches with `let count = 0` inside `for (let i = 0; i < nums.length; i += 1)` is a foundational loop pattern.',
    hints: ['Check `if (nums[i] > threshold) { count += 1; }` inside the loop body.'],
    referenceSolution: `function countAbove(nums, threshold) {
  let count = 0;
  for (let i = 0; i < nums.length; i += 1) {
    if (nums[i] > threshold) {
      count += 1;
    }
  }
  return count;
}`,
    solutionWalkthrough: [
      'Initialize accumulator `count = 0`.',
      'Visit indexes `0 .. nums.length - 1` cleanly and increment `count` whenever `nums[i] > threshold`.',
    ],
  },

  // Lesson 44: js-flow/while-do-while
  {
    id: 'jsf-wh-q1',
    topicId: 'js-flow/while-do-while',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'for vs while Use Cases',
    learningObjective: 'Know when `while` fits better than `for`.',
    prompt: 'When is a `while` loop usually clearer than a standard counting `for` loop?',
    options: [
      'When you do NOT know ahead of time how many turns it will take—only the condition to keep going (e.g., halving a number until `< 1`, walking linked nodes `while (node)`, retrying until valid input)',
      'Whenever iterating `0` to `10` over an array with a counter',
      'Because `for` loops cannot stop early',
      'Only inside HTML `<style>` tags',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `for` shines when iteration count or range (`0..arr.length`) is explicit; `while` shines for condition-driven progress (`while (current !== null)`).',
      'Counting loops read more cleanly inside `for (...)` so init/check/step sit on one line!',
      'Both loops support `break` cleanly.',
      'Loops are JavaScript statements.',
    ],
    explanation: 'Use `for` when counting/iterating known collections (`for (let i = ...)` or `for...of`); use `while` when repeating until a condition settles.',
    hints: ['Think known step count/array vs unknown number of steps until target state arrives.'],
  },
  {
    id: 'jsf-wh-q2',
    topicId: 'js-flow/while-do-while',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'do...while Guaranteed First Pass',
    learningObjective: 'Contrast `while` (0+ runs) with `do...while` (at least 1 run).',
    prompt: 'What does this code print when `limit` starts already failing the condition (`limit = 0`)?',
    codeSnippet: `let runs = 0;
let limit = 0;
do {
  runs += 1;
} while (runs < limit);
console.log(runs);`,
    options: ['1', '0', '2', 'Infinite loop'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! A `do...while` loop executes its body FIRST, THEN checks `while (runs < limit)` (`1 < 0` -> `false`), so it ALWAYS runs at least once (`1`!).',
      '`0` would happen with a regular `while (runs < limit) { runs += 1; }` loop.',
      'Condition `1 < 0` fails immediately after pass 1.',
      'Stops cleanly after pass 1.',
    ],
    executionSequence: [
      'Enters `do` block unconditionally -> `runs` becomes `1`.',
      'Checks `1 < 0` -> `false` -> exits cleanly.',
      'Logs `1`.',
    ],
    explanation: '`while` checks BEFORE running (0 or more runs); `do...while` checks AFTER running (1 or more runs—ideal for menus or prompt-until-valid flows!).',
    hints: ['Where is the condition checked in `do { ... } while (cond);`? At the bottom!'],
  },
  {
    id: 'jsf-wh-q3',
    topicId: 'js-flow/while-do-while',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Missing State Update Causes Infinite Loop',
    learningObjective: 'Spot why omitting counter/state modification inside `while` freezes tabs.',
    prompt: 'Running this `countdown(3)` freezes the JavaScript worker tab completely. Why?',
    codeSnippet: `function countdown(n) {
  while (n > 0) {
    console.log(n);
  }
}`,
    options: [
      'Nothing inside the `while` body updates `n` (`n -= 1` is missing!), so `n > 0` stays `true` forever!',
      '`while` loops require `let` inside the parentheses',
      '`console.log` resets `n` back to `3`',
      '`3 > 0` throws `RangeError`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Every `while` loop MUST modify the tested state along every non-exiting path toward making the condition `false` (here adding `n -= 1;`).',
      'You only put the boolean condition inside `while (...)`.',
      '`console.log` is read-only on `n`.',
      'No error—just endless logging until runtime timeout/freeze.',
    ],
    explanation: 'Because JavaScript runs single-threaded per tab, an infinite `while` loop locks the Call Stack completely so clicks and UI paints freeze!',
    hints: ['Check how `n` changes inside `while (n > 0)`. It never shrinks!'],
  },
  {
    id: 'jsf-wh-q4',
    topicId: 'js-flow/while-do-while',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Halving Loop Trace',
    learningObjective: 'Trace logarithmic division inside a `while` loop cleanly.',
    prompt: 'How many times does `steps` increment here?',
    codeSnippet: `let size = 32;
let steps = 0;
while (size > 1) {
  size = size / 2;
  steps += 1;
}
console.log(steps);`,
    options: ['5', '4', '6', '16'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `32 -> 16 (1) -> 8 (2) -> 4 (3) -> 2 (4) -> 1 (5)`. At `1`, `1 > 1` is `false` and the loop stops cleanly!',
      'At step 4, `size` is `2` (`2 > 1` still runs once more!).',
      'Does not enter when `size === 1`.',
      'Not subtracting 2—dividing by 2 halves rapidly.',
    ],
    executionSequence: [
      '32 -> 16 (steps=1) -> 8 (2) -> 4 (3) -> 2 (4) -> 1 (5).',
      'Condition `1 > 1` evaluates `false` -> exits logging `5`.',
    ],
    explanation: 'Notice `for` wouldn’t improve readability over `while (size > 1)` here—halving `size` inside the body reads super naturally!',
    hints: ['List `size` values step by step: 32, 16, 8, ... stopping when `size <= 1`.'],
  },
  {
    id: 'jsf-wh-q5',
    topicId: 'js-flow/while-do-while',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Missing Semicolon? Wait: Syntax of do-while',
    learningObjective: 'Recognize clean `do { ... } while (cond);` syntax.',
    prompt: 'In `do { x -= 1; } while (x > 0);`, which rule matters if you accidentally write `while (x > 0); { ... }` on a normal `while` loop?',
    options: [
      'A stray `;` right after `while (x > 0);` turns the loop into an empty infinite no-op before `{ ... }` ever runs!',
      '`do...while` requires NO condition',
      'Semicolons are illegal at the end of `do { ... } while (...);`',
      '`while` cannot compare numbers with `>`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Placing `;` directly after `while (cond); { body }` makes JS spin forever executing an empty `;` statement while `{ body }` sits stranded outside!',
      '`do...while` always checks `while (cond)` at the bottom.',
      'A trailing `;` at the end of `do ... while (cond);` IS normal and clean.',
      'Works with any expression.',
    ],
    explanation: 'Watch closely never to type `;` directly after `if (c);`, `for (...);`, or `while (c);`!',
    hints: ['Look closely at `while (x > 0);` vs `while (x > 0) { ... }`.'],
  },

  // Lesson 45: js-flow/for-of-and-for-in
  {
    id: 'jsf-forin-q1',
    topicId: 'js-flow/for-of-and-for-in',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'for...of vs for...in',
    learningObjective: 'Distinguish iterating VALUES (`for...of`) from iterating KEYS (`for...in`).',
    prompt: 'What is the clearest rule separating **`for...of`** from **`for...in`** in JavaScript?',
    options: [
      '**`for...of`** loops directly over **values** of iterables (`Array`, `String`, `Set`, `Map`), whereas **`for...in`** loops over enumerable **string property keys** (mainly objects, watch prototype keys!)',
      'They both iterate Array values identically',
      '`for...in` works strictly faster on Arrays than `for...of`',
      '`for...of` works on plain `{ a: 1 }` objects directly without `Object.entries()`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Think **"oF = values oF an iterable"** (`for (const item of arr)`), and avoid `for...in` on Arrays altogether (it iterates string indexes `"0"`, `"1"` AND any custom properties or inherited keys!).',
      'On `["a", "b"]`, `for...of` gives `"a", "b"` while `for...in` gives `"0", "1"`!',
      'Using `for...in` on Arrays is an anti-pattern—slower and hazardous.',
      'Plain `{}` objects are NOT directly iterable by `for...of`: pair `for (const [k, v] of Object.entries(obj))` instead!',
    ],
    explanation: 'Prefer `for...of` for arrays/strings/sets/maps, and `for (const [key, val] of Object.entries(obj))` (or `Object.keys(obj)`) for plain objects!',
    hints: ['Memory hook: `for...oF` = elements **of** a collection; `for...iN` = property **names** inside an object.'],
  },
  {
    id: 'jsf-forin-q2',
    topicId: 'js-flow/for-of-and-for-in',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'for...in Array Index Strings Pitfall',
    learningObjective: 'Observe `for...in` yielding string indexes `"0"`, `"1"` on Arrays.',
    prompt: 'What does this accidental `for...in` loop over an Array print?',
    codeSnippet: `const nums = [10, 20];
let out = "";
for (const x in nums) {
  out += x + ":" + typeof x + " ";
}
console.log(out.trim());`,
    options: [
      '`0:string 1:string`',
      '`10:number 20:number`',
      '`0:number 1:number`',
      'TypeError: nums is not iterable',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `for...in` visits property keys (`"0"`, `"1"`)—which in ECMAScript objects are ALWAYS strings! So writing `x + 1` produces `"01"` instead of numeric `1`!',
      'Only `for...of` yields `10` and `20`.',
      'Object property keys emitted by `for...in` are strings, never numbers!',
      'Arrays ARE objects so `for...in` runs (badly!), unlike `for...of` on `{}`.',
    ],
    executionSequence: [
      '`for (const x in nums)` visits own enumerable keys `"0"` and `"1"`.',
      '`typeof x` is `"string"` on both steps.',
    ],
    explanation: 'Never use `for...in` on an Array: use `for (const val of nums)` for values or `for (let i = 0; i < nums.length; i += 1)` when needing numeric index `i`!',
    hints: ['Object property keys in JS are strings (`"0"`, `"1"`), not element values!'],
  },
  {
    id: 'jsf-forin-q3',
    topicId: 'js-flow/for-of-and-for-in',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Plain Object with for...of Error',
    learningObjective: 'Fix `TypeError: obj is not iterable` when using `for...of` on `{}`.',
    prompt: 'Running `for (const entry of settings)` throws `TypeError: settings is not iterable`. How should you iterate a plain object cleanly with `for...of`?',
    codeSnippet: `const settings = { theme: "dark", zoom: 110 };
for (const entry of settings) {
  console.log(entry);
}`,
    options: [
      'Iterate `Object.entries(settings)` (`for (const [key, value] of Object.entries(settings))`), or `Object.keys()` / `Object.values()`',
      'Change `const` to `var`',
      'Wrap `{}` in extra braces `{{ ... }}`',
      'Use `settings.forEach()` directly on `{}`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Plain objects `{}` intentionally do not implement `[Symbol.iterator]`. Calling `Object.entries(obj)`, `Object.keys(obj)`, or `Object.values(obj)` returns a clean own-property Array ready for `for...of` without prototype leaks!',
      'Declaration keyword is unrelated.',
      'Invalid syntax.',
      'Plain `{}` objects do NOT have a `.forEach()` method!',
    ],
    explanation: '`for (const [k, v] of Object.entries(obj))` gives you clean `for...of` readability PLUS automatic own-key safety (skipping prototype chain properties!).',
    hints: ['Plain `{}` objects are not iterable, yet what built-in `Object.*` method returns an array of `[key, value]` pairs?'],
  },
  {
    id: 'jsf-forin-q4',
    topicId: 'js-flow/for-of-and-for-in',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'easy',
    conceptTag: 'Prototype Walk Inside for...in',
    learningObjective: 'Know why `for...in` pulls in inherited prototype keys unless filtered.',
    prompt: 'What extra risk does `for (const key in childObj)` carry when an object inherits enumerable defaults via its `[[Prototype]]`?',
    options: [
      '`for...in` walks up the prototype chain and iterates inherited enumerable keys too unless guarded with `Object.hasOwn(childObj, key)`',
      '`for...in` stops before visiting index 0',
      '`for...in` turns every inherited method into `null`',
      '`for...in` refuses string properties',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Unlike `Object.keys()` and `Object.entries()` (which inspect ONLY own enumerable keys!), `for...in` walks inherited prototype properties too.',
      '`for...in` iterates own AND inherited enumerable string keys.',
      'Never mutates methods.',
      'All `for...in` keys are strings (not Symbols).',
    ],
    explanation: 'Because `Object.keys()` and `Object.entries()` skip inherited prototype properties cleanly, modern code mostly replaces `for...in` with `for...of Object.entries(obj)`.',
    hints: ['Compare what `Object.keys(obj)` checks (own only) vs `for...in` (own + prototype chain).'],
  },
  {
    id: 'jsf-forin-q5',
    topicId: 'js-flow/for-of-and-for-in',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Iterating Strings With for...of',
    learningObjective: 'Know `for...of` works cleanly on text strings character by character.',
    prompt: 'What does this `for...of` loop collect from `"Hi!"`?',
    codeSnippet: `const chars = [];
for (const ch of "Hi!") {
  chars.push(ch);
}
console.log(chars.join("-"));`,
    options: ['`"H-i-!"`', '`"0-1-2"`', '`TypeError`', '`""`'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Strings are built-in iterables, so `for...of` yields each character cleanly (and even handles surrogate emoji pairs better than raw indexing!).',
      '`"0-1-2"` would come from `for...in`.',
      'Strings support `for...of` natively.',
      'Yields all 3 characters.',
    ],
    executionSequence: [
      '`for...of` pulls `"H"`, `"i"`, `"!"` cleanly into `chars`.',
      '`chars.join("-")` outputs `"H-i-!"`.',
    ],
    explanation: '`for...of` iterates Arrays, Strings, `Set`s, `Map`s, and NodeLists seamlessly without index arithmetic.',
    hints: ['Strings ARE iterables (`for...of` gives values/characters, NOT index strings).'],
  },

  // Lesson 46: js-flow/break-continue-infinite-loops
  {
    id: 'jsf-brk-q1',
    topicId: 'js-flow/break-continue-infinite-loops',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'break vs continue Behavior',
    learningObjective: 'Contrast stopping the whole loop (`break`) with skipping one turn (`continue`).',
    prompt: 'What does `collected` contain when this loop skips `2` with `continue` and stops at `4` with `break`?',
    codeSnippet: `const collected = [];
for (let i = 1; i <= 5; i += 1) {
  if (i === 2) continue;
  if (i === 4) break;
  collected.push(i);
}
console.log(collected);`,
    options: ['`[1, 3]`', '`[1, 2, 3]`', '`[1, 3, 5]`', '`[1]`'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! `i = 1` pushes `1`. `i = 2` hits `continue` (jumps straight to `i += 1`, skipping `push(2)`!). `i = 3` pushes `3`. `i = 4` hits `break` (exits entire loop immediately!).',
      '`i === 2` skipped `.push(2)`.',
      '`break` on `4` terminated the loop completely before `5` ever ran.',
      '`i === 3` passed both guards and pushed `3`.',
    ],
    executionSequence: [
      'i=1 -> pushes 1.',
      'i=2 -> `continue` jumps straight to update `i += 1` (`i = 3`).',
      'i=3 -> pushes 3.',
      'i=4 -> `break` exits loop permanently.',
    ],
    explanation: '`continue` skips ONLY the rest of the current iteration body; `break` exits the enclosing loop immediately.',
    hints: ['Trace 1, 2, 3, 4 carefully: which skips one turn vs quits the whole loop?'],
  },
  {
    id: 'jsf-brk-q2',
    topicId: 'js-flow/break-continue-infinite-loops',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'forEach Cannot break/continue Trap',
    learningObjective: 'Know why `break` fails inside `.forEach()` and `return` acts like `continue` instead!',
    prompt: 'Why does writing `break;` inside `[1, 2, 3].forEach((n) => { if (n === 2) break; })` fail, AND writing `return;` inside `.forEach()` fail to stop visiting `3`?!',
    codeSnippet: `const seen = [];
[1, 2, 3].forEach((n) => {
  if (n === 2) return; // Acts like continue, NOT break!
  seen.push(n);
});`,
    options: [
      '`.forEach()` runs a callback function per item (`break` triggers `SyntaxError`, and `return` only exits that single callback turn—loop keeps going to `3`!). Use `for...of` or `.find()`/`.some()` to break early',
      '`.forEach` checks `return` and stops after `1`',
      'Arrays with numbers ignore `return`',
      '`break` works inside `.forEach` only in Strict Mode',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Inside `.forEach()`, `break` is a `SyntaxError` because callbacks are function boundaries, and `return` behaves like `continue` rather than stopping the loop. Switch to `for...of` when breaking early!',
      'Notice `[1, 3]` is seen because `.forEach()` still calls the callback for `3`!',
      'Not specific to numbers.',
      '`break` never crosses function boundaries anywhere.',
    ],
    explanation: 'Never reach for `.forEach()` when you need early exit—use `for (const x of arr)` with `break`, or `.find()`/`.some()`.',
    hints: ['`.forEach` invokes a separate function call on each array item—what does `return` inside one callback do?'],
  },
  {
    id: 'jsf-brk-q3',
    topicId: 'js-flow/break-continue-infinite-loops',
    type: 'find-bug',
    mode: 'diagnosis',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'Continue Before Update Infinite while Loop',
    learningObjective: 'Catch infinite `while` loop triggered when `continue` skips `i += 1`.',
    prompt: 'This `while` loop freezes forever once `i` hits `2`! Why didn’t the `for` version freeze?',
    codeSnippet: `let i = 0;
while (i < 5) {
  if (i === 2) continue;
  i += 1;
}`,
    options: [
      'Inside `while`, hitting `continue` jumps back to `while (i < 5)` BEFORE reaching `i += 1` below it, leaving `i === 2` forever! (`for` loops run their step clause even after `continue`)',
      '`while` forbids `continue` keyword completely',
      '`i === 2` runs twice per tick',
      '`< 5` wraps negative automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Notice why `for (let i = 0; i < 5; i += 1)` is safer with `continue`: a `for` loop ALWAYS runs `i += 1` when `continue` jumps, whereas `while` skips everything below `continue`!',
      '`continue` is valid in `while`, just update state BEFORE `continue` (or use `for`).',
      'Gets stuck infinitely at `i === 2`.',
      'Never wraps.',
    ],
    explanation: 'Rule for `while` + `continue`: advance the loop variable (`i += 1`) BEFORE hitting `continue`, or prefer a `for` loop!',
    hints: ['Where does `i += 1` sit relative to `if (i === 2) continue;`?'],
  },
  {
    id: 'jsf-brk-q4',
    topicId: 'js-flow/break-continue-infinite-loops',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'Breaking Outer Nested Loop Cleanly',
    learningObjective: 'Know labeled `break outer;` vs clean extracted helper `return`.',
    prompt: 'You have nested loops searching a 2D grid (`row` x `col`) for a target cell. Writing `break;` inside the inner loop exits ONLY the inner loop. What are the two clean ways to stop BOTH loops immediately?',
    options: [
      'Extract the search into a small helper function using **`return`** (cleanest!), OR label the outer loop (`outer: for (...) { for (...) { break outer; } }`)',
      'Write `break break;` twice on one line',
      'Set `col = -999` and keep looping',
      'Use `continue` twice',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Extracting `findTarget(grid)` and calling `return cell;` exits both nested loops cleanly with zero mental jump tracing; labeled `break outer:` also works natively when kept inside one function.',
      'Invalid syntax (`break break;` fails parsing).',
      'Fragile and obscures intent.',
      '`continue` skips turns rather than stopping.',
    ],
    explanation: 'Function `return` is almost always cleaner than labeled `break`, though labeled `break` belongs to standard ECMAScript when refactoring isn’t practical.',
    hints: ['Think extracted helper + `return`, plus ECMAScript loop labels!'],
  },
  {
    id: 'jsf-brk-q5',
    topicId: 'js-flow/break-continue-infinite-loops',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'Floating-Point Exact Equality Loop Trap',
    learningObjective: 'Spot why `for (let x = 0; x !== 1; x += 0.1)` can loop endlessly!',
    prompt: 'Why is checking exact float equality `while (x !== 1.0)` dangerous when stepping `x += 0.1`?',
    options: [
      'Because IEEE-754 rounding (`0.1 + 0.1 + ...` = `0.9999999999999999` then `1.0999999999999999`) skips exact `1.0`, causing an infinite loop! Always use `<` or `<=` bounds or integer steps (`i = 0; i < 10`)',
      'JavaScript cannot add `0.1` inside loops',
      '`!==` works only on strings',
      '`+=` turns floats into strings automatically',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Correct! Never use exact `!==` stop checks with decimal steps (`0.1`, `0.2`); loop integer counts (`for (let i = 0; i < 10; i += 1)`) or `< 1.0`.',
      'Floats add normally with IEEE-754 drift.',
      '`!==` works on any value.',
      'Keeps numeric type.',
    ],
    explanation: 'Defensive loop habit: loop integer counters (`0 .. 10`) and derive fractional steps cleanly (`i / 10`), and check `<=` / `<` instead of exact `!==`!',
    hints: ['Remember `0.1 + 0.2 !== 0.3` from IEEE-754 floats!'],
  },
];
