import type { PracticeQuestion } from '@/content/types';

export const jsBuiltinsQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-builtins/regex-fundamentals-and-pitfalls (5 questions)
  // =========================================================================
  {
    id: 'bi-rx-q1',
    topicId: 'js-builtins/regex-fundamentals-and-pitfalls',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'global-regex-test-lastindex-bug',
    learningObjective: 'Spot why calling `/.../g.test(str)` repeatedly flips between `true` and `false` because of mutable `lastIndex`.',
    prompt: 'What does running `re.test()` twice on identical `"a1"` input log when the `/g` flag is accidentally enabled?',
    codeSnippet: `const hasDigit = /\\d/g;
console.log(hasDigit.test("a1"), hasDigit.test("a1"));`,
    options: [
      'true false',
      'true true',
      'false false',
      'false true',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Stateful **`/g`** (and `/y`) advances `hasDigit.lastIndex` to `2` after finding `"1"` at index 1! The 2nd call starts at index 2 (past the end!), returns `false`, and resets `lastIndex` back to `0`!',
      'Only WITHOUT `/g` (`/\\d/`) does `.test()` return `true true`.',
      'First `.test()` finds `"1"` and returns `true`.',
      'First call starts at `lastIndex = 0` and succeeds.',
    ],
    executionSequence: [
      '`lastIndex` begins at `0`; `/\\d/g.test("a1")` finds `"1"` -> `lastIndex = 2`, returns `true`.',
      '2nd `.test("a1")` starts at `lastIndex = 2`, misses -> `lastIndex = 0`, returns `false`!',
    ],
    explanation:
      'Never include `/g` on a reusable RegExp when calling `.test()`! Use `/\\d/` without `/g`, or call `str.matchAll(...)` cleanly for repeated matches.',
    hints: ['Check what happens to `hasDigit.lastIndex` after a match when `/g` is present.'],
    lessonSectionHint: 'The Stateful /g lastIndex Trap',
  },
  {
    id: 'bi-rx-q2',
    topicId: 'js-builtins/regex-fundamentals-and-pitfalls',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'anchors-vs-unanchored-substring-match',
    learningObjective: 'Know why input validation requires `^...$` anchors (`/^\\d{4}$/`) instead of bare `/\\d{4}/`.',
    prompt:
      'Why does validating a 4-digit PIN with `const isPin = /\\d{4}/; isPin.test("12345abc")` return `true` instead of `false`?',
    options: [
      'Without `^` (start) and `$` (end) anchors, `/\\d{4}/` checks whether 4 consecutive digits exist **anywhere** inside the string (`/^\\d{4}$/` fixes it)',
      '`{4}` means "4 OR MORE digits"',
      '`test()` checks string length automatically and returned true by mistake',
      '`\\d` matches letters too',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Every regex matches ANY substring unless pinned to start (`^`) and end (`$`) — always wrap validation regexes in `/^...$/`!',
      '`{4}` means exact count 4, NOT 4+, yet unanchored `/\\d{4}/` happily matches the `"1234"` substring inside `"12345abc"`.',
      '`test()` only scans pattern matches.',
      '`\\d` matches digits `[0-9]` only.',
    ],
    explanation:
      'Use `^` and `$` anchors on validation checks AND remember `new RegExp(escapeRegex(userText))` whenever searching dynamic user input safely.',
    hints: ['Does `/\\d{4}/` require the string to START and END with those 4 digits?'],
    lessonSectionHint: 'Anchors (^ and $) for Validation',
  },
  {
    id: 'bi-rx-q3',
    topicId: 'js-builtins/regex-fundamentals-and-pitfalls',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'catastrophic-backtracking-redos-safety',
    learningObjective: 'Recognize nested quantifiers (`(a+)+`) causing exponential ReDoS stalls and prefer linear alternatives.',
    prompt:
      'Why can evaluating a regex with nested ambiguous quantifiers like `/^(a+)+$/` on `"aaaaaaaaaaaaaaaaaaaaaaaa!"` freeze an entire Node.js server or browser tab?',
    options: [
      'JavaScript’s NFA backtracking engine tries exponentially many combinations ($2^n$) before concluding the trailing `!` prevents any match (**ReDoS**)',
      '`$` forces JavaScript to download external grammar tables',
      '`(a+)+` allocates 2 GB of RAM for each character `a`',
      'JavaScript rejects strings longer than 16 characters in `RegExp`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Nested quantifiers over overlapping patterns (`(a+)+`, `([a-zA-Z0-9]+)*`) cause catastrophic backtracking on non-matching trailing suffixes—keep patterns flat, explicit, or validate with simple string checks / length limits!',
      'Regex runs completely locally without network calls.',
      'The freeze comes from exponential CPU backtracking steps rather than GB RAM usage.',
      'JS handles long strings fine with linear patterns (`/^a+$/`).',
    ],
    explanation:
      'Avoid nested repeated quantifiers (`(x+)+`), parse HTML/URLs with built-in parsers (`URL`, DOM), and cap untrusted input length before regex tests.',
    hints: ['What happens when multiple ways exist to split `aaa...` into nested `a+` groups and the string fails on `!` at the end?'],
    lessonSectionHint: 'ReDoS & Catastrophic Backtracking',
  },
  {
    id: 'bi-rx-q4',
    topicId: 'js-builtins/regex-fundamentals-and-pitfalls',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'matchall-named-capture-groups',
    learningObjective: 'Extract structured matches safely using `String.prototype.matchAll` and named capture groups `(?<name>...)`.',
    prompt:
      'Write `extractMentionHandles(text)` using `String.prototype.matchAll` with regex `/@(?<user>[a-zA-Z0-9_]+)/g` to return an array of lowercased username strings found in `text` (without `@`). Return `[]` if none found.',
    starterCode: `function extractMentionHandles(text) {
  // Match @username handles cleanly via matchAll + named group (?<user>...)
}`,
    requirements: [
      'Match handles starting with `@` followed by 1+ `[a-zA-Z0-9_]`.',
      'Return lowercased username strings cleanly (`"Ada"` -> `"ada"`), returning `[]` when zero matches exist.',
    ],
    examples: [
      { input: 'extractMentionHandles("Ping @Ada and @lin_99!")', output: '["ada", "lin_99"]' },
    ],
    hints: [
      'Loop `for (const match of String(text).matchAll(/@(?<user>[a-zA-Z0-9_]+)/g))` and push `match.groups.user.toLowerCase()`.',
    ],
    testCases: [
      {
        id: 'tc-bi-rx-matchall',
        description: 'Extracts normalized named capture handles cleanly without stateful exec loops',
        assertionCode: `
const a = extractMentionHandles("Hi @Ada_L and @Bob2!");
if (JSON.stringify(a) !== '["ada_l","bob2"]') throw new Error("Got " + JSON.stringify(a));
if (JSON.stringify(extractMentionHandles("no mentions")) !== '[]') throw new Error("Expected [] on no match");`,
      },
    ],
    referenceSolution: `function extractMentionHandles(text) {
  const handles = [];
  for (const match of String(text).matchAll(/@(?<user>[a-zA-Z0-9_]+)/g)) {
    if (match.groups?.user) {
      handles.push(match.groups.user.toLowerCase());
    }
  }
  return handles;
}`,
    solutionWalkthrough: [
      '`String.prototype.matchAll` creates a fresh stateless iterator returning capture groups for EVERY match.',
      'Named groups `(?<user>...)` eliminate fragile magic indices (`match[1]`).',
    ],
    explanation:
      'Modern `matchAll` + named groups `(?<name>...)` replace awkward `while ((m = re.exec(s)) !== null)` loops cleanly.',
    lessonSectionHint: 'matchAll & Named Capture Groups',
  },
  {
    id: 'bi-rx-q5',
    topicId: 'js-builtins/regex-fundamentals-and-pitfalls',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'fix-g-flag-and-missing-anchors',
    learningObjective: 'Fix an unanchored + `/g` coupon validator that passes partial strings and fails alternating repeated calls.',
    prompt:
      'Two bugs break `isValidPromoCode(code)`: it includes `/g` (alternating true/false on identical inputs!) AND lacks `^...$` anchors (accepting `"XX-1234-BAD"`). Fix the regex so strictly 2 uppercase letters + `-` + 4 digits passes deterministically (`"AB-2026"` -> `true`, `"AB-2026!"` -> `false`) across repeated calls.',
    codeSnippet: `const PROMO_RE = /[A-Z]{2}-\\d{4}/g;
function isValidPromoCode(code) {
  return PROMO_RE.test(code);
}`,
    starterCode: `const PROMO_RE = /[A-Z]{2}-\\d{4}/g;
function isValidPromoCode(code) {
  return PROMO_RE.test(code);
}`,
    requirements: [
      'Remove the `/g` flag so `PROMO_RE.test(code)` stays completely stateless.',
      'Wrap pattern with `^` and `$` anchors (`^[A-Z]{2}-\\d{4}$`).',
    ],
    examples: [
      { input: 'Repeated calls with "JS-2026" and "JS-20269"', output: '"JS-2026" always true, "JS-20269" always false' },
    ],
    hints: ['Replace `/[A-Z]{2}-\\d{4}/g` with `/^[A-Z]{2}-\\d{4}$/` cleanly.'],
    testCases: [
      {
        id: 'tc-bi-rx-fix-promo',
        description: 'Returns true deterministically on valid promo codes and rejects partial suffixes',
        assertionCode: `
if (!isValidPromoCode("JS-2026") || !isValidPromoCode("JS-2026")) throw new Error("Alternated or failed valid code!");
if (isValidPromoCode("XX-JS-2026") || isValidPromoCode("JS-20269")) throw new Error("Missing start/end anchors!");`,
      },
    ],
    referenceSolution: `const PROMO_RE = /^[A-Z]{2}-\\d{4}$/;
function isValidPromoCode(code) {
  return PROMO_RE.test(String(code));
}`,
    solutionWalkthrough: [
      'Add `^` and `$` so extra prefixes/suffixes cannot sneak through.',
      'Drop `/g` so `.test()` never mutates `PROMO_RE.lastIndex`.',
    ],
    explanation:
      'Validation regexes belong stateless (`no /g`) and anchored (`^...$`) unless explicitly checking partial matches.',
    lessonSectionHint: 'Fixing Anchors & Stateless Validation',
  },

  // =========================================================================
  // 2. js-builtins/dates-intl-localization (5 questions)
  // =========================================================================
  {
    id: 'bi-dt-q1',
    topicId: 'js-builtins/dates-intl-localization',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'date-zero-indexed-month-quirk',
    learningObjective: 'Remember JavaScript `Date` months are 0-indexed (`0 = January`, `11 = December`) when constructed numerically.',
    prompt: 'What month and day does `new Date(Date.UTC(2026, 1, 15))` actually represent in UTC?',
    codeSnippet: `const d = new Date(Date.UTC(2026, 1, 15));
console.log(d.getUTCFullYear() + "-" + (d.getUTCMonth() + 1) + "-" + d.getUTCDate());`,
    options: [
      '2026-2-15 (February 15, because month 1 is February!)',
      '2026-1-15 (January 15)',
      '2026-3-15 (March 15)',
      'Throws RangeError',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'JavaScript inherited `java.util.Date`’s infamous 0-based months (`0 = Jan`, `1 = Feb`, ..., `11 = Dec`) while keeping days 1-based (`1..31`)!',
      'Month `0` is January; month `1` is February!',
      '`d.getUTCMonth()` returns `1`, so `1 + 1 === 2`.',
      'Even out-of-range days overflow quietly instead of throwing `RangeError`.',
    ],
    executionSequence: [
      '`Date.UTC(2026, 1, 15)` constructs February 15, 2026 UTC.',
      '`getUTCMonth()` returns `1`, so `(1 + 1)` prints `2`.',
    ],
    explanation:
      'Always recall `Date` stores ONE UTC epoch millisecond timestamp internally — `new Date(year, monthIndex, day)` uses 0-based `monthIndex` (`0` = Jan) while ISO strings `"2026-02-15"` use human `02`!',
    hints: ['In `new Date(year, month, day)`, which number is January: `0` or `1`?'],
    lessonSectionHint: 'The 0-Based Month Trap & UTC Epoch Storage',
  },
  {
    id: 'bi-dt-q2',
    topicId: 'js-builtins/dates-intl-localization',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'date-mutation-trap-and-iso-timezone-shift',
    learningObjective: 'Know why `Date` methods (`setDate`, `setHours`) mutate in place AND why `"2026-05-01"` parses as UTC midnight (`Z`) while `"2026-05-01T00:00:00"` parses as local time!',
    prompt:
      'When a user in New York (UTC-4) runs `new Date("2026-05-01").getDate()`, why can it unexpectedly return `30` (April 30) instead of `1`?',
    options: [
      'Date-only ISO strings `"YYYY-MM-DD"` parse per ECMAScript as **UTC midnight**, which converts back 4 hours into April 30 20:00 in local UTC-4 timezone unless read with `getUTCDate()` / explicit `Intl` `timeZone: "UTC"`',
      '`getDate()` randomly subtracts 1 day outside Europe',
      'May has 30 days so JavaScript adjusts dates back by one day',
      'String parsing ignores hyphens unless slashes `"2026/05/01"` are used',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'ECMAScript explicitly treats `"2026-05-01"` (date-only) as **UTC** midnight (`2026-05-01T00:00:00.000Z`), whereas `"2026-05-01T00:00:00"` (without `Z`) parses as **local** time — reading `.getDate()` (local!) on UTC midnight shifts westward users back to April 30!',
      'The offset difference is due to UTC midnight vs local UTC-4 `.getDate()`.',
      'April 30 is strictly 4 hours before May 1 00:00 UTC.',
      'Slashes vary unpredictably across locales/engines — always avoid fuzzy non-ISO string parsing!',
    ],
    explanation:
      'Store/transmit UTC timestamps (`Date.now()` / `.toISOString()`), clone before calling mutating `.setDate()` setters, and specify explicit `timeZone` in `Intl.DateTimeFormat` when displaying date-only strings.',
    hints: ['What timezone does `"2026-05-01"` imply in ECMAScript, and which timezone does `.getDate()` read?'],
    lessonSectionHint: 'ISO UTC Midnight vs Local Timezone Shift',
  },
  {
    id: 'bi-dt-q3',
    topicId: 'js-builtins/dates-intl-localization',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'intl-number-datetime-format',
    learningObjective: 'Format currencies, numbers, relative dates, and localized timestamps cleanly with `Intl` instead of brittle string templates.',
    prompt:
      'Which built-in ECMAScript API cleanly formats `1999.5` into `"₹1,999.50"` or `"$1,999.50"` respecting Indian vs US grouping commas and currency rules without importing third-party libraries?',
    options: [
      '`new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount)`',
      '`amount.toFixed(2)`',
      '`JSON.stringify(amount)`',
      '`Date.UTC(amount)`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'The ECMAScript Internationalization API (`Intl.NumberFormat`, `Intl.DateTimeFormat`, `Intl.RelativeTimeFormat`) handles locale grouping (`12,34,567` in `en-IN` vs `1,234,567` in `en-US`), decimals, currencies, and timezones natively!',
      '`toFixed(2)` gives `"1999.50"` — no currency symbol, no locale comma grouping, and returns a string without localization.',
      '`JSON.stringify` emits plain unformatted JSON numbers.',
      '`Date.UTC` computes timestamps, not formatted currencies.',
    ],
    explanation:
      'Instantiate `Intl.NumberFormat` / `Intl.DateTimeFormat` once and reuse `.format(...)` across rows—reusing one formatter instance is dramatically faster than reconstructing it inside loops!',
    hints: ['Which built-in global namespace handles currency symbols, digit grouping, and timezones natively?'],
    lessonSectionHint: 'Built-In Formatting With Intl APIs',
  },
  {
    id: 'bi-dt-q4',
    topicId: 'js-builtins/dates-intl-localization',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'immutable-add-days-utc',
    learningObjective: 'Avoid mutating shared `Date` objects by cloning timestamps cleanly (`new Date(date.getTime())`).',
    prompt:
      'Write a pure function `addUtcDays(date, days)` that NEVER mutates the caller’s `date`: return a NEW `Date` shifted by `days` UTC calendar days (using `copy.setUTCDate(copy.getUTCDate() + days)` on a cloned `new Date(date.getTime())`).',
    starterCode: `function addUtcDays(date, days) {
  // Clone date cleanly first so caller Date never mutates!
}`,
    requirements: [
      'Leave the input `date` completely untouched.',
      'Handle positive, negative, and month-rollover shifts accurately cleanly in UTC.',
    ],
    examples: [
      { input: 'addUtcDays(new Date("2026-01-30T00:00:00Z"), 3).toISOString()', output: '"2026-02-02T00:00:00.000Z"' },
    ],
    hints: [
      'Write `const copy = new Date(date.getTime()); copy.setUTCDate(copy.getUTCDate() + days); return copy;`.',
    ],
    testCases: [
      {
        id: 'tc-bi-dt-immutable-add',
        description: 'Rolls over month cleanly without mutating original Date instance',
        assertionCode: `
const base = new Date("2026-01-30T00:00:00.000Z");
const next = addUtcDays(base, 3);
if (base.toISOString() !== "2026-01-30T00:00:00.000Z") throw new Error("Mutated input date!");
if (next.toISOString() !== "2026-02-02T00:00:00.000Z") throw new Error("Wrong shifted date: " + next.toISOString());`,
      },
    ],
    referenceSolution: `function addUtcDays(date, days) {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}`,
    solutionWalkthrough: [
      'Construct `new Date(date.getTime())` first so `setUTCDate` never mutates the caller’s object.',
      '`setUTCDate` automatically handles month boundaries (`Jan 30 + 3 -> Feb 2`) and leap years.',
    ],
    explanation:
      'All native `Date.prototype.set*` methods mutate in place—always clone via `new Date(d.getTime())` before adding days cleanly.',
    lessonSectionHint: 'Preventing In-Place Date Mutation Bugs',
  },
  {
    id: 'bi-dt-q5',
    topicId: 'js-builtins/dates-intl-localization',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'date-now-vs-performance-now-monotonic',
    learningObjective: 'Distinguish wall-clock timestamps (`Date.now()`) from monotonic high-resolution timers (`performance.now()`).',
    prompt:
      'Why should benchmark timers and animation durations use `performance.now()` rather than subtracting `Date.now()` snapshots?',
    options: [
      '`performance.now()` measures monotonic elapsed milliseconds unaffected by system clock jumps or NTP adjustments and offers sub-millisecond precision',
      '`Date.now()` returns minutes instead of milliseconds',
      '`performance.now()` returns calendar strings like `"May 1"`',
      '`Date.now()` pauses automatically inside asynchronous code',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Because `Date.now()` follows the user’s OS wall clock (which NTP sync or manual clock tweaks can move backward!), durations can wrongly turn negative — monotonic `performance.now()` always marches smoothly forward!',
      '`Date.now()` returns integer Unix milliseconds cleanly.',
      '`performance.now()` returns numeric milliseconds since time origin.',
      '`Date.now()` continues advancing regardless of async suspension.',
    ],
    explanation:
      'Use `Date.now()` / `.toISOString()` for real-world calendar timestamps (DB records, UI dates) and `performance.now()` for measuring elapsed durations.',
    hints: ['What happens to `end - start` with `Date.now()` if the OS syncs the clock backward by 1 second mid-task?'],
    lessonSectionHint: 'Date.now() vs Monotonic performance.now()',
  },

  // =========================================================================
  // 3. js-builtins/typed-arrays-buffers-intro (5 questions)
  // =========================================================================
  {
    id: 'bi-bin-q1',
    topicId: 'js-builtins/typed-arrays-buffers-intro',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'arraybuffer-vs-typedarray-view',
    learningObjective: 'Understand `ArrayBuffer` (raw fixed bytes) vs TypedArray views (`Uint8Array`, `Int32Array`, `DataView`).',
    prompt:
      'Why can’t you write `buf[0] = 255` directly on `const buf = new ArrayBuffer(8)` without creating a `Uint8Array` or `DataView`?',
    options: [
      '`ArrayBuffer` represents **raw opaque fixed-length binary memory** with no data-type layout; TypedArrays (`Uint8Array`, `Int32Array`) and `DataView` act as typed window views over those bytes',
      '`ArrayBuffer` uses `push()` and `pop()` instead of brackets',
      '`ArrayBuffer` only stores UTF-16 text characters',
      'Bytes inside `ArrayBuffer` are encrypted by default',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'The exact same 8 bytes in an `ArrayBuffer` can represent eight 8-bit bytes (`Uint8Array`), two 32-bit integers (`Int32Array`), or one 64-bit float (`Float64Array`) — views choose how bytes are interpreted cleanly without copying!',
      'Binary buffers are fixed-size contiguous bytes, never dynamic arrays with `.push()`.',
      'Use `TextEncoder` / `TextDecoder` to convert UTF-8 strings <-> `Uint8Array`.',
      'Buffers store raw unencrypted binary bytes.',
    ],
    explanation:
      'Separate the backing storage (`ArrayBuffer` of exact `.byteLength` bytes) from the **View** (`Uint8Array`, `Float32Array`, `DataView`) used to read/write values.',
    hints: ['Does `ArrayBuffer` know whether its 4 bytes are four 1-byte ints or one 4-byte float?'],
    lessonSectionHint: 'ArrayBuffer Storage vs TypedArray Views',
  },
  {
    id: 'bi-bin-q2',
    topicId: 'js-builtins/typed-arrays-buffers-intro',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'shared-arraybuffer-multiple-views-and-uint8-wrap',
    learningObjective: 'See how two TypedArray views over the same `ArrayBuffer` share memory and how `Uint8Array` wraps modulo 256 (vs `Uint8ClampedArray`).',
    prompt: 'Two views share the same 2-byte `ArrayBuffer`, and `u8[0]` is assigned `258`. What does `[u8[0], u8[1], u16[0]]` log?',
    codeSnippet: `const buf = new ArrayBuffer(2);
const u8 = new Uint8Array(buf);
u8[0] = 258; // 258 mod 256 = 2
u8[1] = 1;
console.log(u8[0], u8[1], u8.byteLength);`,
    options: ['2 1 2', '258 1 2', '255 1 2', 'Throws RangeError'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`Uint8Array` stores unsigned 8-bit integers (`0–255`), so `258` wraps cleanly via bit truncation (`258 & 0xff === 2`), whereas `Uint8ClampedArray` (Canvas pixels!) clamps at `255`!',
      'A 1-byte slot cannot hold `258`; bit-truncation wraps to `2`.',
      '`255` happens with **`Uint8ClampedArray`**, NOT plain `Uint8Array`.',
      'TypedArrays wrap/clamp without throwing.',
    ],
    executionSequence: [
      '`new ArrayBuffer(2)` zeroes 2 contiguous bytes.',
      '`u8[0] = 258` writes low 8 bits (`2`).',
      '`.byteLength` remains fixed at `2`.',
    ],
    explanation:
      '`Uint8Array` wraps overflow (`256 -> 0`, `258 -> 2`), while `Uint8ClampedArray` clamps to `0..255` cleanly for image/pixel manipulation.',
    hints: ['In unsigned 8-bit binary (`0..255`), what are the low 8 bits of `258` (`256 + 2`)?'],
    lessonSectionHint: 'Uint8Array Wraparound vs Uint8ClampedArray',
  },
  {
    id: 'bi-bin-q3',
    topicId: 'js-builtins/typed-arrays-buffers-intro',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'textencoder-textdecoder-utf8',
    learningObjective: 'Encode and decode strings <-> UTF-8 byte `Uint8Array`s cleanly with `TextEncoder` and `TextDecoder`.',
    prompt:
      'Which built-in WHATWG API pair converts JavaScript UTF-16 strings (including emojis like `"🚀"`) into exact UTF-8 byte counts (`Uint8Array`) and back?',
    options: [
      '`new TextEncoder().encode(str)` and `new TextDecoder().decode(uint8Array)`',
      '`JSON.stringify(str)` and `JSON.parse()`',
      '`btoa(str)` and `atob()` (which throw `InvalidCharacterError` on Unicode emojis outside Latin-1!)',
      '`String.fromCharCode()` directly on an `ArrayBuffer`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`TextEncoder` / `TextDecoder` handle full Unicode / UTF-8 across both modern Browsers and Node.js effortlessly, whereas legacy `btoa("🚀")` crashes with `InvalidCharacterError`!',
      '`JSON.stringify` outputs JS strings, not binary `Uint8Array` bytes.',
      'Legacy `btoa()` only accepts 1-byte Latin-1 characters — emojis throw immediately!',
      '`String.fromCharCode` does not decode multi-byte UTF-8 sequences automatically.',
    ],
    explanation:
      'Whenever computing UTF-8 byte sizes, hashing payloads, or decoding WebSocket/Fetch binary frames into strings, reach for `TextEncoder` & `TextDecoder`.',
    hints: ['Remember legacy `btoa("🚀")` throws! Which modern WHATWG API replaces manual UTF-8 byte encoding?'],
    lessonSectionHint: 'TextEncoder & TextDecoder for UTF-8 Bytes',
  },
  {
    id: 'bi-bin-q4',
    topicId: 'js-builtins/typed-arrays-buffers-intro',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'xor-or-checksum-uint8array',
    learningObjective: 'Iterate and compute binary checksums over `Uint8Array` byte views cleanly.',
    prompt:
      'Write `computeByteChecksum(bytes)`: accept a `Uint8Array` (or array of bytes), sum all byte values `0..len-1` modulo `256` (`total % 256`), and return that single 0–255 checksum integer cleanly (returning `0` for empty input).',
    starterCode: `function computeByteChecksum(bytes) {
  // Sum bytes modulo 256 cleanly (0 for empty Uint8Array)
}`,
    requirements: [
      'Work cleanly with any `Uint8Array` (including empty length 0 -> returns `0`).',
      'Wrap running total modulo `256` cleanly (`0..255`).',
    ],
    examples: [
      { input: 'computeByteChecksum(new Uint8Array([200, 100]))', output: '44 ((200 + 100) % 256)' },
    ],
    hints: ['Initialize `let sum = 0; for (let i = 0; i < bytes.length; i += 1) sum = (sum + bytes[i]) % 256; return sum;`.'],
    testCases: [
      {
        id: 'tc-bi-bin-checksum',
        description: 'Computes modulo-256 byte checksum cleanly on Uint8Array',
        assertionCode: `
if (computeByteChecksum(new Uint8Array([])) !== 0) throw new Error("Empty bytes must return 0");
if (computeByteChecksum(new Uint8Array([200, 100])) !== 44) throw new Error("Modulo wrap wrong");
if (computeByteChecksum(new Uint8Array([10, 20, 30])) !== 60) throw new Error("Simple sum wrong");`,
      },
    ],
    referenceSolution: `function computeByteChecksum(bytes) {
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 1) {
    sum = (sum + bytes[i]) % 256;
  }
  return sum;
}`,
    solutionWalkthrough: [
      'Iterate indices `0 .. bytes.length - 1` directly like a fast fixed-length byte sequence.',
      'Accumulate `% 256` on every byte cleanly without overflow.',
    ],
    explanation:
      'TypedArrays support zero-overhead numeric indexing, `.subarray()` views (zero copy!), and `.slice()` copies for network protocols, Web Audio, WebGL, and file parsers.',
    lessonSectionHint: 'Working With Byte Slices & Checksums',
  },
  {
    id: 'bi-bin-q5',
    topicId: 'js-builtins/typed-arrays-buffers-intro',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'subarray-zero-copy-vs-slice-copy',
    learningObjective: 'Distinguish `.subarray()` (zero-copy shared view) from `.slice()` (copies bytes into a new `ArrayBuffer`).',
    prompt:
      'When extracting a header section from a large `packet = new Uint8Array(1024)`, what difference separates `packet.subarray(0, 16)` from `packet.slice(0, 16)`?',
    options: [
      '`.subarray()` creates a **zero-copy view** sharing the exact same backing `ArrayBuffer` memory, whereas `.slice()` allocates and **copies** 16 bytes into a brand-new `ArrayBuffer`',
      '`.subarray()` copies bytes while `.slice()` shares memory',
      '`.slice()` throws if the view uses `Uint8Array`',
      'Both mutate original lengths permanently like `Array.prototype.splice`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Use `.subarray()` for zero-allocation packet header reading — and remember writing into a `.subarray()` mutates the parent `ArrayBuffer` too (unlike `.slice()` which isolates changes)!',
      'Exact reverse! `slice` allocates a fresh isolated copy; `subarray` shares memory.',
      'TypedArrays have BOTH `.slice()` and `.subarray()` cleanly.',
      'Fixed buffers never shrink or grow (`splice` does not exist on TypedArrays).',
    ],
    explanation:
      'Understanding shared backing memory (`.subarray()`, transferable `postMessage(buf, [buf])`) unlocks fast binary streaming in Workers and Canvas.',
    hints: ['Which method allocates a brand-new `ArrayBuffer` copy (`slice` vs `subarray`)?'],
    lessonSectionHint: 'subarray() Zero-Copy View vs slice() Copy',
  },
];
