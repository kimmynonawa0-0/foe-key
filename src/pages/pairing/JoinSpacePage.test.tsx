import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { JoinSpacePage } from './JoinSpacePage'

const { joinSpace } = vi.hoisted(() => ({ joinSpace: vi.fn() }))

vi.mock('../../lib/spaces', () => ({
  joinSpace,
}))

function renderJoin() {
  return render(
    <MemoryRouter initialEntries={['/join']}>
      <Routes>
        <Route path="/join" element={<JoinSpacePage />} />
        <Route path="/" element={<div>home page</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('JoinSpacePage', () => {
  it('normalizes the code while typing', async () => {
    renderJoin()
    await userEvent.type(screen.getByLabelText(/invite code/i), 'ab3 k9x')
    expect(screen.getByLabelText(/invite code/i)).toHaveValue('AB3K9X')
  })

  it('validates short codes before calling the database', async () => {
    renderJoin()
    await userEvent.click(screen.getByRole('button', { name: /join our space/i }))
    expect(joinSpace).not.toHaveBeenCalled()
    expect(await screen.findByRole('alert')).toHaveTextContent(/6 characters/i)
  })

  it('routes home after a successful join', async () => {
    joinSpace.mockResolvedValue(undefined)
    renderJoin()
    await userEvent.type(screen.getByLabelText(/invite code/i), 'AB3CDK')
    await userEvent.click(screen.getByRole('button', { name: /join our space/i }))
    expect(await screen.findByText('home page')).toBeInTheDocument()
  })

  it('shows a friendly error when the code is rejected', async () => {
    joinSpace.mockRejectedValue(new Error('This invite code has expired — ask for a fresh one. 💌'))
    renderJoin()
    await userEvent.type(screen.getByLabelText(/invite code/i), 'NOPE42')
    await userEvent.click(screen.getByRole('button', { name: /join our space/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/expired/i)
  })
})
