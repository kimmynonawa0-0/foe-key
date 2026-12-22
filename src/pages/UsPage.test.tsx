import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { UsPage } from './UsPage'

const signOut = vi.fn().mockResolvedValue({ error: null })

vi.mock('../lib/session', () => ({
  useSession: () => ({ user: { id: 'user-1', email: 'me@example.com' }, loading: false }),
}))

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: () => ({ auth: { signOut } }),
}))

vi.mock('../lib/useMySpace', () => ({
  useMySpace: () => ({
    space: {
      space: {
        id: 'space-1',
        name: 'Our Space',
        invite_code: 'AB3CDK',
        anniversary_date: null,
        next_meetup_at: null,
      },
      members: [{ user_id: 'user-1', display_name: 'Me', avatar_emoji: '🐱' }],
    },
    loading: false,
    error: null,
  }),
}))

function renderUs() {
  return render(
    <MemoryRouter>
      <UsPage />
    </MemoryRouter>,
  )
}

describe('UsPage', () => {
  it('shows the account email', () => {
    renderUs()
    expect(screen.getByText('me@example.com')).toBeInTheDocument()
  })

  it('signs out through supabase auth', async () => {
    renderUs()
    await userEvent.click(screen.getByRole('button', { name: /sign out/i }))
    expect(signOut).toHaveBeenCalledOnce()
  })
})
