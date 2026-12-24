import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { getSupabase } from './supabase'
import { updateProfile, validateProfileUpdate } from './profile'

vi.mock('./supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: vi.fn(),
}))

describe('validateProfileUpdate', () => {
  it('requires a name', () => {
    expect(validateProfileUpdate({ display_name: '   ', avatar_emoji: '🐱' })).toMatch(/name/i)
  })

  it('rejects names longer than 30 characters', () => {
    expect(validateProfileUpdate({ display_name: 'a'.repeat(31), avatar_emoji: '🐱' })).toMatch(
      /30 characters/i,
    )
  })

  it('rejects avatars outside the list', () => {
    expect(validateProfileUpdate({ display_name: 'Mika', avatar_emoji: '🚀' })).toMatch(/avatar/i)
  })

  it('accepts a valid update', () => {
    expect(validateProfileUpdate({ display_name: 'Mika', avatar_emoji: '🐱' })).toBeNull()
  })
})

describe('updateProfile', () => {
  it('updates the profile row scoped to the user', async () => {
    const update = vi.fn().mockReturnThis()
    const eq = vi.fn().mockResolvedValue({ error: null })
    vi.mocked(getSupabase).mockReturnValue({
      from: () => ({ update, eq }),
    } as unknown as SupabaseClient)

    await updateProfile('user-1', { display_name: 'Mika ', avatar_emoji: '🐱' })

    expect(update).toHaveBeenCalledWith({ display_name: 'Mika', avatar_emoji: '🐱' })
    expect(eq).toHaveBeenCalledWith('id', 'user-1')
  })

  it('surfaces database errors', async () => {
    const update = vi.fn().mockReturnThis()
    const eq = vi.fn().mockResolvedValue({ error: { message: 'nope' } })
    vi.mocked(getSupabase).mockReturnValue({
      from: () => ({ update, eq }),
    } as unknown as SupabaseClient)

    await expect(
      updateProfile('user-1', { display_name: 'Mika', avatar_emoji: '🐱' }),
    ).rejects.toThrow('nope')
  })
})
