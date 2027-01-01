import { accountName, entryKind, formatMoney } from '@/entities/accounts'
import type { Account, Currency, Ledger, LedgerEntry } from '@/entities/accounts'
import { findCategory } from '@/entities/expense-categories'
import type { CategoryIconId } from '@/shared/ui/category-icon'
import { localeFor, translate, type Language } from '@/shared/lib/i18n'

type Kind = NonNullable<LedgerEntry['kind']>

export type Operation = {
  id: string
  kind: Kind
  date: string
  amountMinor: number
  name: string
  comment: string
  account?: Account
  destination?: Account
  accountLabel: string
  categoryKey: string
  icon?: CategoryIconId
  customName?: boolean
}

export type ReportCategory = {
  key: string
  name: string
  icon?: CategoryIconId
  customName?: boolean
  total: number
  operations: Operation[]
}

export function operationAmount(operation: Operation, currency: Currency, language: Language = 'ru', showDecimals = true): string {
  const prefix = operation.kind !== 'transfer' && operation.amountMinor > 0 ? '+' : ''
  return prefix + formatMoney(operation.amountMinor, currency, language, showDecimals)
}

export function operationAccountLabel(operation: Operation, language: Language): string {
  if (operation.kind === 'transfer') {
    return operation.account && operation.destination
      ? `${accountName(operation.account, language)} → ${accountName(operation.destination, language)}`
      : operation.accountLabel
  }
  return operation.account ? accountName(operation.account, language) : translate(language, 'Счёт')
}

export function formatShare(amount: number, total: number, language: Language = 'ru'): string {
  return new Intl.NumberFormat(localeFor[language], { style: 'percent', maximumFractionDigits: 1 }).format(amount / total)
}

export function monthAt(month: string, offset: number): string {
  const date = new Date(`${month}-01T00:00:00Z`)
  date.setUTCMonth(date.getUTCMonth() + offset)
  return date.toISOString().slice(0, 7)
}

export function daysInMonth(month: string): number {
  const last = new Date(`${monthAt(month, 1)}-01T00:00:00Z`)
  last.setUTCDate(0)
  return last.getUTCDate()
}

export function operationsForMonth(ledger: Ledger, month: string, currency: Currency): Operation[] {
  const accounts = new Map(ledger.accounts.map(account => [account.id, account]))
  const entries = ledger.entries.filter(entry =>
    entry.date.slice(0, 7) === month && (entry.currency ?? accounts.get(entry.accountId)?.currency) === currency,
  )
  const transfers = new Map<string, LedgerEntry[]>()
  const operations: Operation[] = []
  for (const entry of entries) {
    const kind = entryKind(entry)
    if (kind === 'transfer') {
      const group = transfers.get(entry.id) ?? []
      group.push(entry)
      transfers.set(entry.id, group)
      continue
    }
    const account = accounts.get(entry.accountId)
    const category = kind === 'expense' || kind === 'income'
      ? findCategory(kind, entry.categoryId, entry.label, ledger.categories)
      : undefined
    const name = category?.name ?? entry.label
    operations.push({
      id: entry.id, kind, date: entry.date, amountMinor: entry.amountMinor, name, comment: entry.comment,
      account, accountLabel: account?.name ?? 'Счёт', categoryKey: category?.id ?? name,
      icon: category?.icon, customName: category?.customName,
    })
  }
  for (const [id, group] of transfers) {
    const from = group.find(entry => entry.amountMinor < 0)
    const to = group.find(entry => entry.amountMinor > 0)
    const sample = from ?? to ?? group[0]
    const account = from && accounts.get(from.accountId)
    const destination = to && accounts.get(to.accountId)
    const savedName = sample.label.replace(/^Перевод · /, '')
    const accountLabel = `${account?.name ?? (from ? 'Счёт' : savedName)} → ${destination?.name ?? (to ? 'Счёт' : savedName)}`
    operations.push({
      id, kind: 'transfer', date: sample.date, amountMinor: Math.abs(sample.amountMinor),
      name: 'Перевод', comment: sample.comment, account, destination, accountLabel, categoryKey: '',
    })
  }
  return operations.sort((a, b) => b.date.localeCompare(a.date))
}

export function reportFor(operations: readonly Operation[], kind: 'expense' | 'income', month: string) {
  const groups = new Map<string, ReportCategory>()
  const weeks = Array.from({ length: Math.ceil(daysInMonth(month) / 7) }, () => 0)
  let total = 0

  for (const operation of operations) {
    if (operation.kind !== kind) continue
    const amount = Math.abs(operation.amountMinor)
    const day = Number(operation.date.slice(8, 10))
    weeks[Math.floor((day - 1) / 7)] += amount
    total += amount
    const key = operation.categoryKey
    const group = groups.get(key) ?? {
      key, name: operation.name, icon: operation.icon, customName: operation.customName, total: 0, operations: [],
    }
    group.total += amount
    group.operations.push(operation)
    groups.set(key, group)
  }
  return { total, weeks, categories: [...groups.values()] }
}
