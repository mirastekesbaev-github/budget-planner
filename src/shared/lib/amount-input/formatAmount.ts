/**
 * Formats an entered amount for display: groups thousands with a space
 * and uses a comma as the decimal separator, as in Russian and Kazakh.
 *
 * Keeps a trailing separator and trailing zeros, so the user sees exactly
 * what they typed.
 *
 * @param amount - amount as built by {@link applyKey}, `''` means nothing entered
 * @returns the amount ready to show, `'0'` when nothing is entered
 *
 * @example
 * formatAmount('') // '0'
 * formatAmount('1234567.5') // '1 234 567,5'
 * formatAmount('12.') // '12,'
 */
export function formatAmount(amount: string, language: 'ru' | 'kk' | 'en' = 'ru'): string {
  if (amount === '') return '0'

  const [integerPart, fractionPart] = amount.split('.')
  const grouped = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, language === 'en' ? ',' : '\u00a0')

  return fractionPart === undefined ? grouped : `${grouped}${language === 'en' ? '.' : ','}${fractionPart}`
}

/**
 * Tells whether the entered amount is greater than zero.
 *
 * @example
 * isPositiveAmount('0.') // false
 * isPositiveAmount('0.05') // true
 */
export function isPositiveAmount(amount: string): boolean {
  return Number(amount) > 0
}
