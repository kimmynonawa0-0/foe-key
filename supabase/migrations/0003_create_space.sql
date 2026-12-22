-- foe-key schema 0003: create_space()
--
-- 0001/0002 relied on the client inserting into spaces with RETURNING.
-- PostgREST re-checks the SELECT policy for RETURNING rows, and the creator's
-- membership (added by the 0002 AFTER INSERT trigger) does not exist yet at
-- that moment — so creating a space failed with:
--   new row violates row-level security policy for table "spaces"
--
-- create_space() inserts the space and the creator's membership atomically
-- inside a SECURITY DEFINER function and returns the new row.

create or replace function public.create_space(input_code text)
returns public.spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  new_space public.spaces;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  -- One space per person; the app's pairing gate handles the rest.
  if exists (select 1 from public.space_members where user_id = auth.uid()) then
    raise exception 'You are already in a space';
  end if;

  insert into public.spaces (invite_code, created_by)
  values (input_code, auth.uid())
  returning * into new_space;

  -- The 0002 trigger also adds this row; on conflict keeps us idempotent.
  insert into public.space_members (space_id, user_id)
  values (new_space.id, auth.uid())
  on conflict do nothing;

  return new_space;
end;
$$;

revoke execute on function public.create_space(text) from public, anon;
grant execute on function public.create_space(text) to authenticated;
