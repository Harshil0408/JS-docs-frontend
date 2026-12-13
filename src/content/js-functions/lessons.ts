import type { TopicContentBundle } from '@/content/types';
import { jsFunctionsQuestions } from '@/content/js-functions/questions';

export const JS_FUNCTIONS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-functions/declaration-params-return',
    guide: {
      sectionHeadings: {
        intro: 'Building Reusable Logic Blocks: Declarations, Inputs & `return` Outputs',
        internals: 'Parameters vs Arguments, Local Scope, `undefined` Returns & ASI Trap',
      },
      officialDefinition: {
        definition:
          'A JavaScript function declaration (`function name(param1, param2) { ... }`) binds a reusable callable `Function` object hoisted to its enclosing scope, accepting call-site arguments into local parameter variables and handing back a single value via `return` (defaulting to `undefined`).',
        simpleExplanation:
          'Functions stop copy-pasting the same tax, validation, or formatting code everywhere: you write the recipe once (`parameters`), pass fresh inputs whenever calling it (`arguments`), and `return` the computed result.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Parameter vs Argument',
          explanation:
            '**Parameters** (`price, qty`) are placeholder names listed in the function header; **Arguments** (`250, 3`) are concrete values passed inside `calcTotal(250, 3)`.',
        },
        {
          term: '`return` vs `console.log`',
          explanation:
            '`console.log(val)` only prints text to stdout for debugging (function still returns `undefined`); `return val` immediately exits the function and delivers `val` back to the caller expression.',
        },
      ],
      basicSyntax: {
        title: 'Anatomy of a Clear JavaScript Function',
        code: `function calcDiscountedTotal(price, discountPercent) {
  const saved = (price * discountPercent) / 100;
  return price - saved;
}

const bill = calcDiscountedTotal(500, 20);
console.log("Final bill:", bill);`,
        output: 'Final bill: 400',
        parts: [
          { token: 'function calcDiscountedTotal', meaning: 'Hoisted declaration accessible inside its scope.' },
          { token: '(price, discountPercent)', meaning: 'Two local parameter bindings created fresh on each call.' },
          { token: 'return price - saved;', meaning: 'Stops execution immediately and passes `400` back into `bill`.' },
        ],
      },
      problemSolved:
        'Beginners frequently confuse `console.log()` with `return` (wondering why `total + 10` gives `NaN`), ignore code after `return`, or insert a newline right after `return` breaking object returns via ASI.',
      understanding: [
        '**Local variables die cleanly on return:** `const saved` exists ONLY while `calcDiscountedTotal(...)` runs—re-calling the function allocates fresh local bindings with zero collision.',
        '**Single responsibility keeps functions easy to read:** Pass explicit parameters in and return outputs cleanly rather than mutating unrelated outer variables.',
      ],
      howItWorks: [
        'Each invocation pushes a fresh Execution Context onto the Call Stack mapping arguments -> parameters (`undefined` if omitted). When `return` executes (or closing `}` arrives), the frame pops and hands the return value to the caller.',
      ],
      practicalExamples: [
        {
          title: 'Returning early cleanly without confusing `console.log` vs `return`',
          level: 'practical',
          context:
            'Compute a readable greeting message and reuse that return string inside another expression.',
          code: `function buildGreeting(name) {
  if (!name || !name.trim()) {
    return "Hello, guest!";
  }
  return "Hello, " + name.trim() + "!";
}

const header = buildGreeting("  Rohan ") + " Welcome back.";
console.log(header);`,
          output: 'Hello, Rohan! Welcome back.',
          explanation:
            'Because `buildGreeting` returns a string instead of only logging it, callers can concatenate or pass it onward freely.',
        },
      ],
      commonMistakes: [
        {
          title: 'Putting a newline between `return` and a `{ ... }` object literal (ASI bug)',
          brokenCode: `function makePoint(x, y) {
  return
  { x: x, y: y }; // JS inserts ; right after return -> returns undefined!
}`,
          explanation: 'Automatic Semicolon Insertion sees `return` followed by a line break and finishes `return;` immediately!',
          fix: 'Keep `{` (or `(`) on the same line right next to `return`.',
          fixedCode: `function makePoint(x, y) {
  return { x, y };
}
console.log(makePoint(3, 4));`,
          whyFixWorks: '`return {` prevents ASI from terminating the `return` statement prematurely.',
        },
      ],
      thingsWorthRemembering: [
        'Every function returns `undefined` by default unless an explicit `return value` runs.',
        'Never drop a bare newline between `return` and an object/multiline expression without `(` on the `return` line.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Functions & Return Statements',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions',
          source: 'MDN',
          note: 'Declarations, parameters, local scope, and return value behavior.',
        },
      ],
      relatedTopicIds: [
        'js-functions/default-and-rest-params',
        'week-1/function-forms',
      ],
    },
    questions: jsFunctionsQuestions.filter(
      (q) => q.topicId === 'js-functions/declaration-params-return'
    ),
  },
  {
    topicId: 'js-functions/default-and-rest-params',
    guide: {
      sectionHeadings: {
        intro: 'Flexible Signatures: Default Values & Variadic Rest Parameters',
        internals: '`undefined`-Only Default Triggers, Fresh Call Evaluation & `...rest` vs `arguments`',
      },
      officialDefinition: {
        definition:
          'Default parameters (`param = fallbackExpr`) assign fallback values whenever an argument is omitted or explicitly `undefined`, while a final rest parameter (`...rest`) gathers any trailing call-site arguments into a genuine `Array` instance.',
        simpleExplanation:
          'Give optional parameters clean built-in fallbacks without cluttering the function body with `if (param === undefined)` checks, and accept variable argument lists cleanly with `...items`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Default Parameter (`param = value`)',
          explanation:
            'Activates ONLY when passed `undefined` or omitted! Passing `null`, `0`, or `""` preserves those actual caller values.',
        },
        {
          term: 'Rest Parameter (`...args`)',
          explanation:
            'Must be the very LAST parameter; collects remaining arguments into a genuine `Array` (unlike legacy `arguments`).',
        },
      ],
      basicSyntax: {
        title: 'Default Parameters + Trailing Rest Array',
        code: `function buildTagLine(prefix = "Tag", ...tags) {
  return prefix + ": " + tags.join(", ");
}

console.log(buildTagLine(undefined, "js", "dom"));
console.log(buildTagLine("Topic", "functions"));`,
        output: 'Tag: js, dom\nTopic: functions',
        parts: [
          { token: 'prefix = "Tag"', meaning: 'Passing `undefined` triggers `"Tag"` fallback cleanly.' },
          { token: '...tags', meaning: 'Real `Array` (`["js", "dom"]`) supporting `.join()`, `.filter()`, and `.map()`.' },
        ],
      },
      problemSolved:
        'Using `param = param || fallback` inside function bodies overwrites valid `0` and `false` callers, while using the legacy `arguments` keyword fails inside arrow functions and lacks `.map`/`.filter`.',
      understanding: [
        '**Fresh default objects per call:** Writing `items = []` evaluates `[]` newly on every call missing `items` — never shared globally between calls!',
        '**Left-to-right scope:** `function box(w, h = w)` works because `w` initialized before `h`; reading a *later* parameter triggers a TDZ `ReferenceError`.',
      ],
      howItWorks: [
        'Each function invocation creates an isolated parameter environment record evaluated left-to-right before entering the body.',
      ],
      practicalExamples: [
        {
          title: 'Configurable numeric formatter pairing defaults with variadic numbers',
          level: 'practical',
          context:
            'Aggregate variable amounts while preserving clean currency formatting defaults.',
          code: `function sumWithLabel(label = "Total", ...amounts) {
  const total = amounts.reduce((acc, n) => acc + n, 0);
  return label + ": " + total;
}

console.log(sumWithLabel(undefined, 15, 25, 10));
console.log(sumWithLabel("Tax", 5, 3));`,
          output: 'Total: 50\nTax: 8',
          explanation:
            '`...amounts` receives `[15, 25, 10]` as a true array ready for `.reduce(..., 0)` cleanly.',
        },
      ],
      commonMistakes: [
        {
          title: 'Placing a rest parameter before trailing parameters',
          brokenCode: `function broken(...items, last) {} // SyntaxError!`,
          explanation: 'A rest parameter must ALWAYS be the last element in the parameter list.',
          fix: 'Move required named parameters ahead of `...rest` or split arguments after receiving them.',
          fixedCode: `function clean(first, ...rest) {
  return { first, rest };
}
console.log(clean("a", "b", "c"));`,
          whyFixWorks: 'Named leading params bind first; `...rest` collects everything remaining at the end.',
        },
      ],
      thingsWorthRemembering: [
        'Defaults fire on `undefined` ONLY (`null` stays `null`).',
        'Use `...rest` instead of legacy `arguments` — it produces a real `Array` and works cleanly in arrow functions.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Default Parameters & Rest Parameters',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Default_parameters',
          source: 'MDN',
          note: 'Undefined-trigger semantics, call-time evaluation, and rest parameter syntax.',
        },
      ],
      relatedTopicIds: [
        'js-functions/declaration-params-return',
        'js-objects/destructuring-shorthand-computed',
      ],
    },
    questions: jsFunctionsQuestions.filter(
      (q) => q.topicId === 'js-functions/default-and-rest-params'
    ),
  },
  {
    topicId: 'js-functions/recursion-fundamentals',
    guide: {
      sectionHeadings: {
        intro: 'Solving Self-Similar Trees With Base Cases & Recursive Steps',
        internals: 'Base Cases, Shrinking Subproblems, Stack Unwinding & Loop Trade-Offs',
      },
      officialDefinition: {
        definition:
          'Recursion occurs when a function solves a problem by invoking itself on smaller subproblems until reaching a terminating base case (`return` without recursing), then combining nested frame results back up the Call Stack.',
        simpleExplanation:
          'Think of nested folders or DOM comment threads of unknown depth: a recursive helper handles ONE node plus calls itself on each child folder until hitting empty leaves.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Base Case',
          explanation:
            'The stopping guard checked FIRST (`if (n <= 1) return 1;`) so recursion halts cleanly instead of overflowing the Call Stack.',
        },
        {
          term: 'Recursive Step',
          explanation:
            'Calls the same function with STRICTLY smaller/shallower input (`n - 1` or `childNode`) and remembers to `return` the combined value.',
        },
      ],
      basicSyntax: {
        title: 'Base Case + Shrinking Step Countdown & Tree Traversal',
        code: `function sumUpTo(n) {
  if (n <= 0) return 0;      // Base case stops recursion cleanly
  return n + sumUpTo(n - 1); // Recursive step shrinks n
}

console.log(sumUpTo(4));`,
        output: '10',
        parts: [
          { token: 'if (n <= 0) return 0;', meaning: 'Protects against 0 AND negative calls looping forever.' },
          { token: 'return n + sumUpTo(n - 1);', meaning: 'Waits for smaller subproblem result, adds `n`, and returns upward.' },
        ],
      },
      problemSolved:
        'Flat `for` loops break when navigating arbitrarily nested menus, JSON trees, or folder structures without hardcoding fixed nesting levels.',
      understanding: [
        '**Watch call stack depth:** Typical JS engines throw `RangeError: Maximum call stack size exceeded` around ~10,000 stacked frames (engines do NOT enforce tail-call elimination in practice).',
        '**Recursion vs Iteration rule of thumb:** Use plain `for` loops for flat arrays/math loops (`O(1)` stack space), and save recursion for genuinely branching trees or divide-and-conquer hierarchies.',
      ],
      howItWorks: [
        'Each recursive invocation pushes a new stack frame onto the Call Stack holding its own parameter values. Once the base frame returns, frames pop one-by-one delivering values upward.',
      ],
      practicalExamples: [
        {
          title: 'Finding a nested menu route inside an arbitrary navigation tree',
          level: 'engineering',
          context:
            'Search nested sidebar sections of any depth cleanly in ~8 lines of readable code.',
          code: `function findLabel(node, targetId) {
  if (!node) return null;
  if (node.id === targetId) return node.label;
  for (const child of node.children ?? []) {
    const match = findLabel(child, targetId);
    if (match !== null) return match;
  }
  return null;
}

const nav = { id: "root", label: "Home", children: [{ id: "js", label: "JavaScript" }] };
console.log(findLabel(nav, "js"));`,
          output: 'JavaScript',
          explanation:
            'Returns immediately when a subtree finds `"targetId"`, avoiding unnecessary traversal.',
        },
      ],
      commonMistakes: [
        {
          title: 'Forgetting `return` before the recursive function call or skipping negative guards',
          brokenCode: `function sumDown(n) {
  if (n === 0) return 0;
  n + sumDown(n - 1); // missing return -> returns undefined!
}`,
          explanation: 'Parent frames compute `n + undefined` -> `undefined` without forwarding `return`, and negative `n` blows the call stack.',
          fix: 'Guard `n <= 0` and include `return` on the recursive branch.',
          fixedCode: `function sumDown(n) {
  if (n <= 0) return 0;
  return n + sumDown(n - 1);
}
console.log(sumDown(4)); // 10`,
          whyFixWorks: '`n <= 0` catches negatives safely while `return` delivers summed values back up.',
        },
      ],
      thingsWorthRemembering: [
        'Check your base case handles boundary/invalid inputs (`<= 0`, `!node`) FIRST.',
        'Prefer simple `for`/`while` loops for flat 1D sequences; use recursion for nested trees or nested data structures.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Recursion (Functions Guide)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions#recursion',
          source: 'MDN',
          note: 'Call stack unwinding and tree traversal examples.',
        },
      ],
      relatedTopicIds: [
        'js-functions/declaration-params-return',
        'week-1/call-stack',
      ],
    },
    questions: jsFunctionsQuestions.filter(
      (q) => q.topicId === 'js-functions/recursion-fundamentals'
    ),
  },
];
