-- foe-key schema 0005: rotate_invite_code()
--
-- Lets a member mint a fresh invite code (new random value, 24h validity) for
-- their space — e.g. when the original expired before the partner joined.

create or replace function public.rotate_invite_code(input_code text)
returns public.spaces
language plpgsql
security definer
set search_path = public
as $$
declare
  my_space_id uuid;
  updated public.spaces;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select space_id into my_space_id
  from public.space_members
  where user_id = auth.uid()
  limit 1;

  if my_space_id is null then
    raise exception 'You are not in a space yet';
  end if;

  update public.spaces
  set invite_code = input_code,
      invite_expires_at = now() + interval '24 hours'
  where id = my_space_id
  returning * into updated;

  return updated;
end;
$$;

revoke execute on function public.rotate_invite_code(text) from public, anon;
grant execute on function public.rotate_invite_code(text) to authenticated;
