-- ============================================================================
-- VidyaPath — Migration 004: Complete RLS Hardening across all 33 public tables
-- Closes all Supabase Security Advisor findings (0013, 0008, 0028)
-- ============================================================================

-- 1. Enable RLS on school_settings & restrict to admins
alter table public.school_settings enable row level security;

create policy "Admins manage school settings"
  on public.school_settings for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

-- 2. Revoke anon EXECUTE on internal auth helper functions (keep verify_certificate_by_code public)
revoke execute on function public.has_role(text) from anon;
revoke execute on function public.is_parent_of(uuid) from anon;
revoke execute on function public.is_student_self(uuid) from anon;

-- 3. Add explicit role-scoped policies for the remaining 12 RLS-enabled tables
create policy "Admins and staff manage parents"
  on public.parents for all
  using (public.has_role('admin') or profile_id = (select auth.uid()))
  with check (public.has_role('admin'));

create policy "Authorized view parent_student_links"
  on public.parent_student_links for select
  using (
    public.has_role('admin')
    or public.has_role('teacher')
    or public.is_parent_of(student_id)
  );

create policy "Admins manage parent_student_links"
  on public.parent_student_links for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create policy "Authorized view student_enrollments"
  on public.student_enrollments for select
  using (
    public.has_role('admin')
    or public.has_role('teacher')
    or public.is_student_self(student_id)
    or public.is_parent_of(student_id)
  );

create policy "Admins manage student_enrollments"
  on public.student_enrollments for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create policy "Authenticated read teacher_assignments"
  on public.teacher_assignments for select
  using ((select auth.uid()) is not null);

create policy "Admins manage teacher_assignments"
  on public.teacher_assignments for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create policy "Authenticated read timetables"
  on public.timetables for select
  using ((select auth.uid()) is not null);

create policy "Admins manage timetables"
  on public.timetables for all
  using (public.has_role('admin'))
  with check (public.has_role('admin'));

create policy "Staff manage attendance_sessions"
  on public.attendance_sessions for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));

create policy "Staff manage attendance_corrections"
  on public.attendance_corrections for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));

create policy "Authenticated read study_materials"
  on public.study_materials for select
  using ((select auth.uid()) is not null);

create policy "Staff manage study_materials"
  on public.study_materials for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));

create policy "Authenticated read assessments"
  on public.assessments for select
  using ((select auth.uid()) is not null);

create policy "Staff manage assessments"
  on public.assessments for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));

create policy "Authorized view activity_participations"
  on public.activity_participations for select
  using (
    public.has_role('admin')
    or public.has_role('teacher')
    or public.is_student_self(student_id)
    or public.is_parent_of(student_id)
  );

create policy "Staff manage activity_participations"
  on public.activity_participations for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));

create policy "Students and staff manage student_goals"
  on public.student_goals for all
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

create policy "Parents read linked child goals"
  on public.student_goals for select
  using (public.is_parent_of(student_id));

create policy "Staff manage midday_meal_records"
  on public.midday_meal_records for all
  using (public.has_role('admin') or public.has_role('teacher'))
  with check (public.has_role('admin') or public.has_role('teacher'));
