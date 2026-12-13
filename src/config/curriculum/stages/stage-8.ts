import type { WeekDefinition } from '@/types/curriculum';

export const STAGE_8: WeekDefinition = {
  id: 'stage-8',
  number: 8,
  slug: 'stage-8',
  stageLabel: 'Stage 8',
  title: 'Stage 8: Browser DOM, Events, Storage, Network & Platform Built-Ins',
  subtitle:
    'Understand where ECMAScript ends and Host Web APIs begin: DOM trees, XSS-safe rendering, Capture/Bubble/Delegation, Storage & Cookies, `fetch`/CORS/JSON, URLs, RegExp, Dates/`Intl`, and Binary buffers.',
  status: 'available',
  modules: [
    {
      id: 'js-dom',
      code: 'Group 18',
      title: 'Browser DOM, Events, Storage, Timers & Workers',
      description:
        'Work safely with the WHATWG DOM tree, prevent XSS when rendering nodes, delegate clicks efficiently, understand Web Storage vs cookies, and keep UI frames smooth.',
      topics: [
        {
          id: 'js-dom/document-dom-tree-traversal',
          weekSlug: 'js-dom',
          moduleId: 'js-dom',
          slug: 'document-dom-tree-traversal',
          title: 'DOM Tree, `querySelector` & Live vs Static Node Collections',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'whatwg-web',
          prerequisites: ['js-objects/nested-methods-optional-chaining'],
          publicationStatus: 'available',
          concepts: ['WHATWG DOM Host API', 'querySelector vs querySelectorAll', 'Static NodeList vs Live HTMLCollection', 'Element vs Node Traversal'],
          shortProblem:
            'Indented HTML creates hidden `#text` whitespace nodes that crash `.firstChild.classList`, while iterating live `HTMLCollection`s while adding rows causes infinite loops.',
          internalMechanism:
            'Browser layout engines expose live Element trees via `document`; `querySelectorAll` returns a static `NodeList` snapshot while `.children`/`getElementsByClassName` return live updating `HTMLCollection`s.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Distinguish browser Host WHATWG DOM objects from core ECMAScript syntax.',
            'Choose element-only links (`children`, `closest`) and static snapshots cleanly.',
          ],
          thingsToNotice: [
            {
              title: '`querySelector()` returns `null` when nothing matches',
              detail: 'Always guard with `?.` or `if (!el) return;` before touching DOM properties.',
            },
          ],
          commonMistakes: [
            {
              title: 'Mutating matching nodes inside a live `HTMLCollection` loop',
              brokenCode: `const rows = document.getElementsByClassName("row"); for (let i = 0; i < rows.length; i++) list.append(rows[i].cloneNode(true));`,
              explanation: 'Live collections expand `.length` on every insert.',
              fix: 'Query once via static `document.querySelectorAll(".row")` or `[...rows]`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-dom/dom-creation-mutation-xss-safety',
          weekSlug: 'js-dom',
          moduleId: 'js-dom',
          slug: 'dom-creation-mutation-xss-safety',
          title: 'Creating DOM Nodes, `textContent` vs `innerHTML` & XSS Safety',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'whatwg-web',
          prerequisites: ['js-dom/document-dom-tree-traversal'],
          publicationStatus: 'available',
          concepts: ['createElement', 'textContent vs innerHTML', 'DocumentFragment Batching', 'XSS Escaping'],
          shortProblem:
            'Concatenating user strings into `.innerHTML` executes attacker scripts via `<img onerror=...>` XSS, while appending inside loops triggers repeated DOM mutations.',
          internalMechanism:
            '`.textContent` inserts plain text nodes completely bypassing the HTML parser; `DocumentFragment` buffers off-DOM element trees for single-call live attachment.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Prevent DOM-based XSS cleanly by avoiding `.innerHTML` on untrusted text.',
            'Batch multi-node insertion via `DocumentFragment` / `.replaceChildren()`.',
          ],
          thingsToNotice: [
            {
              title: 'Inserting an existing DOM node moves it instead of cloning',
              detail: 'Every node can sit under only one parent unless `.cloneNode(true)` is called.',
            },
          ],
          commonMistakes: [
            {
              title: 'Assigning untrusted API comments directly to `.innerHTML`',
              brokenCode: `card.innerHTML = "<p>" + comment.body + "</p>";`,
              explanation: 'Raw markup strings run inline event attributes like `<img onerror=...>`.',
              fix: 'Build `<p>` with `document.createElement` and set `.textContent = comment.body`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-dom/events-bubbling-capturing',
          weekSlug: 'js-dom',
          moduleId: 'js-dom',
          slug: 'events-bubbling-capturing',
          title: 'DOM Events: Capturing, Target, Bubbling & `target` vs `currentTarget`',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'whatwg-web',
          prerequisites: ['js-dom/document-dom-tree-traversal'],
          publicationStatus: 'available',
          concepts: ['Capture vs Target vs Bubble', 'target vs currentTarget', 'AbortSignal Cleanup', 'Non-Bubbling Events'],
          shortProblem:
            'Clicking an icon inside `<button>` makes `event.target` equal the `<span>` icon instead of `<button>`, and parent `focus` listeners miss inputs silently.',
          internalMechanism:
            'Events traverse top-down (Capture `{ capture: true }`), invoke Target, then rise bottom-up (Bubble), updating `event.currentTarget` at each ancestor.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Trace Capture, Target, and Bubble ordering accurately.',
            'Clean up listeners cleanly using named refs, `{ once: true }`, or `AbortController` `signal`.',
          ],
          thingsToNotice: [
            {
              title: '`focus` and `blur` do NOT bubble (use `focusin` / `focusout`)',
              detail: 'Save a controller `signal` whenever removing listeners across open/close panels.',
            },
          ],
          commonMistakes: [
            {
              title: 'Registering anonymous arrow handlers on `window` without cleanup',
              brokenCode: `window.addEventListener("resize", () => recalc());`,
              explanation: 'You lose the function reference needed by `removeEventListener`.',
              fix: 'Pass `{ signal: abortController.signal }` or save the named function.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-dom/event-delegation-and-defaults',
          weekSlug: 'js-dom',
          moduleId: 'js-dom',
          slug: 'event-delegation-and-defaults',
          title: 'Event Delegation, `closest()`, `preventDefault` & `stopPropagation`',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'whatwg-web',
          prerequisites: ['js-dom/events-bubbling-capturing'],
          publicationStatus: 'available',
          concepts: ['Event Delegation', 'closest() + contains()', 'preventDefault vs stopPropagation', 'Passive Listeners'],
          shortProblem:
            'Attaching per-row listeners misses newly added rows, `return false` fails to halt `<form>` submission, and careless `stopPropagation()` breaks page dropdown closers.',
          internalMechanism:
            'Delegated listeners catch bubbled events on one ancestor, resolve inner clicks up to `[data-action]` via `.closest()`, and guard containment cleanly.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Implement dynamic O(1) parent event delegation cleanly using `closest()` and `contains()`.',
            'Use `preventDefault()`, `{ passive: true }`, and `stopPropagation()` deliberately without side effects.',
          ],
          thingsToNotice: [
            {
              title: '`return false` inside `addEventListener` does NOTHING',
              detail: 'Always call `event.preventDefault()` explicitly to stop native form/link defaults.',
            },
          ],
          commonMistakes: [
            {
              title: 'Checking `event.target.matches(...)` instead of `.closest(...)`',
              brokenCode: `list.addEventListener("click", (e) => { if (e.target.dataset.del) remove(e.target.dataset.del); });`,
              explanation: 'Clicks landing on child `<svg>` or `<span>` icons inside the button fail.',
              fix: 'Match `const btn = e.target.closest("[data-del]"); if (!btn || !list.contains(btn)) return;`.',
            },
          ],
          challengeIds: ['ch-js-dom-delegation'],
        },
        {
          id: 'js-dom/web-storage-and-cookies-limits',
          weekSlug: 'js-dom',
          moduleId: 'js-dom',
          slug: 'web-storage-and-cookies-limits',
          title: '`localStorage`, `sessionStorage`, Cookies & Security Limits',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'whatwg-web',
          prerequisites: ['js-errors/built-in-errors-try-catch'],
          publicationStatus: 'available',
          concepts: ['localStorage vs sessionStorage', 'String Coercion Pitfall', 'QuotaExceededError & try/catch', 'HttpOnly Cookies'],
          shortProblem:
            'Storing boolean `false` in `localStorage` reads back truthy `"false"`, missing `try/catch` crashes on full/blocked storage, and placing secrets there exposes them to XSS.',
          internalMechanism:
            'Web Storage serializes synchronous per-origin string maps (~5 MB) exposed to all origin scripts; server `HttpOnly` cookies (~4 KB) ride automatically over HTTP while staying invisible to scripts.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Safely serialize/deserialize Web Storage values with explicit null checks and `try/catch`.',
            'Choose between `localStorage`, `sessionStorage`, and `HttpOnly` cookies safely.',
          ],
          thingsToNotice: [
            {
              title: '`window` `"storage"` event fires ONLY in OTHER same-origin tabs',
              detail: 'Always parse raw values inside `try/catch` to survive corrupt JSON or strict privacy modes.',
            },
          ],
          commonMistakes: [
            {
              title: 'Reading raw `localStorage.getItem` without `JSON.parse` or `try/catch`',
              brokenCode: `localStorage.setItem("enabled", false); if (localStorage.getItem("enabled")) enable();`,
              explanation: 'Non-empty string `"false"` evaluates truthy (`true`).',
              fix: 'Persist `JSON.stringify(...)` and verify `raw === null ? fallback : JSON.parse(raw)` inside `try/catch`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-dom/timers-raf-and-web-workers',
          weekSlug: 'js-dom',
          moduleId: 'js-dom',
          slug: 'timers-raf-and-web-workers',
          title: 'Timer Drift, `requestAnimationFrame`, Observers & Web Workers',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'browser-web-api',
          prerequisites: ['week-2/event-loop-queues', 'js-async/debounce-and-throttle'],
          publicationStatus: 'available',
          concepts: ['Minimum Delay Drift', 'requestAnimationFrame', 'IntersectionObserver', 'Web Worker Thread Offload'],
          shortProblem:
            '`setInterval` animations stutter across displays and freeze countdowns in hidden tabs, while heavy CPU loops stall scrolling because everything shares one main UI thread.',
          internalMechanism:
            'Timers guarantee only minimum delay before Task scheduling; `requestAnimationFrame` aligns with repaint vsync, `IntersectionObserver` runs off JS scroll events, and Web Workers isolate CPU loops onto OS threads without DOM access.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Select between `performance.now()` timestamps, recursive `setTimeout`, `requestAnimationFrame`, `IntersectionObserver`, and Web Workers cleanly.',
            'Understand Web Worker `postMessage` serialization boundaries and zero direct DOM access.',
          ],
          thingsToNotice: [
            {
              title: 'Always disconnect observers & terminate/clear timers on teardown',
              detail: 'Workers throw `ReferenceError` if accessing `window` or `document` directly.',
            },
          ],
          commonMistakes: [
            {
              title: 'Measuring countdown time by counting `setInterval(..., 1000)` ticks',
              brokenCode: `let sec = 60; setInterval(() => { sec -= 1; }, 1000);`,
              explanation: 'Background browser tabs pause/throttle timers, causing displayed counters to lose seconds.',
              fix: 'Compute remaining seconds against a saved `endTimestamp = Date.now() + 60000`.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
    {
      id: 'js-network',
      code: 'Group 19',
      title: 'Network, CORS, URLs, RegExp, Dates/Intl & Binary Buffers',
      description:
        'Fetch HTTP safely, diagnose CORS vs JSON serialization losses, build clean URLs, avoid stateful regex bugs, localize dates/currencies with `Intl`, and inspect UTF-8/binary `Uint8Array` views.',
      topics: [
        {
          id: 'js-network/fetch-requests-responses-status',
          weekSlug: 'js-network',
          moduleId: 'js-network',
          slug: 'fetch-requests-responses-status',
          title: '`fetch()`, HTTP Status Handling & Single-Use Response Streams',
          difficulty: 'beginner',
          skillTier: 'beginner',
          specOrigin: 'whatwg-web',
          prerequisites: ['js-async/async-await-and-traps'],
          publicationStatus: 'available',
          concepts: ['fetch Resolves on 404/500', 'res.ok Check', 'Two-Await Streaming', 'Single-Use Response Body'],
          shortProblem:
            '`fetch()` does NOT reject on `404` or `500` HTTP errors, reading `.text()` then `.json()` throws `Body already read`, and raw object bodies become `"[object Object]"`.',
          internalMechanism:
            '`fetch()` fulfills when HTTP headers arrive (exposing `res.ok`, `res.status`) and exposes `ReadableStream` bodies consumed once by `.json()`/`.text()`/`.blob()`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Enforce `if (!res.ok) throw ...` consistently on every HTTP fetch wrapper.',
            'Send JSON POST payloads safely and avoid double-reading response streams.',
          ],
          thingsToNotice: [
            {
              title: 'Always pair JSON `POST` bodies with `"Content-Type": "application/json"`',
              detail: 'Call `res.clone()` BEFORE reading if you genuinely need both raw text logging and JSON parsing.',
            },
          ],
          commonMistakes: [
            {
              title: 'Skipping `if (!res.ok)` inside `try/catch` around `fetch()`',
              brokenCode: `try { const d = await (await fetch("/api/item")).json(); } catch {}`,
              explanation: 'HTTP 404/500 resolves normally and passes server error objects through as normal data.',
              fix: 'Check `if (!res.ok) throw new Error(\`HTTP \${res.status}\`)` before calling `.json()`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-network/cors-json-serialization-pitfalls',
          weekSlug: 'js-network',
          moduleId: 'js-network',
          slug: 'cors-json-serialization-pitfalls',
          title: 'Same-Origin Policy, CORS Headers & JSON Serialization Pitfalls',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'host-comparison',
          prerequisites: ['js-network/fetch-requests-responses-status'],
          publicationStatus: 'available',
          concepts: ['Same-Origin Policy', 'CORS Preflight OPTIONS', 'JSON Lossy Types', 'BigInt JSON Crash'],
          shortProblem:
            'Cross-origin APIs that work in `curl` fail in browsers unless the SERVER returns CORS headers, while `JSON.stringify` drops `undefined`/functions, turns `Set` into `{}` and throws on `BigInt`.',
          internalMechanism:
            'Browsers gate cross-origin responses behind `Access-Control-Allow-Origin` and `OPTIONS` preflights; ECMAScript JSON converts valid subsets and accepts custom replacer functions.',
          labKind: null,
          estimatedMinutes: 11,
          learningObjectives: [
            'Explain why CORS is configured server-side (or via backend proxy), including `credentials: "include"` origin rules.',
            'Guard `JSON.parse` errors cleanly and convert `BigInt` / `Set` / `Map` safely.',
          ],
          thingsToNotice: [
            {
              title: '`Access-Control-Allow-Origin: *` is FORBIDDEN with `credentials: "include"`',
              detail: 'Use `replacer` functions in `JSON.stringify` when shipping `BigInt` decimal IDs.',
            },
          ],
          commonMistakes: [
            {
              title: 'Trying to silence CORS errors via `mode: "no-cors"` in client JS',
              brokenCode: `const res = await fetch(externalApi, { mode: "no-cors" }); const data = await res.json(); // Fails!`,
              explanation: '`no-cors` yields an opaque response hiding status codes and body bytes completely.',
              fix: 'Add CORS response headers on the target API or proxy requests via your own same-origin backend.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-network/urls-searchparams-formdata',
          weekSlug: 'js-network',
          moduleId: 'js-network',
          slug: 'urls-searchparams-formdata',
          title: '`URL`, `URLSearchParams` & `FormData` Multipart Uploads',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'whatwg-web',
          prerequisites: ['js-network/fetch-requests-responses-status'],
          publicationStatus: 'available',
          concepts: ['WHATWG URL Parsing', 'URLSearchParams Encoding', 'Open-Redirect Origin Verification', 'FormData Auto Boundary'],
          shortProblem:
            'Manual `"?q=" + val` breaks on `&` and `#`, raw `.startsWith("/")` redirect checks let `"//evil.com"` bypass login security, and manual `multipart/form-data` headers strip boundaries.',
          internalMechanism:
            'WHATWG `URL` normalizes protocol, host/origin, paths, and live encoded `searchParams`; Fetch computes unique multipart boundary headers automatically for `FormData`.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Construct query URLs and extract single/repeated params cleanly with `URL` and `URLSearchParams`.',
            'Validate safe redirect targets via `.origin`/`.protocol` checks and post `FormData` without overriding headers.',
          ],
          thingsToNotice: [
            {
              title: '`searchParams.get()` returns string or `null` (first match only)',
              detail: 'Use `.getAll(key)` when query parameters repeat like `?tag=a&tag=b`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Validating `?next=` redirect URLs with `.startsWith("/")`',
              brokenCode: `if (next.startsWith("/")) location.href = next; // "//evil.com" passes!`,
              explanation: 'Protocol-relative `"//evil.com"` navigates directly to an external phishing site.',
              fix: 'Parse `new URL(next, location.origin)` and enforce BOTH `http:/https:` protocol AND `parsed.origin === location.origin`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-builtins/regex-fundamentals-and-pitfalls',
          weekSlug: 'js-builtins',
          moduleId: 'js-network',
          slug: 'regex-fundamentals-and-pitfalls',
          title: 'Regular Expressions: Anchors, `/g` `lastIndex` Trap, `matchAll` & ReDoS',
          difficulty: 'intermediate',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/string-transform-split'],
          publicationStatus: 'available',
          concepts: ['^...$ Anchors', 'Stateful /g lastIndex Bug', 'matchAll + Named Groups', 'Catastrophic Backtracking ReDoS'],
          shortProblem:
            'Adding `/g` to a regex makes `.test()` alternate between `true` and `false`, unanchored patterns match random substrings, and nested quantifiers `(a+)+` hang JS threads.',
          internalMechanism:
            'ECMAScript NFA `RegExp` objects mutate `.lastIndex` under `/g` or `/y` flags and backtrack combinatorially on ambiguous nested loops.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Anchor format validators strictly (`^...$`) without `/g`.',
            'Extract captures cleanly with `.matchAll()` + `(?<name>...)` and escape dynamic user search text.',
          ],
          thingsToNotice: [
            {
              title: 'NEVER include `/g` on reusable validation patterns called with `.test()`',
              detail: 'Use `matchAll()` instead when iterating multiple matches.',
            },
          ],
          commonMistakes: [
            {
              title: 'Validating emails or PINs using `/g` flag with `.test()`',
              brokenCode: `const RE = /\\d{4}/g; RE.test("1234"); RE.test("1234"); // true then false!`,
              explanation: '`.lastIndex` advances past index 4, making the second identical call return `false`.',
              fix: 'Anchor statelessly: `/^\\d{4}$/`.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-builtins/dates-intl-localization',
          weekSlug: 'js-builtins',
          moduleId: 'js-network',
          slug: 'dates-intl-localization',
          title: 'Dates, UTC Pitfalls, Immutability & Formatting With `Intl`',
          difficulty: 'beginner',
          skillTier: 'easy',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/number-and-precision'],
          publicationStatus: 'available',
          concepts: ['0-Based Months', 'ISO Date-Only UTC Shift', 'Immutable Date Cloning', 'Intl Formatters & performance.now()'],
          shortProblem:
            '`new Date(2026, 1, 15)` builds February instead of January, `setDate()` mutates caller objects quietly, and `"2026-05-01"` prints April 30 in western timezones.',
          internalMechanism:
            '`Date` wraps UTC epoch milliseconds (`0 = Jan` in numeric constructors); `Intl` formats locale numbers/currencies/dates accurately, while monotonic `performance.now()` avoids system-clock skips.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Clone `Date` objects before mutating and distinguish UTC vs local timezone formatting cleanly.',
            'Format currencies and localized dates natively with reusable `Intl.NumberFormat` / `Intl.DateTimeFormat`.',
          ],
          thingsToNotice: [
            {
              title: 'Use `Date.now()` for Unix clocks, `performance.now()` for elapsed durations',
              detail: 'Date-only ISO strings (`"YYYY-MM-DD"`) parse as **UTC midnight**, NOT local midnight.',
            },
          ],
          commonMistakes: [
            {
              title: 'Mutating an incoming `Date` parameter directly via `.setDate()`',
              brokenCode: `function plus1Day(d) { d.setDate(d.getDate() + 1); return d; }`,
              explanation: 'All `set*` Date methods mutate in place, corrupting variables outside the function.',
              fix: 'Always clone `const copy = new Date(d.getTime())` before mutating.',
            },
          ],
          challengeIds: [],
        },
        {
          id: 'js-builtins/typed-arrays-buffers-intro',
          weekSlug: 'js-builtins',
          moduleId: 'js-network',
          slug: 'typed-arrays-buffers-intro',
          title: 'Binary Basics: `ArrayBuffer`, `Uint8Array`, `subarray()` & `TextEncoder`',
          difficulty: 'intermediate',
          skillTier: 'intermediate',
          specOrigin: 'ecmascript',
          prerequisites: ['js-types/string-transform-split', 'js-arrays/basics-indexing-mutability'],
          publicationStatus: 'available',
          concepts: ['ArrayBuffer vs TypedArray Views', 'Uint8Array vs Uint8ClampedArray', 'subarray() vs slice()', 'TextEncoder / TextDecoder UTF-8'],
          shortProblem:
            '`ArrayBuffer` cannot be indexed directly without a TypedArray view, `btoa()` throws on emojis/Unicode, and `subarray()` shares underlying bytes unlike `slice()`.',
          internalMechanism:
            '`ArrayBuffer` allocates contiguous unboxed bytes interpreted through numeric views (`Uint8Array`, `Int32Array`, `DataView`); `TextEncoder` writes exact multi-byte UTF-8 payloads cleanly.',
          labKind: null,
          estimatedMinutes: 10,
          learningObjectives: [
            'Separate backing `ArrayBuffer` memory from typed window views (`Uint8Array`, `Uint8ClampedArray`).',
            'Encode/decode full Unicode strings safely via `TextEncoder` / `TextDecoder` instead of `btoa`.',
          ],
          thingsToNotice: [
            {
              title: '`.subarray()` shares memory; `.slice()` copies bytes',
              detail: '`Uint8Array` wraps `258 -> 2`; Canvas `Uint8ClampedArray` clamps `258 -> 255`.',
            },
          ],
          commonMistakes: [
            {
              title: 'Measuring UTF-8 payload byte size using `str.length` or encoding Unicode with `btoa`',
              brokenCode: `btoa("₹100"); // InvalidCharacterError!`,
              explanation: '`str.length` counts UTF-16 code units while `btoa()` rejects non-Latin-1 code points.',
              fix: 'Encode with `new TextEncoder().encode(str)` cleanly.',
            },
          ],
          challengeIds: [],
        },
      ],
    },
  ],
};
