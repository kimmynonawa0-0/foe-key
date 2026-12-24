import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CreateSpacePage } from './CreateSpacePage'

const { createSpace } = vi.hoisted(() => ({ createSpace: vi.fn() }))
const { rotateInviteCode } = vi.hoisted(() => ({ rotateInviteCode: vi.fn() }))
const { watchSpaceJoin } = vi.hoisted(() => ({
  watchSpaceJoin: vi.fn((_spaceId: string, _onJoined: (userId: string) => void) => () => {}),
}))

vi.mock('../../lib/session', () => ({
  useSession: () => ({ user: { id: 'user-1', email: 'me@example.com' }, loading: false }),
}))

vi.mock('../../lib/supabase', () => ({
  isSupabaseConfigured: true,
  getSupabase: vi.fn(),
}))

vi.mock('../../lib/spaces', () => ({
  createSpace,
  rotateInviteCode,
}))

vi.mock('../../lib/realtime', () => ({
  watchSpaceJoin,
}))

const fakeSpace = {
  id: 'space-1',
  name: 'Our Space',
  invite_code: 'AB3CDK',
  invite_expires_at: new Date(Date.now() + 23 * 3_600_000).toISOString(),
  anniversary_date: null,
  next_meetup_at: null,
}

async function renderCreatedSpace() {
  createSpace.mockResolvedValue(fakeSpace)
  render(<CreateSpacePage onPartnerJoined={vi.fn()} />)
  await userEvent.click(screen.getByRole('button', { name: /create our space/i }))
  await screen.findByText('AB3 CDK')
}

describe('CreateSpacePage', () => {
  it('creates a space and reveals the invite code card', async () => {
    await renderCreatedSpace()
    expect(createSpace).toHaveBeenCalledOnce()
    expect(screen.getByText(/waiting for your partner/i)).toBeInTheDocument()
  })

  it('celebrates when the partner joins live', async () => {
    await renderCreatedSpace()

    const [, onJoined] = watchSpaceJoin.mock.calls.at(-1) ?? []
    act(() => {
      onJoined?.('user-2')
    })

    expect(screen.getByText(/opening your home/i)).toBeInTheDocument()
  })

  it('ignores its own membership event', async () => {
    await renderCreatedSpace()

    const [, onJoined] = watchSpaceJoin.mock.calls.at(-1) ?? []
    act(() => {
      onJoined?.('user-1')
    })

    expect(screen.getByText(/waiting for your partner/i)).toBeInTheDocument()
    expect(screen.queryByText(/opening your home/i)).not.toBeInTheDocument()
  })

  it('shows a friendly error when creation fails', async () => {
    createSpace.mockRejectedValue(
      new Error('Could not generate a unique invite code — please try again.'),
    )
    render(<CreateSpacePage />)
    await userEvent.click(screen.getByRole('button', { name: /create our space/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/unique invite code/i)
  })

  it('mints a fresh invite code on demand', async () => {
    createSpace.mockResolvedValue(fakeSpace)
    rotateInviteCode.mockResolvedValue({ ...fakeSpace, invite_code: 'XYZ789' })
    render(<CreateSpacePage onPartnerJoined={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: /create our space/i }))
    await screen.findByText('AB3 CDK')
    expect(screen.getByText(/expires in/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /new code/i }))

    expect(rotateInviteCode).toHaveBeenCalledOnce()
    expect(await screen.findByText('XYZ 789')).toBeInTheDocument()
  })
})
