import { shuffleMcqOptions } from '@/lib/utils/shuffle-options';

export interface DailyJsPuzzle {
  id: string;
  number: number;
  title: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  prompt: string;
  code: string;
  options: [string, string, string, string];
  correctIndex: number;
  whyItHappens: string;
  specNote: string;
  tryBreakingPrompt: string;
  relatedLessonSlug: string;
  relatedLessonLabel: string;
}

export const DAILY_JS_PUZZLES: readonly DailyJsPuzzle[] = [
  {
    id: 'daily-01-microtask-order',
    number: 1,
    title: 'Promise vs setTimeout Race',
    category: 'Event Loop',
    difficulty: 'intermediate',
    prompt: 'What exact order is logged to the console?',
    code: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');`,
    options: ['1, 2, 3, 4', '1, 4, 3, 2', '1, 4, 2, 3', '1, 3, 4, 2'],
    correctIndex: 1,
    whyItHappens:
      'Synchronous logs ("1", "4") run first until the Call Stack is empty. Before the Event Loop picks up the macrotask from setTimeout("2"), it drains the entire Microtask Queue, so Promise.then("3") always runs before "2".',
    specNote: 'HTML Event Loop Processing Model: Microtask checkpoint runs after every synchronous turn.',
    tryBreakingPrompt: 'Try nesting a second Promise.resolve().then() inside "3" — does it still beat "2"?',
    relatedLessonSlug: 'event-loop',
    relatedLessonLabel: 'Event Loop & Queues',
  },
  {
    id: 'daily-02-array-sort-numbers',
    number: 2,
    title: 'The Classic Numeric Sort Trap',
    category: 'Arrays',
    difficulty: 'beginner',
    prompt: 'What does `scores.sort()` log?',
    code: `const scores = [10, 2, 100, 25];
scores.sort();
console.log(scores.join(', '));`,
    options: ['2, 10, 25, 100', '10, 100, 2, 25', '100, 25, 10, 2', '2, 25, 10, 100'],
    correctIndex: 1,
    whyItHappens:
      'Without a comparator function, Array.prototype.sort() converts every element to a UTF-16 string and sorts lexicographically — so "100" comes before "2" because "1" < "2". Always pass (a, b) => a - b for numbers.',
    specNote: 'ECMAScript Array.prototype.sort default CompareArrayElements converts values via ToString.',
    tryBreakingPrompt: 'Fix it with `scores.toSorted((a, b) => a - b)` so you also avoid mutating the original array.',
    relatedLessonSlug: 'array-transformation',
    relatedLessonLabel: 'Array Transformations',
  },
  {
    id: 'daily-03-closure-var-vs-let',
    number: 3,
    title: 'Loop Closure Snapshot',
    category: 'Closures',
    difficulty: 'intermediate',
    prompt: 'What is printed when all three callbacks run?',
    code: `const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map((fn) => fn()).join(', '));`,
    options: ['0, 1, 2', '3, 3, 3', '2, 2, 2', 'undefined, undefined, undefined'],
    correctIndex: 1,
    whyItHappens:
      '`var` is function-scoped, not block-scoped, so all three arrow functions close over the exact same `i` binding. By the time `fns.map` invokes them, the loop has finished and `i` is 3.',
    specNote: 'Switching `var` to `let` creates a fresh Lexical Environment per loop iteration.',
    tryBreakingPrompt: 'Change `var i = 0` to `let i = 0` and re-run to watch the output become 0, 1, 2.',
    relatedLessonSlug: 'closures',
    relatedLessonLabel: 'Closures Deep Dive',
  },
  {
    id: 'daily-04-shallow-spread-mutation',
    number: 4,
    title: 'Spread Is Only One Level Deep',
    category: 'Objects & Memory',
    difficulty: 'beginner',
    prompt: 'What does `original.theme.mode` log?',
    code: `const original = { user: 'Maya', theme: { mode: 'light' } };
const copy = { ...original };
copy.user = 'Leo';
copy.theme.mode = 'dark';
console.log(original.user, original.theme.mode);`,
    options: ['Maya light', 'Maya dark', 'Leo dark', 'Leo light'],
    correctIndex: 1,
    whyItHappens:
      'Object spread `{ ...original }` creates a shallow copy: top-level primitives like `user` are copied by value, but nested objects like `theme` copy only the memory reference — so mutating `copy.theme.mode` mutates `original.theme.mode` too.',
    specNote: 'Use `structuredClone(original)` when you need an independent deep copy.',
    tryBreakingPrompt: 'Replace `{ ...original }` with `structuredClone(original)` and verify `original.theme.mode` stays "light".',
    relatedLessonSlug: 'shallow-vs-deep-copy',
    relatedLessonLabel: 'Shallow vs Deep Copy',
  },
  {
    id: 'daily-05-nullish-vs-or',
    number: 5,
    title: 'Zero Is Falsy, Not Nullish',
    category: 'Operators',
    difficulty: 'beginner',
    prompt: 'What are the two logged values?',
    code: `const retries = 0;
const a = retries || 3;
const b = retries ?? 3;
console.log(a, b);`,
    options: ['0 0', '3 0', '0 3', '3 3'],
    correctIndex: 1,
    whyItHappens:
      '`||` falls back on ANY falsy value (including `0`, `""`, and `false`), accidentally turning 0 retries into 3. `??` (nullish coalescing) falls back ONLY on `null` or `undefined`, preserving `0`.',
    specNote: 'ECMAScript CoalesceExpression checks strictly for `null` or `undefined`.',
    tryBreakingPrompt: 'Test `retries = ""` and `retries = null` to see how `||` and `??` diverge.',
    relatedLessonSlug: 'logical-nullish-operators',
    relatedLessonLabel: 'Logical & Nullish Operators',
  },
  {
    id: 'daily-06-this-detached-method',
    number: 6,
    title: 'Lost `this` When Extracting a Method',
    category: 'this & Binding',
    difficulty: 'intermediate',
    prompt: 'What does calling `greet()` log?',
    code: `const user = {
  name: 'Asha',
  sayHi() {
    return this?.name ?? 'lost';
  },
};
const greet = user.sayHi;
console.log(greet());`,
    options: ['Asha', 'lost', 'undefined', 'Throws ReferenceError'],
    correctIndex: 1,
    whyItHappens:
      'In JavaScript, `this` is decided at call time, not definition time. Copying `user.sayHi` into a standalone variable `greet` detaches it from `user`, so `this` is `undefined` in strict mode and `this?.name ?? "lost"` returns "lost".',
    specNote: 'Use `user.sayHi.bind(user)` or invoke `user.sayHi()` directly to preserve the receiver.',
    tryBreakingPrompt: 'Fix line 7 with `const greet = user.sayHi.bind(user);` and run it.',
    relatedLessonSlug: 'this-keyword-binding',
    relatedLessonLabel: 'The `this` Keyword & Binding',
  },
  {
    id: 'daily-07-tdz-shadowing',
    number: 7,
    title: 'Temporal Dead Zone Shadowing',
    category: 'Scope & Hoisting',
    difficulty: 'intermediate',
    prompt: 'What happens when `check()` runs?',
    code: `let level = 'outer';
function check() {
  try {
    console.log(level);
    let level = 'inner';
  } catch (err) {
    console.log(err.name);
  }
}
check();`,
    options: ['outer', 'undefined', 'ReferenceError', 'inner'],
    correctIndex: 2,
    whyItHappens:
      'Even though an outer `level` exists, the inner `let level` declaration is hoisted to the top of `check()` in an uninitialized Temporal Dead Zone (TDZ). Reading `level` before line 5 throws a `ReferenceError`.',
    specNote: 'ECMAScript LexicalDeclaration binds at block entry but remains uninitialized until evaluation.',
    tryBreakingPrompt: 'Move `let level = "inner"` above `console.log(level)` or rename the inner variable.',
    relatedLessonSlug: 'hoisting-and-tdz',
    relatedLessonLabel: 'Hoisting & Temporal Dead Zone',
  },
  {
    id: 'daily-08-nan-equality',
    number: 8,
    title: 'The Only Value Not Equal to Itself',
    category: 'Types & Equality',
    difficulty: 'beginner',
    prompt: 'What does this log?',
    code: `const x = Number('abc');
console.log(x === x, Object.is(x, NaN), [x].includes(NaN));`,
    options: [
      'true true true',
      'false true true',
      'false false true',
      'false true false',
    ],
    correctIndex: 1,
    whyItHappens:
      'By IEEE-754 rules, `NaN === NaN` is always `false`. Both `Object.is(x, NaN)` (SameValue) and `Array.prototype.includes` (SameValueZero) treat `NaN` as matching `NaN`.',
    specNote: 'Prefer `Number.isNaN(x)` over global `isNaN(x)` because `Number.isNaN` never coerces strings.',
    tryBreakingPrompt: 'Compare `isNaN("hello")` vs `Number.isNaN("hello")` in the runner!',
    relatedLessonSlug: 'equality-comparisons',
    relatedLessonLabel: 'Equality & SameValue',
  },
  {
    id: 'daily-09-destructuring-defaults',
    number: 9,
    title: 'Destructuring Default vs `null`',
    category: 'Destructuring',
    difficulty: 'intermediate',
    prompt: 'What is logged for `a` and `b`?',
    code: `const { a = 10, b = 20 } = { a: undefined, b: null };
console.log(a, b);`,
    options: ['10 20', 'undefined null', '10 null', 'undefined 20'],
    correctIndex: 2,
    whyItHappens:
      'Default values in destructuring (and function parameters) trigger ONLY when the incoming value is strictly `undefined`. Because `b` is explicitly `null`, its default `20` is NOT used.',
    specNote: 'ECMAScript Initializer evaluation tests `v === undefined`, not nullishness.',
    tryBreakingPrompt: 'Try passing `{ a: 0, b: "" }` — neither default triggers because neither is `undefined`.',
    relatedLessonSlug: 'destructuring-spread-rest',
    relatedLessonLabel: 'Destructuring, Spread & Rest',
  },
  {
    id: 'daily-10-json-stringify-drops',
    number: 10,
    title: 'What `JSON.stringify` Silently Drops',
    category: 'Objects & JSON',
    difficulty: 'intermediate',
    prompt: 'What does `JSON.stringify(payload)` return?',
    code: `const payload = {
  a: 1,
  b: undefined,
  c: () => 2,
  d: [undefined, 3],
};
console.log(JSON.stringify(payload));`,
    options: [
      '{"a":1,"b":null,"c":null,"d":[null,3]}',
      '{"a":1,"d":[null,3]}',
      '{"a":1,"d":[3]}',
      'Throws TypeError',
    ],
    correctIndex: 1,
    whyItHappens:
      'In objects, `JSON.stringify` completely omits keys whose values are `undefined` or functions. Inside arrays, however, it must preserve indices, so `undefined` becomes `null`!',
    specNote: 'ECMAScript SerializeJSONProperty vs SerializeJSONArray.',
    tryBreakingPrompt: 'Add `e: NaN` to `payload` and see what JSON turns `NaN` into!',
    relatedLessonSlug: 'json-and-serialization',
    relatedLessonLabel: 'JSON & Serialization',
  },
  {
    id: 'daily-11-async-return-promise',
    number: 11,
    title: '`async` Functions Always Wrap in a Promise',
    category: 'Async / Await',
    difficulty: 'beginner',
    prompt: 'What does this snippet log?',
    code: `async function getCount() {
  return 42;
}
const result = getCount();
console.log(typeof result, result instanceof Promise);`,
    options: ['number false', 'object true', 'function false', 'promise true'],
    correctIndex: 1,
    whyItHappens:
      'Every `async` function ALWAYS returns a Promise, even if you return a plain number like `42`. Since Promises are objects, `typeof result` is `"object"` and `result instanceof Promise` is `true`.',
    specNote: 'Always `await getCount()` or attach `.then()` to read the resolved value `42`.',
    tryBreakingPrompt: 'Call `getCount().then(v => console.log("unwrapped:", v))` to inspect the inner value.',
    relatedLessonSlug: 'async-await',
    relatedLessonLabel: 'Async / Await',
  },
  {
    id: 'daily-12-array-map-parseint',
    number: 12,
    title: 'The Infamous `map(parseInt)` Bug',
    category: 'Higher-Order Functions',
    difficulty: 'advanced',
    prompt: 'What does `["10", "10", "10"].map(parseInt)` return?',
    code: `console.log(['10', '10', '10'].map(parseInt).join(', '));`,
    options: ['10, 10, 10', '10, NaN, 2', '10, 0, 2', 'NaN, NaN, NaN'],
    correctIndex: 1,
    whyItHappens:
      '`Array.prototype.map` passes THREE arguments `(value, index, array)` to its callback. `parseInt(str, radix)` treats `index` as the base! So it runs `parseInt("10", 0)` → 10, `parseInt("10", 1)` → NaN (invalid radix 1), and `parseInt("10", 2)` → 2 (binary).',
    specNote: 'Fix by writing `.map((s) => Number.parseInt(s, 10))` or `.map(Number)`.',
    tryBreakingPrompt: 'Change `.map(parseInt)` to `.map(Number)` and compare the output!',
    relatedLessonSlug: 'higher-order-functions',
    relatedLessonLabel: 'Higher-Order Functions',
  },
  {
    id: 'daily-13-floating-point-math',
    number: 13,
    title: 'Why `0.1 + 0.2 !== 0.3`',
    category: 'Numbers',
    difficulty: 'beginner',
    prompt: 'What does this log?',
    code: `console.log(0.1 + 0.2 === 0.3, Math.round((0.1 + 0.2) * 100) / 100 === 0.3);`,
    options: ['true true', 'false true', 'false false', 'true false'],
    correctIndex: 1,
    whyItHappens:
      'JavaScript numbers are 64-bit binary floating-point values (IEEE-754). Neither 0.1 nor 0.2 can be represented exactly in base-2, so `0.1 + 0.2` equals `0.30000000000000004`. Store money in integer cents instead!',
    specNote: 'For float comparisons, use integer cents or `Math.abs(a - b) < Number.EPSILON`.',
    tryBreakingPrompt: 'Log `0.1 + 0.2` directly to see the exact binary rounding tail.',
    relatedLessonSlug: 'number-fundamentals',
    relatedLessonLabel: 'Numbers & Precision',
  },
  {
    id: 'daily-14-reference-param-reassign',
    number: 14,
    title: 'Mutating vs Reassigning an Object Parameter',
    category: 'Memory & References',
    difficulty: 'intermediate',
    prompt: 'What does `console.log(user.role)` print?',
    code: `function update(u) {
  u.role = 'editor';
  u = { role: 'admin' };
}
const user = { role: 'viewer' };
update(user);
console.log(user.role);`,
    options: ['viewer', 'editor', 'admin', 'undefined'],
    correctIndex: 1,
    whyItHappens:
      'JavaScript passes object references BY VALUE. `u.role = "editor"` mutates the shared object on the heap, so `user.role` becomes `"editor"`. Reassigning `u = { role: "admin" }` only rebinds the local parameter `u`, leaving `user` untouched.',
    specNote: 'Think "call by sharing": property mutations are visible outside; parameter reassignments are local.',
    tryBreakingPrompt: 'Swap lines 2 and 3 inside `update(u)` — what does `user.role` become then?',
    relatedLessonSlug: 'memory-and-references',
    relatedLessonLabel: 'Memory & References',
  },
  {
    id: 'daily-15-const-object-freeze',
    number: 15,
    title: '`const` Locks the Binding, Not the Object',
    category: 'Variables',
    difficulty: 'beginner',
    prompt: 'What does `console.log(config.retries)` print?',
    code: `const config = { retries: 2 };
config.retries = 5;
console.log(config.retries);`,
    options: ['2', '5', 'undefined', 'Throws TypeError'],
    correctIndex: 1,
    whyItHappens:
      '`const` prevents reassigning the variable `config` to a different value, NOT mutating properties inside the object it points to. To block property mutations, call `Object.freeze(config)`.',
    specNote: '`Object.freeze` is shallow — nested objects still require recursive freezing.',
    tryBreakingPrompt: 'Wrap `{ retries: 2 }` in `Object.freeze(...)` and watch strict mode throw a TypeError!',
    relatedLessonSlug: 'let-and-const',
    relatedLessonLabel: 'let and const',
  },
] as const;

export function getTodayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function dateKeyToDayNumber(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const utc = Date.UTC(y || 2026, (m || 1) - 1, d || 1);
  return Math.floor(utc / 86_400_000);
}

export function getDailyPuzzleForDate(dateKey: string): DailyJsPuzzle {
  const dayIndex = Math.abs(dateKeyToDayNumber(dateKey));
  const base = DAILY_JS_PUZZLES[dayIndex % DAILY_JS_PUZZLES.length];
  const shuffled = shuffleMcqOptions({
    options: base.options,
    correctOptionIndex: base.correctIndex,
    seed: `${dateKey}:${base.id}`,
  });
  return {
    ...base,
    options: shuffled.options as [string, string, string, string],
    correctIndex: shuffled.correctOptionIndex,
  };
}

export function getRecentDailyDates(count = 7, now = new Date()): string[] {
  const dates: string[] = [];
  for (let offset = 0; offset < count; offset += 1) {
    const dt = new Date(now);
    dt.setDate(now.getDate() - offset);
    dates.push(getTodayDateKey(dt));
  }
  return dates;
}
