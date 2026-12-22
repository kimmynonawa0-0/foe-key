import type { Session, User } from '@supabase/supabase-js'
import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getSupabase, isSupabaseConfigured } from './supabase'

type SessionState = {
  user: User | null
  loading: boolean
}

const SessionContext = createContext<SessionState>({ user: null, loading: true })

/** Tracks the Supabase auth session for the whole app. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Without Supabase credentials there is no session to track; resolve
    // immediately so guards can send users to the setup/auth screen.
    if (!isSupabaseConfigured) {
      setUser(null)
      setLoading(false)
      return
    }

    const supabase = getSupabase()

    supabase.auth
      .getSession()
      .then(({ data }: { data: { session: Session | null } }) => {
        setUser(data.session?.user ?? null)
      })
      .catch(() => {
        setUser(null)
      })
      .finally(() => {
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(() => ({ user, loading }), [user, loading])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionState {
  return useContext(SessionContext)
}
