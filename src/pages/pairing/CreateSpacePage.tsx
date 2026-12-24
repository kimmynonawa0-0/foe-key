import { KeyRound, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { watchSpaceJoin } from '../../lib/realtime'
import { useSession } from '../../lib/session'
import { isSupabaseConfigured } from '../../lib/supabase'
import { createSpace, type SpaceRecord } from '../../lib/spaces'

function formatCode(code: string): string {
  return `${code.slice(0, 3)} ${code.slice(3)}`
}

type CreateSpacePageProps = {
  /** Called once the partner joins, so the pairing gate can route home. */
  onPartnerJoined?: () => void
}

export function CreateSpacePage({ onPartnerJoined }: CreateSpacePageProps) {
  const { user } = useSession()
  const [space, setSpace] = useState<SpaceRecord | null>(null)
  const [creating, setCreating] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [partnerJoined, setPartnerJoined] = useState(false)

  async function handleCreate() {
    setCreating(true)
    setError(null)
    try {
      setSpace(await createSpace())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the space. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  async function handleCopy(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      setError('Copy failed — long-press the code and copy it manually.')
    }
  }

  // Listen for the partner's membership row the moment it lands.
  useEffect(() => {
    if (!space || partnerJoined || !isSupabaseConfigured) return
    const unsubscribe = watchSpaceJoin(space.id, (joinedUserId) => {
      if (user && joinedUserId === user.id) return
      setPartnerJoined(true)
    })
    return unsubscribe
  }, [space, partnerJoined, user])

  // Let the celebration breathe for a beat before routing home.
  useEffect(() => {
    if (!partnerJoined || !onPartnerJoined) return
    const timer = setTimeout(() => onPartnerJoined(), 1200)
    return () => clearTimeout(timer)
  }, [partnerJoined, onPartnerJoined])

  if (!space) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-lg font-bold">Create our space</h1>
        <p className="text-sm text-ink-soft">
          You'll get a short invite code. Send it to your partner — it's valid for 24 hours.
        </p>
        {error ? (
          <p role="alert" className="rounded-2xl bg-primary-soft px-4 py-2 text-sm text-ink">
            {error}
          </p>
        ) : null}
        <Button loading={creating} disabled={!user} onClick={() => void handleCreate()}>
          <KeyRound className="size-4" aria-hidden />
          Create our space
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-bold">Our space is ready 🎉</h1>
      <p className="text-sm text-ink-soft">Send this code to your partner:</p>
      <div className="flex flex-col items-center gap-2 rounded-card bg-gradient-to-br from-butter to-blush p-6 text-center">
        <p className="text-4xl font-bold tracking-[0.2em] text-ink">
          {formatCode(space.invite_code)}
        </p>
        <p className="text-xs text-ink-soft">valid for 24 hours</p>
      </div>
      <Button variant="soft" onClick={() => void handleCopy(space.invite_code)}>
        <Copy className="size-4" aria-hidden />
        {copied ? 'Copied!' : 'Copy code'}
      </Button>
      {partnerJoined ? (
        <p className="rounded-card bg-sage p-4 text-center text-sm font-semibold text-ink">
          They're in! Opening your home… 💞
        </p>
      ) : (
        <p className="text-sm text-ink-soft">
          Waiting for your partner to join… The home screen lights up as soon as they're in. 💞
        </p>
      )}
      {error ? (
        <p role="alert" className="rounded-2xl bg-primary-soft px-4 py-2 text-sm text-ink">
          {error}
        </p>
      ) : null}
    </div>
  )
}
