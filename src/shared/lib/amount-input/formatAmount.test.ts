import { describe, expect, it } from 'vitest'
import { formatAmount, isPositiveAmount } from './formatAmount'

describe('formatAmount', () => {
  it('shows zero when nothing is entered', () => {
    expect(formatAmount('')).toBe('0')
  })

  it('groups thousands with a non-breaking space', () => {
    expect(formatAmount('1234567')).toBe('1\u00a0234\u00a0567')
  })

  it('uses a comma as the decimal separator', () => {
    expect(formatAmount('1500.25')).toBe('1\u00a0500,25')
  })

  it('keeps a trailing separator while the user types', () => {
    expect(formatAmount('12.')).toBe('12,')
  })
})

describe('isPositiveAmount', () => {
  it.each([
    ['', false],
    ['0', false],
    ['0.', false],
    ['0.00', false],
    ['0.05', true],
    ['12', true],
  ])('%j → %s', (amount, expected) => {
    expect(isPositiveAmount(amount)).toBe(expected)
  })
})
