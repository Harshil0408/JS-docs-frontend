# AGENTS.md

# Frontend Mastery Lab - Engineering & Development Guidelines

## 1. Project Overview

Frontend Mastery Lab is a production-oriented frontend engineering learning platform.

Its purpose is to help developers deeply understand frontend technologies through:

- Practical implementations.
- Interactive visualizations.
- Code experimentation.
- Real-world engineering challenges.
- Randomized practice sessions.
- Debugging exercises.
- Conceptual explanations.
- Personalized learning progress.

The platform covers:

- JavaScript.
- TypeScript.
- React.js.
- Next.js.
- HTML and CSS.
- Browser internals.
- Web performance.
- Frontend architecture.
- Advanced frontend engineering.

This is not a traditional tutorial website.

The primary goal is to help developers understand how technologies work internally, why they exist, what problems they solve, and how to apply them in real applications.

### Core Engineering Principles

1. Correctness over shortcuts.
2. Maintainability over unnecessary abstraction.
3. Server-first architecture.
4. Performance by design.
5. Accessibility by default.
6. Strong TypeScript.
7. Real functionality over decorative UI.
8. Human-written educational content.
9. Reusable feature-based architecture.
10. Production-quality implementation.
11. Understanding over memorization.
12. Practical learning over theoretical explanations.

---

# 2. Technology Stack

Use the existing project's installed and compatible versions.

Expected stack:

| Technology      | Purpose                        |
| --------------- | ------------------------------ |
| Next.js 16      | Application framework          |
| React           | UI                             |
| TypeScript      | Type safety                    |
| Tailwind CSS v4 | Styling                        |
| shadcn/ui       | UI components                  |
| Lucide React    | Icons                          |
| Zustand         | Client-side state where needed |
| next-themes     | Theme management               |
| Monaco Editor   | Code editor                    |
| Framer Motion   | Meaningful animations          |
| Zod             | Validation                     |
| PostgreSQL      | Persistent application data    |
| Prisma          | Database ORM                   |
| Auth.js         | Authentication                 |
| Vitest          | Unit testing                   |
| Playwright      | End-to-end testing             |

Use existing dependencies whenever possible.

Before introducing a new dependency:

1. Check whether an existing package already solves the problem.
2. Evaluate its bundle size.
3. Check maintenance and compatibility.
4. Prefer lightweight alternatives.
5. Explain why the dependency is necessary.

Never install unnecessary packages for trivial functionality.

---

# 3. Mandatory Next.js Architecture Rules

## 3.1 Server Components Are the Default

Every component must be a Server Component unless client-side functionality is genuinely required.

Do not add `"use client"` by default.

A component does not need to be a Client Component just because it:

- Receives props.
- Renders arrays.
- Uses conditional rendering.
- Displays fetched data.
- Contains static content.
- Uses server-side data.
- Renders child components.
- Displays navigation links.

These operations work in Server Components.

### Client Components are permitted when required for:

- useState.
- useEffect.
- useReducer.
- Event handlers.
- Browser APIs.
- Interactive state.
- Client-side context.
- DOM manipulation.
- Browser-dependent libraries.
- Interactive visualizations.
- Monaco Editor.

### Important Rule

Never convert an entire page into a Client Component because one small section needs interactivity.

Extract the interactive section into a separate Client Component.

Example:

```text
app/
  javascript/
    [topic]/
      page.tsx

components/
  learning/
    topic-header.tsx
    topic-content.tsx
    topic-sidebar.tsx
    bookmark-button.tsx
    progress-button.tsx
    interactive-playground.tsx
```

Expected boundaries:

- page.tsx: Server Component.
- topic-header.tsx: Server Component.
- topic-content.tsx: Server Component.
- topic-sidebar.tsx: Server Component unless interactive.
- bookmark-button.tsx: Client Component if needed.
- progress-button.tsx: Client Component if needed.
- interactive-playground.tsx: Client Component.

Keep Client Components as small as reasonably possible.

Pass only the required serializable data to Client Components.

