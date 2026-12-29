# VidyaPath — Master Test Cases Matrix

Status Legend: **PASS (Automated/Browser)** | **BLOCKED (Requires Live Supabase/Vercel Credentials)** | **MANUAL / UNTESTED**

| ID | Test Case | Layer | Status |
|---|---|---|---|
| TEST 001 | Public website navigation (`/`, `/achievements`, `/verify`, `/setup`) | Browser E2E | **PASS** |
| TEST 002 | Administrator login (Demo Mode) | Browser E2E | **PASS** |
| TEST 003 | Teacher login (Demo Mode) | Browser E2E | **PASS** |
| TEST 004 | Student login (Demo Mode) | Browser E2E | **PASS** |
| TEST 005 | Parent login (Demo Mode) | Browser E2E | **PASS** |
| TEST 006 | Administrator creates a student | Code Verified / Manual | **UNTESTED (Browser)** |
| TEST 007 | Administrator edits student information (Edit Modal) | Browser E2E | **PASS** |
| TEST 008 | Administrator promotes a student | Code Verified / Manual | **UNTESTED (Browser)** |
| TEST 009 | Administrator adds/edits a teacher + Indian phone validation | Vitest Unit | **PASS** |
| TEST 010–015 | Teacher selects Class 7, Section A, Mathematics, marks & saves attendance | Browser E2E | **PASS** |
| TEST 016 | Duplicate attendance is rejected | Vitest + Browser E2E | **PASS** |
| TEST 017 | Authorized attendance correction with audit log | Code Verified | **UNTESTED (Browser)** |
| TEST 018–019 | Student & Parent attendance updates immediately after Teacher submit | Browser E2E | **PASS** |
| TEST 020–022 | Teacher uploads study material; Student views & downloads | Code Verified | **UNTESTED (Browser)** |
| TEST 023–025 | Examination marks entry, validation (reject <0 / >max), and aggregation | Vitest Unit | **PASS** |
| TEST 026 | Parent views linked child results | Browser E2E | **PASS** |
| TEST 027 | Staff-only certificate issuance RBAC | Vitest Unit | **PASS** |
| TEST 028–029 | Public QR verification (`/verify/VP-2025-00101`) & minimal PII exposure | Browser E2E | **PASS** |
| TEST 030–031 | Activity & multi-stage Pratibha Karanji progression (`School → Cluster → Taluk`) | Vitest + Browser E2E | **PASS** |
| TEST 032 | Student Interest Explorer (12 domains) | Browser E2E | **PASS** |
| TEST 033 | Mentor 30s check-in & private note separation | Vitest Unit | **PASS** |
| TEST 034 | Student Development Journey chronological timeline | Browser E2E | **PASS** |
| TEST 035 | Private mentor observations hidden from parents & students | Vitest + Browser E2E | **PASS** |
| TEST 036–037 | School Hall of Fame achievement archive & filters (Year, Category, Level, Search) | Browser E2E | **PASS** |
| TEST 038 | Public calendar displays editable events | Code Verified | **UNTESTED (Browser)** |
| TEST 039–040 | Kannada (`ಕನ್ನಡ`) and English bilingual switching | Vitest + Browser E2E | **PASS** |
| TEST 041 | Parent cannot access unrelated child's records | Vitest Unit | **PASS** |
| TEST 042 | Student cannot access another student's private records | Vitest Unit | **PASS** |
| TEST 043 | Teacher cannot mark attendance for unauthorized classes/subjects | Vitest Unit | **PASS** |
| TEST 044–045 | SATS-compatible CSV export & import validation | Vitest Unit | **PASS** |
| TEST 046 | Browser persistence across role switches in Demo Mode | Browser E2E | **PASS** |
| TEST 047 | Reset Demo Data restricted to Demo Mode only (disabled in Production) | Vitest + Code | **PASS** |
| TEST 048 | Logout clears session | Code Verified | **UNTESTED (Browser)** |
| TEST 049 | Unauthenticated restricted-route access (`/admin`) is denied | Vitest + Browser E2E | **PASS** |
| TEST 050 | Mobile responsiveness (`390x844`, zero horizontal overflow) | Browser E2E | **PASS** |
| PROD-RLS | Live Supabase PostgreSQL RLS & Storage bucket enforcement | Supabase Cloud | **BLOCKED (No Credentials)** |
| PROD-URL | Live Vercel production URL acceptance tests | Vercel Cloud | **BLOCKED (No Credentials)** |
