import type { TopicContentBundle } from '@/content/types';
import { jsBuiltinsQuestions } from '@/content/js-builtins/questions';

const qFor = (topicId: string) =>
  jsBuiltinsQuestions.filter((q) => q.topicId === topicId);

export const JS_BUILTINS_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-builtins/regex-fundamentals-and-pitfalls',
    guide: {
      officialDefinition: {
        definition:
          '`RegExp` is ECMAScript’s built-in regular expression pattern engine supporting anchors (`^`, `$`), character classes (`\\d`, `\\w`), quantifiers, named capture groups (`(?<name>...)`), and Unicode flags (`u` / `v`).',
        simpleExplanation:
          'Regular expressions match or extract structured text patterns concisely, yet subtle JS engine traps—forgetting `^...$` validation anchors, putting `/g` on `.test()`, or nesting ambiguous `(a+)+` quantifiers—cause real bugs and UI freezes.',
        specOrigin: 'ecmascript',
        specNote: 'ECMA-262 `RegExp` (`test`, `exec`, `String.prototype.matchAll`, `replaceAll`).',
      },
      keyTerms: [
        { term: 'Anchors `^` & `$`', explanation: 'Pin matching to start (`^`) and end (`$`) of the string so `"1234bad"` does NOT pass `/\\d{4}/` accidentally.' },
        { term: 'Stateful `/g` `lastIndex`', explanation: 'Every `.test()` / `.exec()` with `/g` advances mutable `regex.lastIndex`, causing alternating `true / false` results!' },
        { term: 'ReDoS Backtracking', explanation: 'Nested ambiguous quantifiers (`(a+)+`) force exponential runtime on failing inputs; keep patterns linear.' },
      ],
      basicSyntax: {
        title: 'Anchored Validation vs Stateless matchAll Extraction',
        code: `const ZIP_RE = /^\\d{5}$/;
console.log(ZIP_RE.test("90210"), ZIP_RE.test("90210abc"));
const hits = [..."tag #js and #dom".matchAll(/#(?<tag>[a-z]+)/g)].map((m) => m.groups.tag);`,
        output: 'true false (hits: ["js", "dom"])',
        parts: [
          { token: '^...$', meaning: 'Requires the ENTIRE input string to match rather than any inner substring.' },
          { token: '.matchAll(/.../g)', meaning: 'Safe stateless iterator over all matches with named capture groups (`m.groups.tag`).' },
        ],
      },
      problemSolved:
        'Validating formats (codes, slugs, emails loosely) and extracting tagged tokens without fragile index slicing—while avoiding alternating `/g.test` failures and exponential ReDoS hangs.',
      understanding: [
        'Three rules eliminate 90% of JS regex bugs: first, **never put `/g` on a regex passed to `.test()`**. Because `/g` turns the `RegExp` object into a stateful cursor (`lastIndex`), calling `/\\d/g.test("a1")` returns `true` on call #1, `false` on call #2, `true` on call #3! Drop `/g` whenever calling `.test()`, and reach for `str.matchAll(...)` when capturing every match.',
        'Second, always wrap validation checks with `^` and `$` (`/^...$/`), otherwise `/\\d{4}/` joyfully matches `"abc1234xyz"`. Third, avoid ambiguous nested quantifiers like `/^(a+)+$/`—never parse full HTML or complex arbitrary inputs via brittle mega-regexes when built-in `URL`, `DOMParser`, or simple linear checks exist.',
      ],
      howItWorks: [
        'JavaScript compiles regex literals once cleanly (unlike `new RegExp(dynamicStr)` inside hot loops) and steps an NFA matcher across UTF-16 code units (or Unicode code points with `/u`).',
        '`String.prototype.matchAll` copies/clones internal iteration cleanly without mutating the caller’s `lastIndex`.',
      ],
      practicalExamples: [
        {
          title: 'Escaping Dynamic User Text Safely Before RegExp Construction',
          level: 'engineering',
          context: 'When highlighting user search queries like `"C++ (v2)"`, escape regex metacharacters first.',
          fileName: 'safe-regex-escape.js',
          code: `export function escapeRegExpLiteral(text) {
  return String(text).replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");
}

const pattern = new RegExp(escapeRegExpLiteral("a+b (1)"), "i");
console.log(pattern.test("Try A+B (1) now"));`,
          output: 'true',
          explanation: 'Escaping `+`, `(`, `)`, `*`, `?` prevents user punctuation from throwing `SyntaxError` or turning into unintended wildcards.',
        },
      ],
      commonMistakes: [
        {
          title: 'Reusing a /g regular expression with .test()',
          brokenCode: `const isWord = /\\w+/g;
console.log(isWord.test("ok"), isWord.test("ok")); // true then false!`,
          explanation: '`lastIndex` moves to `2` after the first match cleanly past `"ok"`, making the 2nd check fail.',
          fix: 'Remove `/g` from validation patterns (`/^\\w+$/`).',
        },
      ],
      whenToUse: [
        'Use simple flat anchored regexes (`^...$`) for format checks and `matchAll` + named groups for clean extraction.',
      ],
      whenToAvoid: [
        'Avoid nested quantifiers (`(a+)+`), mega-email validators, or parsing nested HTML/JSON with regex.',
      ],
      thingsWorthRemembering: [
        'Remove `/g` from `.test()` validators so `lastIndex` never stays stale between calls.',
        'Pin validation regexes strictly between `^` and `$`.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Regular Expressions Guide',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions',
          source: 'MDN',
          note: 'Covers anchors, character classes, groups, /g stateful traps, and matchAll.',
        },
      ],
      relatedTopicIds: ['js-types/string-transform-split', 'js-builtins/dates-intl-localization'],
    },
    questions: qFor('js-builtins/regex-fundamentals-and-pitfalls'),
  },

  {
    topicId: 'js-builtins/dates-intl-localization',
    guide: {
      officialDefinition: {
        definition:
          'ECMAScript `Date` wraps a single UTC epoch millisecond timestamp cleanly with notoriously error-prone 0-indexed months and mutable setters, whereas the `Intl` namespace (`DateTimeFormat`, `NumberFormat`, `RelativeTimeFormat`) handles timezone-aware and locale-correct formatting.',
        simpleExplanation:
          'Every `Date` stores just ONE number—milliseconds since Jan 1, 1970 UTC—while `.setDate()` mutates the object in place and `new Date(2026, 1, 1)` means **February** (`0` = Jan!). Keep timestamps in UTC cleanly and format for users via **`Intl`**.',
        specOrigin: 'ecmascript',
        specNote: 'ECMA-262 `Date` & ECMA-402 Internationalization API (`Intl.DateTimeFormat`, `Intl.NumberFormat`).',
      },
      keyTerms: [
        { term: '0-Based `monthIndex`', explanation: 'Numeric constructor `new Date(2026, 0, 1)` is January 1; `1` is February (`0..11`).' },
        { term: 'UTC Date-Only Shift', explanation: '`"2026-05-01"` parses as UTC midnight (`Z`), shifting backward into April 30 in UTC-4 local getters unless handled in UTC!' },
        { term: '`Intl` Reuse', explanation: 'Construct `Intl.DateTimeFormat` / `Intl.NumberFormat` ONCE outside loops for clean, fast multi-locale formatting.' },
      ],
      basicSyntax: {
        title: 'Cloning Dates Safely & Formatting With Intl',
        code: `const moneyFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", dateStyle: "medium" });
console.log(moneyFmt.format(125000), dateFmt.format(new Date("2026-05-01T00:00:00Z")));`,
        output: '"₹1,25,000.00" "May 1, 2026"',
        parts: [
          { token: 'timeZone: "UTC"', meaning: 'Prevents `"2026-05-01"` UTC timestamps from displaying as April 30 on western user clocks.' },
          { token: 'Intl.NumberFormat', meaning: 'Applies accurate regional comma grouping and currency placement automatically.' },
        ],
      },
      problemSolved:
        'Calendar widgets shifting off by one day across timezones, `addDays(today, 7)` silently mutating `today` everywhere in state, and hand-coded regex comma formatting breaking across currencies all vanish cleanly.',
      understanding: [
        'Separate **storing/transmitting time** from **displaying time**: store UTC epoch milliseconds (`Date.now()`) or full ISO-8601 strings with `Z` (`"2026-05-01T14:30:00.000Z"`), NEVER formatted local display strings! Whenever computing elapsed performance measurements rather than wall-clock calendar time, prefer monotonic `performance.now()` because NTP system-clock updates can adjust `Date.now()` slightly backward.',
        'When shifting dates cleanly, ALWAYS clone first (`const copy = new Date(date.getTime())`) before calling mutating setters (`setUTCDate(...)`). And prefer native **`Intl.NumberFormat`** / **`Intl.DateTimeFormat`** / **`Intl.RelativeTimeFormat`** rather than importing heavy legacy libraries just to render human dates or prices.',
      ],
      howItWorks: [
        '`Date` internally stores ONLY an IEEE-754 float counting milliseconds since `1970-01-01T00:00:00.000Z` (excluding leap seconds).',
        'Calling `.getDate()` converts into the user’s OS timezone; calling `.getUTCDate()` reads UTC calendar values consistently across every continent.',
      ],
      practicalExamples: [
        {
          title: 'Immutable Date Shift & Monotonic Duration Helper',
          level: 'practical',
          context: 'Calculate deadline dates without mutating caller inputs.',
          fileName: 'date-utils.js',
          code: `export function addDaysUtc(sourceDate, deltaDays) {
  const cloned = new Date(sourceDate.getTime());
  cloned.setUTCDate(cloned.getUTCDate() + deltaDays);
  return cloned;
}

const orig = new Date("2026-02-28T00:00:00Z");
const next = addDaysUtc(orig, 1);
console.log(orig.toISOString().slice(0, 10), next.toISOString().slice(0, 10));`,
          output: '"2026-02-28" "2026-03-01"',
          explanation: 'Cloning via `.getTime()` preserves caller immutability cleanly and rolls month boundaries in UTC.',
        },
      ],
      commonMistakes: [
        {
          title: 'Mutating an argument Date in place inside a date helper',
          brokenCode: `function tomorrow(d) { d.setDate(d.getDate() + 1); return d; } // Mutates caller's d!`,
          explanation: 'Variables passing `d` point to the same mutated `Date` instance afterward.',
          fix: 'Clone first: `const copy = new Date(d.getTime())`.',
        },
      ],
      whenToUse: [
        'Use `Intl` built-ins for currencies, numbers, relative text, and localized dates cleanly in zero bundle bytes.',
      ],
      whenToAvoid: [
        'Avoid `new Date("2026-05-01")` without tracking UTC midnight timezone implications when calling local `.getDate()`.',
      ],
      thingsWorthRemembering: [
        '`new Date(y, m, d)` expects **0-based** months (`0 = Jan`); ISO strings expect `01 = Jan`.',
        'Use `Date.now()` for Unix timestamps; use `performance.now()` for monotonic durations.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Intl (Internationalization API)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl',
          source: 'MDN',
          note: 'Covers DateTimeFormat, NumberFormat, and RelativeTimeFormat cleanly.',
        },
        {
          label: 'MDN: Date',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date',
          source: 'MDN',
          note: 'Explains UTC storage, 0-based months, and ISO parsing rules.',
        },
      ],
      relatedTopicIds: ['js-builtins/regex-fundamentals-and-pitfalls', 'js-dom/timers-raf-and-web-workers'],
    },
    questions: qFor('js-builtins/dates-intl-localization'),
  },

  {
    topicId: 'js-builtins/typed-arrays-buffers-intro',
    guide: {
      officialDefinition: {
        definition:
          '`ArrayBuffer` is a fixed-length raw binary byte buffer in ECMAScript that is read and mutated through TypedArray views (`Uint8Array`, `Uint8ClampedArray`, `Int32Array`, `Float64Array`) or heterogeneous `DataView` accessors.',
        simpleExplanation:
          'Regular JS `Array`s hold mixed values dynamically (`[1, "a", {}]`). When dealing with files, Canvas pixels, audio waves, network sockets, or Web Workers, JS gives you contiguous raw byte memory (`ArrayBuffer`) inspected through fast fixed-width views like **`Uint8Array`** and **`TextEncoder`**.',
        specOrigin: 'ecmascript',
        specNote: 'ECMA-262 `ArrayBuffer` & TypedArrays + WHATWG Encoding `TextEncoder`/`TextDecoder`.',
      },
      keyTerms: [
        { term: '`ArrayBuffer`', explanation: 'Raw unindexed block of bytes (`byteLength` fixed) storing no inherent numeric type until wrapped in a view.' },
        { term: '`Uint8Array` vs `Uint8ClampedArray`', explanation: '`Uint8Array` wraps `258 -> 2`; `Uint8ClampedArray` (used by HTML `<canvas>` pixels!) clamps `258 -> 255` and `-5 -> 0`.' },
        { term: '`.subarray()` vs `.slice()`', explanation: '`.subarray()` creates a **zero-copy shared window** over original bytes; `.slice()` copies bytes into a brand-new `ArrayBuffer`.' },
      ],
      basicSyntax: {
        title: 'Encoding Strings to UTF-8 Bytes & Inspecting Buffers',
        code: `const bytes = new TextEncoder().encode("Hi 🚀");
const back = new TextDecoder().decode(bytes);
const sub = bytes.subarray(0, 2); // Shared window, zero copy`,
        output: 'bytes.byteLength === 7 ("Hi " is 3 bytes + 🚀 is 4 UTF-8 bytes); back === "Hi 🚀"',
        parts: [
          { token: 'TextEncoder().encode', meaning: 'Converts Unicode strings cleanly into UTF-8 `Uint8Array` bytes (unlike Latin-1-limited `btoa()`).' },
          { token: '.subarray(start, end)', meaning: 'Views a slice of the SAME underlying `ArrayBuffer` with zero allocation overhead.' },
        ],
      },
      problemSolved:
        'Using dynamic JS arrays or legacy `btoa()` for binary files, cryptographic hashes, images, or binary frames wastes gigabytes of pointer memory and crashes on non-Latin Unicode characters like `"🚀"`.',
      understanding: [
        'Picture `ArrayBuffer` as an unmarked byte storage locker and TypedArrays as glass overlays determining chunk width. Wrapping an 8-byte `ArrayBuffer` in `new Uint8Array(buf)` exposes 8 slots (`0..255`), while wrapping the EXACT SAME `buf` in `new Int32Array(buf)` exposes 2 signed 32-bit integer slots sharing the same underlying bytes.',
        'Because `.subarray()` keeps pointing back at the parent buffer, modifying `sub[0] = 99` updates original `bytes[0]` immediately—whereas `.slice()` breaks aliasing cleanly by allocating new bytes. Moreover, `ArrayBuffer` implements the structured-clone **Transferable** interface cleanly so passing `[buf]` into `worker.postMessage(buf, [buf])` hands ownership to a background Web Worker in O(1) time without copying megabytes!',
      ],
      howItWorks: [
        'Engine allocates a single contiguous zeroed block of `byteLength` bytes off the boxed JS value heap.',
        'TypedArray element indexing reads/writes native integer/float values directly without type tagging.',
      ],
      practicalExamples: [
        {
          title: 'Measuring True UTF-8 Byte Length vs String UTF-16 .length',
          level: 'practical',
          context: 'Emojis have `.length === 2` in JS strings yet consume `4` UTF-8 bytes over HTTP/storage.',
          fileName: 'utf8-bytes.js',
          code: `export function utf8ByteSize(text) {
  return new TextEncoder().encode(String(text)).byteLength;
}

const msg = "🚀";
console.log(msg.length, utf8ByteSize(msg));`,
          output: '2 4',
          explanation: 'Never assume `str.length === byteSize`: non-ASCII characters take 2–4 UTF-8 bytes over APIs and databases.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using btoa() on strings containing Unicode or emojis',
          brokenCode: `btoa("Price ₹100"); // InvalidCharacterError!`,
          explanation: '`btoa()` expects characters <= `0xFF`, failing on emojis, rupees/euros, and accents.',
          fix: 'Encode to UTF-8 first with `new TextEncoder().encode(str)` before binary/Base64 encoding.',
        },
      ],
      whenToUse: [
        'Use `ArrayBuffer` / `Uint8Array` / `TextEncoder` when processing File uploads, Fetch streams, Web Audio/Canvas, crypto hashing (`crypto.subtle`), or binary Worker transfers.',
      ],
      whenToAvoid: [
        'Use plain JavaScript Arrays (`[]`) for ordinary mixed lists of UI items, strings, and objects.',
      ],
      thingsWorthRemembering: [
        '`ArrayBuffer` cannot be indexed directly; wrap it in a TypedArray (`Uint8Array`) or `DataView`.',
        '`.subarray()` shares the original buffer (zero copy); `.slice()` creates an independent buffer copy.',
      ],
      documentationLinks: [
        {
          label: 'MDN: JavaScript Typed Arrays',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays',
          source: 'MDN',
          note: 'Explains ArrayBuffer, views, DataView endianness, and TypedArray methods.',
        },
        {
          label: 'MDN: TextEncoder',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder',
          source: 'MDN',
          note: 'Official UTF-8 encoding reference for Uint8Array conversion.',
        },
      ],
      relatedTopicIds: ['js-types/string-transform-split', 'js-dom/timers-raf-and-web-workers'],
    },
    questions: qFor('js-builtins/typed-arrays-buffers-intro'),
  },
];
