import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '../lib/session'

/** Blocks the shell until a session exists; sends signed-out users to /auth. */
export function RequireAuth() {
  const { user, loading } = useSession()

  if (loading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg text-sm text-ink-soft">
        opening the front door…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  return <Outlet />
}
