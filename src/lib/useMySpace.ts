import type { User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { isSupabaseConfigured } from './supabase'
import { fetchMySpace, type MySpace } from './spaces'

export type MySpaceState = {
  space: MySpace | null
  loading: boolean
  error: string | null
}

/** Loads the signed-in user's paired space; a null space means "needs pairing". */
export function useMySpace(user: User | null): MySpaceState {
  const [state, setState] = useState<MySpaceState>({ space: null, loading: true, error: null })

  useEffect(() => {
    let cancelled = false

    if (!user || !isSupabaseConfigured) {
      setState({ space: null, loading: false, error: null })
      return
    }

    setState((prev) => ({ ...prev, loading: true }))
    fetchMySpace(user)
      .then((space) => {
        if (!cancelled) setState({ space, loading: false, error: null })
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            space: null,
            loading: false,
            error: err instanceof Error ? err.message : 'Could not load your space.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [user])

  return state
}
