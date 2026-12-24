import { getSupabase } from './supabase'

/** Avatar choices for the profile editor — cute, quick to scan, one tap. */
export const AVATAR_EMOJIS = [
  '🐱',
  '🐻',
  '🦊',
  '🐼',
  '🐰',
  '🐸',
  '🐨',
  '🐷',
  '🐹',
  '🦄',
  '🐝',
  '🦋',
] as const

export type ProfileUpdate = {
  display_name: string
  avatar_emoji: string
}

export function validateProfileUpdate(update: ProfileUpdate): string | null {
  const name = update.display_name.trim()
  if (!name) return 'Please add a name — even a nickname works.'
  if (name.length > 30) return 'Names need to be 30 characters or fewer.'
  if (!(AVATAR_EMOJIS as readonly string[]).includes(update.avatar_emoji)) {
    return 'Pick an avatar from the list.'
  }
  return null
}

/** Updates the signed-in user's own profile row (RLS: update own). */
export async function updateProfile(userId: string, update: ProfileUpdate): Promise<void> {
  const supabase = getSupabase()
  const { error } = await supabase
    .from('profiles')
    .update({ display_name: update.display_name.trim(), avatar_emoji: update.avatar_emoji })
    .eq('id', userId)
  if (error) throw new Error(error.message)
}
