import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '../lib/session'
import { useMySpace } from '../lib/useMySpace'

/** Keeps the shell for paired users; everyone else goes to /pairing. */
export function RequireSpace() {
  const { user, loading: sessionLoading } = useSession()
  const { space, loading: spaceLoading } = useMySpace(user)

  if (sessionLoading || spaceLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg text-sm text-ink-soft">
        looking for your space…
      </div>
    )
  }

  if (!space) {
    return <Navigate to="/pairing" replace />
  }

  return <Outlet />
}
