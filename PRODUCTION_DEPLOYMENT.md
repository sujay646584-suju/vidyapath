# VidyaPath — Production Deployment & Administrator Setup Guide

## 1. Deployment Architecture Decision (Vercel + Supabase; No Render Required)

VidyaPath is a **Next.js 15 App Router** full-stack application backed by **Supabase** (PostgreSQL + Auth + Storage + Row Level Security).
- **Frontend & Server API Routes:** **Vercel** (handles SSR, static optimization, and `/api/admin/bootstrap`).
- **Database, Authentication & Protected Files:** **Supabase** (enforces child data privacy via PostgreSQL RLS and private Storage buckets).
- **Why Render is NOT deployed:** VidyaPath has no separate Python/Express worker or long-running background daemon. Deploying an unnecessary Render service would duplicate infrastructure without architectural benefit.

> **Deployment Safety:** Always use a **new, dedicated Supabase project and Vercel project** for VidyaPath. Never reuse credentials, databases, or projects from DivyaSeva or Mysuru Urban Heat Analysis.

---

## 2. Step-by-Step Supabase Production Setup

1. Create a new Supabase project named `vidyapath-prod` (recommended region: `ap-south-1` Mumbai).
2. In the Supabase SQL Editor, run the three migrations in exact order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_storage_and_bootstrap.sql`
3. **Do NOT run** `supabase/seed/demo_seed.sql` on a live school database if you want clean empty production tables.
4. Copy your project's `Project URL`, `anon public key`, and `service_role key` (server-only).

---

## 3. Step-by-Step Vercel Deployment

1. Push this repository to a new GitHub repository (e.g. `vidyapath`):
   ```bash
   git remote add origin https://github.com/<your-username>/vidyapath.git
   git push -u origin main --tags
   ```
2. Import the repository in [Vercel](https://vercel.com/new) (Framework: **Next.js**, Root Directory: `./`).
3. Configure Environment Variables:
   - **For Evaluator Demo Preview:**
     - `NEXT_PUBLIC_APP_ENV=development`
     - `NEXT_PUBLIC_DATA_MODE=demo`
   - **For Strict Production School Deployment:**
     - `NEXT_PUBLIC_APP_ENV=production`
     - `NEXT_PUBLIC_DATA_MODE=supabase`
     - `NEXT_PUBLIC_SUPABASE_URL=<your-vidyapath-supabase-url>`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-vidyapath-anon-key>`
     - `SUPABASE_SERVICE_ROLE_KEY=<your-vidyapath-service-role-key>` (server-only)
     - `ADMIN_BOOTSTRAP_TOKEN=<generate-32-char-random-secret>` (server-only)
     - `NEXT_PUBLIC_APP_URL=https://<your-vidyapath-domain>.vercel.app`
4. Click **Deploy** and verify the live URL.

---

## 4. Secure One-Time Initial Administrator Setup (No Hardcoded Credentials)

Once deployed in Production Mode:
1. Open `https://<your-vidyapath-domain>.vercel.app/setup`.
2. Enter the server-only `ADMIN_BOOTSTRAP_TOKEN` you set in Vercel, along with your real **Administrator Name**, **Official Email**, optional **Indian Mobile Number** (`+91`), and a strong password (min 10 characters).
3. Submit the form. VidyaPath creates the first administrator account in Supabase, logs it in `admin_bootstrap_audit`, and **permanently closes `/setup`**.
4. Remove `ADMIN_BOOTSTRAP_TOKEN` from Vercel environment variables afterward.
5. Sign in at `/login` and use the Administrator Dashboard to add/edit real teachers, classes, students, contact details, and school CMS content without modifying source code.
