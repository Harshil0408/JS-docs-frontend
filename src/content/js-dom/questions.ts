import type { PracticeQuestion } from '@/content/types';

export const jsDomQuestions: PracticeQuestion[] = [
  // =========================================================================
  // 1. js-dom/document-dom-tree-traversal (5 questions)
  // =========================================================================
  {
    id: 'dom-tree-q1',
    topicId: 'js-dom/document-dom-tree-traversal',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'dom-is-browser-web-api-not-ecmascript',
    learningObjective: 'Distinguish the ECMAScript language from the WHATWG DOM host API.',
    prompt:
      'When browser JavaScript calls `document.querySelector(".card")`, where do `document` and `.querySelector()` actually come from?',
    options: [
      'From the browser’s Host Web API implementation of the WHATWG DOM Living Standard, NOT from core ECMAScript itself',
      'From ECMAScript’s built-in `Math` and `Object` globals required inside plain Node.js scripts too',
      'From a built-in CSS parser bundled directly inside V8’s syntax grammar',
      'Only from third-party frontend frameworks after compilation',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`document`, `Element`, and DOM traversal methods are host-provided Web APIs specified by WHATWG DOM — which is why Node.js CLI scripts throw `ReferenceError: document is not defined`.',
      'Core ECMAScript knows objects, functions, and arrays, NOT HTML elements or CSS selectors.',
      'V8 delegates DOM bindings back to the browser engine (Blink/WebKit/Gecko).',
      'Vanilla browser JavaScript owns `document` directly with zero libraries.',
    ],
    explanation:
      'Separating **ECMAScript language features** from **Browser Host Web APIs (`window`, `document`)** explains why DOM code only runs in browsers (or simulated DOMs like JSDOM) rather than every JS runtime.',
    hints: ['Think: what happens if you execute `document.body` inside `node index.js`?'],
    lessonSectionHint: 'WHATWG DOM vs ECMAScript Runtime',
  },
  {
    id: 'dom-tree-q2',
    topicId: 'js-dom/document-dom-tree-traversal',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'queryselectorall-static-vs-live-htmlcollection',
    learningObjective: 'Compare static `NodeList` from `querySelectorAll` against live `HTMLCollection` from `getElementsByClassName`.',
    prompt:
      'What key runtime difference separates `document.querySelectorAll(".item")` from `document.getElementsByClassName("item")`?',
    options: [
      '`querySelectorAll` returns a **static snapshot `NodeList`** (supports `.forEach`), while `getElementsByClassName` returns a **live `HTMLCollection`** that auto-updates on DOM changes',
      '`getElementsByClassName` supports full CSS combinators like `.card > button`',
      '`querySelectorAll` returns an `Array` with `.map` and `.filter` directly',
      '`getElementsByClassName` ignores elements added dynamically with `append`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Appending matching nodes inside a `for` loop over a live `HTMLCollection` can trigger an **infinite loop**, whereas `querySelectorAll` freezes matching nodes at query time!',
      '`getElementsByClassName` only takes space-separated class names, not CSS selectors.',
      '`NodeList` has `.forEach`, NOT `.map`/`.filter` unless wrapped with `Array.from(list)`.',
      'The opposite: `HTMLCollection` auto-updates LIVE whenever the DOM mutates!',
    ],
    explanation:
      'Prefer `querySelectorAll` for predictable CSS-selector queries and wrap in `Array.from(...)` or `[...nodes]` when you need `.map()` / `.filter()`.',
    hints: ['Which collection mutates its own `.length` automatically when you append another matching element?'],
    lessonSectionHint: 'Static NodeList vs Live HTMLCollection',
  },
  {
    id: 'dom-tree-q3',
    topicId: 'js-dom/document-dom-tree-traversal',
    type: 'scenario',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'children-vs-childnodes-text-whitespace',
    learningObjective: 'Avoid unexpected `#text` whitespace nodes by choosing element-only navigation (`children`, `nextElementSibling`).',
    prompt:
      'Your code accesses `menu.firstChild.classList.add("active")` on formatted HTML (`<ul>\\n  <li>Home</li>\\n</ul>`), and crashes with `TypeError: Cannot read properties of undefined (reading "add")`. Why?',
    options: [
      'Line breaks and indentation inside `<ul>` create a `#text` node (`nodeType === 3`) as `firstChild`, which has no `classList`; `firstElementChild` skips text/comment nodes safely',
      '`<ul>` tags forbid `classList` until CSS finishes loading',
      '`firstChild` returns a string class name instead of a DOM node',
      '`<li>` elements do not participate in the DOM tree',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Element-only properties (`firstElementChild`, `children`, `nextElementSibling`, `parentElement`) ignore whitespace `#text` and `<!-- comment -->` nodes!',
      'DOM nodes exist cleanly regardless of stylesheets.',
      '`firstChild` returns the `#text` node object itself, whose `classList` property is `undefined`.',
      '`<li>` nodes are normal `HTMLLIElement` instances once accessed via `firstElementChild`.',
    ],
    explanation:
      'Use `children`, `firstElementChild`, `lastElementChild`, and `nextElementSibling` instead of `.childNodes` / `.firstChild` whenever traversing HTML elements.',
    hints: ['Between `<ul>` and `<li>`, what node type did the newline + spaces create?'],
    lessonSectionHint: 'Element Traversal vs Raw Node Traversal',
  },
  {
    id: 'dom-tree-q4',
    topicId: 'js-dom/document-dom-tree-traversal',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'closest-parent-lookup-simulation',
    learningObjective: 'Walk parent links iteratively (mirroring `element.closest()`) to locate a matching ancestor node.',
    prompt:
      'Write a pure-JS tree helper `findClosestByTag(node, targetTag)` that mirrors browser `Element.prototype.closest()`: starting at `node` itself, walk `.parentNode` links upward until finding an object whose uppercase `.tagName` equals `targetTag.toUpperCase()`, returning that matching node or `null` if none exists.',
    starterCode: `function findClosestByTag(node, targetTag) {
  // Walk upward from node through node.parentNode cleanly
}`,
    requirements: [
      'Check `node` itself first (just like native `el.closest()`).',
      'Return `null` cleanly if `node` is `null`/`undefined` or root is reached without match.',
    ],
    examples: [
      { input: 'findClosestByTag({ tagName: "SPAN", parentNode: { tagName: "BUTTON", parentNode: null } }, "button")', output: '{ tagName: "BUTTON", ... }' },
    ],
    hints: [
      'Normalize `const upper = String(targetTag).toUpperCase();`.',
      'Loop `let cur = node; while (cur) { if (cur.tagName && cur.tagName.toUpperCase() === upper) return cur; cur = cur.parentNode ?? null; }`.',
    ],
    testCases: [
      {
        id: 'tc-dom-closest-match',
        description: 'Finds self match or matching ancestor via parentNode links',
        assertionCode: `
const card = { tagName: "ARTICLE", id: "c1", parentNode: null };
const btn = { tagName: "BUTTON", parentNode: card };
const icon = { tagName: "SPAN", parentNode: btn };
if (findClosestByTag(icon, "button") !== btn) throw new Error("Failed finding button ancestor");
if (findClosestByTag(btn, "button") !== btn) throw new Error("closest should match self first");
if (findClosestByTag(icon, "section") !== null) throw new Error("Expected null when unmatched");`,
      },
    ],
    referenceSolution: `function findClosestByTag(node, targetTag) {
  const upper = String(targetTag).toUpperCase();
  let current = node ?? null;
  while (current) {
    if (typeof current.tagName === "string" && current.tagName.toUpperCase() === upper) {
      return current;
    }
    current = current.parentNode ?? null;
  }
  return null;
}`,
    solutionWalkthrough: [
      'Start cursor `current` at `node` itself so self-matching behaves identically to browser `.closest()`.',
      'Advance `current = current.parentNode ?? null` upward until matching `tagName` or `null`.',
    ],
    explanation:
      'Browser `element.closest(selector)` inspects the element itself first and walks upward toward `document`, replacing brittle chains like `.parentElement.parentElement`.',
    lessonSectionHint: 'Upward Traversal With closest()',
  },
  {
    id: 'dom-tree-q5',
    topicId: 'js-dom/document-dom-tree-traversal',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'null-guard-queryselector',
    learningObjective: 'Trace safe optional chaining when a CSS selector matches zero DOM elements.',
    prompt: 'With a simulated `query` helper that returns `null` when unmatched, what logs cleanly?',
    codeSnippet: `const fakeDoc = {
  querySelector(sel) {
    return sel === ".badge" ? { textContent: "NEW" } : null;
  },
};
const badgeText = fakeDoc.querySelector(".badge")?.textContent ?? "NONE";
const missingText = fakeDoc.querySelector(".alert")?.textContent ?? "NONE";
console.log(badgeText + "|" + missingText);`,
    options: ['NEW|NONE', 'NEW|undefined', 'Throws TypeError on null', 'NONE|NONE'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`.badge` resolves cleanly to `"NEW"`, while unmatched `.alert` returns `null` so `?.textContent ?? "NONE"` falls back cleanly instead of throwing `TypeError`!',
      '`?? "NONE"` replaces `undefined` with `"NONE"`.',
      'Optional chaining `?.` short-circuits safely on `null`.',
      '`.badge` found its matching node.',
    ],
    executionSequence: [
      '`querySelector(".badge")` returns `{ textContent: "NEW" }`.',
      '`querySelector(".alert")` returns `null`; `?.` short-circuits to `undefined`; `?? "NONE"` yields `"NONE"`.',
    ],
    explanation:
      '`document.querySelector()` returns `null` (not an empty list!) when no element matches — always guard against `null` before accessing properties.',
    hints: ['Check what `querySelector()` returns when zero elements match.'],
    lessonSectionHint: 'Handling Null Query Results Safely',
  },

  // =========================================================================
  // 2. js-dom/dom-creation-mutation-xss-safety (5 questions)
  // =========================================================================
  {
    id: 'dom-mut-q1',
    topicId: 'js-dom/dom-creation-mutation-xss-safety',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'textcontent-vs-innerhtml-xss',
    learningObjective: 'Choose `textContent` over `innerHTML` whenever inserting untrusted user text.',
    prompt:
      'A user sets their display name to `<img src="x" onerror="stealCookies()">`. Which DOM assignment prevents that string from executing JavaScript?',
    options: [
      '`profileNameEl.textContent = userInput` — `textContent` inserts plain text nodes cleanly without parsing HTML tags or running handlers',
      '`profileNameEl.innerHTML = userInput` — modern browsers block `onerror` inside `innerHTML` automatically',
      '`profileNameEl.outerHTML = userInput` — replaces only the visible tag text safely',
      'Both `innerHTML` and `textContent` behave identically for `<img onerror=...>`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`textContent` treats `<` and `>` as literal visible characters — browser HTML parsing never runs, stopping stored/reflected **XSS** cleanly!',
      'Browsers execute `<img>`/`<svg onload>` inline handlers injected through `innerHTML` immediately — huge XSS vulnerability!',
      '`outerHTML` ALSO parses HTML and triggers `onerror` XSS.',
      'Only `textContent` skips HTML parsing completely.',
    ],
    explanation:
      'Rule #1 of DOM security: **never assign untrusted strings to `innerHTML` / `outerHTML` / `insertAdjacentHTML`**; build elements with `document.createElement` and `.textContent`.',
    hints: ['Which property skips HTML parsing and renders literal characters?'],
    lessonSectionHint: 'textContent vs innerHTML & XSS Risk',
  },
  {
    id: 'dom-mut-q2',
    topicId: 'js-dom/dom-creation-mutation-xss-safety',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'documentfragment-batch-insertion',
    learningObjective: 'Batch multiple newly created DOM nodes in memory using `DocumentFragment` before inserting once.',
    prompt:
      'You need to append 200 newly created `<li>` rows into a list. Why is appending them into a `document.createDocumentFragment()` first and inserting the fragment once better than appending inside the loop?',
    options: [
      'A `DocumentFragment` holds off-DOM children in memory so `list.append(fragment)` triggers ONE DOM insertion/reflow cycle instead of 200 repeated updates',
      '`DocumentFragment` automatically hashes and encrypts user data',
      'Looping `appendChild` 200 times throws a browser `RangeError`',
      '`DocumentFragment` disables event listeners inside child rows',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Appending children onto an unattached `DocumentFragment` batches DOM mutations efficiently off-screen; inserting the fragment transfers all its children in one step!',
      'Fragments are pure structural containers, not encryption APIs.',
      'Repeated DOM insertion works functionally but can churn style/layout work if interleaved with layout reads.',
      'Listeners attached inside fragments remain intact once transferred into the live DOM.',
    ],
    explanation:
      'Create nodes, set `.textContent`, attach to a `DocumentFragment` (or use `parent.append(...nodes)` cleanly), and insert into the live document once.',
    hints: ['Think about separating off-screen node assembly from inserting into the live `document`.'],
    lessonSectionHint: 'Batching Node Creation With DocumentFragment',
  },
  {
    id: 'dom-mut-q3',
    topicId: 'js-dom/dom-creation-mutation-xss-safety',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'append-vs-appendchild-node-move',
    learningObjective: 'Understand that inserting an existing attached DOM node moves it cleanly rather than duplicating it.',
    prompt: 'A simulated node moves between parent arrays when re-attached. What are `boxA.children` and `boxB.children` after moving `item`?',
    codeSnippet: `function moveChild(parent, child) {
  if (child.parent) {
    child.parent.children = child.parent.children.filter((c) => c !== child);
  }
  child.parent = parent;
  parent.children.push(child.name);
}
const item = { name: "tag", parent: null };
const boxA = { children: [] };
const boxB = { children: [] };
moveChild(boxA, item);
moveChild(boxB, item);
console.log(boxA.children.length + "," + boxB.children.join("|"));`,
    options: ['0,tag', '1,tag', '1,tag|tag', '0,'],
    correctOptionIndex: 0,
    optionExplanations: [
      'A DOM node can only have ONE parent in the tree! Inserting `item` into `boxB` removes it automatically from `boxA` (`length: 0`) rather than cloning it.',
      '`item` moved out of `boxA` automatically.',
      'No clone happened unless `cloneNode(true)` was explicitly called.',
      '`boxB` holds `"tag"`.',
    ],
    executionSequence: [
      'Initially attaches `item` under `boxA` (`boxA.children = ["tag"]`).',
      'Moving `item` into `boxB` detaches it from `boxA` (`length: 0`) and attaches into `boxB` (`"tag"`).',
    ],
    explanation:
      'Every real DOM node has a single parent (`node.parentNode`); appending an already-mounted node moves it unless you call `node.cloneNode(true)`.',
    hints: ['Can the same DOM element live inside two parent containers at the exact same time?'],
    lessonSectionHint: 'Node Identity & Moving vs Cloning',
  },
  {
    id: 'dom-mut-q4',
    topicId: 'js-dom/dom-creation-mutation-xss-safety',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'html-escape-utility-for-templates',
    learningObjective: 'Escape `&`, `<`, `>`, `"`, and `\'` safely when generating HTML text snippets.',
    prompt:
      'Write `escapeHtmlText(raw)` converting `String(raw)` safely for untrusted display by escaping `&` -> `&amp;`, `<` -> `&lt;`, `>` -> `&gt;`, `"` -> `&quot;`, and `\'` -> `&#39;` in the proper order (remember `&` MUST be escaped first!).',
    starterCode: `function escapeHtmlText(raw) {
  // Replace &, <, >, ", ' cleanly so untrusted text cannot inject HTML
}`,
    requirements: [
      'Escape `&` before `<`, `>`, `"`, `\'` so entities themselves aren’t double-escaped.',
      'Convert non-string primitives via `String(raw)` cleanly.',
    ],
    examples: [
      { input: 'escapeHtmlText(\'<script>alert("xss")</script>\')', output: '\'&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;\'' },
    ],
    hints: [
      'Chain `.replaceAll("&", "&amp;")` FIRST, then `<`, `>`, `"`, `\'`.',
    ],
    testCases: [
      {
        id: 'tc-dom-escape-xss',
        description: 'Escapes all five unsafe HTML characters cleanly without double-escaping &',
        assertionCode: `
const out = escapeHtmlText('<a title="A & B" onclick=\\'x\\'>');
if (out !== '&lt;a title=&quot;A &amp; B&quot; onclick=&#39;x&#39;&gt;') {
  throw new Error("Wrong escaping: " + out);
}`,
      },
    ],
    referenceSolution: `function escapeHtmlText(raw) {
  return String(raw)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}`,
    solutionWalkthrough: [
      'Replace `"&"` first so later `"&lt;"` outputs keep their literal ampersand untouched.',
      'Escape `<`, `>`, `"`, `\'` to prevent breaking out of element text or attributes.',
    ],
    explanation:
      'When native `.textContent` isn’t available (such as building server email/HTML templates), escaping `&`, `<`, `>`, `"`, and `\'` blocks tag and attribute injection.',
    lessonSectionHint: 'Escaping Untrusted Text Safely',
  },
  {
    id: 'dom-mut-q5',
    topicId: 'js-dom/dom-creation-mutation-xss-safety',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'fix-innerhtml-user-injection',
    learningObjective: 'Replace an unsafe `innerHTML` concatenation with safe node-property updates (`textContent` + attributes).',
    prompt:
      'This simulated badge builder concatenates untrusted `label` raw into `.innerHTML`, opening an XSS hole! Rewrite `renderBadge(createEl, label)` to call `createEl("span")`, set `.className = "badge"` and `.textContent = String(label)` cleanly with NO `.innerHTML` usage.',
    codeSnippet: `function renderBadge(createEl, label) {
  const wrapper = createEl("div");
  wrapper.innerHTML = '<span class="badge">' + label + "</span>";
  return wrapper;
}`,
    starterCode: `function renderBadge(createEl, label) {
  const wrapper = createEl("div");
  wrapper.innerHTML = '<span class="badge">' + label + "</span>";
  return wrapper;
}`,
    requirements: [
      'Do NOT write `.innerHTML` anywhere.',
      'Build the child `"span"` via `createEl("span")`, set `span.className = "badge"`, `span.textContent = String(label)`, and append via `wrapper.append(span)`.',
    ],
    examples: [
      { input: 'renderBadge(createEl, "<b>Admin</b>")', output: 'Child span holds literal textContent "<b>Admin</b>" cleanly' },
    ],
    hints: [
      'Create `const span = createEl("span");`, assign `.className` and `.textContent`, then `wrapper.append(span)`.',
    ],
    testCases: [
      {
        id: 'tc-dom-safe-badge',
        description: 'Creates child span via textContent without touching innerHTML',
        assertionCode: `
const make = (tag) => ({
  tag,
  className: "",
  textContent: "",
  innerHTML: "UNTOUCHED",
  children: [],
  append(child) { this.children.push(child); },
});
const out = renderBadge(make, "<img onerror=alert(1)>");
if (out.innerHTML !== "UNTOUCHED" || out.children.length !== 1 || out.children[0].className !== "badge" || out.children[0].textContent !== "<img onerror=alert(1)>") {
  throw new Error("Expected safe child span with textContent, got " + JSON.stringify(out));
}`,
      },
    ],
    referenceSolution: `function renderBadge(createEl, label) {
  const wrapper = createEl("div");
  const span = createEl("span");
  span.className = "badge";
  span.textContent = String(label);
  wrapper.append(span);
  return wrapper;
}`,
    solutionWalkthrough: [
      'Construct the `<span>` structurally via `createEl("span")` instead of concatenating markup strings.',
      'Assign untrusted `label` strictly through `.textContent` so HTML characters cannot execute.',
    ],
    explanation:
      'Replacing string-concatenated `.innerHTML` with `createElement` + `.textContent` eliminates HTML injection by construction.',
    lessonSectionHint: 'Replacing innerHTML With Safe Element APIs',
  },

  // =========================================================================
  // 3. js-dom/events-bubbling-capturing (5 questions)
  // =========================================================================
  {
    id: 'dom-evt-q1',
    topicId: 'js-dom/events-bubbling-capturing',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'event-target-vs-currenttarget',
    learningObjective: 'Distinguish `event.target` (originating deepest node) from `event.currentTarget` (the listener-owning element).',
    prompt:
      'A click listener is attached to `<button id="save-btn"><span class="icon">+</span> Save</button>`. When the user clicks right on the `<span>` icon, what are `event.target` and `event.currentTarget`?',
    options: [
      '`event.target` is the `<span>` clicked by the user, while `event.currentTarget` is `<button id="save-btn">` where the handler runs',
      '`event.target` is `<button>`, while `event.currentTarget` is `<span>`',
      'Both `event.target` and `event.currentTarget` equal `document.body`',
      '`event.target` becomes `null` whenever clicking nested icons',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`target` remembers the deepest leaf element where the pointer landed, while `currentTarget` always identifies the element running the listener right now!',
      'Opposite: `target` is the leaf (`<span>`) and `currentTarget` is the bound owner (`<button>`).',
      'Only if a listener were attached to `body` would `currentTarget` be `body`.',
      '`event.target` is never `null` on a valid UI click.',
    ],
    explanation:
      'Knowing **`event.target`** (who triggered it) vs **`event.currentTarget`** (who is handling it) prevents subtle bugs when buttons wrap icons or text spans.',
    hints: ['`currentTarget` means the element CURRENTLY running its handler!'],
    lessonSectionHint: 'event.target vs event.currentTarget',
  },
  {
    id: 'dom-evt-q2',
    topicId: 'js-dom/events-bubbling-capturing',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'three-event-dispatch-phases',
    learningObjective: 'Trace the three WHATWG event phases: Capturing, Target, and Bubbling.',
    prompt:
      'What is the exact WHATWG DOM dispatch order when clicking an inner `<button>` nested inside `<body> -> <section> -> <button>`?',
    options: [
      '1) **Capturing** (`window -> document -> body -> section`), 2) **Target** (`button`), 3) **Bubbling** (`section -> body -> document -> window`)',
      '1) **Bubbling** (`button -> section`), then 2) **Capturing** (`section -> button`)',
      'Only `button` receives the event unless `window` returns `true`',
      'Events fire alphabetically by CSS `id`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Every standard DOM event travels **top-down during Capture** (triggered only by listeners registered with `{ capture: true }`), reaches the **Target**, then travels **bottom-up during Bubble** (default `addEventListener` phase)!',
      'Capture always precedes Target and Bubble.',
      'Default listeners run during Bubble upward automatically unless halted with `stopPropagation()`.',
      'Order strictly mirrors ancestor depth in the DOM tree.',
    ],
    explanation:
      'Passing `{ capture: true }` (or `true` as 3rd argument) runs a listener on the downward capture pass BEFORE inner target or bubbling handlers.',
    hints: ['Events travel down from `window` to the clicked node first, then back up.'],
    lessonSectionHint: 'Capturing, Target & Bubbling Phases',
  },
  {
    id: 'dom-evt-q3',
    topicId: 'js-dom/events-bubbling-capturing',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'capture-then-target-then-bubble-order',
    learningObjective: 'Predict exact console sequence combining `{ capture: true }` and default bubbling listeners.',
    prompt: 'Using a tiny DOM-phase dispatcher, what prints when clicking `btn` inside `panel`?',
    codeSnippet: `const log = [];
function simulateClick(chain) {
  for (const el of chain.slice(0, -1)) if (el.onCapture) el.onCapture();
  const target = chain[chain.length - 1];
  if (target.onBubble) target.onBubble();
  for (let i = chain.length - 2; i >= 0; i -= 1) {
    if (chain[i].onBubble) chain[i].onBubble();
  }
}
const panel = {
  onCapture: () => log.push("panel-capture"),
  onBubble: () => log.push("panel-bubble"),
};
const btn = { onBubble: () => log.push("btn-click") };
simulateClick([panel, btn]);
console.log(log.join(" -> "));`,
    options: [
      'panel-capture -> btn-click -> panel-bubble',
      'btn-click -> panel-bubble -> panel-capture',
      'panel-bubble -> btn-click -> panel-capture',
      'btn-click -> panel-capture',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Capture listeners fire going downward (`panel-capture`), then the clicked target fires (`btn-click`), then bubbling listeners fire going upward (`panel-bubble`).',
      'Capture runs BEFORE target and bubble.',
      'Capture descends first; bubble ascends last.',
      'All three handlers fire.',
    ],
    executionSequence: [
      'Capture pass runs `panel.onCapture()` -> `"panel-capture"`.',
      'Target `btn` fires `"btn-click"`.',
      'Bubble pass runs `panel.onBubble()` -> `"panel-bubble"`.',
    ],
    explanation:
      'Normal `addEventListener("click", fn)` registers in the bubbling phase (`capture: false`), while `{ capture: true }` hooks the initial downward pass.',
    hints: ['Follow Down (capture) -> Target -> Up (bubble).'],
    lessonSectionHint: 'Tracing Capture vs Bubble Handlers',
  },
  {
    id: 'dom-evt-q4',
    topicId: 'js-dom/events-bubbling-capturing',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'once-and-remove-listener-pattern',
    learningObjective: 'Manage listener registration and clean removal so handlers fire only once.',
    prompt:
      'Write a pure-JS dispatcher helper `addOnceHandler(emitter, eventName, handler)` for a simple `{ listeners: {}, on(e, fn), off(e, fn), emit(e, val) }` object: attach a wrapper that unregisters itself cleanly via `emitter.off(eventName, wrapper)` BEFORE calling `handler(val)`, just like native `{ once: true }`.',
    starterCode: `function addOnceHandler(emitter, eventName, handler) {
  // Attach a wrapper via emitter.on(...) that removes itself on first fire
}`,
    requirements: [
      'Call `emitter.off(eventName, wrapper)` cleanly before invoking `handler(payload)`.',
      'Forward the payload argument cleanly on the first emission only.',
    ],
    examples: [
      { input: 'addOnceHandler(bus, "open", fn); bus.emit("open", 1); bus.emit("open", 2);', output: 'fn called ONCE with 1' },
    ],
    hints: [
      'Create `function wrapper(payload) { emitter.off(eventName, wrapper); handler(payload); }` and call `emitter.on(eventName, wrapper)`.',
    ],
    testCases: [
      {
        id: 'tc-dom-once-listener',
        description: 'Invokes handler exactly once even across repeated emits',
        assertionCode: `
const seen = [];
const listeners = {};
const emitter = {
  on(e, fn) { (listeners[e] ??= []).push(fn); },
  off(e, fn) { listeners[e] = (listeners[e] || []).filter((f) => f !== fn); },
  emit(e, v) { for (const fn of [...(listeners[e] || [])]) fn(v); },
};
addOnceHandler(emitter, "ready", (v) => seen.push(v));
emitter.emit("ready", "first");
emitter.emit("ready", "second");
if (JSON.stringify(seen) !== '["first"]') {
  throw new Error("Expected only ['first'], got " + JSON.stringify(seen));
}`,
      },
    ],
    referenceSolution: `function addOnceHandler(emitter, eventName, handler) {
  function wrapper(payload) {
    emitter.off(eventName, wrapper);
    handler(payload);
  }
  emitter.on(eventName, wrapper);
}`,
    solutionWalkthrough: [
      'Give `wrapper` an explicit name so it holds its exact function reference for `emitter.off`.',
      'Detach before invoking `handler(payload)` so even re-entrant emits don’t double-fire.',
    ],
    explanation:
      'In real DOM code, `{ once: true }` (or `AbortController` `signal`) prevents listener accumulation and stale callbacks across component/page transitions.',
    lessonSectionHint: 'Listener Lifecycle & { once: true }',
  },
  {
    id: 'dom-evt-q5',
    topicId: 'js-dom/events-bubbling-capturing',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'events-that-do-not-bubble',
    learningObjective: 'Know which common browser events (`focus`, `blur`, `mouseenter`) do NOT bubble vs `focusin`/`focusout`.',
    prompt:
      'Why does attaching a `focus` listener directly to a parent `<form>` fail to detect individual `<input>` elements receiving focus, and which bubbling event fixes it?',
    options: [
      '`focus` and `blur` do NOT bubble; listen to `focusin` / `focusout` (or pass `{ capture: true }`) on `<form>` instead',
      '`focus` bubbles infinitely and gets blocked by the browser',
      '`<input>` elements never dispatch keyboard/focus events',
      'Renaming the event to `onFocus` makes `focus` bubble',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Knowing that `focus`/`blur`/`mouseenter` stay local (no bubble) while `focusin`/`focusout`/`mouseover` bubble solves delegated focus tracking cleanly!',
      '`focus` does not bubble at all.',
      '`<input>` dispatches both `focus` (non-bubbling) and `focusin` (bubbling).',
      'Event names in `addEventListener` are lowercase DOM event types (`"focusin"`).',
    ],
    explanation:
      '`focusin` and `focusout` were specifically standardized so parent forms can handle focus changes across many fields cleanly.',
    hints: ['Compare `focus` vs `focusin` in the WHATWG UI Events spec.'],
    lessonSectionHint: 'Events That Do Not Bubble (focus vs focusin)',
  },

  // =========================================================================
  // 4. js-dom/event-delegation-and-defaults (5 questions)
  // =========================================================================
  {
    id: 'dom-del-q1',
    topicId: 'js-dom/event-delegation-and-defaults',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'why-event-delegation-works',
    learningObjective: 'Explain why attaching one bubbling listener to a stable parent beats adding listeners to 100 dynamic rows.',
    prompt:
      'Why does attaching ONE click listener on `<ul id="todo-list">` instead of attaching individual listeners onto every `<li><button data-delete>X</button></li>` solve two problems at once?',
    options: [
      'It consumes O(1) listener memory AND automatically works for new rows inserted later without re-binding listeners',
      'Because `<ul>` tags disable bubbling so child elements cannot be clicked',
      'Because `<button>` elements throw errors if given individual listeners',
      'Because event delegation skips the Capturing phase',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Since clicks bubble upward to `#todo-list`, checking `event.target.closest("button[data-delete]")` handles existing AND future dynamic rows with a single listener!',
      'Delegation DEPENDS on bubbling upward to `<ul>`.',
      'Individual listeners work fine for a few static buttons, just inefficient for dynamic lists.',
      'Capture still runs as usual.',
    ],
    explanation:
      'Event delegation leverages **event bubbling** + **`closest()`** to manage dynamic lists cleanly with minimal memory and zero re-binding.',
    hints: ['What happens automatically when you add a new `<li>` later if only `<ul>` owns the listener?'],
    lessonSectionHint: 'How Event Delegation Works',
  },
  {
    id: 'dom-del-q2',
    topicId: 'js-dom/event-delegation-and-defaults',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'preventdefault-vs-stoppropagation',
    learningObjective: 'Distinguish cancelling default browser actions (`preventDefault`) from halting parent bubbling (`stopPropagation`).',
    prompt:
      'Inside a `<form>` submit handler, which method stops the browser from reloading the page, and why is calling `stopPropagation()` usually unnecessary or even harmful there?',
    options: [
      '`event.preventDefault()` cancels the browser’s native navigation/form-reload action, whereas `stopPropagation()` blocks ancestor listeners (such as analytics or modal dismiss trackers) from seeing the event',
      '`event.stopPropagation()` cancels form reload AND keeps parent listeners running',
      '`return false` inside `addEventListener` always cancels page reloads',
      '`preventDefault()` removes all click listeners from the page',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`preventDefault()` = skip built-in browser behavior (form GET/POST reload, link navigation); `stopPropagation()` = silence parent DOM listeners — avoid unnecessary `stopPropagation()` because it breaks outside-click dropdown closers and analytics!',
      'False: `stopPropagation()` stops ancestor notification, NOT default browser reload!',
      '`return false` does NOT call `preventDefault()` in `addEventListener` (that old quirk only lived in inline HTML handlers / jQuery).',
      '`preventDefault()` leaves listeners intact cleanly.',
    ],
    explanation:
      'Always keep `preventDefault()` (cancel browser default) and `stopPropagation()` (block tree bubbling) mentally distinct.',
    hints: ['Which method stops the browser page reload vs stopping ancestor handlers?'],
    lessonSectionHint: 'preventDefault vs stopPropagation',
  },
  {
    id: 'dom-del-q3',
    topicId: 'js-dom/event-delegation-and-defaults',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'delegation-closest-guard',
    learningObjective: 'Fix a naive delegated handler that checks `event.target.tagName` instead of `closest()` and fails when clicking an inner `<span>`.',
    prompt:
      'This delegated list handler checks `if (event.target.dataset?.action === "remove")`, so clicking an icon `<span>` nested INSIDE the remove `<button>` misses completely! Using the provided `closestAttr(el, attr)` helper, fix `handleDelegatedClick(containerEl, event, removedIds)` so clicking either the `<button>` or any descendant inside it finds the button with `data-remove-id` and verifies it stays inside `containerEl`.',
    codeSnippet: `function handleDelegatedClick(containerEl, event, removedIds) {
  if (event.target && event.target.dataset && event.target.dataset.removeId) {
    removedIds.push(event.target.dataset.removeId);
  }
}`,
    starterCode: `function handleDelegatedClick(containerEl, event, removedIds) {
  if (event.target && event.target.dataset && event.target.dataset.removeId) {
    removedIds.push(event.target.dataset.removeId);
  }
}`,
    requirements: [
      'Use `event.target.closest("[data-remove-id]")` (provided on simulated targets in test).',
      'Verify `containerEl.contains(btn)` so ancestor elements outside the list are ignored safely.',
    ],
    examples: [
      { input: 'Click lands on <span> inside <button data-remove-id="42"> inside containerEl', output: 'Pushes "42" into removedIds' },
    ],
    hints: [
      'Write `const btn = event.target?.closest?.("[data-remove-id]"); if (!btn || !containerEl.contains(btn)) return; removedIds.push(btn.dataset.removeId);`.',
    ],
    testCases: [
      {
        id: 'tc-dom-del-icon-click',
        description: 'Finds enclosing button via closest() when user clicks nested child icon',
        assertionCode: `
const container = { contains(el) { return el === btn || el === icon; } };
const btn = {
  dataset: { removeId: "item-7" },
  closest(sel) { return sel === "[data-remove-id]" ? this : null; },
};
const icon = {
  dataset: {},
  closest(sel) { return sel === "[data-remove-id]" ? btn : null; },
};
const removed = [];
handleDelegatedClick(container, { target: icon }, removed);
if (JSON.stringify(removed) !== '["item-7"]') {
  throw new Error("Expected ['item-7'] on icon click, got " + JSON.stringify(removed));
}
const outsideBtn = { dataset: { removeId: "ext" }, closest() { return this; } };
handleDelegatedClick(container, { target: outsideBtn }, removed);
if (removed.length !== 1) throw new Error("Should ignore elements outside containerEl!");`,
      },
    ],
    referenceSolution: `function handleDelegatedClick(containerEl, event, removedIds) {
  const btn = event.target?.closest?.("[data-remove-id]");
  if (!btn || !containerEl.contains(btn)) {
    return;
  }
  removedIds.push(btn.dataset.removeId);
}`,
    solutionWalkthrough: [
      'Walk upward from `event.target` via `.closest("[data-remove-id]")` so child icons resolve cleanly to their owning button.',
      'Confirm `containerEl.contains(btn)` before pushing `btn.dataset.removeId`.',
    ],
    explanation:
      'Production event delegation always uses `const match = e.target.closest(selector); if (!match || !container.contains(match)) return;`.',
    lessonSectionHint: 'Handling Nested Elements With closest() & contains()',
  },
  {
    id: 'dom-del-q4',
    topicId: 'js-dom/event-delegation-and-defaults',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'passive-scroll-listeners',
    learningObjective: 'Understand why scroll/touch listeners use `{ passive: true }` for smooth compositor scrolling.',
    prompt:
      'What does registering `window.addEventListener("touchstart", onTouch, { passive: true })` tell the browser, and what happens if your handler calls `event.preventDefault()` inside it?',
    options: [
      'It promises the handler won’t call `preventDefault()`, letting the browser scroll smoothly right away without waiting for JS; calling `preventDefault()` logs a warning and is ignored',
      'It disables scrolling permanently while `onTouch` is attached',
      'It converts `touchstart` into a synchronous blocking alert',
      'It automatically removes the listener after one scroll frame',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Without `passive: true`, browsers sometimes wait for touch handlers just in case they cancel scrolling — marking read-only scroll/wheel/touch handlers `{ passive: true }` improves responsiveness!',
      '`passive: true` enables smoother scrolling, never disables it.',
      'Scrolling stays asynchronous on the compositor thread.',
      '`{ once: true }` removes listeners after one fire; `passive` promises no cancellation.',
    ],
    explanation:
      'Use `{ passive: true }` on read-only `scroll`, `wheel`, and `touchmove` handlers when you never intend to block native scrolling.',
    hints: ['Think: why would a scroll thread otherwise have to wait for JavaScript before moving pixels?'],
    lessonSectionHint: 'Passive Event Listeners for Smooth Scrolling',
  },
  {
    id: 'dom-del-q5',
    topicId: 'js-dom/event-delegation-and-defaults',
    type: 'predict-output',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'stop-vs-stop-immediate-propagation',
    learningObjective: 'Differentiate `stopPropagation()` (stops ancestors) from `stopImmediatePropagation()` (also stops sibling listeners on the same node).',
    prompt: 'Two click listeners live on `btn`, and one lives on `parent`. Listener A calls `stopPropagation()` (NOT `stopImmediatePropagation()`). What logs?',
    codeSnippet: `const log = [];
function dispatch(btnListeners, parentListeners) {
  let stoppedAncestors = false;
  let stoppedAll = false;
  const evt = {
    stopPropagation() { stoppedAncestors = true; },
    stopImmediatePropagation() { stoppedAncestors = true; stoppedAll = true; },
  };
  for (const fn of btnListeners) {
    if (stoppedAll) break;
    fn(evt);
  }
  if (!stoppedAncestors) {
    for (const fn of parentListeners) fn(evt);
  }
}
dispatch(
  [(e) => { log.push("btn-1"); e.stopPropagation(); }, () => log.push("btn-2")],
  [() => log.push("parent")]
);
console.log(log.join(","));`,
    options: ['btn-1,btn-2', 'btn-1', 'btn-1,btn-2,parent', 'btn-1,parent'],
    correctOptionIndex: 0,
    optionExplanations: [
      '`stopPropagation()` blocks **parent** bubbling cleanly (`"parent"` skipped), yet remaining listeners attached to the **same element** (`"btn-2"`) still execute unless `stopImmediatePropagation()` was called!',
      '`btn-1` only happens with `stopImmediatePropagation()`.',
      '`parent` was skipped because `stoppedAncestors` became `true`.',
      '`btn-2` stays intact on `btn`.',
    ],
    executionSequence: [
      '`btn-1` logs and calls `stopPropagation()` (blocking ancestor propagation only).',
      'Second listener on same element `btn-2` STILL runs.',
      'Parent bubble listener is skipped.',
    ],
    explanation:
      '`stopPropagation()` silences parent elements; `stopImmediatePropagation()` silences both remaining sibling listeners on the current node AND parents.',
    hints: ['Does `stopPropagation()` halt another click listener on the SAME element?'],
    lessonSectionHint: 'stopPropagation vs stopImmediatePropagation',
  },

  // =========================================================================
  // 5. js-dom/web-storage-and-cookies-limits (5 questions)
  // =========================================================================
  {
    id: 'dom-stor-q1',
    topicId: 'js-dom/web-storage-and-cookies-limits',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'localstorage-vs-sessionstorage-vs-cookies',
    learningObjective: 'Compare lifetime, scope, size limits, and automatic HTTP header transmission across Web Storage and Cookies.',
    prompt:
      'Which comparison accurately describes `localStorage`, `sessionStorage`, and HTTP Cookies?',
    options: [
      '`localStorage` persists across restarts per origin (~5 MB), `sessionStorage` clears when that browser tab closes, and Cookies (~4 KB) can use `HttpOnly` to stay invisible to JS while automatically riding on matching HTTP requests',
      '`sessionStorage` automatically shares data across every open tab and restarts',
      '`localStorage` supports `HttpOnly` protection so scripts cannot read tokens',
      'Cookies can store 50 MB of offline video without slowing HTTP requests',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`localStorage` + `sessionStorage` are JS-accessible Web Storage APIs (never send automatically over HTTP, ALWAYS readable by XSS!), whereas Cookies (~4 KB) ride along HTTP requests and support **`HttpOnly`** server-set flags!',
      '`sessionStorage` is isolated strictly to a single tab session.',
      'Web Storage (`localStorage`/`sessionStorage`) NEVER has `HttpOnly` — ANY script on the page can read them!',
      'Cookies top out around ~4 KB per cookie and add header overhead to requests.',
    ],
    explanation:
      'Never store sensitive auth secrets in `localStorage` if an XSS flaw could exfiltrate them — server-issued `HttpOnly; Secure; SameSite` cookies stay invisible to `document.cookie` JS.',
    hints: ['Which storage API supports the `HttpOnly` flag hiding data from `document.cookie` scripts?'],
    lessonSectionHint: 'localStorage, sessionStorage & Cookies Compared',
  },
  {
    id: 'dom-stor-q2',
    topicId: 'js-dom/web-storage-and-cookies-limits',
    type: 'predict-output',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'storage-coerces-all-values-to-strings',
    learningObjective: 'See why Web Storage stores ONLY strings — forcing `JSON.stringify` / `JSON.parse` for objects and booleans.',
    prompt: 'A simulated key-value store converts every stored value via `String(val)`. What surprising types come back?',
    codeSnippet: `const map = {};
const store = {
  setItem(k, v) { map[k] = String(v); },
  getItem(k) { return k in map ? map[k] : null; },
};
store.setItem("dark", false);
store.setItem("prefs", { theme: "light" });
console.log(Boolean(store.getItem("dark")) + "|" + store.getItem("prefs"));`,
    options: [
      'true|[object Object]',
      'false|{"theme":"light"}',
      'false|[object Object]',
      'true|undefined',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Writing `false` turns into the non-empty string `"false"` (which is **truthy**!!), and raw objects turn into useless `"[object Object]"` unless wrapped in `JSON.stringify`!',
      '`JSON.stringify` was NOT used here, so coercion turns `false` into `"false"` and objects into `"[object Object]"`.',
      '`Boolean("false")` in JS is `true`!',
      'Stored values become strings, never `undefined`.',
    ],
    executionSequence: [
      '`setItem("dark", false)` stores `"false"`.',
      '`Boolean("false")` evaluates truthy (`true`!).',
      '`setItem("prefs", obj)` stores `"[object Object]"`.',
    ],
    explanation:
      'Web Storage entries MUST be strings — serialize structured preferences with `JSON.stringify()` and deserialize defensively with `try { JSON.parse(...) }`.',
    hints: ['In JavaScript, is the non-empty string `"false"` truthy or falsy?'],
    lessonSectionHint: 'Why Web Storage Only Stores Strings',
  },
  {
    id: 'dom-stor-q3',
    topicId: 'js-dom/web-storage-and-cookies-limits',
    type: 'code',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'defensive-json-storage-read',
    learningObjective: 'Read JSON settings from a storage adapter safely without crashing on missing keys, corrupt strings, or blocked storage.',
    prompt:
      'Write `readStoredPrefs(storage, key, fallback)` that reads `storage.getItem(key)` inside `try/catch`: if reading throws, value is `null`, or `JSON.parse` throws a `SyntaxError`, return `fallback`; otherwise return the parsed value.',
    starterCode: `function readStoredPrefs(storage, key, fallback) {
  // Read storage.getItem(key) and JSON.parse defensively with fallback
}`,
    requirements: [
      'Guard both `storage.getItem(key)` throwing (`SecurityError` in strict privacy contexts) and corrupt `JSON.parse`.',
      'Preserve valid falsy parsed values like `false`, `0`, or `""` instead of falling back wrongly!',
    ],
    examples: [
      { input: 'storage.getItem("ok") -> \'false\'', output: 'false (not fallback!)' },
      { input: 'storage.getItem("bad") -> "{corrupt"', output: 'fallback' },
    ],
    hints: [
      'Inside `try { const raw = storage.getItem(key); if (raw === null) return fallback; return JSON.parse(raw); } catch { return fallback; }`.',
    ],
    testCases: [
      {
        id: 'tc-dom-stor-safe-read',
        description: 'Handles missing keys, valid falsy JSON, corrupt JSON, and throwing storage',
        assertionCode: `
const okStore = { getItem(k) { return k === "f" ? "false" : k === "bad" ? "{oops" : null; } };
if (readStoredPrefs(okStore, "f", true) !== false) throw new Error("Must preserve parsed false!");
if (readStoredPrefs(okStore, "bad", "def") !== "def") throw new Error("Corrupt JSON should return fallback");
if (readStoredPrefs(okStore, "missing", 99) !== 99) throw new Error("null key should return fallback");
const throwing = { getItem() { throw new Error("SecurityError"); } };
if (readStoredPrefs(throwing, "k", "safe") !== "safe") throw new Error("Should catch storage access error");`,
      },
    ],
    referenceSolution: `function readStoredPrefs(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    if (raw === null || raw === undefined) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}`,
    solutionWalkthrough: [
      'Wrap both `getItem` and `JSON.parse` inside `try / catch` because restricted iframes throw on read and users/extensions can corrupt values.',
      'Check `raw === null` before parsing so parsed JSON values like `false` or `0` return cleanly.',
    ],
    explanation:
      'Production storage wrappers ALWAYS catch both `SecurityError`/`QuotaExceededError` on access AND `SyntaxError` on `JSON.parse`.',
    lessonSectionHint: 'Safe JSON Read & Error Guards',
  },
  {
    id: 'dom-stor-q4',
    topicId: 'js-dom/web-storage-and-cookies-limits',
    type: 'find-bug',
    mode: 'code-fix',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'handle-quota-exceeded-write',
    learningObjective: 'Catch `QuotaExceededError` cleanly when saving to `localStorage`.',
    prompt:
      'This `saveDraft(storage, key, obj)` crashes the entire editor when private browsing or a full 5 MB quota throws during `setItem`! Wrap serialization and `storage.setItem` cleanly in `try / catch`, returning `{ saved: true }` on success and `{ saved: false, error: err.message }` if `setItem` or `JSON.stringify` throws.',
    codeSnippet: `function saveDraft(storage, key, obj) {
  storage.setItem(key, JSON.stringify(obj));
  return { saved: true };
}`,
    starterCode: `function saveDraft(storage, key, obj) {
  storage.setItem(key, JSON.stringify(obj));
  return { saved: true };
}`,
    requirements: [
      'Return `{ saved: true }` after `storage.setItem(key, JSON.stringify(obj))` succeeds.',
      'Catch exceptions cleanly and return `{ saved: false, error: err instanceof Error ? err.message : String(err) }`.',
    ],
    examples: [
      { input: 'storage.setItem throws QuotaExceededError', output: '{ saved: false, error: "QuotaExceededError" }' },
    ],
    hints: ['Wrap lines inside `try { ... return { saved: true }; } catch (err) { return { saved: false, error: err instanceof Error ? err.message : String(err) }; }`.'],
    testCases: [
      {
        id: 'tc-dom-stor-quota',
        description: 'Returns structured failure when storage throws QuotaExceededError',
        assertionCode: `
const data = {};
const ok = { setItem(k, v) { data[k] = v; } };
const res1 = saveDraft(ok, "draft", { title: "Hi" });
if (!res1.saved || data.draft !== '{"title":"Hi"}') throw new Error("Save failed: " + JSON.stringify(res1));
const full = { setItem() { throw new Error("QuotaExceededError"); } };
const res2 = saveDraft(full, "draft", { big: 1 });
if (res2.saved !== false || res2.error !== "QuotaExceededError") throw new Error("Should handle error cleanly: " + JSON.stringify(res2));`,
      },
    ],
    referenceSolution: `function saveDraft(storage, key, obj) {
  try {
    storage.setItem(key, JSON.stringify(obj));
    return { saved: true };
  } catch (err) {
    return {
      saved: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}`,
    solutionWalkthrough: [
      'Place both `JSON.stringify(obj)` (which can throw on circular refs or BigInt) and `storage.setItem(...)` (which throws `QuotaExceededError` or `SecurityError`) inside `try`.',
      'Return structured `{ saved: false, error }` so callers keep working cleanly.',
    ],
    explanation:
      'Because Web Storage has tight ~5 MB synchronous limits and throws on disabled storage or circular JSON objects, writes must ALWAYS be wrapped in `try/catch`.',
    lessonSectionHint: 'Handling QuotaExceededError Safely',
  },
  {
    id: 'dom-stor-q5',
    topicId: 'js-dom/web-storage-and-cookies-limits',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'storage-event-cross-tab-sync',
    learningObjective: 'Know how the `window` `"storage"` event notifies OTHER tabs in the same origin.',
    prompt:
      'When Tab A calls `localStorage.setItem("theme", "dark")`, which browser tabs actually receive the `"storage"` window event?',
    options: [
      'ONLY **other** open tabs/windows sharing the same origin — NEVER Tab A itself that triggered the write',
      'Only Tab A that triggered the write',
      'Both Tab A and every unrelated third-party website',
      'Only `sessionStorage` dispatches `"storage"` across tabs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      '`window.addEventListener("storage", fn)` lets multiple tabs stay in sync (e.g., logging out cleanly across open tabs), and fires ONLY in other tabs!',
      'The writing tab updates itself directly; `"storage"` specifically notifies peer tabs.',
      'Origin isolation strictly limits `"storage"` events to exact scheme + host + port.',
      '`sessionStorage` never spans multiple tabs.',
    ],
    explanation:
      'Listening to `"storage"` on `window` lets tabs react instantly when a peer tab logs out or flips theme preference in `localStorage`.',
    hints: ['Does the tab executing `setItem` receive `"storage"` itself?'],
    lessonSectionHint: 'Cross-Tab Sync With the storage Event',
  },

  // =========================================================================
  // 6. js-dom/timers-raf-and-web-workers (5 questions)
  // =========================================================================
  {
    id: 'dom-tim-q1',
    topicId: 'js-dom/timers-raf-and-web-workers',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'beginner',
    conceptTag: 'settimeout-is-minimum-delay-not-exact',
    learningObjective: 'Understand why `setTimeout(fn, 100)` guarantees AT LEAST 100ms (minimum delay), never exact wall-clock firing.',
    prompt:
      'You schedule `setTimeout(logTime, 50)`, and immediately after, a heavy synchronous loop blocks the main thread for 300ms. When will `logTime` run?',
    options: [
      'After >= 300ms (once the Call Stack finishes AND any higher-priority Microtasks drain), because timer delays specify only a **minimum** wait time',
      'At exactly 50ms by interrupting the heavy loop mid-iteration',
      'Never — delayed timers older than 100ms are dropped automatically',
      'On a hidden second CPU thread at 50ms while the loop runs',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'JavaScript runs-to-completion on one main thread per agent: NO timer callback can preempt synchronous work already occupying the Call Stack!',
      'Run-to-completion forbids interrupting active stack frames.',
      'Timers wait cleanly in the host queue; they aren’t dropped just because the main thread was busy.',
      'Only Web Workers run separate threads; `setTimeout` runs back on the same main UI thread!',
    ],
    explanation:
      'Timer delays mean **"no earlier than N ms"** (and browsers also throttle background tabs to ~1000ms+ to save battery). Compute real elapsed time from `performance.now()` rather than counting timer ticks!',
    hints: ['Can `setTimeout` cut inside a blocking synchronous `while` loop?'],
    lessonSectionHint: 'Why setTimeout Drifts & Minimum Delay',
  },
  {
    id: 'dom-tim-q2',
    topicId: 'js-dom/timers-raf-and-web-workers',
    type: 'mcq',
    difficulty: 'beginner',
    skillTier: 'easy',
    conceptTag: 'raf-vs-settimeout-animations',
    learningObjective: 'Know why visual DOM animations use `requestAnimationFrame` rather than fixed `setTimeout(..., 16)`.',
    prompt:
      'Why is `requestAnimationFrame(step)` superior to `setInterval(step, 16)` for smooth browser animations?',
    options: [
      '`requestAnimationFrame` aligns callbacks right before the browser’s actual monitor repaint (60Hz/120Hz cleanly!), passes a precise `DOMHighResTimeStamp`, and auto-pauses when tabs are hidden',
      '`requestAnimationFrame` runs on a separate background Web Worker off the DOM thread',
      '`setInterval(step, 16)` ignores CSS layouts so it always stays 60fps',
      '`requestAnimationFrame` skips paint and only updates audio buffers',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Matching display vsync dynamically (whether 60Hz, 90Hz, or 120Hz) prevents ugly torn/dropped frames AND pauses work in background tabs cleanly!',
      'rAF runs on the main UI thread right before Paint, making DOM measurements/updates frame-aligned.',
      'Fixed 16ms `setInterval` drifts out of phase with 60Hz/120Hz vsync and wastes battery in background tabs.',
      'rAF exists specifically for visual frame rendering.',
    ],
    explanation:
      'Always use `requestAnimationFrame` + delta time (`now - lastTime`) for visual animations, and remember to store/cancel its ID via `cancelAnimationFrame(id)`.',
    hints: ['What happens on a 120Hz screen or background tab when using hardcoded 16ms intervals?'],
    lessonSectionHint: 'requestAnimationFrame & Frame Sync',
  },
  {
    id: 'dom-tim-q3',
    topicId: 'js-dom/timers-raf-and-web-workers',
    type: 'scenario',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'web-worker-cpu-offload-no-dom',
    learningObjective: 'Know what Web Workers unlock (true background threads for CPU work) and what they CANNOT access (`document`, DOM).',
    prompt:
      'Clicking "Analyze 50,000 CSV Rows" freezes the page UI for 4 seconds. Your teammate proposes moving the CSV parsing loop into a **Web Worker**, updating `document.getElementById("status")` inside the Worker while it loops. What happens?',
    options: [
      'Moving heavy parsing to a Web Worker keeps the UI responsive, BUT the Worker throws because **`document` / `window` DOM APIs do NOT exist inside a Worker** — send progress via `postMessage` to the main thread to update the DOM instead!',
      'Both parsing AND direct `document.getElementById` calls succeed seamlessly inside the Worker',
      'Web Workers freeze the main UI even longer while parsing runs',
      'Web Workers share direct live object references instead of cloning via `postMessage`',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Workers execute ECMAScript + `fetch`/timers on an isolated OS thread with ZERO DOM access (preventing data races!); communicate results cleanly back with `postMessage(data)`!',
      'Accessing `document` inside a Worker throws `ReferenceError: document is not defined`.',
      'Offloading heavy CPU loops to a Worker keeps main-thread clicks & animations smooth!',
      '`postMessage` clones data via structured clone (or transfers `ArrayBuffer` ownership) rather than sharing mutable DOM/JS objects.',
    ],
    explanation:
      'Use **Web Workers** for heavy CPU computation (parsing, filtering, cryptography, canvas `OffscreenCanvas`), never direct DOM updates — bridge updates cleanly via `postMessage`.',
    hints: ['Do Web Workers have direct access to `document`?'],
    lessonSectionHint: 'Web Workers & postMessage Architecture',
  },
  {
    id: 'dom-tim-q4',
    topicId: 'js-dom/timers-raf-and-web-workers',
    type: 'code',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'recursive-settimeout-vs-setinterval',
    learningObjective: 'Use self-scheduling recursive `setTimeout` rather than blind `setInterval` so slow ticks never overlap.',
    prompt:
      'Write `pollSteps(runTick, count, delayMs)` using **recursive `setTimeout`** (NO `setInterval`!) that invokes `runTick(stepIndex)` for `stepIndex = 1 ... count`, scheduling the next tick ONLY AFTER `runTick` completes cleanly, returning a Promise that resolves with total ticks run once all `count` ticks finish.',
    starterCode: `function pollSteps(runTick, count, delayMs) {
  // Schedule recursive setTimeout ticks sequentially and resolve count when done
}`,
    requirements: [
      'Resolve immediately with `0` if `count <= 0`.',
      'Invoke `runTick(step)` for steps `1..count`, scheduling next `setTimeout` cleanly after each call finishes.',
    ],
    examples: [
      { input: 'await pollSteps((i) => log.push(i), 3, 5)', output: 'Resolves 3 cleanly with log === [1, 2, 3]' },
    ],
    hints: [
      'Return `new Promise((resolve, reject) => { let step = 0; function next() { if (step >= count) { resolve(step); return; } setTimeout(() => { try { step += 1; runTick(step); next(); } catch (err) { reject(err); } }, delayMs); } next(); });`.',
    ],
    testCases: [
      {
        id: 'tc-dom-recursive-timeout',
        description: 'Runs exact step count cleanly in sequence via chained setTimeout',
        assertionCode: `
const seen = [];
const total = await pollSteps((n) => seen.push(n), 3, 5);
if (total !== 3 || JSON.stringify(seen) !== '[1,2,3]') {
  throw new Error("Wrong tick sequence: total=" + total + " seen=" + JSON.stringify(seen));
}
if ((await pollSteps(() => {}, 0, 5)) !== 0) throw new Error("Zero count should resolve 0");`,
      },
    ],
    referenceSolution: `function pollSteps(runTick, count, delayMs) {
  return new Promise((resolve, reject) => {
    if (count <= 0) {
      resolve(0);
      return;
    }
    let step = 0;
    function scheduleNext() {
      setTimeout(() => {
        try {
          step += 1;
          runTick(step);
          if (step >= count) {
            resolve(step);
            return;
          }
          scheduleNext();
        } catch (err) {
          reject(err);
        }
      }, delayMs);
    }
    scheduleNext();
  });
}`,
    solutionWalkthrough: [
      'Schedule the next `setTimeout` inside the previous timer callback ONLY AFTER `runTick(step)` returns.',
      'Reject cleanly if `runTick` throws instead of silently repeating broken ticks forever.',
    ],
    explanation:
      'Recursive `setTimeout` guarantees a clean gap AFTER slow tasks finish instead of stacking concurrent calls back-to-back like `setInterval`.',
    lessonSectionHint: 'Chained setTimeout vs Overlapping setInterval',
  },
  {
    id: 'dom-tim-q5',
    topicId: 'js-dom/timers-raf-and-web-workers',
    type: 'mcq',
    difficulty: 'intermediate',
    skillTier: 'intermediate',
    conceptTag: 'intersection-observer-lazy-scroll',
    learningObjective: 'Know why `IntersectionObserver` beats noisy `scroll` handlers for lazy loading and visibility checks.',
    prompt:
      'Why do engineers prefer `IntersectionObserver` over `window.addEventListener("scroll", ...)` + `getBoundingClientRect()` for lazy-loading images and infinite scroll sentinels?',
    options: [
      '`IntersectionObserver` tracks viewport overlap asynchronously inside browser layout internals without triggering forced synchronous reflow (`getBoundingClientRect`) on every scroll pixel',
      '`IntersectionObserver` runs on Node.js servers to pre-render HTML',
      '`getBoundingClientRect()` is asynchronous and slower to type',
      '`scroll` events do not fire on modern touchscreens',
    ],
    correctOptionIndex: 0,
    optionExplanations: [
      'Reading `getBoundingClientRect()` inside rapid `scroll` listeners risks layout thrashing on the main thread; `IntersectionObserver` notifies ONLY when thresholds cross cleanly!',
      '`IntersectionObserver` is a browser Host Web API.',
      '`getBoundingClientRect()` is synchronous and can force layout recalculation when interleaved with DOM writes.',
      'Touch scrolling fires `scroll` rapidly too — making observer callbacks dramatically lighter.',
    ],
    explanation:
      'Always disconnect observers (`observer.disconnect()` or `unobserve(el)`) once a lazy item loads or UI panel closes.',
    hints: ['Which approach avoids repeatedly querying geometry on every scroll pixel?'],
    lessonSectionHint: 'IntersectionObserver vs Manual Scroll Checks',
  },
];