Remember that Client Components can still be prerendered by Next.js. The objective is to minimize client JavaScript and hydration, not to assume they are never rendered on the server.

## 3.2 Client Component Rules

Every `"use client"` directive must have a valid reason.

Before adding it, ask:

1. Does this component require React client hooks?
2. Does it require browser APIs?
3. Does it handle user interactions?
4. Can only the interactive portion be extracted?
5. Can the server render most of the surrounding content?

Do not use Client Components unnecessarily for:

- Static content.
- Topic descriptions.
- Learning objectives.
- Code explanations.
- SEO metadata.
- Static navigation.
- Server-fetched lists.

Do not pass unnecessary large objects into Client Components.

## 3.3 Server and Client Boundaries

Use clear boundaries between:

- Server-only services.
- Server Components.
- Client Components.
- Shared UI components.
- Browser-only utilities.

Use the `server-only` package for modules that must never enter the client bundle.

Never import database clients, secrets, private evaluation logic, or server-only services into Client Components.

---

# 4. Next.js Rendering Strategy

Do not use one rendering strategy for every route.

Select the strategy based on actual requirements.

### Static Rendering

Prefer static rendering for:

- Homepage.
- Public roadmap.
- Public topic explanations.
- Educational articles.
- Documentation.
- Public learning resources.

### Dynamic Rendering

Use dynamic rendering for:

- Authenticated dashboards.
- Personalized recommendations.
- User-specific progress.
- Private account pages.
- Pages requiring request-specific authentication.

Do not make public educational content dynamic unnecessarily.

### Incremental Static Regeneration

Use ISR when public content changes occasionally.

Use appropriate revalidation mechanisms supported by the installed Next.js version.

### Streaming

Use Suspense boundaries for independent asynchronous sections.

Do not block the entire page when separate sections can load independently.

Use:

- loading.tsx.
- Suspense.
- Meaningful skeletons.
- Error boundaries.

Avoid unnecessary loading states for content that can be statically rendered.

### Rendering Decision

Before implementing a route, determine:

1. Is the content public or private?
2. Does it depend on the current user?
3. Does it change frequently?
4. Can it be statically generated?
5. Does it require streaming?
6. Does it need client-side interaction?

Document important rendering decisions.

---

# 5. Data Fetching and Backend Communication

## 5.1 Server-Side Data Fetching

Prefer direct server-side service calls from Server Components.

Do not unnecessarily call your own API endpoints from Server Components.

Bad:

```typescript
const response = await fetch(
  "http://localhost:3000/api/topics"
);

const topics = await response.json();
```

Better:

```typescript
const topics = await topicService.getAll();
```

Use a service layer to handle business logic and data access.

## 5.2 Client-Side Data Fetching

Use client-side fetching when it provides a genuine benefit:

- Optimistic updates.
- Live interactions.
- Background synchronization.
- Frequently changing data.
- Interactive filtering.
- Client-side pagination where appropriate.

Avoid unnecessary useEffect-based fetching.

## 5.3 Data Layer Separation

Use this architecture:

```text
UI
 |
 v
Server Component / Client Component
 |
 v
Server Action / Route Handler
 |
 v
Service Layer
 |
 v
Repository Layer
 |
 v
Database
```

For static educational content:

```text
Learning Content
 |
 v
Content Registry
 |
 v
Content Service
 |
 v
Server Component
```

Do not put database queries or complicated business logic inside UI components.

## 5.4 Avoid Duplicate Requests

- Reuse fetched data where appropriate.
- Use React request memoization where applicable.
- Avoid fetching the same resource repeatedly.
- Use appropriate query strategies.
- Avoid unnecessary network requests.

---

# 6. Caching Strategy

Caching must be deliberate.

Inspect the installed Next.js version and its caching behavior before implementing caching.

Understand and correctly use available mechanisms:

- React request memoization.
- Next.js Data Cache.
- Full Route Cache.
- Router Cache.
- Cache Components, if enabled.
- fetch cache options.
- revalidatePath.
- revalidateTag.
- updateTag where supported.
- Cache profiles.

