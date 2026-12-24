import { useState } from 'react'
import { Button } from './ui/Button'
import {
  fromDateInputValue,
  fromDateTimeLocalInput,
  toDateInputValue,
  toDateTimeLocalValue,
} from '../lib/dates'
import { updateSpaceDates } from '../lib/spaces'

type DatesEditorProps = {
  spaceId: string | null
  anniversaryDate: string | null
  nextMeetupAt: string | null
  onSaved?: () => void
}

const inputClass =
  'rounded-2xl border border-line bg-bg px-4 py-2.5 text-sm font-normal text-ink outline-none focus:border-primary'

/** Edits the couple's anniversary and next-meetup dates. */
export function DatesEditor({ spaceId, anniversaryDate, nextMeetupAt, onSaved }: DatesEditorProps) {
  const [anniversary, setAnniversary] = useState(toDateInputValue(anniversaryDate))
  const [nextMeetup, setNextMeetup] = useState(toDateTimeLocalValue(nextMeetupAt))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    if (!spaceId) return

    const anniversaryValue = fromDateInputValue(anniversary)
    if (anniversary && !anniversaryValue) {
      setError('That anniversary date looks off — mind checking it?')
      return
    }

    setSaving(true)
    setError(null)
    try {
      await updateSpaceDates(spaceId, {
        anniversary_date: anniversaryValue,
        next_meetup_at: fromDateTimeLocalInput(nextMeetup),
      })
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
        Anniversary
        <input
          type="date"
          value={anniversary}
          onChange={(e) => setAnniversary(e.target.value)}
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Next meetup
        <input
          type="datetime-local"
          value={nextMeetup}
          onChange={(e) => setNextMeetup(e.target.value)}
          className={inputClass}
        />
      </label>

      {error ? (
        <p role="alert" className="rounded-2xl bg-primary-soft px-4 py-2 text-sm text-ink">
          {error}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button size="sm" loading={saving} disabled={!spaceId} onClick={() => void handleSave()}>
          Save dates
        </Button>
        {saved ? <span className="text-xs font-medium text-sage">Saved! ✓</span> : null}
      </div>
      <p className="text-xs text-ink-soft">The countdown on Home updates once you save.</p>
    </div>
  )
}
