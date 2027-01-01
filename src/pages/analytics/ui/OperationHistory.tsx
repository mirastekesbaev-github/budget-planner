import { AccountIcon, type Currency } from '@/entities/accounts'
import { formatDay, toDay } from '@/shared/lib/calendar-day'
import { useI18n } from '@/shared/lib/i18n'
import { CategoryIcon } from '@/shared/ui/category-icon'
import { operationAccountLabel, operationAmount, type Operation } from '../model/report'
import styles from './AnalyticsPage.module.css'

export function OperationHistory({ operations, currency, onOpen }: {
  operations: readonly Operation[]
  currency: Currency
  onOpen: (operation: Operation) => void
}) {
  const { language, showDecimals, t } = useI18n()
  const dates = new Map<string, Operation[]>()
  for (const operation of operations) {
    const items = dates.get(operation.date) ?? []
    items.push(operation)
    dates.set(operation.date, items)
  }
  const today = toDay(new Date())

  return (
    <div className={styles.history}>
      {[...dates].map(([date, items]) => (
        <section key={date}>
          <h3><time dateTime={date}>{formatDay(date, today, language)}</time></h3>
          <ul>
            {items.map(operation => (
              <li key={operation.id}>
                <button type="button" className={styles.row} onClick={() => onOpen(operation)}>
                  {operation.icon ? <CategoryIcon icon={operation.icon} size="large" /> : operation.account
                    ? <AccountIcon account={operation.account} size="large" />
                    : <span className={styles.marker} aria-hidden="true">↔</span>}
                  <span className={styles.rowLabel}>
                    <strong>{operation.customName ? operation.name : t(operation.name)}</strong>
                    <small>{operationAccountLabel(operation, language)}{operation.comment && ` · ${operation.comment}`}</small>
                  </span>
                  <span className={operation.amountMinor > 0 && operation.kind !== 'transfer' ? styles.positive : styles.value}>
                    {operationAmount(operation, currency, language, showDecimals)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
