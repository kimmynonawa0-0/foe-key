import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ProfileEditor } from './ProfileEditor'

const { updateProfile } = vi.hoisted(() => ({
  updateProfile: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('../lib/profile', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/profile')>()
  return { ...actual, updateProfile }
})

describe('ProfileEditor', () => {
  it('edits the name and avatar and saves', async () => {
    render(<ProfileEditor userId="user-1" displayName="Me" avatarEmoji="🐱" onSaved={vi.fn()} />)

    const nameInput = screen.getByLabelText(/your name/i)
    await userEvent.clear(nameInput)
    await userEvent.type(nameInput, 'Kimchi')
    await userEvent.click(screen.getByRole('button', { name: '🦊' }))
    await userEvent.click(screen.getByRole('button', { name: /save profile/i }))

    expect(updateProfile).toHaveBeenCalledWith('user-1', {
      display_name: 'Kimchi',
      avatar_emoji: '🦊',
    })
    expect(await screen.findByText(/saved/i)).toBeInTheDocument()
  })

  it('shows a validation error for an empty name', async () => {
    render(<ProfileEditor userId="user-1" displayName="Me" avatarEmoji="🐱" />)

    await userEvent.clear(screen.getByLabelText(/your name/i))
    await userEvent.click(screen.getByRole('button', { name: /save profile/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/name/i)
    expect(updateProfile).not.toHaveBeenCalled()
  })

  it('ignores saves while signed out', () => {
    render(<ProfileEditor userId={null} displayName="Me" avatarEmoji="🐱" />)
    expect(screen.getByRole('button', { name: /save profile/i })).toBeDisabled()
  })
})
