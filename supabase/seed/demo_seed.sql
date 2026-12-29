-- ============================================================================
-- VidyaPath — Optional Demonstration Seed SQL for Supabase Mode
-- Clearly labelled as demonstration data; replace with verified school records.
-- ============================================================================

insert into public.school_profile (
  name, name_kn, tagline, tagline_kn, location, taluk, district, state,
  grades_offered, introduction, mission, vision, is_demonstration_data
) values (
  'Government Higher Primary School, Attigatta',
  'ಸರ್ಕಾರಿ ಹಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ, ಅತ್ತಿಗಟ್ಟ',
  'Every Student Has a Journey.',
  'ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಗೂ ಒಂದು ಪಯಣವಿದೆ.',
  'Attigatta, Hosadurga Taluk, Chitradurga District, Karnataka',
  'Hosadurga',
  'Chitradurga',
  'Karnataka',
  'Classes 1 to 8 (Configurable up to Class 10)',
  'Proposed demonstration institution for VidyaPath. Replace with verified school details.',
  'Provide inclusive foundational and upper-primary education nurturing academic and co-curricular discovery.',
  'A school community where no student talent goes unnoticed.',
  true
) on conflict do nothing;

insert into public.academic_years (label, start_date, end_date, is_active) values
  ('2023-24', '2023-06-01', '2024-04-10', false),
  ('2024-25', '2024-06-01', '2025-04-10', false),
  ('2025-26', '2025-06-01', '2026-04-10', true)
on conflict (label) do nothing;

insert into public.classes (grade_number, name, name_kn, is_enabled) values
  (1, 'Class 1', '1ನೇ ತರಗತಿ', true),
  (2, 'Class 2', '2ನೇ ತರಗತಿ', true),
  (3, 'Class 3', '3ನೇ ತರಗತಿ', true),
  (4, 'Class 4', '4ನೇ ತರಗತಿ', true),
  (5, 'Class 5', '5ನೇ ತರಗತಿ', true),
  (6, 'Class 6', '6ನೇ ತರಗತಿ', true),
  (7, 'Class 7', '7ನೇ ತರಗತಿ', true),
  (8, 'Class 8', '8ನೇ ತರಗತಿ', true),
  (9, 'Class 9', '9ನೇ ತರಗತಿ', false),
  (10, 'Class 10', '10ನೇ ತರಗತಿ', false)
on conflict (grade_number) do nothing;

insert into public.subjects (code, name, name_kn, category) values
  ('MAT', 'Mathematics', 'ಗಣಿತ', 'core'),
  ('KAN', 'Kannada', 'ಕನ್ನಡ', 'language'),
  ('SCI', 'Science', 'ವಿಜ್ಞಾನ', 'core'),
  ('ENG', 'English', 'ಇಂಗ್ಲಿಷ್', 'language'),
  ('SOC', 'Social Science', 'ಸಮಾಜ ವಿಜ್ಞಾನ', 'core'),
  ('HIN', 'Hindi', 'ಹಿಂದಿ', 'language'),
  ('ENR', 'Enrichment & Discovery', 'ಸಮಗ್ರ ಚಟುವಟಿಕೆ', 'enrichment')
on conflict (code) do nothing;
