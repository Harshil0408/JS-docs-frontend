import type { TopicContentBundle } from '@/content/types';
import { iifeModulesQuestions } from '@/content/week-1/module-c/questions/iife-modules';

export const iifeModulesBundle: TopicContentBundle = {
  topicId: 'week-1/iife-modules',
  guide: {
    sectionHeadings: {
      intro: 'Running Setup Code Safely Without Touching Global Scope',
      internals: 'How Wrapping in Parentheses Creates a Private Bubble',
      fitTitle: 'Good Times to Use an IIFE',
      avoidTitle: 'When ES Modules Are Better',
    },
    problemSolved:
      'Before `import` and `export` existed in browsers, dropping two script files onto the same web page meant all top-level variables shared one giant global room—and overwrote each other. An IIFE was invented to give a block of code its own private scope right away.',
    understanding: [
      'IIFE stands for Immediately Invoked Function Expression: `(function () { ... })()`. Instead of declaring a function and calling it later, you wrap it in parentheses and run it on the spot with `()`.',
      'Because every function creates a private scope, any variables inside stay hidden from the outside page.',
      'Return a small object with helper methods (`{ increment, getCount }`) from that IIFE, and you keep private internal variables safe while exposing only a clean public API.',
    ],
    howItWorks: [
      'Putting parentheses `(function() { ... })` around the function tells JavaScript to treat it as a value expression instead of a regular declaration—so adding `()` at the end calls it immediately.',
      'Once that setup runs and returns the public object, its stack frame pops while its returned methods keep their closure over the private variables.',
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
      'Use an IIFE when you need a quick inline script (like a small theme-loader script in HTML) that must stay private.',
    ],
    whenToAvoid: [
      'In modern JS or Next.js projects, just use standard `import` / `export` files—every module file already keeps its variables private by default.',
    ],
    thingsWorthRemembering: [
      'Parentheses `(function(){})()` tell JavaScript to run the function immediately instead of waiting for a name lookup.',
      'ES Modules replaced IIFEs for daily app architecture, though IIFEs still teach how closures hide private state.',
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
