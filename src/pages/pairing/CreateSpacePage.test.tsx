import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CreateSpacePage } from './CreateSpacePage'

const { createSpace } = vi.hoisted(() => ({ createSpace: vi.fn() }))

vi.mock('../../lib/session', () => ({
  useSession: () => ({ user: { id: 'user-1', email: 'me@example.com' }, loading: false }),
}))

vi.mock('../../lib/spaces', () => ({
  createSpace,
}))

const fakeSpace = {
  id: 'space-1',
  name: 'Our Space',
  invite_code: 'AB3CDK',
  anniversary_date: null,
  next_meetup_at: null,
}

describe('CreateSpacePage', () => {
  it('creates a space and reveals the invite code card', async () => {
    createSpace.mockResolvedValue(fakeSpace)
    render(<CreateSpacePage />)
    await userEvent.click(screen.getByRole('button', { name: /create our space/i }))
    expect(createSpace).toHaveBeenCalledOnce()
    expect(await screen.findByText('AB3 CDK')).toBeInTheDocument()
    expect(screen.getByText(/waiting for your partner/i)).toBeInTheDocument()
  })

  it('shows a friendly error when creation fails', async () => {
    createSpace.mockRejectedValue(
      new Error('Could not generate a unique invite code — please try again.'),
    )
    render(<CreateSpacePage />)
    await userEvent.click(screen.getByRole('button', { name: /create our space/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/unique invite code/i)
  })
})
