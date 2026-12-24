import { useState } from 'react'
import { DatesEditor } from '../components/DatesEditor'
import { ProfileEditor } from '../components/ProfileEditor'
import { Button } from '../components/ui/Button'
import { SegmentedControl } from '../components/ui/SegmentedControl'
import { useSession } from '../lib/session'
import { getSupabase, isSupabaseConfigured } from '../lib/supabase'
import { useMySpace } from '../lib/useMySpace'
import { useTheme, type ThemeChoice } from '../lib/theme'

const choices: { value: ThemeChoice; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'night', label: 'Night' },
  { value: 'auto', label: 'Auto' },
]

export function UsPage() {
  const { choice, setChoice } = useTheme()
  const { user } = useSession()
  const { space, refresh } = useMySpace(user)
  const [signingOut, setSigningOut] = useState(false)

  const me = space?.members.find((member) => member.user_id === user?.id) ?? null
  const partner = space?.members.find((member) => member.user_id !== user?.id) ?? null

  async function handleSignOut() {
    if (!isSupabaseConfigured) return
    setSigningOut(true)
    try {
      // The session provider reacts by routing back to /auth.
      await getSupabase().auth.signOut()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-bold">Us</h1>

      <section className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-sm">
        <span className="flex -space-x-2">
          <span className="grid size-10 place-items-center rounded-full border-2 border-surface bg-blush">
            {me?.avatar_emoji ?? '🐱'}
          </span>
          <span className="grid size-10 place-items-center rounded-full border-2 border-surface bg-butter">
            {partner?.avatar_emoji ?? '🐻'}
          </span>
        </span>
        <div>
          <p className="font-semibold">{partner?.display_name || 'You two'}</p>
          <p className="text-xs text-ink-soft">
            {space?.space.anniversary_date
              ? `together since ${space.space.anniversary_date}`
              : 'Together since — set after pairing'}
          </p>
        </div>
      </section>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="mb-2 text-sm font-semibold">Your profile</p>
        <ProfileEditor
          userId={user?.id ?? null}
          displayName={me?.display_name ?? ''}
          avatarEmoji={me?.avatar_emoji ?? '🐱'}
          onSaved={refresh}
        />
      </section>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="mb-2 text-sm font-semibold">Account</p>
        {isSupabaseConfigured ? (
          <div className="flex items-center justify-between gap-3">
            <p className="truncate text-sm text-ink-soft">{user?.email ?? 'not signed in'}</p>
            <Button variant="soft" size="sm" loading={signingOut} onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        ) : (
          <p className="text-sm text-ink-soft">
            Supabase is not configured yet — copy .env.example to .env.local to enable accounts.
          </p>
        )}
      </section>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="mb-2 text-sm font-semibold">Theme</p>
        <SegmentedControl
          options={choices}
          value={choice}
          onChange={setChoice}
          aria-label="Theme"
        />
      </section>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="mb-2 text-sm font-semibold">Our dates</p>
        <DatesEditor
          spaceId={space?.space.id ?? null}
          anniversaryDate={space?.space.anniversary_date ?? null}
          nextMeetupAt={space?.space.next_meetup_at ?? null}
          onSaved={refresh}
        />
      </section>
    </div>
  )
}
