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
