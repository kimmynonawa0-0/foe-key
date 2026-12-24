import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DatesEditor } from './DatesEditor'

const { updateSpaceDates } = vi.hoisted(() => ({
  updateSpaceDates: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('../lib/spaces', () => ({
  updateSpaceDates,
}))

const anniversaryIso = new Date(2020, 5, 1).toISOString()

describe('DatesEditor', () => {
  it('shows the current dates', () => {
    render(<DatesEditor spaceId="space-1" anniversaryDate={anniversaryIso} nextMeetupAt={null} />)
    expect(screen.getByLabelText(/anniversary/i)).toHaveValue('2020-06-01')
    expect(screen.getByLabelText(/next meetup/i)).toHaveValue('')
  })

  it('saves the anniversary and a blank meetup as null', async () => {
    render(
      <DatesEditor
        spaceId="space-1"
        anniversaryDate={anniversaryIso}
        nextMeetupAt={null}
        onSaved={vi.fn()}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: /save dates/i }))

    expect(updateSpaceDates).toHaveBeenCalledWith('space-1', {
      anniversary_date: '2020-06-01',
      next_meetup_at: null,
    })
    expect(await screen.findByText(/saved/i)).toBeInTheDocument()
  })

  it('ignores saves without a space', () => {
    render(<DatesEditor spaceId={null} anniversaryDate={null} nextMeetupAt={null} />)
    expect(screen.getByRole('button', { name: /save dates/i })).toBeDisabled()
  })
})
