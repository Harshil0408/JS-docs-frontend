import type { TopicContentBundle } from '@/content/types';
import { jsObjectsQuestions } from '@/content/js-objects/questions';

export const JS_OBJECTS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-objects/literals-and-properties',
    guide: {
      sectionHeadings: {
        intro: 'Storing Structured Records With Keys and Values',
        internals: 'Dot Access, Bracket Evaluation, Mutability & Rest Omission',
      },
      officialDefinition: {
        definition:
          'An ECMAScript Object is an unordered collection of named key-value properties (string or `Symbol` keys mapped to any value), typically created via object literal `{ key: value }` syntax and accessed via dot (`.key`) or computed bracket (`[expr]`) lookup.',
        simpleExplanation:
          'Instead of tracking five loose variables (`userName`, `userRole`, `userAge`), objects bundle related properties under one structured container accessed by readable names.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Property Key & Value',
          explanation:
            'Every entry pairs a string/Symbol key (auto-stringified if passed without quotes, e.g. `{ count: 1 }`) with any primitive, array, nested object, or function.',
        },
        {
          term: 'Dot vs Bracket Lookup (`obj.k` vs `obj[k]`)',
          explanation:
            'Dot notation always reads the literal key identifier; bracket notation evaluates any expression/variable inside `[...]` and supports spaces or hyphens (`headers["content-type"]`).',
        },
      ],
      basicSyntax: {
        title: 'Creating, Reading, Updating & Removing Object Keys',
        code: `const profile = { name: "Ria", role: "engineer" };
const key = "role";

console.log(profile.name, profile[key]); // "Ria" "engineer"
profile.team = "Core UI";                // adds property
const { role, ...publicProfile } = profile; // removes role immutably`,
        output: 'Ria engineer',
        parts: [
          { token: 'profile.name', meaning: 'Static dot access for normal identifier keys.' },
          { token: 'profile[key]', meaning: 'Evaluates `key` (`"role"`) dynamically before lookup.' },
          { token: 'const { role, ...publicProfile }', meaning: 'Builds a copy omitting `role` without mutating `profile`.' },
        ],
      },
      problemSolved:
        'Without dynamic bracket access (`obj[varKey]`), code falls into clunky `if/else` chains; without distinguishing `const` binding freeze vs object mutability, developers either fear mutating UI state safely or overwrite shared references unexpectedly.',
      understanding: [
        '**`const` secures the reference, not properties inside:** `const card = { likes: 0 }` lets you run `card.likes += 1`, whereas reassigning `card = {}` throws `TypeError`.',
        '**Missing keys yield `undefined` cleanly:** Reading `profile.nickname` returns `undefined` instead of throwing an error, whereas reading a property ON `undefined` (`profile.address.city`) throws `TypeError`.',
      ],
      howItWorks: [
        'Bracket access runs `ToPropertyKey(expr)`: string expressions resolve directly (`"content-type"`), numeric keys stringify (`0` -> `"0"`), and `Symbol` values preserve identity.',
      ],
      practicalExamples: [
        {
          title: 'Counting word frequencies dynamically with bracket notation',
          level: 'practical',
          context:
            'Aggregate tags from a list into a fast frequency lookup map using dynamic `[tag]` bracket updates.',
          code: `function countTags(tags) {
  const counts = {};
  for (const tag of tags) {
    counts[tag] = (counts[tag] ?? 0) + 1;
  }
  return counts;
}

console.log(countTags(["js", "css", "js", "html"]));`,
          output: '{ js: 2, css: 1, html: 1 }',
          explanation:
            'Using `counts[tag]` with `?? 0` handles unknown dynamic strings cleanly without `NaN` additions.',
        },
      ],
      commonMistakes: [
        {
          title: 'Writing dot notation when the property name sits inside a variable',
          brokenCode: `function readKey(obj, key) {
  return obj.key; // reads literal "key", NOT the variable!
}`,
          explanation: '`obj.key` ignores the parameter `key` completely and always queries `obj["key"]`.',
          fix: 'Use bracket notation `obj[key]`.',
          fixedCode: `function readKey(obj, key) {
  return obj[key];
}`,
          whyFixWorks: 'Bracket notation evaluates the variable `key` to look up the intended field.',
        },
      ],
      thingsWorthRemembering: [
        'Use dot access for fixed camelCase keys; bracket access for variables, hyphens, spaces, or leading digits.',
        'Prefer `const { secret, ...safeCopy } = obj` when omitting keys without mutating the source.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Working with Objects & Property Accessors',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Working_with_objects',
          source: 'MDN',
          note: 'Official guide to literals, dot vs bracket notation, and deletion.',
        },
      ],
      relatedTopicIds: [
        'js-objects/nested-methods-optional-chaining',
        'js-objects/destructuring-shorthand-computed',
      ],
    },
    questions: jsObjectsQuestions.filter(
      (q) => q.topicId === 'js-objects/literals-and-properties'
    ),
  },
  {
    topicId: 'js-objects/nested-methods-optional-chaining',
    guide: {
      sectionHeadings: {
        intro: 'Navigating Deep API Responses Safely & Attaching Object Methods',
        internals: 'Optional Chaining (`?.`), Method Shorthand & Pairing `??`',
      },
      officialDefinition: {
        definition:
          'Nested objects store structured hierarchies (`order.customer.address.city`), object methods attach functions directly onto records (`summary() {}`), and optional chaining (`?.`, `?.[key]`, `?.()`) short-circuits property, index, or call chains safely to `undefined` when an intermediate value is `null` or `undefined`.',
        simpleExplanation:
          '`?.` is your runtime seatbelt: instead of throwing `TypeError: Cannot read properties of undefined`, JavaScript stops the chain calmly and returns `undefined` if any nullable step is missing.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Optional Chaining (`?.`)',
          explanation:
            'Checks strictly whether the expression BEFORE `?.` is `null` or `undefined`; if so, skips the remainder of that chaining chain and returns `undefined`.',
        },
        {
          term: 'Method Shorthand (`label() {}`)',
          explanation:
            'Attaches a function property onto an object literal so calling `obj.label()` binds `this` cleanly to `obj`.',
        },
      ],
      basicSyntax: {
        title: 'Optional Property, Index & Method Chaining With Fallbacks',
        code: `const order = {
  items: [{ title: "Cable" }],
  formatCount() { return this.items.length + " item(s)"; },
};

const firstTitle = order?.items?.[0]?.title ?? "Empty item";
const extra = order.getNote?.() ?? "No notes";
console.log(firstTitle, "|", extra, "|", order.formatCount());`,
        output: 'Cable | No notes | 1 item(s)',
        parts: [
          { token: '?.items?.[0]', meaning: 'Guards optional `order`, `items`, and element index `0`.' },
          { token: 'order.getNote?.()', meaning: 'Calls `getNote()` ONLY if it is non-nullish (and exists as function).' },
          { token: '?? "Empty item"', meaning: 'Provides clean fallback when the whole optional chain yields `undefined`.' },
        ],
      },
      beforeYouCode: {
        prerequisites: [
          'Place `?.` ONLY where a link can legitimately be `null` or `undefined` — avoid plastering `?.` on required guarantees.',
        ],
        newSyntax: ['obj?.nested?.value ?? fallback'],
        starterExplanation:
          'Walk through optional nested hops using `?.` and finish with `??` so valid `0`/`""` values are never dropped.',
        expectedTask: 'Return the extracted value safely without throwing on nullish hops.',
      },
      problemSolved:
        'Deep `if (res && res.data && res.data.user && ...)` pyramids clutter components and mask the actual business lookup.',
      understanding: [
        '**All three forms include the dot:** `obj?.prop`, `arr?.[index]`, and `fn?.()` — forgetting the dot in `arr?[0]` throws `SyntaxError`.',
        '**Know where `?.` stops:** Short-circuiting stops ONLY inside that single chaining expression (to the outer assignment/binary operator like `+` or `??`). `(a?.b).c` parenthesizes too early and crashes if `a` is `undefined`!',
      ],
      howItWorks: [
        'At runtime, `lhs?.rhs` tests `lhs == null`. When `true`, `rhs` (including array index calculations or function arguments inside `?.(arg())`) is never even evaluated.',
      ],
      practicalExamples: [
        {
          title: 'Safe API response extraction paired with nullish fallback',
          level: 'practical',
          context:
            'Extract shipping city and tax amount from partial checkout payloads safely.',
          code: `function readShippingSummary(payload) {
  const city = payload?.shipping?.address?.city ?? "City Pending";
  const fee = payload?.shipping?.fee ?? 0;
  return city + " (₹" + fee + ")";
}

console.log(readShippingSummary({ shipping: { fee: 0 } }));
console.log(readShippingSummary(null));`,
          output: 'City Pending (₹0)\nCity Pending (₹0)',
          explanation:
            'Even with `{ fee: 0 }` and completely `null` payloads, `?.` and `??` keep output accurate without throwing.',
        },
      ],
      commonMistakes: [
        {
          title: 'Trying to assign TO an optional chaining target',
          brokenCode: `user?.profile?.bio = "Frontend engineer"; // SyntaxError!`,
          explanation: 'Optional chaining is strictly for reading/calling, never left-hand assignment.',
          fix: 'Guard existence explicitly before writing to the property.',
          fixedCode: `if (user?.profile) {
  user.profile.bio = "Frontend engineer";
}`,
          whyFixWorks: 'Confirms `user.profile` exists as an object before setting `.bio`.',
        },
      ],
      thingsWorthRemembering: [
        'Combine `?.` with `??` (never `||`) when valid values can be `0`, `false`, or `""`.',
        'Check `typeof fn === "function"` before calling if an untrusted field might hold a string instead of `null`/`undefined`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Optional Chaining (?.)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining',
          source: 'MDN',
          note: 'Syntax forms, short-circuit scope, and method/bracket syntax.',
        },
      ],
      relatedTopicIds: [
        'js-objects/literals-and-properties',
        'js-ops/nullish-coalescing-and-assignment',
      ],
    },
    questions: jsObjectsQuestions.filter(
      (q) => q.topicId === 'js-objects/nested-methods-optional-chaining'
    ),
  },
  {
    topicId: 'js-objects/destructuring-shorthand-computed',
    guide: {
      sectionHeadings: {
        intro: 'Unpacking Objects Cleanly With Destructuring, Shorthand & Computed Keys',
        internals: 'Renaming (`prop: alias`), `undefined`-Only Defaults & Rest Copying',
      },
      officialDefinition: {
        definition:
          'Object destructuring unpacks named properties into local variables (`const { name: userName = "Guest", ...rest } = user`), shorthand properties omit `: name` when key and variable match (`{ id, name }`), and computed property names evaluate dynamic bracket keys inside literals (`{ [key]: value }`).',
        simpleExplanation:
          'Instead of repeating `const title = card.title; const author = card.author;`, destructuring unpacks multiple named properties in one declarative pattern, while `{ ...rest }` collects leftover keys cleanly.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: 'Alias (`sourceKey: localName`)',
          explanation:
            'Left of `:` is ALWAYS the property key inside the object; right of `:` is the NEW local variable name in your function.',
        },
        {
          term: 'Rest Property (`...rest`)',
          explanation:
            'Copies every remaining own enumerable property NOT explicitly named on the left into a brand-new plain object.',
        },
      ],
      basicSyntax: {
        title: 'Destructuring, Defaults, Shorthand & Computed Property Literals',
        code: `const options = { timeoutMs: 3000, label: "Auth", secret: "x1" };
const { label: title, retries = 2, secret, ...safeOptions } = options;

const metric = "status";
const summary = { title, retries, [metric]: "ok", safeOptions };
console.log(summary.title, summary.retries, summary.status);`,
        output: 'Auth 2 ok',
        parts: [
          { token: 'label: title', meaning: 'Reads `options.label` into variable `title` (`label` itself is NOT created).' },
          { token: 'retries = 2', meaning: 'Falls back to `2` because `options.retries` is `undefined`.' },
          { token: '[metric]: "ok"', meaning: 'Creates `"status": "ok"` dynamically from variable `metric`.' },
        ],
      },
      problemSolved:
        'Repetitive `obj.x` reads, accidental mutations when stripping sensitive fields (`delete user.password`), and verbose `{ foo: foo }` boilerplate make real-world data handlers noisy and error-prone.',
      understanding: [
        '**Defaults ONLY trigger on `undefined`:** `{ retries = 3 } = { retries: null }` leaves `retries` as `null`! If you want both `null` and `undefined` defaulted, pair with `??`.',
        '**Function parameter destructuring + trailing `= {}`:** Writing `function init({ host = "localhost" } = {})` lets callers call `init()` with ZERO arguments instead of throwing `Cannot destructure property of undefined`.',
      ],
      howItWorks: [
        'Destructuring runs left-to-right property reads onto target patterns; `...rest` iterates remaining own enumerable keys via `CopyDataProperties` into a fresh object.',
      ],
      practicalExamples: [
        {
          title: 'Options object parameters with safe outer `= {}` default',
          level: 'practical',
          context:
            'Design configurable functions that accept partial options or even empty `createAlert()` calls without crashing.',
          code: `function createAlert({ message = "Saved", level = "info" } = {}) {
  return "[" + level.toUpperCase() + "] " + message;
}

console.log(createAlert());
console.log(createAlert({ message: "Timeout", level: "warn" }));`,
          output: '[INFO] Saved\n[WARN] Timeout',
          explanation:
            'Outer `= {}` catches missing arguments cleanly before inner `{ message, level }` defaults execute.',
        },
      ],
      commonMistakes: [
        {
          title: 'Destructuring a parameter without `= {}` default when called with no arguments',
          brokenCode: `function setup({ retries = 3 }) { return retries; }
setup(); // TypeError: Cannot destructure property 'retries' of 'undefined'`,
          explanation: 'If caller omits the object, JS tries to destructure `undefined` before inner defaults can run.',
          fix: 'Add `= {}` right after the parameter destructuring pattern.',
          fixedCode: `function setup({ retries = 3 } = {}) {
  return retries;
}
console.log(setup()); // 3`,
          whyFixWorks: 'An omitted or `undefined` argument resolves to `{}` first, allowing property defaults to execute.',
        },
      ],
      thingsWorthRemembering: [
        'Left of `:` is object property name; right of `:` is local variable name.',
        'Destructuring defaults trigger strictly on `undefined`, NOT `null`.',
        'Always pair option-bag parameters with `= {}` when callers may omit the argument.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Destructuring Assignment (Objects)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring',
          source: 'MDN',
          note: 'Aliasing, default values, nested unpacking, and rest patterns.',
        },
      ],
      relatedTopicIds: [
        'js-objects/literals-and-properties',
        'js-arrays/destructuring-spread-like',
      ],
    },
    questions: jsObjectsQuestions.filter(
      (q) => q.topicId === 'js-objects/destructuring-shorthand-computed'
    ),
  },
  {
    topicId: 'js-objects/utilities-keys-values-entries',
    guide: {
      sectionHeadings: {
        intro: 'Iterating, Transforming, Merging & Protecting Objects Safely',
        internals: '`Object.keys/values/entries`, `fromEntries`, `hasOwn` & Shallow Immutability',
      },
      officialDefinition: {
        definition:
          'Built-in `Object` static utilities convert own enumerable properties to arrays (`Object.keys`, `Object.values`, `Object.entries`) and back (`Object.fromEntries`), test direct ownership (`Object.hasOwn`), merge shallow keys (`Object.assign`), and lock mutability (`Object.freeze`, `Object.seal`, `Object.preventExtensions`).',
        simpleExplanation:
          'Because plain `{}` objects cannot run `.map()` or `.filter()` directly, `Object.entries` + `Object.fromEntries` bridges objects into arrays and cleanly back again.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`Object.entries` & `Object.fromEntries`',
          explanation:
            '`entries(obj)` produces `[[key, val], ...]` pairs so you can `.map`/`.filter`, and `fromEntries(pairs)` rebuilds a plain object from `[key, val]` entries.',
        },
        {
          term: '`Object.hasOwn(obj, key)`',
          explanation:
            'Safely tests direct own-property presence without touching inherited `Object.prototype` keys and works even on `Object.create(null)`.',
        },
      ],
      basicSyntax: {
        title: 'Inspecting, Remapping & Protecting Plain Objects',
        code: `const scores = { math: 82, js: 95, css: 68 };
const passed = Object.fromEntries(
  Object.entries(scores).filter(([, score]) => score >= 75)
);
const settings = Object.freeze({ retries: 3 });

console.log(Object.keys(passed), Object.hasOwn(scores, "toString"));`,
        output: '[ "math", "js" ] false',
        parts: [
          { token: 'Object.entries(scores)', meaning: 'Produces `[["math", 82], ["js", 95], ["css", 68]]` for array pipeline helpers.' },
          { token: 'Object.fromEntries(...)', meaning: 'Reconstructs `{ math: 82, js: 95 }` from filtered entries.' },
          { token: 'Object.hasOwn(scores, "toString")', meaning: '`false` because `"toString"` is inherited, not an own property.' },
        ],
      },
      problemSolved:
        'Forgetting `Object.assign(target, src)` mutates `target`, assuming `Object.freeze` locks nested objects too, or iterating arrays/prototypes unpredictably with `for...in` all break object transforms silently.',
      understanding: [
        '**All `Object` shallow tools stay 1 level deep:** `{ ...a, ...b }`, `Object.assign({}, a)`, and `Object.freeze(obj)` do NOT copy or freeze nested sub-objects! (See Stage 5 / Deep Copy for `structuredClone`).',
        '**`freeze` vs `seal` vs `preventExtensions`:** `freeze` prevents adds, deletes, AND property value writes; `seal` prevents adds & deletes but still lets existing writable values change; `preventExtensions` only blocks adding new properties.',
      ],
      howItWorks: [
        '`Object.keys/values/entries` iterate only own, enumerable string keys (ignoring `Symbol` keys and prototype keys) following ECMAScript own-key ordering.',
      ],
      practicalExamples: [
        {
          title: 'Cleaning nullish fields before sending an API payload',
          level: 'engineering',
          context:
            'Strip `null` or `undefined` query params cleanly before encoding request filters.',
          code: `function compactParams(raw) {
  return Object.fromEntries(
    Object.entries(raw).filter(([, v]) => v !== null && v !== undefined && v !== "")
  );
}

console.log(compactParams({ q: "closures", page: 2, filter: "", tag: null }));`,
          output: '{ q: "closures", page: 2 }',
          explanation:
            'Pairs cleanly through `entries -> filter -> fromEntries` without modifying the caller’s `raw` filter state.',
        },
      ],
      commonMistakes: [
        {
          title: 'Calling `Object.assign(defaults, overrides)` without a fresh `{}` target',
          brokenCode: `const defaults = { theme: "light" };
const merged = Object.assign(defaults, { theme: "dark" });
// MUTATES defaults.theme into "dark"!!`,
          explanation: '`Object.assign` copies INTO its very first argument and returns that mutated reference.',
          fix: 'Pass `{}` as first target (`Object.assign({}, defaults, overrides)`) or spread (`{ ...defaults, ...overrides }`).',
          fixedCode: `const defaults = { theme: "light" };
const merged = { ...defaults, theme: "dark" };
console.log(defaults.theme, merged.theme); // "light" "dark"`,
          whyFixWorks: 'Allocates a fresh `{}` object so `defaults` remains untouched.',
        },
      ],
      thingsWorthRemembering: [
        'Use `Object.entries` + array methods + `Object.fromEntries` for clean immutable object transforms.',
        'Remember `Object.freeze` only freezes top-level properties unless applied recursively.',
        'Prefer `Object.hasOwn(obj, key)` over `obj.hasOwnProperty(key)` on untrusted inputs.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Object.entries()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/entries',
          source: 'MDN',
          note: 'Key-value array transformation and Object.fromEntries pairing.',
        },
      ],
      relatedTopicIds: [
        'js-objects/literals-and-properties',
        'js-flow/for-of-and-for-in',
      ],
    },
    questions: jsObjectsQuestions.filter(
      (q) => q.topicId === 'js-objects/utilities-keys-values-entries'
    ),
  },
];
