import { describe, expect, it } from 'vitest'
import type { Ledger, LedgerEntry } from '@/entities/accounts'
import { daysInMonth, monthAt, operationsForMonth, reportFor } from './report'

const entry: LedgerEntry = {
  id: 'expense', accountId: 'kzt', date: '2027-01-31',
  amountMinor: -1200, label: 'Продукты', comment: '',
}

const ledger: Ledger = {
  accounts: [
    { id: 'kzt', name: 'Карта', balanceMinor: 0, archived: false, includeInTotal: true, currency: 'KZT', icon: { kind: 'bank', bank: 'kaspi' } },
    { id: 'cash', name: 'Наличные', balanceMinor: 0, archived: true, includeInTotal: false, currency: 'KZT', icon: { kind: 'monogram', tone: 'yellow', initial: '₸' } },
  ],
  entries: [
    entry,
    { ...entry, id: 'income', amountMinor: 5000, kind: 'income', label: 'Доп. доход' },
    { ...entry, id: 'correction', label: 'Корректировка баланса' },
    { ...entry, id: 'transfer', label: 'Перевод · Наличные', amountMinor: -100 },
    { ...entry, id: 'transfer', label: 'Перевод · Карта', accountId: 'cash', amountMinor: 100 },
    { ...entry, id: 'outside', date: '2027-02-01' },
    { ...entry, id: 'usd', currency: 'USD', kind: 'expense' },
  ],
}

describe('analytics report', () => {
  it('handles month changes across years and short months', () => {
    expect(monthAt('2027-01', -1)).toBe('2026-12')
    expect(daysInMonth('2027-02')).toBe(28)
    expect(daysInMonth('2028-02')).toBe(29)
  })

  it('counts only income and expenses in totals and joins transfer entries once in history', () => {
    const operations = operationsForMonth(ledger, '2027-01', 'KZT')
    expect(operations).toHaveLength(4)
    const transfer = operations.find(operation => operation.kind === 'transfer')
    expect(transfer).toMatchObject({ id: 'transfer', accountLabel: 'Карта → Наличные', amountMinor: 100 })
    const spending = reportFor(operations, 'expense', '2027-01')
    expect(spending.total).toBe(1200)
    expect(spending.weeks).toEqual([0, 0, 0, 0, 1200])
    expect(spending.categories[0]).toMatchObject({ key: 'groceries', total: 1200, name: 'Продукты' })
    expect(reportFor(operations, 'income', '2027-01').total).toBe(5000)
    expect(operationsForMonth(ledger, '2027-01', 'USD').map(operation => operation.id)).toEqual(['usd'])
  })
})
