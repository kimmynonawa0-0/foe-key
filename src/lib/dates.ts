/** Whole days from now until an ISO date (floor); null when unset or invalid. */
export function daysUntil(isoDate: string | null): number | null {
  if (!isoDate) return null
  const target = new Date(isoDate).getTime()
  if (Number.isNaN(target)) return null
  return Math.floor((target - Date.now()) / 86_400_000)
}

/** Compact relative time for "last seen" labels. */
export function formatRelativeTime(timestamp: number): string {
  const seconds = Math.max(1, Math.floor((Date.now() - timestamp) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}
