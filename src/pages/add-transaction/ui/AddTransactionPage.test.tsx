import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AddTransactionPage } from './AddTransactionPage'

const amount = () => screen.getByRole('status', { name: 'Сумма' })
/** Normalises non-breaking spaces so assertions read naturally. */
const text = (element: HTMLElement) => element.textContent?.replace(/\u00a0/g, ' ')

async function press(...names: string[]) {
  const user = userEvent.setup()
  for (const name of names) {
    await user.click(screen.getByRole('button', { name }))
  }
}

describe('AddTransactionPage', () => {
  it('shows zero before anything is entered', () => {
    render(<AddTransactionPage />)

    expect(text(amount())).toBe('0 ₸')
  })

  it('builds the amount from key presses with a decimal comma', async () => {
    render(<AddTransactionPage />)

    await press('1', '2', '3', '4', 'Запятая', '5')

    expect(text(amount())).toBe('1 234,5 ₸')
  })

  it('deletes the last character with backspace', async () => {
    render(<AddTransactionPage />)

    await press('7', '3', 'Стереть')

    expect(text(amount())).toBe('7 ₸')
  })

  it('keeps saving disabled after entering only the expense amount', async () => {
    render(<AddTransactionPage />)
    const save = screen.getByRole('button', { name: 'Сохранить операцию' })

    expect(save).toBeDisabled()
    await press('5')
    expect(save).toBeDisabled()
  })

  it('shows the fields of each transaction type', async () => {
    const user = userEvent.setup()
    render(<AddTransactionPage />)

    expect(screen.getByRole('button', { name: /Счёт списания/ })).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Доход' }))
    expect(screen.getByText('Категория')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Куда/ })).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Перевод' }))
    expect(screen.getByRole('button', { name: /Откуда.*Freedom/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Куда.*Kaspi Bank/ })).toBeInTheDocument()
  })

  it('picks an account from the sheet', async () => {
    const user = userEvent.setup()
    render(<AddTransactionPage />)

    await user.click(screen.getByRole('button', { name: /Счёт списания/ }))
    const sheet = screen.getByRole('dialog', { name: 'Выбрать счёт' })
    await user.click(within(sheet).getByRole('radio', { name: /Halyk Bank/ }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Счёт списания.*Halyk Bank/ })).toBeInTheDocument()
  })

  it('requires a comment before allowing the expense category to be picked', async () => {
    const user = userEvent.setup()
    render(<AddTransactionPage />)

    await press('5')
    await user.click(screen.getByRole('button', { name: /Категория.*Выбрать/ }))
    const sheet = screen.getByRole('dialog', { name: 'Выбрать категорию' })
    const groceries = within(sheet).getByRole('radio', { name: 'Продукты' })
    expect(groceries).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Сохранить операцию' })).toBeDisabled()

    const comment = within(sheet).getByLabelText('Комментарий')
    expect(comment).toHaveAttribute('rows', '3')
    await user.type(comment, '  ')
    expect(groceries).toBeDisabled()
    await user.type(comment, 'Хлеб и молоко')
    expect(groceries).toBeEnabled()
    await user.clear(comment)
    expect(groceries).toBeDisabled()
    await user.type(comment, 'Хлеб и молоко')
    await user.click(groceries)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Категория.*Продукты/ })).toBeInTheDocument()

    await press('Сохранить операцию', '5')
    expect(screen.getByRole('button', { name: /Категория.*Выбрать/ })).toBeInTheDocument()
  })

  it('keeps the day and comment of an expense until it is saved', async () => {
    const user = userEvent.setup()
    render(<AddTransactionPage />)
    const openSheet = () => user.click(screen.getByRole('button', { name: /Категория/ }))

    await press('5')
    await openSheet()
    expect(screen.getByText('Сегодня')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/^Дата/), { target: { value: '2020-03-08' } })
    await user.type(screen.getByLabelText('Комментарий'), 'Цветы')
    await user.click(screen.getByRole('radio', { name: 'Подарки' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await openSheet()
    expect(screen.getByText(/8 марта 2020/)).toBeInTheDocument()
    expect(screen.getByLabelText('Комментарий')).toHaveValue('Цветы')
    await user.keyboard('{Escape}')

    await press('Сохранить операцию', '5')
    await openSheet()
    expect(screen.getByText('Сегодня')).toBeInTheDocument()
    expect(screen.getByLabelText('Комментарий')).toHaveValue('')
  })

  it('goes back to today when the calendar is reset', async () => {
    const user = userEvent.setup()
    render(<AddTransactionPage />)
    await press('5')
    await user.click(screen.getByRole('button', { name: /Категория/ }))
    const input = screen.getByLabelText<HTMLInputElement>(/^Дата/)

    fireEvent.change(input, { target: { value: '2020-03-08' } })
    fireEvent.blur(input)
    expect(screen.getByText(/8 марта 2020/)).toBeInTheDocument()
    // iOS resets to the value the input opens with; it must be empty to mean today.
    expect(input.value).toBe('')

    fireEvent.change(input, { target: { value: '2020-03-09' } })
    fireEvent.change(input, { target: { value: '' } })
    expect(screen.getByText('Сегодня')).toBeInTheDocument()
  })

  it('swaps transfer accounts instead of choosing the same one twice', async () => {
    const user = userEvent.setup()
    render(<AddTransactionPage />)

    await user.click(screen.getByRole('radio', { name: 'Перевод' }))
    await user.click(screen.getByRole('button', { name: /Откуда/ }))
    await user.click(within(screen.getByRole('dialog')).getByRole('radio', { name: /Kaspi Bank/ }))

    expect(screen.getByRole('button', { name: /Откуда.*Kaspi Bank/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Куда.*Freedom/ })).toBeInTheDocument()
  })

  it('closes the sheet with Escape', async () => {
    const user = userEvent.setup()
    render(<AddTransactionPage />)

    await user.click(screen.getByRole('button', { name: /Счёт списания/ }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
