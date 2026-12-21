import type { LucideIcon } from 'lucide-react'

type RoomCardProps = {
  icon: LucideIcon
  title: string
  description: string
  accent?: string
  soon?: boolean
}

export function RoomCard({
  icon: Icon,
  title,
  description,
  accent = 'bg-surface',
  soon = false,
}: RoomCardProps) {
  return (
    <button
      type="button"
      disabled={soon}
      className={`flex flex-col gap-2 rounded-card p-4 text-left shadow-sm transition active:scale-[0.98] ${accent} ${
        soon ? 'opacity-50' : ''
      }`}
    >
      <span className="grid size-10 place-items-center rounded-2xl bg-bg">
        <Icon className="size-5 text-primary" aria-hidden />
      </span>
      <span className="font-semibold">{title}</span>
      <span className="text-xs text-ink-soft">{description}</span>
      {soon && (
        <span className="text-[10px] uppercase tracking-wide text-ink-soft">coming soon</span>
      )}
    </button>
  )
}