Do not blindly copy caching examples from older Next.js versions.

### Public Content

Learning content is mostly static.

Prefer static generation and appropriate caching.

Revalidate when content changes.

### Private User Data

Never share user-specific cached data between different users.

User progress, bookmarks, practice history, and private dashboard information must be isolated by authenticated user identity.

Do not cache sensitive information publicly.

### Mutations

After updates:

- Revalidate affected data.
- Refresh relevant UI state.
- Prevent stale progress information.
- Keep cache invalidation specific.

Avoid using no-store everywhere without a reason.

---

# 7. Server Actions and Route Handlers

Use the appropriate mechanism.

### Server Actions

Use for application mutations initiated by the UI:

- Marking a topic completed.
- Saving bookmarks.
- Updating user preferences.
- Updating learning progress.
- Submitting forms.

Requirements:

- Validate inputs with Zod.
- Authenticate users.
- Authorize every operation.
- Never trust client-provided user IDs.
- Handle errors.
- Revalidate affected data.
- Return structured results.

Treat Server Actions as public-facing server entry points from a security perspective.

### Route Handlers

Use for:

- HTTP APIs.
- External API consumers.
- Webhooks.
- Practice session APIs.
- Coding evaluation communication.
- File uploads.
- Third-party integrations.
- Operations requiring standard HTTP methods.

Do not create unnecessary Route Handlers for internal Server Component data fetching.

Do not use Server Actions as a replacement for every API endpoint.

---

# 8. SEO Standards

SEO is a major requirement of this project.

All public educational pages must be search-engine friendly.

Use the Next.js Metadata API.

Implement:

- Root metadata.
- Unique page titles.
- Unique meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Social sharing metadata.
- robots.ts.
- sitemap.ts.
- Dynamic generateMetadata.
- Breadcrumb structured data.
- Relevant JSON-LD schemas.

### Public Pages

Allow indexing of:

- Homepage.
- Learning roadmaps.
- Public topics.
- Public educational resources.

### Private Pages

Prevent indexing of:

- User dashboards.
- Account pages.
- Private practice sessions.
- Personal progress pages.

Do not accidentally apply noindex to public educational content.

Do not generate fake ratings, reviews, or structured data.

Ensure metadata comes from actual learning content.

---

# 9. Performance Optimization

Optimize according to actual performance measurements.

### JavaScript Optimization

- Minimize Client Components.
- Avoid unnecessary hydration.
- Use dynamic imports for heavy browser-only modules.
- Load Monaco Editor only when required.
- Lazy-load advanced interactive visualizers.
- Avoid unnecessarily large dependencies.
- Analyze bundle sizes.

### Image Optimization

Use next/image.

Implement:

- Appropriate image dimensions.
- Correct sizes attributes.
- Priority loading only for important above-the-fold images.
- Lazy loading for below-the-fold images.
- Modern image formats where supported.

### Font Optimization

Use next/font.

Avoid unnecessary external font requests.

### React Optimization

- Avoid unnecessary client-side state.
- Avoid redundant context providers.
- Avoid unnecessary effects.
- Use memoization only when justified.
- Keep component responsibilities focused.
- Avoid unnecessary rerenders.

### Core Web Vitals

Measure and improve:

- LCP.
- INP.
- CLS.

Do not claim performance improvements without measurements.

---

# 10. Layout and Provider Architecture

Keep root layouts as Server Components.

Do not make the entire application client-side just to support theme management or global state.

Example:

