import type { BankId } from '@/shared/ui/bank-icon'
import type { MonogramTone } from '@/shared/ui/monogram'

/** How an account is pictured: its bank's icon, or a coloured letter. */
export type AccountIcon =
  | { kind: 'bank'; bank: BankId }
  | { kind: 'monogram'; initial: string; tone: MonogramTone }

/** A place where money is kept: a bank card, a brokerage account or cash. */
export type Account = {
  id: string
  name: string
  /** Balance in tenge. */
  balance: number
  icon: AccountIcon
}

/**
 * Sample accounts with made-up balances.
 *
 * Stands in for the user's real accounts until they can be added and stored.
 */
export const SAMPLE_ACCOUNTS: readonly Account[] = [
  { id: 'freedom', name: 'Freedom Bank', balance: 248_500, icon: { kind: 'bank', bank: 'freedom' } },
  { id: 'kaspi', name: 'Kaspi Bank', balance: 36_250, icon: { kind: 'bank', bank: 'kaspi' } },
  { id: 'halyk', name: 'Halyk Bank', balance: 0, icon: { kind: 'bank', bank: 'halyk' } },
  { id: 'bereke', name: 'Bereke Bank', balance: 15_000, icon: { kind: 'bank', bank: 'bereke' } },
  { id: 'otbasy', name: 'Otbasy Bank', balance: 320_000, icon: { kind: 'bank', bank: 'otbasy' } },
  {
    id: 'freedom-broker',
    name: 'Freedom Broker',
    balance: 100_000,
    icon: { kind: 'bank', bank: 'freedom-broker' },
  },
  { id: 'binance', name: 'Binance', balance: 48_500, icon: { kind: 'bank', bank: 'binance' } },
  {
    id: 'cash',
    name: 'Наличные',
    balance: 12_000,
    icon: { kind: 'monogram', initial: '₸', tone: 'gray' },
  },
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
