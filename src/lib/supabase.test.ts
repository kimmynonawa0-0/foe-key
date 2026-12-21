import { describe, expect, it } from 'vitest'
import { getSupabase, isSupabaseConfigured } from './supabase'

describe('supabase client', () => {
  it('reports configuration from env vars', () => {
    const hasEnv = Boolean(
      import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY,
    )
    expect(isSupabaseConfigured).toBe(hasEnv)
  })

  it('throws a helpful error when not configured', () => {
    if (isSupabaseConfigured) return // configured environments are covered by manual checks
    expect(() => getSupabase()).toThrow(/not configured/i)
  })
})
