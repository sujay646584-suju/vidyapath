# VidyaPath v1.0.0 — Release Notes & 5-Minute Evaluator Walkthrough

**Release:** `v1.0.0` (2026-12-29)  
**Tagline:** *Every Student Has a Journey.*

## What's Included in v1.0.0
- Complete Public School Website (`/`, `/about`, `/academics`, `/achievements`, `/activities`, `/calendar`, `/contact`, `/verify/[code]`, `/setup`).
- Genuine English & Kannada (`ಕನ್ನಡ`) bilingual UI across public pages and role portals.
- Four Role-Protected Portals: Administrator (`/admin`), Teacher & Mentor (`/teacher`), Student (`/student`), and Parent (`/parent`).
- Strict **Development/Demo Mode** vs **Production Mode** environment separation (`NEXT_PUBLIC_APP_ENV=production` disables quick-switch, demo passwords, demo reset, and fictional data).
- One-Time Server-Side Initial Administrator Bootstrap (`/api/admin/bootstrap` + `/setup`) with optional Indian phone number normalization.
- Normalized Supabase PostgreSQL migrations (`001`–`003`) with Row Level Security and private Storage bucket policies.
- Verified with `tsc --noEmit` (0 errors), 19/19 Vitest unit/integration tests, clean Next.js 15 production build (18/18 routes), and 7/7 live browser E2E suites (0 console errors).

---

## 5-Minute Internship Evaluator Walkthrough

1. **Public Website & Hall of Fame (45s):** Open `/` → toggle `ಕನ್ನಡ` and back to `English` → open `/achievements` to filter the 10-Year Hall of Fame → open `/verify/VP-2025-00101` to verify QR authenticity with minimal PII exposure.
2. **Administrator Dashboard (60s):** Sign in as Administrator → review live KPIs, grade enrollment chart, and Non-Punitive Attendance Concern Alerts → open **Students** → test Edit Student modal and SATS CSV export → open **Teachers** to view/edit teacher contact details.
3. **Teacher One-Tap Attendance (60s):** Switch to Teacher → open **Attendance** → select **Class 7, Section A, Mathematics** → submit attendance → confirm duplicate prevention immediately blocks re-submission for the same period.
4. **Parent Multi-Child Portal (45s):** Switch to Parent → view newly recorded attendance for **Ananya S. (7A)** → switch to **Pranav S. (5A)** → open **Holistic Progress Card** (confirm private staff mentor notes are hidden).
5. **Student Discovery & Portfolio (60s):** Switch to Student → open **Interest Explorer** (12 domains + personal goals) → open **My Development Journey** (multi-year Pratibha Karanji + certificates + mentor guidance) → open **Holistic Progress Card** (print/PDF ready).
