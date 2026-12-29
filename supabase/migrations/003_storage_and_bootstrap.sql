-- ============================================================================
-- VidyaPath — Migration 003: Protected Storage Buckets, Phone Normalization
-- and One-Time Initial Administrator Bootstrap Audit
-- ============================================================================

-- 1. One-time Initial Administrator Bootstrap Audit Table
create table if not exists public.admin_bootstrap_audit (
  id uuid primary key default gen_random_uuid(),
  admin_profile_id uuid not null unique references public.profiles(id) on delete restrict,
  admin_email text not null,
  created_via text not null default 'one_time_setup_token',
  created_at timestamptz not null default now()
);

alter table public.admin_bootstrap_audit enable row level security;

create policy "Only admins can read bootstrap audit"
  on public.admin_bootstrap_audit for select
  using (public.has_role('admin'));

-- 2. Optional Normalized Indian Phone Columns on Teachers & Parents
alter table public.teachers
  add column if not exists phone text check (phone is null or phone ~ '^\+91[6-9][0-9]{9}$');

alter table public.parents
  add column if not exists phone text check (phone is null or phone ~ '^\+91[6-9][0-9]{9}$');

alter table public.students
  add column if not exists pending_admin_approval boolean not null default false;

-- 3. Protected Supabase Storage Buckets (Private by default — never public!)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'study-materials',
    'study-materials',
    false,
    15728640, -- 15 MB low-data ceiling
    array['application/pdf', 'image/png', 'image/jpeg', 'text/plain']
  ),
  (
    'certificates',
    'certificates',
    false,
    5242880, -- 5 MB
    array['application/pdf', 'image/png', 'image/jpeg']
  )
on conflict (id) do nothing;

-- Storage RLS Policies: Only authorized teachers/admins can upload
create policy "Staff can upload study materials"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'study-materials'
    and (public.has_role('admin') or public.has_role('teacher'))
  );

create policy "Authenticated school users can read study materials"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'study-materials');

create policy "Staff can upload official certificates"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'certificates'
    and (public.has_role('admin') or public.has_role('teacher'))
  );

create policy "Staff can read certificates bucket"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'certificates'
    and (public.has_role('admin') or public.has_role('teacher'))
  );
