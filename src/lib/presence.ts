import type { RealtimePresenceState } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { getSupabase } from './supabase'

export type PresenceInfo = {
  user_id: string
  room: string
  online_at: number
}

export type PartnerPresence = {
  online: boolean
  room: string | null
  lastSeen: number | null
}

/** Derives the partner's presence from a Realtime presence state payload. */
export function derivePartnerPresence(
  state: RealtimePresenceState,
  currentUserId: string,
): PartnerPresence {
  let partner: PresenceInfo | null = null

  for (const presences of Object.values(state)) {
    for (const raw of presences) {
      const info = raw as unknown as PresenceInfo
      if (!info.user_id || info.user_id === currentUserId) continue
      if (!partner || info.online_at > partner.online_at) {
        partner = info
      }
    }
  }

  return {
    online: partner !== null,
    room: partner?.room ?? null,
    lastSeen: partner?.online_at ?? null,
  }
}

/** Tracks this user on the space's presence channel and reports the partner. */
export function usePresence(
  spaceId: string | null,
  userId: string | null,
  room: string,
): PartnerPresence {
  const [partner, setPartner] = useState<PartnerPresence>({
    online: false,
    room: null,
    lastSeen: null,
  })

  useEffect(() => {
    if (!spaceId || !userId) return

    const supabase = getSupabase()
    const channel = supabase.channel(`presence:space:${spaceId}`, {
      config: { presence: { key: userId } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        setPartner(derivePartnerPresence(channel.presenceState(), userId))
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          void channel.track({ user_id: userId, room, online_at: Date.now() })
        }
      })

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [spaceId, userId, room])

  return partner
}
