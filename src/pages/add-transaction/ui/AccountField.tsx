import { useI18n } from '@/shared/lib/i18n'
import { useCallback, useState } from 'react'
import { AccountIcon, accountName, formatMoney, type Account } from '@/entities/accounts'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { PickerField } from '@/shared/ui/picker-field'
import styles from './AccountField.module.css'
import drawerStyles from './DrawerAction.module.css'

/** Props of {@link AccountField}. */
export type AccountFieldProps = {
  /** Caption of the field, e.g. «Счёт списания» or «Куда». */
  label: string
  accounts: readonly Account[]
  selected?: Account
  onSelect: (account: Account) => void
  onAddAccount?: () => void
}

/**
 * Shows the chosen account and lets the user pick another one from a bottom sheet.
 *
 * @example
 * <AccountField label="Откуда" accounts={accounts} selected={from} onSelect={setFrom} />
 */
export function AccountField({ label, accounts, selected, onSelect, onAddAccount }: AccountFieldProps) {
  const { language, showDecimals, t } = useI18n()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <PickerField
        label={label}
        icon={selected && <AccountIcon account={selected} />}
        value={selected ? accountName(selected, language) : t('Выбрать')}
        onClick={() => setOpen(true)}
      />
      <BottomSheet open={open} title={t('Выбрать счёт')} size="picker" onClose={close}>
        <button
          type="button"
          className={drawerStyles.action}
          disabled={!onAddAccount}
          onClick={() => {
            close()
            onAddAccount?.()
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          {t('Добавить счёт')}
        </button>
        <div className={styles.list} role="radiogroup" aria-label={label}>
          {accounts.map((account) => {
            const isSelected = account.id === selected?.id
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
                <AccountIcon account={account} size="large" />
                <span className={styles.details}>
                  <span className={styles.name}>{accountName(account, language)}</span>
                  <span className={styles.balance}>{formatMoney(account.balanceMinor, account.currency, language, showDecimals)}</span>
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
    </>
  )
}
