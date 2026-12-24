-- foe-key schema 0004: realtime updates for space_members.
--
-- postgres_changes on space_members lets the "waiting for your partner" screen
-- react the instant the partner joins, instead of needing a refresh. Row level
-- security still applies: subscribers only receive rows for their own space.

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'space_members'
  ) then
    alter publication supabase_realtime add table public.space_members;
  end if;
end
$$;
