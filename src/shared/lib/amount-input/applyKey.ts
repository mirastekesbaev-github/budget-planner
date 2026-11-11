const MAX_INTEGER_DIGITS = 10
const MAX_FRACTION_DIGITS = 2

/** Цифра от 0 до 9. */
export type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

/** Клавиша экранной клавиатуры суммы: цифра, точка или удаление последнего символа. */
export type AmountKey = Digit | '.' | 'backspace'

/**
 * Применяет нажатие клавиши к введённой сумме.
 *
 * Не даёт ввести ведущий ноль, вторую точку, больше 2 знаков после точки
 * и больше 10 цифр в целой части.
 *
 * @param amount - текущая сумма строкой, `''` — ничего не введено
 * @param key - нажатая клавиша
 * @returns новая сумма строкой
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
