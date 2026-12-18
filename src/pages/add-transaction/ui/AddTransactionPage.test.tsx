import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AddTransactionPage } from './AddTransactionPage'

async function press(...names: string[]) {
  const user = userEvent.setup()
  for (const name of names) {
    await user.click(screen.getByRole('button', { name }))
  }
}

describe('AddTransactionPage', () => {
  it('shows zero before anything is entered', () => {
    render(<AddTransactionPage />)

    expect(screen.getByRole('status', { name: 'Сумма' })).toHaveTextContent(/^₸ 0$/)
  })

  it('builds the amount from key presses', async () => {
    render(<AddTransactionPage />)

    await press('1', '2', '.', '5')

    expect(screen.getByRole('status', { name: 'Сумма' })).toHaveTextContent(/^₸ 12\.5$/)
  })

  it('deletes the last character with backspace', async () => {
    render(<AddTransactionPage />)

    await press('7', '3', 'Стереть')

    expect(screen.getByRole('status', { name: 'Сумма' })).toHaveTextContent(/^₸ 7$/)
  })
})
