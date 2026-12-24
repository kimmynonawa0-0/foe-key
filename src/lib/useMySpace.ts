import type { User } from '@supabase/supabase-js'
import { useCallback, useEffect, useState } from 'react'
import { isSupabaseConfigured } from './supabase'
import { fetchMySpace, type MySpace } from './spaces'

export type MySpaceState = {
  space: MySpace | null
  loading: boolean
  error: string | null
  /** Re-runs the fetch so edits and joins show up without a full reload. */
  refresh: () => void
}

/** Loads the signed-in user's paired space; a null space means "needs pairing". */
export function useMySpace(user: User | null): MySpaceState {
  const [state, setState] = useState<MySpaceState>({
    space: null,
    loading: true,
    error: null,
    refresh: () => {},
  })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false

    if (!user || !isSupabaseConfigured) {
      setState((prev) => ({ ...prev, space: null, loading: false, error: null }))
      return
    }

    setState((prev) => ({ ...prev, loading: true }))
    fetchMySpace(user)
      .then((space) => {
        if (!cancelled) setState((prev) => ({ ...prev, space, loading: false, error: null }))
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState((prev) => ({
            ...prev,
            space: null,
            loading: false,
            error: err instanceof Error ? err.message : 'Could not load your space.',
          }))
        }
      })

    return () => {
      cancelled = true
    }
  }, [user, tick])

  const refresh = useCallback(() => setTick((value) => value + 1), [])

  return { ...state, refresh }
}
