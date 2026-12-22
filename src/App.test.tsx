import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./lib/session', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./lib/session')>()
  return {
    ...actual,
    useSession: () => ({ user: { id: 'user-1', email: 'me@example.com' }, loading: false }),
  }
})

vi.mock('./lib/useMySpace', () => ({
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

vi.mock('./lib/presence', () => ({
  usePresence: () => ({ online: false, room: null, lastSeen: null }),
}))

describe('App shell', () => {
  it('shows the brand', () => {
    render(<App />)
    expect(screen.getByText('foe-key')).toBeInTheDocument()
  })

  it('shows the three main tabs', () => {
    render(<App />)
    for (const tab of ['Home', 'Wall', 'Us']) {
      expect(screen.getByRole('link', { name: tab })).toBeInTheDocument()
    }
  })
})
