import { CalendarHeart } from 'lucide-react'

export function TopBar() {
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
            next hug: soon™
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
