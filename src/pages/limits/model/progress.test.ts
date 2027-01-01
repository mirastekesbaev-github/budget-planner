import { describe, expect, it } from 'vitest'
import type { Ledger } from '@/entities/accounts'
import { expenseProgress, periodBounds } from './progress'

describe('periodBounds', () => {
  it('clamps month starts to the last day in shorter months', () => {
    expect(periodBounds('2027-02-27', 'month', 31)).toEqual({ start: '2027-01-31', end: '2027-02-28' })
    expect(periodBounds('2027-02-28', 'month', 31)).toEqual({ start: '2027-02-28', end: '2027-03-31' })
  })

  it('uses the selected weekday across month and year boundaries', () => {
    expect(periodBounds('2027-01-01', 'week', 1)).toEqual({ start: '2026-12-28', end: '2027-01-04' })
    expect(periodBounds('2027-01-02', 'week', 6)).toEqual({ start: '2027-01-02', end: '2027-01-09' })
  })
})

it('counts current and legacy KZT expenses within the period', () => {
  const entry = { id: 'entry', accountId: 'cash', amountMinor: -100, date: '2027-01-01', label: 'Продукты', comment: '' }
  const ledger: Ledger = {
    accounts: [{
      id: 'cash', name: 'Наличные', currency: 'KZT', archived: true, includeInTotal: false,
      balanceMinor: 0, icon: { kind: 'monogram', initial: '₸', tone: 'yellow' },
    }],
    entries: [
      entry,
      { ...entry, kind: 'expense', categoryId: 'groceries', label: 'Название изменилось' },
      { ...entry, kind: 'expense', label: 'Расход' },
      { ...entry, kind: 'expense', currency: 'USD' },
      { ...entry, kind: 'income', amountMinor: 100 },
      { ...entry, kind: 'correction' },
      { ...entry, kind: 'transfer' },
      { ...entry, label: 'Перевод · Kaspi Bank' },
      { ...entry, date: '2027-02-01' },
    ],
  }
  expect(expenseProgress(ledger, { start: '2027-01-01', end: '2027-02-01' })).toEqual({
    total: 300,
    categories: new Map([['groceries', 200]]),
  })
})
