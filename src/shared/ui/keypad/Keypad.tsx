import { useI18n } from '@/shared/lib/i18n'
import type { AmountKey } from '@/shared/lib/amount-input'
import styles from './Keypad.module.css'

/** Backspace icon: a key cap pointing left with a cross. */
function EraseIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6-7z" />
      <path d="m11.5 9.5 5 5m0-5-5 5" />
    </svg>
  )
}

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
  const { language, t } = useI18n()
  return (
    <div className={styles.keypad}>
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          className={styles.key}
          aria-label={key === 'backspace' ? t('Стереть') : key === '.' ? t('Запятая') : undefined}
          onClick={() => onKey(key)}
        >
          {key === 'backspace' ? <EraseIcon /> : key === '.' ? language === 'en' ? '.' : ',' : key}
        </button>
      ))}
    </div>
  )
}
