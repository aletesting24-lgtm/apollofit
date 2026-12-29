alter table public.workout_sessions
  add column if not exists duration_minutes smallint check (duration_minutes between 1 and 300);
