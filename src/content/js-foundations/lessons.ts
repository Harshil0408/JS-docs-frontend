import type { TopicContentBundle } from '@/content/types';
import { FOUNDATIONS_EXTRA_QUESTIONS } from '@/content/foundations-extra-questions';
import { jsFoundationsQuestions } from '@/content/js-foundations/questions';

export const JS_FOUNDATIONS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-foundations/what-is-programming',
    guide: {
      sectionHeadings: {
        intro: 'Why Software Exists: Giving Exact Instructions to a Literal Machine',
        internals: 'From Human Thought to Precise Step-by-Step Logic',
      },
      officialDefinition: {
        definition:
          'Programming is writing clear, unambiguous step-by-step instructions (called algorithms) in a formal language so a computer can process inputs, make decisions, and produce outputs consistently.',
        simpleExplanation:
          'Humans handle vague requests like "make some tea" using common sense. A computer has zero common sense—it executes every instruction literally, in exact order, one step at a time.',
        specOrigin: 'tooling-foundations',
      },
      keyTerms: [
        {
          term: 'Algorithm',
          explanation:
            'A finite, ordered recipe of steps that solves a problem reliably for valid inputs.',
        },
        {
          term: 'Source Code',
          explanation:
            'The readable text instructions written by a developer before translation for the machine.',
        },
        {
          term: 'Bug',
          explanation:
            'Any flaw where code fails to run or produces an unintended result because the instructions did not match every case.',
        },
        {
          term: 'Logic',
          explanation:
            'Exact cause-and-effect rules ("if X is true, do A; otherwise do B") driving software behavior.',
        },
      ],
      problemSolved:
        'Imagine writing instructions for making a peanut-butter sandwich for someone who takes every sentence literally. If you say "put peanut butter on bread" without saying "open the jar first" or "pick up a knife", they try to balance the closed jar on top of the loaf. Computers behave the same way: every missing step, assumption, or wrong order breaks the task.',
      understanding: [
        'Good programming begins long before typing clever syntax. First, you break a big goal ("check if a user can check out") into tiny, unambiguous checks: does the cart have at least one item, is shipping selected, and does subtotal cover discounts?',
        'Notice that algorithms are older than computers and completely independent of JavaScript. Whether you code in JavaScript, Python, or Rust, the thinking step—identifying inputs, checking edge cases, and defining the exact order of steps—is identical.',
        'Programming errors rarely happen because "the computer got confused." The computer did precisely what the instructions told it to do; debugging means finding where what we *wrote* differs from what we *meant*.',
      ],
      howItWorks: [
        'At the hardware level, your computer CPU executes tiny numeric operations (add numbers, compare two values, store bytes in memory, jump to another instruction) billions of times per second.',
        'Because human brains struggle to write thousands of raw numbers correctly, we write structured programming instructions like JavaScript and let specialized software tools translate our intent into those machine steps.',
      ],
      practicalExamples: [
        {
          title: 'Translating everyday checkout logic into literal steps',
          level: 'syntax',
          context:
            'Even before knowing JavaScript deeply, read how every step maps one-to-one with business logic.',
          code: `// Goal: decide whether an order qualifies for free delivery
const orderTotal = 450;
const freeShippingMinimum = 500;

if (orderTotal >= freeShippingMinimum) {
  console.log("Free shipping applied!");
} else {
  const remaining = freeShippingMinimum - orderTotal;
  console.log("Add ₹" + remaining + " more for free shipping.");
}`,
          output: 'Add ₹50 more for free shipping.',
          explanation:
            'Notice there is zero guesswork here: the code states the exact numbers, compares them cleanly, and computes `50` as the shortfall.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Breaking UI interactions into clear state transitions',
          scenario:
            'Clicking a Like button feels instant, yet under the hood the app follows exact steps: check if already liked -> toggle count -> save state -> update button appearance.',
        },
      ],
      commonMistakes: [
        {
          title: 'Skipping edge-case instructions ("The computer knows what I mean")',
          brokenCode: `// Intended: split bill fairly among diners
const bill = 900;
const diners = 0;
console.log(bill / diners); // Produces Infinity!`,
          explanation:
            'In everyday conversation nobody divides a bill by zero people. In software, if an empty form passes `0`, the machine literally divides by `0` unless you check `diners > 0` first.',
          fix: 'Guard unexpected inputs explicitly before performing calculations.',
          fixedCode: `const bill = 900;
const diners = 0;

if (diners > 0) {
  console.log(bill / diners);
} else {
  console.log("Please enter at least 1 diner.");
}`,
          whyFixWorks:
            'Adding an explicit `if (diners > 0)` check turns an invalid division into a clear recovery path.',
        },
      ],
      thingsWorthRemembering: [
        'Computers are ultra-fast and 100% literal—they follow what you wrote, not what you hoped.',
        'An algorithm is simply a finite, ordered recipe for solving a problem.',
        'Thinking clearly about steps and edge cases matters far more than typing fast.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Getting started with the web — JavaScript basics',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript',
          source: 'MDN',
          note: 'Official beginner introduction to how code drives real web pages.',
        },
      ],
      relatedTopicIds: [
        'js-foundations/languages-and-execution',
        'js-foundations/pseudocode-flowcharts-ipo',
      ],
    },
    questions: FOUNDATIONS_EXTRA_QUESTIONS.filter(
      (q) => q.topicId === 'js-foundations/what-is-programming'
    ),
  },

  {
    topicId: 'js-foundations/languages-and-execution',
    guide: {
      sectionHeadings: {
        intro: 'Why Humans Write Source Code Instead of Binary Zeros and Ones',
        internals: 'Interpreters, Compilers & JavaScript JIT Execution',
      },
      officialDefinition: {
        definition:
          'Source code is human-readable text written in a programming language; compilers and interpreters translate that source code into binary machine instructions a CPU can execute.',
        simpleExplanation:
          'CPUs understand only binary electrical patterns. Programming languages let humans write clear words like `if` and `return`, while engines translate those words into machine instructions.',
        specOrigin: 'tooling-foundations',
      },
      keyTerms: [
        {
          term: 'Machine Code',
          explanation:
            'Low-level binary opcodes (`0`s and `1`s) designed directly for a specific processor architecture.',
        },
        {
          term: 'Ahead-of-Time (AOT) Compiler',
          explanation:
            'Translates an entire program into machine code once ahead of time before distributing an executable (e.g., C, Rust, Go).',
        },
        {
          term: 'Interpreter & JIT Compiler',
          explanation:
            'Reads source code when it runs, executes quickly via bytecode, and compiles hot loops on the fly using Just-In-Time (JIT) compilation (used by V8, SpiderMonkey, JavaScriptCore).',
        },
      ],
      problemSolved:
        'Early programmers toggled binary switches directly—imagine spending hours finding one flipped bit out of ten thousand. Writing words (`let price = 50`) solves human readability, but creates a translation problem: how does the hardware run plain text?',
      understanding: [
        'Different languages solve that translation step in two main styles. In **ahead-of-time compiled** languages (like C++ or Rust), a compiler translates everything once into an OS-specific executable file before users run it.',
        'In **JavaScript**, websites send readable `.js` files (or bundled text) directly to your browser. The browser’s JavaScript engine cannot wait minutes compiling every web page ahead of time, so it uses an **interpreter + Just-In-Time (JIT) compiler**: it parses the script immediately to check syntax, starts executing fast bytecode right away, and optimizes hot loops into native machine code while your page is running.',
        'One crucial rule holds across both styles: **syntax parsing checks the whole script before execution begins**. Missing a curly brace on line 30 prevents even line 1 of that script from running.',
      ],
      howItWorks: [
        '1. **Tokenizing & Parsing:** The JS engine scans characters (`const`, `a`, `=`, `5`), checks grammar rules, and builds an Abstract Syntax Tree (AST).',
        '2. **Bytecode Compilation:** The engine converts the AST into compact internal bytecode so code starts executing in milliseconds.',
        '3. **JIT Optimization:** Whenever a function runs thousands of times, the optimizing compiler compiles that hot function into specialized CPU machine code.',
      ],
      practicalExamples: [
        {
          title: 'Seeing syntax parsing vs execution order',
          level: 'behavior',
          context:
            'Even simple scripts go through parse-checking first, then top-to-bottom execution.',
          code: `// Valid syntax parses cleanly and begins running line 1
const basePrice = 200;
const tax = 36;
const finalAmount = basePrice + tax;
console.log("Pay:", finalAmount);`,
          output: 'Pay: 236',
          explanation:
            'First the engine parses every line to verify punctuation and keywords; once valid, it runs line 1 -> 2 -> 3 -> 4.',
        },
      ],
      realWorldUseCases: [
        {
          title: 'Why one website runs on Windows, macOS, Android, and iPhone',
          scenario:
            'Because JavaScript ships standard source text rather than Windows-only machine code, every browser provides its own JS engine tailored to that device’s CPU.',
        },
      ],
      commonMistakes: [
        {
          title: 'Expecting code above a SyntaxError to run first',
          brokenCode: `console.log("Step 1 started");
const broken = ; // Missing value causes SyntaxError!`,
          errorMessage: 'SyntaxError: Unexpected token \';\'',
          explanation:
            'Beginners often expect `"Step 1 started"` to appear before failing on line 2. Because parsing validates the whole script first, nothing runs at all.',
          fix: 'Provide a valid expression after `=` before saving or running.',
          fixedCode: `console.log("Step 1 started");
const valid = 0;`,
          whyFixWorks:
            'Now the entire file parses into a valid syntax tree, allowing execution to reach line 1 and print output.',
        },
      ],
      thingsWorthRemembering: [
        'CPUs execute binary machine code, not raw `.js` text files.',
        'Modern JS engines parse code immediately, run bytecode fast, and JIT-compile hot loops.',
        'Parse-time syntax errors stop the entire script before line 1 executes.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Glossary — JavaScript Engine',
          url: 'https://developer.mozilla.org/en-US/docs/Glossary/Engine',
          source: 'MDN',
          note: 'Explains how browser and runtime engines parse and run code.',
        },
      ],
      relatedTopicIds: [
        'js-foundations/what-is-programming',
        'js-runtime/engines-and-runtimes',
        'js-syntax/syntax-runtime-logic-errors',
      ],
    },
    questions: jsFoundationsQuestions.filter((q) =>
      q.topicId === 'js-foundations/languages-and-execution'
    ),
  },

  {
    topicId: 'js-foundations/pseudocode-flowcharts-ipo',
    guide: {
      sectionHeadings: {
        intro: 'Designing Solutions Before Writing Code: Input → Process → Output',
        internals: 'How Pseudocode & Simple Tracing Prevent Bugs Early',
      },
      officialDefinition: {
        definition:
          'The Input-Process-Output (IPO) model breaks software tasks into received inputs, transformation logic, and produced outputs, while pseudocode expresses those steps in plain structured language before committing to strict syntax.',
        simpleExplanation:
          'Planning steps in plain English ("Ask user for price -> Add 18% -> Show total") helps you check logic before fighting semicolons and parentheses.',
        specOrigin: 'tooling-foundations',
      },
      keyTerms: [
        {
          term: 'IPO Model (Input → Process → Output)',
          explanation:
            'Every practical program or function receives inputs, processes them according to rules, and produces an output or side effect.',
        },
        {
          term: 'Pseudocode',
          explanation:
            'Informal, human-readable step descriptions mirroring code structure (SET, IF, ELSE, RETURN) without strict compiler rules.',
        },
        {
          term: 'Flowchart / Branch Path',
          explanation:
            'A diagram showing start, decisions (diamonds), actions (boxes), and end states.',
        },
      ],
      problemSolved:
        'When beginners stare at an empty code editor, two struggles collide at the exact same moment: figuring out *how* to solve the problem AND remembering *JavaScript punctuation*. Separating planning (IPO + pseudocode) from typing syntax makes coding twice as calm.',
      understanding: [
        'Before opening a coding challenge, ask three tiny questions: **1. What goes in (Input)?** **2. What rules change it (Process)?** **3. What comes back out (Output)?**',
        'Once those three answers are clear on paper or in comments, turning pseudocode lines into valid JavaScript becomes straightforward line-by-line translation.',
      ],
      howItWorks: [
        'Professional engineers still sketch pseudocode comments above tricky logic: outlining base cases, clamping rules, and fallback returns prevents mid-function dead ends.',
      ],
      practicalExamples: [
        {
          title: 'Translating IPO pseudocode directly into clean JavaScript',
          level: 'syntax',
          context:
            'Notice how each comment line turns cleanly into one matching line of code.',
          code: `// INPUT: subtotal = 1000, hasCoupon = true
// PROCESS: if hasCoupon, subtract 100; otherwise keep subtotal
// OUTPUT: print final price

const subtotal = 1000;
const hasCoupon = true;
const discount = hasCoupon ? 100 : 0;
const finalPrice = subtotal - discount;

console.log("Final:", finalPrice);`,
          output: 'Final: 900',
          explanation:
            'Planning Input, Process, and Output first guaranteed we accounted for both `true` and `false` coupon cases cleanly.',
        },
      ],
      commonMistakes: [
        {
          title: 'Starting to type code with zero idea of the return output',
          brokenCode: `function doublePositive(n) {
  // Oops: forgot what to return when n <= 0!
  if (n > 0) {
    return n * 2;
  }
}
console.log(doublePositive(-3)); // undefined`,
          explanation:
            'Jumping straight into `if (n > 0)` without checking the `else` output path causes the function to return `undefined` silently on negative inputs.',
          fix: 'Write all output paths (success AND fallback) in your IPO plan before coding.',
          fixedCode: `function doublePositive(n) {
  if (n > 0) {
    return n * 2;
  }
  return 0;
}`,
          whyFixWorks: 'Every possible input now produces an explicit predictable numeric output.',
        },
      ],
      thingsWorthRemembering: [
        'Always clarify Input -> Process -> Output before coding.',
        'Pseudocode separates logic design from syntax punctuation.',
        'Every `if` decision introduces two branches—verify what both branches output.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Solving common problems in JavaScript',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript',
          source: 'MDN',
          note: 'Structured guide to thinking through JavaScript scripts.',
        },
      ],
      relatedTopicIds: [
        'js-foundations/what-is-programming',
        'js-foundations/core-building-blocks',
      ],
    },
    questions: FOUNDATIONS_EXTRA_QUESTIONS.filter(
      (q) => q.topicId === 'js-foundations/pseudocode-flowcharts-ipo'
    ),
  },

  {
    topicId: 'js-foundations/core-building-blocks',
    guide: {
      sectionHeadings: {
        intro: 'The 5 Building Blocks Shared by Nearly Every Application',
        internals: 'How State Flows Through Sequential Steps',
      },
      officialDefinition: {
        definition:
          'Nearly all imperative software combines five core building blocks: stored values (data), arithmetic/comparison operations, conditional decisions, loops (repetition), and reusable named procedures (functions).',
        simpleExplanation:
          'Even huge apps like Gmail or Spotify are built by layering the same five pieces: remember values, combine/compare them, branch on rules, repeat over lists, and name reusable steps.',
        specOrigin: 'tooling-foundations',
      },
      keyTerms: [
        {
          term: 'Data / Values',
          explanation:
            'Numbers, text strings, booleans (`true`/`false`), and structured collections your app works with.',
        },
        {
          term: 'State',
          explanation:
            'The current snapshot of all stored values at a specific point in time (like `score = 15`).',
        },
        {
          term: 'Control Flow',
          explanation:
            'The order in which statements execute—defaulting to top-to-bottom, altered by conditionals, loops, or function calls.',
        },
      ],
      problemSolved:
        'Newcomers often feel overwhelmed thinking they need to memorize hundreds of features before writing anything real. Knowing that the entire language builds on just five intuitive tools turns a huge checklist into a small set of connected ideas.',
      understanding: [
        '**1. Data & Variables:** Hold onto values ("total = 0", "loggedIn = false"). Without memory, nothing persists from line 1 to line 2.',
        '**2. Operations:** Combine or inspect values (`price * qty`, `age >= 18`).',
        '**3. Conditionals (Decisions):** Pick path A or path B depending on current data (`if / else`).',
        '**4. Loops (Repetition):** Apply one rule over 10 or 10,000 items without writing the code 10,000 times.',
        '**5. Functions (Reusable Actions):** Give a name to a multi-step task so you can invoke it whenever needed.',
      ],
      howItWorks: [
        'Unless a conditional skips a block, a loop repeats it, or a function call pauses to enter another block, statements execute strictly top-to-bottom. Each line sees only the state produced by lines that already ran *above* it—never lines below it.',
      ],
      practicalExamples: [
        {
          title: 'Seeing all 5 building blocks in one small shopping preview',
          level: 'syntax',
          context:
            'Read each comment to spot data, operations, conditionals, loops, and functions working together.',
          code: `// 1. Data: list of item prices
const itemPrices = [250, 150, 120];

// 5. Function: reusable action
function computeCart(prices) {
  let total = 0;
  // 4. Loop: visit every price once
  for (let i = 0; i < prices.length; i = i + 1) {
    // 2. Operation: add item to total
    total = total + prices[i];
  }
  // 3. Conditional: decide shipping fee
  if (total >= 500) {
    return { total, shipping: "Free" };
  }
  return { total, shipping: "₹40" };
}

console.log(computeCart(itemPrices));`,
          output: '{ total: 520, shipping: "Free" }',
          explanation:
            'Every concept in Stages 2–4 zooms in on one of these exact five tools so you master each piece calmly.',
        },
      ],
      commonMistakes: [
        {
          title: 'Reading a copy made *before* an update and expecting it to change',
          brokenCode: `let price = 100;
let receiptPrice = price;
price = 80;
console.log(receiptPrice); // Still 100!`,
          explanation:
            'Assigning `receiptPrice = price` copied the number `100` at line 2. Updating `price` on line 3 does not rewind time to edit `receiptPrice`.',
          fix: 'Compute derived variables AFTER updating the source inputs.',
          fixedCode: `let price = 100;
price = 80;
let receiptPrice = price;
console.log(receiptPrice);`,
          whyFixWorks: 'Because line 3 now finishes before line 4 reads `price`, `receiptPrice` receives `80`.',
        },
      ],
      thingsWorthRemembering: [
        'All five building blocks (data, operations, decisions, loops, functions) connect cleanly via sequential execution.',
        'Code reads snapshots in real time—later edits do not alter earlier copied primitives.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: JavaScript Guide Overview',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
          source: 'MDN',
          note: 'Top-level map of the core JavaScript language features.',
        },
      ],
      relatedTopicIds: [
        'js-foundations/pseudocode-flowcharts-ipo',
        'js-syntax/statements-vs-expressions',
      ],
    },
    questions: jsFoundationsQuestions.filter((q) =>
      q.topicId === 'js-foundations/core-building-blocks'
    ),
  },
];
