import type { TopicContentBundle } from '@/content/types';
import { functionCompositionQuestions } from '@/content/week-1/module-c/questions/function-composition';

export const functionCompositionBundle: TopicContentBundle = {
  topicId: 'week-1/function-composition',
  guide: {
    problemSolved:
      'Transforming raw API responses or form inputs often creates either a huge monolithic function doing five unrelated things at once, or deeply nested calls like `buildUser(calcAge(validateEmail(trimName(raw))))` that you have to read backward inside-out.',
    understanding: [
      'Function composition snaps small, single-purpose unary functions together into a clean assembly line where the output of step 1 automatically becomes the input to step 2, and so on.',
      '`pipe(fnA, fnB, fnC)(input)` runs functions left-to-right—matching the exact order data flows through your mind: normalize → validate → enrich → format.',
      '`compose(fnC, fnB, fnA)(input)` does the exact same thing right-to-left (mirroring mathematical `f(g(h(x)))`). Most modern frontend codebases prefer `pipe` because reading top-to-bottom / left-to-right feels more natural.',
    ],
    howItWorks: [
      '`pipe(...fns)` is literally a 3-line wrapper around `Array.prototype.reduce`:',
      '`const pipe = (...fns) => (initial) => fns.reduce((value, fn) => fn(value), initial);`',
      'Because every function in the pipe accepts one value and returns one value (often a new immutable object), stages can be tested in isolation, reordered, or reused across different pipelines.',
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
          'Libraries like `ramda`, `remeda`, and middleware chains in Express/Redux rely on composable unary stages.',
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
      'Use `pipe` when data passes through 3+ sequential, pure transformations that are easier to read and test individually.',
    ],
    whenToAvoid: [
      'Avoid over-abstracting a simple 2-line transformation into `pipe` if plain sequential `const a = ...; const b = ...;` is clearer and better typed in TypeScript.',
    ],
    thingsWorthRemembering: [
      '`pipe` executes left-to-right (`reduce`); `compose` executes right-to-left (`reduceRight`).',
      'Zero functions in `pipe()` should cleanly act as an identity function `x => x`.',
      'Mixing currying with `pipe` lets multi-arg transforms accept configuration upfront and data last.',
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
