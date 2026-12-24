alter table public.workout_sessions
  add column if not exists post_energy smallint check (post_energy between 1 and 10);
