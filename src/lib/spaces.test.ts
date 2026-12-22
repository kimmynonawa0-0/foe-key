import type { SupabaseClient, User } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { getSupabase } from './supabase'
import { fetchMySpace } from './spaces'

vi.mock('./supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: vi.fn(),
}))

type QueryResult = { data: unknown; error: { message: string } | null }

/** Builds a chainable supabase mock whose per-table queries resolve in order. */
function makeClient(tables: Record<string, QueryResult[]>) {
  const calls: Record<string, number> = {}
  const from = vi.fn((table: string) => {
    const index = calls[table] ?? 0
    calls[table] = index + 1
    const result = (tables[table] ?? [])[index] ?? { data: null, error: null }

    const chain: Record<string, unknown> = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(() => result),
      then: (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve),
    }
    return chain
  })
  return { from } as unknown as SupabaseClient
}

const user = { id: 'user-1' } as unknown as User

describe('fetchMySpace', () => {
  it('returns null when the user has no membership yet', async () => {
    vi.mocked(getSupabase).mockReturnValue(
      makeClient({ space_members: [{ data: null, error: null }] }),
    )
    await expect(fetchMySpace(user)).resolves.toBeNull()
  })

  it('returns the space with members and profile fallbacks', async () => {
    vi.mocked(getSupabase).mockReturnValue(
      makeClient({
        space_members: [
          { data: { space_id: 'space-1' }, error: null },
          {
            data: [
              { user_id: 'user-1', profiles: { display_name: 'Mika', avatar_emoji: '🐱' } },
              { user_id: 'user-2', profiles: null },
            ],
            error: null,
          },
        ],
        spaces: [
          {
            data: {
              id: 'space-1',
              name: 'Our Space',
              invite_code: 'AB12CD',
              anniversary_date: null,
              next_meetup_at: null,
            },
            error: null,
          },
        ],
      }),
    )

    const mySpace = await fetchMySpace(user)
    expect(mySpace?.space.id).toBe('space-1')
    expect(mySpace?.members).toHaveLength(2)
    expect(mySpace?.members[0]).toEqual({
      user_id: 'user-1',
      display_name: 'Mika',
      avatar_emoji: '🐱',
    })
    expect(mySpace?.members[1]?.avatar_emoji).toBe('💌')
  })

  it('surfaces query errors', async () => {
    vi.mocked(getSupabase).mockReturnValue(
      makeClient({ space_members: [{ data: null, error: { message: 'boom' } }] }),
    )
    await expect(fetchMySpace(user)).rejects.toThrow('boom')
  })
})
