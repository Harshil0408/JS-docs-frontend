import type { TopicContentBundle } from '@/content/types';
import { jsDomQuestions } from '@/content/js-dom/questions';

const qFor = (topicId: string) =>
  jsDomQuestions.filter((q) => q.topicId === topicId);

export const JS_DOM_BUNDLES: TopicContentBundle[] = [
  {
    topicId: 'js-dom/document-dom-tree-traversal',
    guide: {
      officialDefinition: {
        definition:
          'The Document Object Model (DOM) is a platform- and language-neutral host tree interface standardized by WHATWG that exposes HTML/XML nodes as live JavaScript objects starting at `document`.',
        simpleExplanation:
          'When a browser loads an HTML page, it builds a live in-memory family tree of objects (`document`, elements, text nodes). JavaScript talks to that browser-owned tree through `document.querySelector()`, `children`, and `closest()`—NOT through ECMAScript itself.',
        specOrigin: 'whatwg-web',
        specNote: 'WHATWG DOM Living Standard (Node, Document, ParentNode, Element APIs) — available in browsers, NOT core ECMAScript/Node.js.',
      },
      keyTerms: [
        { term: 'Node vs Element', explanation: 'Every tag (`<div>`), line-break whitespace (`#text`), and HTML comment (`<!-- -->`) is a **Node**, while only tag objects are **Elements**.' },
        { term: 'Static `NodeList`', explanation: 'A frozen snapshot list returned by `querySelectorAll()` that supports `.forEach()` cleanly and does NOT mutate while you change the DOM.' },
        { term: 'Live `HTMLCollection`', explanation: 'A dynamically updating list returned by `.children` or `getElementsByClassName()` whose `.length` grows or shrinks as nodes enter/leave the page.' },
      ],
      basicSyntax: {
        title: 'Querying One Element, Many Elements, and Ancestors',
        code: `const saveBtn = document.querySelector("#save-btn");
const cards = document.querySelectorAll(".card");
const ownerSection = saveBtn?.closest("section");`,
        output: 'saveBtn is Element | null; cards is static NodeList; ownerSection walks upward cleanly.',
        parts: [
          { token: 'document.querySelector(css)', meaning: 'Returns the FIRST matching Element in document order, or `null` when nothing matches.' },
          { token: 'document.querySelectorAll(css)', meaning: 'Returns a static snapshot `NodeList` of ALL matches (`length === 0` if none).' },
          { token: 'el?.closest(css)', meaning: 'Checks `el` itself first, then walks `.parentElement` links upward to match an ancestor safely.' },
        ],
      },
      problemSolved:
        'Reading or updating buttons, prices, or error banners requires locating exact elements reliably without crashing when HTML whitespace changes, cards aren’t on the page yet, or loops insert rows while iterating.',
      understanding: [
        'Browsers split responsibility: the JavaScript engine executes objects, loops, and functions, while the browser’s C++/Rust rendering engine maintains the HTML DOM tree and grants JavaScript a Host wrapper (`document`). That is why `document.querySelector` works inside browser tabs but throws `ReferenceError` in a plain Node.js terminal.',
        'Always check whether a query returns a **single nullable node** (`querySelector` -> `Element | null`) or a **collection** (`querySelectorAll` -> `NodeList`), and prefer **Element-only** traversal (`children`, `firstElementChild`, `nextElementSibling`) over `.childNodes` / `.firstChild` so HTML indentation whitespace doesn’t break your code.',
      ],
      howItWorks: [
        'When the HTML parser reads tags top-to-bottom, each opening/closing tag creates an `Element` node linked via `parentNode`, `children`, `previousElementSibling`, and `nextElementSibling`, while spaces/newlines between tags become `#text` nodes.',
        'Calling `querySelectorAll(".item")` scans matching elements once and freezes references in a **static `NodeList`**. Calling `element.children` exposes a **live `HTMLCollection`** that reflects DOM changes immediately.',
      ],
      practicalExamples: [
        {
          title: 'Safe Scoped Queries Inside a Card Container',
          level: 'practical',
          context: 'Query inside a specific container (`card.querySelector`) and convert `NodeList` to a real Array when `.map` / `.filter` is needed.',
          fileName: 'dom-traversal.js',
          code: `function readProductTitles(listEl) {
  if (!listEl) return [];
  const items = Array.from(listEl.querySelectorAll("[data-title]"));
  return items.map((el) => el.textContent?.trim() ?? "");
}

const sampleDoc = {
  querySelectorAll: () => [{ textContent: " Mouse " }, { textContent: "Keyboard" }],
};
console.log(readProductTitles(sampleDoc));`,
          output: '["Mouse", "Keyboard"]',
          explanation: 'Converting `querySelectorAll` with `Array.from(...)` gives real Array methods (`.map`, `.filter`) and avoids stale/null crashes cleanly.',
        },
        {
          title: 'Walking Upward Safely With .closest()',
          level: 'engineering',
          context: 'Avoid fragile `.parentElement.parentElement` chains when markup nesting evolves.',
          fileName: 'closest-lookup.js',
          code: `function getCardId(clickedElement) {
  const card = clickedElement?.closest?.("[data-card-id]");
  return card ? card.dataset.cardId : null;
}

const mockCard = { dataset: { cardId: "sku-42" } };
const mockIcon = { closest: (s) => (s === "[data-card-id]" ? mockCard : null) };
console.log(getCardId(mockIcon));`,
          output: '"sku-42"',
          explanation: '`closest(selector)` works no matter how many wrapper `<span>` or `<div>` elements sit between the clicked icon and the card.',
        },
      ],
      commonMistakes: [
        {
          title: 'Iterating over a live HTMLCollection while appending matching nodes',
          brokenCode: `const rows = document.getElementsByClassName("row");
for (let i = 0; i < rows.length; i++) {
  container.appendChild(cloneRow(rows[i])); // Infinite loop!
}`,
          explanation: '`getElementsByClassName` returns a live `HTMLCollection`, so appending another `.row` increases `rows.length` on every pass.',
          fix: 'Use static `document.querySelectorAll(".row")` or iterate a copied array.',
        },
      ],
      whenToUse: [
        'Use `querySelector` / `querySelectorAll` (CSS selectors) for most queries and `.closest()` when walking upward from events.',
        'Scope queries to a local container element (`panelEl.querySelector(...)`) rather than scanning the entire `document` repeatedly.',
      ],
      whenToAvoid: [
        'Avoid `.firstChild` / `.childNodes` when expecting HTML tags—spaces/newlines between elements create `#text` nodes.',
      ],
      thingsWorthRemembering: [
        '`querySelector()` returns `null` when unmatched; `querySelectorAll()` returns an empty static `NodeList` (`.length === 0`).',
        'Element-only links (`children`, `firstElementChild`, `nextElementSibling`) ignore `#text` whitespace and HTML comments cleanly.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Document.querySelectorAll()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/querySelectorAll',
          source: 'MDN',
          note: 'Explains CSS selector matching and static NodeList behavior.',
        },
        {
          label: 'MDN: Element.closest()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/closest',
          source: 'MDN',
          note: 'Reference for self-and-ancestor selector matching.',
        },
      ],
      relatedTopicIds: ['js-dom/dom-creation-mutation-xss-safety', 'js-dom/event-delegation-and-defaults'],
    },
    questions: qFor('js-dom/document-dom-tree-traversal'),
  },

  {
    topicId: 'js-dom/dom-creation-mutation-xss-safety',
    guide: {
      officialDefinition: {
        definition:
          '`document.createElement(tag)` instantiates a detached DOM Element node whose plain string content can be assigned safely via `textContent` without invoking the HTML parser, unlike `innerHTML`.',
        simpleExplanation:
          'Building UI nodes from `document.createElement` + `textContent` inserts literal visible characters safely. Dropping raw user strings into `innerHTML` tricks the browser into parsing tags and running attackers’ JavaScript (XSS).',
        specOrigin: 'whatwg-web',
        specNote: 'WHATWG DOM (`Document.createElement`, `Node.textContent`, `DocumentFragment`, `ParentNode.append`).',
      },
      keyTerms: [
        { term: '`textContent`', explanation: 'Sets raw text without parsing `<` or `>` tags—rendering user strings like `<script>` visibly and harmlessly.' },
        { term: '`innerHTML` & XSS', explanation: 'Invokes the browser HTML parser on the assigned string; any untrusted `<img onerror=...>` runs JavaScript in your users’ session.' },
        { term: '`DocumentFragment`', explanation: 'A lightweight off-screen container that lets you build dozens of nodes first and transfer them all into the live DOM in one call.' },
      ],
      basicSyntax: {
        title: 'Creating, Populating, Batching, and Inserting Nodes',
        code: `const frag = document.createDocumentFragment();
for (const label of ["Draft", "Published"]) {
  const pill = document.createElement("span");
  pill.className = "pill";
  pill.textContent = label;
  frag.append(pill);
}
statusBar.append(frag);`,
        output: 'Inserts both <span> pills into statusBar with zero HTML parsing risk.',
        parts: [
          { token: 'createDocumentFragment()', meaning: 'Off-DOM batch container; disappears when appended, leaving only its children inside `statusBar`.' },
          { token: 'pill.textContent = label', meaning: 'Safely escapes HTML characters automatically by creating a literal text node.' },
          { token: 'parent.append(...)', meaning: 'Modern variadic insertion accepting multiple Elements or strings cleanly (preferred over legacy single-node `appendChild`).' },
        ],
      },
      problemSolved:
        'Dynamic lists, comments, notifications, and search results often display strings written by users or external APIs—concatenating HTML strings exposes apps to Cross-Site Scripting (XSS) AND churns layout when inserted carelessly one row at a time.',
      understanding: [
        'Every time you assign `el.innerHTML = "... " + userInput`, the browser hands your concatenated string straight to its HTML parser. Even if `<script>` tags injected via `innerHTML` do not run automatically, attributes like `<img src=x onerror=...>` and `<svg onload=...>` execute JavaScript immediately—stealing cookies or acting as the signed-in user.',
        'Using `document.createElement()` + `el.textContent = userInput` avoids the HTML parser entirely: `<img onerror=...>` appears purely as literal text on screen. Furthermore, a node can belong to only ONE parent at a time; appending an existing attached node moves it cleanly rather than copying it (call `.cloneNode(true)` only when you explicitly want a duplicate).',
      ],
      howItWorks: [
        '`document.createElement(tag)` builds a disconnected node in memory; styling `.className`, `.dataset.*`, and `.textContent` triggers zero screen repaints until appended into the active document.',
        'Batching rows into `DocumentFragment` lets the browser parse/construct off-DOM nodes before `container.append(fragment)` moves every child in a single DOM operation.',
      ],
      practicalExamples: [
        {
          title: 'Safe Comment Renderer vs Unsafe HTML Escaper',
          level: 'practical',
          context: 'Whenever plain text strings must be rendered inside template strings (e.g., server HTML responses), escape all 5 unsafe characters starting with `&`.',
          fileName: 'safe-dom-text.js',
          code: `export function escapeHtml(raw) {
  return String(raw)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

console.log(escapeHtml('<img src="x" onerror="alert(1)">'));`,
          output: '"&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot;&gt;"',
          explanation: 'Replacing `&` BEFORE `<` prevents turning `&lt;` into `&amp;lt;`; prefer native `.textContent` whenever building DOM elements in the browser.',
        },
      ],
      commonMistakes: [
        {
          title: 'Inserting user input via innerHTML or insertAdjacentHTML',
          brokenCode: `commentEl.innerHTML = "<p>" + apiComment.body + "</p>";`,
          explanation: 'If `apiComment.body` contains `<img src=1 onerror=...>`, arbitrary JS executes inside the user’s browser origin.',
          fix: 'Create `<p>` via `document.createElement("p")`, set `p.textContent = apiComment.body`, and `commentEl.replaceChildren(p)`.',
        },
      ],
      whenToUse: [
        'Always use `textContent` (or safe frameworks / strict sanitizers like DOMPurify only for explicit rich HTML) for user-controlled data.',
        'Use `parent.replaceChildren(...nodes)` cleanly when replacing a list’s contents in one modern step.',
      ],
      whenToAvoid: [
        'Never assemble HTML markup from raw query parameters, URL fragments, form fields, or third-party webhooks inside `innerHTML`.',
      ],
      thingsWorthRemembering: [
        '`el.replaceChildren()` (with zero args) clears a container faster and cleaner than `el.innerHTML = ""`.',
        'Appending an already-mounted element to a new parent MOVES it instead of duplicating it unless `.cloneNode(true)` is called.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Node.textContent',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent',
          source: 'MDN',
          note: 'Explains why textContent is safer and faster than innerHTML for plain text.',
        },
        {
          label: 'MDN: Document.createDocumentFragment()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/createDocumentFragment',
          source: 'MDN',
          note: 'Reference for off-DOM batching before single insertion.',
        },
      ],
      relatedTopicIds: ['js-dom/document-dom-tree-traversal', 'js-engineering/security-xss-prototype-pollution-eval'],
    },
    questions: qFor('js-dom/dom-creation-mutation-xss-safety'),
  },

  {
    topicId: 'js-dom/events-bubbling-capturing',
    guide: {
      officialDefinition: {
        definition:
          'Under the WHATWG UI Events model, dispatching a DOM `Event` travels across three phases: **Capturing** (`window` down to parent), **Target** (`event.target`), and **Bubbling** (upward back to `window`, unless the event does not bubble).',
        simpleExplanation:
          'Clicking an icon inside a `<button>` inside a `<div>` does not hit only that icon. Events walk down from `window` to the clicked node (capture phase), fire on the target, and rise back up through parents (bubble phase).',
        specOrigin: 'whatwg-web',
        specNote: 'WHATWG DOM `EventTarget.addEventListener`, `Event` (`target`, `currentTarget`, `eventPhase`).',
      },
      keyTerms: [
        { term: '`event.target` vs `event.currentTarget`', explanation: '`target` is the deepest clicked child; `currentTarget` is the exact element owning the listener currently running.' },
        { term: 'Capturing vs Bubbling', explanation: 'Pass `{ capture: true }` to intercept downward BEFORE children run; default `addEventListener` runs on the upward bubble pass.' },
        { term: '`{ once: true }` & `AbortController`', explanation: 'Cleaner ways to auto-remove listeners after one trigger or abort groups of listeners together.' },
      ],
      basicSyntax: {
        title: 'Inspecting Target, CurrentTarget, and Lifecycle Options',
        code: `const controller = new AbortController();
panelEl.addEventListener("click", (event) => {
  console.log("Clicked:", event.target.tagName, "Handled on:", event.currentTarget.id);
}, { signal: controller.signal });`,
        output: 'Logs deepest clicked tagName alongside #panel ID; controller.abort() cleans up listener cleanly.',
        parts: [
          { token: 'event.target', meaning: 'Deepest originating DOM element clicked by the user.' },
          { token: 'event.currentTarget', meaning: 'Element to which THIS listener was attached (`panelEl`).' },
          { token: '{ signal: controller.signal }', meaning: 'Teardown pattern letting one `controller.abort()` clean up multiple listeners simultaneously.' },
        ],
      },
      problemSolved:
        'Without knowing why nested spans cause `event.target.id` to come up empty or why `focus` handlers on `<form>` silently fail, developers scatter fragile inline handlers everywhere and leak detached callbacks across view transitions.',
      understanding: [
        'Suppose a `<button id="buy"><span class="icon">+</span> Buy</button>` only checks `event.target.id === "buy"`. If the user clicks precisely on the `+` text inside `<span>`, `event.target` is the `<span>`, NOT the `<button>`! By contrast, `event.currentTarget` inside a listener attached to the button ALWAYS points to the `<button>`.',
        'Equally helpful is knowing listener cleanup: anonymous arrow functions passed to `addEventListener("resize", () => ...)` cannot be removed by `removeEventListener` unless you saved the function reference OR passed `{ signal: controller.signal }`. Note also that a few UI events—such as `focus`, `blur`, `mouseenter`, `mouseleave`, and `scroll` on non-document targets—do NOT bubble (use `focusin` / `focusout` instead when listening on an ancestor).',
      ],
      howItWorks: [
        'Step 1 (Capture): Browser walks from `window -> document -> html -> body -> ancestors`, invoking ONLY listeners registered with `{ capture: true }`.',
        'Step 2 (Target): Runs listeners directly on `event.target` in registration order.',
        'Step 3 (Bubble): If `event.bubbles` is `true`, walks back upward through ancestors running default listeners (`capture: false`).',
      ],
      practicalExamples: [
        {
          title: 'Registering One-Shot & Abortable Listeners Cleanly',
          level: 'practical',
          context: 'Tear down multiple event bindings cleanly without juggling separate `removeEventListener` callbacks.',
          fileName: 'event-lifecycle.js',
          code: `export function attachPanelHandlers(emitter, onAction) {
  let active = true;
  function wrapped(payload) {
    if (!active) return;
    onAction(payload);
  }
  emitter.on("action", wrapped);
  return () => {
    active = false;
    emitter.off("action", wrapped);
  };
}

const bus = { fns: [], on(e, fn) { this.fns.push(fn); }, off(e, fn) { this.fns = this.fns.filter(f => f !== fn); } };
const cleanup = attachPanelHandlers(bus, () => {});
cleanup();
console.log(bus.fns.length);`,
          output: '0',
          explanation: 'Saving a named listener reference (or native `AbortController` `signal`) guarantees listeners clean up cleanly on modal/panel close.',
        },
      ],
      commonMistakes: [
        {
          title: 'Expecting focus/blur events to bubble up to a parent <form>',
          brokenCode: `formEl.addEventListener("focus", (e) => highlightField(e.target));`,
          explanation: '`focus` and `blur` do NOT bubble, so `formEl` never sees child `<input>` focus events.',
          fix: 'Listen to `"focusin"` / `"focusout"` (which bubble!) or pass `{ capture: true }`.',
        },
      ],
      whenToUse: [
        'Always check `event.currentTarget` (or `.closest()`) instead of assuming `event.target` has no nested text/icon spans.',
        'Pass `{ signal }` with `AbortController` to unsubscribe groups of DOM listeners cleanly in one call.',
      ],
      whenToAvoid: [
        'Avoid attaching anonymous inline functions to `window` or `document` without a saved reference or `AbortController` cleanup.',
      ],
      thingsWorthRemembering: [
        'Capturing runs top-down (`capture: true`), Target runs at the clicked leaf, and Bubbling climbs bottom-up.',
        '`focus`, `blur`, `mouseenter`, and `mouseleave` do NOT bubble (`focusin`/`focusout` and `mouseover`/`mouseout` do).',
      ],
      documentationLinks: [
        {
          label: 'MDN: EventTarget.addEventListener()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener',
          source: 'MDN',
          note: 'Covers capture, once, passive, and AbortSignal teardown options.',
        },
        {
          label: 'MDN: Event.currentTarget vs Event.target',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Event/currentTarget',
          source: 'MDN',
          note: 'Clarifies difference between originating leaf target and listener owner.',
        },
      ],
      relatedTopicIds: ['js-dom/event-delegation-and-defaults', 'js-dom/document-dom-tree-traversal'],
    },
    questions: qFor('js-dom/events-bubbling-capturing'),
  },

  {
    topicId: 'js-dom/event-delegation-and-defaults',
    guide: {
      officialDefinition: {
        definition:
          'Event delegation attaches a single bubbling listener on a stable ancestor and uses `event.target.closest(selector)` to identify child targets dynamically; `event.preventDefault()` suppresses default browser actions while `event.stopPropagation()` stops ancestor bubbling.',
        simpleExplanation:
          'Instead of gluing click handlers onto 500 table rows (and forgetting new rows added later), glue ONE handler onto the parent `<table>` and ask `event.target.closest("button")` which button was clicked.',
        specOrigin: 'whatwg-web',
        specNote: 'WHATWG DOM (`Event.preventDefault`, `Event.stopPropagation`, `stopImmediatePropagation`, `{ passive: true }`).',
      },
      keyTerms: [
        { term: 'Event Delegation', explanation: 'Delegating child interactions to ONE stable parent container via bubbling + `event.target.closest(...)` + `container.contains(match)`.' },
        { term: '`preventDefault()`', explanation: 'Tells the browser NOT to perform its built-in default reaction (e.g., reloading on `<form>` submit or navigating `<a href>`).' },
        { term: '`stopPropagation()` vs `stopImmediatePropagation()`', explanation: '`stopPropagation` prevents parent elements from hearing the event; `stopImmediatePropagation` also cancels remaining listeners on the SAME element.' },
      ],
      basicSyntax: {
        title: 'Production Event Delegation Handler',
        code: `listEl.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest("button[data-delete-id]");
  if (!deleteBtn || !listEl.contains(deleteBtn)) return;
  deleteItem(deleteBtn.dataset.deleteId);
});`,
        output: 'Handles every current and future row button via ONE listener cleanly.',
        parts: [
          { token: 'event.target.closest(...)', meaning: 'Handles nested icons/text inside `<button>` cleanly instead of failing on inner `<span>` targets.' },
          { token: 'listEl.contains(deleteBtn)', meaning: 'Ensures an ancestor ABOVE `listEl` sharing a matching attribute is never matched accidentally.' },
        ],
      },
      problemSolved:
        'Dynamic lists, sortable tables, dropdown menus, and AJAX-loaded cards constantly mount/unmount children—manually re-attaching per-row listeners wastes memory, forgets newly added elements, and risks double-binding.',
      understanding: [
        'Because UI clicks naturally bubble from clicked buttons up to `<ul>`, `<table>`, or `<section>`, attaching ONE listener on that parent covers every current and future child at O(1) memory cost. Checking `const btn = event.target.closest("[data-action]"); if (!btn || !container.contains(btn)) return;` ensures both clicks on nested SVG/span icons AND boundary containment stay rock-solid.',
        'Keep `preventDefault()` and `stopPropagation()` distinct: only call `preventDefault()` when overriding built-in browser navigation/form submission (and never inside `{ passive: true }` touch/scroll handlers). Avoid sprinkling `stopPropagation()` everywhere because it silently breaks page-wide "click outside to close dropdown" handlers and analytics listeners.',
      ],
      howItWorks: [
        'A click inside `<li data-id="9"><button data-delete-id="9"><svg/></button></li>` originates at `<svg>`, bubbles upward to `<button>`, `<li>`, and finally `<ul id="listEl">`.',
        'Inside `listEl`’s handler, `event.target` is `<svg>`, `event.target.closest("[data-delete-id]")` walks up to `<button>`, and `listEl.contains(btn)` verifies ownership cleanly.',
      ],
      practicalExamples: [
        {
          title: 'Form Submit Interception Without Breaking Bubbling',
          level: 'practical',
          context: 'Cancel page navigation via `preventDefault()` cleanly on custom AJAX forms.',
          fileName: 'delegated-form.js',
          code: `export function buildSubmitGuard(onValidSubmit) {
  return (event) => {
    event.preventDefault();
    const cleanEmail = String(event.email ?? "").trim();
    if (!cleanEmail) return false;
    onValidSubmit(cleanEmail);
    return true;
  };
}

let cancelled = false;
const handler = buildSubmitGuard(() => {});
console.log(handler({ preventDefault() { cancelled = true; }, email: " a@b.co " }), cancelled);`,
          output: 'true true',
          explanation: '`event.preventDefault()` prevents synchronous page reload without hiding the submit event from higher observers.',
        },
      ],
      commonMistakes: [
        {
          title: 'Using return false in addEventListener expecting it to block form submission',
          brokenCode: `formEl.addEventListener("submit", (e) => { return false; }); // Page STILL reloads!`,
          explanation: '`return false` is ignored by standard `addEventListener`.',
          fix: 'Always call `e.preventDefault()` explicitly.',
        },
      ],
      whenToUse: [
        'Use event delegation for tables, to-do lists, grids, and dynamic action toolbars.',
        'Add `{ passive: true }` on read-only `scroll`, `wheel`, and `touchmove` handlers so scrolling stays jank-free.',
      ],
      whenToAvoid: [
        'Avoid `stopPropagation()` unless a component specifically owns an isolated click trap; prefer checking `!menuEl.contains(event.target)` on document listeners instead.',
      ],
      thingsWorthRemembering: [
        'Always verify `match && container.contains(match)` after calling `event.target.closest(...)`.',
        '`preventDefault()` stops built-in browser behavior; `stopPropagation()` stops DOM parent handlers.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Event.preventDefault()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault',
          source: 'MDN',
          note: 'Clarifies cancelling default actions vs propagation.',
        },
        {
          label: 'MDN: Event.stopPropagation()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Event/stopPropagation',
          source: 'MDN',
          note: 'Details ancestor bubbling interruption vs stopImmediatePropagation.',
        },
      ],
      relatedTopicIds: ['js-dom/events-bubbling-capturing', 'js-engineering/event-emitter-pub-sub-architecture'],
    },
    questions: qFor('js-dom/event-delegation-and-defaults'),
  },

  {
    topicId: 'js-dom/web-storage-and-cookies-limits',
    guide: {
      officialDefinition: {
        definition:
          'Web Storage (`localStorage`, `sessionStorage`) provides synchronous string key-value storage scoped per origin (~5 MB), whereas HTTP Cookies (~4 KB) persist across requests and can be flagged `HttpOnly` to prevent script access.',
        simpleExplanation:
          '`localStorage` remembers preferences (like theme or draft notes) across browser restarts, `sessionStorage` remembers data only while ONE tab stays open, and **Cookies** ride back and forth to your server with HTTP security flags (`HttpOnly`, `Secure`, `SameSite`).',
        specOrigin: 'whatwg-web',
        specNote: 'WHATWG HTML Web Storage API & IETF RFC 6265bis HTTP Cookies (`HttpOnly`, `SameSite`, `Secure`).',
      },
      keyTerms: [
        { term: '`localStorage` vs `sessionStorage`', explanation: '`localStorage` survives browser closes across all same-origin tabs; `sessionStorage` lives ONLY inside one single tab session.' },
        { term: 'String-Only Serialization', explanation: 'Both Web Storage APIs coerce values with `String(v)` (`false` -> `"false"`!), requiring `JSON.stringify` / `try { JSON.parse }`' },
        { term: '`HttpOnly` Cookie Safety', explanation: 'A server-set `HttpOnly` cookie is hidden from JS (`document.cookie`) so XSS scripts cannot read session tokens directly.' },
      ],
      basicSyntax: {
        title: 'Defensive Storage Read & Write Helpers',
        code: `try {
  localStorage.setItem("prefs", JSON.stringify({ compact: true }));
  const raw = localStorage.getItem("prefs");
  const prefs = raw ? JSON.parse(raw) : {};
} catch (err) {
  console.warn("Storage unavailable or corrupt:", err.message);
}`,
        output: 'Reads/writes structured JSON cleanly without crashing on strict privacy modes or quota errors.',
        parts: [
          { token: 'JSON.stringify(...)', meaning: 'Converts objects, booleans, and numbers into valid JSON strings cleanly.' },
          { token: 'try { ... } catch', meaning: 'Mandatory guard because private iframes throw `SecurityError` and >5 MB writes throw `QuotaExceededError`.' },
        ],
      },
      problemSolved:
        'Saving UI drafts or auth tokens naively in `localStorage` creates three recurring production failures: storing `false` reads back truthy (`"false"`!), uncaught `QuotaExceededError` crashes the page, and putting secret tokens in `localStorage` exposes accounts to XSS.',
      understanding: [
        'Any JavaScript executing in your origin—including an accidentally included analytics library or an XSS flaw—can freely read every key inside `localStorage` and `sessionStorage`. Therefore, store **non-sensitive UI convenience data** (theme, table page size, unsaved form drafts) in Web Storage, while authentication sessions belong in **server-issued `HttpOnly; Secure; SameSite=Lax` cookies** inaccessible to client scripts.',
        'Always wrap `getItem`/`setItem` in `try/catch` and preserve explicit `raw === null` checks before `JSON.parse(raw)` so valid falsy preferences like `false` or `0` aren’t accidentally discarded.',
      ],
      howItWorks: [
        'Origins (`https://app.example:443`) isolate storage maps on disk/memory synchronously on the main thread.',
        'Whenever ANOTHER tab on the same origin mutates `localStorage`, the browser dispatches a `"storage"` event (`{ key, oldValue, newValue }`) to peer tabs—never the tab that performed the write.',
      ],
      practicalExamples: [
        {
          title: 'Defensive Preferences Storage Adapter',
          level: 'practical',
          context: 'Safely store and recover typed JSON preferences even when storage is corrupted or full.',
          fileName: 'safe-storage.js',
          code: `export function loadJsonPref(store, key, fallback) {
  try {
    const raw = store.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

const mem = { getItem: (k) => (k === "dense" ? "false" : "{bad") };
console.log(loadJsonPref(mem, "dense", true), loadJsonPref(mem, "broken", "default"));`,
          output: 'false "default"',
          explanation: 'Checking `raw === null` preserves valid stored booleans (`false`) while `catch` absorbs malformed JSON or blocked storage errors.',
        },
      ],
      commonMistakes: [
        {
          title: 'Forgetting JSON.stringify / JSON.parse around booleans and objects',
          brokenCode: `localStorage.setItem("soundOn", false);
if (localStorage.getItem("soundOn")) { playSound(); } // "false" is TRUTHY!`,
          explanation: '`localStorage` stores `"false"`, and `Boolean("false") === true`.',
          fix: 'Use `JSON.stringify(false)` and `JSON.parse(...)` cleanly.',
        },
      ],
      whenToUse: [
        'Use `localStorage` for non-sensitive cross-tab/cross-restart UI preferences (~5 MB max) and `sessionStorage` for temporary single-tab wizard drafts.',
        'Use IndexedDB (async, much larger) for large structured offline datasets rather than huge synchronous `localStorage` blobs.',
      ],
      whenToAvoid: [
        'Never store passwords, private API keys, or high-privilege long-lived auth tokens in `localStorage` where XSS can steal them.',
      ],
      thingsWorthRemembering: [
        '`localStorage` and `sessionStorage` are synchronous, origin-isolated, string-only APIs wrapped by `try/catch`.',
        'Cross-tab `storage` events fire ONLY on OTHER open tabs sharing the same origin.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Web Storage API',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API',
          source: 'MDN',
          note: 'Covers localStorage, sessionStorage, StorageEvent, and quota exceptions.',
        },
        {
          label: 'MDN: Using HTTP Cookies',
          url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies',
          source: 'MDN',
          note: 'Details HttpOnly, Secure, SameSite, and 4 KB limits.',
        },
      ],
      relatedTopicIds: ['js-engineering/security-xss-prototype-pollution-eval', 'js-dom/timers-raf-and-web-workers'],
    },
    questions: qFor('js-dom/web-storage-and-cookies-limits'),
  },

  {
    topicId: 'js-dom/timers-raf-and-web-workers',
    guide: {
      officialDefinition: {
        definition:
          '`setTimeout`/`setInterval` schedule minimum-delay Host Tasks on the event loop, `requestAnimationFrame` syncs visual callbacks with display repaint frames, `IntersectionObserver` tracks viewport overlap asynchronously, and **Web Workers** execute CPU-intensive JavaScript on an isolated background thread without DOM access.',
        simpleExplanation:
          'Timer delays say **"wait AT LEAST this long"** (never exact time), monitor animations belong in `requestAnimationFrame`, scroll-visibility checks belong in `IntersectionObserver`, and heavy parsing loops belong inside a **Web Worker** so scrolling never freezes.',
        specOrigin: 'browser-web-api',
        specNote: 'WHATWG HTML Timers & Workers + W3C `requestAnimationFrame` & `IntersectionObserver` Host APIs.',
      },
      keyTerms: [
        { term: 'Timer Minimum Delay', explanation: '`setTimeout(fn, 50)` promises `fn` will NEVER run BEFORE 50ms—if the Call Stack is busy for 300ms, `fn` waits cleanly until the stack drains.' },
        { term: '`requestAnimationFrame`', explanation: 'Schedules a callback right before the next monitor repaint using accurate `performance.now()` timestamps and pauses in hidden tabs.' },
        { term: 'Web Worker', explanation: 'An isolated background OS thread running JS (`postMessage` / `onmessage` communication) with NO access to `window` or `document` DOM nodes.' },
      ],
      basicSyntax: {
        title: 'Animation Loop Cleanup & Recursive Safe Polling',
        code: `let rafId = requestAnimationFrame(function frame(ts) {
  renderProgress(ts);
  if (keepRunning) rafId = requestAnimationFrame(frame);
});
// On view close: cancelAnimationFrame(rafId);`,
        output: 'Syncs frame-rate automatically (60Hz/120Hz) and cleans up cleanly via cancelAnimationFrame.',
        parts: [
          { token: 'requestAnimationFrame(frame)', meaning: 'Receives high-resolution timestamp `ts` right before each browser paint.' },
          { token: 'cancelAnimationFrame(rafId)', meaning: 'Halts scheduled frame cleanly when navigating away.' },
        ],
      },
      problemSolved:
        'Animations driven by `setInterval(..., 16)` drop frames on 120Hz displays, scroll listeners calling `getBoundingClientRect()` lag pages, and heavy 2-second loops block clicks completely unless offloaded carefully.',
      understanding: [
        'Every `setTimeout` callback competes for the SAME main JS thread. If you measure elapsed duration by counting 100-ms ticks (`seconds += 0.1`), hidden browser tabs (throttled to >= 1000ms) fall hopelessly behind real clock time—compute `(Date.now() - startMs)` instead.',
        'When CPU work (sorting 100,000 objects, compressing JSON, computing image histograms) genuinely exceeds ~50ms, offload it to a **Web Worker** (`new Worker(url, { type: "module" })`). Remember that Workers have NO `document` object: exchange plain cloneable data or `ArrayBuffer` transfers via `worker.postMessage(...)` and apply resulting UI text back on the main thread.',
      ],
      howItWorks: [
        'Browsers schedule Host Timer queues (clamped >= 4ms for nested timers and >= 1000ms in background tabs) separate from vsync paint hooks (`requestAnimationFrame`).',
        '`IntersectionObserver` evaluates element bounding visibility inside the layout/compositor pass without forcing synchronous layout queries from JavaScript.',
      ],
      practicalExamples: [
        {
          title: 'Recursive setTimeout Polling That Never Overlaps Slow Requests',
          level: 'engineering',
          context: 'Unlike `setInterval`, recursive `setTimeout` waits until each tick finishes before timing the next wait.',
          fileName: 'non-overlapping-poll.js',
          code: `export function startSafePoller(task, intervalMs, maxRuns = 2) {
  let runs = 0;
  let timerId = null;
  let stopped = false;

  function tick() {
    if (stopped || runs >= maxRuns) return;
    runs += 1;
    task(runs);
    if (!stopped && runs < maxRuns) {
      timerId = setTimeout(tick, intervalMs);
    }
  }
  timerId = setTimeout(tick, intervalMs);
  return () => { stopped = true; clearTimeout(timerId); };
}

console.log(typeof startSafePoller);`,
          output: '"function"',
          explanation: 'Waiting until `task()` finishes before scheduling the next timer avoids piled-up overlapping ticks and returns a single `stop()` teardown.',
        },
      ],
      commonMistakes: [
        {
          title: 'Counting setInterval ticks instead of real wall-clock delta for countdown timers',
          brokenCode: `let left = 60;
setInterval(() => { left -= 1; }, 1000); // Freezes in throttled background tabs!`,
          explanation: 'Background tabs clamp timers to 1s–60s intervals, causing displayed countdowns to drift badly.',
          fix: 'Store `const endMs = Date.now() + 60_000` and compute remaining `Math.max(0, endMs - Date.now())` cleanly.',
        },
      ],
      whenToUse: [
        'Use `requestAnimationFrame` + timestamp deltas for smooth visual motion.',
        'Use `IntersectionObserver` for viewport visibility/infinite lists and Web Workers for multi-millisecond CPU crunching.',
      ],
      whenToAvoid: [
        'Avoid `setInterval` for async network polling—prefer recursive `setTimeout` after each response finishes.',
      ],
      thingsWorthRemembering: [
        'Always pair `setTimeout`/`setInterval`/`requestAnimationFrame`/Web Workers/`IntersectionObserver` with teardown (`.clearTimeout`, `.terminate`, `.disconnect`).',
        'Web Workers unlock true parallel CPU execution at the cost of zero direct `document` access.',
      ],
      documentationLinks: [
        {
          label: 'MDN: Window.requestAnimationFrame()',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame',
          source: 'MDN',
          note: 'Explains frame timing, vsync alignment, and background throttling.',
        },
        {
          label: 'MDN: Using Web Workers',
          url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers',
          source: 'MDN',
          note: 'Covers message passing, scope isolation, and terminating Workers.',
        },
      ],
      relatedTopicIds: ['js-async/debounce-and-throttle', 'js-dom/document-dom-tree-traversal'],
    },
    questions: qFor('js-dom/timers-raf-and-web-workers'),
  },
];
