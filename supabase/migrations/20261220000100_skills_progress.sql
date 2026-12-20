begin;

create table if not exists public.skills_progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  block_id text not null check (block_id ~ '^[a-z][a-z0-9-]{0,63}$'),
  exercise_index integer not null check (exercise_index between 0 and 1000),
  completed boolean not null,
  changed_at timestamptz not null,
  event_id uuid not null,
  primary key (user_id, block_id)
);

alter table public.skills_progress enable row level security;
revoke all on public.skills_progress from public, anon, authenticated;
grant select, insert, update on public.skills_progress to authenticated;

drop policy if exists skills_progress_select_own on public.skills_progress;
create policy skills_progress_select_own on public.skills_progress
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists skills_progress_insert_own on public.skills_progress;
create policy skills_progress_insert_own on public.skills_progress
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists skills_progress_update_own on public.skills_progress;
create policy skills_progress_update_own on public.skills_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create or replace function public.save_skills_progress(
  p_block_id text, p_exercise_index integer, p_completed boolean,
  p_changed_at timestamptz, p_event_id uuid
)
returns jsonb
language sql
security invoker
set search_path = ''
as $$
  insert into public.skills_progress as saved
    (block_id, exercise_index, completed, changed_at, event_id)
  values (p_block_id, p_exercise_index, p_completed, p_changed_at, p_event_id)
  on conflict (user_id, block_id) do update set
    exercise_index = case when (excluded.changed_at, excluded.event_id) > (saved.changed_at, saved.event_id)
      then excluded.exercise_index else saved.exercise_index end,
    completed = saved.completed or excluded.completed,
    changed_at = greatest(saved.changed_at, excluded.changed_at),
    event_id = case when (excluded.changed_at, excluded.event_id) > (saved.changed_at, saved.event_id)
      then excluded.event_id else saved.event_id end
  returning jsonb_build_object(
    'block_id', saved.block_id, 'exercise_index', saved.exercise_index, 'completed', saved.completed,
    'changed_at', saved.changed_at, 'event_id', saved.event_id
  );
$$;

revoke all on function public.save_skills_progress(text, integer, boolean, timestamptz, uuid) from public, anon, authenticated;
grant execute on function public.save_skills_progress(text, integer, boolean, timestamptz, uuid) to authenticated;

commit;
