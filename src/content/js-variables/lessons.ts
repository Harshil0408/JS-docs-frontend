import type { TopicContentBundle } from '@/content/types';
import { FOUNDATIONS_EXTRA_QUESTIONS } from '@/content/foundations-extra-questions';
import { jsVariablesQuestions } from '@/content/js-variables/questions';

export const JS_VARIABLES_BUNDLES: TopicContentBundle[] = [
  // =========================================================================
  // 1. DECLARATION, INITIALIZATION & ASSIGNMENT
  // =========================================================================
  {
    topicId: 'js-variables/declaration-initialization-assignment',
    guide: {
      story: {
        whyItExists: {
          headline: 'Why programs need variables to remember values',
          scenario: [
            'Imagine you are building a simple quiz game. You need to remember the player’s name, count how many questions they answered right, and update their score as they play.',
            'Without variables, your program could calculate `10 + 5`, but it would have no place to save `15` for the next line of code.',
            'A **variable** gives a value a name so your program can store it, read it later, and update it step by step.',
          ],
          brokenWithoutIt: {
            label: 'without-variables.js',
            caption:
              'Without a variable, repeating the same number everywhere makes even a tiny price change hard to update:',
            code: `console.log(200 + 20);
console.log(200 + 40);
console.log(200 - 50);`,
            output: '220\n240\n150',
            tryChanging: [
              'If the product price changes from 200 to 250, you would have to edit every single line by hand.',
            ],
          },
        },

        mentalModel: {
          headline: 'Think of a variable as a labeled box',
          summary:
            'A variable is a named place in memory that holds a value. Creating the box is called **declaration**, putting the first value inside is **initialization**, and placing or replacing a value with `=` is **assignment**.',
          paragraphs: [
            'Picture a storage box with a label written on the front, such as `score`. Inside the box is a value, such as `10`.',
            'When you write `score` later in your code, JavaScript looks inside that box and gives you whatever value is currently stored there.',
            'One rule surprises almost every beginner: the `=` sign in JavaScript does **not** mean "is equal to" like in school math. It is an instruction that means: **work out the right side first, then store that result in the variable on the left**.',
          ],
          keyTakeaways: [
            '**Declaration** creates a new variable name (`let score;`).',
            '**Initialization** gives a variable its very first value (`let score = 0;`).',
            '**Assignment** puts a value into a variable using `=` (`score = 10;`).',
            '**Reassignment** replaces the old value with a new one (`score = 20;`).',
          ],
        },

        syntaxAnatomy: {
          headline: 'Basic Syntax: Create, Give a Value, and Update',
          intro:
            'Here are the three basic steps in one short program. Notice we write `let` only once when creating the variable.',
          example: {
            label: 'declare-and-assign.js',
            code: `let score;
score = 10;
score = score + 5;
console.log(score);`,
            output: '15',
            tryChanging: [
              'Change `score = 10;` to `score = 25;` and run again.',
              'Add another line `score = score + 10;` before `console.log(score);`.',
            ],
          },
          parts: [
            {
              token: 'let score;',
              meaning:
                '**Declaration:** Tells JavaScript to create a variable named `score`. Because we did not give it a value yet, it starts as `undefined`.',
            },
            {
              token: 'score = 10;',
              meaning:
                '**Assignment:** Stores the number `10` inside `score`. Notice we do not write `let` again.',
            },
            {
              token: 'score = score + 5;',
              meaning:
                '**Reassignment:** JavaScript reads `score` (`10`), adds `5` to get `15`, and stores `15` back into `score`.',
            },
            {
              token: 'console.log(score);',
              meaning:
                'Reads the current value inside `score` and prints `15`.',
            },
          ],
        },

        progression: [
          {
            id: 'step-1-declare-only',
            title: 'Declaring a variable without a starting value',
            addsConcept: 'Default `undefined` value',
            tier: 'essentials',
            explanation: [
              'If you declare a variable with `let` and do not give it a value yet, JavaScript does not throw an error. It automatically places a special placeholder called `undefined` inside it.',
              '`undefined` simply means: "this variable exists, but no value has been put in it yet."',
            ],
            example: {
              label: '01-undefined-default.js',
              code: `let city;
console.log(city);

city = "Pune";
console.log(city);`,
              output: 'undefined\nPune',
              predictPrompt:
                'What will the first `console.log(city)` print before `city = "Pune"` runs?',
              tryChanging: [
                'Assign your own city name on line 4 and run the code.',
              ],
            },
            whyOutput:
              'On line 2, `city` has been declared but never given a value, so JavaScript prints `undefined`. After line 4 assigns `"Pune"`, line 5 prints `"Pune"`.',
          },
          {
            id: 'step-2-declare-and-initialize',
            title: 'Declaring and initializing in one line',
            addsConcept: 'Initialization on creation',
            tier: 'essentials',
            explanation: [
              'In everyday JavaScript, you usually declare and initialize a variable on the same line.',
              'If a value will not change later, use `const`. If it will change later, use `let`.',
            ],
            example: {
              label: '02-initialize-one-line.js',
              code: `const userName = "Aarav";
let itemsInCart = 0;

itemsInCart = itemsInCart + 1;
itemsInCart = itemsInCart + 2;

console.log(userName);
console.log(itemsInCart);`,
              output: 'Aarav\n3',
              tryChanging: [
                'Change `itemsInCart = 0` to start at `5` and watch the final number change.',
              ],
            },
          },
          {
            id: 'step-3-copying-values',
            title: 'Assigning one variable to another',
            addsConcept: 'Copying a primitive value',
            tier: 'essentials',
            explanation: [
              'You can copy the value of one variable into another variable using `=`.',
              'For simple values like numbers and text, changing the second variable later does **not** change the first one. Each variable keeps its own separate copy.',
            ],
            example: {
              label: '03-copy-variable.js',
              code: `let originalPrice = 500;
let salePrice = originalPrice;

salePrice = 400;

console.log("Original:", originalPrice);
console.log("Sale:", salePrice);`,
              output: 'Original: 500\nSale: 400',
              predictPrompt:
                'After `salePrice` changes to `400`, is `originalPrice` still `500` or did it also become `400`?',
              tryChanging: [
                'Change `originalPrice = 600` after line 4 and verify `salePrice` stays `400`.',
              ],
            },
            whyOutput:
              '`salePrice = originalPrice` copied the number `500` into a separate variable. Updating `salePrice` leaves `originalPrice` untouched.',
          },
          {
            id: 'step-4-const-must-initialize',
            title: 'Why `const` must be initialized immediately',
            addsConcept: 'Required initializer for `const`',
            tier: 'deep-dive',
            explanation: [
              'With `let`, you can declare a variable now and assign its value on a later line.',
              'With `const`, JavaScript requires you to give it a value on the **same line** you declare it. Because a `const` variable cannot be reassigned later, leaving it empty would make it permanently `undefined`.',
            ],
            example: {
              label: '04-const-initializer.js',
              code: `// Writing "const taxRate;" alone causes a SyntaxError.
// Always give const its starting value right away:
const taxRate = 0.18;
const price = 100;
const total = price + price * taxRate;

console.log(total);`,
              output: '118',
              tryChanging: [
                'Try writing `const empty;` on line 1 and clicking Run to see the exact SyntaxError.',
              ],
            },
          },
        ],

        commonMistakes: [
          {
            id: 'mistake-repeat-let',
            title: 'Writing `let` a second time when updating a variable',
            tier: 'essentials',
            brokenCode: `let theme = "light";
let theme = "dark";
console.log(theme);`,
            whyItBreaks:
              'Writing `let theme` twice tells JavaScript to create two variables with the same name in the same place, which throws `SyntaxError: Identifier \'theme\' has already been declared`.',
            fixedCode: `let theme = "light";
theme = "dark";
console.log(theme);`,
            fixedOutput: 'dark',
            whyFixWorks:
              'Dropping the second `let` tells JavaScript to update the existing `theme` variable instead of creating a new one.',
          },
          {
            id: 'mistake-uninitialized-math',
            title: 'Doing math on a declared variable before initializing it to 0',
            tier: 'essentials',
            brokenCode: `let total;
total = total + 10;
console.log(total);`,
            brokenOutput: 'NaN',
            whyItBreaks:
              'Because `total` started as `undefined`, JavaScript calculated `undefined + 10`, which produces `NaN` ("Not a Number").',
            fixedCode: `let total = 0;
total = total + 10;
console.log(total);`,
            fixedOutput: '10',
            whyFixWorks:
              'Starting `total` at `0` ensures `0 + 10` evaluates to `10`.',
          },
        ],

        realWorldUsage: [
          {
            id: 'rw-shopping-cart',
            domain: 'frontend',
            title: 'Updating a shopping cart total as items are added',
            scenario:
              'In a checkout screen, fixed rules like delivery fees stay in `const`, while the running subtotal starts at `0` in `let` and updates as each product is added.',
            example: {
              label: 'cart-total.js',
              code: `const deliveryFee = 40;
let subtotal = 0;

subtotal = subtotal + 250; // Added headphones
subtotal = subtotal + 150; // Added cable

const grandTotal = subtotal + deliveryFee;
console.log("Subtotal:", subtotal);
console.log("Grand Total:", grandTotal);`,
              output: 'Subtotal: 400\nGrand Total: 440',
            },
          },
        ],

        comparisons: {
          headline: 'Declaration vs. Initialization vs. Assignment vs. Reassignment',
          intro:
            'These four words are easy to mix up at first. Here is how they differ using one variable named `age`:',
          tier: 'essentials',
          columns: ['Action', 'Example', 'What It Does'],
          rows: [
            {
              criterion: 'Declaration',
              values: ['Creates the variable', '`let age;`', 'Registers the name `age` with value `undefined`'],
            },
            {
              criterion: 'Initialization',
              values: ['Gives the first value', '`let age = 20;`', 'Declares `age` and stores `20` right away'],
            },
            {
              criterion: 'Assignment',
              values: ['Stores a value with `=`', '`age = 20;`', 'Puts `20` into the existing variable `age`'],
            },
            {
              criterion: 'Reassignment',
              values: ['Replaces an existing value', '`age = 21;`', 'Overwrites `20` with `21` (only works with `let` / `var`)'],
            },
          ],
          guidance:
            'Whenever possible, declare and initialize on the same line (`const` if it will not change, `let` if it will).',
        },

        cheatSheet: {
          rules: [
            'Use `let` or `const` **only once** when creating a variable. Never repeat the keyword when updating its value.',
            '`=` is assignment, not equality: JavaScript always calculates the right side first, then stores the result on the left.',
            'A `let` variable declared without a value starts as `undefined`.',
            'A `const` variable must always be given a starting value on the same line.',
            'Initialize counters and totals to `0` so math never turns into `NaN`.',
          ],
        },
      },

      // Legacy fields kept cleanly in sync for search, tests, and metadata
      sectionHeadings: {
        intro: 'How Programs Remember Values',
        internals: 'Declaration, Initialization, and Assignment',
      },
      officialDefinition: {
        definition:
          'A variable is a named container that stores a value in memory. Declaration creates the variable name, initialization gives it its first value, and assignment stores or updates a value using `=`.',
        simpleExplanation:
          'A variable works like a labeled box: declaration creates the box, initialization puts the first value inside, and assignment updates what is inside using `=`.',
        specOrigin: 'ecmascript',
      },
      problemSolved:
        'Without variables, a program cannot remember a user’s name, a shopping cart total, or a game score from one line of code to the next.',
      understanding: [
        'In JavaScript, `=` does not mean "is equal to." It means: calculate the right side first, then store that answer in the variable on the left.',
        'Write `let` or `const` only once when creating a variable. When updating its value later, write just the variable name.',
      ],
      howItWorks: [
        'When you declare `let score;` without `=`, JavaScript sets its starting value to `undefined`. When you assign a simple value like a number from one variable to another, JavaScript copies the value into a separate slot.',
      ],
      practicalExamples: [
        {
          title: 'Updating a shopping cart total step by step',
          level: 'syntax',
          context: 'Start a counter at 0 and update it as items are added.',
          code: `let subtotal = 0;\nsubtotal = subtotal + 250;\nsubtotal = subtotal + 150;\nconsole.log(subtotal);`,
          output: '400',
          explanation: 'Each assignment reads the current value of `subtotal`, adds the new price, and stores the updated number.',
        },
      ],
      commonMistakes: [
        {
          title: 'Repeating `let` when updating a variable',
          brokenCode: `let theme = "light";\nlet theme = "dark";`,
          errorMessage: "SyntaxError: Identifier 'theme' has already been declared",
          explanation: 'Repeating `let` tries to create a second variable with the same name.',
          fix: 'Remove the second `let` and write `theme = "dark";`.',
          fixedCode: `let theme = "light";\ntheme = "dark";\nconsole.log(theme);`,
          whyFixWorks: '`theme = "dark"` updates the existing variable instead of redeclaring it.',
        },
      ],
      thingsWorthRemembering: [
        'Write `let` or `const` only once when creating a variable.',
        '`=` evaluates the right side first and saves the result in the left variable.',
        'Initialize number totals to `0` so `undefined + 1` never becomes `NaN`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Storing the information you need — Variables',
          url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Variables',
          source: 'MDN',
          note: 'Beginner-friendly MDN guide to creating and updating variables.',
        },
      ],
      relatedTopicIds: [
        'js-variables/naming-conventions',
        'js-variables/let-and-const',
      ],
    },
    questions: jsVariablesQuestions.filter(
      (q) => q.topicId === 'js-variables/declaration-initialization-assignment'
    ),
  },

  // =========================================================================
  // 2. VARIABLE NAMING CONVENTIONS
  // =========================================================================
  {
    topicId: 'js-variables/naming-conventions',
    guide: {
      story: {
        whyItExists: {
          headline: 'Why good variable names save hours of debugging',
          scenario: [
            'JavaScript does not care whether you name a variable `x` or `monthlyRent`. Both run at the exact same speed.',
            'Humans, however, read code far more often than they write it. Clear names let you—and your teammates—understand what a line does in two seconds instead of guessing.',
          ],
          brokenWithoutIt: {
            label: 'unclear-names.js',
            caption: 'Short, cryptic names force you to guess what the numbers even represent:',
            code: `const p = 500;
const d = 0.1;
const f = p - p * d;
console.log(f);`,
            output: '450',
          },
        },

        mentalModel: {
          headline: 'Name variables so they read like plain English',
          summary:
            'In JavaScript, the community uses **camelCase** for normal variables (`userName`), **UPPER_SNAKE_CASE** for fixed settings (`MAX_RETRIES`), and **is/has/can** prefixes for true/false values (`isLoggedIn`).',
          paragraphs: [
            'A good name tells you **what** the value is and, when helpful, its **unit** (such as `timeoutMs` instead of just `timeout`).',
            'JavaScript also has strict syntax rules: names can contain letters, numbers, `_`, and `$`, cannot start with a number, cannot contain spaces, and are case-sensitive (`age` and `Age` are two different variables).',
          ],
        },

        syntaxAnatomy: {
          headline: 'The Four Everyday Naming Styles in JavaScript',
          example: {
            label: 'naming-styles.js',
            code: `const MAX_LOGIN_ATTEMPTS = 3;
const userEmail = "maya@example.com";
const isEmailVerified = true;
const retryDelayMs = 2000;

console.log(userEmail, isEmailVerified, MAX_LOGIN_ATTEMPTS, retryDelayMs);`,
            output: 'maya@example.com true 3 2000',
            tryChanging: [
              'Rename `retryDelayMs` to `retryDelaySeconds = 2` and notice how the unit prevents confusion.',
            ],
          },
          parts: [
            {
              token: 'MAX_LOGIN_ATTEMPTS',
              meaning:
                '**UPPER_SNAKE_CASE:** Used for fixed configuration constants known before the program runs.',
            },
            {
              token: 'userEmail',
              meaning:
                '**camelCase:** Starts lowercase, then capitalizes each new word. The standard style for JavaScript variables and functions.',
            },
            {
              token: 'isEmailVerified',
              meaning:
                '**Boolean prefix (`is`, `has`, `can`):** Makes `true`/`false` values read like a yes/no question.',
            },
            {
              token: 'retryDelayMs',
              meaning:
                '**Unit suffix (`Ms`, `Seconds`, `Percent`):** Prevents mixing up milliseconds and seconds.',
            },
          ],
        },

        progression: [
          {
            id: 'step-1-clear-refactor',
            title: 'Turning cryptic variables into self-explanatory code',
            addsConcept: 'Descriptive nouns & boolean prefixes',
            tier: 'essentials',
            explanation: [
              'Notice how renaming four short letters into clear words removes the need for extra comments.',
            ],
            example: {
              label: '01-clear-names.js',
              code: `const FREE_SHIPPING_MIN = 500;
const cartTotal = 620;
const hasFreeShipping = cartTotal >= FREE_SHIPPING_MIN;

console.log("Cart total:", cartTotal);
console.log("Free shipping:", hasFreeShipping);`,
              output: 'Cart total: 620\nFree shipping: true',
            },
          },
          {
            id: 'step-2-case-sensitivity',
            title: 'JavaScript variable names are case-sensitive',
            addsConcept: 'Case sensitivity',
            tier: 'essentials',
            explanation: [
              '`score` and `Score` are completely separate variables in JavaScript. Sticking consistently to `camelCase` prevents accidental typos.',
            ],
            example: {
              label: '02-case-sensitive.js',
              code: `const score = 10;
const Score = 99;

console.log(score);
console.log(Score);`,
              output: '10\n99',
            },
          },
        ],

        commonMistakes: [
          {
            id: 'mistake-double-negative',
            title: 'Using double-negative boolean names like `isNotHidden`',
            tier: 'essentials',
            brokenCode: `const isNotHidden = false;
if (!isNotHidden) {
  console.log("Element is hidden");
}`,
            brokenOutput: 'Element is hidden',
            whyItBreaks:
              '`!isNotHidden` forces every reader to mentally flip "not not hidden" twice, which causes logic bugs.',
            fixedCode: `const isHidden = true;
if (isHidden) {
  console.log("Element is hidden");
}`,
            fixedOutput: 'Element is hidden',
            whyFixWorks:
              'Positive boolean names (`isHidden`, `isLoggedIn`) read directly like plain English.',
          },
        ],

        cheatSheet: {
          rules: [
            'Use `camelCase` for everyday variables and functions (`totalPrice`, `getUser`).',
            'Use `UPPER_SNAKE_CASE` for fixed top-level constants (`TAX_RATE`, `MAX_ITEMS`).',
            'Start booleans with `is`, `has`, `can`, or `should` (`isActive`, `hasPaid`).',
            'Use plural nouns for lists/arrays (`users`, `prices`) and include units on numbers (`timeoutMs`).',
          ],
        },
      },

      sectionHeadings: {
        intro: 'Writing Clear Variable Names',
        internals: 'camelCase, Constants, and Boolean Prefixes',
      },
      officialDefinition: {
        definition:
          'JavaScript naming conventions are shared style rules for naming variables: `camelCase` for variables and functions, `UPPER_SNAKE_CASE` for fixed constants, and `is`/`has`/`can` prefixes for booleans.',
        simpleExplanation:
          'Good variable names describe what the stored value means so anyone reading the code understands it immediately.',
        specOrigin: 'tooling-foundations',
      },
      problemSolved:
        'Single-letter names like `a`, `b`, and `d` force developers to guess what each value represents when returning to code later.',
      understanding: [
        'Use nouns for variables (`cartTotal`), verbs for functions (`calculateTotal`), and yes/no prefixes for booleans (`isLoggedIn`).',
      ],
      howItWorks: [
        'JavaScript runs `a` and `cartTotal` at the exact same speed; naming conventions exist purely for human readability and fewer bugs.',
      ],
      practicalExamples: [
        {
          title: 'Using descriptive names in a shipping check',
          level: 'practical',
          context: 'Clear names explain the business rule without extra comments.',
          code: `const FREE_SHIPPING_MIN = 500;\nconst cartTotal = 620;\nconst hasFreeShipping = cartTotal >= FREE_SHIPPING_MIN;\nconsole.log(hasFreeShipping);`,
          output: 'true',
          explanation: 'Anyone reading `cartTotal >= FREE_SHIPPING_MIN` understands the rule immediately.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using double-negative boolean names',
          brokenCode: `const isNotHidden = false;\nif (!isNotHidden) { console.log("Hidden"); }`,
          explanation: 'Double negatives like `!isNotHidden` are confusing to read.',
          fix: 'Use positive boolean names like `isHidden`.',
          fixedCode: `const isHidden = true;\nif (isHidden) { console.log("Hidden"); }`,
          whyFixWorks: '`if (isHidden)` reads like plain English.',
        },
      ],
      thingsWorthRemembering: [
        'Use `camelCase` for everyday variables (`userName`).',
        'Use `is`, `has`, or `can` for booleans (`isLoggedIn`).',
        'Include units in numeric names (`timeoutMs`, `discountPercent`).',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Grammar & Types — Variables',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types#variables',
          source: 'MDN',
          note: 'Official guide to valid JavaScript variable names.',
        },
      ],
      relatedTopicIds: [
        'js-variables/declaration-initialization-assignment',
        'js-variables/let-and-const',
      ],
    },
    questions: FOUNDATIONS_EXTRA_QUESTIONS.filter(
      (q) => q.topicId === 'js-variables/naming-conventions'
    ),
  },

  // =========================================================================
  // 3. LET AND CONST
  // =========================================================================
  {
    topicId: 'js-variables/let-and-const',
    guide: {
      story: {
        whyItExists: {
          headline: 'Why JavaScript gives you both `const` and `let`',
          scenario: [
            'Some values in a program should never be replaced—like a tax rate, an API URL, or a user’s ID. Other values are meant to change—like a shopping cart count or a timer.',
            'Using `const` for values that stay fixed prevents you from accidentally overwriting them later. Using `let` tells anyone reading your code: "watch out, this value will change."',
          ],
        },

        mentalModel: {
          headline: '`const` locks the label; `let` lets you swap the value',
          summary:
            'Use **`const`** by default when a variable will not be reassigned with `=`. Switch to **`let`** only when you need to give that variable a new value later.',
          paragraphs: [
            'Both `const` and `let` are **block-scoped**. That means if you create a variable inside `{ ... }` (such as inside an `if` block or a loop), it exists only inside those curly braces.',
            'One detail trips up many learners: `const` stops you from reassigning the variable itself (`cart = ...`), but if it holds a list or object, you can still add or update items inside it (`cart.push("Book")`).',
          ],
          keyTakeaways: [
            'Start with `const` by default.',
            'Use `let` only when you plan to reassign the variable (`count = count + 1`).',
            'Both `let` and `const` stay inside their `{ ... }` block.',
          ],
        },

        syntaxAnatomy: {
          headline: '`const` vs. `let` Side by Side',
          example: {
            label: 'const-and-let.js',
            code: `const siteName = "Mastery Lab";
let lessonNumber = 1;

lessonNumber = 2;

console.log(siteName);
console.log(lessonNumber);`,
            output: 'Mastery Lab\n2',
            tryChanging: [
              'Try adding `siteName = "Other";` on line 4 and click Run to see the `TypeError`.',
            ],
          },
          parts: [
            {
              token: 'const siteName = "Mastery Lab";',
              meaning:
                'Must have a starting value immediately. Trying to reassign `siteName = ...` later throws a `TypeError`.',
            },
            {
              token: 'let lessonNumber = 1;',
              meaning:
                'Allows reassignment later (`lessonNumber = 2;`).',
            },
          ],
        },

        progression: [
          {
            id: 'step-1-const-and-let-together',
            title: 'Using `const` for fixed rules and `let` for changing totals',
            addsConcept: 'Intentional choice between `const` and `let`',
            tier: 'essentials',
            explanation: [
              'In real code, most variables are `const`. Seeing `let` immediately signals which variable changes as the program runs.',
            ],
            example: {
              label: '01-tax-calculation.js',
              code: `const taxRate = 0.18;
const basePrice = 200;

let finalPrice = basePrice;
finalPrice = finalPrice + basePrice * taxRate;

console.log("Base:", basePrice);
console.log("Final:", finalPrice);`,
              output: 'Base: 200\nFinal: 236',
            },
          },
          {
            id: 'step-2-block-scope',
            title: 'Block scope: variables stay inside `{ ... }`',
            addsConcept: 'Block scoping',
            tier: 'essentials',
            explanation: [
              'A variable declared with `let` or `const` inside an `if` block cannot be accessed outside that block. This prevents temporary variables from leaking into the rest of your file.',
            ],
            example: {
              label: '02-block-scope.js',
              code: `const isMember = true;
let discount = 0;

if (isMember) {
  const memberBonus = 50;
  discount = memberBonus;
}

console.log("Discount:", discount);`,
              output: 'Discount: 50',
              tryChanging: [
                'Try logging `memberBonus` on the last line — notice JavaScript throws a `ReferenceError` because `memberBonus` lives only inside `if { ... }`.',
              ],
            },
          },
          {
            id: 'step-3-const-with-arrays',
            title: '`const` with arrays and objects (what can and cannot change)',
            addsConcept: 'Constant variable vs. changing contents',
            tier: 'deep-dive',
            explanation: [
              'With `const items = ["Pen"]`, you **cannot** point `items` to a brand-new array (`items = ["Book"]` throws `TypeError`).',
              'However, you **can** still add or change items inside that same array (`items.push("Book")`), because `items` still points to the same array.',
            ],
            example: {
              label: '03-const-array.js',
              code: `const items = ["Pen"];
items.push("Notebook");

console.log(items.join(", "));`,
              output: 'Pen, Notebook',
              predictPrompt:
                'Does `items.push("Notebook")` throw a TypeError on a `const` array, or does it succeed?',
            },
            whyOutput:
              '`const` prevents reassigning `items = ...`, not modifying the contents inside the array.',
          },
        ],

        commonMistakes: [
          {
            id: 'mistake-reassign-const',
            title: 'Trying to reassign a `const` variable inside an `if` block',
            tier: 'essentials',
            brokenCode: `const shippingFee = 40;
if (true) {
  shippingFee = 0;
}
console.log(shippingFee);`,
            whyItBreaks:
              '`shippingFee` was created with `const`, so `shippingFee = 0` throws `TypeError: Assignment to constant variable`.',
            fixedCode: `let shippingFee = 40;
if (true) {
  shippingFee = 0;
}
console.log(shippingFee);`,
            fixedOutput: '0',
            whyFixWorks:
              'Declaring `shippingFee` with `let` allows it to be updated inside the `if` block.',
          },
        ],

        comparisons: {
          headline: '`const` vs. `let` at a Glance',
          tier: 'essentials',
          columns: ['`const`', '`let`'],
          rows: [
            {
              criterion: 'Can be reassigned with `=`?',
              values: ['No (throws `TypeError`)', 'Yes'],
            },
            {
              criterion: 'Must have a starting value?',
              values: ['Yes (required on same line)', 'No (defaults to `undefined`)'],
            },
            {
              criterion: 'Scope',
              values: ['Block-scoped (`{ ... }`)', 'Block-scoped (`{ ... }`)'],
            },
            {
              criterion: 'When to use',
              values: ['Default choice for almost everything', 'Counters, loops, and values that change'],
            },
          ],
        },

        cheatSheet: {
          rules: [
            'Always start with `const`. Change to `let` only when you need to reassign the variable.',
            '`const` requires a starting value right away.',
            'Both `let` and `const` stay strictly inside their `{ ... }` block.',
            '`const` stops `arr = ...`, not `arr.push(...)`.',
          ],
        },
      },

      sectionHeadings: {
        intro: 'Choosing Between `const` and `let`',
        internals: 'Block Scope and Constant Variables',
      },
      officialDefinition: {
        definition:
          '`const` creates a block-scoped variable that must be initialized immediately and cannot be reassigned. `let` creates a block-scoped variable whose value can be reassigned later.',
        simpleExplanation:
          'Use `const` by default when a value stays fixed, and use `let` when the variable needs to be updated later.',
        specOrigin: 'ecmascript',
      },
      beforeYouCode: {
        prerequisites: [
          'Use `const` for fixed values and `let` for values that need reassignment.',
        ],
        newSyntax: ['const fixed = 10;', 'let total = 0;'],
        starterExplanation:
          'Keep fixed inputs in `const` and changing totals in `let`.',
        expectedTask:
          'Choose `const` vs `let` so changing totals update safely.',
      },
      problemSolved:
        'Using `const` by default prevents accidental overwrites of fixed settings, IDs, and helper values.',
      understanding: [
        'Start with `const` by default and switch to `let` only when you plan to reassign the variable.',
        '`const` prevents reassigning the variable itself, not modifying properties inside an object or array.',
      ],
      howItWorks: [
        'JavaScript marks `const` variables as read-only so any `=` reassignment throws `TypeError: Assignment to constant variable`.',
      ],
      practicalExamples: [
        {
          title: 'Combining `const` rules with a `let` total',
          level: 'practical',
          context: 'Fixed prices stay in `const`, while the running total uses `let`.',
          code: `const basePrice = 200;\nconst tax = 36;\nlet total = basePrice;\ntotal = total + tax;\nconsole.log(total);`,
          output: '236',
          explanation: '`let total` clearly signals that `total` will be updated.',
        },
      ],
      commonMistakes: [
        {
          title: 'Reassigning a `const` variable',
          brokenCode: `const shippingFee = 40;\nshippingFee = 0;`,
          errorMessage: 'TypeError: Assignment to constant variable.',
          explanation: '`const` variables cannot be reassigned with `=`.',
          fix: 'Use `let shippingFee = 40;` if the value needs to change.',
          fixedCode: `let shippingFee = 40;\nshippingFee = 0;\nconsole.log(shippingFee);`,
          whyFixWorks: '`let` allows reassignment.',
        },
      ],
      thingsWorthRemembering: [
        'Default to `const`; use `let` only when reassignment is needed.',
        '`const` must be initialized on the same line.',
        '`const` blocks `obj = ...`, not `obj.key = ...`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `const` statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const',
          source: 'MDN',
          note: 'Official reference for `const`.',
        },
        {
          label: 'MDN: `let` statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let',
          source: 'MDN',
          note: 'Official reference for `let`.',
        },
      ],
      relatedTopicIds: [
        'js-variables/var-legacy-quirks',
        'week-1/var-let-const',
      ],
    },
    questions: jsVariablesQuestions.filter(
      (q) => q.topicId === 'js-variables/let-and-const'
    ),
  },

  // =========================================================================
  // 4. VAR (LEGACY QUIRKS)
  // =========================================================================
  {
    topicId: 'js-variables/var-legacy-quirks',
    guide: {
      story: {
        whyItExists: {
          headline: 'Why you still see `var` in older code—and why modern JS avoids it',
          scenario: [
            'From 1995 until 2015, `var` was the **only** way to declare variables in JavaScript. You will still see it in older tutorials, legacy codebases, and interview questions.',
            'Modern JavaScript uses `const` and `let` instead because `var` has surprising scoping rules that silently hide bugs.',
          ],
        },

        mentalModel: {
          headline: '`var` ignores `{ ... }` blocks and belongs to the whole function',
          summary:
            'Unlike `let` and `const`, a `var` variable ignores `if` and `for` curly braces, allows silent duplicate declarations with the same name, and returns `undefined` instead of throwing an error if read before its line runs.',
          paragraphs: [
            'Think of `let` and `const` as staying inside the room (`{ ... }`) where you created them. `var` walks right through `{ ... }` walls and spreads across the entire enclosing function (or the entire file).',
          ],
          keyTakeaways: [
            'You do **not** need `var` in new JavaScript projects—use `const` and `let`.',
            'Learn `var` so you can read older code and fix bugs caused by it.',
          ],
        },

        syntaxAnatomy: {
          headline: 'Seeing How `var` Leaks Out of an `if` Block',
          example: {
            label: 'var-block-leak.js',
            code: `function checkAccess() {
  if (true) {
    var leaked = "I escaped the if block!";
    let safe = "I stay inside the if block.";
  }
  console.log(leaked);
  // console.log(safe); // Would throw ReferenceError
}

checkAccess();`,
            output: 'I escaped the if block!',
            tryChanging: [
              'Uncomment `console.log(safe);` and click Run to see `let` protect block scope.',
            ],
          },
          parts: [
            {
              token: 'var leaked',
              meaning:
                'Ignores the `if { ... }` braces and attaches to the entire `checkAccess` function.',
            },
            {
              token: 'let safe',
              meaning:
                'Stays strictly inside `if { ... }` and cannot be accessed outside.',
            },
          ],
        },

        progression: [
          {
            id: 'step-1-silent-redeclare',
            title: 'Silent redeclaration overwrites values without warning',
            addsConcept: 'Duplicate `var` declarations',
            tier: 'essentials',
            explanation: [
              'With `let`, declaring the same variable twice throws a `SyntaxError` to warn you. With `var`, JavaScript quietly overwrites the earlier value with zero warning.',
            ],
            example: {
              label: '01-silent-overwrite.js',
              code: `function demo() {
  var userId = 101;
  if (true) {
    var userId = 999; // Silently overwrites the outer userId!
  }
  console.log(userId);
}

demo();`,
              output: '999',
              predictPrompt:
                'Does `demo()` print `101` or `999`?',
            },
            whyOutput:
              'Both `var userId` lines refer to the exact same variable inside `demo()`, so line 4 silently wiped out `101`.',
          },
          {
            id: 'step-2-reading-before-line',
            title: 'Reading a `var` before its line gives `undefined`',
            addsConcept: '`var` hoisting to `undefined`',
            tier: 'deep-dive',
            explanation: [
              'If you read a `let` variable before its declaration line, JavaScript throws a `ReferenceError` so you spot the mistake immediately. With `var`, JavaScript silently gives you `undefined`.',
            ],
            example: {
              label: '02-var-before-line.js',
              code: `function show() {
  console.log(message);
  var message = "Hello";
  console.log(message);
}

show();`,
              output: 'undefined\nHello',
            },
          },
        ],

        commonMistakes: [
          {
            id: 'mistake-blind-replace',
            title: 'Replacing `var` with `let` blindly in legacy code',
            tier: 'deep-dive',
            brokenCode: `function getPort(useCustom) {
  if (useCustom) {
    let port = 8080;
  }
  return port || 3000;
}
console.log(getPort(true));`,
            whyItBreaks:
              'When old code declared `var port` inside `if` and read it outside, changing `var` to `let` without moving the declaration causes a `ReferenceError`.',
            fixedCode: `function getPort(useCustom) {
  let port = 3000;
  if (useCustom) {
    port = 8080;
  }
  return port;
}
console.log(getPort(true));`,
            fixedOutput: '8080',
            whyFixWorks:
              'Declaring `let port = 3000;` before the `if` keeps the scope explicit and readable.',
          },
        ],

        cheatSheet: {
          rules: [
            'Avoid `var` in new code—always prefer `const` and `let`.',
            '`var` is function-scoped (ignores `if`/`for` blocks), allows silent redeclaration, and reads `undefined` before its line runs.',
          ],
        },
      },

      sectionHeadings: {
        intro: 'Why Modern JavaScript Avoids `var`',
        internals: 'Function Scope and Silent Redeclaration',
      },
      officialDefinition: {
        definition:
          '`var` is JavaScript’s original variable keyword from before ES6. Unlike `let` and `const`, `var` is function-scoped, allows silent redeclaration, and initializes to `undefined` before its line executes.',
        simpleExplanation:
          '`var` ignores `{ ... }` blocks and lets duplicate names silently overwrite each other, which is why modern code uses `const` and `let` instead.',
        specOrigin: 'ecmascript',
      },
      problemSolved:
        'Understanding `var` helps you maintain older codebases and spot classic scoping bugs in legacy tutorials or interviews.',
      understanding: [
        '`var` ignores `if` and `for` blocks, allows duplicate declarations without error, and returns `undefined` if read early.',
      ],
      howItWorks: [
        'JavaScript attaches `var` declarations to the entire enclosing function (or global scope) and initializes them to `undefined` before running the function body.',
      ],
      practicalExamples: [
        {
          title: 'Seeing `var` overwrite an outer variable inside an `if` block',
          level: 'behavior',
          context: 'Both `var` lines share one function-scoped variable.',
          code: `function demo() {\n  var id = 101;\n  if (true) {\n    var id = 999;\n  }\n  console.log(id);\n}\ndemo();`,
          output: '999',
          explanation: 'Because `var` ignores `{ ... }`, the inner `var id = 999` overwrites `101`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Replacing `var` with `let` without moving block-leaked reads',
          brokenCode: `function getPort(flag) {\n  if (flag) { let port = 8080; }\n  return port;\n}`,
          explanation: '`let port` only exists inside `if { ... }`.',
          fix: 'Declare `let port = 3000;` before the `if` block.',
          fixedCode: `function getPort(flag) {\n  let port = 3000;\n  if (flag) { port = 8080; }\n  return port;\n}`,
          whyFixWorks: 'Declaring `port` at the top of the function makes its scope clear.',
        },
      ],
      thingsWorthRemembering: [
        'Use `const` and `let` for all new JavaScript code.',
        '`var` ignores `{ ... }` blocks and silently allows duplicate names.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `var` statement',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var',
          source: 'MDN',
          note: 'Official reference for legacy `var` behavior.',
        },
      ],
      relatedTopicIds: [
        'js-variables/let-and-const',
        'week-1/var-let-const',
      ],
    },
    questions: jsVariablesQuestions.filter(
      (q) => q.topicId === 'js-variables/var-legacy-quirks'
    ),
  },
];
