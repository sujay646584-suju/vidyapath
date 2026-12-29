# VidyaPath — Final Release & Verification Plan

**Project:** VidyaPath — School Management & Student Discovery Platform  
**Workspace:** `C:\Users\sujay\OneDrive\Desktop\VidyaPath`  
**Proposed Demonstration Institution:** Government Higher Primary School, Attigatta, Hosadurga Taluk, Chitradurga District, Karnataka, India

---

## 1. Phase 0 Audit — Existing State

- **Framework:** Next.js 15.5.31 (App Router), React 19, TypeScript 5.7, Tailwind CSS 3.4, Recharts, Zod, QRCode, `@supabase/ssr`.
- **Existing Routes:**
  - Public: `/`, `/about`, `/academics`, `/achievements`, `/activities`, `/calendar`, `/contact`, `/login`, `/verify`, `/verify/[code]`.
  - Protected Portals: `/admin`, `/teacher`, `/student`, `/parent`.
- **Git & CLI State:** No `.git` repository initialized yet in `VidyaPath`. `git` and `npx` are available; `gh`, `vercel`, and `supabase` CLIs are not globally installed.
- **Database Migrations:** `supabase/migrations/001_initial_schema.sql` and `002_rls_policies.sql` exist; Storage bucket policies and one-time initial administrator bootstrap migration (`003_storage_and_bootstrap.sql`) are still needed.

## 2. Gaps & Defects Identified in Phase 0–1 Audit

| ID | Severity | Area | Finding | Planned Fix |
|---|---|---|---|---|
| BUG-001 | **P0** | Production Security / Demo Separation | Demo banner, Evaluator Quick-Switch, demo password hint (`demo1234`), and `Reset Demo Data` appear whenever Supabase vars are unset, without a strict `production` environment guard and professional empty states. | Enforce strict `development/demo` vs `production` separation in `mode.ts`, `VidyaPathContext.tsx`, `LoginPage`, `PortalShell`, and public pages. |
| BUG-002 | **P0** | Initial Admin Provisioning | No secure one-time server-side initial administrator bootstrap flow (`/api/admin/bootstrap`) or "Administrator setup pending" state. | Implement server-side `GET/POST /api/admin/bootstrap` protected by server-only `ADMIN_BOOTSTRAP_TOKEN` + `/setup` UI that locks permanently after first admin creation. |
| BUG-003 | **P1** | Student & Teacher Editing | Admin could register/promote/archive students and toggle teacher mentor role, but lacked full Edit Student and Edit Teacher forms (including optional validated Indian phone numbers). | Add Edit Student modal, Edit Teacher modal, and Indian phone validation (`+91` / 10-digit normalization). |
| BUG-004 | **P1** | Teacher Permitted Student Entry | Teachers could not add student records for their assigned classes. | Add permitted-class Student Registration in Teacher dashboard with admission-number validation and admin-review indicator. |
| BUG-005 | **P1** | Supabase Storage & Bootstrap Schema | Missing SQL migration for protected Supabase Storage buckets (`study-materials`, `certificates`) and `admin_bootstrap_audit` table. | Add `supabase/migrations/003_storage_and_bootstrap.sql`. |
| BUG-006 | **P2** | Parent & Student Portal Completeness | Parent portal lacked dedicated School Calendar & Notices tabs; Student portal lacked dedicated Profile & Calendar views. | Add Calendar, Notices, and Profile views cleanly to Student and Parent portals. |
| BUG-007 | **P2** | Automated Testing Coverage | Only 14 Vitest unit tests existed; no integration tests or Playwright browser E2E tests were executed yet. | Expand Vitest unit + integration suite and execute Playwright E2E tests across desktop & mobile viewports against the production build. |

## 3. Deployment & Portfolio Integration Requirements

- **VidyaPath Deployment Architecture:** Next.js App Router on **Vercel** + PostgreSQL/Auth/Storage on **Supabase** (no separate Render backend needed because all server logic runs cleanly in Next.js Route Handlers and Supabase RLS).
- **Safety:** Never touch DivyaSeva, Mysuru Urban Heat Analysis, or the existing portfolio until VidyaPath is independently verified and deployed.
- **Portfolio Integration:** Locate the existing portfolio repository only after VidyaPath verification/deployment; preserve DivyaSeva (Project 1) and Mysuru Urban Heat Analysis (Project 2) intact, and add VidyaPath as Project 3 with genuine screenshots and verified test results.
