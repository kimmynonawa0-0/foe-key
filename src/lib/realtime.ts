import type { RealtimeChannel } from '@supabase/supabase-js'
import { getSupabase } from './supabase'

/**
 * Subscribes to INSERTs on space_members for one space and calls onJoined with
 * the new member's user id. RLS limits events to members of that space.
 * Returns an unsubscribe function.
 */
export function watchSpaceJoin(spaceId: string, onJoined: (userId: string) => void): () => void {
  const supabase = getSupabase()

  const channel: RealtimeChannel = supabase
    .channel(`space-join:${spaceId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'space_members',
        filter: `space_id=eq.${spaceId}`,
      },
      (payload) => {
        const row = payload.new as { user_id?: string } | null
        if (row?.user_id) onJoined(row.user_id)
      },
    )
    .subscribe()

  return () => {
    void supabase.removeChannel(channel)
  }
}
