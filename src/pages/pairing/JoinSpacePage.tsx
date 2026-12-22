import { HeartHandshake } from 'lucide-react'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { normalizeInviteCode } from '../../lib/invite'
import { joinSpace } from '../../lib/spaces'

export function JoinSpacePage() {
  const [code, setCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [joined, setJoined] = useState(false)

  async function handleJoin() {
    if (code.length < 6) {
      setError('Invite codes are 6 characters.')
      return
    }
    setJoining(true)
    setError(null)
    try {
      await joinSpace(code)
      setJoined(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join. Please try again.')
    } finally {
      setJoining(false)
    }
  }

  // Joined! The home gate will pick up the new membership on arrival.
  if (joined) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold">Join with a code</h1>
      <p className="text-sm text-ink-soft">Paste or type the invite code your partner sent you.</p>
      <input
        value={code}
        onChange={(e) => setCode(normalizeInviteCode(e.target.value).slice(0, 6))}
        autoCapitalize="characters"
        autoCorrect="off"
        placeholder="AB3CDK"
        aria-label="Invite code"
        className="rounded-2xl border border-line bg-bg px-4 py-3 text-center text-2xl font-bold tracking-[0.2em] text-ink outline-none focus:border-primary"
      />
      {error ? (
        <p role="alert" className="rounded-2xl bg-primary-soft px-4 py-2 text-sm text-ink">
          {error}
        </p>
      ) : null}
      <Button loading={joining} onClick={() => void handleJoin()}>
        <HeartHandshake className="size-4" aria-hidden />
        Join our space
      </Button>
    </div>
  )
}
