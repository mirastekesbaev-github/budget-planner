import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BottomSheet } from './BottomSheet'

function Harness({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(true)
  return (
    <BottomSheet
      open={open}
      title="Лист"
      onClose={() => {
        onClose?.()
        setOpen(false)
      }}
    >
      <p>Содержимое</p>
    </BottomSheet>
  )
}

const touch = (y: number) => ({ touches: [{ clientX: 100, clientY: y }] })

describe('BottomSheet', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('slides away before it leaves the page', () => {
    render(<Harness />)
    fireEvent.keyDown(document, { key: 'Escape' })

    const panel = screen.getByRole('dialog', { hidden: true })
    expect(panel.style.transform).toBe('translateY(100%)')

    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument()
  })

  it('closes when swiped down far enough', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    const panel = screen.getByRole('dialog')

    fireEvent.touchStart(panel, touch(100))
    fireEvent.touchMove(panel, { ...touch(110), timeStamp: 1000 })
    fireEvent.touchMove(panel, { ...touch(260), timeStamp: 2000 })
    fireEvent.touchEnd(panel)

    expect(onClose).toHaveBeenCalledOnce()
  })

  it('springs back after a short slow pull', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    const panel = screen.getByRole('dialog')

    fireEvent.touchStart(panel, touch(100))
    fireEvent.touchMove(panel, { ...touch(110), timeStamp: 1000 })
    fireEvent.touchMove(panel, { ...touch(140), timeStamp: 2000 })
    expect(panel.style.transform).toBe('translateY(30px)')
    fireEvent.touchEnd(panel)

    expect(onClose).not.toHaveBeenCalled()
    expect(panel.style.transform).toBe('')
  })
})
