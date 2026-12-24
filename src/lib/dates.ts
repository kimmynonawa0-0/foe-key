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

/** Formats an ISO timestamp as a yyyy-mm-dd value for <input type="date">. */
export function toDateInputValue(isoDate: string | null): string {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (value: number) => `${value}`.padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Formats an ISO timestamp as a value for <input type="datetime-local">. */
export function toDateTimeLocalValue(isoDate: string | null): string {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (value: number) => `${value}`.padStart(2, '0')
  const datePart = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  const timePart = `${pad(date.getHours())}:${pad(date.getMinutes())}`
  return `${datePart}T${timePart}`
}

/** Validates a yyyy-mm-dd input value for a Postgres date column. */
export function fromDateInputValue(value: string): string | null {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

/** Converts a datetime-local input value into an ISO timestamp (null when blank). */
export function fromDateTimeLocalInput(value: string): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** Compact remaining-time label for invite expiry ("1d 2h", "5m", "expired"). */
export function formatTimeLeft(isoDate: string | null | undefined): string | null {
  if (!isoDate) return null
  const ms = new Date(isoDate).getTime() - Date.now()
  if (Number.isNaN(ms)) return null
  if (ms <= 0) return 'expired'
  const minutes = Math.max(1, Math.floor(ms / 60_000))
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`
  return `${minutes}m`
}
