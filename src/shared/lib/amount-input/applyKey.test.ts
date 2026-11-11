import { describe, expect, it } from 'vitest'
import { applyKey } from './applyKey'

describe('applyKey', () => {
  describe('digits', () => {
    it.each([
      ['', '5', '5'],
      ['12', '3', '123'],
      ['0', '5', '5'],
      ['0', '0', '0'],
      ['12.3', '4', '12.34'],
    ] as const)('%j + %j → %j', (amount, key, expected) => {
      expect(applyKey(amount, key)).toBe(expected)
    })

    it('ignores a third fraction digit', () => {
      expect(applyKey('12.34', '5')).toBe('12.34')
    })

    it('ignores the eleventh integer digit', () => {
      expect(applyKey('1234567890', '1')).toBe('1234567890')
    })
  })

  describe('dot', () => {
    it('adds a leading zero to an empty amount', () => {
      expect(applyKey('', '.')).toBe('0.')
    })

    it('appends a dot to an integer', () => {
      expect(applyKey('12', '.')).toBe('12.')
    })

    it('ignores a second dot', () => {
      expect(applyKey('12.3', '.')).toBe('12.3')
    })
  })

  describe('backspace', () => {
    it.each([
      ['123', '12'],
      ['12.', '12'],
      ['5', ''],
      ['', ''],
    ] as const)('%j → %j', (amount, expected) => {
      expect(applyKey(amount, 'backspace')).toBe(expected)
    })
  })
})
