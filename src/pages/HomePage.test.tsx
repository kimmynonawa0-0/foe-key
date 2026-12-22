import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { HomePage } from './HomePage'

vi.mock('../lib/session', () => ({
  useSession: () => ({ user: { id: 'user-1', email: 'me@example.com' }, loading: false }),
}))

vi.mock('../lib/useMySpace', () => ({
  useMySpace: () => ({
    space: {
      space: {
        id: 'space-1',
        name: 'Our Space',
        invite_code: 'AB3CDK',
        anniversary_date: null,
        next_meetup_at: new Date(Date.now() + 3 * 86_400_000 + 1000).toISOString(),
      },
      members: [
        { user_id: 'user-1', display_name: 'Me', avatar_emoji: '🐱' },
        { user_id: 'user-2', display_name: 'Mika', avatar_emoji: '🐻' },
      ],
    },
    loading: false,
    error: null,
  }),
}))

vi.mock('../lib/presence', () => ({
  usePresence: () => ({ online: true, room: 'photobooth', lastSeen: null }),
}))

describe('HomePage', () => {
  it('greets the partner by name', () => {
    render(<HomePage />)
    expect(screen.getByText('Hello, Mika 💌')).toBeInTheDocument()
  })

  it('shows live partner presence', () => {
    render(<HomePage />)
    expect(screen.getByText(/online · in the Photobooth/i)).toBeInTheDocument()
  })

  it('shows the meetup countdown', () => {
    render(<HomePage />)
    expect(screen.getByText(/in 3 days/i)).toBeInTheDocument()
  })
})
