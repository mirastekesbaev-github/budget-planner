import type { AmountKey } from '@/shared/lib/amount-input'
import styles from './Keypad.module.css'

const KEYS: AmountKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace']

/** Props of {@link Keypad}. */
export type KeypadProps = {
  /** Called with the pressed key. */
  onKey: (key: AmountKey) => void
}

/**
 * On-screen keypad for entering an amount: digits, a decimal comma and backspace.
 *
 * The decimal key shows a comma but reports `'.'`.
 *
 * @example
 * <Keypad onKey={(key) => setAmount((amount) => applyKey(amount, key))} />
 */
export function Keypad({ onKey }: KeypadProps) {
  return (
    <div className={styles.keypad}>
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          className={key === 'backspace' ? `${styles.key} ${styles.erase}` : styles.key}
          aria-label={key === '.' ? 'Запятая' : undefined}
          onClick={() => onKey(key)}
        >
          {key === 'backspace' ? 'Стереть' : key === '.' ? ',' : key}
        </button>
      ))}
    </div>
  )
}
