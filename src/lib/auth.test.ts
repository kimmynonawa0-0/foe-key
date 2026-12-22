import { describe, expect, it } from 'vitest'
import { mapAuthError, validateAuthForm } from './auth'

describe('validateAuthForm', () => {
  it('requires an email', () => {
    expect(validateAuthForm('', 'password1')).toMatch(/email/i)
  })

  it('rejects malformed emails', () => {
    expect(validateAuthForm('a@b', 'password1')).toMatch(/looks off/i)
  })

  it('requires 6+ character passwords', () => {
    expect(validateAuthForm('a@b.com', '123')).toMatch(/6 characters/i)
  })

  it('accepts valid input', () => {
    expect(validateAuthForm('a@b.com', '123456')).toBeNull()
  })
})

describe('mapAuthError', () => {
  it('maps invalid credentials to a friendly message', () => {
    expect(mapAuthError('Invalid login credentials')).toMatch(/match/i)
  })

  it('maps email confirmation requirement', () => {
    expect(mapAuthError('Email not confirmed')).toMatch(/inbox/i)
  })

  it('passes unknown messages through', () => {
    expect(mapAuthError('weird failure')).toBe('weird failure')
  })
})
