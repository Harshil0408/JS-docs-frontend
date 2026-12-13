import type { PracticeQuestion } from '@/content/types';

export const jsNetworkQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-network/fetch-requests-responses-status (5 questions)
  // =========================================================================
  {
    id: 'net-fetch-q1',
    topicId: 'js-network/fetch-requests-responses-status',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'fetch-does-not-reject-on-404-500',
    learningObjective: 'Know why HTTP 404/500 responses resolve the `fetch()` Promise and require checking `response.ok`.',
    prompt:
      'Your server responds with HTTP status `404 Not Found` (or `500 Internal Server Error`) cleanly over TCP. What happens to `try { const res = await fetch(url); } catch (err) { ... }`?',
    options: [
      '`fetch()` **RESOLVES** normally with `res.ok === false` and `res.status === 404` (`catch` does NOT run unless you check `if (!res.ok) throw ...`)',
      '`fetch()` automatically rejects directly into `catch` on any 4xx or 5xx status',
      '`res.json()` automatically throws `"HTTP 404"` before parsing body bytes',
      'HTTP 404 drops the socket and causes an immediate `AbortError`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Under the WHATWG Fetch standard, `fetch()` ONLY rejects on **network/DNS/CORS/abort failures** — an HTTP 404 or 500 is still a valid server HTTP response, so `res.ok` (`status >= 200 && status <= 299`) MUST be checked explicitly!',
      'This is the #1 `fetch` surprise: 4xx/5xx responses fulfill cleanly with `res.ok === false`!',
      'Many APIs return valid JSON `{ error: "Not found" }` on 404, so `res.json()` parses fine if you skip checking `res.ok`!',
      '`AbortError` happens ONLY via `AbortController.abort()`.',
    ],
    explanation:
      'Always wrap `fetch()` in a tiny helper that inspects `if (!res.ok) throw new Error(\`HTTP \${res.status}\`)` BEFORE assuming valid success data.',
    hints: ['Does receiving a complete HTTP `404` reply from the server count as a "network failure"?'],
    lessonSectionHint: 'Why fetch() Fulfils on HTTP 404 & 500',
  },
  {
    id: 'net-fetch-q2',
    topicId: 'js-network/fetch-requests-responses-status',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'response-body-stream-read-once',
    learningObjective: 'Understand why reading `res.json()` twice throws `Body already used` because streams consume once.',
    prompt:
      'Why does calling `await res.text()` to log a server reply and then immediately calling `await res.json()` on the SAME `res` object throw `TypeError: Body has already been read`?',
    options: [
      'A Fetch `Response.body` is a single-use `ReadableStream` consumed once on first read (call `res.clone()` beforehand or parse text once cleanly)',
      'Calling `.text()` deletes the `Content-Type` response header',
      '`Response` objects only store status codes, never bodies',
      'Only `POST` requests allow reading `res.json()` once',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Streams move forward without keeping extra copies in RAM — to inspect raw text AND parse JSON, read `const text = await res.text(); JSON.parse(text);` (inside `try/catch`) or `res.clone()`.',
      'Headers stay readable (`res.headers.get(...)`) cleanly even after consuming the body stream.',
      'Body bytes stream once through `res.json()` / `res.text()` / `res.blob()`.',
      'Applies equally to GET, POST, PUT, and DELETE responses.',
    ],
    explanation:
      'Read the response stream once: check `res.ok` first, check `res.headers.get("content-type")`, or read `await res.text()` then safely `JSON.parse(raw)`.',
    hints: ['What kind of one-way object is `response.body`?'],
    lessonSectionHint: 'Response Body Streams Are Single-Use',
  },
  {
    id: 'net-fetch-q3',
    topicId: 'js-network/fetch-requests-responses-status',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'build-safe-fetch-json-wrapper',
    learningObjective: 'Implement a production `fetchJson(fetchFn, url)` wrapper enforcing `res.ok`, parsing cleanly, and reporting HTTP status.',
    prompt:
      'Write `async function safeFetchJson(fetchFn, url)`: call `const res = await fetchFn(url);`, if `!res.ok` throw `new Error("HTTP " + res.status)`, otherwise return `await res.json()`.',
    starterCode: `async function safeFetchJson(fetchFn, url) {
  // Fetch url, enforce res.ok, and return parsed JSON cleanly
}`,
    requirements: [
      'If `res.ok` is falsy, throw an `Error` whose `.message` contains `"HTTP " + res.status`.',
      'On `res.ok === true`, return the resolved result of `await res.json()`.',
    ],
    examples: [
      { input: 'res = { ok: false, status: 503 }', output: 'Rejects with Error("HTTP 503")' },
      { input: 'res = { ok: true, status: 200, json: async () => ({ id: 1 }) }', output: 'Resolves { id: 1 }' },
    ],
    hints: [
      'After `const res = await fetchFn(url);`, check `if (!res.ok) throw new Error(\`HTTP \${res.status}\`); return res.json();`.',
    ],
    testCases: [
      {
        id: 'tc-net-safe-fetch-ok',
        description: 'Returns parsed JSON on 2xx and rejects with status on HTTP errors',
        assertionCode: `
const okData = await safeFetchJson(async () => ({ ok: true, status: 200, async json() { return { count: 7 }; } }), "/api");
if (okData.count !== 7) throw new Error("Failed reading JSON");
let errMsg = "";
try {
  await safeFetchJson(async () => ({ ok: false, status: 404, async json() { return {}; } }), "/missing");
} catch (e) {
  errMsg = e.message;
}
if (!errMsg.includes("404")) throw new Error("Expected Error mentioning 404, got: " + errMsg);`,
      },
    ],
    referenceSolution: `async function safeFetchJson(fetchFn, url) {
  const res = await fetchFn(url);
  if (!res.ok) {
    throw new Error(\`HTTP \${res.status}\`);
  }
  return await res.json();
}`,
    solutionWalkthrough: [
      'Wait for the `fetchFn(url)` response headers first.',
      'Check `res.ok` (true strictly for 200–299) and throw explicit `Error(\`HTTP \${res.status}\`)` before calling `res.json()`.',
    ],
    explanation:
      'Every production app wraps raw `fetch` with a checked helper so HTTP 4xx/5xx error pages don’t silently crash inside `res.json()` as cryptic syntax errors.',
    lessonSectionHint: 'Building a Checked fetch Wrapper',
  },
  {
    id: 'net-fetch-q4',
    topicId: 'js-network/fetch-requests-responses-status',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'json-post-missing-headers-stringify',
    learningObjective: 'Fix a POST JSON call missing `Content-Type: application/json` and `JSON.stringify(payload)`.',
    prompt:
      'This POST helper sends raw object `[object Object]` to the backend without `Content-Type` header! Fix `buildPostRequestInit(payload)` so it returns `{ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }`.',
    codeSnippet: `function buildPostRequestInit(payload) {
  return {
    method: "POST",
    body: payload,
  };
}`,
    starterCode: `function buildPostRequestInit(payload) {
  return {
    method: "POST",
    body: payload,
  };
}`,
    requirements: [
      'Include `headers: { "Content-Type": "application/json" }`.',
      'Serialize `body` via `JSON.stringify(payload)`.',
    ],
    examples: [
      { input: 'buildPostRequestInit({ name: "Ada" })', output: '{ method: "POST", headers: { "Content-Type": "application/json" }, body: \'{"name":"Ada"}\' }' },
    ],
    hints: ['Set both `headers: { "Content-Type": "application/json" }` and `body: JSON.stringify(payload)`.'],
    testCases: [
      {
        id: 'tc-net-post-json',
        description: 'Sets Content-Type JSON header and serializes body string',
        assertionCode: `
const init = buildPostRequestInit({ ok: true });
if (init.method !== "POST" || init.headers?.["Content-Type"] !== "application/json" || init.body !== '{"ok":true}') {
  throw new Error("Invalid fetch init: " + JSON.stringify(init));
}`,
      },
    ],
    referenceSolution: `function buildPostRequestInit(payload) {
  return {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  };
}`,
    solutionWalkthrough: [
      'Explicitly tell the backend how to parse request bytes via `"Content-Type": "application/json"`.',
      'Pass serialized string `JSON.stringify(payload)` instead of passing a raw JS object (which coerces to `"[object Object]"`).',
    ],
    explanation:
      'Passing a raw JS object directly into `fetch(..., { body: obj })` stringifies to `"[object Object]"` — always `JSON.stringify(obj)` alongside `Content-Type: application/json` (except for `FormData`, where the browser sets multipart headers automatically!).',
    lessonSectionHint: 'Sending JSON Payloads With POST',
  },
  {
    id: 'net-fetch-q5',
    topicId: 'js-network/fetch-requests-responses-status',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'two-step-await-headers-then-body',
    learningObjective: 'Understand why `fetch()` requires two awaits: response headers first, body stream second.',
    prompt: 'Why does `fetch(url)` resolve BEFORE the full 5 MB JSON body finishes downloading?',
    options: [
      '`fetch()` resolves as soon as HTTP **status + headers** arrive so you can inspect `res.status` / headers or stream chunks cleanly; `await res.json()` waits for the **body** stream to finish arriving',
      '`fetch()` caches all responses in `localStorage` automatically',
      'Headers and bodies arrive on separate unrelated days',
      'First `await` sends the request; second `await` converts HTTP to HTTPS',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Two-step awaiting allows inspecting `res.status`, `res.headers.get("content-type")`, or aborting massive unexpected downloads BEFORE reading megabytes into RAM!',
      '`fetch()` never writes responses into `localStorage`.',
      'Headers arrive immediately at the start of the HTTP response stream; body bytes stream immediately after.',
      'HTTPS happens inside TLS handshake before headers return.',
    ],
    explanation:
      'Because `res.json()` also parses asynchronously, `AbortController` `signal` covers BOTH waiting for headers AND streaming the response body.',
    hints: ['What arrives first on an HTTP TCP response: headers or the entire file payload?'],
    lessonSectionHint: 'Two-Await Streaming Lifecycle',
  },

  // =========================================================================
  // 2. js-network/cors-json-serialization-pitfalls (5 questions)
  // =========================================================================
  {
    id: 'net-cors-q1',
    topicId: 'js-network/cors-json-serialization-pitfalls',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'cors-is-browser-enforced-server-opted-in',
    learningObjective: 'Understand Same-Origin Policy & CORS accurately: browsers enforce it; API servers must configure `Access-Control-Allow-Origin`.',
    prompt:
      'Your frontend at `https://app.example` calls `https://api.partner.dev/items`, works in `curl` / Postman, yet fails in the browser console with a CORS error. Why?',
    options: [
      'Browsers enforce the **Same-Origin Policy** (`scheme + host + port`): cross-origin responses must include server-returned `Access-Control-Allow-Origin` headers permitting your frontend origin (never fixable by client JS headers alone!)',
      'Your browser `fetch` call forgot `mode: "cors-bypass"` inside client JavaScript',
      '`curl` sends secret browser cookies that unlock APIs automatically',
      'Changing `Content-Type` to `text/html` disables browser CORS enforcement',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'CORS (`Cross-Origin Resource Sharing`) protects logged-in users from malicious sites reading private third-party responses — ONLY the destination server (or your own same-origin server proxy!) can grant permission via `Access-Control-Allow-Origin`.',
      'Client JS cannot bypass Same-Origin Policy (`mode: "no-cors"` yields an unreadable `opaque` response with `status: 0`!).',
      '`curl` has NO logged-in browser cookie jar and doesn’t enforce Same-Origin Policy.',
      'Changing `Content-Type` cannot bypass CORS (and non-simple headers even trigger an `OPTIONS` preflight!).',
    ],
    explanation:
      'If `curl` works while browser `fetch` throws a CORS error, configure allowed origins on the API server (`Access-Control-Allow-Origin`, `OPTIONS` preflight handling) or proxy requests through your own backend.',
    hints: ['Which side controls whether another origin may read responses: client `fetch()` options or server response headers?'],
    lessonSectionHint: 'Same-Origin Policy & CORS Headers',
  },
  {
    id: 'net-cors-q2',
    topicId: 'js-network/cors-json-serialization-pitfalls',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'json-drops-undefined-fn-turns-date-to-string',
    learningObjective: 'Predict exact `JSON.stringify` losses (`undefined` properties dropped, functions omitted, `Date` -> ISO string, `NaN` -> `null`).',
    prompt: 'What exact string does `JSON.stringify` produce on this JS object?',
    codeSnippet: `const payload = {
  id: 1,
  note: undefined,
  run: () => 42,
  score: NaN,
  items: [1, undefined, 3],
};
console.log(JSON.stringify(payload));`,
    options: [
      '{"id":1,"score":null,"items":[1,null,3]}',
      '{"id":1,"note":undefined,"score":NaN,"items":[1,undefined,3]}',
      '{"id":1,"score":0,"items":[1,3]}',
      'Throws TypeError on undefined property',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`JSON.stringify` **drops** `undefined` and function keys on objects cleanly, turns array `undefined` slots into `null` (preserving indices!), and coerces `NaN`/`Infinity` to `null`!',
      'Valid JSON format has NO `undefined` or `NaN` tokens!',
      'Array indices never collapse — `undefined` in an array becomes `null` (`[1, null, 3]`).',
      '`BigInt` and circular references throw `TypeError`; `undefined` and functions are silently skipped.',
    ],
    executionSequence: [
      '`note: undefined` & `run: fn` omitted from object keys.',
      '`score: NaN` serialized as `null`.',
      'Array slot `items[1]` serialized as `null`.',
    ],
    explanation:
      'JSON is a plain-text data format supporting ONLY strings, finite numbers, booleans, `null`, arrays, and plain objects—NEVER `undefined`, `BigInt`, `Map`, `Set`, `RegExp`, functions, or live `Date` instances (`Date` turns into an ISO string!).',
    hints: ['Check what JSON does to object keys with `undefined`, `NaN`, and array `undefined` items.'],
    lessonSectionHint: 'What JSON.stringify Silently Alters or Drops',
  },
  {
    id: 'net-cors-q3',
    topicId: 'js-network/cors-json-serialization-pitfalls',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'cors-preflight-and-credentials-wildcard-rule',
    learningObjective: 'Know why `OPTIONS` preflight fires and why `credentials: "include"` forbids `Access-Control-Allow-Origin: *`.',
    prompt:
      'Your app sends `fetch(url, { method: "DELETE", headers: { Authorization: "Bearer ..." }, credentials: "include" })`. Which two CORS server constraints apply?',
    options: [
      'Custom headers/`DELETE` trigger an automatic `OPTIONS` preflight check, AND with `credentials: "include"` the server MUST echo an explicit exact origin (NOT `*`) alongside `Access-Control-Allow-Credentials: true`',
      '`credentials: "include"` works with `Access-Control-Allow-Origin: *` wildcard cleanly',
      '`OPTIONS` preflight only happens for GET requests',
      'JSON bodies require disabling HTTPS',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Sending cookies/credentials cannot be combined with wildcard `Access-Control-Allow-Origin: *` per Fetch/CORS spec; the server must return the exact allowed origin plus `Access-Control-Allow-Credentials: true` and handle `OPTIONS` preflight `Access-Control-Allow-Methods` / `Access-Control-Allow-Headers`.',
      'Wildcard `*` is rejected by browsers whenever `credentials: "include"` is sent!',
      'Simple GET requests skip preflight unless custom headers (`Authorization`, `Content-Type: application/json`) trigger it.',
      'Credentials security favors HTTPS cleanly (`Secure`).',
    ],
    explanation:
      'Knowing why `OPTIONS` preflight appears and why `Allow-Origin: *` fails with cookies solves 90% of browser CORS debugging fast.',
    hints: ['Can a server combine `Access-Control-Allow-Credentials: true` with wildcard `*`?'],
    lessonSectionHint: 'Preflight OPTIONS & Credentialed CORS Rules',
  },
  {
    id: 'net-cors-q4',
    topicId: 'js-network/cors-json-serialization-pitfalls',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'safe-json-parse-helper',
    learningObjective: 'Parse JSON strings safely into `{ ok: true, data }` vs `{ ok: false, error }` without throwing uncaught `SyntaxError`.',
    prompt:
      'Write `safeParseJson(rawText)`: if `typeof rawText !== "string"` or `rawText.trim() === ""`, return `{ ok: false, error: "Empty or non-string input" }`; otherwise run `JSON.parse(rawText)` in `try/catch`, returning `{ ok: true, data }` on success or `{ ok: false, error: err.message }` on `SyntaxError`.',
    starterCode: `function safeParseJson(rawText) {
  // Parse cleanly without throwing SyntaxError on bad server/user strings
}`,
    requirements: [
      'Return `{ ok: true, data }` for valid JSON (including `false`, `0`, `null`, `"hi"`!).',
      'Return `{ ok: false, error }` cleanly on empty, non-string, or invalid HTML strings like `"<html>502</html>"`.',
    ],
    examples: [
      { input: 'safeParseJson(\'{"ok":true}\')', output: '{ ok: true, data: { ok: true } }' },
      { input: 'safeParseJson("<html>502</html>")', output: '{ ok: false, error: "..." }' },
    ],
    hints: [
      'Check `if (typeof rawText !== "string" || rawText.trim() === "")` first before `try { return { ok: true, data: JSON.parse(rawText) }; }`.',
    ],
    testCases: [
      {
        id: 'tc-net-safe-json-parse',
        description: 'Parses valid JSON cleanly and catches 502 HTML/corrupt payloads gracefully',
        assertionCode: `
const ok = safeParseJson("false");
if (!ok.ok || ok.data !== false) throw new Error("Failed valid JSON false");
const badHtml = safeParseJson("<html>502 Bad Gateway</html>");
if (badHtml.ok !== false || typeof badHtml.error !== "string") throw new Error("Failed catching HTML payload");
const empty = safeParseJson("   ");
if (empty.ok !== false) throw new Error("Empty whitespace string should return ok: false");`,
      },
    ],
    referenceSolution: `function safeParseJson(rawText) {
  if (typeof rawText !== "string" || rawText.trim() === "") {
    return { ok: false, error: "Empty or non-string input" };
  }
  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}`,
    solutionWalkthrough: [
      'Guard empty/non-string inputs explicitly so `JSON.parse("")` or `undefined` produces an understandable message.',
      'Wrap `JSON.parse` cleanly so unexpected HTML error pages never crash upstream logic.',
    ],
    explanation:
      'Gateways returning `502 Bad Gateway` HTML pages often break raw `res.json()` calls—wrapping JSON parsing protects callers cleanly.',
    lessonSectionHint: 'Handling Corrupt & HTML Payloads Safely',
  },
  {
    id: 'net-cors-q5',
    topicId: 'js-network/cors-json-serialization-pitfalls',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'bigint-json-stringify-fix',
    learningObjective: 'Handle `BigInt` or circular values before `JSON.stringify` throws `TypeError: Do not know how to serialize a BigInt`.',
    prompt:
      'Passing `{ orderId: 9007199254740995n, total: 50 }` straight into `JSON.stringify` crashes (`Do not know how to serialize a BigInt`)! Fix `serializeOrderPayload(order)` using a `JSON.stringify` replacer function `(key, val) => (typeof val === "bigint" ? val.toString() : val)`.',
    codeSnippet: `function serializeOrderPayload(order) {
  return JSON.stringify(order);
}`,
    starterCode: `function serializeOrderPayload(order) {
  return JSON.stringify(order);
}`,
    requirements: [
      'Convert any `bigint` property values to decimal strings cleanly via `JSON.stringify(order, replacer)`.',
      'Leave numbers, strings, booleans, null, arrays, and nested objects untouched.',
    ],
    examples: [
      { input: 'serializeOrderPayload({ id: 9007199254740995n, total: 10 })', output: '\'{"id":"9007199254740995","total":10}\'' },
    ],
    hints: ['Pass `(key, val) => (typeof val === "bigint" ? val.toString() : val)` as 2nd argument to `JSON.stringify`.'],
    testCases: [
      {
        id: 'tc-net-bigint-replacer',
        description: 'Serializes BigInt safely as decimal strings without precision loss or crash',
        assertionCode: `
const out = serializeOrderPayload({ id: 9007199254740995n, ok: true });
if (out !== '{"id":"9007199254740995","ok":true}') {
  throw new Error("Expected stringified BigInt JSON, got: " + out);
}`,
      },
    ],
    referenceSolution: `function serializeOrderPayload(order) {
  return JSON.stringify(order, (_key, val) =>
    typeof val === "bigint" ? val.toString() : val
  );
}`,
    solutionWalkthrough: [
      'Pass a replacer callback as `JSON.stringify`’s 2nd argument.',
      'Convert any `typeof val === "bigint"` to exact decimal `.toString()` instead of throwing `TypeError`.',
    ],
    explanation:
      'Converting 64-bit database IDs (`BigInt`) into strings with a JSON replacer preserves exact digits safely across network boundaries.',
    lessonSectionHint: 'Handling BigInt & Non-JSON Values',
  },

  // =========================================================================
  // 3. js-network/urls-searchparams-formdata (5 questions)
  // =========================================================================
  {
    id: 'net-url-q1',
    topicId: 'js-network/urls-searchparams-formdata',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'url-searchparams-beats-string-concat',
    learningObjective: 'Prefer `new URL()` + `URLSearchParams` over fragile `?key=` + `&` string concatenation.',
    prompt:
      'Why should developers prefer `new URL("/search", base)` + `url.searchParams.set("q", rawQuery)` over building `"/search?q=" + rawQuery` manually?',
    options: [
      '`URL` + `URLSearchParams` automatically percent-encode special characters (`&`, `#`, spaces, `?`) cleanly AND prevent duplicated `?` or missing `&` bugs',
      'String concatenation crashes JavaScript whenever `&` appears',
      '`URLSearchParams` encrypts passwords automatically inside URLs',
      '`new URL()` only accepts `https://` URLs with zero query parameters',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'If `rawQuery` contains `"C++ & JS"`, naive string concatenation creates broken query param `& JS=`! `URLSearchParams` encodes `C%2B%2B+%26+JS` cleanly AND manages `?` vs `&` seamlessly.',
      'Naive concatenation doesn’t crash — it silently corrupts query parsing or introduces parameter pollution bugs!',
      'Query strings are plaintext in server logs & browser history — never security encryption.',
      '`new URL()` handles full HTTP/HTTPS/relative-with-base URLs + arbitrary query parameters.',
    ],
    explanation:
      'Always construct and parse query parameters via WHATWG **`URL`** and **`URLSearchParams`** instead of `.split("?")[1].split("&")` string hacking.',
    hints: ['What happens if a user searches `"R&D #1"` with naive `"/search?q=" + term`?'],
    lessonSectionHint: 'Why URL & URLSearchParams Beat String Concat',
  },
  {
    id: 'net-url-q2',
    topicId: 'js-network/urls-searchparams-formdata',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'searchparams-get-vs-getall-and-strings',
    learningObjective: 'Understand `URLSearchParams` returns strings (`null` if missing), and contrast `.get()` vs `.getAll()` vs `.set()` vs `.append()`.',
    prompt: 'With `params = new URLSearchParams("tag=js&tag=dom&page=2")`, what prints?',
    codeSnippet: `const params = new URLSearchParams("tag=js&tag=dom&page=2");
params.set("sort", "asc");
console.log(params.get("tag") + "|" + params.getAll("tag").join(",") + "|" + params.get("missing"));`,
    options: [
      'js|js,dom|null',
      'dom|js,dom|undefined',
      'js,dom|js,dom|null',
      'js|js|undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`.get("tag")` returns the **FIRST** value (`"js"`), `.getAll("tag")` returns an array of **ALL** repeated keys (`["js", "dom"]`), and missing keys return **`null`** (like `localStorage.getItem`)!',
      '`.get()` returns the FIRST matching value (`"js"`), and missing keys return `null` (not `undefined`).',
      '`.get()` returns a single string (or `null`), NOT comma-joined.',
      '`.getAll()` returns both repeated `"js"` and `"dom"`.',
    ],
    executionSequence: [
      '`params.get("tag")` yields `"js"`.',
      '`params.getAll("tag")` yields `["js", "dom"]`.',
      '`params.get("missing")` yields `null`.',
    ],
    explanation:
      'Use `.set(k, v)` to replace existing occurrences, `.append(k, v)` to allow multi-value parameters like filters, and `Number(params.get("page") ?? 1)` when numbers are expected.',
    hints: ['Does `.get()` return the first or last repeated param, and what does missing return?'],
    lessonSectionHint: 'URLSearchParams .get(), .getAll(), .set(), .append()',
  },
  {
    id: 'net-url-q3',
    topicId: 'js-network/urls-searchparams-formdata',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'formdata-do-not-hardcode-multipart-header',
    learningObjective: 'Know why uploading `FormData` with `fetch()` must omit a manual `Content-Type: multipart/form-data` header.',
    prompt:
      'When uploading files + fields via `fetch("/upload", { method: "POST", body: formData })`, why does manually setting `headers: { "Content-Type": "multipart/form-data" }` break server parsing?',
    options: [
      'Because browsers automatically generate the required unique `; boundary=----...` delimiter alongside `multipart/form-data` ONLY when you let `fetch` set `Content-Type` itself!',
      'Because `FormData` sends files in JSON format instead of multipart',
      'Because `fetch` rejects `FormData` unless `method === "GET"`',
      'Because `FormData` can only hold text, never binary `File` / `Blob` data',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Without the random `--boundary=...` marker inside `Content-Type`, the server cannot find where each form field/file starts or ends! Leave `headers["Content-Type"]` **unset** whenever `body` is `FormData`.',
      '`FormData` encodes `multipart/form-data` natively.',
      'GET requests do not support request bodies — `FormData` requires POST/PUT/PATCH.',
      '`FormData` specifically handles binary `File` and `Blob` uploads effortlessly.',
    ],
    explanation:
      'Set `Content-Type: application/json` for `JSON.stringify(obj)` bodies, and OMIT `Content-Type` completely when passing `FormData`.',
    hints: ['What crucial piece of information after `multipart/form-data;` is generated automatically by the browser?'],
    lessonSectionHint: 'FormData Uploads & Automatic Multipart Boundary',
  },
  {
    id: 'net-url-q4',
    topicId: 'js-network/urls-searchparams-formdata',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'build-url-with-clean-query-params',
    learningObjective: 'Construct clean URLs skipping `null`/`undefined`/empty filter params safely via `URL` + `URLSearchParams`.',
    prompt:
      'Write `buildApiUrl(baseUrl, path, filters)` using `new URL(path, baseUrl)`: iterate `Object.entries(filters ?? {})`, skip keys whose value is `undefined`, `null`, or `""` (trim string check NOT needed — exact `""`), and set all remaining keys cleanly with `url.searchParams.set(key, String(val))`. Return `url.toString()`.',
    starterCode: `function buildApiUrl(baseUrl, path, filters) {
  // Construct URL safely, omitting null/undefined/"" params
}`,
    requirements: [
      'Use `new URL(path, baseUrl)` cleanly (works with leading `/` paths).',
      'Keep valid falsy values like `0` or `false` (`inStock: false`, `page: 0`)! Only skip `null`, `undefined`, and `""`.',
    ],
    examples: [
      { input: 'buildApiUrl("https://api.test", "/items", { q: "c++ & js", page: 0, tag: "" })', output: '"https://api.test/items?q=c%2B%2B+%26+js&page=0"' },
    ],
    hints: [
      'Guard `if (val === undefined || val === null || val === "") continue; url.searchParams.set(key, String(val));`.',
    ],
    testCases: [
      {
        id: 'tc-net-build-api-url',
        description: 'Encodes special characters safely and preserves 0/false while dropping empty filters',
        assertionCode: `
const u = buildApiUrl("https://api.example.com", "/items", { q: "a&b", page: 0, active: false, empty: "", skip: undefined, nil: null });
const parsed = new URL(u);
if (parsed.pathname !== "/items" || parsed.searchParams.get("q") !== "a&b" || parsed.searchParams.get("page") !== "0" || parsed.searchParams.get("active") !== "false" || parsed.searchParams.has("empty") || parsed.searchParams.has("skip") || parsed.searchParams.has("nil")) {
  throw new Error("Wrong generated URL: " + u);
}`,
      },
    ],
    referenceSolution: `function buildApiUrl(baseUrl, path, filters) {
  const url = new URL(path, baseUrl);
  for (const [key, val] of Object.entries(filters ?? {})) {
    if (val === undefined || val === null || val === "") {
      continue;
    }
    url.searchParams.set(key, String(val));
  }
  return url.toString();
}`,
    solutionWalkthrough: [
      '`new URL(path, baseUrl)` resolves slashes safely without double-slash bugs.',
      'Checking `val === undefined || val === null || val === ""` retains `0` and `false` while omitting empty query params cleanly.',
    ],
    explanation:
      'Building URLs with `URL` + explicit empty checks handles percent-encoding and clean optional search filters effortlessly.',
    lessonSectionHint: 'Building Clean Filter Query Strings',
  },
  {
    id: 'net-url-q5',
    topicId: 'js-network/urls-searchparams-formdata',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'open-redirect-origin-check-url',
    learningObjective: 'Reject unsafe external redirect targets or `javascript:` URLs using `new URL()` origin verification.',
    prompt:
      'A login `?next=...` redirect helper currently accepts ANY string blindly (`"javascript:alert(1)"` or `"https://evil.com"`!). Fix `getSafeRedirectPath(rawTarget, appOrigin)` so it parses `new URL(rawTarget, appOrigin)` inside `try/catch`, rejects non-HTTP(S) protocols or any `parsed.origin !== expectedOrigin`, returning `parsed.pathname + parsed.search + parsed.hash` ONLY when safe (or `"/"` fallback!).',
    codeSnippet: `function getSafeRedirectPath(rawTarget, appOrigin) {
  return rawTarget || "/";
}`,
    starterCode: `function getSafeRedirectPath(rawTarget, appOrigin) {
  return rawTarget || "/";
}`,
    requirements: [
      'Reject `"https://evil.com/phish"`, `"//evil.com"`, `"javascript:alert(1)"`, and malformed strings cleanly returning `"/"`.',
      'Return `"pathname + search + hash"` for valid same-origin paths like `"/dashboard?tab=js#top"`.',
    ],
    examples: [
      { input: 'getSafeRedirectPath("https://evil.com", "https://app.test")', output: '"/"' },
      { input: 'getSafeRedirectPath("/roadmap?w=1", "https://app.test")', output: '"/roadmap?w=1"' },
    ],
    hints: [
      'Compare `const base = new URL(appOrigin); const parsed = new URL(String(rawTarget ?? ""), base);` — reject `//evil.com` (different `origin`!) and `javascript:` (protocol !== `"http:"` / `"https:"`)!',
    ],
    testCases: [
      {
        id: 'tc-net-safe-redirect',
        description: 'Blocks external origins, protocol-relative //evil, and javascript: URIs',
        assertionCode: `
const origin = "https://fmlab.example";
if (getSafeRedirectPath("/roadmap/js?view=1#top", origin) !== "/roadmap/js?view=1#top") throw new Error("Rejected valid relative path");
if (getSafeRedirectPath("https://evil.com/steal", origin) !== "/") throw new Error("Allowed open redirect!");
if (getSafeRedirectPath("//evil.com/steal", origin) !== "/") throw new Error("Allowed protocol-relative //evil.com!");
if (getSafeRedirectPath("javascript:alert(1)", origin) !== "/") throw new Error("Allowed javascript: XSS URL!");`,
      },
    ],
    referenceSolution: `function getSafeRedirectPath(rawTarget, appOrigin) {
  try {
    const base = new URL(appOrigin);
    const parsed = new URL(String(rawTarget ?? "/"), base);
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
}`,
    solutionWalkthrough: [
      'Parse `rawTarget` against `appOrigin` so tricks like `"//evil.com"` automatically resolve with `parsed.origin === "https://evil.com"`.',
      'Verify BOTH `http:`/`https:` protocol AND `parsed.origin === base.origin`, then return strictly normalized `pathname + search + hash`.',
    ],
    explanation:
      'Never inspect raw string prefixes like `raw.startsWith("/")` (`"//evil.com"` bypasses it!) — let WHATWG **`new URL()`** normalize and verify exact `.origin` + `.protocol`.',
    lessonSectionHint: 'Preventing Open Redirects & javascript: URLs With URL()',
  },
];
