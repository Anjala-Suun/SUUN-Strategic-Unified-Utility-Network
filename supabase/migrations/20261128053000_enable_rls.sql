-- Every table in the public schema must have row level security enabled.
-- This migration turns it on for tables that already exist, and enables it
-- automatically when a future table is created. No policies are added here:
-- with RLS on and no policy, the anon and authenticated roles cannot read or
-- write the table. That is the safe default.
--
-- The Supabase service-role key bypasses RLS. Never put that key in a
-- NEXT_PUBLIC_ variable, never import it into client components, and never
-- return it from a route or an error message. The browser may only receive
-- the anon or publishable key.

do $$
declare
  table_row record;
begin
  for table_row in
    select tablename
    from pg_tables
    where schemaname = 'public'
  loop
    execute format('alter table public.%I enable row level security', table_row.tablename);
    execute format('alter table public.%I force row level security', table_row.tablename);
  end loop;
end
$$;

create or replace function public.enable_rls_on_new_table()
returns event_trigger
language plpgsql
as $$
declare
  command record;
begin
  for command in
    select object_identity
    from pg_event_trigger_ddl_commands()
    where command_tag = 'CREATE TABLE'
      and schema_name = 'public'
  loop
    execute format('alter table %s enable row level security', command.object_identity);
    execute format('alter table %s force row level security', command.object_identity);
  end loop;
end
$$;

drop event trigger if exists ensure_rls_on_new_tables;

create event trigger ensure_rls_on_new_tables
  on ddl_command_end
  when tag in ('CREATE TABLE')
  execute function public.enable_rls_on_new_table();

comment on function public.enable_rls_on_new_table() is
  'Turns on row level security for every new public table. Add an explicit policy before any role should be able to read or write the table.';

comment on schema public is
  'Every table must keep row level security enabled. Do not use the service-role key in the browser.';
