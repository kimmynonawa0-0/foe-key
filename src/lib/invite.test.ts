import { describe, expect, it } from 'vitest'
import { generateInviteCode, normalizeInviteCode } from './invite'

describe('generateInviteCode', () => {
  it('produces 6-character codes from the unambiguous alphabet', () => {
    for (let i = 0; i < 50; i += 1) {
      const code = generateInviteCode()
      expect(code).toHaveLength(6)
      expect(code).toMatch(/^[A-Z2-9]+$/)
      expect(code).not.toMatch(/[ILO01]/)
    }
  })
})

describe('normalizeInviteCode', () => {
  it('trims, uppercases, and strips separators', () => {
    expect(normalizeInviteCode(' ab3-k9x ')).toBe('AB3K9X')
  })

  it('drops non-alphanumeric characters', () => {
    expect(normalizeInviteCode('oh!@#yeah')).toBe('OHYEAH')
  })
})
