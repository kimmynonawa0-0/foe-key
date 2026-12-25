import type { SupabaseClient, User } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { getSupabase } from './supabase'
import {
  createSpace,
  fetchMySpace,
  joinSpace,
  mapCreateError,
  mapJoinError,
  rotateInviteCode,
  updateSpaceDates,
} from './spaces'

vi.mock('./supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: vi.fn(),
}))

type QueryResult = { data: unknown; error: { message: string; code?: string } | null }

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
      in: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn(() => result),
      single: vi.fn(() => result),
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
          { data: [{ user_id: 'user-1' }, { user_id: 'user-2' }], error: null },
        ],
        spaces: [
          {
            data: {
              id: 'space-1',
              name: 'Our Space',
              invite_code: 'AB3CDK',
              anniversary_date: null,
              next_meetup_at: null,
            },
            error: null,
          },
        ],
        // Only one profile row comes back — the other member falls back.
        profiles: [
          { data: [{ id: 'user-1', display_name: 'Mika', avatar_emoji: '🐱' }], error: null },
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
    expect(mySpace?.members[1]).toEqual({ user_id: 'user-2', display_name: '', avatar_emoji: '💌' })
  })

  it('surfaces profile query errors', async () => {
    vi.mocked(getSupabase).mockReturnValue(
      makeClient({
        space_members: [
          { data: { space_id: 'space-1' }, error: null },
          { data: [{ user_id: 'user-1' }], error: null },
        ],
        spaces: [
          {
            data: {
              id: 'space-1',
              name: 'Our Space',
              invite_code: 'AB3CDK',
              anniversary_date: null,
              next_meetup_at: null,
            },
            error: null,
          },
        ],
        profiles: [{ data: null, error: { message: 'profiles boom' } }],
      }),
    )
    await expect(fetchMySpace(user)).rejects.toThrow('profiles boom')
  })

  it('surfaces query errors', async () => {
    vi.mocked(getSupabase).mockReturnValue(
      makeClient({ space_members: [{ data: null, error: { message: 'boom' } }] }),
    )
    await expect(fetchMySpace(user)).rejects.toThrow('boom')
  })
})

describe('createSpace', () => {
  const fakeSpace = {
    id: 'space-9',
    name: 'Our Space',
    invite_code: 'AB3CDK',
    anniversary_date: null,
    next_meetup_at: null,
  }

  it('retries invite code collisions and returns the created space', async () => {
    const rpc = vi
      .fn()
      .mockResolvedValueOnce({ data: null, error: { message: 'duplicate key', code: '23505' } })
      .mockResolvedValueOnce({ data: fakeSpace, error: null })
    vi.mocked(getSupabase).mockReturnValue({ rpc } as unknown as SupabaseClient)

    const space = await createSpace()

    expect(space.id).toBe('space-9')
    expect(space.invite_code).toMatch(/^[A-Z2-9]{6}$/)
    expect(rpc).toHaveBeenCalledTimes(2)
    expect(rpc).toHaveBeenNthCalledWith(1, 'create_space', {
      input_code: expect.stringMatching(/^[A-Z2-9]{6}$/),
    })
  })

  it('gives up after repeated collisions', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'duplicate key', code: '23505' },
    })
    vi.mocked(getSupabase).mockReturnValue({ rpc } as unknown as SupabaseClient)

    await expect(createSpace()).rejects.toThrow(/unique invite code/i)
    expect(rpc).toHaveBeenCalledTimes(5)
  })

  it('maps already-in-a-space errors to a friendly message', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'You are already in a space' },
    })
    vi.mocked(getSupabase).mockReturnValue({ rpc } as unknown as SupabaseClient)

    await expect(createSpace()).rejects.toThrow(/already in a space/i)
  })
})

describe('mapCreateError', () => {
  it('maps known cases and passes unknown messages through', () => {
    expect(mapCreateError('You are already in a space')).toMatch(/already in a space/i)
    expect(mapCreateError('mystery')).toBe('mystery')
  })
})

describe('joinSpace', () => {
  it('normalizes the code before calling the rpc', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: null })
    vi.mocked(getSupabase).mockReturnValue({ rpc } as unknown as SupabaseClient)
    await joinSpace(' ab3-k9x ')
    expect(rpc).toHaveBeenCalledWith('join_space', { input_code: 'AB3K9X' })
  })

  it('maps database errors to friendly messages', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: null,
      error: { message: 'Invite code not found or expired' },
    })
    vi.mocked(getSupabase).mockReturnValue({ rpc } as unknown as SupabaseClient)
    await expect(joinSpace('nope12')).rejects.toThrow(/expired|fresh/i)
  })
})

describe('rotateInviteCode', () => {
  const rotatedSpace = {
    id: 'space-9',
    name: 'Our Space',
    invite_code: 'XYZ789',
    invite_expires_at: new Date(Date.now() + 86_400_000).toISOString(),
    anniversary_date: null,
    next_meetup_at: null,
  }

  it('calls the rpc with a fresh code and returns the space', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: rotatedSpace, error: null })
    vi.mocked(getSupabase).mockReturnValue({ rpc } as unknown as SupabaseClient)

    const space = await rotateInviteCode()

    expect(space.invite_code).toBe('XYZ789')
    expect(rpc).toHaveBeenCalledWith('rotate_invite_code', {
      input_code: expect.stringMatching(/^[A-Z2-9]{6}$/),
    })
  })

  it('retries invite code collisions', async () => {
    const rpc = vi
      .fn()
      .mockResolvedValueOnce({ data: null, error: { message: 'duplicate key', code: '23505' } })
      .mockResolvedValueOnce({ data: rotatedSpace, error: null })
    vi.mocked(getSupabase).mockReturnValue({ rpc } as unknown as SupabaseClient)

    await rotateInviteCode()

    expect(rpc).toHaveBeenCalledTimes(2)
  })
})

describe('mapJoinError', () => {
  it('maps each known database case', () => {
    expect(mapJoinError('Invite code not found or expired')).toMatch(/expired/i)
    expect(mapJoinError('This space is already full')).toMatch(/full/i)
    expect(mapJoinError('not found')).toMatch(/couldn't find/i)
    expect(mapJoinError('mystery')).toBe('mystery')
  })
})

describe('updateSpaceDates', () => {
  it('updates the space scoped by id', async () => {
    const update = vi.fn().mockReturnThis()
    const eq = vi.fn().mockResolvedValue({ error: null })
    vi.mocked(getSupabase).mockReturnValue({
      from: () => ({ update, eq }),
    } as unknown as SupabaseClient)

    await updateSpaceDates('space-1', { anniversary_date: '2020-06-01', next_meetup_at: null })

    expect(update).toHaveBeenCalledWith({ anniversary_date: '2020-06-01', next_meetup_at: null })
    expect(eq).toHaveBeenCalledWith('id', 'space-1')
  })

  it('surfaces database errors', async () => {
    const update = vi.fn().mockReturnThis()
    const eq = vi.fn().mockResolvedValue({ error: { message: 'nope' } })
    vi.mocked(getSupabase).mockReturnValue({
      from: () => ({ update, eq }),
    } as unknown as SupabaseClient)

    await expect(
      updateSpaceDates('space-1', { anniversary_date: null, next_meetup_at: null }),
    ).rejects.toThrow('nope')
  })
})
