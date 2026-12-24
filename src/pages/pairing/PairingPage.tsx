import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { useSession } from '../../lib/session'
import { useMySpace } from '../../lib/useMySpace'
import { CreateSpacePage } from './CreateSpacePage'
import { JoinSpacePage } from './JoinSpacePage'

type PairingMode = 'create' | 'join'

const modeOptions = [
  { value: 'create', label: 'Create' },
  { value: 'join', label: 'Join' },
] as const

export function PairingPage() {
  const { user } = useSession()
  const { space, loading, refresh } = useMySpace(user)
  const [mode, setMode] = useState<PairingMode>('create')

  if (loading) {
    return (
      <main className="grid min-h-dvh place-items-center bg-bg text-sm text-ink-soft">
        checking your space…
      </main>
    )
  }

  // Already paired? No reason to stay here.
  if (space) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-6 text-ink">
      <div className="flex w-full max-w-sm flex-col gap-5">
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary text-xl text-on-primary">
            🔑
          </span>
          <h1 className="text-lg font-bold">foe-key</h1>
          <p className="text-xs text-ink-soft">pair up to open your little home</p>
        </div>
        <SegmentedControl
          options={modeOptions}
          value={mode}
          onChange={setMode}
          aria-label="Create or join a space"
        />
        {mode === 'create' ? <CreateSpacePage onPartnerJoined={refresh} /> : <JoinSpacePage />}
      </div>
    </main>
  )
}
