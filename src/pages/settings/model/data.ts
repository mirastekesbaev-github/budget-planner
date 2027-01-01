import { BANK_OPTIONS, CURRENCIES, DEFAULT_CURRENCIES, entryKind } from '@/entities/accounts'
import type { Ledger } from '@/entities/accounts'
import { LANGUAGES } from '@/shared/lib/i18n'
import { isCategoryIconId } from '@/shared/ui/category-icon'

const VERSION = 1
const FORMAT = 'budget-planner'
const BANK_IDS = new Set<string>(BANK_OPTIONS.map(([id]) => id))
const TONES = ['green', 'red', 'yellow', 'gray', 'mint']

type Data = Record<string, unknown>

function object(value: unknown): value is Data {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function listed(value: unknown, options: readonly string[]) {
  return typeof value === 'string' && options.includes(value)
}

function validAccount(value: unknown): value is Data & { id: string; currency: string } {
  if (!object(value) || !text(value.id) || !text(value.name) || !listed(value.currency, CURRENCIES)
    || !Number.isSafeInteger(value.balanceMinor) || typeof value.archived !== 'boolean'
    || typeof value.includeInTotal !== 'boolean' || !object(value.icon)) return false
  return value.icon.kind === 'bank'
    ? typeof value.icon.bank === 'string' && BANK_IDS.has(value.icon.bank)
    : value.icon.kind === 'monogram' && text(value.icon.initial) && listed(value.icon.tone, TONES)
}

function validDate(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value)
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value
}

function validLimits(value: unknown) {
  if (!object(value) || !listed(value.period, ['week', 'month'])
    || typeof value.monthStart !== 'number' || !Number.isInteger(value.monthStart) || value.monthStart < 1 || value.monthStart > 31
    || typeof value.weekStart !== 'number' || !Number.isInteger(value.weekStart) || value.weekStart < 0 || value.weekStart > 6
    || !object(value.amounts)) return false
  return ['week', 'month'].every(key => {
    const amounts = value.amounts as Data
    const period = amounts[key]
    return object(period) && Object.values(period).every(amount => typeof amount === 'number' && Number.isSafeInteger(amount) && amount >= 0)
  })
}

function validPreferences(value: unknown) {
  return object(value) && listed(value.language, LANGUAGES.map(language => language.id))
    && listed(value.defaultCurrency, DEFAULT_CURRENCIES)
    && (value.theme === undefined || listed(value.theme, ['system', 'light', 'dark']))
    && (value.showDecimals === undefined || typeof value.showDecimals === 'boolean')
}

function validCategories(value: unknown) {
  if (!Array.isArray(value)) return false
  const seen = new Set<string>()
  return value.every(item => {
    if (!object(item) || !text(item.id) || !listed(item.kind, ['expense', 'income'])
      || (item.name !== undefined && !text(item.name))
      || (item.icon !== undefined && (typeof item.icon !== 'string' || !isCategoryIconId(item.icon)))
      || (item.hidden !== undefined && typeof item.hidden !== 'boolean')) return false
    const key = `${item.kind}:${item.id}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function validLedger(value: unknown): value is Ledger {
  if (!object(value) || !Array.isArray(value.accounts) || !value.accounts.every(validAccount)
    || !Array.isArray(value.entries)) return false
  if (value.limits !== undefined && !validLimits(value.limits)) return false
  if (value.preferences !== undefined && !validPreferences(value.preferences)) return false
  if (value.categories !== undefined && !validCategories(value.categories)) return false
  const accounts = new Map(value.accounts.map(account => [account.id, account.currency]))
  if (accounts.size !== value.accounts.length) return false
  const seen = new Set<string>()
  for (const item of value.entries) {
    if (!object(item) || !text(item.id) || !text(item.accountId) || !accounts.has(item.accountId)
      || !Number.isSafeInteger(item.amountMinor) || !validDate(item.date)
      || !text(item.label) || typeof item.comment !== 'string'
      || (item.kind !== undefined && !listed(item.kind, ['expense', 'income', 'transfer', 'correction']))
      || (item.currency !== undefined && item.currency !== accounts.get(item.accountId))
      || (item.categoryId !== undefined && !text(item.categoryId))) return false
    const key = JSON.stringify([item.id, item.accountId])
    if (seen.has(key)) return false
    seen.add(key)
  }
  return true
}

export function createBackup(ledger: Ledger): string {
  return JSON.stringify({ format: FORMAT, version: VERSION, ledger }, null, 2)
}

export function readBackup(source: string): Ledger | null {
  try {
    const file: unknown = JSON.parse(source)
    return object(file) && file.format === FORMAT && file.version === VERSION && validLedger(file.ledger)
      ? file.ledger : null
  } catch {
    return null
  }
}

function csvText(value: string): string {
  // Prevent a user-supplied title or note from running as a spreadsheet formula.
  const safe = /^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function exportTransactions(ledger: Ledger): string {
  const accounts = new Map(ledger.accounts.map(account => [account.id, account]))
  const rows = ledger.entries.map(entry => {
    const account = accounts.get(entry.accountId)
    return [
      entry.id, entry.date, entryKind(entry), account?.name ?? entry.accountId,
      entry.currency ?? account?.currency ?? '', (entry.amountMinor / 100).toFixed(2), entry.label, entry.comment,
    ].map((value, index) => index === 5 ? value : csvText(value)).join(',')
  })
  return '\uFEFF' + ['id,date,type,account,currency,amount,category,note', ...rows].join('\r\n')
}

export function removeTransactions(ledger: Ledger): Ledger {
  const changes = new Map<string, bigint>()
  for (const entry of ledger.entries) {
    changes.set(entry.accountId, (changes.get(entry.accountId) ?? 0n) + BigInt(entry.amountMinor))
  }
  return {
    ...ledger,
    entries: [],
    accounts: ledger.accounts.map(account => {
      const balanceMinor = Number(BigInt(account.balanceMinor) - (changes.get(account.id) ?? 0n))
      if (!Number.isSafeInteger(balanceMinor)) throw new Error('Слишком большая сумма.')
      return { ...account, balanceMinor }
    }),
  }
}

export function removeAllData(ledger: Ledger): Ledger {
  return { accounts: [], entries: [], preferences: ledger.preferences }
}
