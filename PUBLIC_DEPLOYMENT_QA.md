# VidyaPath — Public Production Deployment & Live QA Report

**Verification Date:** 2026-12-31  
**Live Public Production URL:** https://vidyapath-seven.vercel.app  
**Vercel Deployment ID:** `dpl_64aKBrJXMeeZX79qZkjcMAZii1o3` (`READY`, `production`)  
**GitHub Repository:** https://github.com/sujay646584-suju/vidyapath (`main` @ `a8f354a`, tag `v1.0.0` @ `359cb50`)  
**Supabase Project:** `vidyapath` (`ref: ftseduknuyhqpyholyue`, Region: `ap-south-1` Mumbai, Status: `ACTIVE_HEALTHY`)

---

## 1. Public Visitor Accessibility (Unauthenticated Browser Session)

Tested directly against **https://vidyapath-seven.vercel.app** with **no Vercel, GitHub, Supabase, or VidyaPath login**:

| Route / Check | HTTP | Result | Verified Behaviour |
|---|---:|---|---|
| `/` (Home) | 200 | **PASS** | Loads immediately with zero Vercel Auth screen and zero login redirect; displays VidyaPath branding & GHPS Attigatta identity |
| Bilingual Toggle (`ಕನ್ನಡ` ↔ `English`) | 200 | **PASS** | Switches cleanly between genuine Kannada (`ವಿದ್ಯಾಪಥ್`, `ಸರ್ಕಾರಿ ಹಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ, ಅತ್ತಿಗಟ್ಟ`) and English |
| `/about` | 200 | **PASS** | Displays editable school introduction, mission, vision, and philosophy |
| `/academics` | 200 | **PASS** | Displays configurable grades (8 of 10 active) and subjects |
| `/achievements` | 200 | **PASS** | Displays clean production empty state (`0` records, `"School achievements will appear here after administrator verification."` — zero fictional demo trophies) |
| `/activities` | 200 | **PASS** | Clean production empty state (`All (0)`) |
| `/calendar` | 200 | **PASS** | Displays Academic Calendar (`2025-26`) |
| `/contact` | 200 | **PASS** | Displays editable school office contact placeholders |
| `/login` | 200 | **PASS** | `Mode B — Supabase Auth` active; zero Evaluator Quick-Switch, zero demo passwords (`demo1234`), zero `teacher@demo.vidyapath.edu` placeholders |
| `/verify` | 200 | **PASS** | Public QR Certificate Verification lookup page loads cleanly |
| `/setup` | 200 | **PASS** | Displays protected `"Administrator Account Setup Is Pending"` state until server-only `ADMIN_BOOTSTRAP_TOKEN` + `SUPABASE_SERVICE_ROLE_KEY` are added |
| `/robots.txt` | 200 | **PASS** | Allows public routes; disallows `/admin`, `/teacher`, `/student`, `/parent`, `/setup`, `/api/`, `/verify/`; points to `https://vidyapath-seven.vercel.app/sitemap.xml` |
| `/sitemap.xml` | 200 | **PASS** | Valid XML sitemap referencing `https://vidyapath-seven.vercel.app` |

---

## 2. Private Portal Protection (Unauthenticated Visitor)

| Protected Route | Result | Verified Behaviour |
|---|---|---|
| `/admin` | **PASS** | Displays `"Access Restricted"` (`Please sign in with an authorized account to access this private portal.`); zero admin or student data exposed |
| `/teacher` | **PASS** | Displays `"Access Restricted"`; zero class, attendance, or mentee data exposed |
| `/student` | **PASS** | Displays `"Access Restricted"`; zero student records exposed |
| `/parent` | **PASS** | Displays `"Access Restricted"`; zero parent-child records exposed |

---

## 3. Mobile Responsiveness Verification (Live Production URL)

| Viewport | Overflow Check | Header & Mobile Drawer | Result |
|---|---|---|---|
| **390 × 844** (iPhone 12/13/14/15) | Zero horizontal overflow (`375.2px` content width; `horizontalScrolled: false`) | `VidyaPath`, `ಕನ್ನಡ`, `Login`, and `Toggle menu` (`right=363.2px <= 390px`) fit cleanly on one row; mobile drawer opens/closes cleanly | **PASS** |
| **360 × 800** (Android Standard) | Zero horizontal overflow (`344.8px` content width; `horizontalScrolled: false`) | All header controls fit cleanly (`Toggle menu right=332.8px <= 360px`); mobile drawer opens/closes cleanly | **PASS** |

---

## 4. Defects Found & Fixed During Live Production Verification

1. **Empty-Production Prerender Guard on `/student` (`f93881d`):** Fixed `TypeError` when `db.students` is empty in Production Mode by rendering a clean empty-state card.
2. **Production `/login` Placeholders (`a8f354a`):** Removed demo email (`teacher@demo.vidyapath.edu`) and demo password (`demo1234`) input placeholders when running in Production Mode.
3. **Mobile Header Overflow at `360–390px` (`a8f354a`):** Compacted mobile logo tagline and Login button width on `< sm` screens so the hamburger menu button sits cleanly inside `360px` and `390px` viewports with zero horizontal overflow.

---

## 5. Database, Security & Build Verification

- **Supabase PostgreSQL (`ftseduknuyhqpyholyue`, `ap-south-1`):** Migrations `001`–`004` applied cleanly; **33 / 33 public tables** have RLS enabled with explicit role-scoped policies (`0` critical Security Advisor errors); 2 private Storage buckets (`study-materials`, `certificates`); `demo_seed.sql` NOT applied to production; existing `DivyaSeva` projects untouched.
- **Automated Checks:** `npm run typecheck` (`0` errors), `npm test` (`19/19` Vitest tests passed), `npm run build` (`20/20` routes compiled cleanly).
- **Console & Network Errors on Live Site:** `0` console errors and `0` HTTP `>= 400` responses across all tested live routes.

---

## 6. Remaining User-Controlled Configuration (Initial Administrator Provisioning)

To provision your real school administrator account without editing source code:
1. In Vercel Project **Settings → Environment Variables** (`kalpataru-tech/vidyapath`, Production scope), add two server-only secrets (never prefixed with `NEXT_PUBLIC_`):
   - `SUPABASE_SERVICE_ROLE_KEY` (from https://supabase.com/dashboard/project/ftseduknuyhqpyholyue/settings/api)
   - `ADMIN_BOOTSTRAP_TOKEN` (your own secret passphrase, minimum 16 characters)
2. Redeploy once so the server runtime receives those two secrets.
3. Open **https://vidyapath-seven.vercel.app/setup** and enter your `ADMIN_BOOTSTRAP_TOKEN`, real administrator name, official email, optional Indian mobile number, and strong password.
4. Once created, `/setup` locks permanently — remove `ADMIN_BOOTSTRAP_TOKEN` from Vercel Environment Variables afterward.
5. Sign in at **https://vidyapath-seven.vercel.app/login** to manage teachers, students, classes, timetable, and school CMS content.
