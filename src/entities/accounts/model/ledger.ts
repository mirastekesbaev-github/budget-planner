import { SAMPLE_ACCOUNTS, type Account, type AccountDetails, type Currency } from './account'
import type { DefaultCurrency } from './account'
import type { Language } from '@/shared/lib/i18n'
import type { CategorySetting } from '@/shared/lib/category-settings'

export type TransactionDraft = {
  type: 'expense' | 'income' | 'transfer'
  accountId: string
  toId?: string
  amountMinor: number
  date: string
  label: string
  comment: string
  categoryId?: string
}

export type LedgerEntry = {
  id: string
  accountId: string
  amountMinor: number
  date: string
  label: string
  comment: string
  kind?: TransactionDraft['type'] | 'correction'
  categoryId?: string
  currency?: Currency
}

/** Entries written before limits stored the operation type in the amount and label. */
export function entryKind(entry: LedgerEntry): NonNullable<LedgerEntry['kind']> {
  if (entry.kind) return entry.kind
  if (entry.label.startsWith('Перевод · ')) return 'transfer'
  if (entry.label === 'Корректировка баланса') return 'correction'
  return entry.amountMinor < 0 ? 'expense' : 'income'
}

export type LimitPeriod = 'month' | 'week'

export type BudgetLimits = {
  period: LimitPeriod
  monthStart: number
  weekStart: number
  amounts: Record<LimitPeriod, Record<string, number>>
}

export type Ledger = {
  accounts: readonly Account[]
  entries: readonly LedgerEntry[]
  limits?: BudgetLimits
  preferences?: AppPreferences
  categories?: readonly CategorySetting[]
}

export type AppPreferences = {
  language: Language
  defaultCurrency: DefaultCurrency
  theme?: 'system' | 'light' | 'dark'
  showDecimals?: boolean
}

export const DEFAULT_PREFERENCES: AppPreferences = { language: 'ru', defaultCurrency: 'KZT' }

export type LedgerChange = (current: Ledger) => Ledger
export type SaveLedger = (change: LedgerChange) => Promise<void>

export const initialLedger: Ledger = { accounts: SAMPLE_ACCOUNTS, entries: [] }

function requireAccount(ledger: Ledger, id: string): Account {
  const account = ledger.accounts.find(item => item.id === id)
  if (!account) throw new Error('Счёт не найден.')
  return account
}

function updateAccount(ledger: Ledger, next: Account): Ledger {
  return { ...ledger, accounts: ledger.accounts.map(item => item.id === next.id ? next : item) }
}

function checkMoney(amountMinor: number) {
  if (!Number.isSafeInteger(amountMinor)) throw new Error('Слишком большая сумма.')
}

function appendEntry(ledger: Ledger, account: Account, entry: Omit<LedgerEntry, 'accountId'>): Ledger {
  const balanceMinor = account.balanceMinor + entry.amountMinor
  checkMoney(balanceMinor)
  return {
    ...updateAccount(ledger, { ...account, balanceMinor }),
    entries: [...ledger.entries, { ...entry, accountId: account.id, currency: account.currency }],
  }
}

export function addAccount(ledger: Ledger, id: string, details: AccountDetails, balanceMinor: number): Ledger {
  const name = details.name.trim()
  if (!name) throw new Error('Введите название счёта.')
  checkMoney(balanceMinor)
  return {
    ...ledger,
    accounts: [...ledger.accounts, { ...details, name, id, balanceMinor, includeInTotal: true, archived: false }],
  }
}

export function canChangeCurrency(ledger: Ledger, account: Account): boolean {
  return account.balanceMinor === 0 && !ledger.entries.some(entry => entry.accountId === account.id)
}

export function editAccount(ledger: Ledger, id: string, details: AccountDetails): Ledger {
  const account = requireAccount(ledger, id)
  const name = details.name.trim()
  if (!name) throw new Error('Введите название счёта.')
  if (account.currency !== details.currency && !canChangeCurrency(ledger, account)) {
    throw new Error('Валюту можно изменить у счёта с нулевым балансом и без операций.')
  }
  return updateAccount(ledger, { ...account, ...details, name })
}

export function setAccountFlag(ledger: Ledger, id: string, flag: 'archived' | 'includeInTotal', value: boolean): Ledger {
  return updateAccount(ledger, { ...requireAccount(ledger, id), [flag]: value })
}

export function deleteAccount(ledger: Ledger, id: string): Ledger {
  if (!canChangeCurrency(ledger, requireAccount(ledger, id))) {
    throw new Error('Удалить можно счёт с нулевым балансом и без операций.')
  }
  return { ...ledger, accounts: ledger.accounts.filter(account => account.id !== id) }
}

export function moveAccount(ledger: Ledger, id: string, direction: -1 | 1): Ledger {
  const active = ledger.accounts.filter(account => !account.archived)
  const current = active.findIndex(account => account.id === id)
  const neighbor = active[current + direction]
  if (current < 0 || !neighbor) return ledger
  return {
    ...ledger,
    accounts: ledger.accounts.map(account => {
      if (account.id === id) return neighbor
      if (account.id === neighbor.id) return active[current]
      return account
    }),
  }
}

export function recordTransaction(ledger: Ledger, draft: TransactionDraft, id: string): Ledger {
  checkMoney(draft.amountMinor)
  if (draft.amountMinor <= 0) throw new Error('Введите сумму больше нуля.')
  const account = requireAccount(ledger, draft.accountId)
  if (account.archived) throw new Error('Счёт находится в архиве.')
  const entry = {
    id, date: draft.date, label: draft.label, comment: draft.comment,
    amountMinor: draft.amountMinor, kind: draft.type, categoryId: draft.categoryId,
  }

  if (draft.type === 'transfer') {
    const to = requireAccount(ledger, draft.toId ?? '')
    if (account.id === to.id || to.archived) throw new Error('Выберите два разных активных счёта.')
    if (account.currency !== to.currency) throw new Error('Для перевода выберите счета в одной валюте.')
    const next = appendEntry(ledger, account, { ...entry, amountMinor: -entry.amountMinor, label: `Перевод · ${to.name}` })
    return appendEntry(next, to, { ...entry, label: `Перевод · ${account.name}` })
  }

  return appendEntry(ledger, account, {
    ...entry, amountMinor: draft.type === 'expense' ? -entry.amountMinor : entry.amountMinor,
  })
}

export function correctBalance(ledger: Ledger, id: string, balanceMinor: number, entryId: string, date: string): Ledger {
  checkMoney(balanceMinor)
  const account = requireAccount(ledger, id)
  if (account.archived) throw new Error('Счёт находится в архиве.')
  const amountMinor = balanceMinor - account.balanceMinor
  checkMoney(amountMinor)
  if (!amountMinor) return ledger
  return appendEntry(ledger, account, {
    id: entryId, date, amountMinor, label: 'Корректировка баланса', comment: '', kind: 'correction',
  })
}
