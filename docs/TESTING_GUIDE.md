# Testing & Verification Guide

## Automated Checks

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint across src/
npm run test        # Vitest suite (content, challenges, capstones, auth, privacy, server boundaries)
npm run build       # Full Next.js 16 production build (189+ static/SSG routes)
```

## What the Automated Suite Verifies

- **Content & Live Code Execution (`story-pilot.test.ts`, `stages.test.ts`, `week-1/content.test.ts`, `week-2/content.test.ts`):** Validates Story schemas, executes runnable lesson examples inside Node VM, and asserts `actualOutput === documentedOutput`.
- **Challenges & Stage Capstones (`transformation.test.ts`, `challenge-evaluator.test.ts`, `week-2-challenge-evaluator.test.ts`):** Verifies starter code fails and reference solutions pass all sample + hidden tests across all lesson challenges, 11 Real-World Builds, and all 9 Stage Capstones.
- **Server-Only & Security Boundaries (`server-architecture.test.ts`, `privacy.service.test.ts`):** Confirms zero Client Components import `@/server/`, practice answer keys are stripped before reaching the browser, cross-user session access returns `403`, scrypt passwords verify cleanly, and DPDP export/deletion remove all user records.
- **Auth Lifecycle (`transformation.test.ts`):** Verifies one-time password reset tokens, session revocation on password reset, and token replay rejection.

## Live Production SEO Verification

Start the production build (`npx next start -p 3008`) and verify:
- Every URL in `/sitemap.xml` returns HTTP `200`, has a unique `<title>`, unique `<link rel="canonical">`, single `<h1>`, and valid JSON-LD (`0` `FAQPage`).
- Legacy `/roadmap/[week]/[topic]` and alias URLs return HTTP `301`; unknown slugs return HTTP `404`.
- Private routes (`/dashboard`, `/playground`, `/revision`, `/settings`) include `noindex`.
