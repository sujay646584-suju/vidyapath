# VidyaPath — School Management & Student Discovery Platform

**Tagline:** *Every Student Has a Journey.*

**Proposed Demonstration Institution:** Government Higher Primary School, Attigatta, Hosadurga Taluk, Chitradurga District, Karnataka, India.

> **Data Integrity Notice:** All student records, teacher profiles, examination marks, certificates, and ten-year school achievements included in Demo Mode are clearly labelled fictional demonstration records. Replace with officially verified school records when deploying in Supabase Mode.

---

## 1. Product Overview

VidyaPath solves two connected problems in Indian public and rural schools:

1. **Fragmented School Administration:** Provides a fast, mobile-first, Kannada + English bilingual portal for subject-wise attendance, low-data study materials, examinations & marks, timetables, certificates, announcements, and parent communication.
2. **Narrow Student Representation:** Integrates a **Student Discovery & Development System** — Interest Exploration Passport, Beyond the Classroom enrichment timetables, Pratibha Karanji progression tracking, 30-second Teacher Mentorship Check-ins, QR-verifiable digital certificates, and an NEP 2020-inspired printable Holistic Progress Card.

---

## 2. Two Data Modes

### Mode A — Demo Mode (Default when Supabase env vars are unset)
- Works immediately with zero external credentials.
- Persists all edits, attendance submissions, marks, certificates, and student goals in browser `localStorage`.
- Includes one-click login for all 4 roles + a **Reset Demo Data** button in the sidebar.
- *Note:* Browser-local demo persistence is for single-browser evaluation only and is not a shared multi-user production database or production authentication.

### Mode B — Supabase Mode (Production Multi-User PostgreSQL + RLS)
- Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` (see `.env.example`).
- Apply SQL migrations under `supabase/migrations/`:
  1. `001_initial_schema.sql` — Normalized PostgreSQL schema with database-enforced duplicate attendance constraints.
  2. `002_rls_policies.sql` — Row Level Security policies protecting child data, parent-child links, private staff mentor notes, and minimal public QR certificate verification.
  3. Optional seed: `supabase/seed/demo_seed.sql`.

---

## 3. Two-Minute Evaluator Demo Walkthrough

1. **Public Website (`/`, `/achievements`, `/academics`):**
   - Switch between **English** and **ಕನ್ನಡ** using the top language toggle.
   - Explore the **10-Year School Hall of Fame (`/achievements`)** with year/category/level filters and demonstration-data labels.
   - Open **`/verify/VP-2025-00101`** to test public **QR Certificate Verification** (exposes only permitted verification details).
2. **Administrator Portal (`/login` → Administrator):**
   - Inspect live KPIs, grade enrollment charts, and **Non-Punitive Attendance Concern Alerts**.
   - Register/promote students, export/import **SATS-compatible CSV**, configure grades 1–10 and conflict-checked 30-minute **Beyond the Classroom** timetables, issue QR certificates, log Midday Meal counts, and edit the live **Public School CMS**.
3. **Teacher & Mentor Portal (`/login` → Teacher):**
   - Open **Attendance**: Select **Class 7 → Section A → Mathematics**, use **Mark All Present** or one-tap buttons, and submit. Re-submitting the same period demonstrates **Duplicate Prevention**.
   - Upload a **Low-Data Study Material**, enter validated **Examination Marks**, and complete a **30-Second Mentor Check-in** (with optional voice input and private staff-only note).
4. **Parent Portal (`/login` → Parent):**
   - Switch between two linked children (**Ananya S. — Class 7A** and **Pranav S. — Class 5A**) to see the newly submitted attendance, marks, certificates, and **Holistic Progress Card**. Private staff notes are never visible to parents.
5. **Student Portal (`/login` → Student):**
   - Explore the **12-Domain Interest Explorer**, add personal goals, view the chronological **My Development Journey**, and print/save the **Holistic Progress Card**.

---

## 4. Local Development & Verification

```bash
npm install
npm run dev
```

Run quality checks:
```bash
npm run typecheck
npm run test
npm run build
```

---

## 5. Deploying to Vercel

1. Push this repository to GitHub (`.env.local` is gitignored).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Framework Preset: **Next.js** (auto-detected).
4. Environment Variables:
   - Leave Supabase variables blank to deploy in **Mode A (Demo Mode)** for immediate evaluator access, **or**
   - Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_URL` for **Mode B (Supabase Mode)**.
5. Click **Deploy** and verify `/`, `/login`, `/admin`, `/teacher`, `/student`, `/parent`, `/achievements`, and `/verify/VP-2025-00101`.