```tsx
// app/layout.tsx

import { ThemeProvider } from "@/components/providers/theme-provider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

The provider itself can be a Client Component.

Keep its placement as low as practical.

Avoid putting every application provider into one unnecessarily large client-side component.

---

# 11. Security and Server Boundaries

Use server-only modules for:

- Database clients.
- Authentication secrets.
- Private question answer keys.
- Evaluation logic.
- Sensitive business logic.
- Internal service integrations.

Use the server-only package to prevent accidental client imports where appropriate.

Never expose secrets through environment variables prefixed with NEXT_PUBLIC_.

Never trust client-provided:

- User IDs.
- Scores.
- Correct answers.
- Completion status.
- Permissions.

Validate and authorize every server-side operation.

---

# 12. Error Handling and Loading Experience

Implement proper Next.js conventions:

- loading.tsx.
- error.tsx.
- global-error.tsx where appropriate.
- not-found.tsx.
- notFound().
- Suspense boundaries.
- Error boundaries.

Provide useful user-friendly error messages.

Avoid exposing stack traces or sensitive server errors to users.

Use skeletons that match the actual content layout.

---

# 13. Code Quality and Architecture

Maintain a clear separation between:

- Server Components.
- Client Components.
- Server-only services.
- Client-side hooks.
- Shared UI components.
- Database repositories.
- Validation schemas.

Suggested feature-based structure:

```text
features/
  topics/
    components/
    services/
    repositories/
    hooks/
    schemas/
    types/

  practice/
    components/
    services/
    repositories/
    schemas/
    types/

  progress/
    components/
    services/
    repositories/
    schemas/
    types/

  visualizers/
    components/
    engines/
    hooks/
    types/
