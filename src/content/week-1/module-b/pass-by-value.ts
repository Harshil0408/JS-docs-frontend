import type { TopicContentBundle } from '@/content/types';
import { passByValueQuestions } from '@/content/week-1/module-b/questions/pass-by-value';

export const passByValueBundle: TopicContentBundle = {
  topicId: 'week-1/pass-by-value',
  guide: {
    sectionHeadings: {
      intro: 'Why Reassigning a Parameter Never Changes the Caller Variable',
      internals: 'What Gets Copied Into Function Parameters',
      fitTitle: 'Cleaner Ways to Return Updated Data',
      avoidTitle: 'Patterns That Confuse Teammates',
    },
    officialDefinition: {
      definition:
        'JavaScript uses strict **pass-by-value (call-by-sharing)** parameter semantics: every function invocation copies the argument’s value (a primitive value or a Heap object pointer) into a distinct local parameter slot, so rebinding the parameter (`param = ...`) never alters the caller’s variable.',
      simpleExplanation:
        'When you pass `dev` into `fn(profile)`, JavaScript copies the pointer address inside `dev` into `profile`. Mutating `profile.role` edits the shared object, whereas `profile = null` only changes the local `profile` copy!',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: 'Call-by-Sharing (Pass-by-Value Reference)',
        explanation:
          'Caller and parameter start pointing at the same Heap object, yet rebinding `param = {}` leaves the caller’s variable pointing to its original object.',
      },
      {
        term: 'Explicit Return Over Out-Param Mutation',
        explanation:
          'Prefer returning `{ ...user, active: true }` cleanly instead of silently mutating caller objects.',
      },
    ],
    basicSyntax: {
      title: 'Parameter Mutation vs Parameter Reassignment',
      code: `function update(obj) {
  obj.edited = true;     // Mutates caller's Heap object!
  obj = { edited: false }; // Rebinds local obj ONLY!
}
const data = { edited: false };
update(data);
console.log(data.edited); // true!`,
      output: 'true',
      parts: [
        { token: 'obj.edited = true', meaning: 'Writes through the copied reference into `data`’s Heap object.' },
        { token: 'obj = { ... }', meaning: 'Redirects local parameter `obj`; caller `data` stays unaffected.' },
      ],
    },
    problemSolved:
      'Many developers wonder: if a function edits `user.role` and the caller sees it, why does setting `user = null` inside the same function leave the caller untouched? Knowing how JavaScript hands data into functions clears up that confusion right away.',
    understanding: [
      'JavaScript always passes arguments by value—even objects and arrays. A called function can never swap out what variable the caller points to.',
      'Objects seem tricky because the "value" inside an object variable is just its Heap address pointer. When you call `updateProfile(dev)`, JavaScript copies that address into the local parameter `profile`.',
      'Because both variables now hold the same address, changing `profile.role = "Senior"` edits the shared object. Yet running `profile = { role: "Intern" }` only swaps the address inside the local parameter, leaving `dev` pointing to the original object.',
    ],
    howItWorks: [
      'When a function starts running, JavaScript sets up local parameter slots and copies the argument values in:',
      '- Passing a number `5` copies the number `5` into the parameter slot.',
      '- Passing an object `@obj_1` copies the address `@obj_1` into the parameter slot.',
      'Inside the function, JavaScript has zero access to the caller’s variable slot itself.',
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
        title: 'Why HTTP middleware enriches `req`, whereas pure reducers return new state',
        scenario:
          'Backend Node HTTP handlers intentionally attach `req.user = ...` on the shared `req` Heap reference passed down middleware chains. Pure state reducers (`(state, action) => nextState`) avoid mutating `state` and return a brand-new object that the store commits.',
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
      'Write helpers that return the new value (`return { ...user, active: true }`) and let the caller decide how to store it.',
    ],
    whenToAvoid: [
      'Avoid silently editing object arguments inside utility functions unless the function name makes mutation obvious (like `resetFormFields(form)`).',
    ],
    thingsWorthRemembering: [
      'JavaScript copies argument values into parameters—for objects, the copied value is the Heap address.',
      'Changing `param.key = x` affects the shared object; changing `param = y` only affects the local function.',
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
    documentationLinks: [
      {
        label: 'MDN: Functions Arguments & Object Parameter Behavior',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions#calling_functions',
        source: 'MDN',
        note: 'How primitive copies vs object reference values enter function parameter bindings.',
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
