import type { BankId } from '@/shared/ui/bank-icon'
import type { MonogramTone } from '@/shared/ui/monogram'
import { localeFor, translate, type Language } from '@/shared/lib/i18n'

export const DEFAULT_CURRENCIES = ['KZT', 'USD'] as const
export const CURRENCIES = [...DEFAULT_CURRENCIES, 'EUR'] as const
export type Currency = (typeof CURRENCIES)[number]
export type DefaultCurrency = (typeof DEFAULT_CURRENCIES)[number]

export const CURRENCY_SYMBOL: Record<Currency, string> = { KZT: '₸', USD: '$', EUR: '€' }

export type AccountAppearance =
  | { kind: 'bank'; bank: BankId }
  | { kind: 'monogram'; initial: string; tone: MonogramTone }

export type AccountDetails = {
  name: string
  currency: Currency
  icon: AccountAppearance
}

export type Account = AccountDetails & {
  id: string
  balanceMinor: number
  includeInTotal: boolean
  archived: boolean
}

const BANKS: readonly [BankId, string][] = [
  ['freedom', 'Freedom Bank'],
  ['kaspi', 'Kaspi Bank'],
  ['halyk', 'Halyk Bank'],
  ['bereke', 'Bereke Bank'],
  ['otbasy', 'Otbasy Bank'],
  ['freedom-broker', 'Freedom Broker'],
  ['binance', 'Binance'],
]

export const BANK_OPTIONS = BANKS
export const SAMPLE_ACCOUNTS: readonly Account[] = [
  ...BANKS.map(([bank, name]): Account => ({
    id: bank, name, currency: 'KZT', balanceMinor: 0, includeInTotal: true, archived: false,
    icon: { kind: 'bank', bank },
  })),
  {
    id: 'cash', name: 'Наличные', currency: 'KZT', balanceMinor: 0,
    includeInTotal: true, archived: false,
    icon: { kind: 'monogram', initial: '₸', tone: 'yellow' },
  },
]

export function withCurrency(amount: string, currency: Currency, language: Language = 'ru'): string {
  const symbol = CURRENCY_SYMBOL[currency]
  if (language === 'en') {
    return amount.startsWith('-') ? `-${symbol}${amount.slice(1)}` : `${symbol}${amount}`
  }
  return `${amount}\u00a0${symbol}`
}

export function accountName(account: Account, language: Language): string {
  return account.id === 'cash' && account.name === 'Наличные' ? translate(language, account.name) : account.name
}

export function formatBalance(balance: number, currency: Currency = 'KZT', language: Language = 'ru', showDecimals = true): string {
  const amount = new Intl.NumberFormat(localeFor[language], {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(balance)
  return withCurrency(amount, currency, language)
}

export function formatMoney(minor: number, currency: Currency, language: Language = 'ru', showDecimals = true): string {
  return formatBalance(minor / 100, currency, language, showDecimals)
}

/** Convert typed amounts to minor units without floating-point multiplication. */
export function parseMinor(input: string): number | null {
  const parts = /^(-?)(\d{1,10})(?:[.,](\d{0,2}))?$/.exec(input.trim())
  if (!parts) return null
  const [, sign, whole, fraction = ''] = parts
  const value = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return sign === '-' ? -value : value
}
