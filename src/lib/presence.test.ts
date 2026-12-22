import type { RealtimePresenceState } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'
import { derivePartnerPresence } from './presence'

function stateOf(entries: Record<string, { user_id: string; room: string; online_at: number }[]>) {
  return entries as unknown as RealtimePresenceState
}

describe('derivePartnerPresence', () => {
  it('ignores the current user and picks the partner', () => {
    const state = stateOf({
      'user-1': [{ user_id: 'user-1', room: 'home', online_at: 100 }],
      'user-2': [{ user_id: 'user-2', room: 'photobooth', online_at: 200 }],
    })
    expect(derivePartnerPresence(state, 'user-1')).toEqual({
      online: true,
      room: 'photobooth',
      lastSeen: 200,
    })
  })

  it('returns offline for an empty state', () => {
    expect(derivePartnerPresence(stateOf({}), 'user-1')).toEqual({
      online: false,
      room: null,
      lastSeen: null,
    })
  })

  it('keeps the freshest presence when a key holds multiple entries', () => {
    const state = stateOf({
      shared: [
        { user_id: 'user-2', room: 'home', online_at: 100 },
        { user_id: 'user-2', room: 'walkie', online_at: 300 },
      ],
    })
    const partner = derivePartnerPresence(state, 'user-1')
    expect(partner.room).toBe('walkie')
    expect(partner.lastSeen).toBe(300)
  })

  it('reports offline when only the current user is present', () => {
    const state = stateOf({ 'user-1': [{ user_id: 'user-1', room: 'home', online_at: 50 }] })
    expect(derivePartnerPresence(state, 'user-1').online).toBe(false)
  })
})
