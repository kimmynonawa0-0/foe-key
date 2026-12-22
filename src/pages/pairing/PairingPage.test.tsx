import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { PairingPage } from './PairingPage'

vi.mock('../../lib/session', () => ({
  useSession: () => ({ user: { id: 'user-1', email: 'me@example.com' }, loading: false }),
}))

vi.mock('../../lib/useMySpace', () => ({
  useMySpace: () => ({ space: null, loading: false, error: null }),
}))

vi.mock('./CreateSpacePage', () => ({
  CreateSpacePage: () => <div>create space flow</div>,
}))

vi.mock('./JoinSpacePage', () => ({
  JoinSpacePage: () => <div>join space flow</div>,
}))

describe('PairingPage', () => {
  it('shows the create flow by default and toggles to join', async () => {
    render(
      <MemoryRouter>
        <PairingPage />
      </MemoryRouter>,
    )
    expect(screen.getByText('create space flow')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: 'Join' }))
    expect(screen.getByText('join space flow')).toBeInTheDocument()
  })
})
