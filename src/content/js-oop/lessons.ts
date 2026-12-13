import type { TopicContentBundle } from '@/content/types';
import { jsOopQuestions } from '@/content/js-oop/questions';

export const JS_OOP_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-oop/getters-setters-and-descriptors',
    guide: {
      sectionHeadings: {
        intro: 'Controlling How Every Object Property Reads, Writes, Enumerates & Locks',
        internals: 'Data vs Accessor Descriptors, `defineProperty` Defaults & Non-Enumerable Keys',
      },
      officialDefinition: {
        definition:
          'Every property in ECMAScript carries an internal **Property Descriptor** inspected via `Object.getOwnPropertyDescriptor(obj, key)` and configured via `Object.defineProperty(obj, key, desc)`: either a **Data Descriptor** (`value`, `writable`, `enumerable`, `configurable`) or an **Accessor Descriptor** (`get`, `set`, `enumerable`, `configurable`).',
        simpleExplanation:
          'Ever wondered how `arr.length` hides from `for (const k of Object.keys(arr))` or how `Object.freeze()` makes properties read-only? Every property sits behind four metadata switches controllable via `Object.defineProperty`.',
        specOrigin: 'ecmascript',
      },
      keyTerms: [
        {
          term: '`writable` / `enumerable` / `configurable`',
          explanation:
            '`writable`: allows `=`; `enumerable`: shows up in `Object.keys`, `for...in`, spread `{...}`, and JSON; `configurable`: allows `delete` or modifying descriptor attributes later.',
        },
        {
          term: '`Object.defineProperty` Default Traps',
          explanation:
            'Normal `{ a: 1 }` sets all 3 boolean flags to `true`, whereas `Object.defineProperty(obj, "a", { value: 1 })` defaults every omitted flag to `false`!',
        },
      ],
      basicSyntax: {
        title: 'Inspecting & Configuring Property Descriptors',
        code: `const config = { host: "localhost" };
Object.defineProperty(config, "version", {
  value: 1,
  writable: false,
  enumerable: true,
  configurable: false,
});

console.log(Object.getOwnPropertyDescriptor(config, "host"));
console.log(Object.keys(config));`,
        output: '{ value: "localhost", writable: true, enumerable: true, configurable: true }\n[ "host", "version" ]',
        parts: [
          { token: 'enumerable: true', meaning: 'Explicitly included so `Object.keys` sees `"version"`.' },
          { token: 'writable: false', meaning: 'Strict mode throws `TypeError` on `config.version = 2`.' },
        ],
      },
      problemSolved:
        'Without property descriptors, developers cannot lock constant identity keys (`id`), hide internal tracking fields from `JSON.stringify` / `Object.keys`, or understand why mixing `value` and `get()` throws `TypeError`.',
      understanding: [
        '**Data vs Accessor Descriptors NEVER mix:** Providing `{ value: 5, get() {} }` throws `TypeError: Invalid property descriptor` immediately.',
        '**Why `Object.freeze` is irreversible:** Calling `Object.freeze(obj)` switches every own property to `configurable: false` and `writable: false` simultaneously—and `configurable: false` blocks reopening either switch afterward.',
      ],
      howItWorks: [
        'Every `[[Get]]` / `[[Set]]` property lookup checks the descriptor first: if `writable === false` in strict mode, assignment throws `TypeError`; if `enumerable === false`, `Object.keys()` and object spread skip it completely.',
      ],
      practicalExamples: [
        {
          title: 'Hiding internal cache counters from JSON & `Object.keys` via `enumerable: false`',
          level: 'engineering',
          context:
            'Attach internal diagnostic metadata onto a response object without polluting serialized JSON payloads.',
          code: `const user = { id: 10, name: "Rohan" };
Object.defineProperty(user, "_loadedAt", {
  value: Date.now(),
  enumerable: false,
  writable: true,
});

console.log(JSON.stringify(user), typeof user._loadedAt);`,
          output: '{"id":10,"name":"Rohan"} number',
          explanation:
            '`JSON.stringify` and `{ ...user }` inspect enumerable keys only (`id`, `name`), while internal code still reads `user._loadedAt`.',
        },
      ],
      commonMistakes: [
        {
          title: 'Expecting `Object.defineProperty` omitted flags to match `{ k: v }` (`true`)',
          brokenCode: `const pkg = {};
Object.defineProperty(pkg, "name", { value: "core" });
console.log(Object.keys(pkg)); // [] (enumerable defaulted to false!)`,
          explanation: '`defineProperty` defaults unspecified booleans (`writable`, `enumerable`, `configurable`) to `false`.',
          fix: 'Explicitly pass `{ value: "core", enumerable: true, writable: true, configurable: true }` as intended.',
          fixedCode: `const pkg = {};
Object.defineProperty(pkg, "name", { value: "core", enumerable: true });
console.log(Object.keys(pkg)); // ["name"]`,
          whyFixWorks: 'Sets `enumerable: true` intentionally while keeping `"name"` non-writable/non-configurable.',
        },
      ],
      thingsWorthRemembering: [
        'Use `{ value, writable }` OR `{ get, set }` in `Object.defineProperty` — never both at once.',
        'Non-enumerable properties stay invisible to `Object.keys()`, `{ ...spread }`, and `JSON.stringify()`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Object.defineProperty() & Property Descriptors',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty',
          source: 'MDN',
          note: 'Data vs accessor descriptor rules, default flags, and reconfiguration limits.',
        },
      ],
      relatedTopicIds: [
        'week-2/getters-setters-this',
        'week-2/object-creation-prototypes',
      ],
    },
    questions: jsOopQuestions.filter(
      (q) => q.topicId === 'js-oop/getters-setters-and-descriptors'
    ),
  },
  {
    topicId: 'js-oop/composition-vs-inheritance',
    guide: {
      sectionHeadings: {
        intro: 'Assembling Capabilities Cleanly Without Fragile Inheritance Trees',
        internals: 'Single-`extends` Limits, Closure Factories vs Prototype Classes & Dependency Injection',
      },
      officialDefinition: {
        definition:
          '**Inheritance** (`class Child extends Parent`) builds specialization via a single shared `[[Prototype]]` chain, whereas **composition** creates objects by assembling smaller focused behavior functions, injected dependencies, or explicit capability components—avoiding tight coupling across rigid class trees.',
        simpleExplanation:
          'When `AdminUser` needs logging + retries + timestamps, inheriting from a multi-layer chain `Base -> Loggable -> Retryable -> AdminUser` breaks easily if a child needs only half those features. Composition snaps only the needed helpers cleanly together.',
        specOrigin: 'engineering',
      },
      keyTerms: [
        {
          term: 'Fragile Base Class & Single `extends`',
          explanation:
            'JS allows extending ONLY one parent class; changing a parent method deep in a 4-level tree unexpectedly alters distant subclasses.',
        },
        {
          term: 'Behavioral Composition & Injection',
          explanation:
            'Passing dependencies (`createNotifier(sendFn, formatFn)`) or composing helper objects keeps concerns decoupled, mockable in unit tests, and free of `this` detachment.',
        },
      ],
      basicSyntax: {
        title: 'Closure Factory Composition vs Rigid Multi-Level Inheritance',
        code: `const withFormatter = (prefix) => (text) => "[" + prefix + "] " + text;

function createAuditLogger(writer, serviceName) {
  const format = withFormatter(serviceName);
  return {
    record: (event) => writer(format(event)),
  };
}

const { record } = createAuditLogger(console.log, "AUTH");
record("login-ok");`,
        output: '[AUTH] login-ok',
        parts: [
          { token: 'writer', meaning: 'Injected dependency—easily swapped between console, file, or test spy.' },
          { token: 'const { record } =', meaning: 'Destructuring stays 100% safe since closure functions do not depend on `this`!' },
        ],
      },
      problemSolved:
        'Overusing deep `class ... extends` hierarchies locks unrelated behaviors together, forces subclasses to override unwanted methods, and spreads detached-`this` hazards across callbacks.',
      understanding: [
        '**Keep `extends` shallow (1 level max):** Extending built-in `Error` (`class ValidationError extends Error`) or a tiny UI widget base works nicely; past 1–2 levels, switch to composition.',
        '**When `class` genuinely wins over closure factories:** Creating tens of thousands of tiny live entities (AST nodes, canvas particles, simulation records) benefits from `Class.prototype` method sharing + `instanceof` vs allocating closure methods per instance.',
      ],
      howItWorks: [
        'Prototype inheritance links `[[Prototype]]` pointers dynamically; closure composition stores collaborators cleanly inside Lexical Environments (`[[Environment]]`) or namespaced properties (`obj.audit = ...`).',
      ],
      practicalExamples: [
        {
          title: 'Avoiding mixin name collisions with explicit namespaced composition',
          level: 'engineering',
          context:
            'Instead of flattening `{ ...withCache(), ...withMetrics() }` where both define `.reset()`, keep capabilities explicitly scoped.',
          code: `function createApiClient(fetcher) {
  const cache = new Map();
  let calls = 0;

  return {
    cache: { clear: () => cache.clear(), size: () => cache.size },
    stats: { reset: () => { calls = 0; }, getCalls: () => calls },
    async load(key) {
      calls += 1;
      if (cache.has(key)) return cache.get(key);
      const val = fetcher(key);
      cache.set(key, val);
      return val;
    },
  };
}

const api = createApiClient((k) => "data:" + k);
api.load("profile");
console.log(api.cache.size(), api.stats.getCalls());`,
          output: '1 1',
          explanation:
            'Namespacing `api.cache` and `api.stats` lets both cleanly have `.clear()`/`.reset()` with zero collisions or brittle `super` calls.',
        },
      ],
      commonMistakes: [
        {
          title: 'Blindly spreading mixins `{ ...a, ...b }` when method names collide',
          brokenCode: `const withTimer = () => ({ reset: () => "timer reset" });
const withScore = () => ({ reset: () => "score reset" });
const game = { ...withTimer(), ...withScore() };
console.log(game.reset()); // Silently drops timer reset!`,
          explanation: 'Object spread overwrites duplicate keys right-wins silently.',
          fix: 'Namespace sub-behaviors (`{ timer: withTimer(), score: withScore() }`) or compose explicitly.',
          fixedCode: `const game = {
  timer: withTimer(),
  score: withScore(),
  resetAll() { return [this.timer.reset(), this.score.reset()]; },
};`,
          whyFixWorks: 'Preserves both capabilities cleanly and composes an explicit combined `resetAll()` method.',
        },
      ],
      thingsWorthRemembering: [
        'Use shallow `class` inheritance for high-instance models or `Error` subclasses; compose services and features via factories/injection.',
        'Closure-based composed methods remain destructuring-safe (`const { log } = logger`) without `.bind(this)`.',
      ],
      furtherExperimentation: [],
      documentationLinks: [
        {
          label: 'MDN: Inheritance vs Composition Concepts (Classes Guide)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes#inheritance',
          source: 'MDN',
          note: 'Subclasses, super(), mix-ins, and when composition avoids deep chains.',
        },
      ],
      relatedTopicIds: [
        'week-2/constructors-classes-static',
        'week-2/object-creation-prototypes',
      ],
    },
    questions: jsOopQuestions.filter(
      (q) => q.topicId === 'js-oop/composition-vs-inheritance'
    ),
  },
];
