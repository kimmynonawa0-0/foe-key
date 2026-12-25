import type { User } from '@supabase/supabase-js'
import { generateInviteCode, normalizeInviteCode } from './invite'
import { getSupabase } from './supabase'

export type SpaceRecord = {
  id: string
  name: string
  invite_code: string
  invite_expires_at?: string | null
  anniversary_date: string | null
  next_meetup_at: string | null
}

export type SpaceMemberRecord = {
  user_id: string
  display_name: string
  avatar_emoji: string
}

export type MySpace = {
  space: SpaceRecord
  members: SpaceMemberRecord[]
}

/**
 * Loads the signed-in user's space and its members, or null when they have
 * not paired yet. Row level security guarantees only own/partner rows.
 */
export async function fetchMySpace(user: User): Promise<MySpace | null> {
  const supabase = getSupabase()

  const membershipResult = await supabase
    .from('space_members')
    .select('space_id')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  if (membershipResult.error) throw new Error(membershipResult.error.message)
  const membership = membershipResult.data as { space_id: string } | null
  if (!membership) return null

  const spaceResult = await supabase
    .from('spaces')
    .select('id, name, invite_code, anniversary_date, next_meetup_at')
    .eq('id', membership.space_id)
    .maybeSingle()

  if (spaceResult.error) throw new Error(spaceResult.error.message)
  const space = spaceResult.data as SpaceRecord | null
  if (!space) return null

  // space_members.user_id references auth.users (not public.profiles), so an
  // embedded profiles(...) select cannot resolve — PostgREST answers PGRST200.
  // Load the member ids and their profiles with two plain queries instead.
  const membersResult = await supabase
    .from('space_members')
    .select('user_id')
    .eq('space_id', space.id)

  if (membersResult.error) throw new Error(membersResult.error.message)
  const memberRows = (membersResult.data ?? []) as { user_id: string }[]
  const userIds = memberRows.map((row) => row.user_id)
  if (userIds.length === 0) return { space, members: [] }

  const profilesResult = await supabase
    .from('profiles')
    .select('id, display_name, avatar_emoji')
    .in('id', userIds)

  if (profilesResult.error) throw new Error(profilesResult.error.message)
  const profileRows = (profilesResult.data ?? []) as {
    id: string
    display_name: string
    avatar_emoji: string
  }[]
  const profileById = new Map(profileRows.map((row) => [row.id, row]))

  const members: SpaceMemberRecord[] = userIds.map((userId) => ({
    user_id: userId,
    display_name: profileById.get(userId)?.display_name ?? '',
    avatar_emoji: profileById.get(userId)?.avatar_emoji ?? '💌',
  }))

  return { space, members }
}

/**
 * Creates a space for the signed-in user through the create_space() database
 * function (migration 0003), which inserts the space and the creator's
 * membership atomically — the client-side insert path tripped over the
 * spaces SELECT policy during RETURNING. Retries rare invite-code collisions.
 */
export async function createSpace(): Promise<SpaceRecord> {
  const supabase = getSupabase()

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inviteCode = generateInviteCode()
    const result = await supabase.rpc('create_space', { input_code: inviteCode })

    if (result.error) {
      if (result.error.code === '23505') continue
      throw new Error(mapCreateError(result.error.message))
    }
    return result.data as SpaceRecord
  }

  throw new Error('Could not generate a unique invite code — please try again.')
}

export function mapCreateError(message: string): string {
  if (/already in a space/i.test(message)) {
    return "You're already in a space — head back home. 💞"
  }
  return message
}

/** Mints a fresh invite code (new value, 24h validity) for the member's space. */
export async function rotateInviteCode(): Promise<SpaceRecord> {
  const supabase = getSupabase()

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inviteCode = generateInviteCode()
    const result = await supabase.rpc('rotate_invite_code', { input_code: inviteCode })

    if (result.error) {
      if (result.error.code === '23505') continue
      throw new Error(mapCreateError(result.error.message))
    }
    return result.data as SpaceRecord
  }

  throw new Error('Could not generate a unique invite code — please try again.')
}

/** Joins a partner's space using the join_space() database function. */
export async function joinSpace(inputCode: string): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.rpc('join_space', { input_code: normalizeInviteCode(inputCode) })
  if (error) throw new Error(mapJoinError(error.message))
}

export function mapJoinError(message: string): string {
  if (/expired/i.test(message)) return 'This invite code has expired — ask for a fresh one. 💌'
  if (/full/i.test(message)) return 'This space is already full. 💞'
  if (/not found/i.test(message))
    return "We couldn't find a space with that code — check for typos?"
  return message
}

export type SpaceDatesUpdate = {
  anniversary_date: string | null
  next_meetup_at: string | null
}

/** Lets either member update the couple's dates (RLS: spaces members update). */
export async function updateSpaceDates(spaceId: string, update: SpaceDatesUpdate): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase.from('spaces').update(update).eq('id', spaceId)
  if (error) throw new Error(error.message)
}
