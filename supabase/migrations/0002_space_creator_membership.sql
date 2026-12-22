-- foe-key schema 0002: a space's creator becomes its first member.
--
-- 0001 had a gap: spaces can be inserted by their creator (RLS checks
-- created_by), but nothing inserted the creator into space_members, and
-- space_members has no direct insert policy on purpose. Without a membership
-- row, the creator's own RLS read policies returned nothing — creators were
-- locked out of the spaces they made.

create or replace function public.add_creator_as_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.space_members (space_id, user_id)
  values (new.id, new.created_by)
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists spaces_creator_membership on public.spaces;
create trigger spaces_creator_membership
  after insert on public.spaces
  for each row execute function public.add_creator_as_member();
