# Privacy Engineering & DPDP Implementation Guide

> **Scope & Limitations:** This document describes technical privacy, security, consent, and data-lifecycle controls currently implemented in Frontend Mastery Lab, grounded in India’s **Digital Personal Data Protection Act, 2023 (DPDP Act)** and **DPDP Rules, 2025**. It is **not legal advice** and does not assert legal compliance prior to owner configuration and qualified Indian legal review.

---

## 1. Jurisdictional & Phased Commencement Context (India)

Based on notifications issued by the Ministry of Electronics and Information Technology (MeitY), Government of India (**G.S.R. 843(E)** and **G.S.R. 846(E)**, notified **13 November 2025**):

1. **Phase 1 — In Force (13 November 2025):**
   - DPDP Act ss. 1(2), 2, 18–26, 35, 38–43, 44(1)&(3); DPDP Rules 1, 2, 17–21.
   - Definitions and establishment/procedures of the **Data Protection Board of India (DPBI)**.
2. **Phase 2 — In Force (13 November 2026):**
   - DPDP Act s. 6(9), s. 27(1)(d); DPDP Rule 4.
   - Regulatory framework for Consent Managers.
3. **Phase 3 — Scheduled (13 May 2027, subject to any future Government notifications):**
   - DPDP Act ss. 3–5, 6(1)–(8)&(10), 7–17, remaining s. 27, 28–34, 36–37, 44(2); DPDP Rules 3, 5–16, 22, 23.
   - Core Data Fiduciary duties (standalone privacy notice, unbundled revocable consent mechanics, reasonable security safeguards, breach reporting, verifiable parental consent for children `<18`, and Data Principal rights of access, correction, erasure, grievance redressal, and nomination).

While Phase 3 obligations approach commencement, existing obligations under the **Information Technology Act, 2000** (including reasonable security expectations under Section 43A until repealed by DPDP Act Section 44(2)) remain relevant. Building clean consent, minimization, export, and deletion engineering now avoids brittle retrofitting later.

---

## 2. Implemented Architecture & Controls

### A. Data Collection & Minimization
- **Authentication (`src/app/register`, `ProfileAccountDialog.tsx`, `src/server/services/auth.service.ts`):**
  - Collects only lowercase `username`, optional `displayName`, and user password. Zero email, phone number, government ID, or date of birth fields exist.
  - Passwords are salted with 16 random bytes and hashed using `crypto.scryptSync`, checked with `crypto.timingSafeEqual`.
- **Guest Mode:** Anonymous learners only receive an `anon_<uuid>` signed `HttpOnly` cookie on write actions (`ensureWritableServerSession`).

### B. Standalone Privacy Notice & Consent Architecture (`src/config/legal.ts`, `src/types/privacy.ts`)
- **Independent Notice (`RegisterFormClient` & `ContactFormClient`):** Displays data categories, purposes, and link to `/privacy-policy` before personal data is submitted.
- **Unbundled Consent (`OPTIONAL_CONSENT_PURPOSES`):**
  - Optional purposes (`optional_product_updates`, `optional_curriculum_research`) always default to **unchecked (`false`)** and are never tied as a condition of account registration or Terms acceptance.
  - Every grant or withdrawal stores `{ purpose, granted, noticeVersion, updatedAt }` inside `.fml-data/privacy/<ownerId>.json`.
- **Instant Consent Withdrawal (`src/app/actions/privacy.actions.ts`, `/privacy-rights`):** Clicking **Withdraw Consent** immediately sets `granted: false` and logs an audit entry under `consent_withdrawal`.

### C. Children & Minimum Age Policy (`< 18`)
- Under DPDP Act s. 2(f), an individual under **18 years of age** is a child.
- Account registration requires explicit affirmative confirmation of **18 years or older** (`adultConfirmed: z.literal(true)` in `registerProfileAction`, plus server guard inside `registerServerProfile`).
- Because an age checkbox alone is **not** verifiable parental consent under DPDP Act s. 9 / DPDP Rules, under-18 registration is deliberately excluded rather than claiming parental verification. No targeted advertising or child profiling exists.