```

Do not introduce unnecessary abstraction.

Keep components focused and reusable.

Avoid giant components containing UI, business logic, data fetching, and validation together.

---

# 14. Educational Content: Mandatory Writing Standards

This is one of the most important rules of the entire project.

Frontend Mastery Lab is an educational product. The quality of its explanations is as important as the quality of its code.

Every learning topic and every meaningful subsection must provide a complete understanding of the concept.

The learner should naturally understand:

- Why the concept exists.
- What problem it solves.
- What happens internally.
- When it is useful.
- When it should be avoided.
- How it relates to other concepts.

IMPORTANT:

These are learning requirements, NOT mandatory section headings.

Do not create repetitive headings such as:

- Why Does It Exist?
- What Problem Does It Solve?
- What Happens Internally?
- When Should You Use It?
- When Should You Avoid It?

Instead, incorporate these explanations naturally into the teaching flow.

The writing should feel like an experienced engineer explaining a concept to another developer.

## 14.1 Natural Teaching Flow

Each topic should introduce a problem or situation that makes the concept relevant.

Explain the behavior that developers would otherwise find confusing.

Gradually introduce the underlying mechanism.

Then demonstrate how the concept solves the problem through realistic code.

Discuss practical applications and situations where another approach would be better.

Connect the explanation to concepts the learner already understands.

The writing should feel connected rather than like separate answers to a checklist.

### Example: Closures

Avoid:

"Closures are functions that remember their lexical scope. They are used for data privacy and callbacks."

Preferred teaching approach:

"Imagine you are building a bank account feature. You need to allow deposits and withdrawals, but you don't want other parts of the application to directly modify the account balance.

You could store the balance in a global variable, but that would allow unrelated code to change it.

JavaScript gives us another approach. We can create a function that holds the balance and returns smaller functions responsible for modifying or reading it.

The interesting part is that even after the outer function finishes executing, those returned functions can still access the original balance.

This works because the inner functions retain access to the lexical environment in which they were created. That behavior is called a closure.

You will encounter the same mechanism in event handlers, debouncing utilities, memoization, and other situations where a function needs to preserve access to some state."

Then demonstrate the behavior through working code and an interactive experiment.

The explanation should make the learner understand the reason behind the concept instead of simply remembering its definition.

## 14.2 Apply This Standard to Every Topic and Subtopic

This rule applies to:

- Main topics.
- Subtopics.
- Individual learning sections.
- Code examples.
- Interactive experiments.
- Practical implementations.
- Challenge descriptions.
- Concept comparisons.

Do not assume that a topic is sufficiently explained simply because it contains a definition and code example.

For example, when explaining shallow copying, don't just show:

```typescript
const copy = { ...original };
```

Explain the problem of shared nested references, demonstrate the behavior, and show when shallow copying is appropriate versus when a deep copy is required.

When explaining hoisting, don't simply state that declarations are moved to the top.

Explain how JavaScript processes declarations during environment creation, how initialization differs between var, let, and const, and how that leads to their different runtime behavior.

When explaining pure functions, connect the concept to predictable state updates, testing, debugging, and functional programming.

Every explanation should make the underlying behavior understandable.

## 14.3 Human-Written Language

All educational content must use natural, clear, human-readable English.

Avoid writing that sounds mechanically generated.

Do not use:

- Generic AI-style introductions.
- Repetitive explanations.
- Artificial motivational statements.
- Unnecessary technical jargon.
- Overly formal academic language.
- Empty paragraphs that add no understanding.
- Repeated summaries of the same concept.
- Generic conclusions after every small section.

Prefer:

- Short and meaningful paragraphs.
- Realistic situations.
- Conversational explanations.
- Accurate technical terminology.
- Clear transitions.
- Relevant code examples.
- Practical comparisons.
- Concrete examples from frontend development.

Technical accuracy must never be sacrificed for simpler language.

## 14.4 Engaging Learning Experience

Explanations should actively involve the learner.

Use questions naturally to introduce important behavior.

For example:

"Both variables currently point to the same object. What do you think happens if we modify the object through the second variable?"

Then provide an interactive experiment.

Encourage the learner to predict behavior before running code.

Show surprising results where appropriate.

Use comparisons to clarify concepts.

For example:

- var vs let vs const.
- Shallow copy vs deep copy.
- Function declaration vs function expression.
- Normal functions vs arrow functions.
- Pure functions vs impure functions.
- map vs filter vs reduce.

Do not add unnecessary questions just to make the content conversational.

Every interaction must serve a learning objective.

## 14.5 Explain Internal Behavior

When a topic involves JavaScript or browser internals, explain the actual underlying mechanism.

Examples:

- Execution context and execution phases.
- Lexical environments and scope resolution.
- Reference behavior and object mutation.
- Closures and retained lexical environments.
- Event loop and task scheduling.
- Browser rendering and layout.
- React reconciliation and rendering.
- Next.js rendering and caching.

Do not replace accurate explanations with oversimplified metaphors.

Metaphors can help, but always connect them back to the actual technical behavior.

Clearly distinguish simplified visual models from actual runtime behavior.

## 14.6 Real-World Relevance

Connect concepts to actual development scenarios.

For example:

| Concept                | Practical connection                         |
| ---------------------- | -------------------------------------------- |
| Closures               | Debouncing, memoization, private state       |
| Higher-order functions | Reusable array utilities and middleware      |
| Currying               | Configurable utilities and function reuse    |
| Composition            | Data transformation pipelines                |
| Immutability           | Predictable React state updates              |
| Promises               | API requests and asynchronous workflows      |
| Event loop             | UI responsiveness and asynchronous execution |
| Prototypes             | JavaScript inheritance and object behavior   |

Do not force irrelevant real-world examples.

Use examples that genuinely demonstrate the value of the concept.

## 14.7 Update Existing Content Retroactively

This requirement is mandatory.

Do not apply the improved writing standard only to newly created topics.

Review all existing educational content and improve it.

For the existing Week 1 JavaScript roadmap:

- Execution Context.
- Scope.
- Hoisting.
- TDZ.
- Call Stack.
- Data Types.
- Memory and References.
- Shallow Copy.
- Deep Copy.
- Garbage Collection.
- Functions.
- Callbacks.
- Higher-Order Functions.
- Closures.
- IIFEs.
- Currying.
- Partial Application.
- Function Composition.
- Pure Functions.
- Side Effects.

Review each topic and its individual sections.

Identify explanations that only provide definitions, shallow descriptions, or isolated code examples.

Rewrite them to provide a connected and complete learning experience.

Preserve technically correct material, but improve incomplete explanations.

Do not unnecessarily rewrite good content just to change its wording.

Verify all code examples after updating them.

## 14.8 Content Quality Checklist

Before publishing or marking a topic complete, verify:

- Is the concept introduced in a meaningful context?
- Does the explanation make its purpose clear?
- Does the learner understand the problem it addresses?
- Is the internal behavior explained accurately?
- Are practical use cases demonstrated?
- Are limitations and inappropriate use cases discussed where relevant?
- Are code examples realistic and correct?
- Does the explanation connect with related concepts?
- Is the writing natural and easy to understand?
- Can someone with the required prerequisites understand it without external help?

If important questions remain unanswered, improve the content.

---

# 15. Content Architecture

Keep educational content independent of the UI and user-progress database.

Prefer Content-as-Code for stable educational material.

Suggested structure:

```text
src/
  content/
    javascript/
      week-01/
        execution-context/
          metadata.ts
          content.mdx
          questions.ts
          challenges.ts

        memory-management/
          metadata.ts
          content.mdx
          questions.ts
          challenges.ts

        functions/
          metadata.ts
          content.mdx
          questions.ts
          challenges.ts

    react/
    nextjs/
    typescript/
