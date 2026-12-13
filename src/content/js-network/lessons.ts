import type { TopicContentBundle } from '@/content/types';
import { jsNetworkQuestions } from '@/content/js-network/questions';

const qFor = (topicId: string) =>
  jsNetworkQuestions.filter((q) => q.topicId === topicId);

export const JS_NETWORK_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-network/fetch-requests-responses-status',
    guide: {
      officialDefinition: {
        definition:
          'The WHATWG Fetch API (`fetch(resource, options)`) provides an asynchronous Promise-based host interface for HTTP requests that resolves with a `Response` stream once headers arrive and rejects ONLY on network/abort errors.',
        simpleExplanation:
          '`fetch()` talks over the network cleanly using Promises (`async/await`), wait-checking headers FIRST (`res.ok` / `res.status`) and streaming the body SECOND (`await res.json()`). Crucially, HTTP `404` or `500` replies do NOT jump to `catch` automatically—YOU must check `if (!res.ok)`!',
        specOrigin: 'whatwg-web',
        specNote: 'WHATWG Fetch Standard — Host Web API shared across modern Browsers AND Node.js >= 18 globals.',
      },
      keyTerms: [
        { term: '`response.ok`', explanation: '`true` strictly for HTTP status `200–299`; `false` for `404`, `401`, `500`, etc.—never skipped!' },
        { term: 'Two-Step `await`', explanation: 'First `await fetch(...)` waits for response **headers**; second `await res.json()` consumes the one-time **body stream**.' },
        { term: 'POST JSON Init', explanation: 'Requires BOTH `headers: { "Content-Type": "application/json" }` AND `body: JSON.stringify(data)`.' },
      ],
      basicSyntax: {
        title: 'Checked GET Request & JSON POST Request',
        code: `const res = await fetch("/api/items", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Study Fetch" }),
});
if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
const created = await res.json();`,
        output: 'Throws explicit HTTP status errors on 4xx/5xx; parses 2xx JSON payload cleanly.',
        parts: [
          { token: 'if (!res.ok)', meaning: 'Catches `400/401/404/500` server rejections cleanly instead of treating error JSON as valid app data.' },
          { token: 'await res.json()', meaning: 'Consumes `Response.body` stream once and runs `JSON.parse()` asynchronously.' },
        ],
      },
      problemSolved:
        'Unchecked `fetch()` silently treats HTTP 404/500 pages as "successful" promises, reading `res.text()` then `res.json()` crashes on a consumed stream, and forgetting `JSON.stringify` sends literal `"[object Object]"` to APIs.',
      understanding: [
        'Developers new to `fetch()` almost always hit the `404/500` surprise: `try { const r = await fetch("/bad"); ... } catch (err)` does NOT enter `catch` when the server replies `404 Not Found`! Because the TCP connection succeeded and an HTTP reply arrived, Fetch considers the request fulfilled (`r.ok === false`). You MUST write `if (!r.ok) throw new Error(...)`.',
        'Similarly, `res.body` is a single-pass stream: calling both `await res.text()` and `await res.json()` on the same `res` throws `"Body has already been read"`. If you need raw text before parsing (or want safer debugging on `502 Bad Gateway` HTML pages), read `const text = await res.text()` once and run `JSON.parse(text)` in `try/catch` (or `res.clone()` beforehand).',
      ],
      howItWorks: [
        'When `fetch(url, { signal })` runs, the host HTTP stack opens TLS/HTTP connection and resolves the Promise immediately as headers land—letting code cancel oversized downloads via `AbortController` or check `res.status` before streaming megabytes.',
        '`await res.json()` drains body stream bytes to completion and parses UTF-8 JSON asynchronously.',
      ],
      practicalExamples: [
        {
          title: 'Reusable Checked JSON Request Helper With Abort Timeout',
          level: 'engineering',
          context: 'Wrap every API call so timeouts, HTTP error codes, and bad error payloads normalize cleanly.',
          fileName: 'checked-fetch.js',
          code: `export async function requestJson(fetchImpl, url, init = {}) {
  const res = await fetchImpl(url, init);
  if (!res.ok) {
    throw new Error(\`Request failed with HTTP \${res.status}\`);
  }
  return res.json();
}

console.log(typeof requestJson);`,
          output: '"function"',
          explanation: 'Passing `fetchImpl` or delegating globally ensures 4xx/5xx responses fail loudly right at the network boundary.',
        },
      ],
      commonMistakes: [
        {
          title: 'Assuming fetch() jumps to catch() on HTTP 404 / 500',
          brokenCode: `const res = await fetch("/api/missing");
const user = await res.json(); // Silently parses { error: "Not found" } as user!`,
          explanation: 'HTTP error status codes resolve `fetch()` cleanly with `res.ok === false`.',
          fix: 'Always check `if (!res.ok) throw new Error(\`HTTP \${res.status}\`)` before reading `.json()`.',
        },
      ],
      whenToUse: [
        'Wrap `fetch()` with a project helper checking `res.ok`, timeouts (`AbortSignal.timeout` / `AbortController`), and content-type.',
      ],
      whenToAvoid: [
        'Avoid manually passing `Content-Type` when uploading `FormData`—and avoid ignoring `!res.ok`.',
      ],
      thingsWorthRemembering: [
        '`fetch()` ONLY rejects on network failure, blocked CORS, or `AbortController.abort()`—NEVER on 404 or 500.',
        'A `Response` body stream can be read ONCE (`text()`, `json()`, `blob()`, or `arrayBuffer()`).',
      ],
      documentationLinks: [
        {
          label: 'MDN: Using the Fetch API',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch',
          source: 'MDN',
          note: 'Covers checking response.ok, setting headers, streams, and cloning.',
        },
      ],
      relatedTopicIds: ['js-network/cors-json-serialization-pitfalls', 'week-2/abort-timeouts-concurrency-retries'],
    },
    questions: qFor('js-network/fetch-requests-responses-status'),
  },

  {
    topicId: 'js-network/cors-json-serialization-pitfalls',
    guide: {
      officialDefinition: {
        definition:
          'Cross-Origin Resource Sharing (CORS) is a WHATWG Fetch/HTTP security mechanism controlled by server response headers that restricts cross-origin scripts from reading responses; `JSON.stringify` / `JSON.parse` serialize the ECMAScript JSON subset (RFC 8259) safely across boundaries.',
        simpleExplanation:
          'Browsers stop websites from sneaking requests to other domains unless that remote API explicitly adds `Access-Control-Allow-Origin` headers. Meanwhile, sending JS objects as JSON quietly drops `undefined`/functions, converts `Date` to strings, and throws on `BigInt` or circular references.',
        specOrigin: 'host-comparison',
        specNote: 'Combines WHATWG Fetch Same-Origin/CORS rules (browser enforcement) with ECMAScript `JSON.parse`/`JSON.stringify`.',
      },
      keyTerms: [
        { term: 'Same-Origin (`scheme + host + port`)', explanation: '`http://localhost:3000` vs `http://localhost:4000` differ in port, making them **cross-origin**!' },
        { term: '`OPTIONS` Preflight', explanation: 'An automatic check browsers send before custom headers (`Authorization`, JSON `POST`/`DELETE`) asking the server what methods/headers are allowed.' },
        { term: 'JSON Lossy Serialization', explanation: 'Drops `{ key: undefined }` & methods, turns array `undefined` / `NaN` -> `null`, converts `Date` -> ISO string, and throws on `BigInt` / circular objects.' },
      ],
      basicSyntax: {
        title: 'Inspecting JSON Losses & Handling Safe Parsing',
        code: `const serialized = JSON.stringify({ id: 10n, created: new Date(0), skip: undefined }, (_k, v) =>
  typeof v === "bigint" ? v.toString() : v
);`,
        output: '\'{"id":"10","created":"1970-01-01T00:00:00.000Z"}\'',
        parts: [
          { token: 'typeof v === "bigint"', meaning: 'Prevents `TypeError: Do not know how to serialize a BigInt` cleanly.' },
          { token: 'skip: undefined', meaning: 'Silently dropped from output JSON keys.' },
        ],
      },
      problemSolved:
        'Frontend developers often waste hours altering client `fetch` headers trying to "fix CORS", or accidentally corrupt dates, BigInts, `Map`/`Set` (`"{}"`!), and `NaN` (`null`!) over JSON APIs.',
      understanding: [
        'Browsers enforce the **Same-Origin Policy** so a sketchy blog you visit in Tab 1 cannot invisibly `fetch("https://mail.example/inbox")` with your session cookies in Tab 2 and read your emails! Because CORS rules are enforced by the browser on behalf of the target server, client JavaScript CANNOT turn CORS off (`mode: "no-cors"` hides the body completely!). Only the destination API server returning `Access-Control-Allow-Origin`—or proxying requests through your own backend server—grants readable cross-origin access.',
        'Note also that JSON does NOT preserve every JavaScript type: `new Set([1, 2])` serializes to empty `"{}"`, `new Date()` comes back as a plain string after `JSON.parse`, and `502 Bad Gateway` HTML pages crash raw `JSON.parse` unless caught.',
      ],
      howItWorks: [
        'For "non-simple" requests (`PUT`/`DELETE`, JSON `Content-Type`, custom headers), browsers first emit an `OPTIONS` preflight HTTP request inspecting `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`, and exact allowed origin.',
        'If sending cookies (`credentials: "include"`), servers MUST send the exact origin string—browsers strictly reject wildcard `Access-Control-Allow-Origin: *` alongside credentials.',
      ],
      practicalExamples: [
        {
          title: 'Defensive JSON Response Reader & BigInt Replacer',
          level: 'practical',
          context: 'Prevent uncaught `SyntaxError` on unexpected non-JSON server error strings.',
          fileName: 'safe-json.js',
          code: `export function tryParseJson(text) {
  if (typeof text !== "string" || !text.trim()) {
    return { ok: false, error: "Empty body" };
  }
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

console.log(tryParseJson('{"ok":true}'), tryParseJson("<html>502</html>").ok);`,
          output: '{ ok: true, data: { ok: true } } false',
          explanation: 'Wrapping `JSON.parse` cleanly isolates bad proxy error pages without crashing caller control flow.',
        },
      ],
      commonMistakes: [
        {
          title: 'Sending Map/Set directly to JSON.stringify expecting arrays',
          brokenCode: `JSON.stringify({ tags: new Set(["js", "dom"]) }); // '{"tags":{}}' !!`,
          explanation: '`Set` and `Map` have no enumerable own keys, so JSON writes `{}` unless converted with `[...set]` / `Object.fromEntries(map)`.',
          fix: 'Convert `{ tags: Array.from(tags) }` before serializing.',
        },
      ],
      whenToUse: [
        'Configure CORS headers on backend servers (or use same-origin proxy endpoints) and convert `Set`/`Map`/`BigInt`/`Date` explicitly during serialization.',
      ],
      whenToAvoid: [
        'Avoid setting `mode: "no-cors"` expecting to inspect JSON—`no-cors` strips JS access to status and body (`opaque` response).',
      ],
      thingsWorthRemembering: [
        'Origin = `protocol + hostname + port`; CORS headers are controlled by the **server**, never bypassed by browser client code.',
        '`JSON.stringify` drops object `undefined` & functions, converts `NaN`/`Infinity` -> `null`, and throws on `BigInt` or cycles.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Cross-Origin Resource Sharing (CORS)',
          url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS',
          source: 'MDN',
          note: 'Explains simple vs preflight OPTIONS requests and credentialed wildcard rules.',
        },
        {
          label: 'MDN: JSON.stringify()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify',
          source: 'MDN',
          note: 'Full serialization rules for undefined, symbols, BigInt, toJSON, and replacers.',
        },
      ],
      relatedTopicIds: ['js-network/fetch-requests-responses-status', 'js-network/urls-searchparams-formdata'],
    },
    questions: qFor('js-network/cors-json-serialization-pitfalls'),
  },

  {
    topicId: 'js-network/urls-searchparams-formdata',
    guide: {
      officialDefinition: {
        definition:
          '`URL`, `URLSearchParams`, and `FormData` are WHATWG standard interfaces available in both Browsers and Node.js for structured URL parsing/encoding, query-string manipulation, and multipart/form-data payload encoding.',
        simpleExplanation:
          'Building `?q=` URLs via string `+` breaks as soon as a user types `&`, `?`, `#`, or spaces. Using `new URL()` and `url.searchParams.set()` automatically escapes tricky characters cleanly and validates origins against open-redirect bugs.',
        specOrigin: 'whatwg-web',
        specNote: 'WHATWG URL Living Standard & Fetch/XHR `FormData` — standard across Browsers and modern Node.js.',
      },
      keyTerms: [
        { term: '`new URL(input, base)`', explanation: 'Parses `.origin`, `.protocol`, `.pathname`, `.searchParams`, and `.hash` safely without manual `.split()` parsing.' },
        { term: '`URLSearchParams`', explanation: 'Manages query keys safely with `.get()`, `.getAll()`, `.set()`, `.append()`, `.delete()`, and automatic percent-encoding.' },
        { term: '`FormData`', explanation: 'Collects `<form>` inputs and binary `File`/`Blob` fields; let `fetch()` set the `Content-Type` multipart boundary header automatically!' },
      ],
      basicSyntax: {
        title: 'Constructing Search URLs Cleanly',
        code: `const endpoint = new URL("/products", "https://shop.example");
endpoint.searchParams.set("q", "mouse & keyboard");
endpoint.searchParams.set("page", "2");
console.log(endpoint.toString());`,
        output: '"https://shop.example/products?q=mouse+%26+keyboard&page=2"',
        parts: [
          { token: 'new URL(path, base)', meaning: 'Combines base + path safely and guarantees valid normalized origin parsing.' },
          { token: 'searchParams.set(k, v)', meaning: 'Replaces any previous `k` cleanly and auto-encodes `&`, spaces, `#`, `?`.' },
        ],
      },
      problemSolved:
        'Manual URL string splitting breaks on `?` inside hashes, corrupts `&` inside search queries, drops multi-value `?tag=a&tag=b` parameters, and exposes login redirects (`?next=//evil.com` or `javascript:alert(1)`) unless normalized via `new URL()`.',
      understanding: [
        'Check three common traps with URLs and forms: first, `params.get("k")` returns a **string** (or `null` when absent), NEVER a number or boolean (`params.get("page") === "2"`), and `.get()` returns ONLY the first repeated key (use `.getAll("tag")` for arrays!).',
        'Second, never validate safe redirect URLs with naive string rules like `target.startsWith("/")` because browsers treat `"//evil.com"` as a protocol-relative external redirect! Parsing `new URL(target, appOrigin)` and verifying BOTH `https:/http:` protocol AND `parsed.origin === base.origin` prevents open redirects and `javascript:` XSS cleanly. Third, when uploading `FormData`, NEVER hardcode `Content-Type: multipart/form-data` manually or you strip the browser’s `boundary=...` delimiter.',
      ],
      howItWorks: [
        'WHATWG `URL` parser normalizes dot-segments (`/../`), resolves protocol-relative `//host`, isolates `.origin`, and attaches a live `.searchParams` wrapper synchronized with `.search`.',
        'Mutating `url.searchParams.set(...)` updates `url.toString()` automatically.',
      ],
      practicalExamples: [
        {
          title: 'Safe Origin-Verified Redirect Helper',
          level: 'engineering',
          context: 'Allow safe internal `?next=/path` redirects while blocking `//evil.com` and `javascript:`.',
          fileName: 'safe-redirect.js',
          code: `export function sanitizeNextUrl(raw, originUrl) {
  try {
    const base = new URL(originUrl);
    const parsed = new URL(String(raw ?? "/"), base);
    if (
      (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
      parsed.origin !== base.origin
    ) {
      return "/";
    }
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return "/";
  }
}

console.log(sanitizeNextUrl("//evil.com", "https://app.test"), sanitizeNextUrl("/profile?tab=1", "https://app.test"));`,
          output: '"/" "/profile?tab=1"',
          explanation: 'Using the built-in URL parser beats regex or `.startsWith("/")` heuristics for security checks.',
        },
      ],
      commonMistakes: [
        {
          title: 'Adding manual Content-Type: multipart/form-data when posting FormData',
          brokenCode: `fetch("/upload", { method: "POST", headers: { "Content-Type": "multipart/form-data" }, body: formData });`,
          explanation: 'Omitting the `; boundary=...` token breaks server multipart body parsing.',
          fix: 'Remove `"Content-Type"` from `headers` when `body` is `FormData`.',
        },
      ],
      whenToUse: [
        'Use `URL` + `URLSearchParams` whenever parsing query flags, building filtered GET links, or checking redirect origins.',
        'Use `FormData` when submitting HTML `<form>` inputs or binary `File`/`Blob` uploads.',
      ],
      whenToAvoid: [
        'Never split query parameters with `location.href.split("?")[1].split("&")` — special characters inside values silently break it.',
      ],
      thingsWorthRemembering: [
        '`searchParams.get()` returns string or `null` (first match); use `.getAll()` for multi-value keys.',
        'Never hardcode `Content-Type` on `FormData` requests; never validate redirects with raw `.startsWith("/")`.',
      ],
      documentationLinks: [
        {
          label: 'MDN: URLSearchParams',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams',
          source: 'MDN',
          note: 'Covers get, getAll, set, append, entries, and encoding rules.',
        },
        {
          label: 'MDN: Using FormData Objects',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API/Using_FormData_Objects',
          source: 'MDN',
          note: 'Details building multipart form payloads cleanly.',
        },
      ],
      relatedTopicIds: ['js-network/fetch-requests-responses-status', 'js-builtins/regex-fundamentals-and-pitfalls'],
    },
    questions: qFor('js-network/urls-searchparams-formdata'),
  },
];