### D. Access Controls & Server Boundaries
- Public routes (`/`, `/features`, `/about`, `/contact`, `/privacy-policy`, `/terms`, `/cookie-policy`, `/roadmap/...`, `/projects/...`) render without requiring login and never import `@/server/` modules into Client Components.
- Session identity is verified strictly from the HMAC-signed `HttpOnly` cookie `fml_session` on the server — client-supplied user IDs are never trusted.
- Practice quiz checking enforces `session.ownerId === ownerId`, returning `403` on cross-user access.
- Personal data export (`GET /api/privacy/export`, `exportPersonalDataAction`) and account erasure (`deleteAccountAction`) require authenticated profile sessions (`401` otherwise).

### E. Data Export Workflow (`exportAuthenticatedPersonalData`)
- Returns clean JSON containing `profile` (`id`, `username`, `displayName`, `createdAt` — excluding `salt` and `passwordHash`), `learningState`, and `privacyRecord`.
- Export route sends `Cache-Control: no-store` and `Content-Disposition: attachment`.

### F. Full Account & Data Deletion Workflow (`deleteAuthenticatedAccountCompletely`)
- Requires authenticated session AND typed confirmation (`DELETE` or exact username).
- Deletes or removes ALL personal records rather than flipping an `isDeleted` flag:
  1. Removes user entry from `.fml-data/profiles.json`.
  2. Deletes `.fml-data/progress/<ownerId>.json`.
  3. Scans `.fml-data/sessions/*.json` and deletes all practice session records owned by `ownerId`.
  4. Deletes `.fml-data/privacy/<ownerId>.json`.
  5. Writes ONLY a non-PII deletion receipt (`{ receiptId, ownerDigest (SHA-256), deletedAt, removedSessionCount }`) into `.fml-data/deletion-audit.json`.
  6. Replaces `fml_session` cookie with a clean blank anonymous session.
  7. Browser `/privacy-rights` client immediately invokes `resetLearningStorage` + Zustand store reset to wipe client IndexedDB caches.

### G. Cookie Handling (`/cookie-policy`)
- Only one strictly necessary cookie exists: `fml_session` (`HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` enabled via `FML_COOKIE_SECURE=true` in HTTPS production).
- Zero analytics or advertising scripts exist; therefore no deceptive dark-pattern cookie banner is rendered.

### H. Security Safeguards
- Sliding-window in-memory rate limiting (`src/server/lib/rate-limit.ts`) protects `/login`, `/register`, `/contact`, and `/privacy-rights` actions.
- Zod input validation on every API route and Server Action.
- Browser code execution sandboxed inside restricted Web Workers (`src/lib/sandbox/worker-runner.ts`) with network APIs (`fetch`, `XMLHttpRequest`, `WebSocket`) shadowed.
- `robots.ts` blocks indexing of private routes (`/dashboard`, `/revision`, `/settings`, `/login`, `/register`, `/api/`).

---

## 3. Items Requiring Owner Input & Legal Counsel Sign-Off

1. **Identity & Grievance Contact Variables (`src/config/legal.ts`):** Configure production environment variables (`NEXT_PUBLIC_OPERATOR_ENTITY`, `NEXT_PUBLIC_OPERATOR_LOCATION`, `NEXT_PUBLIC_GRIEVANCE_CONTACT_NAME`, `NEXT_PUBLIC_GRIEVANCE_EMAIL`, `NEXT_PUBLIC_SUPPORT_EMAIL`, plus a strong cryptographic `FML_SESSION_SECRET` and `FML_COOKIE_SECURE=true`).
2. **Data Protection Officer Assessment:** Determine whether operator scale or Significant Data Fiduciary designation criteria ever trigger DPO appointment; do not mislabel an ordinary grievance contact as a statutory DPO unless applicable.
3. **Production Database & Multi-Node Rate Limiting:** Before multi-server horizontal scaling, migrate `.fml-data` filesystem storage to an encrypted PostgreSQL/Prisma repository (retaining cascading deletes for `sessions` and `privacy` tables) and move `rate-limit.ts` to Redis/edge rate limiting.
4. **Incident & Breach Notification SOP:** Establish an operational security breach detection, DPBI notification, and affected-user notification runbook aligned with DPDP Rules effective Phase 3 (May 2027) and CERT-In timelines where applicable.
5. **Final Counsel Review:** Have qualified Indian privacy legal counsel review `/privacy-policy`, `/terms`, `/cookie-policy`, retention windows, and nomination procedures before opening paid or commercial public access.
