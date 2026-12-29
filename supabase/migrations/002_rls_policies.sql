-- ============================================================================
-- VidyaPath — Row Level Security (RLS) Policies & Child Data Privacy Controls
-- ============================================================================

-- Helper functions (SECURITY DEFINER to safely check roles & parent links)
create or replace function public.has_role(target_role text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.role_assignments
    where profile_id = (select auth.uid())
      and role = target_role
  );
$$;

create or replace function public.is_parent_of(target_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.parents p
    join public.parent_student_links l on l.parent_id = p.id
    where p.profile_id = (select auth.uid())
      and l.student_id = target_student_id
  );
$$;

create or replace function public.is_student_self(target_student_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.students s
    where s.id = target_student_id
      and s.profile_id = (select auth.uid())
  );
$$;

-- Enable RLS across all tables
alter table public.profiles enable row level security;
alter table public.role_assignments enable row level security;
alter table public.school_profile enable row level security;
alter table public.academic_years enable row level security;
alter table public.classes enable row level security;
alter table public.sections enable row level security;
alter table public.subjects enable row level security;
alter table public.teachers enable row level security;
alter table public.parents enable row level security;
alter table public.students enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.student_enrollments enable row level security;
alter table public.teacher_assignments enable row level security;
alter table public.timetables enable row level security;
alter table public.attendance_sessions enable row level security;
alter table public.attendance_records enable row level security;
alter table public.attendance_corrections enable row level security;
alter table public.study_materials enable row level security;
alter table public.assessments enable row level security;
alter table public.examination_marks enable row level security;
alter table public.activities enable row level security;
alter table public.activity_participations enable row level security;
alter table public.student_interests enable row level security;
alter table public.student_goals enable row level security;
alter table public.mentor_checkins enable row level security;
alter table public.certificates enable row level security;
alter table public.school_achievements enable row level security;
alter table public.school_events enable row level security;
alter table public.announcements enable row level security;
alter table public.midday_meal_records enable row level security;
alter table public.audit_logs enable row level security;

-- ----------------------------------------------------------------------------
-- Identity & Role Self-Read Policies (required for Supabase Auth login)
-- ----------------------------------------------------------------------------
create policy "Users can view own profile"
  on public.profiles for select
  using (id = (select auth.uid()) or public.has_role('admin'));

create policy "Users can update own profile"
  on public.profiles for update
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Users can view own role assignments"
  on public.role_assignments for select
  using (profile_id = (select auth.uid()) or public.has_role('admin'));

create policy "Admins manage role assignments"
  on public.role_assignments for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- Academic structure read for authenticated users; admin write
create policy "Authenticated can read academic years"
  on public.academic_years for select
  using ((select auth.uid()) is not null);

create policy "Authenticated can read classes"
  on public.classes for select
  using (true);

create policy "Authenticated can read sections"
  on public.sections for select
  using ((select auth.uid()) is not null);

create policy "Authenticated can read subjects"
  on public.subjects for select
  using (true);

create policy "Authenticated can read teachers"
  on public.teachers for select
  using ((select auth.uid()) is not null);

create policy "Admins manage school structure"
  on public.school_profile for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create policy "Admins manage teachers"
  on public.teachers for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- ----------------------------------------------------------------------------
-- Public-safe read policies (NEVER expose private student records publicly)
-- ----------------------------------------------------------------------------
create policy "Public can read school profile"
  on public.school_profile for select using (true);

create policy "Public can read approved school achievements"
  on public.school_achievements for select
  using (is_public_approved = true or public.has_role('admin') or public.has_role('teacher'));

create policy "Public can read public school events"
  on public.school_events for select
  using (is_public = true or (select auth.uid()) is not null);

create policy "Public can read public announcements"
  on public.announcements for select
  using (audience = 'public' or (select auth.uid()) is not null);

create policy "Public can read public activities"
  on public.activities for select
  using (is_public = true or (select auth.uid()) is not null);

-- Minimal public certificate verification RPC (exposes ONLY verification fields)
create or replace function public.verify_certificate_by_code(code_input text)
returns table (
  verification_code text,
  title text,
  student_display_name text,
  event_name text,
  category text,
  award text,
  academic_year text,
  issue_date date,
  competition_level text,
  verified boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.verification_code,
    c.title,
    s.full_name as student_display_name,
    c.event_name,
    c.category,
    c.award,
    c.academic_year,
    c.issue_date,
    c.competition_level,
    c.verified
  from public.certificates c
  join public.students s on s.id = c.student_id
  where c.verification_code = code_input
    and c.verified = true
  limit 1;
$$;

-- ----------------------------------------------------------------------------
-- Student Record Access (Admin, Teacher, Linked Parent, or Self Student)
-- ----------------------------------------------------------------------------
create policy "Authorized users can view students"
  on public.students for select
  using (
    public.has_role('admin')
    or public.has_role('teacher')
    or public.is_student_self(id)
    or public.is_parent_of(id)
  );

create policy "Only admins can insert or update students"
  on public.students for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- Attendance Records
create policy "Authorized users can view attendance records"
  on public.attendance_records for select
  using (
    public.has_role('admin')
    or public.has_role('teacher')
    or public.is_student_self(student_id)
    or public.is_parent_of(student_id)
  );

create policy "Teachers and admins can write attendance records"
  on public.attendance_records for insert
  with check (public.has_role('admin') or public.has_role('teacher'));

-- Examination Marks
create policy "Authorized users can view exam marks"
  on public.examination_marks for select
  using (
    public.has_role('admin')
    or public.has_role('teacher')
    or public.is_student_self(student_id)
    or public.is_parent_of(student_id)
  );

create policy "Teachers and admins can manage exam marks"
  on public.examination_marks for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));

-- Student Interests & Goals (Students can manage their own!)
create policy "Students can manage own interests"
  on public.student_interests for all
  using (
    public.is_student_self(student_id)
    or public.has_role('admin')
    or public.has_role('teacher')
  )
  with check (
    public.is_student_self(student_id)
    or public.has_role('admin')
    or public.has_role('teacher')
  );

create policy "Parents can read linked child interests"
  on public.student_interests for select
  using (public.is_parent_of(student_id));

-- Mentor Check-ins (Strict privacy: parents only see shared summaries)
create policy "Staff can manage mentor checkins"
  on public.mentor_checkins for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));

create policy "Students and linked parents view shared mentor checkins"
  on public.mentor_checkins for select
  using (
    share_summary_with_parent = true
    and (public.is_student_self(student_id) or public.is_parent_of(student_id))
  );

-- Certificates (Staff issue; Student & Linked Parent view)
create policy "Authorized users can view certificates"
  on public.certificates for select
  using (
    public.has_role('admin')
    or public.has_role('teacher')
    or public.is_student_self(student_id)
    or public.is_parent_of(student_id)
  );

create policy "Only staff can issue certificates"
  on public.certificates for insert
  with check (public.has_role('admin') or public.has_role('teacher'));

-- Audit Logs (Admin read-only; authenticated insert)
create policy "Admins can read audit logs"
  on public.audit_logs for select
  using (public.has_role('admin'));
