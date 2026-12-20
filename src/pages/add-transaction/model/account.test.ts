import { describe, expect, it } from 'vitest'
import { formatBalance } from './account'

describe('formatBalance', () => {
  it('shows kopecks and groups thousands', () => {
    expect(formatBalance(248_500).replace(/\s/g, ' ')).toBe('248 500,00 ₸')
  })

  it('shows a zero balance', () => {
    expect(formatBalance(0).replace(/\s/g, ' ')).toBe('0,00 ₸')
  })
})
