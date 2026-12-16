create table if not exists public.workout_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  copied_from uuid,
  slug text not null,
  version integer not null check (version > 0),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  category text not null,
  primary_sport text,
  definition jsonb not null check ((
    jsonb_typeof(definition) = 'object'
    and definition->>'schema_version' = '1'
    and jsonb_typeof(definition->'sessions') = 'array'
    and jsonb_array_length(definition->'sessions') > 0
  ) is true),
  created_at timestamptz not null default now(),
  unique (user_id, slug, version),
  unique (id, user_id),
  foreign key (copied_from, user_id) references public.workout_templates (id, user_id)
    on delete set null (copied_from)
);

alter table public.workout_templates enable row level security;
revoke all on public.workout_templates from public, anon, authenticated;
grant select, insert on public.workout_templates to authenticated;

create policy apollofit_templates_read on public.workout_templates
  for select to authenticated using ((select auth.uid()) = user_id);

create policy apollofit_templates_insert on public.workout_templates
  for insert to authenticated with check ((select auth.uid()) = user_id);

alter table public.workout_sessions
  add column if not exists template_id uuid,
  add column if not exists session_title text;

create index if not exists workout_sessions_template_id_idx on public.workout_sessions (template_id);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.workout_sessions'::regclass
      and conname = 'workout_sessions_owner_template_fk'
  ) then
    alter table public.workout_sessions add constraint workout_sessions_owner_template_fk
      foreign key (template_id, user_id) references public.workout_templates (id, user_id)
      on delete set null (template_id);
  end if;
end $$;
