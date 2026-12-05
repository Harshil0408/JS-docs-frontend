import type { TopicContentBundle } from '@/content/types';
import { curryingPartialApplicationQuestions } from '@/content/week-1/module-c/questions/currying-partial-application';

export const curryingPartialApplicationBundle: TopicContentBundle = {
  topicId: 'week-1/currying-partial-application',
  guide: {
    problemSolved:
      'In real applications, you often call the same helper dozens of times where the first one or two configuration arguments (like tax rate, base API URL, or logger prefix) never change. Repeating those arguments everywhere adds clutter and risk of inconsistent defaults.',
    understanding: [
      'Currying transforms a function taking multiple arguments like `calc(tax, discount, price, qty)` into a chain of single-argument functions: `calc(tax)(discount)(price)(qty)`.',
      'Each step receives one argument, saves it inside a closure, and returns the next function waiting for the remaining argument—until the last call receives the final input and runs the calculation.',
      'Closely related is **partial application**: fixing *some* of a function’s arguments upfront (one or more at a time) to produce a specialized, reusable function—for example, locking in `18%` tax and `10%` promo discount once to build a `promoPrice(price)(qty)` calculator you can pass into `.map()` or reuse across checkout cards.',
    ],
    howItWorks: [
      'Currying relies directly on closures. Calling `const withGst = curriedPrice(18)` executes the outermost function and pops it off the Call Stack, leaving `taxPercent = 18` alive inside the returned function’s `[[Environment]]`.',
      'Calling `const festivalPromo = withGst(20)` creates a second nested closure capturing `discountPercent = 20` on top of `taxPercent = 18`. Because nothing mutates those outer bindings, `withGst` can spawn dozens of independent presets simultaneously.',
    ],
    practicalExamples: [
      {
        title: 'Reusable pricing presets with currying',
        context:
          'Building specialized calculators from one general curried pricing function.',
        code: `const curriedPrice =
  (taxPct) =>
  (discountPct) =>
  (basePrice) =>
  (qty) => {
    const subtotal = basePrice * qty;
    const discounted = subtotal * (1 - discountPct / 100);
    return Number((discounted * (1 + taxPct / 100)).toFixed(2));
  };

const gst18 = curriedPrice(18);
const gst18Festival = gst18(15);

console.log("Laptop:", gst18Festival(50000)(1));
console.log("Mouse:", gst18Festival(1000)(2));`,
        output: 'Laptop: 50150 | Mouse: 2006',
        explanation:
          '`gst18Festival` locks in 18% tax and 15% discount via nested closures so callers only supply item price and quantity.',
      },
      {
        title: 'Event handler factory in React (partial application)',
        context:
          'Passing an item ID cleanly without inline JSX arrow boilerplate when reused across lists.',
        code: `const handleSelect = (id) => (event) => {
  return { selectedId: id, eventType: event.type };
};

const onRowClick = handleSelect("row_42");
console.log(onRowClick({ type: "click" }));`,
        output: '{ selectedId: "row_42", eventType: "click" }',
        explanation:
          '`onClick={handleSelect(item.id)}` pre-applies `item.id` while React later supplies the `event` argument.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const add = (a) => (b) => a + b;
const add10 = add(10);
console.log(add10(5));`,
      steps: [
        {
          label: '1. Call add(10)',
          detail:
            'Outer frame captures `a = 10` in a closure and returns `(b) => a + b`, assigned to `add10`.',
        },
        {
          label: '2. Call add10(5)',
          detail:
            'Inner frame sets `b = 5`, resolves `a = 10` via closure `[[Environment]]`, and returns `15`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Each curried call adds one captured argument layer until the innermost function evaluates.',
      diagram: `curriedPrice(18)  ──▶ Closure Env 1: { tax: 18 }
      │
     (10)         ──▶ Closure Env 2: { tax: 18, discount: 10 }
      │
    (1200)        ──▶ Closure Env 3: { tax: 18, discount: 10, base: 1200 }
      │
     (2)          ──▶ Evaluates all captured args -> ₹2548.8`,
    },
    realWorldUseCases: [
      {
        title: 'API client factories and permission guards',
        scenario:
          '`const requireRole = (role) => (handler) => (req) => ...` lets Next.js API routes compose reusable authorization middleware cleanly.',
      },
      {
        title: 'Parameterized React callbacks & form field updaters',
        scenario:
          '`const updateField = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))` eliminates repetitive handler functions per form input.',
      },
    ],
    commonMistakes: [
      {
        title: 'Calling a curried function with comma-separated arguments (`f(a, b, c)`)',
        brokenCode: `const multiply = (a) => (b) => a * b;
console.log(multiply(3, 4)); // Logs [Function], NOT 12!`,
        explanation:
          'Passing `(3, 4)` ignores the second argument `4` and returns the inner `(b) => 3 * b` function.',
        fix: 'Call strictly curried functions one argument per call (`multiply(3)(4)`) or support both with an explicit auto-curry wrapper.',
      },
    ],
    whenToUse: [
      'Use currying/partial application when specializing configuration upfront (`withAuth`, `withLogger`, `updateField("email")`) or building unary functions for `pipe()`/`compose()`.',
    ],
    whenToAvoid: [
      'Avoid forcing deep 5-argument currying (`fn(a)(b)(c)(d)(e)`) on helpers that callers always invoke all at once—standard named object options (`fn({ a, b, c, d, e })`) are far clearer.',
    ],
    thingsWorthRemembering: [
      'Currying turns `f(a, b, c)` into chained unary calls `f(a)(b)(c)`.',
      'Partial application fixes any subset of arguments upfront (`f(a)` -> `(b, c) => ...`).',
      'Both rely on closures retaining earlier arguments after outer calls return.',
    ],
    furtherExperimentation: [
      {
        title: 'Watch captured stages update live',
        instruction:
          'Change Tax %, Discount %, Base Price, and Quantity in the Currying Playground.',
        whatToWatch:
          'Inspect how Stage 1, Stage 2, and Stage 3 closure boxes accumulate arguments before Stage 4 computes the final price.',
      },
    ],
    relatedTopicIds: [
      'week-1/closures-lexical-env',
      'week-1/function-composition',
      'week-1/callbacks-hof',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: curryingPartialApplicationQuestions,
};
