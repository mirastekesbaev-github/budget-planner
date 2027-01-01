import { entryKind } from '@/entities/accounts'
import type { BudgetLimits, Ledger, LimitPeriod } from '@/entities/accounts'
import { findExpenseCategory } from '@/entities/expense-categories'

export const DEFAULT_LIMITS: BudgetLimits = {
  period: 'month',
  monthStart: 1,
  weekStart: 1,
  amounts: { month: {}, week: {} },
}

function iso(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function monthStart(year: number, month: number, day: number): Date {
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return new Date(Date.UTC(year, month, Math.min(day, lastDay)))
}

/** Local calendar boundaries represented as ISO dates, with the end excluded. */
export function periodBounds(today: string, period: LimitPeriod, day: number): { start: string; end: string } {
  const current = new Date(`${today}T00:00:00Z`)
  if (period === 'week') {
    const start = new Date(current)
    start.setUTCDate(start.getUTCDate() - (start.getUTCDay() - day + 7) % 7)
    const end = new Date(start)
    end.setUTCDate(end.getUTCDate() + 7)
    return { start: iso(start), end: iso(end) }
  }

  const year = current.getUTCFullYear()
  const month = current.getUTCMonth()
  const thisStart = monthStart(year, month, day)
  const offset = current < thisStart ? -1 : 0
  return { start: iso(monthStart(year, month + offset, day)), end: iso(monthStart(year, month + offset + 1, day)) }
}

export function expenseProgress(ledger: Ledger, bounds: { start: string; end: string }) {
  const currencies = new Map(ledger.accounts.map(account => [account.id, account.currency]))
  const categories = new Map<string, number>()
  let total = 0

  for (const entry of ledger.entries) {
    if (entry.date < bounds.start || entry.date >= bounds.end || entry.amountMinor >= 0) continue
    if ((entry.currency ?? currencies.get(entry.accountId)) !== 'KZT') continue
    if (entryKind(entry) !== 'expense') continue
    const spent = -entry.amountMinor
    total += spent
    const category = entry.categoryId ?? findExpenseCategory(undefined, entry.label)?.id
    if (category) categories.set(category, (categories.get(category) ?? 0) + spent)
  }
  return { total, categories }
}
