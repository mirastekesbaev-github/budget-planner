const MAX_INTEGER_DIGITS = 10
const MAX_FRACTION_DIGITS = 2

/** A digit from 0 to 9. */
export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

/** A key of the on-screen amount keypad: a digit, a dot, or deleting the last character. */
export type AmountKey = Digit | '.' | 'backspace'

/**
 * Applies a key press to the entered amount.
 *
 * Prevents a leading zero, a second dot, more than 2 fraction digits
 * and more than 10 integer digits.
 *
 * @param amount - current amount as a string, `''` means nothing entered
 * @param key - the pressed key
 * @returns the new amount as a string
 *
 * @example
 * applyKey('0', '5') // '5'
 * applyKey('', '.') // '0.'
 * applyKey('12.34', '5') // '12.34'
 */
export function applyKey(amount: string, key: AmountKey): string {
  if (key === 'backspace') return amount.slice(0, -1)

  const [integerPart, fractionPart] = amount.split('.')

  if (key === '.') {
    if (fractionPart !== undefined) return amount
    return `${integerPart || '0'}.`
  }

  if (fractionPart !== undefined) {
    return fractionPart.length < MAX_FRACTION_DIGITS ? amount + key : amount
  }

  if (integerPart === '0') return key
  return integerPart.length < MAX_INTEGER_DIGITS ? amount + key : amount
}
