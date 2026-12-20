import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Keypad } from './Keypad'

describe('Keypad', () => {
  it('renders digits, a decimal comma and backspace', () => {
    render(<Keypad onKey={vi.fn()} />)

    expect(screen.getAllByRole('button')).toHaveLength(12)
  })

  it('passes the pressed digit to onKey', async () => {
    const onKey = vi.fn()
    render(<Keypad onKey={onKey} />)

    await userEvent.click(screen.getByRole('button', { name: '7' }))

    expect(onKey).toHaveBeenCalledExactlyOnceWith('7')
  })

  it('reports the comma key as a dot', async () => {
    const onKey = vi.fn()
    render(<Keypad onKey={onKey} />)

    await userEvent.click(screen.getByRole('button', { name: 'Запятая' }))

    expect(onKey).toHaveBeenCalledExactlyOnceWith('.')
  })

  it('passes backspace to onKey', async () => {
    const onKey = vi.fn()
    render(<Keypad onKey={onKey} />)

    await userEvent.click(screen.getByRole('button', { name: 'Стереть' }))

    expect(onKey).toHaveBeenCalledExactlyOnceWith('backspace')
  })
})
