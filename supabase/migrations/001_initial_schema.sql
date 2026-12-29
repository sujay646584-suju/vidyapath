-- ============================================================================
-- VidyaPath — Initial Normalized PostgreSQL Schema (Supabase Ready)
-- Proposed Demonstration Institution: GHPS Attigatta, Hosadurga, Chitradurga
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Identity & Authorization
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  full_name_kn text,
  email text unique,
  phone text,
  preferred_locale text not null default 'en' check (preferred_locale in ('en', 'kn')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.role_assignments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role text not null check (role in ('admin', 'teacher', 'student', 'parent')),
  is_primary boolean not null default true,
  assigned_at timestamptz not null default now(),
  unique (profile_id, role)
);
create index if not exists idx_role_assignments_profile on public.role_assignments(profile_id);

-- ----------------------------------------------------------------------------
-- 2. School Administration & Academic Structure
-- ----------------------------------------------------------------------------
create table if not exists public.school_profile (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_kn text,
  tagline text not null default 'Every Student Has a Journey.',
  tagline_kn text,
  location text not null,
  taluk text,
  district text,
  state text default 'Karnataka',
  grades_offered text,
  introduction text,
  introduction_kn text,
  mission text,
  vision text,
  principal_message text,
  contact_address text,
  contact_email text,
  contact_phone text,
  facilities jsonb not null default '[]'::jsonb,
  is_demonstration_data boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.school_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.academic_years (
  id uuid primary key default gen_random_uuid(),
  label text not null unique, -- e.g., '2025-26'
  start_date date not null,
  end_date date not null,
  is_active boolean not null default false,
  check (end_date > start_date)
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  grade_number smallint not null unique check (grade_number between 1 and 12),
  name text not null,
  name_kn text,
  is_enabled boolean not null default true
);

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  employee_code text not null unique,
  full_name text not null,
  full_name_kn text,
  qualification text,
  specialization text,
  is_mentor boolean not null default false,
  status text not null default 'active' check (status in ('active', 'inactive')),
  joining_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  name text not null,
  class_teacher_id uuid references public.teachers(id) on delete set null,
  room_number text,
  unique (class_id, name)
);
create index if not exists idx_sections_class on public.sections(class_id);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  name_kn text,
  category text not null default 'core' check (category in ('core', 'language', 'enrichment'))
);

create table if not exists public.parents (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null,
  full_name_kn text,
  relation text not null default 'Guardian' check (relation in ('Father', 'Mother', 'Guardian')),
  occupation text,
  created_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  admission_number text not null unique,
  sats_number text,
  full_name text not null,
  full_name_kn text,
  date_of_birth date not null,
  gender text not null check (gender in ('Female', 'Male', 'Other')),
  admission_date date not null,
  village text,
  mentor_id uuid references public.teachers(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'inactive', 'transferred')),
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_students_mentor on public.students(mentor_id);

create table if not exists public.parent_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (parent_id, student_id)
);
create index if not exists idx_psl_parent on public.parent_student_links(parent_id);
create index if not exists idx_psl_student on public.parent_student_links(student_id);

create table if not exists public.student_enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  class_id uuid not null references public.classes(id) on delete restrict,
  section_id uuid not null references public.sections(id) on delete restrict,
  roll_number smallint,
  promotion_remarks text,
  created_at timestamptz not null default now(),
  unique (student_id, academic_year_id)
);
create index if not exists idx_enrollments_class_sec on public.student_enrollments(class_id, section_id);

create table if not exists public.teacher_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  academic_year_id uuid not null references public.academic_years(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  section_id uuid not null references public.sections(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  unique (teacher_id, academic_year_id, class_id, section_id, subject_id)
);
create index if not exists idx_ta_teacher on public.teacher_assignments(teacher_id);

create table if not exists public.timetables (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  section_id uuid not null references public.sections(id) on delete cascade,
  day_of_week text not null check (day_of_week in ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday')),
  period_number smallint not null check (period_number >= 0),
  start_time time not null,
  end_time time not null,
  duration_minutes smallint not null check (duration_minutes > 0),
  slot_type text not null check (slot_type in ('assembly', 'academic', 'break', 'enrichment')),
  subject_id uuid references public.subjects(id) on delete set null,
  teacher_id uuid references public.teachers(id) on delete set null,
  title text not null,
  location text,
  check (end_time > start_time),
  unique (academic_year_id, class_id, section_id, day_of_week, period_number)
);

-- ----------------------------------------------------------------------------
-- 3. Subject-wise Attendance (with DB-enforced Duplicate Prevention)
-- ----------------------------------------------------------------------------
create table if not exists public.attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  class_id uuid not null references public.classes(id) on delete restrict,
  section_id uuid not null references public.sections(id) on delete restrict,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  attendance_date date not null,
  period_number smallint not null check (period_number between 1 and 12),
  teacher_id uuid not null references public.teachers(id) on delete restrict,
  submitted_at timestamptz not null default now(),
  unique (class_id, section_id, attendance_date, period_number)
);
create index if not exists idx_att_sessions_date on public.attendance_sessions(attendance_date);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.attendance_sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  status text not null check (status in ('present', 'absent', 'late', 'excused')),
  remarks text,
  recorded_by uuid references public.teachers(id) on delete set null,
  recorded_at timestamptz not null default now(),
  unique (session_id, student_id)
);
create index if not exists idx_att_records_student on public.attendance_records(student_id);

