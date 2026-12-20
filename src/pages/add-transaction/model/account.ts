import type { MonogramTone } from '@/shared/ui/monogram'

/** A place where money is kept: a bank card, cash or a deposit. */
export type Account = {
  id: string
  name: string
  /** Balance in tenge. */
  balance: number
  /** Letter shown in the account's monogram. */
  initial: string
  tone: MonogramTone
}

/**
 * Sample accounts from the design mockups.
 *
 * Stands in for the user's real accounts until they can be added and stored.
 */
export const SAMPLE_ACCOUNTS: readonly Account[] = [
  { id: 'freedom', name: 'Freedom', balance: 248_500, initial: 'F', tone: 'green' },
  { id: 'kaspi', name: 'Kaspi Bank', balance: 36_250, initial: 'K', tone: 'red' },
  { id: 'halyk', name: 'Halyk Bank', balance: 0, initial: 'H', tone: 'yellow' },
  { id: 'cash', name: 'Наличные', balance: 12_000, initial: 'Н', tone: 'gray' },
  { id: 'vacation', name: 'Депозит на отпуск', balance: 320_000, initial: 'Д', tone: 'yellow' },
  { id: 'piggy-bank', name: 'Депозит Копилка', balance: 48_500, initial: 'Д', tone: 'green' },
  { id: 'freedom-deposit', name: 'Депозит Freedom', balance: 100_000, initial: 'Д', tone: 'gray' },
]

const balanceFormat = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Formats an account balance in tenge.
 *
 * @example
 * formatBalance(248500) // '248 500,00 ₸'
 */
export function formatBalance(balance: number): string {
  return `${balanceFormat.format(balance)}\u00a0₸`
}
