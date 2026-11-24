import type { AmountKey } from '@/shared/lib/amount-input'

const KEYS: AmountKey[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace']

/** Props of {@link Keypad}. */
export type KeypadProps = {
  /** Called with the pressed key. */
  onKey: (key: AmountKey) => void
}

/**
 * On-screen keypad for entering an amount: digits, a dot and backspace.
 *
 * @example
 * <Keypad onKey={(key) => setAmount((amount) => applyKey(amount, key))} />
 */
export function Keypad({ onKey }: KeypadProps) {
  return (
    <div>
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          aria-label={key === 'backspace' ? 'Стереть' : undefined}
          onClick={() => onKey(key)}
        >
          {key === 'backspace' ? '⌫' : key}
        </button>
      ))}
    </div>
  )
}
