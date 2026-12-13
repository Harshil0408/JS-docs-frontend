import type { TopicContentBundle } from '@/content/types';
import { objectCreationPrototypesQuestions } from '@/content/week-2/module-d/questions/object-creation-prototypes';

export const objectCreationPrototypesBundle: TopicContentBundle = {
  topicId: 'week-2/object-creation-prototypes',
  guide: {
    sectionHeadings: {
      intro: 'Why Objects Share Behavior Through Links Instead of Copying',
      internals: 'How the Prototype Chain Walks Up to null',
      fitTitle: 'When Prototype Links Save Memory and Code',
      avoidTitle: 'When Shared Prototypes Cause Trouble',
    },
    officialDefinition: {
      definition:
        'Every ECMAScript object maintains an internal `[[Prototype]]` link pointing to another prototype object (or `null`); property lookups walk this chain (`Object.getPrototypeOf(obj)`) upward until finding a match or terminating at `null`, while property writes store own properties directly on the receiver (`shadowing`).',
      simpleExplanation:
        'Prototypes let 1,000 instances share one helper function (`Array.prototype.map`, `userBase.describe`) via a parent fallback link instead of allocating duplicate copies of every method on every object.',
      specOrigin: 'ecmascript',
    },
    keyTerms: [
      {
        term: '`[[Prototype]]` vs Function `.prototype`',
        explanation:
          'Every object has an internal `[[Prototype]]` link (`Object.getPrototypeOf(obj)`). Constructor functions/classes hold a `.prototype` blueprint object assigned as each new instance’s `[[Prototype]]`.',
      },
      {
        term: 'Property Shadowing & `Object.create(null)`',
        explanation:
          'Writing `obj.x = 2` creates an own property on `obj` that hides parent prototype properties without altering the prototype. Passing `null` creates a pure dictionary free of `Object.prototype` keys.',
      },
    ],
    basicSyntax: {
      title: 'Linking via Object.create() & Reading Parent Chain',
      code: `const animal = { speak() { return this.sound; } };
const cat = Object.create(animal);
cat.sound = "Meow";
console.log(cat.speak(), Object.hasOwn(cat, "speak"), Object.getPrototypeOf(cat) === animal);`,
      output: 'Meow false true',
      parts: [
        { token: 'Object.create(animal)', meaning: 'Creates `cat` with `[[Prototype]]` pointing to `animal`.' },
        { token: 'Object.hasOwn(cat, "speak")', meaning: '`false` because `speak` is inherited from `animal`, not copied onto `cat`.' },
      ],
    },
    problemSolved:
      'Imagine your app creates 1,000 product cards or user objects. If every single object carried its own duplicate copy of helper methods like `.formatPrice()` or `.render()`, memory use would grow fast and updating a method everywhere would be hard. Prototypes exist so many objects can share one common set of tools through a simple link.',
    understanding: [
      'Every normal object in JavaScript has a quiet backup link to another object called its **prototype**.',
      'When you ask for `product.formatPrice()`, JavaScript checks inside `product` first. If it is not found there, JavaScript automatically looks at `product`’s prototype object, and keeps stepping upward along the **prototype chain** until it finds the property or hits `null`.',
      'You can link any object directly to a chosen prototype using `Object.create(parentObj)`. Plain object literals (`{}`) automatically link to `Object.prototype`—which is where built-in helpers like `.toString()` come from.',
    ],
    howItWorks: [
      'Reading a property (`dog.eat`) walks UP the chain (`dog -> Animal.prototype -> Object.prototype -> null`) until a match is found or it ends with `undefined`.',
      'Writing a property (`dog.name = "Rex"`) does NOT walk up the chain. It simply saves `name` directly onto `dog` itself—even if a prototype already has a property with the same name (this is called **shadowing**).',
    ],
    practicalExamples: [
      {
        title: 'Creating linked objects cleanly with Object.create()',
        context:
          '`admin` starts with its own `name`, while borrowing `describe()` from `userBase`.',
        code: `const userBase = {
  role: "member",
  describe() {
    return this.name + " (" + this.role + ")";
  },
};

const admin = Object.create(userBase);
admin.name = "Asha";
admin.role = "admin"; // Shadows userBase.role on admin only!

console.log(admin.describe());
console.log("Base still:", userBase.role);`,
        output: 'Asha (admin) | Base still: member',
        explanation:
          '`admin` checks itself first (`role: "admin"`), then finds `describe()` one hop up on `userBase`.',
      },
      {
        title: 'Checking own properties vs inherited ones',
        context:
          '`Object.hasOwn()` checks only the object itself, ignoring prototypes.',
        code: `const base = { active: true };
const item = Object.create(base);
item.id = 42;

console.log("hasOwn id:", Object.hasOwn(item, "id"));
console.log("hasOwn active:", Object.hasOwn(item, "active"));
console.log("active in item:", "active" in item);`,
        output: 'hasOwn id: true | hasOwn active: false | active in item: true',
        explanation:
          'Use `Object.hasOwn(obj, key)` whenever you want to know if a field belongs directly to `obj`.',
      },
    ],
    stepByStepExecution: {
      codeSnippet: `const base = { legs: 4 };
const dog = Object.create(base);
dog.name = "Rex";
console.log(dog.name, dog.legs, dog.wings);`,
      steps: [
        {
          label: '1. Create base object',
          detail: '`base` stores `{ legs: 4 }` directly on itself.',
        },
        {
          label: '2. Create linked dog',
          detail: '`dog` starts empty with `[[Prototype]] -> base`, then adds own `name = "Rex"`.',
        },
        {
          label: '3. Read dog.name and dog.legs',
          detail: '`dog.name` hits `dog` directly (`"Rex"`). `dog.legs` misses on `dog`, follows the link to `base`, and returns `4`.',
        },
        {
          label: '4. Read dog.wings',
          detail: 'Checks `dog`, checks `base`, checks `Object.prototype`, reaches `null`, and returns `undefined`.',
        },
      ],
    },
    visualExplanation: {
      caption:
        'Property reads walk up each [[Prototype]] link until a match or `null` is reached.',
      diagram: `dog (own: { name: "Rex" })
   │  [[Prototype]]
   ▼
base (own: { legs: 4 })
   │  [[Prototype]]
   ▼
Object.prototype (toString, valueOf...)
   │  [[Prototype]]
   ▼
null`,
    },
    realWorldUseCases: [
      {
        title: 'Safe word counters and dictionaries with Object.create(null)',
        scenario:
          'If you store user-typed words inside `{}` and someone searches `"toString"` or `"constructor"`, `{}` already inherits those names! Calling `Object.create(null)` removes `Object.prototype` completely so user words never collide.',
        exampleCode: `const safeCounts = Object.create(null);
safeCounts["constructor"] = 1;
console.log(safeCounts["toString"]); // undefined (not a function!)`,
      },
      {
        title: 'Sharing helper methods across arrays, strings, and numbers',
        scenario:
          'Every array you write inherits `.map()` and `.filter()` from one single `Array.prototype` object—your arrays do not store their own separate copy of `.map`.',
      },
    ],
    commonMistakes: [
      {
        title: 'Putting a shared mutable array or object on a prototype',
        brokenCode: `const baseUser = { tags: [] };
const u1 = Object.create(baseUser);
const u2 = Object.create(baseUser);
u1.tags.push("vip");
console.log(u2.tags); // ["vip"] — shared array changed!`,
        explanation:
          '`u1.tags.push()` reads `tags` from `baseUser` and changes that single shared array in place, so `u2` sees it too.',
        fix: 'Put shared methods on the prototype, and give each child object its own `tags = []` array when creating it.',
      },
      {
        title: 'Using `for...in` when you only want an object’s own keys',
        brokenCode: `const proto = { helper() {} };
const cfg = Object.create(proto);
cfg.port = 3000;
for (const key in cfg) console.log(key); // Logs "port" AND "helper"`,
        explanation:
          '`for...in` visits inherited prototype properties too, not just keys directly on `cfg`.',
        fix: 'Use `Object.keys(cfg)` or `Object.entries(cfg)`, which strictly check own properties only.',
      },
    ],
    whenToUse: [
      'Put shared helper methods on a shared prototype or `class` when creating many similar objects.',
      'Use `Object.create(null)` (or `new Map()`) when keys come from untrusted user text.',
    ],
    whenToAvoid: [
      'Avoid putting mutable arrays or state objects directly on a shared prototype—every instance would accidentally share the same array.',
      'Avoid changing an object’s prototype after creation with `Object.setPrototypeOf()`—it slows down engine property lookups.',
    ],
    thingsWorthRemembering: [
      'Prototypes let many objects share methods through one backup link instead of duplicating code.',
      'Reading follows the prototype chain upward; assigning (`obj.x = 1`) writes directly on `obj`.',
      'Use `Object.hasOwn(obj, key)` to check only own keys, and `Map` or `Object.create(null)` for safe dictionaries.',
    ],
    furtherExperimentation: [
      {
        title: 'Watch lookup hops and shadowing in the Prototype Explorer',
        instruction:
          'Click `.eat` and `.toString`, then click `Run: rex.legs = 2` to shadow the prototype value.',
        whatToWatch:
          'Notice how `Object.hasOwn` changes to true on `rex` only after assigning `rex.legs = 2` directly.',
      },
    ],
    documentationLinks: [
      {
        label: 'MDN: Inheritance and the Prototype Chain',
        url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain',
        source: 'MDN',
        note: 'Internal [[Prototype]] delegation, shadowing, and Object.create(null) dictionaries.',
      },
    ],
    relatedTopicIds: [
      'week-2/constructors-classes-static',
      'week-1/object-references-mutation',
      'week-2/getters-setters-this',
    ],
  },
  questionDistribution: {
    mcq: 1,
    scenario: 1,
    'predict-output': 1,
    'find-bug': 1,
    code: 1,
  },
  questions: objectCreationPrototypesQuestions,
};
