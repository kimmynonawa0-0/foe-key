import { describe, expect, it } from 'vitest'
import { daysUntil, formatRelativeTime } from './dates'

describe('daysUntil', () => {
  it('counts whole days to a future date', () => {
    const inThreeDays = new Date(Date.now() + 3 * 86_400_000 + 1000).toISOString()
    expect(daysUntil(inThreeDays)).toBe(3)
  })

  it('returns zero or negative for today and past dates', () => {
    expect(daysUntil(new Date().toISOString())).toBeLessThanOrEqual(0)
  })

  it('returns null when unset or invalid', () => {
    expect(daysUntil(null)).toBeNull()
    expect(daysUntil('not-a-date')).toBeNull()
  })
})

describe('formatRelativeTime', () => {
  it('formats minutes, hours, and days', () => {
    const now = Date.now()
    expect(formatRelativeTime(now)).toBe('just now')
    expect(formatRelativeTime(now - 5 * 60_000)).toBe('5m ago')
    expect(formatRelativeTime(now - 3 * 3_600_000)).toBe('3h ago')
    expect(formatRelativeTime(now - 2 * 86_400_000)).toBe('2d ago')
  })
})
