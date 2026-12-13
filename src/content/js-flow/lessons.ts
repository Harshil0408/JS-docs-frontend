import type { TopicContentBundle } from '@/content/types';
import { jsFlowQuestions } from '@/content/js-flow/questions';

export const JS_FLOW_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-flow/if-else-conditionals',
    guide: {
      sectionHeadings: {
        intro: 'Making Clear Decisions in Code With `if`, `else if` & `else`',
        internals: 'Branch Exclusivity, Ordering Thresholds & Curly-Brace Safety',
      },
      officialDefinition: {
        definition:
          'Conditional statements (`if`, `else if`, `else`) evaluate a test condition to a truthy or falsy boolean outcome and selectively execute only the matching branch block.',
        simpleExplanation:
          'Think of `if / else if / else` like railway switches: the first condition evaluating true sends execution down that track and skips every remaining `else if` / `else` track.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Branch Condition (`if (...)`)',
          explanation:
            'Any expression inside parentheses evaluated to truthy or falsy—always compare with `===` rather than single assignment `=`!',
        },
        {
          term: 'Mutually Exclusive Chain (`else if`)',
          explanation:
            'Only the FIRST matching block runs; once matched, subsequent `else if` and `else` blocks are completely skipped.',
        },
      ],
      basicSyntax: {
        title: '`if / else if / else` Syntax Anatomy',
        code: `const subtotal = 650;
let fee = 0;

if (subtotal >= 500) {
  fee = 0;       // Runs if >= 500 -> SKIPS else branch!
} else {
  fee = 40;
}`,
        output: 'fee === 0',
        parts: [
          { token: 'if (subtotal >= 500)', meaning: 'Evaluates boolean check inside parentheses first.' },
          { token: '{ fee = 0; }', meaning: 'Always keep `{}` curly braces around every branch—even 1-liners!' },
          { token: 'else { ... }', meaning: 'Fallback track when preceding checks failed.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Always order descending thresholds (`>= 1000` -> `>= 500` -> `< 500`) from strictest/highest downward so general checks don’t swallow specific tiers.',
        ],
        newSyntax: ['if (cond) { return ...; } else if (cond2) { ... }'],
        starterExplanation:
          'Check membership status and basket thresholds cleanly in priority order, returning exact numeric or tier results.',
        expectedTask:
          'Route conditional branches accurately without off-by-one boundaries or shadowed thresholds.',
      },
      problemSolved:
        'Three bugs dominate early conditional code: ordering `>= 20` above `>= 35` so `"Hot"` is unreachable, typing single `=` (`if (mode = "pro")`), and indenting two lines under an unbraced `if` expecting both to stay conditional.',
      understanding: [
        '**Rule 1 (Exclusive vs Multiple checks):** When outcomes exclude one another (shipping fee `$0` vs `$5` vs `$12`), connect them with `if / else if / else`. When checking multiple independent validation errors (missing email AND weak password), write separate sequential `if` statements so BOTH warnings collect!',
        '**Rule 2 (Strictest branch first):** If branch 1 tests `score >= 60` and branch 2 tests `score >= 90`, `95` stops at branch 1 and returns the lower tier! Put `score >= 90` above `score >= 60`.',
      ],
      howItWorks: [
        'Each `if (...)` runs `ToBoolean` on its condition expression. Because `{}` blocks confine `const`/`let` cleanly, helper bindings inside `if` never leak out into enclosing scopes.',
      ],
      practicalExamples: [
        {
          title: 'Ordered pricing tier calculator vs multiple validation rules',
          level: 'practical',
          context:
            'Compare mutually exclusive `else if` tiers with cumulative `if` checks.',
          code: `function deliveryCost(totalInr) {
  if (totalInr >= 1000) return 0;
  if (totalInr >= 500) return 30;
  return 60;
}

function validateOrder(email, qty) {
  const errors = [];
  if (!email.includes("@")) errors.push("Invalid email");
  if (qty <= 0) errors.push("Quantity must exceed 0");
  return errors;
}

console.log(deliveryCost(750), validateOrder("bad", 0));`,
          output: '30 [ "Invalid email", "Quantity must exceed 0" ]',
          explanation:
            '`deliveryCost` exits cleanly at the first threshold met; `validateOrder` collects ALL failed independent rules.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Multi-Tier Boundary Checks (Ordering Highest to Lowest)',
          scenario:
            'Whenever thresholds overlap (`>= 90`, `>= 75`, `>= 50`), always test the strictest condition first so higher values are never swallowed by a looser check above.',
          exampleCode: `function grade(score) {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 50) return "C";
  return "Retry";
}
console.log(grade(94), grade(78), grade(42));`,
          output: 'A B Retry',
        },
        {
          title: 'Edge Case: Falsy Valid Values (`0`, `""`, `false`)',
          scenario:
            'Writing `if (discount)` skips a valid `0` discount! Check `discount !== undefined && discount !== null` (or `typeof discount === "number"`) whenever `0` or `""` is meaningful.',
          exampleCode: `function formatDiscount(pct) {
  if (typeof pct !== "number") return "No discount set";
  return pct + "% off";
}
console.log(formatDiscount(0), "|", formatDiscount(undefined));`,
          output: '0% off | No discount set',
        },
        {
          title: 'Edge Case: `NaN` Comparisons Always Evaluate `false`',
          scenario:
            'Every relational check (`NaN > 0`, `NaN < 0`, `NaN === NaN`) is `false`, dropping silently into `else` unless you explicitly guard `Number.isNaN(val)` first.',
          exampleCode: `function classifyTemp(c) {
  if (Number.isNaN(c)) return "Invalid sensor reading";
  if (c <= 0) return "Freezing";
  return "Above freezing";
}
console.log(classifyTemp(Number("abc")), "|", classifyTemp(-2));`,
          output: 'Invalid sensor reading | Freezing',
        },
      ],
      commonMistakes: [
        {
          title: 'Putting single `=` assignment inside an `if` condition',
          brokenCode: `function check(role) {
  if (role = "admin") { // ASSIGNS "admin" instead of checking!
    return true;
  }
  return false;
}
console.log(check("guest")); // true!!`,
          explanation: '`role = "admin"` overwrote `"guest"` and evaluated to truthy string `"admin"`.',
          fix: 'Compare with strict triple equals `===`.',
          fixedCode: `function check(role) {
  if (role === "admin") {
    return true;
  }
  return false;
}`,
          whyFixWorks: '`===` compares values without altering `role`.',
        },
      ],
      thingsWorthRemembering: [
        'Keep `{}` braces around every `if`/`else` block consistently.',
        'Place the strictest/highest threshold FIRST inside `if / else if` chains.',
        'Use `===` (never `=`) inside conditions, and separate `if` statements when multiple checks apply together.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `if...else` Statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/if...else',
          source: 'MDN',
          note: 'Standard branching reference and examples.',
        },
      ],
      relatedTopicIds: [
        'js-flow/switch-statements',
        'js-flow/guard-clauses-early-return',
      ],
    },
    questions: jsFlowQuestions.filter((q) =>
      q.topicId === 'js-flow/if-else-conditionals'
    ),
  },

  {
    topicId: 'js-flow/switch-statements',
    guide: {
      sectionHeadings: {
        intro: 'Dispatching Cleanly Among Many Exact Values With `switch`',
        internals: 'Strict `===` Matching, `break` Fallthrough & Shared `switch` Block Scope',
      },
      officialDefinition: {
        definition:
          '`switch` evaluates an expression once and jumps strictly (`===`) to the matching `case` label (or `default`), executing downward until hitting `break`, `return`, `throw`, or the end of the `switch` block.',
        simpleExplanation:
          'Think of `switch` like a labeled directory board: instead of writing ten `else if (cmd === ...)` checks, each discrete `case` jumps directly to its handler—just remember `break` (or `return`) so code doesn’t keep sliding into the next case!',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Fallthrough',
          explanation:
            'Execution continuing from one `case` directly down into the next `case` unless stopped by `break` or `return`. Useful for stacking empty labels (`case "Sat": case "Sun":`); a classic bug when forgotten after code!',
        },
        {
          term: 'Strict Match (`===`)',
          explanation:
            '`switch` never coerces (`"200"` will NOT match `case 200`).',
        },
      ],
      basicSyntax: {
        title: '`switch` Anatomy With Block Scopes & Breaks',
        code: `function describeAction(action) {
  switch (action) {
    case "CREATE":
    case "ADD": {
      const verb = "Created item";
      return verb;
    }
    case "DELETE": {
      const verb = "Removed item"; // {} isolates verb cleanly per case!
      return verb;
    }
    default:
      return "Unknown action";
  }
}`,
        output: 'describeAction("ADD") === "Created item"',
        parts: [
          { token: 'case "CREATE": case "ADD":', meaning: 'Stacked empty cases share one handler cleanly.' },
          { token: '{ const verb = ...; }', meaning: 'Braces prevent `const verb` duplicate declaration SyntaxError across sibling cases!' },
          { token: 'default:', meaning: 'Fallback branch whenever no case strictly matches.' },
        ],
      },
      problemSolved:
        'Forgetting `break` drops execution straight into the next case silently, and declaring `const` inside two cases without `{}` throws `Identifier already declared` because the whole `switch` shares one single outer block!',
      understanding: [
        '**When to replace `switch` with a Lookup Object / `Map`:** If your `switch` simply translates 10 static strings or HTTP status codes into short text labels (`200 -> "OK"`), `const LABELS = { 200: "OK", ... }; return LABELS[code] ?? "Other";` removes 30 lines of `case / break` clutter effortlessly.',
      ],
      howItWorks: [
        '`switch` evaluates the discrminant expression ONCE at top, compares case expressions sequentially top-to-bottom using `===`, and jumps directly—if none match, enters `default:` (regardless of where `default` sits, though put `default` last!).',
      ],
      practicalExamples: [
        {
          title: 'Comparing imperative `switch` dispatch vs data lookup object',
          level: 'practical',
          context:
            'Use a plain object map for label translations and `switch` for multi-step action logic.',
          code: `const ROLE_TITLES = {
  admin: "Administrator",
  editor: "Content Editor",
  viewer: "Read-Only Viewer",
};

function getTitle(role) {
  return ROLE_TITLES[role] ?? "Guest";
}

console.log(getTitle("editor"), "|", getTitle("other"));`,
          output: 'Content Editor | Guest',
          explanation:
            'Zero `break` bugs, zero shared-scope collisions, and trivial to extend cleanly.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Grouping Multiple Cases With Intentional Fall-Through',
          scenario:
            'Stacking empty `case` labels lets several values share one clean branch (e.g., grouping HTTP status codes or weekend days) without duplicating logic.',
          exampleCode: `function dayType(day) {
  switch (day) {
    case "Sat":
    case "Sun":
      return "Weekend";
    default:
      return "Weekday";
  }
}
console.log(dayType("Sat"), dayType("Wed"));`,
          output: 'Weekend Weekday',
        },
        {
          title: 'Edge Case: Block-Scoping `let`/`const` Inside `case { ... }`',
          scenario:
            'Every `case` inside a `switch` shares ONE block scope! Declaring `const msg` in two cases throws `SyntaxError: Identifier already declared` unless each case wraps its body in `{ ... }`.',
          exampleCode: `function handle(action) {
  switch (action) {
    case "add": {
      const msg = "Added item";
      return msg;
    }
    case "remove": {
      const msg = "Removed item";
      return msg;
    }
    default:
      return "Unknown";
  }
}
console.log(handle("add"), "|", handle("remove"));`,
          output: 'Added item | Removed item',
        },
        {
          title: 'Edge Case: Strict Equality (`===`) Means `"2"` Does Not Match `2`',
          scenario:
            '`switch` compares using strict `===` with zero type coercion—always normalize string inputs (`Number(raw)` or `.toLowerCase()`) before switching.',
          exampleCode: `const rawCode = "200";
switch (rawCode) {
  case 200:
    console.log("Matched number");
    break;
  case "200":
    console.log("Matched string '200'");
    break;
}`,
          output: "Matched string '200'",
        },
      ],
      commonMistakes: [
        {
          title: 'Omitting `break` inside a variable-assigning `switch`',
          brokenCode: `let mode = "";
switch ("fast") {
  case "fast": mode = "Turbo";
  case "safe": mode = "Balanced"; break; // Overwrites Turbo!!
}
console.log(mode); // "Balanced"`,
          explanation: 'Missing `break` on line 3 fell straight into `case "safe"` overwriting `"Turbo"`.',
          fix: 'End non-empty `case` statements with `break;` or return directly.',
          fixedCode: `let mode = "";
switch ("fast") {
  case "fast":
    mode = "Turbo";
    break;
  case "safe":
    mode = "Balanced";
    break;
}`,
          whyFixWorks: '`break;` exits the `switch` block cleanly after setting `"Turbo"`.',
        },
      ],
      thingsWorthRemembering: [
        'Always put `break;` or `return` at the end of every non-empty `case`.',
        '`switch` compares using strict `===` (no `"1" == 1` coercion).',
        'Wrap case-local `const`/`let` bindings in `{ ... }`, or replace simple value maps with an object / `Map`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `switch` Statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch',
          source: 'MDN',
          note: 'Official guide covering fallthrough and lexical block scoping inside cases.',
        },
      ],
      relatedTopicIds: [
        'js-flow/if-else-conditionals',
        'js-flow/guard-clauses-early-return',
      ],
    },
    questions: jsFlowQuestions.filter((q) =>
      q.topicId === 'js-flow/switch-statements'
    ),
  },

  {
    topicId: 'js-flow/guard-clauses-early-return',
    guide: {
      sectionHeadings: {
        intro: 'Escaping Nested "Arrowhead" `if` Pyramids With Guard Clauses',
        internals: 'Fail-Fast Preconditions, Order of Safety & Zero Redundant `else`',
      },
      officialDefinition: {
        definition:
          'A guard clause is an upfront conditional check inside a function that validates edge conditions or prerequisites first and exits early (`return` or `throw`), allowing the remaining happy-path implementation to stay flat at a single indentation level.',
        simpleExplanation:
          'Instead of wrapping your real logic 4 levels deep inside nested `if (ok1) { if (ok2) { if (ok3) { ... } } }`, handle failures right at the doorway (`if (!ok1) return;`) and leave the happy path clean below.',
        specOrigin: 'engineering',
      },
      keyTerms: [
        {
          term: 'Guard Clause / Early Return',
          explanation:
            'An inverted `if (invalid) return ...;` statement placed at the top of a function to short-circuit edge states cleanly.',
        },
        {
          term: 'Precondition Order',
          explanation:
            'Checking existence/types (`if (!user)`) BEFORE inspecting inner fields (`if (!user.isActive)`).',
        },
      ],
      basicSyntax: {
        title: 'Flattening a Pyramid Into Guard Clauses',
        code: `function applyCoupon(cart, code) {
  if (!cart || cart.items.length === 0) return 0; // Guard 1
  if (typeof code !== "string") return cart.total;  // Guard 2

  // Happy path sits flat at indentation level 1!
  return code === "SAVE10" ? cart.total * 0.9 : cart.total;
}`,
        parts: [
          { token: 'if (!cart || ...) return 0;', meaning: 'Handles invalid/empty inputs immediately at top.' },
          { token: 'return code === ...', meaning: 'No redundant `else` wrapper needed below an early `return`.' },
        ],
      },
      problemSolved:
        'When reading a 50-line function indented 5 nested `if` levels deep, matching which closing `}` belongs to which `else` five screens lower causes frequent off-branch bugs. Early returns make every error path crystal clear beside its condition.',
      understanding: [
        '**Guard ordering discipline:** Always order guards from *broadest* safety (`!obj`, `typeof` check) down to *narrower* business rules (`qty <= 0`, `!user.verified`). Checking `user.email.trim()` BEFORE `if (!user)` crashes immediately on `null`!',
      ],
      howItWorks: [
        'Hitting `return` pops the current Function Execution Context off the Call Stack right on the spot, skipping every statement below it cleanly.',
      ],
      practicalExamples: [
        {
          title: 'Before vs After guard clause refactoring',
          level: 'practical',
          context:
            'Notice how flat code eliminates nesting while enforcing exact null safety.',
          code: `function getMemberDiscount(member) {
  if (!member) return 0;
  if (!member.active) return 0;
  if (member.years >= 3) return 20;
  return 10;
}

console.log(getMemberDiscount(null), getMemberDiscount({ active: true, years: 4 }));`,
          output: '0 20',
          explanation:
            'Every rule sits cleanly on one horizontal level—impossible to misread which condition returns what.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Flattening Deeply Nested Authorization Checks',
          scenario:
            'Checking invalid states up front and returning early keeps the happy path unindented at the bottom—making business rules obvious at a glance.',
          exampleCode: `function canPublish(user, post) {
  if (!user || !user.verified) return { ok: false, reason: "Verify account first" };
  if (!post || !post.title.trim()) return { ok: false, reason: "Title required" };
  if (post.authorId !== user.id) return { ok: false, reason: "Not post owner" };
  return { ok: true, reason: "Ready to publish" };
}
console.log(canPublish({ id: 1, verified: true }, { authorId: 1, title: "JS Guide" }));`,
          output: '{ ok: true, reason: "Ready to publish" }',
        },
        {
          title: 'Guarding Empty Lists & Null Payloads Before Processing',
          scenario:
            'Short-circuiting `if (!Array.isArray(items) || items.length === 0) return ...` protects downstream indexing, division by `length`, and `.reduce()` calls from crashes.',
          exampleCode: `function average(nums) {
  if (!Array.isArray(nums) || nums.length === 0) return 0;
  let sum = 0;
  for (const n of nums) sum += n;
  return sum / nums.length;
}
console.log(average([]), average(null), average([10, 20, 30]));`,
          output: '0 0 20',
        },
      ],
      commonMistakes: [
        {
          title: 'Reading inner properties BEFORE guarding missing outer values',
          brokenCode: `function greetUser(user) {
  if (user.name.trim() === "") return "Guest"; // Crashes if user is null!
  if (!user) return "Guest";
  return user.name;
}`,
          errorMessage: "TypeError: Cannot read properties of null (reading 'name')",
          explanation: 'Accessing `user.name` on line 2 executes BEFORE line 3 checks `!user`.',
          fix: 'Always put `if (!user || typeof user.name !== "string") return "Guest";` FIRST.',
          fixedCode: `function greetUser(user) {
  if (!user || typeof user.name !== "string") return "Guest";
  const clean = user.name.trim();
  return clean === "" ? "Guest" : clean;
}`,
          whyFixWorks: 'Existence & type checks execute first cleanly, preventing downstream property crashes.',
        },
      ],
      thingsWorthRemembering: [
        'Invert prerequisites at function start (`if (bad) return ...;`) to keep main logic un-nested.',
        'Drop redundant `else` blocks right after an early `return`.',
        'Check nullish/type guards FIRST before accessing properties or calling methods.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `return` statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/return',
          source: 'MDN',
          note: 'Official early-return termination and ASI rules.',
        },
      ],
      relatedTopicIds: [
        'js-flow/if-else-conditionals',
        'js-flow/for-loop',
      ],
    },
    questions: jsFlowQuestions.filter((q) =>
      q.topicId === 'js-flow/guard-clauses-early-return'
    ),
  },

  {
    topicId: 'js-flow/for-loop',
    guide: {
      sectionHeadings: {
        intro: 'Repeating Steps Precisely With `for` Loops (Counter, Condition & Step)',
        internals: '4-Step Loop Execution Flow & Avoiding `<= arr.length` Off-by-One Bugs',
      },
      officialDefinition: {
        definition:
          'A `for` loop executes repeated work controlled by three header clauses (`for (initialization; condition; afterthought)`): initializing once, checking `condition` before every iteration, running the body, and executing `afterthought` after each turn.',
        simpleExplanation:
          'Instead of copying `total += prices[0]; total += prices[1]; ...` ten thousand times, a `for` loop creates one counter `i` that marches reliably from start index `0` up to the end of your list.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Header Anatomy (`init; cond; step`)',
          explanation:
            '`init` (`let i = 0`) creates the starting counter; `cond` (`i < arr.length`) checks whether to run the body; `step` (`i += 1`) runs AFTER each turn.',
        },
        {
          term: 'Off-by-One Bug (`<= arr.length`)',
          explanation:
            'Because a 3-item array occupies indexes `0, 1, 2`, looping `i <= arr.length` reads `arr[3] === undefined` on the final extra step!',
        },
      ],
      basicSyntax: {
        title: 'Standard Array Accumulation Loop',
        code: `const prices = [120, 80, 50];
let total = 0;

for (let i = 0; i < prices.length; i += 1) {
  total += prices[i];
}
console.log(total); // 250`,
        output: '250',
        parts: [
          { token: 'let i = 0', meaning: 'Creates block-scoped counter `i` once before iteration 0 (`const` would fail!).' },
          { token: 'i < prices.length', meaning: 'Stops cleanly at index 2 (`3 < 3` is `false`).' },
          { token: 'i += 1', meaning: 'Runs AFTER `total += prices[i]` completes on every turn.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Arrays start at index `0` and end at `arr.length - 1`: ALWAYS loop `i < arr.length` forward, or `let i = arr.length - 1; i >= 0; i -= 1` backward.',
          'Initialize accumulator variables (`let max = nums[0]` or `let sum = 0`) cleanly BEFORE the loop opens.',
        ],
        newSyntax: ['for (let i = 0; i < arr.length; i += 1)', 'let min = arr[0];'],
        starterExplanation:
          'Loop carefully across every element once, update running sums/counts/min/max inside the body, and handle empty `[]` input safely up front.',
        expectedTask:
          'Write clean off-by-one-free counting and backward loops calculating summary statistics accurately.',
      },
      problemSolved:
        'Writing manual steps breaks the moment array length changes dynamically from 3 items to 300. Loops scale cleanly to any length while keeping initialization, stop boundary, and increment side by side in one header.',
      understanding: [
        '**Watch `let` (not `const`) inside `for (let i = 0; ...)`:** Even though `for (const item of arr)` works with `const` (fresh constant per turn), a counting `for (const i = 0; i < 3; i += 1)` crashes immediately on `i += 1`! Keep `let i = 0` for counting loops.',
      ],
      howItWorks: [
        'ECMAScript gives `let i = 0` inside a `for` loop a **per-iteration Lexical Environment**—each loop pass receives its own bound `i` copy safely (why delayed callbacks capture `0, 1, 2` cleanly under `let`, unlike legacy `var`!).',
      ],
      practicalExamples: [
        {
          title: 'Tracing single-pass summary calculation (min, max, sum)',
          level: 'practical',
          context:
            'Always handle empty arrays cleanly before initializing `min` or `max` from `arr[0]`.',
          code: `function summarize(nums) {
  if (nums.length === 0) return { sum: 0, min: null, max: null };
  let sum = 0;
  let min = nums[0];
  let max = nums[0];
  for (let i = 0; i < nums.length; i += 1) {
    const val = nums[i];
    sum += val;
    if (val < min) min = val;
    if (val > max) max = val;
  }
  return { sum, min, max };
}

console.log(summarize([14, 5, 29, 8]));`,
          output: '{ sum: 56, min: 5, max: 29 }',
          explanation:
            'Seeding `min = nums[0]` and `max = nums[0]` (rather than `0`!) accurately finds `min` even when all numbers in `nums` are positive or negative.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Custom Step Sizes & Chunking (Skipping by 2 or N)',
          scenario:
            'You are not limited to `i += 1`. Stepping by `2`, `3`, or `chunkSize` lets you pair adjacent records, sample every Nth data point, or slice lists into fixed-size pages cleanly.',
          exampleCode: `const items = ["a", "b", "c", "d", "e"];
const chunks = [];

for (let i = 0; i < items.length; i += 2) {
  chunks.push(items.slice(i, i + 2));
}
console.log(JSON.stringify(chunks));`,
          output: '[["a","b"],["c","d"],["e"]]',
        },
        {
          title: 'Iterating Backwards & Safe In-Place Removal',
          scenario:
            'Removing items with `.splice(i, 1)` during a forward loop shifts every later index left and silently skips the next element! Walking backwards from `arr.length - 1` down to `0` keeps unvisited indices stable.',
          exampleCode: `const scores = [45, 80, 30, 95, 20];

for (let i = scores.length - 1; i >= 0; i -= 1) {
  if (scores[i] < 50) {
    scores.splice(i, 1);
  }
}
console.log(scores.join(", "));`,
          output: '80, 95',
        },
        {
          title: 'Edge Case: Empty Input or False Initial Condition (0 Iterations)',
          scenario:
            'Because `condition` runs BEFORE the very first body pass, an empty array (`0 < 0` is `false`) runs the loop body zero times cleanly—never crashing when accumulators are initialized safely beforehand.',
          exampleCode: `const empty = [];
let runs = 0;

for (let i = 0; i < empty.length; i += 1) {
  runs += 1;
}
console.log("Body executed:", runs, "times");`,
          output: 'Body executed: 0 times',
        },
        {
          title: 'Two-Pointer Technique (Multiple Counters in One Header)',
          scenario:
            'A `for` header can initialize and update multiple comma-separated variables at once—ideal for checking palindromes, reversing arrays in place, or scanning from both ends simultaneously.',
          exampleCode: `function isPalindrome(word) {
  for (let left = 0, right = word.length - 1; left < right; left += 1, right -= 1) {
    if (word[left] !== word[right]) return false;
  }
  return true;
}

console.log(isPalindrome("level"), isPalindrome("radar"), isPalindrome("loop"));`,
          output: 'true true false',
        },
        {
          title: 'Omitting Header Clauses (`for (; cond; )`) Safely',
          scenario:
            'All three clauses inside `for (init; cond; step)` are technically optional (keep both semicolons!). If you omit `cond`, JavaScript treats it as `true`, so you MUST include an explicit `break` or `return` inside the body.',
          exampleCode: `let index = 0;
const log = [];

for (; index < 3; ) {
  log.push("step-" + index);
  index += 1;
}
console.log(log.join(", "));`,
          output: 'step-0, step-1, step-2',
        },
        {
          title: 'Edge Case: Per-Iteration `let` Binding vs Shared `var` in Closures',
          scenario:
            'Each iteration of `for (let i = 0; ...)` allocates its own fresh lexical binding `i`, so functions created inside the loop remember `0, 1, 2`. Using `var i` shares a single binding that ends at `3` for every callback!',
          exampleCode: `const withLet = [];
for (let i = 0; i < 3; i += 1) {
  withLet.push(() => i);
}

const withVar = [];
for (var j = 0; j < 3; j += 1) {
  withVar.push(() => j);
}

console.log("let:", withLet.map((fn) => fn()).join(","));
console.log("var:", withVar.map((fn) => fn()).join(","));`,
          output: 'let: 0,1,2 | var: 3,3,3',
        },
        {
          title: 'Edge Case: Mutating an Array While Growing It (Caching Length)',
          scenario:
            'If you push items into the same array you are iterating, `arr.length` grows on every pass—creating an infinite loop! Snapshotting `const initialLen = arr.length` bounds the loop strictly to the original entries.',
          exampleCode: `const queue = ["a", "b"];
const initialLen = queue.length;

for (let i = 0; i < initialLen; i += 1) {
  queue.push(queue[i].toUpperCase());
}
console.log(queue.join(", "));`,
          output: 'a, b, A, B',
        },
        {
          title: 'Nested `for` Loops for 2D Grids & Multiplication Tables',
          scenario:
            'When data has rows and columns (spreadsheets, seat maps, matrices), an outer `for` walks rows while an inner `for` walks columns—use distinct names (`row`, `col`) instead of confusing `i`/`j`!',
          exampleCode: `const grid = [
  [10, 20],
  [30, 40],
];
let sum = 0;

for (let row = 0; row < grid.length; row += 1) {
  for (let col = 0; col < grid[row].length; col += 1) {
    sum += grid[row][col];
  }
}
console.log("Grid total:", sum);`,
          output: 'Grid total: 100',
        },
      ],
      commonMistakes: [
        {
          title: 'Using `<= arr.length` instead of `< arr.length`',
          brokenCode: `const nums = [10, 20];
let total = 0;
for (let i = 0; i <= nums.length; i += 1) {
  total += nums[i]; // When i === 2, nums[2] is undefined -> NaN!
}`,
          explanation: '`10 + 20 + undefined` turns the whole total into `NaN` cleanly on the final step!',
          fix: 'Replace `<=` with strict `<`: `i < nums.length`.',
          fixedCode: `const nums = [10, 20];
let total = 0;
for (let i = 0; i < nums.length; i += 1) {
  total += nums[i];
}
console.log(total); // 30`,
          whyFixWorks: 'Indexes `0` and `1` cover every array item cleanly.',
        },
      ],
      thingsWorthRemembering: [
        'Use `let i = 0; i < arr.length; i += 1` for forward loops; never `<= arr.length`.',
        'For reverse loops: start at `arr.length - 1` and continue while `i >= 0`.',
        'Seed `min`/`max` from `arr[0]` (after guarding `arr.length === 0`), not hardcoded `0`!',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `for` Loop Statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for',
          source: 'MDN',
          note: 'Standard `for` header execution lifecycle reference.',
        },
      ],
      relatedTopicIds: [
        'js-flow/while-do-while',
        'js-flow/for-of-and-for-in',
        'js-flow/break-continue-infinite-loops',
      ],
    },
    questions: jsFlowQuestions.filter((q) =>
      q.topicId === 'js-flow/for-loop'
    ),
  },

  {
    topicId: 'js-flow/while-do-while',
    guide: {
      sectionHeadings: {
        intro: 'Condition-Driven Loops With `while` and `do...while`',
        internals: 'Pre-Test (`while`) vs Post-Test (`do...while`) & Progress Guarantees',
      },
      officialDefinition: {
        definition:
          '`while (condition) { ... }` repeatedly executes its block **as long as** `condition` remains truthy (checking before each turn, running 0 or more times), while `do { ... } while (condition);` runs its body once FIRST before testing `condition` (1 or more times).',
        simpleExplanation:
          'When you know how many steps ahead of time ("do this 5 times"), reach for `for`. When you only know when to STOP ("keep halving until < 1", "keep walking next node until null"), reach for `while`!',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'while Loop (0 or more runs)',
          explanation:
            'Evaluates condition BEFORE turn 1; if already falsy, body never executes once.',
        },
        {
          term: 'do...while Loop (1 or more runs)',
          explanation:
            'Runs body unconditionally on pass 1, then checks `while (cond)` at the bottom.',
        },
      ],
      basicSyntax: {
        title: '`while` vs `do...while` Comparison',
        code: `let n = 16;
let steps = 0;
while (n > 1) { n /= 2; steps += 1; } // 4 steps

let tries = 0;
do { tries += 1; } while (tries < 0); // Still runs 1 time!`,
        output: 'steps === 4, tries === 1',
        parts: [
          { token: 'while (n > 1)', meaning: 'Always verify progress inside the body (`n /= 2`) so the condition eventually becomes `false`!' },
          { token: 'do { ... } while (...);', meaning: 'Useful when collecting at least one attempt before testing retry.' },
        ],
      },
      problemSolved:
        'Loops like finding powers of 2, dequeuing batches until a queue empties, or walking linked DOM/tree parents (`while (node.parentElement)`) have unknown iteration counts up front—making `while` cleaner than forced counting `for` headers.',
      understanding: [
        '**Safety invariant:** Every `while` loop MUST make measurable progress toward making its stop condition `false` on every execution path—especially BEFORE hitting any `continue` statement!',
      ],
      howItWorks: [
        'Each iteration checks `ToBoolean(condition)` and re-evaluates dynamically, so changes mutated inside the body decide immediately whether another turn occurs.',
      ],
      practicalExamples: [
        {
          title: 'Finding smallest power of 2 reaching a budget threshold cleanly',
          level: 'syntax',
          context:
            'Condition-driven iteration without knowing iteration count ahead of time.',
          code: `function nextPowerOfTwo(target) {
  if (target <= 1) return 1;
  let value = 1;
  while (value < target) {
    value *= 2;
  }
  return value;
}

console.log(nextPowerOfTwo(20), nextPowerOfTwo(16));`,
          output: '32 16',
          explanation:
            'Doubles smoothly `1 -> 2 -> 4 -> 8 -> 16 -> 32` stopping the instant `value >= target`.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Draining a Work Queue Until Empty',
          scenario:
            'Tasks can enqueue follow-up jobs while processing. `while (queue.length > 0)` naturally keeps working until every newly added job finishes.',
          exampleCode: `const queue = ["load-config", "init-db"];
const processed = [];

while (queue.length > 0) {
  const job = queue.shift();
  processed.push(job);
  if (job === "init-db") queue.push("seed-cache");
}
console.log(processed.join(" -> "));`,
          output: 'load-config -> init-db -> seed-cache',
        },
        {
          title: 'Walking Linked Parent Chains Until `null`',
          scenario:
            'DOM ancestor lookups (`el.parentElement`) and linked lists have unknown depth—`while (node)` steps upward cleanly and stops automatically at `null`.',
          exampleCode: `const root = { name: "body", parent: null };
const panel = { name: "section", parent: root };
const btn = { name: "button", parent: panel };

const trail = [];
let current = btn;
while (current) {
  trail.push(current.name);
  current = current.parent;
}
console.log(trail.join(" > "));`,
          output: 'button > section > body',
        },
        {
          title: 'Guaranteed Single Execution With `do...while`',
          scenario:
            'When you need at least one attempt (polling a batch, rolling until a condition passes, reading a stream chunk) before checking whether to repeat, `do...while` avoids duplicating the first step.',
          exampleCode: `const responses = ["pending", "pending", "ready"];
let idx = 0;
let status = "";

do {
  status = responses[idx];
  idx += 1;
} while (status !== "ready" && idx < responses.length);

console.log("Final status:", status, "after", idx, "checks");`,
          output: 'Final status: ready after 3 checks',
        },
        {
          title: 'Edge Case: Always Advance State BEFORE `continue` in `while`',
          scenario:
            'Unlike a `for` loop (whose header `i += 1` always runs after `continue`), hitting `continue` before incrementing inside `while` freezes `i` forever! Increment first or guard with a max-step cap.',
          exampleCode: `let i = 0;
const odds = [];

while (i < 6) {
  i += 1; // Advance BEFORE continue!
  if (i % 2 === 0) continue;
  odds.push(i);
}
console.log(odds.join(", "));`,
          output: '1, 3, 5',
        },
      ],
      commonMistakes: [
        {
          title: 'Adding a stray semicolon right after `while (condition);` or forgetting state updates',
          brokenCode: `let i = 0;
// Stray ; executes an endless empty body forever when i < 3!
// while (i < 3); { i += 1; }`,
          explanation:
            'Because `while (i < 3);` places an empty semicolon statement as the loop body, `i` stays `0` forever and locks the browser tab!',
          fix: 'Attach the `{ ... }` block directly after `while (i < 3)` with zero semicolon.',
          fixedCode: `let i = 0;
while (i < 3) {
  i += 1;
}
console.log(i); // 3`,
          whyFixWorks: '`{ i += 1; }` runs inside the loop body, cleanly ending after 3 steps.',
        },
      ],
      thingsWorthRemembering: [
        'Use `while` for condition-driven loops where turn count is unknown up front.',
        '`do...while` runs its body at least once before testing at the bottom.',
        'Always verify loop progress updates before any `continue` and never place `;` between `while (cond)` and `{`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `while` & `do...while` Statements',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/while',
          source: 'MDN',
          note: 'Standard specification reference and warnings.',
        },
      ],
      relatedTopicIds: [
        'js-flow/for-loop',
        'js-flow/break-continue-infinite-loops',
      ],
    },
    questions: jsFlowQuestions.filter((q) =>
      q.topicId === 'js-flow/while-do-while'
    ),
  },

  {
    topicId: 'js-flow/for-of-and-for-in',
    guide: {
      sectionHeadings: {
        intro: 'Looping Values Cleanly With `for...of` vs. Keys With `for...in`',
        internals: 'Iterable Protocol (`Array`/`String`/`Set`/`Map`) vs Prototype-Walking `for...in`',
      },
      officialDefinition: {
        definition:
          '`for...of` iterates values produced by iterable objects (`Array`, `String`, `Map`, `Set`, `NodeList`), whereas `for...in` iterates all enumerable string property keys of an object—including keys inherited along its `[[Prototype]]` chain.',
        simpleExplanation:
          'When walking items in an array, letters in a word, or entries in a `Map`, use **`for...of`** (`const item of list`). Avoid **`for...in`** on arrays and prefer `Object.entries(obj)` with `for...of` on plain objects!',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'for...of (Values)',
          explanation:
            'Walks element values cleanly—supports `const` per turn, `break`, `continue`, and `return`.',
        },
        {
          term: 'for...in (Enumerable String Keys)',
          explanation:
            'Walks object keys including inherited prototype keys—emitting **string** indexes `"0"`, `"1"` on Arrays instead of element values!',
        },
      ],
      basicSyntax: {
        title: '`for...of` Over Arrays, Strings & `Object.entries()`',
        code: `const tags = ["js", "dom"];
for (const tag of tags) { console.log(tag); } // "js", "dom"

const user = { name: "Asha", score: 12 };
for (const [k, v] of Object.entries(user)) {
  console.log(k, "->", v);
}`,
        output: 'js\ndom\nname -> Asha\nscore -> 12',
        parts: [
          { token: 'for (const tag of tags)', meaning: 'Clean `const` binding receiving element values directly.' },
          { token: 'Object.entries(user)', meaning: 'Pairs `for...of` safely over plain object own keys/values with zero prototype noise.' },
        ],
      },
      problemSolved:
        'Using `for (const x in arr)` gives string index `"0"` instead of `arr[0]`, breaks sorting assumptions, and walks prototype extras; trying `for (const x of plainObj)` throws `TypeError: plainObj is not iterable`!',
      understanding: [
        '**How to get BOTH index and value cleanly with `for...of`:** Use `.entries()` directly on any array: `for (const [index, item] of items.entries()) { ... }`—or stick to classic `for (let i = 0; i < items.length; i += 1)` when slicing adjacent neighbors (`items[i + 1]`).',
      ],
      howItWorks: [
        '`for...of` queries the object’s `[Symbol.iterator]()` method automatically, whereas plain `{}` objects omit `[Symbol.iterator]` intentionally (so `Object.keys()`, `Object.values()`, and `Object.entries()` produce arrays of own keys cleanly).',
      ],
      practicalExamples: [
        {
          title: 'Getting index + element cleanly with `arr.entries()`',
          level: 'practical',
          context:
            'Supports `break` early exits cleanly unlike `.forEach()`.',
          code: `const queue = ["Task A", "Task B", "URGENT", "Task C"];

for (const [idx, task] of queue.entries()) {
  if (task === "URGENT") {
    console.log("Found urgent at index:", idx);
    break;
  }
}`,
          output: 'Found urgent at index: 2',
          explanation:
            'Combining `.entries()` + `for...of` gives crisp index+value pairs AND instant `break` exit.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Iterating Strings by Full Unicode Characters (Emojis Safe!)',
          scenario:
            'Index-based `for` loops split 4-byte emojis (`"🚀"`) into broken UTF-16 halves (`length === 2`), whereas `for...of` uses `String.prototype[Symbol.iterator]` to yield whole characters cleanly.',
          exampleCode: `const badge = "JS🚀";
const chars = [];
for (const ch of badge) {
  chars.push(ch);
}
console.log("length:", badge.length, "actual chars:", chars.length, chars.join("|"));`,
          output: 'length: 4 actual chars: 3 J|S|🚀',
        },
        {
          title: 'Iterating `Map` and `Set` Collections Directly',
          scenario:
            '`Map` yields `[key, value]` pairs and `Set` yields unique values in insertion order—destructuring directly in `for (const [k, v] of map)` keeps code crisp.',
          exampleCode: `const stock = new Map([["pen", 12], ["book", 4]]);
for (const [item, qty] of stock) {
  console.log(item + " -> " + qty);
}`,
          output: 'pen -> 12 | book -> 4',
        },
        {
          title: 'Plain Objects: Pair `for...of` With `Object.entries()`',
          scenario:
            'Plain `{}` objects are NOT iterable directly (`for (const x of obj)` throws `TypeError`). Wrap them in `Object.entries(obj)` to inspect own enumerable key-value pairs safely.',
          exampleCode: `const settings = { theme: "dark", fontSize: 14 };
for (const [key, value] of Object.entries(settings)) {
  console.log(key + "=" + value);
}`,
          output: 'theme=dark | fontSize=14',
        },
        {
          title: 'Edge Case: Why `for...in` Walks Inherited Prototype Keys',
          scenario:
            '`for...in` enumerates BOTH own keys AND enumerable keys inherited up the prototype chain—filter with `Object.hasOwn(obj, key)` if you ever maintain legacy `for...in` code.',
          exampleCode: `const base = { inheritedFlag: true };
const child = Object.create(base);
child.ownName = "Ada";

const allKeys = [];
const ownOnly = [];
for (const k in child) {
  allKeys.push(k);
  if (Object.hasOwn(child, k)) ownOnly.push(k);
}
console.log("all:", allKeys.join(","), "| own:", ownOnly.join(","));`,
          output: 'all: ownName,inheritedFlag | own: ownName',
        },
      ],
      commonMistakes: [
        {
          title: 'Looping an Array with `for...in` expecting numeric elements',
          brokenCode: `const prices = [10, 20];
let sum = 0;
for (const p in prices) {
  sum += p; // "0" + "1" -> "001"!
}`,
          explanation: '`p` receives string property keys `"0"` and `"1"`, not array values `10` and `20`.',
          fix: 'Use `for (const p of prices)` instead.',
          fixedCode: `const prices = [10, 20];
let sum = 0;
for (const p of prices) {
  sum += p;
}
console.log(sum); // 30`,
          whyFixWorks: '`for...of` yields element values `10` and `20` directly.',
        },
      ],
      thingsWorthRemembering: [
        '`for...of` iterates **values** of Arrays, Strings, Maps, Sets—and supports `break`/`continue`/`return`.',
        'Never use `for...in` on Arrays.',
        'For plain objects, pair `for (const [k, v] of Object.entries(obj))` cleanly.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `for...of` Statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of',
          source: 'MDN',
          note: 'Iterable loop specification and contrast with `for...in`.',
        },
      ],
      relatedTopicIds: [
        'js-flow/for-loop',
        'js-objects/utilities-keys-values-entries',
        'js-iterators/iterable-and-iterator-protocol',
      ],
    },
    questions: jsFlowQuestions.filter((q) =>
      q.topicId === 'js-flow/for-of-and-for-in'
    ),
  },

  {
    topicId: 'js-flow/break-continue-infinite-loops',
    guide: {
      sectionHeadings: {
        intro: 'Stopping Loops Early (`break`), Skipping Turns (`continue`) & Avoiding Infinite Freezes',
        internals: 'Why `.forEach` Ignores `break` + How Labels vs Helper `return` Exit Nested Loops',
      },
      officialDefinition: {
        definition:
          '`break` immediately terminates the innermost enclosing loop (or `switch`) and resumes execution right after it; `continue` skips the rest of the current loop body and jumps directly to the next iteration step (after running a `for` loop’s update clause).',
        simpleExplanation:
          '`break` says "we found what we wanted—stop the entire loop now"; `continue` says "skip this single item and move onto the next turn."',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'break',
          explanation:
            'Exits the enclosing loop permanently. Cannot jump across function callback boundaries like `.forEach()`.',
        },
        {
          term: 'continue',
          explanation:
            'Skips remaining statements on the current turn and starts the next condition check (watch `while` updates before `continue`!).',
        },
        {
          term: 'Labeled Statement (`outer: for (...)`)',
          explanation:
            'Attaches an identifier label so inner `break outer;` exits outer nested loops at once (though extracting a small helper + `return` is usually clearer!).',
        },
      ],
      basicSyntax: {
        title: '`break`, `continue` & Clean Helper `return`',
        code: `function findFirstPositive(nums) {
  for (const n of nums) {
    if (n === 0) continue; // Skip zeros cleanly
    if (n > 0) return n;   // Exits function + loop on first positive!
  }
  return null;
}`,
        output: 'findFirstPositive([-2, 0, 5, 9]) === 5',
        parts: [
          { token: 'continue', meaning: 'Skips current `n` (`0`) and advances directly to next `n`.' },
          { token: 'return n', meaning: 'Cleanest exit when inside a dedicated function (exits any nesting depth at once).' },
        ],
      },
      problemSolved:
        'Three infinite/exit traps catch almost every learner: putting `continue` ABOVE `i += 1` inside a `while` loop, trying `return` inside `.forEach()` expecting early termination, and writing `while (x !== 1.0)` with `0.1` decimal steps.',
      understanding: [
        '**Watch `while` + `continue`:** In `for (let i = 0; i < 5; i += 1)`, `continue` STILL runs `i += 1` safely! Inside `while (i < 5) { if (i === 2) continue; i += 1; }`, jumping to the top skips `i += 1` and hangs permanently at `i = 2`!',
        '**Why `.forEach` ignores `return` as a `break`:** `.forEach()` invokes a function for every element—putting `return;` inside that callback merely exits THAT ONE callback turn (acting like `continue`!) rather than halting remaining elements. Use `for...of` whenever early exit matters!',
      ],
      howItWorks: [
        'Each ECMAScript loop pushes an internal Completion Record; hitting `break` sets completion type `"break"`, unwinding out of one enclosing loop (or matching labeled statement cleanly).',
      ],
      practicalExamples: [
        {
          title: 'Using extracted helper `return` cleanly vs labeled `break` for 2D grids',
          level: 'practical',
          context:
            'Both patterns stop searching immediately the instant target coordinates appear.',
          code: `function locateInMatrix(grid, target) {
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c] === target) {
        return { r, c }; // Cleanly exits BOTH nested loops at once!
      }
    }
  }
  return null;
}

console.log(locateInMatrix([[1, 2], [3, 9]], 9));`,
          output: '{ r: 1, c: 1 }',
          explanation:
            '`return { r, c }` avoids boolean `found` flags and works across arbitrary loop depth cleanly.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Stopping Immediately on First Match With `break`',
          scenario:
            'Scanning 10,000 logs to find the first `"ERROR"` wastes 9,995 iterations if you keep going after finding it—`break` exits the innermost loop immediately.',
          exampleCode: `const logs = ["INFO", "WARN", "ERROR: timeout", "INFO"];
let firstError = null;

for (const entry of logs) {
  if (entry.startsWith("ERROR")) {
    firstError = entry;
    break;
  }
}
console.log(firstError);`,
          output: 'ERROR: timeout',
        },
        {
          title: 'Skipping Invalid Rows Cleanly With `continue`',
          scenario:
            'Instead of nesting the entire loop body inside deep `if (valid) { ... }` blocks, `continue` skips malformed or inactive items right at the top of the loop.',
          exampleCode: `const raw = ["  ada ", "", "  ", "grace"];
const clean = [];

for (const name of raw) {
  const trimmed = name.trim();
  if (!trimmed) continue;
  clean.push(trimmed.toUpperCase());
}
console.log(clean.join(", "));`,
          output: 'ADA, GRACE',
        },
        {
          title: 'Exiting Nested Loops With a Labeled `break`',
          scenario:
            'Plain `break` exits ONLY the innermost loop. When you cannot extract a helper function with `return`, a labeled `outer: for (...)` lets `break outer;` exit both loops at once.',
          exampleCode: `const pairs = [];
outer: for (let r = 0; r < 3; r += 1) {
  for (let c = 0; c < 3; c += 1) {
    if (r === 1 && c === 1) break outer;
    pairs.push(r + ":" + c);
  }
}
console.log(pairs.join(" "));`,
          output: '0:0 0:1 0:2 1:0',
        },
        {
          title: 'Defensive Max-Iterations Guard Against Infinite Loops',
          scenario:
            'When writing parsers, retry loops, or dynamic convergence algorithms on untrusted inputs, add a hard `MAX_STEPS` cap so a bad input throws an informative error instead of freezing the thread.',
          exampleCode: `let value = 10;
let steps = 0;
const MAX_STEPS = 5;

while (value > 0) {
  steps += 1;
  if (steps >= MAX_STEPS) {
    console.log("Stopped safely at cap:", steps);
    break;
  }
  value -= 1;
}`,
          output: 'Stopped safely at cap: 5',
        },
      ],
      commonMistakes: [
        {
          title: 'Using `return` inside `.forEach()` thinking it works like `break`',
          brokenCode: `let picked = null;
[10, 20, 30].forEach((n) => {
  picked = n;
  if (n === 20) return; // Keep spinning right into 30!!
});
console.log(picked); // 30 instead of 20!`,
          explanation: '`return` inside `.forEach()` exited ONLY the `20` callback; `.forEach()` still ran `30`!',
          fix: 'Switch to `for (const n of list)` with `break;` (or `.find()`).',
          fixedCode: `let picked = null;
for (const n of [10, 20, 30]) {
  picked = n;
  if (n === 20) break;
}
console.log(picked); // 20`,
          whyFixWorks: '`for...of` respects `break` directly without crossing a callback boundary.',
        },
      ],
      thingsWorthRemembering: [
        '`break` quits the loop; `continue` skips strictly to the next iteration.',
        'Never rely on `.forEach()` for early termination—use `for...of` or `.find()`/`.some()`.',
        'Prefer `for` loops (or advance counters BEFORE `continue`) to avoid stuck `while` loops.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `break` & `continue` Statements',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/break',
          source: 'MDN',
          note: 'Complete syntax guide including labeled loop exits.',
        },
      ],
      relatedTopicIds: [
        'js-flow/for-loop',
        'js-flow/while-do-while',
      ],
    },
    questions: jsFlowQuestions.filter((q) =>
      q.topicId === 'js-flow/break-continue-infinite-loops'
    ),
  },
];
