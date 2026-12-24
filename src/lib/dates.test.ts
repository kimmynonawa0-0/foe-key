import { describe, expect, it } from 'vitest'
import {
  daysUntil,
  formatRelativeTime,
  formatTimeLeft,
  fromDateInputValue,
  fromDateTimeLocalInput,
  toDateInputValue,
  toDateTimeLocalValue,
} from './dates'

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

describe('formatTimeLeft', () => {
  it('labels past, blank, and invalid values', () => {
    expect(formatTimeLeft(null)).toBeNull()
    expect(formatTimeLeft(undefined)).toBeNull()
    expect(formatTimeLeft('garbage')).toBeNull()
    expect(formatTimeLeft(new Date(Date.now() - 1000).toISOString())).toBe('expired')
  })

  it('formats days, hours, and minutes', () => {
    expect(formatTimeLeft(new Date(Date.now() + 26 * 3_600_000 + 30_000).toISOString())).toBe(
      '1d 2h',
    )
    expect(formatTimeLeft(new Date(Date.now() + 95 * 60_000 + 30_000).toISOString())).toBe('1h 35m')
    expect(formatTimeLeft(new Date(Date.now() + 5 * 60_000 + 30_000).toISOString())).toBe('5m')
  })
})

describe('input value helpers', () => {
  it('round-trips a local date to yyyy-mm-dd', () => {
    const iso = new Date(2020, 5, 1).toISOString()
    expect(toDateInputValue(iso)).toBe('2020-06-01')
    expect(toDateInputValue(null)).toBe('')
    expect(toDateInputValue('garbage')).toBe('')
  })

  it('formats datetime-local values with minutes', () => {
    const iso = new Date(2026, 11, 31, 18, 5).toISOString()
    expect(toDateTimeLocalValue(iso)).toBe('2026-12-31T18:05')
    expect(toDateTimeLocalValue(null)).toBe('')
  })

  it('validates date input values', () => {
    expect(fromDateInputValue('2020-06-01')).toBe('2020-06-01')
    expect(fromDateInputValue('')).toBeNull()
    expect(fromDateInputValue('20-6-1')).toBeNull()
  })

  it('converts datetime-local values to ISO', () => {
    expect(fromDateTimeLocalInput('')).toBeNull()
    const iso = fromDateTimeLocalInput('2026-12-31T18:05')
    expect(iso).toBe(new Date('2026-12-31T18:05').toISOString())
    expect(fromDateTimeLocalInput('not-a-date')).toBeNull()
  })
})
