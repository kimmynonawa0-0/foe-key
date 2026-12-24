import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TopBar } from './TopBar'

vi.mock('../../lib/session', () => ({
  useSession: () => ({ user: { id: 'user-1', email: 'me@example.com' }, loading: false }),
}))

const { useMySpace } = vi.hoisted(() => ({ useMySpace: vi.fn() }))
vi.mock('../../lib/useMySpace', () => ({ useMySpace }))

function withMeetupAt(nextMeetupAt: string | null) {
  useMySpace.mockReturnValue({
    space: {
      space: {
        id: 'space-1',
        name: 'Our Space',
        invite_code: 'AB3CDK',
        anniversary_date: null,
        next_meetup_at: nextMeetupAt,
      },
      members: [],
    },
    loading: false,
    error: null,
    refresh: vi.fn(),
  })
}

describe('TopBar', () => {
  it('shows days until the next meetup', () => {
    withMeetupAt(new Date(Date.now() + 3 * 86_400_000 + 1000).toISOString())
    render(<TopBar />)
    expect(screen.getByText(/next hug: in 3 days/i)).toBeInTheDocument()
  })

  it('celebrates a meetup today', () => {
    withMeetupAt(new Date().toISOString())
    render(<TopBar />)
    expect(screen.getByText(/next hug: today/i)).toBeInTheDocument()
  })

  it('prompts to plan when no meetup is set', () => {
    withMeetupAt(null)
    render(<TopBar />)
    expect(screen.getByText(/plan the next hug/i)).toBeInTheDocument()
  })
})
