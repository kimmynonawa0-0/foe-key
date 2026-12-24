import { CalendarHeart } from 'lucide-react'
import { daysUntil } from '../../lib/dates'
import { useSession } from '../../lib/session'
import { useMySpace } from '../../lib/useMySpace'

function meetupLabel(nextMeetupAt: string | null): string {
  const days = daysUntil(nextMeetupAt)
  if (days === null) return 'plan the next hug ✈️'
  if (days <= 0) return 'next hug: today! 🎉'
  return `next hug: in ${days} ${days === 1 ? 'day' : 'days'}`
}

export function TopBar() {
  const { user } = useSession()
  const { space } = useMySpace(user)

  return (
    <header className="mx-auto w-full max-w-md px-4 pt-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-2xl bg-primary text-on-primary">
            🔑
          </span>
          <div>
            <p className="text-sm font-bold leading-tight">foe-key</p>
            <p className="text-[11px] leading-tight text-ink-soft">our little home</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-xs text-ink-soft shadow-sm">
            <CalendarHeart className="size-3.5 text-primary" aria-hidden />
            {meetupLabel(space?.space.next_meetup_at ?? null)}
          </span>
          <span className="flex -space-x-2">
            <span className="grid size-8 place-items-center rounded-full border-2 border-bg bg-blush">
              🐱
            </span>
            <span className="grid size-8 place-items-center rounded-full border-2 border-bg bg-butter">
              🐻
            </span>
          </span>
        </div>
      </div>
    </header>
  )
}
