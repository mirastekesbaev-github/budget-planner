import { useCallback, useState } from 'react'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { Monogram } from '@/shared/ui/monogram'
import { PickerField } from '@/shared/ui/picker-field'
import { formatBalance, type Account } from '../model/account'
import styles from './AccountField.module.css'

/** Props of {@link AccountField}. */
export type AccountFieldProps = {
  /** Caption of the field, e.g. «Счёт списания» or «Куда». */
  label: string
  accounts: readonly Account[]
  selected: Account
  onSelect: (account: Account) => void
}

/**
 * Shows the chosen account and lets the user pick another one from a bottom sheet.
 *
 * @example
 * <AccountField label="Откуда" accounts={accounts} selected={from} onSelect={setFrom} />
 */
export function AccountField({ label, accounts, selected, onSelect }: AccountFieldProps) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <PickerField
        label={label}
        icon={<Monogram text={selected.initial} tone={selected.tone} />}
        value={selected.name}
        onClick={() => setOpen(true)}
      />
      {open && (
        <BottomSheet title="Выбрать счёт" onClose={close}>
          <button
            type="button"
            className={styles.add}
            disabled
            title="Добавление счетов появится позже"
          >
            + Добавить счёт
          </button>
          <div className={styles.list} role="radiogroup" aria-label={label}>
            {accounts.map((account) => {
              const isSelected = account.id === selected.id
              return (
                <button
                  key={account.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={isSelected ? `${styles.row} ${styles.selected}` : styles.row}
                  onClick={() => {
                    onSelect(account)
                    close()
                  }}
                >
                  <Monogram text={account.initial} tone={account.tone} size="large" />
                  <span className={styles.details}>
                    <span className={styles.name}>{account.name}</span>
                    <span className={styles.balance}>{formatBalance(account.balance)}</span>
                  </span>
                  {isSelected && (
                    <span className={styles.dot} aria-hidden="true">
                      ●
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </BottomSheet>
      )}
    </>
  )
}
