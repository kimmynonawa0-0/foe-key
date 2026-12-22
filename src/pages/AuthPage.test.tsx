import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthPage } from './AuthPage'

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: () => ({
    auth: {
      signInWithPassword: vi
        .fn()
        .mockResolvedValue({ error: { message: 'Invalid login credentials' } }),
      signUp: vi.fn().mockResolvedValue({ data: {}, error: null }),
    },
  }),
}))

vi.mock('../lib/session', () => ({
  useSession: () => ({ user: null, loading: false }),
}))

function renderAuth() {
  return render(
    <MemoryRouter>
      <AuthPage />
    </MemoryRouter>,
  )
}

describe('AuthPage', () => {
  it('shows a validation error when submitting empty', async () => {
    renderAuth()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/email/i)
  })

  it('maps invalid credentials to a friendly message', async () => {
    renderAuth()
    await userEvent.type(screen.getByLabelText(/email/i), 'me@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'password1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/match/i)
  })
})
