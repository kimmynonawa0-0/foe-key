import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { User } from '@supabase/supabase-js'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { useSession } from '../lib/session'
import { useMySpace } from '../lib/useMySpace'
import { RequireSpace } from './RequireSpace'

vi.mock('../lib/session', () => ({ useSession: vi.fn() }))
vi.mock('../lib/useMySpace', () => ({ useMySpace: vi.fn() }))

const fakeUser = { id: 'user-1', email: 'me@example.com' } as unknown as User
const fakeSpace = {
  space: {
    id: 'space-1',
    name: 'Our Space',
    invite_code: 'AB3CDK',
    anniversary_date: null,
    next_meetup_at: null,
  },
  members: [],
}

function renderGate() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/pairing" element={<div>pairing page</div>} />
        <Route element={<RequireSpace />}>
          <Route path="/" element={<div>home page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('RequireSpace', () => {
  it('shows a loading state while the space resolves', () => {
    vi.mocked(useSession).mockReturnValue({ user: fakeUser, loading: false })
    vi.mocked(useMySpace).mockReturnValue({
      space: null,
      loading: true,
      error: null,
      refresh: vi.fn(),
    })
    renderGate()
    expect(screen.getByText(/looking for your space/i)).toBeInTheDocument()
  })

  it('redirects unpaired users to /pairing', () => {
    vi.mocked(useSession).mockReturnValue({ user: fakeUser, loading: false })
    vi.mocked(useMySpace).mockReturnValue({
      space: null,
      loading: false,
      error: null,
      refresh: vi.fn(),
    })
    renderGate()
    expect(screen.getByText('pairing page')).toBeInTheDocument()
  })

  it('renders child routes for paired users', () => {
    vi.mocked(useSession).mockReturnValue({ user: fakeUser, loading: false })
    vi.mocked(useMySpace).mockReturnValue({
      space: fakeSpace,
      loading: false,
      error: null,
      refresh: vi.fn(),
    })
    renderGate()
    expect(screen.getByText('home page')).toBeInTheDocument()
  })

  it('shows loading errors with a retry instead of redirecting', async () => {
    const refresh = vi.fn()
    vi.mocked(useSession).mockReturnValue({ user: fakeUser, loading: false })
    vi.mocked(useMySpace).mockReturnValue({
      space: null,
      loading: false,
      error: 'Could not find a relationship between space_members and profiles',
      refresh,
    })
    renderGate()

    expect(screen.getByText(/couldn't load your space/i)).toBeInTheDocument()
    expect(screen.getByText(/relationship between space_members and profiles/i)).toBeInTheDocument()
    expect(screen.queryByText('pairing page')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /try again/i }))
    expect(refresh).toHaveBeenCalledOnce()
  })
})
