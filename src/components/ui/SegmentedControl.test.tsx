import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SegmentedControl } from './SegmentedControl'

const options = [
  { value: 'day', label: 'Day' },
  { value: 'night', label: 'Night' },
] as const

describe('SegmentedControl', () => {
  it('marks the active option', () => {
    render(
      <SegmentedControl options={options} value="night" onChange={() => {}} aria-label="Theme" />,
    )
    expect(screen.getByRole('radio', { name: 'Night' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Day' })).not.toBeChecked()
  })

  it('calls onChange with the picked value', async () => {
    const onChange = vi.fn()
    render(
      <SegmentedControl options={options} value="day" onChange={onChange} aria-label="Theme" />,
    )
    await userEvent.click(screen.getByRole('radio', { name: 'Night' }))
    expect(onChange).toHaveBeenCalledWith('night')
  })
})
