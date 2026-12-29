# VidyaPath — Architecture & Technical Decisions

## 1. Tech Stack
- **Framework:** Next.js 15 (App Router), React 19, TypeScript (strict mode).
- **Styling:** Tailwind CSS 3.4 with custom VidyaPath design tokens (`#F8FAFC` background, `#1E3A8A` primary navy, `#059669` attendance green, `#D97706` achievement amber).
- **Typography:** `Inter` (English) + `Noto Sans Kannada` (genuine Unicode Kannada rendering via `next/font/google`).
- **Visualization & QR:** `recharts` for live-computed analytics, `qrcode` for scannable certificate verification codes.
- **Validation & Testing:** `zod` schemas + `vitest` unit/integration tests.
- **Database & Auth (Mode B):** Supabase PostgreSQL + `@supabase/ssr` + Row Level Security (`supabase/migrations/`).

## 2. Folder Structure
- `src/app/` — Public website routes (`/`, `/about`, `/academics`, `/achievements`, `/activities`, `/calendar`, `/contact`, `/login`, `/verify/[code]`) and protected role portals (`/admin`, `/teacher`, `/student`, `/parent`).
- `src/components/` — Reusable branding (`VidyaPathLogo`), layout shells (`PublicHeader`, `PublicFooter`, `PortalShell`), `ToastProvider`, and `QrCodeDisplay`.
- `src/features/` — Modular role/domain feature panels (`admin/`, `teacher/`, `student/`, `portfolio/`).
- `src/lib/` — Data mode detection (`database/`), RBAC (`permissions/`), Zod schemas (`validation/`), bilingual i18n (`i18n/`), and repository/business logic (`repositories/`).
- `supabase/migrations/` — Production PostgreSQL schema & RLS policies.
- `tests/` — Automated Vitest suite for RBAC, attendance, marks, timetable conflicts, SATS CSV, and bilingual integrity.

## 3. Key Architectural Decisions
1. **Two Separated Data Modes:** `getActiveDataMode()` selects Demo Mode (`localStorage`) when Supabase credentials are absent, and refuses to silently fall back if `NEXT_PUBLIC_DATA_MODE=supabase` is explicitly set without valid credentials.
2. **Duplicate Attendance Prevention:** Enforced both in application logic (`hasDuplicateAttendanceSession`) and at the PostgreSQL layer via `UNIQUE (class_id, section_id, attendance_date, period_number)` and `UNIQUE (session_id, student_id)`.
3. **Child Data Privacy & Confidentiality:**
   - Public `/verify/[code]` exposes only certificate verification fields (recipient display name, title, event, award, year, issuer).
   - Parents only view students linked via `parent_student_links` (`canParentAccessStudent`).
   - Mentor `privateStaffNote` fields are separated from `shareSummaryWithParent` summaries and never rendered in student or parent views.
4. **Asia/Kolkata (IST) Date Handling:** `getTodayIST()` and `formatIndianDate()` use `Intl.DateTimeFormat` with `timeZone: "Asia/Kolkata"`.
5. **No Unnecessary Commercial Bloat:** Intentionally excluded tuition fee gateways, payroll, bus GPS, and biometric hardware so the UI stays clean and focused on government school workflows.
