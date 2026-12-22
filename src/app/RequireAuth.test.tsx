import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { useSession } from '../lib/session'
import { RequireAuth } from './RequireAuth'

vi.mock('../lib/session', () => ({ useSession: vi.fn() }))

function renderGuard() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/auth" element={<div>auth page</div>} />
        <Route element={<RequireAuth />}>
          <Route path="/" element={<div>home page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('RequireAuth', () => {
  it('shows a loading state while the session resolves', () => {
    vi.mocked(useSession).mockReturnValue({ user: null, loading: true })
    renderGuard()
    expect(screen.getByText(/front door/i)).toBeInTheDocument()
  })

  it('redirects signed-out users to /auth', () => {
    vi.mocked(useSession).mockReturnValue({ user: null, loading: false })
    renderGuard()
    expect(screen.getByText('auth page')).toBeInTheDocument()
  })

  it('renders child routes for signed-in users', () => {
    vi.mocked(useSession).mockReturnValue({
      user: { id: 'user-1', email: 'me@example.com' } as unknown as User,
      loading: false,
    })
    renderGuard()
    expect(screen.getByText('home page')).toBeInTheDocument()
  })
})
