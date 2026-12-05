import type { TopicContentBundle } from '@/content/types';
import { iifeModulesQuestions } from '@/content/week-1/module-c/questions/iife-modules';

export const iifeModulesBundle: TopicContentBundle = {
  topicId: 'week-1/iife-modules',
  guide: {
    problemSolved:
      'Before ES Modules (`import`/`export`) existed, loading multiple script tags into a web page dumped every top-level `var` and `function` into `window`, causing silent name collisions and accidental overwrites. An IIFE creates an instant private bubble that runs once without polluting global scope.',
    understanding: [
      'IIFE stands for Immediately Invoked Function Expression: `(function () { ... })()` or `(() => { ... })()`. Instead of defining a function and calling it separately, you wrap the function expression in parentheses and invoke it on the spot.',
      'Why does that matter? Because functions create their own Execution Context and scope. Any variables declared inside the IIFE stay trapped inside it—invisible to the rest of the page.',
      'Combine an IIFE with a closure and return a small public object (`{ increment, getCount }`), and you get the classic Revealing Module Pattern: private internal state + a clean public API.',
    ],
    howItWorks: [
      'Wrapping the function in outer parentheses `(...)` forces JavaScript’s parser to treat it as a Function Expression rather than a Function Declaration (which requires a name and cannot be called immediately with `()`).',
      'Once the IIFE executes and returns its public object, its Call Stack frame pops, while its returned methods retain a closure over private module variables.',
    ],
    practicalExamples: [
      {
        title: 'Revealing Module Pattern with an IIFE',
        context:
          'Keeping an internal counter and secret config private while exposing a minimal public interface.',
        code: `const CounterModule = (() => {
  let count = 0;
  const prefix = "MOD";

  function format(val) {
    return prefix + ":" + val;
  }

  return {
    increment() {
      count += 1;
      return format(count);
    },
    getCount() {
      return count;
    }
  };
})();

console.log(CounterModule.increment());
console.log(CounterModule.getCount(), CounterModule.prefix);`,
        output: 'MOD:1 | 1 undefined',
        explanation:
          '`format`, `prefix`, and `count` cannot be read or overwritten outside `CounterModule`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const mod = (() => {
  let hits = 0;
  return { hit: () => ++hits };
})();
console.log(mod.hit());`,
      steps: [
        {
          label: '1. Evaluate IIFE immediately',
          detail:
            'Anonymous arrow executes immediately, sets `hits = 0`, and returns `{ hit: ƒ }`.',
        },
        {
          label: '2. Store returned API in mod',
          detail: 'IIFE frame pops; `mod.hit` retains closure over `hits`.',
        },
        {
          label: '3. Call mod.hit()',
          detail: 'Increments private `hits` to `1` and logs `1`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'An IIFE seals implementation details inside a one-time scope while returning only intentional public methods.',
      diagram: `Global Scope:  mod ──▶ { hit: ƒ }   (cannot see \`hits\` or helpers)
                          │
                          ▼ [[Environment]]
                    IIFE Scope (Private): let hits = 1;`,
    },
    realWorldUseCases: [
      {
        title: 'Inline `<script>` theme initialization in Next.js before hydration',
        scenario:
          'To prevent a dark-mode flash on page load, apps inject a tiny `<script>` inside `<head>` wrapped in an IIFE `(() => { const theme = localStorage.getItem(...); ... })()` so temporary variables never leak onto `window`.',
      },
      {
        title: 'One-off async initialization (`(async () => { ... })()`) in Node scripts',
        scenario:
          'When running quick Node CLI scripts without top-level `await`, wrapping setup in an async IIFE runs immediately with clean local scope.',
      },
    ],
    commonMistakes: [
      {
        title: 'Exposing a primitive value directly instead of a getter function',
        brokenCode: `const Store = (() => {
  let total = 0;
  return {
    total, // Copies primitive 0 once!
    add: (n) => { total += n; }
  };
})();
Store.add(5);
console.log(Store.total); // Still 0!`,
        explanation:
          'Returning `{ total }` copied the primitive `0` at creation time; future updates to private `let total` never update the property.',
        fix: 'Expose a getter method `getTotal: () => total` or an ES getter `get total() { return total; }`.',
      },
    ],
    whenToUse: [
      'Use IIFEs for inline browser bootstrap scripts (analytics, theme boot) or quick async blocks inside CommonJS scripts.',
    ],
    whenToAvoid: [
      'In modern TypeScript/Next.js applications, prefer standard ES Modules (`import`/`export`) instead of writing manual IIFE module wrappers—ES modules already give every file its own isolated module scope natively.',
    ],
    thingsWorthRemembering: [
      'Parentheses around `(function(){})()` parse it as an expression so it can run immediately.',
      'ES Modules largely replaced IIFE modules for application bundling, yet IIFEs remain handy for inline scripts and understanding closure encapsulation.',
    ],
    furtherExperimentation: [
      {
        title: 'Compare IIFE Module vs Leaky Global Script',
        instruction:
          'Click `CounterModule.increment()`, `Probe Private Vars`, and `External Overwrite: count = 999` side by side.',
        whatToWatch:
          'See how the global counter is corrupted instantly while the IIFE module keeps `privateCount` protected.',
      },
    ],
    relatedTopicIds: [
      'week-1/closures-lexical-env',
      'week-1/function-forms',
      'week-1/var-let-const',
    ],
  },
  questionDistribution: {
    mcq: 2,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: iifeModulesQuestions,
};