create table if not exists public.attendance_corrections (
  id uuid primary key default gen_random_uuid(),
  attendance_record_id uuid not null references public.attendance_records(id) on delete cascade,
  previous_status text not null check (previous_status in ('present', 'absent', 'late', 'excused')),
  new_status text not null check (new_status in ('present', 'absent', 'late', 'excused')),
  reason text not null,
  corrected_by uuid not null references public.profiles(id) on delete restrict,
  corrected_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Learning Materials & Examinations
-- ----------------------------------------------------------------------------
create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  class_id uuid not null references public.classes(id) on delete cascade,
  section_id uuid references public.sections(id) on delete set null,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  material_type text not null check (material_type in ('pdf', 'worksheet', 'homework', 'notes', 'image')),
  storage_path text not null,
  file_name text not null,
  file_size_kb integer not null check (file_size_kb > 0 and file_size_kb <= 15360),
  uploaded_by uuid references public.teachers(id) on delete set null,
  uploaded_at timestamptz not null default now()
);
create index if not exists idx_materials_class on public.study_materials(class_id, subject_id);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  assessment_type text not null check (assessment_type in ('class_test', 'unit_test', 'internal', 'midterm', 'final')),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  class_id uuid not null references public.classes(id) on delete cascade,
  section_id uuid not null references public.sections(id) on delete cascade,
  subject_id uuid not null references public.subjects(id) on delete restrict,
  max_marks numeric(6,2) not null check (max_marks > 0),
  exam_date date not null,
  teacher_id uuid references public.teachers(id) on delete set null
);

create table if not exists public.examination_marks (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  obtained_marks numeric(6,2) not null check (obtained_marks >= 0),
  max_marks numeric(6,2) not null check (max_marks > 0 and obtained_marks <= max_marks),
  remarks text,
  entered_by uuid references public.profiles(id) on delete set null,
  entered_at timestamptz not null default now(),
  unique (assessment_id, student_id)
);
create index if not exists idx_exam_marks_student on public.examination_marks(student_id);

-- ----------------------------------------------------------------------------
-- 5. Student Discovery, Activities, Pratibha Karanji & Mentorship
-- ----------------------------------------------------------------------------
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  activity_date date not null,
  academic_year_id uuid references public.academic_years(id) on delete set null,
  description text,
  lead_teacher_id uuid references public.teachers(id) on delete set null,
  location text,
  is_public boolean not null default false,
  is_beyond_classroom boolean not null default true,
  max_participants integer
);

create table if not exists public.activity_participations (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid references public.activities(id) on delete set null,
  student_id uuid not null references public.students(id) on delete cascade,
  title text not null,
  category text not null,
  academic_year_id uuid references public.academic_years(id) on delete set null,
  event_date date not null,
  is_pratibha_karanji boolean not null default false,
  competition_level text check (competition_level in ('School', 'Cluster', 'Taluk', 'District', 'State', 'National')),
  journey_group_id text,
  recognition text,
  recorded_by uuid references public.profiles(id) on delete set null,
  verified boolean not null default false
);
create index if not exists idx_participations_student on public.activity_participations(student_id);

create table if not exists public.student_interests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  domain text not null,
  status text not null check (status in ('exploring', 'active', 'tried')),
  reflection text,
  updated_at timestamptz not null default now(),
  unique (student_id, domain)
);

create table if not exists public.student_goals (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  academic_year_id uuid references public.academic_years(id) on delete set null,
  title text not null,
  domain text not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'achieved')),
  student_reflection text,
  created_at timestamptz not null default now()
);

create table if not exists public.mentor_checkins (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  mentor_id uuid not null references public.teachers(id) on delete cascade,
  academic_year_id uuid references public.academic_years(id) on delete set null,
  checkin_date date not null default current_date,
  explored_areas text[] not null default '{}',
  observation text not null,
  recommended_opportunity text,
  follow_up_date date,
  share_summary_with_parent boolean not null default true,
  private_staff_note text, -- Restricted to staff/mentors via RLS
  created_at timestamptz not null default now()
);
create index if not exists idx_mentor_checkins_student on public.mentor_checkins(student_id);

-- ----------------------------------------------------------------------------
-- 6. Certificates (with Minimal Public QR Verification), Achievements & Comms
-- ----------------------------------------------------------------------------
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  verification_code text not null unique,
  title text not null,
  student_id uuid not null references public.students(id) on delete cascade,
  event_name text not null,
  category text not null check (category in ('academic', 'extracurricular')),
  award text not null,
  academic_year text not null,
  issue_date date not null,
  issued_by uuid references public.profiles(id) on delete set null,
  competition_level text check (competition_level in ('School', 'Cluster', 'Taluk', 'District', 'State', 'National')),
  storage_path text,
  verified boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_certificates_code on public.certificates(verification_code);

create table if not exists public.school_achievements (
  id uuid primary key default gen_random_uuid(),
  academic_year text not null,
  title text not null,
  category text not null,
  competition_level text not null check (competition_level in ('School', 'Cluster', 'Taluk', 'District', 'State', 'National')),
  award text not null,
  participants_summary text,
  description text,
  journey_stage text,
  is_public_approved boolean not null default false,
  is_verified boolean not null default false,
  is_demonstration_data boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.school_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date date not null,
  end_date date,
  event_type text not null check (event_type in ('exam', 'holiday', 'activity', 'sports', 'cultural', 'parent_meeting')),
  description text,
  is_public boolean not null default true,
  academic_year text not null
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null check (audience in ('public', 'all', 'teachers', 'students', 'parents')),
  is_pinned boolean not null default false,
  published_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz not null default now()
);

create table if not exists public.midday_meal_records (
  id uuid primary key default gen_random_uuid(),
  meal_date date not null unique,
  total_served integer not null check (total_served >= 0),
  menu_summary text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  details text,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);
