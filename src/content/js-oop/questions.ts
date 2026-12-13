import type { PracticeQuestion } from '@/content/types';

export const jsOopQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-oop/getters-setters-and-descriptors (5 questions)
  // =========================================================================
  {
    id: 'oop-desc-q1',
    topicId: 'js-oop/getters-setters-and-descriptors',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'defineProperty-defaults-false',
    learningObjective: 'Know default attribute values (`false`) when defining properties via `Object.defineProperty`.',
    prompt:
      'When adding a property via `Object.defineProperty(obj, "apiVersion", { value: 2 })` WITHOUT specifying `writable`, `enumerable`, or `configurable`, what do those three flags default to?',
    options: [
      'All three default to `false` (read-only, hidden from `Object.keys`, and locked against deletion)',
      'All three default to `true` identically to `obj.apiVersion = 2`',
      '`writable` is `true`, while `enumerable` and `configurable` are `false`',
      '`enumerable` is `true`, while `writable` is `false`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Creating keys via `{ a: 1 }` or `obj.a = 1` sets all three flags `true`, whereas `Object.defineProperty` omits defaults as `false`!',
      '`obj.a = 1` sets flags `true`; `defineProperty` defaults omitted descriptor booleans to `false`.',
      'Omitted `writable` defaults to `false`, causing writes in strict mode to throw `TypeError`.',
      'Omitted `enumerable` defaults to `false`, hiding the key from `Object.keys()` and `JSON.stringify()`.',
    ],
    explanation:
      'Literal `{ k: v }` defaults `writable/enumerable/configurable` to `true`, while `Object.defineProperty(obj, k, { value })` defaults unspecified flags to `false`.',
    hints: ['Contrast `obj.x = 1` defaults vs explicit `Object.defineProperty(obj, "x", { value: 1 })`.'],
    lessonSectionHint: 'Property Descriptors & Default Flags',
  },
  {
    id: 'oop-desc-q2',
    topicId: 'js-oop/getters-setters-and-descriptors',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'non-enumerable-object-keys',
    learningObjective: 'Trace how `enumerable: false` hides keys from `Object.keys` and spread.',
    prompt: 'What does `Object.keys(item)` output when `_secret` is marked `enumerable: false`?',
    codeSnippet: `const item = { id: 7 };
Object.defineProperty(item, "_secret", { value: "token", enumerable: false });
const copy = { ...item };
console.log(Object.keys(item).length, copy._secret);`,
    options: [
      '1 undefined',
      '2 token',
      '1 token',
      '2 undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Non-enumerable properties do not appear in `Object.keys(item)` (`length: 1`), `for...in`, `JSON.stringify`, OR `{ ...item }` object spread (`copy._secret === undefined`)!',
      'Non-enumerable fields are skipped by `Object.keys` and spread `{ ... }`.',
      'Spread `{ ...item }` only copies own ENUMERABLE keys (`copy._secret` is NOT copied).',
      'Only `id` is enumerable (`Object.keys(item)` is `["id"]`).',
    ],
    executionSequence: [
      '`Object.defineProperty` attaches `"_secret"` with `enumerable: false`.',
      '`{ ...item }` copies enumerable `"id"` only (`copy._secret === undefined`).',
      '`Object.keys(item)` yields `["id"]` -> `length === 1`.',
    ],
    explanation:
      'Setting `enumerable: false` hides internal metadata from `Object.keys()`, `JSON.stringify()`, and object spread — which is why built-in helpers like `Array.prototype.map` never show up in `for...in` loops!',
    hints: ['Does `{ ...item }` or `Object.keys()` read non-enumerable properties?'],
    lessonSectionHint: 'enumerable Flag & Serialization',
  },
  {
    id: 'oop-desc-q3',
    topicId: 'js-oop/getters-setters-and-descriptors',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'configurable-false-irreversible',
    learningObjective: 'Understand why `configurable: false` locks deletions and future descriptor reconfiguration.',
    prompt:
      'Once a property is defined with `configurable: false`, which operation STILL works vs which is permanently blocked?',
    options: [
      'If `writable` was still `true`, you can flip `writable` `true -> false` ONCE and change `.value`, whereas `delete obj.prop` and toggling `enumerable` or re-enabling `writable: true` are permanently blocked',
      'Nothing can ever alter the property, even flipping `writable: true` to `false`',
      '`delete obj.prop` succeeds in non-strict mode and frees the slot',
      'Calling `Object.defineProperty` again can restore `configurable: true`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Spec exception intentionally permits locking a property down (`writable: true -> false`), while forbidding `delete`, changing `enumerable`, swapping value/accessor descriptors, or reopening `writable: false -> true`.',
      '`writable: true -> false` is explicitly permitted as a one-way hardening transition.',
      '`delete` returns `false` (sloppy) or throws `TypeError` (strict) on non-configurable keys.',
      '`configurable: false` is irreversible on that property slot.',
    ],
    explanation:
      'Think of `configurable: false` as locking the descriptor structure permanently (`Object.seal` marks every own property `configurable: false`).',
    hints: ['Remember `writable: true -> false` is a one-way ratchet even when `configurable: false`.'],
    lessonSectionHint: 'configurable & One-Way Hardening',
  },
  {
    id: 'oop-desc-q4',
    topicId: 'js-oop/getters-setters-and-descriptors',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'data-vs-accessor-descriptor',
    learningObjective: 'Distinguish data descriptors (`value`, `writable`) from accessor descriptors (`get`, `set`).',
    prompt:
      'Why does calling `Object.defineProperty(obj, "age", { value: 10, get() { return 10; } })` throw a `TypeError` immediately?',
    options: [
      'A property descriptor cannot mix data fields (`value` / `writable`) with accessor fields (`get` / `set`) at the same time',
      '`Object.defineProperty` cannot define getters at all',
      'Getter methods must be arrow functions (`() => 10`)',
      'Age numbers require `enumerable: true` first',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'In ECMAScript, every property is EITHER a Data Property (`value`, `writable`) OR an Accessor Property (`get`, `set`), never both simultaneously!',
      '`Object.defineProperty` defines getters/setters via `{ get() {}, set(v) {} }`.',
      'Regular method/function getters work cleanly; getters need `this`, so non-arrow functions are preferred.',
      '`enumerable` works cleanly on either type.',
    ],
    explanation:
      'A descriptor accepts `{ value, writable, enumerable, configurable }` OR `{ get, set, enumerable, configurable }` — mixing `value`/`writable` with `get`/`set` throws `TypeError: Invalid property descriptor`.',
    hints: ['Can a single property simultaneously hold both a static `value` and a `get()` function?'],
    lessonSectionHint: 'Data vs Accessor Descriptors',
  },
  {
    id: 'oop-desc-q5',
    topicId: 'js-oop/getters-setters-and-descriptors',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'readonly-constant-property',
    learningObjective: 'Define non-writable constant ID fields using `Object.defineProperty` / descriptors.',
    prompt:
      'Write `attachImmutableId(target, idValue)` using `Object.defineProperty` to attach an `id` property onto `target` with `value: idValue`, `enumerable: true` (visible in `Object.keys`), `writable: false`, and `configurable: false`, returning `target`.',
    starterCode: `function attachImmutableId(target, idValue) {
  // Attach enumerable non-writable, non-configurable "id" property via Object.defineProperty
}`,
    requirements: [
      '`target.id` equals `idValue` and appears in `Object.keys(target)`.',
      'Attempting `Object.getOwnPropertyDescriptor(target, "id")` shows `{ writable: false, enumerable: true, configurable: false }`.',
    ],
    examples: [
      { input: 'attachImmutableId({ name: "Core" }, "usr_1").id', output: '"usr_1" (locked)' },
    ],
    hints: ['Use `Object.defineProperty(target, "id", { value: idValue, writable: false, enumerable: true, configurable: false }); return target;`.'],
    testCases: [
      {
        id: 'tc-oop-desc-id',
        description: 'Defines visible yet locked id descriptor',
        assertionCode: `
const item = attachImmutableId({ label: "A" }, "id-42");
const desc = Object.getOwnPropertyDescriptor(item, "id");
if (item.id !== "id-42" || !Object.keys(item).includes("id")) throw new Error("id must be enumerable");
if (!desc || desc.writable !== false || desc.configurable !== false) throw new Error("id must stay non-writable/non-configurable");`,
      },
    ],
    referenceSolution: `function attachImmutableId(target, idValue) {
  Object.defineProperty(target, "id", {
    value: idValue,
    writable: false,
    enumerable: true,
    configurable: false,
  });
  return target;
}`,
    solutionWalkthrough: [
      'Specify `enumerable: true` explicitly since `Object.defineProperty` defaults omitted flags to `false`.',
      'Keep `writable: false` and `configurable: false` so `id` cannot be overwritten or deleted.',
    ],
    explanation:
      '`Object.defineProperty` + `Object.getOwnPropertyDescriptor` explain exactly how `Object.freeze()` and JS class fields work underneath.',
    lessonSectionHint: 'Property Descriptors & Default Flags',
  },

  // =========================================================================
  // 2. js-oop/composition-vs-inheritance (5 questions)
  // =========================================================================
  {
    id: 'oop-comp-q1',
    topicId: 'js-oop/composition-vs-inheritance',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'fragile-hierarchy-vs-composition',
    learningObjective: 'Recognize why deep `extends` inheritance chains break down when behaviors cross-cut.',
    prompt:
      'Suppose a system has `Logger`, `Serializable`, and `Timestamped` behaviors needed in different combinations (`AuditEvent` needs all 3; `TempMetric` needs only `Timestamped`). Why does composition beat deep single-parent inheritance (`class AuditEvent extends SerializableTimestampedLogger`)?',
    options: [
      'JavaScript only allows single inheritance (`extends OneParent`), so deep class trees tangle unrelated capabilities together, whereas composition lets you assemble small focused helpers or behaviors freely',
      'JavaScript allows `class A extends B, C, D` multi-inheritance natively anyway',
      'Composition creates faster V8 bytecode solely because classes cannot have methods',
      'Subclasses using `extends` cannot call helper functions',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Single inheritance forces rigid tree hierarchies ("is-a") where subclasses inherit unwanted parent methods/state; composition ("has-a" / assembling small behavior functions or mixins) combines only needed capabilities cleanly!',
      'JS forbids multiple `extends` parents (`SyntaxError`).',
      'Classes work well for 1-level models; the architectural risk of deep inheritance is tight coupling, not speed.',
      'Subclasses can call functions; hierarchy rigidity is the core problem.',
    ],
    explanation:
      'Prefer **composition over inheritance**: keep any `class ... extends` hierarchy shallow (usually 1 inheritance level like `extends Error`), and compose shared behaviors as explicit dependencies or focused capability helpers.',
    hints: ['Can a JavaScript class `extend` two unrelated classes at once?'],
    lessonSectionHint: 'Fragile Base Class & Single-Extends Limit',
  },
  {
    id: 'oop-comp-q2',
    topicId: 'js-oop/composition-vs-inheritance',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'factory-closure-composition',
    learningObjective: 'Trace how factory functions compose behavior objects with private state without `this` headaches.',
    prompt: 'What does this composed factory helper output, even when `inc` is extracted cleanly without `.bind()`?',
    codeSnippet: `const canLog = (label) => ({
  log: (msg) => label + ":" + msg,
});
function createWorker(name) {
  let runs = 0;
  return {
    ...canLog(name),
    run: () => ++runs,
  };
}
const { run, log } = createWorker("sync");
console.log(run(), log("ok"));`,
    options: ['1 sync:ok', 'TypeError', 'undefined sync:ok', '1 undefined:ok'],
    correctOptionIndex: 0,
    optionExplanations: [
      'Factory composition uses closure variables (`label`, `runs`) instead of `this`! Destructuring `const { run, log } = createWorker("sync")` works reliably without losing `this`!',
      'Extracting destructured closure methods never breaks `this` because they don’t read `this`.',
      '`run()` increments `runs` (`0 -> 1`) and returns `1`.',
      '`log` captures `label = "sync"` via closure.',
    ],
    executionSequence: [
      '`createWorker("sync")` returns `{ log, run }` closing over `name` and `runs`.',
      'Destructuring `run` and `log` preserves their closures cleanly -> `1` and `"sync:ok"`.',
    ],
    explanation:
      'One major ergonomic benefit of closure-based factory composition (`createWorker`) over classes is zero detached-`this` surprises when callbacks are passed around.',
    hints: ['Notice `log` and `run` use closure variables (`label`, `runs`), NOT `this`!'],
    lessonSectionHint: 'Closure Factories vs Classes',
  },
  {
    id: 'oop-comp-q3',
    topicId: 'js-oop/composition-vs-inheritance',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'engineering',
    conceptTag: 'class-vs-factory-tradeoffs',
    learningObjective: 'Choose cleanly between ES6 classes and factory composition based on memory/instance needs.',
    prompt:
      'When does a JavaScript `class` STILL have a genuine structural advantage over a closure factory that creates methods per call?',
    options: [
      'When creating tens of thousands of long-lived instances (`100k` game particles/nodes) where sharing methods once on `Class.prototype` saves per-instance closure allocation AND `instanceof` checks are needed',
      'Classes are required in JavaScript in order to store private data',
      'Plain objects returned by factories cannot be frozen or destructured',
      'Class instances automatically survive `structuredClone()` intact as live class prototypes',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Factory closures re-allocate new method function objects per created instance, whereas `class` puts shared methods once on `.prototype`—making classes measurably lighter when creating 50k+ instances!',
      'Closures in factories have stored private data since JS was invented; `#private` adds syntax privacy to classes.',
      'Plain objects returned from factories freeze and destructure natively.',
      '`structuredClone()` strips custom class prototypes down into plain objects.',
    ],
    explanation:
      'Rule of thumb: use shallow classes for high-volume stateful entities (`new Particle()`, `new HttpError`), and closure/plain-object composition for services, plugins, and application logic.',
    hints: ['Compare memory usage of 50,000 objects when each carries 5 fresh closure methods vs sharing `Class.prototype`.'],
    lessonSectionHint: 'Class Prototype Memory vs Factory Composition',
  },
  {
    id: 'oop-comp-q4',
    topicId: 'js-oop/composition-vs-inheritance',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'compose-service-dependencies',
    learningObjective: 'Implement dependency-injected service composition cleanly.',
    prompt:
      'Compose a notifier factory `createOrderNotifier(sender, formatter)` that injects two small behavior helpers rather than subclassing: calling `notifier.notify(order)` formats text via `formatter(order)` and calls `sender(message)`, returning `sender`’s return value.',
    starterCode: `function createOrderNotifier(sender, formatter) {
  // Return { notify(order) } composing formatter and sender cleanly
}`,
    requirements: [
      'Format `order` with `formatter(order)` first.',
      'Pass the formatted result to `sender(...)` and return what `sender` returns.',
    ],
    examples: [
      { input: 'createOrderNotifier(msg => "SENT:" + msg, o => o.id).notify({ id: 9 })', output: '"SENT:9"' },
    ],
    hints: ['Return `{ notify(order) { const message = formatter(order); return sender(message); } }`.'],
    testCases: [
      {
        id: 'tc-oop-comp-notifier',
        description: 'Composes injectable sender and formatter helpers cleanly',
        assertionCode: `
const sent = [];
const notifier = createOrderNotifier(
  (text) => { sent.push(text); return sent.length; },
  (order) => "Order #" + order.id + ": " + order.total
);
const count = notifier.notify({ id: 101, total: 500 });
if (count !== 1 || sent[0] !== "Order #101: 500") throw new Error("Composition failed: " + JSON.stringify(sent));`,
      },
    ],
    referenceSolution: `function createOrderNotifier(sender, formatter) {
  return {
    notify(order) {
      const message = formatter(order);
      return sender(message);
    },
  };
}`,
    solutionWalkthrough: [
      'Accept focused helpers (`sender`, `formatter`) cleanly instead of creating subclasses like `EmailJsonOrderNotifier`.',
      'Call `formatter(order)` and pass its output into `sender(...)`.',
    ],
    explanation:
      'Injecting collaborators (`sender`, `formatter`) turns rigid subclass trees into swappable, trivially testable building blocks.',
    lessonSectionHint: 'Dependency Injection & Behavioral Composition',
  },
  {
    id: 'oop-comp-q5',
    topicId: 'js-oop/composition-vs-inheritance',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'spread-composition-key-override',
    learningObjective: 'Spot accidental property overwrites when composing mixins via object spread.',
    prompt:
      'When combining capability objects via `const entity = { ...withTimestamp(), ...withAuditLog() }`, what hazard arises if BOTH capability helpers define a `.reset()` method?',
    options: [
      'The later spread (`...withAuditLog()`) silently overwrites `.reset()` from earlier capabilities unless composed explicitly',
      'JavaScript throws a `TypeError: Duplicate method name` automatically',
      'Both `.reset()` methods automatically run in sequence',
      'Spread merges the bodies of both functions together',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Object spread applies last-key-wins semantics silently! Either namespace capabilities (`entity.audit.reset()`, `entity.timestamp.reset()`) or compose explicitly inside the factory.',
      'Object spreads overwrite duplicate keys with zero warning.',
      'JavaScript never merges two separate function properties automatically.',
      'Spread assigns values by key; later key values overwrite earlier ones.',
    ],
    explanation:
      'Flat mixin spreads (`{ ...a, ...b }`) risk silent name collisions—prefer namespaced composition (`{ audit, clock }`) or explicit wiring when scaling larger objects.',
    hints: ['In `{ a: 1, a: 2 }`, which property value survives?'],
    lessonSectionHint: 'Avoiding Mixin Name Collisions',
  },
];
