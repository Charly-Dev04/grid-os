-- Grid OS — esquema de sincronización en la nube (Supabase / Postgres)
-- Un solo documento JSON por usuario, protegido con Row Level Security.

create table if not exists public.grid_os_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.grid_os_state enable row level security;

drop policy if exists "owner can read" on public.grid_os_state;
create policy "owner can read" on public.grid_os_state
  for select using ((select auth.uid()) = user_id);

drop policy if exists "owner can insert" on public.grid_os_state;
create policy "owner can insert" on public.grid_os_state
  for insert with check ((select auth.uid()) = user_id);

drop policy if exists "owner can update" on public.grid_os_state;
create policy "owner can update" on public.grid_os_state
  for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
