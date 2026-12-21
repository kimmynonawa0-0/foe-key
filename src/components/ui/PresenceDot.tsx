import type { ReactNode } from 'react'

type Presence = 'online' | 'away' | 'offline'

const dotColors: Record<Presence, string> = {
  online: 'bg-sage',
  away: 'bg-butter',
  offline: 'bg-line',
}

export function PresenceDot({
  presence = 'offline',
  label,
}: {
  presence?: Presence
  label?: ReactNode
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
      <span className={`relative flex size-2.5 rounded-full ${dotColors[presence]}`}>
        {presence === 'online' && (
          <span
            className="absolute inline-flex size-full animate-ping rounded-full bg-sage opacity-60"
            aria-hidden
          />
        )}
      </span>
      {label}
    </span>
  )
}
