import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { watchSpaceJoin } from './realtime'
import { getSupabase } from './supabase'

vi.mock('./supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: vi.fn(),
}))

describe('watchSpaceJoin', () => {
  it('notifies on member inserts and removes the channel on stop', () => {
    const handlers: Record<string, (payload: unknown) => void> = {}
    const channel = {
      on: vi.fn((event: string, _config: unknown, callback: (payload: unknown) => void) => {
        handlers[event] = callback
        return channel
      }),
      subscribe: vi.fn(() => channel),
    }
    const channelFactory = vi.fn(() => channel)
    const removeChannel = vi.fn()
    vi.mocked(getSupabase).mockReturnValue({
      channel: channelFactory,
      removeChannel,
    } as unknown as SupabaseClient)

    const onJoined = vi.fn()
    const stop = watchSpaceJoin('space-1', onJoined)

    expect(channelFactory).toHaveBeenCalledWith('space-join:space-1')

    handlers['postgres_changes']({ new: { space_id: 'space-1', user_id: 'user-2' } })
    expect(onJoined).toHaveBeenCalledWith('user-2')

    handlers['postgres_changes']({ new: null })
    handlers['postgres_changes']({ new: {} })
    expect(onJoined).toHaveBeenCalledTimes(1)

    stop()
    expect(removeChannel).toHaveBeenCalledWith(channel)
  })
})
