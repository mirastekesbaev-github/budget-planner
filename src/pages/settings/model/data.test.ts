import { describe, expect, it } from 'vitest'
import type { Ledger } from '@/entities/accounts'
import { createBackup, exportTransactions, readBackup, removeAllData, removeTransactions } from './data'

const ledger: Ledger = {
  accounts: [{
    id: 'cash', name: 'Наличные', icon: { kind: 'monogram', initial: '₸', tone: 'yellow' },
    currency: 'KZT', balanceMinor: 1200, includeInTotal: true, archived: false,
  }],
  entries: [{
    id: 'one', accountId: 'cash', amountMinor: -300, date: '2027-01-01', currency: 'KZT',
    kind: 'expense', label: 'Продукты', comment: '=SUM(1,2)',
  }],
  preferences: { language: 'kk', defaultCurrency: 'KZT', theme: 'dark', showDecimals: false },
  categories: [{ id: 'groceries', kind: 'expense', hidden: true }],
}

describe('settings data tools', () => {
  it('round-trips valid data and rejects inconsistent dates and account references', () => {
    expect(readBackup(createBackup(ledger))).toEqual(ledger)
    expect(readBackup(createBackup({ ...ledger, accounts: [] }))).toBeNull()
    expect(readBackup(createBackup({
      ...ledger, entries: [{ ...ledger.entries[0], date: '2027-02-31' }],
    }))).toBeNull()
  })

  it('keeps the opening balance when removing operations and preserves preferences on a full reset', () => {
    const cleared = removeTransactions(ledger)
    expect(cleared.entries).toEqual([])
    expect(cleared.accounts[0].balanceMinor).toBe(1500)
    expect(cleared.categories).toEqual(ledger.categories)
    expect(removeAllData(ledger)).toEqual({ accounts: [], entries: [], preferences: ledger.preferences })
  })

  it('quotes spreadsheet formulas as text and exports the signed amount as a number', () => {
    const result = exportTransactions(ledger)
    expect(result).toContain(",-3.00,\"Продукты\",\"'=SUM(1,2)\"")
  })
})
