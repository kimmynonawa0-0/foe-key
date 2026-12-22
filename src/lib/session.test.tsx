import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { SessionProvider, useSession } from './session'

vi.mock('./supabase', () => ({
  isSupabaseConfigured: false,
  getSupabase: vi.fn(),
}))

function wrapper({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>
}

describe('SessionProvider', () => {
  it('resolves to signed-out and not loading when Supabase is not configured', async () => {
    const { result } = renderHook(() => useSession(), { wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toBeNull()
  })
})
