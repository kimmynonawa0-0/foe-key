import { Navigate, Outlet } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { useSession } from '../lib/session'
import { useMySpace } from '../lib/useMySpace'

/** Keeps the shell for paired users; everyone else goes to /pairing. */
export function RequireSpace() {
  const { user, loading: sessionLoading } = useSession()
  const { space, loading: spaceLoading, error, refresh } = useMySpace(user)

  if (sessionLoading || spaceLoading) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg text-sm text-ink-soft">
        looking for your space…
      </div>
    )
  }

  // A failed read should never silently bounce the user to pairing — show it.
  if (error) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg px-6 text-ink">
        <div className="flex max-w-sm flex-col items-center gap-3 rounded-card bg-surface p-6 text-center shadow-sm">
          <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-2xl">
            🔍
          </span>
          <h1 className="text-lg font-bold">Couldn't load your space</h1>
          <p className="text-sm text-ink-soft">{error}</p>
          <Button size="sm" onClick={refresh}>
            Try again
          </Button>
        </div>
      </div>
    )
  }

  if (!space) {
    return <Navigate to="/pairing" replace />
  }

  return <Outlet />
}
