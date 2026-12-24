import { useState } from 'react'
import { Button } from './ui/Button'
import { AVATAR_EMOJIS, updateProfile, validateProfileUpdate } from '../lib/profile'

type ProfileEditorProps = {
  userId: string | null
  displayName: string
  avatarEmoji: string
  onSaved?: () => void
}

const inputClass =
  'rounded-2xl border border-line bg-bg px-4 py-2.5 text-sm font-normal text-ink outline-none focus:border-primary'

/** Edit your display name and avatar emoji; saved values flow out via onSaved. */
export function ProfileEditor({ userId, displayName, avatarEmoji, onSaved }: ProfileEditorProps) {
  const [name, setName] = useState(displayName)
  const [emoji, setEmoji] = useState(avatarEmoji)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    if (!userId) return

    const validation = validateProfileUpdate({ display_name: name, avatar_emoji: emoji })
    if (validation) {
      setError(validation)
      return
    }

    setSaving(true)
    setError(null)
    try {
      await updateProfile(userId, { display_name: name, avatar_emoji: emoji })
      setSaved(true)
      onSaved?.()
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Your name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="what your person calls you"
          className={inputClass}
        />
      </label>

      <fieldset className="flex flex-col gap-1.5 text-sm font-medium">
        <legend>Your avatar</legend>
        <div className="flex flex-wrap gap-1.5">
          {AVATAR_EMOJIS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === emoji}
              onClick={() => setEmoji(option)}
              className={`grid size-9 place-items-center rounded-full text-lg transition ${
                option === emoji ? 'bg-primary text-on-primary' : 'bg-bg'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </fieldset>

      {error ? (
        <p role="alert" className="rounded-2xl bg-primary-soft px-4 py-2 text-sm text-ink">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button size="sm" loading={saving} disabled={!userId} onClick={() => void handleSave()}>
          Save profile
        </Button>
        {saved ? <span className="text-xs font-medium text-sage">Saved! ✓</span> : null}
      </div>
    </div>
  )
}
