import type { User } from '@supabase/supabase-js'
import { generateInviteCode, normalizeInviteCode } from './invite'
import { getSupabase } from './supabase'

export type SpaceRecord = {
  id: string
  name: string
  invite_code: string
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

  const membersResult = await supabase
    .from('space_members')
    .select('user_id, profiles(display_name, avatar_emoji)')
    .eq('space_id', space.id)

  if (membersResult.error) throw new Error(membersResult.error.message)

  const memberRows = (membersResult.data ?? []) as unknown as {
    user_id: string
    profiles: { display_name: string; avatar_emoji: string } | null
  }[]

  const members: SpaceMemberRecord[] = memberRows.map((row) => ({
    user_id: row.user_id,
    display_name: row.profiles?.display_name ?? '',
    avatar_emoji: row.profiles?.avatar_emoji ?? '💌',
  }))

  return { space, members }
}

/**
 * Creates a space owned by the signed-in user. The database trigger from
 * migration 0002 enrolls the creator as the first member.
 * Retries on the rare invite-code collision before giving up.
 */
export async function createSpace(user: User): Promise<SpaceRecord> {
  const supabase = getSupabase()

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const inviteCode = generateInviteCode()
    const result = await supabase
      .from('spaces')
      .insert({ invite_code: inviteCode, created_by: user.id })
      .select('id, name, invite_code, anniversary_date, next_meetup_at')
      .single()

    if (result.error) {
      if (result.error.code === '23505') continue
      throw new Error(result.error.message)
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
