import type { TopicContentBundle } from '@/content/types';
import { curryingPartialApplicationQuestions } from '@/content/week-1/module-c/questions/currying-partial-application';

export const curryingPartialApplicationBundle: TopicContentBundle = {
  topicId: 'week-1/currying-partial-application',
  guide: {
    sectionHeadings: {
      intro: 'Pre-Filling Shared Settings Instead of Repeating Arguments',
      internals: 'How Nested Closures Save Earlier Values',
      fitTitle: 'Best Uses for Currying & Partial Helpers',
      avoidTitle: 'When Regular Object Options Are Easier',
    },
    officialDefinition: {
      definition:
        '**Currying** transforms an $n$-arity function `f(a, b, c)` into a nested chain of unary closures `f(a)(b)(c)`, while **partial application** pre-fixes a subset of arguments upfront (`fn.bind(...)` or wrapper) returning a specialized function accepting the remaining inputs.',
      simpleExplanation:
        'Lock shared settings like a base URL or currency multiplier in step 1 so callers elsewhere only pass the final changing value without repeating configuration arguments.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Currying (`f(a)(b)(c)`)',
        explanation:
          'Takes ONE argument per call, storing it inside a closure chain until the final parameter evaluates.',
      },
      {
        term: 'Partial Application',
        explanation:
          'Fixes 1 or more initial arguments right away (`const gst18 = calcTax.bind(null, 0.18)` or wrapper closure) leaving fewer inputs for callers.',
      },
    ],
    basicSyntax: {
      title: 'Step-by-Step Curried Closure vs Direct Partial Helper',
      code: `const applyTax = (rate) => (amount) => Number((amount * (1 + rate)).toFixed(2));
const withGst18 = applyTax(0.18);
console.log(withGst18(100), withGst18(250));`,
      output: '118 295',
      parts: [
        { token: 'applyTax(0.18)', meaning: 'Binds `rate = 0.18` in a closure and returns `(amount) => ...`.' },
        { token: 'withGst18(100)', meaning: 'Evaluates inner closure cleanly using saved `0.18`.' },
      ],
    },
    problemSolved:
      'You often call the same helper many times while the first one or two settings (like a tax rate, API path, or log label) stay the exact same every time. Repeating those settings on every call adds clutter and invites copy-paste bugs. Currying lets you lock settings in once and reuse a simpler function everywhere.',
    understanding: [
      'Currying turns one function with several inputs like `calc(tax, discount, price, qty)` into a chain of one-input steps: `calc(tax)(discount)(price)(qty)`.',
      'Each step accepts one value, remembers it in a closure, and returns the next waiting function until the final argument arrives.',
      'A close partner is partial application: pre-filling one or two known arguments upfront (like `const calcIndiaTax = calc(18)`) so the rest of your app only passes the changing price or item.',
    ],
    howItWorks: [
      'Behind the scenes, currying works because of closures. Calling `const withGst = curriedPrice(18)` finishes the outer function and stores `taxPct = 18` inside the returned function’s captured environment.',
      'Calling `withGst(20)` wraps one more closure holding `discountPct = 20`. Because neither step modifies those saved settings, you can create many preset calculators safely side by side.',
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
        title: 'API client factories and permission middleware',
        scenario:
          '`const requireRole = (role) => (handler) => (req) => ...` lets server HTTP routes compose reusable authorization checks cleanly.',
      },
      {
        title: 'Parameterized DOM callbacks & form field updaters',
        scenario:
          '`const updateField = (field) => (event) => updateState(field, event.target.value)` eliminates repetitive boilerplate handlers per form field.',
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
      'Use currying or partial application when making reusable presets (`withAuth`, `withLogger`, `updateField("email")`) or one-input functions for `pipe()`.',
    ],
    whenToAvoid: [
      'Avoid forcing deep 4–5 step currying (`fn(a)(b)(c)(d)(e)`) if callers always pass every option at once—a plain options object (`fn({ a, b, c })`) is much easier to read.',
    ],
    thingsWorthRemembering: [
      'Currying turns `f(a, b, c)` into one-argument steps `f(a)(b)(c)`.',
      'Partial application pre-fills just part of the arguments upfront.',
      'Both work because returned closures keep earlier arguments alive.',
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
    documentationLinks: [
      {
        label: 'MDN: Closures & Function.prototype.bind() Partial Application',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind',
        source: 'MDN',
        note: 'Preset argument specialization via closures and bind.',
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
