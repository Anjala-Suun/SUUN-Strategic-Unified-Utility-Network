-- Profiles for Discord sign-in and RSI handle verification.
-- Apply this in the Supabase SQL editor or via the Supabase MCP. Do not put the
-- service-role key in a NEXT_PUBLIC_ variable. The browser never receives it.
-- confirm_rsi_verification is the only path that may set rsi_verified.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  discord_id text,
  discord_username text,
  avatar_url text,
  rsi_handle text,
  rsi_verified boolean not null default false,
  rsi_verify_code text,
  rsi_verified_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index profiles_rsi_handle_lower
  on public.profiles (lower(rsi_handle))
  where rsi_handle is not null;

alter table public.profiles enable row level security;
alter table public.profiles force row level security;

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (discord_id, discord_username, avatar_url, rsi_handle, rsi_verify_code)
  on public.profiles to authenticated;

create or replace function public.profiles_reset_verification()
returns trigger
language plpgsql
as $$
begin
  if new.rsi_handle is distinct from old.rsi_handle then
    new.rsi_verified := false;
    new.rsi_verified_at := null;
  end if;
  return new;
end;
$$;

create trigger profiles_reset_verification
  before update on public.profiles
  for each row
  execute function public.profiles_reset_verification();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, discord_id, discord_username, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'provider_id', new.raw_user_meta_data->>'sub'),
    coalesce(
      new.raw_user_meta_data->>'preferred_username',
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'user_name'
    ),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

create or replace function public.confirm_rsi_verification(p_user_id uuid, p_handle text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set
    rsi_verified = true,
    rsi_verified_at = now(),
    rsi_verify_code = null
  where id = p_user_id
    and rsi_handle is not null
    and lower(rsi_handle) = lower(p_handle)
    and rsi_verify_code is not null;

  if not found then
    raise exception 'profile not ready';
  end if;
end;
$$;

revoke all on function public.confirm_rsi_verification(uuid, text) from public, anon, authenticated;
grant execute on function public.confirm_rsi_verification(uuid, text) to service_role;

comment on table public.profiles is
  'One row per auth user. rsi_verified is set only by confirm_rsi_verification after the app checks the public RSI bio.';
