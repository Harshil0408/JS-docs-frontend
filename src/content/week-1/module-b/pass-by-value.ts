import type { TopicContentBundle } from '@/content/types';
import { passByValueQuestions } from '@/content/week-1/module-b/questions/pass-by-value';

export const passByValueBundle: TopicContentBundle = {
  topicId: 'week-1/pass-by-value',
  guide: {
    problemSolved:
      'Developers often get confused when a helper function changes `user.role` and the caller sees it, yet setting `user = null` inside the same helper leaves the caller’s variable unchanged. Knowing how JavaScript passes arguments clears up this apparent contradiction.',
    understanding: [
      'JavaScript is strictly pass-by-value for ALL function arguments—even objects and arrays. There is no C++/C# style pass-by-reference where a function can swap out the caller’s own variable binding.',
      'Here is why objects *feel* like pass-by-reference: when you pass an object into `updateProfile(dev)`, the "value" stored inside `dev` on the Stack is a Heap pointer (`@obj_1`). JavaScript copies that pointer value into the function’s local parameter `profile`.',
      'Now both the caller’s `dev` and `updateProfile`’s local `profile` point to `@obj_1`. Mutating `profile.role = "Senior"` alters `@obj_1`, so `dev.role` changes too. Yet reassigning `profile = { role: "Intern" }` only updates the local parameter slot inside `updateProfile`—leaving `dev` pointing to `@obj_1`.',
    ],
    howItWorks: [
      'When `updateProfile(dev)` is invoked, its Function Execution Context allocates a fresh binding named `profile` initialized with the exact `RuntimeVal` evaluated from `dev`:',
      '- If `dev` was a number `5`, `profile` receives `5`.',
      '- If `dev` was `@obj_1`, `profile` receives `@obj_1`.',
      'In neither case does `updateProfile` know the variable name `dev` or hold a pointer to `dev`’s Stack slot.',
    ],
    practicalExamples: [
      {
        title: 'Mutating parameter property vs reassigning parameter',
        context:
          'Demonstrating both effects inside the same helper call.',
        code: `function updateProfile(profile) {
  profile.role = "Senior";
  profile = { role: "Replaced Locally" };
  console.log("inside:", profile.role);
}

let dev = { role: "Junior" };
updateProfile(dev);
console.log("outside:", dev.role);`,
        output: 'inside: Replaced Locally | outside: Senior',
        explanation:
          '`profile.role = "Senior"` mutated the shared Heap object seen by `dev`. Reassigning `profile = { ... }` pointed the local parameter elsewhere.',
      },
      {
        title: 'Pure replacement pattern: return the new value',
        context:
          'How real helpers safely transform caller objects or arrays.',
        code: `function promoteDeveloper(profile) {
  return { ...profile, role: "Senior" };
}

let dev = { role: "Junior" };
dev = promoteDeveloper(dev);
console.log(dev.role);`,
        output: 'Senior',
        explanation:
          'Instead of mutating `profile` or trying to overwrite the parameter, returning a fresh copy keeps the helper predictable.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `function rename(u) {
  u.name = "Asha";
  u = { name: "Other" };
}
let person = { name: "Init" };
rename(person);`,
      steps: [
        {
          label: '1. Allocate person',
          detail: 'Global `person` points to `@obj_1 { name: "Init" }`.',
        },
        {
          label: '2. Invoke rename(person)',
          detail:
            '`rename()` frame creates local parameter `u` holding a copy of pointer `@obj_1`.',
        },
        {
          label: '3. u.name = "Asha"',
          detail: 'Follows `@obj_1` and mutates `name` to `"Asha"`.',
        },
        {
          label: '4. u = { name: "Other" } & return',
          detail:
            'Local `u` switches to `@obj_2`. Frame pops; Global `person` still points to `@obj_1 { name: "Asha" }`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Parameter `u` starts with a copy of `person`’s pointer, then diverges on reassignment.',
      diagram: `Caller (Global)            rename() Frame (Popped on return)
person: @obj_1 ────┐       u: @obj_1 ──(reassigned)──▶ @obj_2 { name:"Other" }
                   │
                   ▼
             @obj_1 { name: "Asha" }`,
    },
    realWorldUseCases: [
      {
        title: 'Why Express/Fastify middleware mutates `req`, whereas React reducers return new state',
        scenario:
          'Backend middleware intentionally attaches `req.user = ...` on the shared `req` Heap reference passed down the chain. Frontend reducers (`(state, action) => nextState`) avoid mutating `state` and return a brand-new object that the caller stores.',
      },
    ],
    commonMistakes: [
      {
        title: 'Writing a `clearArray(arr)` helper that assigns `arr = []`',
        brokenCode: `let queue = ["task1", "task2"];
function clearArray(arr) {
  arr = []; // Only clears local parameter!
}
clearArray(queue);
console.log(queue.length); // 2, not 0!`,
        explanation:
          'Reassigning `arr = []` has zero effect on `queue` in the caller scope.',
        fix: 'Either return `[]` (`queue = clearArray()`) or, if in-place mutation is genuinely desired, set `arr.length = 0`.',
      },
    ],
    whenToUse: [
      'Return new values from helper functions and let the caller reassign its own state (`state = transform(state)`).',
    ],
    whenToAvoid: [
      'Avoid mutating object parameters silently inside utility functions unless the function name explicitly communicates mutation (like `hydrateRequest(req)`).',
    ],
    thingsWorthRemembering: [
      'JavaScript passes all arguments by value; for objects, that value is the Heap reference pointer.',
      'Mutating properties on an object parameter is visible outside; reassigning the parameter variable is NEVER visible outside.',
    ],
    furtherExperimentation: [
      {
        title: 'Watch the `profile` parameter slot during execution',
        instruction:
          'Open `8. Function Argument Behavior` in the Memory Visualizer and step line-by-line inside `updateProfile`.',
        whatToWatch:
          'Watch the arrow from `profile` share `@obj_1` with `dev`, then watch the arrow jump to `@obj_2` on reassignment.',
      },
    ],
    relatedTopicIds: [
      'week-1/primitive-vs-reference',
      'week-1/object-references-mutation',
      'week-1/pure-functions-side-effects',
    ],
  },
  questionDistribution: {
    mcq: 2,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: passByValueQuestions,
};
