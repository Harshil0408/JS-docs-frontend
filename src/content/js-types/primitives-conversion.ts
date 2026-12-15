import type { TopicContentBundle } from '@/content/types';
import { JS_TYPES_STRINGS_BUNDLES } from '@/content/js-types/strings';
import { JS_TYPES_NUMBERS_BUNDLES } from '@/content/js-types/numbers';
import { jsTypesNumbersQuestions } from '@/content/js-types/questions-numbers';

export const JS_TYPES_PRIMITIVES_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-types/boolean-fundamentals',
    guide: {
      sectionHeadings: {
        intro: 'Representing Yes/No Decisions Cleanly With `true` and `false`',
        internals: 'Boolean Literals, Comparisons & Expressing Conditions Without Redundancy',
      },
      officialDefinition: {
        definition:
          'A `boolean` is a primitive logical data type holding one of exactly two values: `true` or `false`, produced directly by comparison/logical expressions and used to drive control-flow decisions.',
        simpleExplanation:
          'Every real-world rule ("is user logged in?", "is cart empty?", "did API pass?") evaluates down to a crisp `true` or `false` switch.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Boolean Literal (`true` / `false`)',
          explanation:
            'Lowercase keywords—never wrap them in quotes (`"false"` is a non-empty TRUTHY string, NOT boolean `false`!).',
        },
        {
          term: 'Boolean Expression',
          explanation:
            'Any comparison (`age >= 18`, `name === "Asha"`) that directly produces `true` or `false`.',
        },
      ],
      basicSyntax: {
        title: 'Clean Boolean Checks & Expressions',
        code: `const age = 20;
const canDrive = age >= 16; // Already boolean true — no need for ternary!
const hasLicense = false;
const isReady = canDrive && hasLicense; // false`,
        output: 'canDrive === true, isReady === false',
        parts: [
          { token: 'age >= 16', meaning: 'Evaluates straight to boolean `true` or `false` cleanly.' },
          { token: 'false', meaning: 'Lowercase literal boolean (distinct from `"false"` string!).' },
        ],
      },
      problemSolved:
        'A classic beginner habit is writing verbose boilerplate like `if (age >= 18) { return true; } else { return false; }`, or trusting string `"false"` from HTML `localStorage` as boolean `false`!',
      understanding: [
        '**Write `return age >= 18;` directly** instead of wrapping `if (...) return true; else return false;`. The comparison operator already evaluates to the exact boolean you want.',
        '**Quotes bug warning:** `Boolean("false")` evaluates to **`true`** because `"false"` is a 5-character non-empty text string! Whenever reading `"true"`/`"false"` from URL params or `localStorage`, check explicitly: `rawFlag === "true"`.',
      ],
      howItWorks: [
        'Primitive booleans (`true` / `false`) convert straight inside conditional branches (`if`, `while`, ternary `? :`), whereas wrapper `new Boolean(false)` creates an Object that is ALWAYS truthy—never call `new Boolean(...)`!',
      ],
      practicalExamples: [
        {
          title: 'Returning clean direct boolean expressions',
          level: 'syntax',
          context:
            'Compare direct boolean return against string-flag trap.',
          code: `function isValidPassword(pwd) {
  return pwd.length >= 8 && !pwd.includes(" ");
}

const storedFlag = "false"; // String from storage!
console.log("Safe string parse:", storedFlag === "true"); // false!
console.log("Password check:", isValidPassword("secret99")); // true`,
          output: 'Safe string parse: false\nPassword check: true',
          explanation:
            'Comparing `storedFlag === "true"` accurately treats `"false"` as boolean `false`, unlike `Boolean("false")`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Checking `Boolean("false")` or wrapping primitives in `new Boolean()`',
          brokenCode: `const flagFromStorage = "false";
if (flagFromStorage) {
  console.log("Runs even though text says false!");
}`,
          explanation:
            'Any non-empty string (`"false"`, `"0"`, `"no"`) is truthy when passed directly into `if (...)`.',
          fix: 'Compare explicitly against `"true"` (`raw === "true"`) or parse clean JSON boolean.',
          fixedCode: `const flagFromStorage = "false";
const enabled = flagFromStorage === "true";
if (enabled) {
  console.log("Only runs when strictly true");
}`,
          whyFixWorks: '`=== "true"` converts explicit text flags safely into real booleans.',
        },
      ],
      thingsWorthRemembering: [
        'Booleans are `true` and `false` (no quotes). Never instantiate `new Boolean()`.',
        'Simplify `if (cond) return true; else return false;` to `return Boolean(cond);` (or just `return cond;`).',
        'Check `str === "true"` when reading `"true"`/`"false"` text from DOM attributes or `localStorage`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Boolean Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Boolean',
          source: 'MDN',
          note: 'Explains `Boolean` primitive vs wrapper constructor warning.',
        },
      ],
      relatedTopicIds: [
        'js-types/undefined-vs-null',
        'js-types/type-conversion-truthy-falsy',
      ],
    },
    questions: [
      {
        id: 'js-types-bool-q1',
        topicId: 'js-types/boolean-fundamentals',
        type: 'predict-output',
        difficulty: 'beginner',
        conceptTag: 'Boolean String Trap',
        learningObjective: 'Distinguish primitive boolean `false` from the non-empty string `"false"`.',
        prompt: 'What does `Boolean("false")` return in JavaScript?',
        codeSnippet: 'console.log(Boolean("false"));',
        options: ['false', 'true', 'undefined', 'Throws a TypeError'],
        correctOptionIndex: 1,
        optionExplanations: [
          'Only the empty string `""` is falsy; `"false"` has 5 characters.',
          'Correct: every non-empty string is truthy in JavaScript.',
          '`Boolean(...)` always returns a boolean, never `undefined`.',
          '`Boolean(...)` converts any value safely without throwing.',
        ],
        executionSequence: [
          'Evaluate the string literal `"false"` (length 5).',
          'Pass `"false"` into `Boolean(...)`, which checks whether the string is non-empty.',
          'Return `true` and log it.',
        ],
        hints: ['Only an empty string `""` converts to `false`.'],
        explanation:
          'Any non-empty string—including `"false"` and `"0"`—is truthy, so `Boolean("false")` returns `true`.',
      },
      {
        id: 'js-types-bool-q2',
        topicId: 'js-types/boolean-fundamentals',
        type: 'mcq',
        difficulty: 'beginner',
        conceptTag: 'Direct Boolean Expressions',
        learningObjective: 'Return comparison expressions directly instead of redundant `if/else` blocks.',
        prompt:
          'Which expression cleanly returns `true` when `age` is at least 18 without redundant `if/else` boilerplate?',
        options: [
          'return age >= 18;',
          'return Boolean(age >= 18 ? "true" : "false");',
          'return new Boolean(age >= 18);',
          'return age = 18;',
        ],
        correctOptionIndex: 0,
        optionExplanations: [
          'Correct: `>=` directly produces a primitive `true` or `false`.',
          'Both `"true"` and `"false"` are non-empty strings, so this always returns `true`.',
          '`new Boolean(...)` returns a truthy object wrapper instead of a primitive.',
          '`=` is assignment, not a comparison.',
        ],
        hints: ['Comparison operators already return a boolean value.'],
        explanation:
          'Comparison operators like `>=` already evaluate directly to a primitive boolean (`true` or `false`).',
      },
      {
        id: 'js-types-bool-q3',
        topicId: 'js-types/boolean-fundamentals',
        type: 'find-bug',
        mode: 'diagnosis',
        difficulty: 'beginner',
        conceptTag: 'Boolean Wrapper Pitfall',
        learningObjective: 'Avoid `new Boolean(...)` object wrappers that always evaluate as truthy.',
        prompt: 'Why does the `if` branch unexpectedly run here?',
        codeSnippet: `const flag = new Boolean(false);
if (flag) {
  console.log("Allowed!");
}`,
        options: [
          '`new Boolean(false)` creates an Object, and all objects are truthy in JavaScript',
          '`false` is truthy inside `if` statements',
          '`const` converts booleans to strings',
          '`flag` is `undefined`',
        ],
        correctOptionIndex: 0,
        optionExplanations: [
          'Correct: `new Boolean(false)` produces an object wrapper, and every object is truthy.',
          'Primitive `false` is always falsy.',
          '`const` does not coerce types.',
          '`flag` holds the Boolean object instance, not `undefined`.',
        ],
        hints: ['Check what `typeof new Boolean(false)` returns.'],
        explanation:
          'Never use `new Boolean(...)`. It wraps the primitive in an object, and every object evaluates to truthy in a condition.',
      },
      {
        id: 'js-types-bool-q4',
        topicId: 'js-types/boolean-fundamentals',
        type: 'predict-output',
        difficulty: 'beginner',
        conceptTag: 'Logical Negation',
        learningObjective: 'Trace single `!` negation and double `!!` boolean coercion.',
        prompt: 'What is logged by the following snippet?',
        codeSnippet: `const isMuted = false;
console.log(!isMuted, !!0);`,
        options: ['true false', 'false true', 'true true', 'false false'],
        correctOptionIndex: 0,
        optionExplanations: [
          'Correct: `!false` is `true`, and `!!0` is `false`.',
          'Both values are inverted in this option.',
          '`0` is falsy, so `!!0` evaluates to `false`.',
          '`!false` flips `false` to `true`.',
        ],
        executionSequence: [
          'Evaluate `!isMuted` -> `!false` -> `true`.',
          'Evaluate `!0` -> `true`, then `!true` -> `false`.',
          'Log `true false`.',
        ],
        hints: ['`0` is one of JavaScript’s falsy values.'],
        explanation:
          '`!false` flips to `true`, and `!!0` converts the falsy number `0` to boolean `false`.',
      },
      {
        id: 'js-types-bool-q5',
        topicId: 'js-types/boolean-fundamentals',
        type: 'scenario',
        difficulty: 'beginner',
        conceptTag: 'Parsing Stored Boolean Flags',
        learningObjective: 'Safely parse `"true"` / `"false"` strings stored in `localStorage`.',
        prompt:
          'You stored `"false"` in `localStorage` under `"darkMode"`. How should you convert `localStorage.getItem("darkMode")` into a real boolean?',
        options: [
          'localStorage.getItem("darkMode") === "true"',
          'Boolean(localStorage.getItem("darkMode"))',
          '!!localStorage.getItem("darkMode")',
          'new Boolean(localStorage.getItem("darkMode"))',
        ],
        correctOptionIndex: 0,
        optionExplanations: [
          'Correct: explicit string comparison returns `false` for `"false"` and `null`.',
          '`Boolean("false")` evaluates to `true`.',
          '`!!"false"` also evaluates to `true`.',
          '`new Boolean(...)` creates a truthy object wrapper.',
        ],
        hints: ['Remember that `localStorage` always stores strings.'],
        explanation:
          'Comparing explicitly against `"true"` avoids the truthy-string trap where `Boolean("false")` evaluates to `true`.',
      },
    ],
  },

  {
    topicId: 'js-types/undefined-vs-null',
    guide: {
      sectionHeadings: {
        intro: 'Why JavaScript Has Two Empty Values: `undefined` vs. `null`',
        internals: 'Language Defaults (`undefined`) vs Developer Intent (`null`)',
      },
      officialDefinition: {
        definition:
          '`undefined` is a primitive representing an uninitialized binding, omitted argument, missing object key, or void function return; `null` is a primitive explicitly assigned by programmers to represent the intentional absence of a value.',
        simpleExplanation:
          'JavaScript creates `undefined` by itself when nothing has been put there yet ("forgot or empty by default"). Developers write `= null` deliberately ("intentionally cleared or none selected").',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'undefined',
          explanation:
            'Default empty value returned by uninitialized `let`, missing object properties, missing parameters, and `return;` without a value (`typeof === "undefined"`).',
        },
        {
          term: 'null',
          explanation:
            'Intentional empty placeholder assigned by code (`selectedUser = null`, `document.querySelector("#missing")`). Watch out: legacy `typeof null === "object"`.',
        },
        {
          term: 'Nullish (`null` or `undefined`)',
          explanation:
            'Collective term for both empty primitives—targeted together cleanly by `??` (nullish coalescing) and `?.` (optional chaining).',
        },
      ],
      basicSyntax: {
        title: 'Inspecting `undefined` vs `null` & Equality',
        code: `let pending;                // undefined (not assigned yet)
const cleared = null;       // null (deliberately empty!)

console.log(pending === undefined, cleared === null); // true true
console.log(null === undefined, null == undefined);   // false true`,
        output: 'true true\nfalse true',
        parts: [
          { token: 'null === undefined', meaning: '`false`: distinct types (`object` bug vs `undefined`).' },
          { token: 'null == undefined', meaning: '`true`: loose equality pairs ONLY `null` with `undefined` (never `0` or `""`!).' },
        ],
      },
      problemSolved:
        'Mixing up `undefined` and `null` breaks API updates, default parameters, and strict equality checks. Knowing exactly when JS emits `undefined` versus when code emits `null` makes state modeling much cleaner.',
      understanding: [
        '**Important difference in Function Default Parameters:** `function greet(name = "Guest")` replaces `undefined` with `"Guest"`, whereas calling `greet(null)` keeps **`null`** intact because the caller intentionally supplied a value!',
        '**Important difference in JSON APIs:** `JSON.stringify({ a: undefined, b: null })` **deletes key `a`** (`{"b":null}`) while keeping `b: null` cleanly so APIs know to clear field `b`!',
      ],
      howItWorks: [
        'Neither `null` nor `undefined` has properties or methods. Trying to read `.name` on either immediately throws `TypeError: Cannot read properties of null/undefined` unless guarded with `?.` optional chaining.',
      ],
      practicalExamples: [
        {
          title: 'Seeing default params + `JSON.stringify` behavior cleanly',
          level: 'behavior',
          context:
            'Compare how `undefined` vs `null` flow through defaults and JSON payloads.',
          code: `function setRole(role = "member") {
  return role;
}
console.log("undefined arg ->", setRole(undefined)); // "member"
console.log("null arg      ->", setRole(null));      // null!

const patchPayload = { bio: undefined, avatarUrl: null };
console.log("JSON sent:", JSON.stringify(patchPayload)); // {"avatarUrl":null}`,
          output: 'undefined arg -> member\nnull arg      -> null!\nJSON sent: {"avatarUrl":null}',
          explanation:
            'Send `null` in JSON APIs to explicitly clear database fields; `undefined` fields are stripped silently.',
        },
      ],
      commonMistakes: [
        {
          title: 'Assuming `defaultValue` parameter handles `null` inputs from APIs',
          brokenCode: `function showCity(city = "Unknown") {
  return city.toUpperCase(); // Crashes if API returned city: null!
}
showCity(null);`,
          errorMessage: "TypeError: Cannot read properties of null (reading 'toUpperCase')",
          explanation:
            'Default parameters trigger ONLY on `undefined`. Receiving `null` from JSON APIs bypasses `= "Unknown"` and crashes `.toUpperCase()`!',
          fix: 'Use nullish coalescing (`(city ?? "Unknown").toUpperCase()`) when `null` might arrive.',
          fixedCode: `function showCity(city) {
  return (city ?? "Unknown").toUpperCase();
}`,
          whyFixWorks: 'Nullish coalescing `??` catches BOTH `null` AND `undefined` cleanly without catching `0` or `""`.',
        },
      ],
      thingsWorthRemembering: [
        '`undefined` = JS default missing value; `null` = developer-assigned intentional absence.',
        'Default parameters only rescue `undefined`; `??` rescues BOTH `null` and `undefined`.',
        '`JSON.stringify` drops `undefined` keys and preserves `null` keys.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: `undefined` global property',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/undefined',
          source: 'MDN',
          note: 'Official `undefined` semantics.',
        },
        {
          label: 'MDN: `null` reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/null',
          source: 'MDN',
          note: 'Explains `null` vs `undefined` and `typeof null` quirk.',
        },
      ],
      relatedTopicIds: [
        'js-types/dynamic-typing-and-typeof',
        'js-ops/nullish-coalescing-and-assignment',
      ],
    },
    questions: jsTypesNumbersQuestions.filter((q) =>
      q.topicId === 'js-types/undefined-vs-null'
    ),
  },

  {
    topicId: 'js-types/symbols-fundamentals',
    guide: {
      sectionHeadings: {
        intro: 'Creating Collision-Free Metadata Keys With `Symbol`',
        internals: 'Unique Tokens, Hidden Enumeration & Well-Known Language Hooks',
      },
      officialDefinition: {
        definition:
          '`Symbol` (ES2015) is a primitive type whose instances represent guaranteed-unique, immutable identifiers useful primarily as collision-free object property keys and ECMAScript protocol hooks (such as `Symbol.iterator`).',
        simpleExplanation:
          'If two libraries attach `"id"` onto the same user object, one overwrites the other. `Symbol("id")` creates a unique unforgeable key label that never clashes—even if another script creates its own `Symbol("id")`!',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Unique Symbol Token',
          explanation:
            '`Symbol("tag") === Symbol("tag")` is ALWAYS `false`—the description string `"tag"` is strictly for debugging output.',
        },
        {
          term: 'Well-Known Symbols',
          explanation:
            'Built-in global Symbol properties (`Symbol.iterator`, `Symbol.toStringTag`) allowing custom objects to plug into JS syntax like `for...of`.',
        },
        {
          term: 'Global Registry (`Symbol.for`)',
          explanation:
            'Shared lookup registry across modules/realms where `Symbol.for("key") === Symbol.for("key")` returns `true`.',
        },
      ],
      basicSyntax: {
        title: 'Using Symbols Safely as Computed Object Keys',
        code: `const internalId = Symbol("id");
const record = {
  name: "Invoice",
  [internalId]: 901, // Brackets [] attach the Symbol key!
};

console.log(record[internalId], Object.keys(record)); // 901 ["name"]`,
        output: '901 [ "name" ]',
        parts: [
          { token: '[internalId]', meaning: 'Computed brackets use the unique Symbol rather than literal string `"internalId"`.' },
          { token: 'Object.keys(record)', meaning: 'Skips Symbol keys automatically—keeping metadata out of JSON & loops.' },
        ],
      },
      problemSolved:
        'Imagine attaching cache timestamps onto incoming objects without breaking caller `for...in` loops, `Object.keys()`, or colliding with `{ id: 5 }` properties the caller owns. Symbols keep library metadata safely separated.',
      understanding: [
        '**Visibility rule (Important!):** Symbols keep keys *cleanly hidden* from `Object.keys()`, `for...in`, and `JSON.stringify()`, yet they are **NOT secret cryptographic security** because `Object.getOwnPropertySymbols(obj)` and `Reflect.ownKeys(obj)` can still list them! Use closures or `#private` class fields for genuine encapsulation.',
        '**No `new Symbol()`:** Like `BigInt()`, call `Symbol(...)` directly—writing `new Symbol()` throws `TypeError: Symbol is not a constructor`.',
      ],
      howItWorks: [
        'Each call to `Symbol(desc)` allocates a fresh internal symbol identity in memory, independent of other symbols holding the same readable description.',
      ],
      practicalExamples: [
        {
          title: 'Safe non-colliding metadata tagging on shared objects',
          level: 'practical',
          context:
            'Attach an internal source stamp cleanly ignored by API serialization.',
          code: `const LIB_TAG = Symbol("sourceTag");

function tagPayload(data) {
  data[LIB_TAG] = "v2-verified";
  return data;
}

const payload = tagPayload({ item: "Keyboard" });
console.log("Tag:", payload[LIB_TAG], "JSON:", JSON.stringify(payload));`,
          output: 'Tag: v2-verified JSON: {"item":"Keyboard"}',
          explanation:
            '`JSON.stringify` cleanly ignores `[LIB_TAG]`, while internal helpers read `payload[LIB_TAG]` reliably.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using dot notation `obj.sym` instead of computed bracket `obj[sym]`',
          brokenCode: `const SECRET = Symbol("token");
const obj = { [SECRET]: "ok" };
console.log(obj.SECRET); // undefined! Looks up string key "SECRET"!`,
          explanation:
            'Dot notation `obj.SECRET` ALWAYS searches for the literal string property `"SECRET"`, ignoring variables holding Symbols.',
          fix: 'Always index Symbol properties using brackets: `obj[SECRET]`.',
          fixedCode: `const SECRET = Symbol("token");
const obj = { [SECRET]: "ok" };
console.log(obj[SECRET]); // "ok"`,
          whyFixWorks: 'Bracket notation evaluates the `SECRET` variable to retrieve its Symbol key.',
        },
      ],
      thingsWorthRemembering: [
        'Every `Symbol()` call creates a strictly unique token (`Symbol("a") !== Symbol("a")`).',
        'Access Symbol keys ONLY with `[sym]`, never dot syntax `.sym`.',
        'Symbol properties are skipped by `Object.keys()`, `for...in`, and `JSON.stringify()`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Symbol Reference',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol',
          source: 'MDN',
          note: 'Covers local symbols, global `Symbol.for()`, and well-known symbols.',
        },
      ],
      relatedTopicIds: [
        'js-types/dynamic-typing-and-typeof',
        'js-objects/destructuring-shorthand-computed',
        'js-iterators/iterable-and-iterator-protocol',
      ],
    },
    questions: jsTypesNumbersQuestions.filter((q) =>
      q.topicId === 'js-types/symbols-fundamentals'
    ),
  },

  {
    topicId: 'js-types/type-conversion-truthy-falsy',
    guide: {
      sectionHeadings: {
        intro: 'Explicit Conversion vs Implicit Coercion & The 8 Falsy Values',
        internals: 'How `Number()`, `String()`, `Boolean()` & Truthy/Falsy Rules Work',
      },
      officialDefinition: {
        definition:
          '**Explicit type conversion** uses intentional constructors/functions (`Number(v)`, `String(v)`, `Boolean(v)`) to transform values predictably, whereas **implicit coercion** happens automatically when operators (`+`, `==`, `!`, `if`) receive mismatched types.',
        simpleExplanation:
          'JavaScript rarely rejects mismatched types cleanly—`"5" + 2` becomes `"52"` while `"5" - 2` becomes `3`! Learning the 8 falsy values and explicit conversions replaces guessing with certainty.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Falsy (Complete 8-Value List)',
          explanation:
            '`false`, `0`, `-0`, `0n`, `""` (empty string), `null`, `undefined`, `NaN`. EVERY other JS value—including `"0"`, `"false"`, `[]`, `{}`—is **truthy**!',
        },
        {
          term: 'Truthy',
          explanation:
            'Any value evaluating to `true` when tested inside `if (...)`, ternary, or `Boolean(val)`.',
        },
        {
          term: 'Implicit Coercion Hazard',
          explanation:
            'Unexpected automatic conversions like `Number("") === 0`, `Number(true) === 1`, or `"10" + 5 === "105"`.',
        },
      ],
      basicSyntax: {
        title: 'Explicit Conversion & Checking Truthy vs Empty Values',
        code: `console.log(Number("42"), String(42), Boolean("0")); // 42 "42" true
console.log(Boolean([]), Boolean(""));               // true false`,
        output: '42 "42" true\ntrue false',
        parts: [
          { token: 'Number("42") / String(42)', meaning: 'Explicitly clarifies conversion intent for readers.' },
          { token: 'Boolean("0") / Boolean([])', meaning: 'Both return `true`! Only empty string `""` (not `"0"`, not `"false"`, not `[]`) is falsy.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Remember `Number("") === 0` and `Number(true) === 1`!',
          'Guard `typeof raw === "boolean"` or `null`/`undefined` and `String(raw).trim() === ""` BEFORE calling `Number(raw)`.',
        ],
        newSyntax: ['typeof val === "string" && val.trim() === ""', 'Number.isInteger(n) && n >= 0'],
        starterExplanation:
          'When writing input parsers like `parseSeatCount`, accept valid numeric `0` cleanly while rejecting blank strings `""`, booleans, `null`, decimals, and negatives.',
        expectedTask:
          'Convert explicit numeric strings and numbers safely while guarding JavaScript’s implicit coercion traps.',
      },
      problemSolved:
        'Writing `if (!count)` drops real zero `0` inputs, checking `if (errors)` executes even on an empty array `[]`, and calling `Number(raw)` turns blank form inputs `""` or checkboxes `true` into numbers `0` and `1`! Explicit guards prevent all three.',
      understanding: [
        '**Remember the exact 8 falsy values:** `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Notice two HUGE surprises:\n- **`"0"` and `"false"` are TRUTHY** (non-empty strings).\n- **`[]` and `{}` are TRUTHY** (objects—always check `arr.length > 0` to test emptiness!).',
        '**Watch `+` vs `-`:** `+` prefers string concatenation whenever either side is a string (`"5" + 1 === "51"`), whereas `-`, `*`, `/` always coerce numerically (`"5" - 1 === 4`). Never rely on implicit `-` coercion in readable code; write `Number(x)` clearly!',
      ],
      howItWorks: [
        'ECMAScript invokes internal Abstract Operations `ToNumber`, `ToString`, and `ToBoolean` whenever operators receive mismatched operands. Strict equality (`===`) and explicit conversions eliminate nearly all coercion guesswork.',
      ],
      practicalExamples: [
        {
          title: 'Avoiding `if (!value)` bug when `0` is valid input',
          level: 'practical',
          context:
            'Always test `== null` (`null`/`undefined`) instead of `!val` whenever `0` or `""` are meaningful values.',
          code: `function showDiscountBanner(percent) {
  // Bad: if (!percent) hides 0% cleanly? Wait - 0 is valid!
  if (percent === null || percent === undefined) {
    return "No discount configured";
  }
  return \`Discount: \${percent}%\`;
}

console.log(showDiscountBanner(0), "|", showDiscountBanner(undefined));`,
          output: 'Discount: 0% | No discount configured',
          explanation:
            'Explicit nullish comparison (`=== null || === undefined`) separates missing data from valid zero.',
        },
      ],
      commonMistakes: [
        {
          title: 'Trusting `Number(input)` on blank form text or booleans',
          brokenCode: `console.log(Number("   ")); // 0!
console.log(Number(true));  // 1!
console.log(Number(null));  // 0!`,
          explanation:
            'All three coerce to numbers silently instead of returning `NaN`, letting missing fields masquerade as valid `0` or `1`!',
          fix: 'Verify `typeof` is `"number"` or non-blank `"string"` first, then validate `Number.isFinite(num)`.',
          fixedCode: `function parseStrictNumber(v) {
  if (typeof v !== "number" && typeof v !== "string") return null;
  if (typeof v === "string" && v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
console.log(parseStrictNumber("  "), parseStrictNumber(0), parseStrictNumber(true));`,
          whyFixWorks: 'Explicit pre-checks block blanks, booleans, and `null` cleanly while allowing numeric `0`.',
        },
      ],
      thingsWorthRemembering: [
        'Only 8 falsy values exist: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Everything else (`"0"`, `[]`, `{}`) is truthy.',
        'Never check `if (!num)` when `0` is a valid input—check `num == null` or `Number.isFinite`.',
        'Check `arr.length > 0` for arrays (because `Boolean([]) === true`).',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Type coercion',
          url: 'https://developer.mozilla.org/en-US/docs/Glossary/Type_coercion',
          source: 'MDN',
          note: 'Overview of explicit vs implicit JS conversions.',
        },
        {
          label: 'MDN: Falsy & Truthy Glossary',
          url: 'https://developer.mozilla.org/en-US/docs/Glossary/Falsy',
          source: 'MDN',
          note: 'Exact ECMAScript falsy values specification.',
        },
      ],
      relatedTopicIds: [
        'js-types/undefined-vs-null',
        'js-ops/comparison-and-equality',
        'js-ops/nullish-coalescing-and-assignment',
      ],
    },
    questions: jsTypesNumbersQuestions.filter((q) =>
      q.topicId === 'js-types/type-conversion-truthy-falsy'
    ),
  },
];

export const JS_TYPES_BUNDLES: TopicContentBundle[] = [
  ...JS_TYPES_STRINGS_BUNDLES,
  ...JS_TYPES_NUMBERS_BUNDLES,
  ...JS_TYPES_PRIMITIVES_BUNDLES,
];
