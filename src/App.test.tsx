import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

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
