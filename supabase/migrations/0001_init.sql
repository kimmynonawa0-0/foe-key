-- foe-key schema 0001: profiles, spaces, space_members
-- Apply on a fresh Supabase project via the SQL editor (or `supabase db push`).
-- Every table is private to one two-person space, enforced by row level security.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- One profile per authenticated user.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_emoji text not null default '🐹',
  timezone text not null default 'UTC',
  created_at timestamptz not null default now()
);

-- A private space shared by exactly two people.
create table if not exists public.spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our Space',
  invite_code text not null unique,
  invite_expires_at timestamptz not null default now() + interval '24 hours',
  anniversary_date date,
  next_meetup_at timestamptz,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Membership. A trigger keeps every space to at most two members.
create table if not exists public.space_members (
  space_id uuid not null references public.spaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (space_id, user_id)
);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

-- Is the current user a member of this space? Used by RLS policies.
create or replace function public.is_space_member(target_space uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.space_members
    where space_id = target_space
      and user_id = auth.uid()
  );
$$;

-- Join a space with an invite code. Enforces expiry + the two-member cap.
-- security definer so the insert can pass RLS on behalf of the caller.
create or replace function public.join_space(input_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  target_space uuid;
  member_count int;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select id into target_space
  from public.spaces
  where invite_code = input_code
    and invite_expires_at > now();

  if target_space is null then
    raise exception 'Invite code not found or expired';
  end if;

  select count(*) into member_count
  from public.space_members
  where space_id = target_space;

  if member_count >= 2 then
    raise exception 'This space is already full';
  end if;

  -- Joining twice is a no-op that returns the same space.
  if exists (
    select 1
    from public.space_members
    where space_id = target_space
      and user_id = auth.uid()
  ) then
    return target_space;
  end if;

  insert into public.space_members (space_id, user_id)
  values (target_space, auth.uid());

  return target_space;
end;
$$;

-- Auto-create a profile whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(coalesce(new.email, 'friend'), '@', 1));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enforce the two-member cap at the database level, for every write path.
create or replace function public.enforce_two_members()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  member_count int;
begin
  select count(*) into member_count
  from public.space_members
  where space_id = new.space_id;

  if member_count > 2 then
    raise exception 'A space can have at most two members';
  end if;

  return new;
end;
$$;

drop trigger if exists space_members_cap on public.space_members;
create trigger space_members_cap
  after insert on public.space_members
  for each row execute function public.enforce_two_members();

-- Only authenticated users may call the helper functions.
revoke execute on function public.is_space_member(uuid) from public, anon;
grant execute on function public.is_space_member(uuid) to authenticated;
revoke execute on function public.join_space(text) from public, anon;
grant execute on function public.join_space(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.spaces enable row level security;
alter table public.space_members enable row level security;

-- Profiles: readable by me and by anyone who shares a space with me.
create policy "profiles: read own or partner"
  on public.profiles for select
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.space_members mine
      where mine.user_id = auth.uid()
        and exists (
          select 1
          from public.space_members theirs
          where theirs.space_id = mine.space_id
            and theirs.user_id = profiles.id
        )
    )
  );

create policy "profiles: insert own"
  on public.profiles for insert
  with check (id = auth.uid());

create policy "profiles: update own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- Spaces: only members can see or edit their space.
create policy "spaces: members read"
  on public.spaces for select
  using (public.is_space_member(id));

create policy "spaces: creator inserts"
  on public.spaces for insert
  with check (created_by = auth.uid());

create policy "spaces: members update"
  on public.spaces for update
  using (public.is_space_member(id))
  with check (public.is_space_member(id));

-- Space members: I can see myself plus the members of my spaces.
create policy "space_members: read own or shared space"
  on public.space_members for select
  using (
    user_id = auth.uid()
    or public.is_space_member(space_id)
  );

-- Direct membership inserts are blocked on purpose; joining goes through
-- join_space(), which validates the invite and the two-member cap.
