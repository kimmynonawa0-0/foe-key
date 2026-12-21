import type { LucideIcon } from 'lucide-react'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  hint?: string
}

export function EmptyState({ icon: Icon, title, hint }: EmptyStateProps) {
  return (
    <div className="rounded-card border border-dashed border-line bg-surface p-10 text-center">
      <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-bg">
        <Icon className="size-6 text-primary" aria-hidden />
      </span>
      <p className="font-semibold">{title}</p>
      {hint && <p className="mt-1 text-sm text-ink-soft">{hint}</p>}
    </div>
  )
}