```

Use:

- MDX for long-form educational explanations.
- TypeScript for structured metadata.
- TypeScript for question banks.
- TypeScript for challenge definitions.
- Separate visualizer configurations where appropriate.

Use stable IDs for weeks, topics, sections, questions, and challenges.

Do not use array indexes or display titles as identifiers.

Keep the content registry independent of UI components.

Do not put all educational content into one massive file.

Do not store static content in PostgreSQL without a clear requirement.

User-specific information belongs in the database.

---

# 16. Practice and Assessment Standards

Every topic should have a meaningful question bank.

Recommended initial question bank: 15-30 quality questions per topic.

Each practice session should contain exactly five randomly selected questions.

Support:

- Multiple choice.
- Predict the output.
- Find the bug.
- Code editor challenges.
- Conceptual scenarios.

Use a mixture of difficulty levels:

- Beginner.
- Intermediate.
- Advanced.

Question quality matters more than question quantity.

Every question must have:

- Stable ID.
- Clear learning objective.
- Appropriate difficulty.
- Correct expected answer.
- Accurate explanation.
- Meaningful distractors where applicable.

Avoid repetitive questions that only change variable names.

Do not reveal correct answers before submission.

Keep answer keys and evaluation logic on the server.

Evaluate coding submissions using isolated execution with appropriate security restrictions and timeouts.

Never execute untrusted learner code directly in the main application context.

Store practice history and user attempts separately from static question content.

---

# 17. Interactive Learning Standards

Interactive experiences are a major differentiator of this platform.

Every interaction must teach something meaningful.

Examples:

### Execution Context

- Step-by-step execution.
- Call stack.
- Variable environments.
- Scope chain.
- Hoisting.
- TDZ.

### Memory Management

- Object references.
- Stack-like bindings and heap objects.
- Shallow copying.
- Deep copying.
- Mutation.
- Garbage collection reachability.

### Closures

- Captured variables.
- Lexical environments.
- Private state.
- Bank account simulation.

### Higher-Order Functions

- Callback execution.
- Custom map, filter, and reduce.
- Iteration visualization.

### Currying

- Argument application.
- Partial application.
- Configurable functions.

### Function Composition

- Function pipelines.
- Transformation order.
- Intermediate results.

Rules:

- Do not create fake visualizations.
- Do not show animations disconnected from actual execution.
- Clearly communicate simulator limitations.
- Use editable examples where appropriate.
- Allow learners to experiment.
- Make controls understandable.
- Provide useful feedback.

Separate execution logic from visualization logic.

---

# 18. Database and User Progress Standards

The database should primarily manage user-specific information.

Potential entities:

- User.
- UserProfile.
- TopicProgress.
- SectionProgress.
- PracticeSession.
- QuestionAttempt.
- ChallengeSubmission.
- Bookmark.
- RevisionItem.

Never mix static educational content unnecessarily with user-specific records.

Ensure that each user's data is isolated.

Use authenticated user identity from the server.

Never trust client-provided user IDs.

Store content versions with practice sessions and submissions where necessary.

Use proper database constraints, indexes, and relationships.

Do not store unnecessary duplicated information.

---

# 19. UI and UX Standards

The application should follow a premium developer-tool design philosophy inspired by Perplexity's clean interface.

Do not directly copy its branding.

### Design Principles

- Minimal interface.
- Excellent typography.
- Clear visual hierarchy.
- Neutral backgrounds.
- Subtle borders.
- Limited shadows.
- Consistent spacing.
- Avoid excessive border radius.
- Avoid unnecessary cards.
- Avoid excessive padding.
- Avoid decorative elements without purpose.
- Smooth and lightweight animations.
- Responsive layouts.

Use shadcn/ui components where appropriate.

Use Lucide React icons.

### Light and Dark Themes

Both themes must be fully supported.

Persist theme selection.

Verify:

- Editors.
- Tooltips.
- Dialogs.
- Dropdowns.
- Code blocks.
- Visualizers.
- Charts.
- Navigation.

Never leave individual components with broken theme colors.

### UX Requirements

- Clear navigation.
- Easy-to-read explanations.
- Comfortable code reading experience.
- Understandable interactive controls.
- Useful feedback.
- Meaningful loading states.
- Proper empty states.
- Responsive mobile layouts.
- Keyboard accessibility.

Content quality takes priority over decorative design.

---

# 20. Accessibility Standards

Follow accessible UI practices.

- Use semantic HTML.
- Use proper heading hierarchy.
- Provide labels for controls.
- Ensure keyboard navigation.
- Provide visible focus states.
- Maintain sufficient color contrast.
- Do not communicate status through color alone.
- Provide accessible error messages.
- Respect reduced-motion preferences.
- Ensure interactive visualizers have understandable controls.

Do not sacrifice accessibility for visual appearance.

---

# 21. Security Standards

Treat all user input as untrusted.

- Validate server inputs with Zod.
- Authenticate protected operations.
- Authorize every mutation.
- Keep secrets server-side.
- Prevent cross-user data access.
- Protect coding execution environments.
- Apply execution timeouts.
- Restrict access to sensitive APIs.
- Handle errors without exposing internal details.
- Use secure authentication and session practices.

Never expose:

- Database credentials.
- Authentication secrets.
- Private question answers.
- Internal evaluation logic.
- Sensitive user data.

Never assume that hiding a button provides authorization.

Authorization must be enforced on the server.

---

# 22. Error Handling and Reliability

Use appropriate Next.js conventions:

- loading.tsx.
- error.tsx.
- global-error.tsx where necessary.
- not-found.tsx.
- notFound().
- Suspense.
- Error boundaries.

Provide clear, human-readable error messages.

Do not expose server stack traces.

Handle:

- Network errors.
- Validation errors.
- Authentication failures.
- Authorization failures.
- Database failures.
- Runtime errors.
- Code execution timeouts.

Avoid silent failures.

---

# 23. Testing Standards

Write tests for important functionality.

### Unit Tests

Test:

- JavaScript execution logic.
- Visualizer state transitions.
- Question selection.
- Answer evaluation.
- Progress calculations.
- Revision scheduling.
- Validation logic.
- Utility functions.

### Integration Tests

Test:

- Authentication.
- Progress updates.
- Practice session creation.
- Question submissions.
- Challenge evaluation.
- Database operations.

### End-to-End Tests

Use Playwright for important user journeys.

Examples:

1. User opens a learning topic.
2. User completes a section.
3. User starts a practice session.
4. User submits five questions.
5. User sees results.
6. User bookmarks a topic.
7. User revisits the dashboard.

Test light and dark themes.

Test responsive layouts.

Do not consider a feature complete simply because the page renders.

---

# 24. Code Style and TypeScript Standards

- Use strict TypeScript.
- Avoid any.
- Prefer explicit types for public interfaces.
- Avoid unnecessary type assertions.
- Use descriptive names.
- Keep functions focused.
- Avoid deeply nested conditions.
- Avoid duplicated logic.
- Prefer composition over unnecessarily complicated abstractions.
- Use reusable utilities where they provide genuine value.
- Keep components small and understandable.
- Handle nullable values explicitly.

Use consistent naming conventions.

Prefer clear, descriptive filenames.

Keep code and comments in English.

Do not add comments that simply repeat what the code already says.

Add comments for non-obvious decisions, limitations, and important implementation details.

---

# 25. Performance and Bundle Management

Performance is a core product requirement.

Before adding heavy functionality:

- Check whether it can be lazy-loaded.
- Check whether it needs to run in the browser.
- Check its bundle impact.
- Avoid loading it on unrelated routes.

Examples:

- Monaco Editor should load only where required.
- Advanced visualizers should load only when opened or needed.
- Heavy charts should not affect basic learning pages.
- Browser-only libraries must not break server rendering.

Avoid premature memoization.

Measure before optimizing.

Monitor Core Web Vitals:

- LCP.
- INP.
- CLS.

Prefer a fast, functional experience over unnecessary animations.

---

# 26. Development Workflow for AI Coding Agents

Every development task must follow this process.

## Step 1: Understand

Before modifying code:

1. Inspect the relevant files.
2. Understand the existing implementation.
3. Identify related components.
4. Check existing utilities and dependencies.
5. Understand existing architectural decisions.

Do not assume that something is missing without checking.

## Step 2: Plan

For non-trivial tasks:

- Explain the implementation approach.
- Identify files to modify.
- Identify potential side effects.
- Consider server/client boundaries.
- Consider SEO and rendering.
- Consider performance.
- Consider accessibility.
- Consider testing requirements.

Avoid unnecessary planning for trivial changes.

## Step 3: Implement

- Reuse existing components.
- Follow feature-based architecture.
- Preserve existing functionality.
- Avoid unrelated refactoring.
- Keep changes focused.
- Follow all rules in this document.

## Step 4: Verify

After implementation:

- Run TypeScript checks.
- Run ESLint.
- Run relevant tests.
- Run production build where appropriate.
- Check browser interactions.
- Check responsive layouts.
- Check light and dark themes.
- Verify server/client boundaries.
- Check for hydration errors.

Fix issues introduced by the changes.

Do not claim that something works without verification.

## Step 5: Document

Update relevant documentation when architectural decisions change.

Maintain:

- AGENTS.md.
- NEXTJS_ARCHITECTURE.md.
- DEVELOPMENT.md.

Keep documentation accurate and concise.

---

# 27. Future Development Rules

These guidelines apply to every future feature.

Before implementing any feature, consider:

1. Can this be rendered on the server?
2. Does it genuinely need client-side interaction?
3. Can the existing component be reused?
4. Does this introduce unnecessary dependencies?
5. Does it affect SEO?
6. Does it introduce additional JavaScript?
7. Does it require persistent user data?
8. Is the implementation secure?
9. Is the user experience understandable?
10. Can it be tested?

Never choose a client-heavy architecture simply because it is easier to implement.

Never sacrifice educational quality to add more topics quickly.

Never sacrifice code quality to finish a feature faster.

---

# 28. Final Product Quality Standard

Frontend Mastery Lab should become a platform that developers genuinely enjoy using to improve their frontend engineering skills.

The application must provide:

- Technically accurate educational material.
- Human-written explanations.
- Clear and connected teaching.
- Interactive visual learning.
- Practical implementation challenges.
- Meaningful assessments.
- Personalized learning progress.
- Excellent performance.
- Search-engine-friendly public content.
- Accessible and responsive UI.
- Secure backend operations.
- Maintainable architecture.

A topic is not complete just because its page exists.

It is complete when the learner can understand the concept, see how it behaves, experiment with it, and apply it independently.

**The ultimate objective is not to help developers memorize frontend concepts. It is to help them become better frontend engineers.**

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
