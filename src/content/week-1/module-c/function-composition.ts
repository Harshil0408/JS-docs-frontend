import type { TopicContentBundle } from '@/content/types';
import { functionCompositionQuestions } from '@/content/week-1/module-c/questions/function-composition';

export const functionCompositionBundle: TopicContentBundle = {
  topicId: 'week-1/function-composition',
  guide: {
    sectionHeadings: {
      intro: 'Snapping Small Functions Together Like an Assembly Line',
      internals: 'How pipe() and compose() Move Data Through Stages',
      fitTitle: 'When Composition Cleans Up Code',
      avoidTitle: 'When Plain Step-by-Step Variables Win',
    },
    officialDefinition: {
      definition:
        '**Function composition** chains small single-input (unary) functions so the output of each step feeds directly into the next: `pipe(f, g)(x)` evaluates left-to-right (`g(f(x))`) whereas mathematical `compose(g, f)(x)` runs right-to-left.',
      simpleExplanation:
        'Build an assembly line of tiny tested steps (`trim -> lowercase -> stripSpaces -> slugify`) via `.reduce((val, fn) => fn(val), input)` instead of tangled `d(c(b(a(input))))` nesting.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: '`pipe(...fns)` (Left-to-Right)',
        explanation:
          'Folds steps in natural top-to-bottom / left-to-right reading order using `Array.prototype.reduce`.',
      },
      {
        term: '`tap(fn)` Side-Effect Bridge',
        explanation:
          'Wraps debugging loggers (`const tap = fn => val => { fn(val); return val; }`) so values never turn `undefined` mid-pipeline.',
      },
    ],
    basicSyntax: {
      title: 'Implementing Left-to-Right pipe() Using Array reduce',
      code: `const pipe = (...fns) => (x) => fns.reduce((acc, fn) => fn(acc), x);
const slugify = pipe((s) => s.trim(), (s) => s.toLowerCase(), (s) => s.replace(/\\s+/g, "-"));
console.log(slugify("  Clean Code Rules  "));`,
      output: 'clean-code-rules',
      parts: [
        { token: 'fns.reduce((acc, fn) => fn(acc), x)', meaning: 'Passes output of step `i` cleanly as input to step `i + 1`.' },
        { token: 'Unary stages', meaning: 'Every stage expects 1 value and MUST return 1 value.' },
      ],
    },
    problemSolved:
      'Turning raw form input into clean app data often leads to two messy options: one giant 80-line function, or deeply nested calls like `format(check(clean(raw)))` that you have to read backwards. Function composition lets you snap tiny functions together in plain reading order.',
    understanding: [
      'Function composition links small one-task functions together so the output of step 1 automatically flows straight into step 2.',
      '`pipe(clean, check, format)(input)` runs steps left to right—just like reading top to bottom.',
      '`compose(format, check, clean)(input)` runs right to left (like math notation). Most JavaScript apps prefer `pipe` because reading left to right feels natural.',
    ],
    howItWorks: [
      '`pipe(...fns)` is just a short helper built with `.reduce()`:',
      '`const pipe = (...fns) => (start) => fns.reduce((val, fn) => fn(val), start);`',
      'Because each small function takes one value and returns one value without side effects, you can test, swap, or reuse each piece on its own.',
    ],
    practicalExamples: [
      {
        title: 'User registration transformation pipeline using `pipe`',
        context:
          'Turning messy form input into a clean, validated domain object step by step.',
        code: `const pipe = (...fns) => (initial) =>
  fns.reduce((acc, fn) => fn(acc), initial);

const normalizeName = (u) => ({
  ...u,
  fullName: u.rawName.trim().split(/\\s+/).map(
    (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()
  ).join(" ")
});

const validateEmail = (u) => {
  const email = u.email.trim().toLowerCase();
  return { ...u, email, isEmailValid: /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) };
};

const computeAge = (year) => (u) => ({
  ...u,
  age: Math.max(0, year - u.birthYear)
});

const buildDto = (u) => ({
  fullName: u.fullName,
  email: u.email,
  isEmailValid: u.isEmailValid,
  age: u.age
});

const processUser = pipe(normalizeName, validateEmail, computeAge(2026), buildDto);
console.log(processUser({ rawName: "  asha  patel ", email: " ASHA@MAIL.COM", birthYear: 1999 }));`,
        output: '{ fullName: "Asha Patel", email: "asha@mail.com", isEmailValid: true, age: 27 }',
        explanation:
          'Notice how `computeAge(2026)` uses currying so it fits seamlessly as a unary stage inside `pipe`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const add1 = (x) => x + 1;
const double = (x) => x * 2;
const run = pipe(add1, double);
console.log(run(5));`,
      steps: [
        {
          label: '1. Start reduce with initial = 5',
          detail: '`acc = 5`.',
        },
        {
          label: '2. Stage 1: add1(5)',
          detail: 'Returns `6`. Now `acc = 6`.',
        },
        {
          label: '3. Stage 2: double(6)',
          detail: 'Returns `12`. Final output is `12`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        '`pipe` passes each stage’s return value straight into the next stage’s input.',
      diagram: `Raw User ──▶ [normalizeName] ──▶ [validateEmail] ──▶ [calculateAge] ──▶ Final User DTO`,
    },
    realWorldUseCases: [
      {
        title: 'API response adapters & form submission normalizers',
        scenario:
          'Cleaning whitespace, parsing dates, stripping empty optional keys, and formatting currency totals before sending `POST` payloads.',
      },
      {
        title: 'Combining curried helpers with data pipelines',
        scenario:
          'Utility pipelines and server middleware chains snap composable unary validation and transform functions cleanly together.',
      },
    ],
    commonMistakes: [
      {
        title: 'Adding a `console.log` helper to a pipeline that forgets to return its input',
        brokenCode: `const logIt = (data) => { console.log(data); }; // returns undefined!
// pipe(step1, logIt, step2)(input) -> step2 receives undefined!`,
        explanation:
          'Every stage in `pipe` MUST return a value for the next function in the chain.',
        fix: 'Use a `tap` helper that passes the value through unchanged: `const tap = (fn) => (val) => { fn(val); return val; };`.',
      },
    ],
    whenToUse: [
      'Use `pipe` when data passes through 3 or more clean steps (like cleaning, validating, and formatting user records).',
    ],
    whenToAvoid: [
      'Avoid forcing `pipe` onto a short 2-line script where simple `const a = ...; const b = ...;` is easier to read and gives cleaner IDE tooltips.',
    ],
    thingsWorthRemembering: [
      '`pipe` runs left to right; `compose` runs right to left.',
      'Every step in a pipeline must return a value for the next step.',
      'Combining currying with `pipe` lets you pass settings upfront cleanly.',
    ],
    furtherExperimentation: [
      {
        title: 'Inspect intermediate JSON outputs stage by stage',
        instruction:
          'Edit `rawName`, `email`, and `birthYear` in the Composition Pipeline Lab or switch to the Invalid Email sample.',
        whatToWatch:
          'Watch how each step only adds or refines fields cleanly before `buildFinalUser` outputs the final DTO.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Array.prototype.reduce() Composition Pipelines',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce#function_sequential_piping',
        source: 'MDN',
        note: 'Sequential function piping pattern via Array.prototype.reduce.',
      },
    ],
    relatedTopicIds: [
      'week-1/currying-partial-application',
      'week-1/callbacks-hof',
      'week-1/pure-functions-side-effects',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: functionCompositionQuestions,
};
