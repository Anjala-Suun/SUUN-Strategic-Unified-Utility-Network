-- Personal Mining Tracker tables: mining_logs and refinery_jobs.
-- Strict per-user RLS: each signed-in user can only read and modify their own rows.

create table if not exists public.mining_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  ship text not null default 'Prospector',
  system text not null default 'Stanton',
  location text not null,
  ore text not null,
  scu numeric(10, 2) not null check (scu >= 0),
  estimated_auec integer not null default 0 check (estimated_auec >= 0),
  notes text,
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists mining_logs_user_logged_idx
  on public.mining_logs (user_id, logged_at desc);

alter table public.mining_logs enable row level security;
alter table public.mining_logs force row level security;

create policy mining_logs_select_own
  on public.mining_logs for select to authenticated
  using (auth.uid() = user_id);

create policy mining_logs_insert_own
  on public.mining_logs for insert to authenticated
  with check (auth.uid() = user_id);

create policy mining_logs_update_own
  on public.mining_logs for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy mining_logs_delete_own
  on public.mining_logs for delete to authenticated
  using (auth.uid() = user_id);

revoke all on public.mining_logs from anon, authenticated;
grant select, insert, update, delete on public.mining_logs to authenticated;

create table if not exists public.refinery_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  station text not null,
  method text not null default 'Dinyx Solventation',
  ore text not null,
  output_scu numeric(10, 2) not null check (output_scu >= 0),
  cost_auec integer not null default 0 check (cost_auec >= 0),
  duration_minutes integer not null check (duration_minutes > 0),
  started_at timestamptz not null default now(),
  completes_at timestamptz not null,
  status text not null default 'active' check (status in ('active', 'collected')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists refinery_jobs_user_completes_idx
  on public.refinery_jobs (user_id, completes_at asc);

alter table public.refinery_jobs enable row level security;
alter table public.refinery_jobs force row level security;

create policy refinery_jobs_select_own
  on public.refinery_jobs for select to authenticated
  using (auth.uid() = user_id);

create policy refinery_jobs_insert_own
  on public.refinery_jobs for insert to authenticated
  with check (auth.uid() = user_id);

create policy refinery_jobs_update_own
  on public.refinery_jobs for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy refinery_jobs_delete_own
  on public.refinery_jobs for delete to authenticated
  using (auth.uid() = user_id);

revoke all on public.refinery_jobs from anon, authenticated;
grant select, insert, update, delete on public.refinery_jobs to authenticated;
