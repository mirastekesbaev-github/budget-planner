import { useState } from 'react'
import { applyKey, formatAmount, isPositiveAmount } from '@/shared/lib/amount-input'
import { Keypad } from '@/shared/ui/keypad'
import { Monogram } from '@/shared/ui/monogram'
import { PickerField } from '@/shared/ui/picker-field'
import { SegmentedControl, type SegmentedOption } from '@/shared/ui/segmented-control'
import { SAMPLE_ACCOUNTS, type Account } from '../model/account'
import { EXPENSE_CATEGORIES, type Category } from '../model/category'
import { AccountField } from './AccountField'
import styles from './AddTransactionPage.module.css'
import { CategoryField } from './CategoryField'
import { DetailsFields } from './DetailsFields'

type TransactionType = 'expense' | 'income' | 'transfer'

const TRANSACTION_TYPES: readonly SegmentedOption<TransactionType>[] = [
  { value: 'expense', label: 'Расход' },
  { value: 'income', label: 'Доход' },
  { value: 'transfer', label: 'Перевод' },
]

/** Amount font size shrinks for long numbers so they stay on one line. */
function amountFontSize(text: string): string {
  const base = 53
  const fitsAtBase = 8
  return `${Math.max(28, Math.min(base, (base * fitsAtBase) / text.length))}px`
}

/** Screen for entering a new expense, income or transfer. */
export function AddTransactionPage() {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [account, setAccount] = useState<Account>(SAMPLE_ACCOUNTS[0])
  const [transferTo, setTransferTo] = useState<Account>(SAMPLE_ACCOUNTS[1])
  const [category, setCategory] = useState<Category | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [comment, setComment] = useState('')

  const amountText = `${formatAmount(amount)}\u00a0₸`
  const canSave = isPositiveAmount(amount)

  /** Picking the same account on both sides of a transfer swaps them instead. */
  const selectTransferFrom = (next: Account) => {
    if (next.id === transferTo.id) setTransferTo(account)
    setAccount(next)
  }
  const selectTransferTo = (next: Account) => {
    if (next.id === account.id) setAccount(transferTo)
    setTransferTo(next)
  }

  return (
    <main className={styles.content}>
      <SegmentedControl
        label="Тип операции"
        options={TRANSACTION_TYPES}
        value={type}
        onChange={setType}
      />

      <section className={styles.amount}>
        <span className={styles.amountLabel} id="amount-label">
          Сумма
        </span>
        <output
          className={styles.amountValue}
          aria-labelledby="amount-label"
          style={{ fontSize: amountFontSize(amountText) }}
        >
          {amountText}
        </output>
      </section>

      <div className={styles.fields}>
        {type === 'expense' && (
          <>
            <AccountField
              label="Счёт списания"
              accounts={SAMPLE_ACCOUNTS}
              selected={account}
              onSelect={setAccount}
            />
            <CategoryField
              categories={EXPENSE_CATEGORIES}
              selected={category}
              onSelect={setCategory}
            >
              <DetailsFields
                day={day}
                onDayChange={setDay}
                comment={comment}
                onCommentChange={setComment}
              />
            </CategoryField>
          </>
        )}
        {type === 'income' && (
          <>
            <PickerField
              label="Категория"
              icon={<Monogram text="+" tone="mint" />}
              value="Доп. доход"
            />
            <AccountField
              label="Куда"
              accounts={SAMPLE_ACCOUNTS}
              selected={account}
              onSelect={setAccount}
            />
          </>
        )}
        {type === 'transfer' && (
          <>
            <AccountField
              label="Откуда"
              accounts={SAMPLE_ACCOUNTS}
              selected={account}
              onSelect={selectTransferFrom}
            />
            <AccountField
              label="Куда"
              accounts={SAMPLE_ACCOUNTS}
              selected={transferTo}
              onSelect={selectTransferTo}
            />
          </>
        )}
      </div>

      <div className={styles.keypad}>
        <Keypad onKey={(key) => setAmount((prev) => applyKey(prev, key))} />
      </div>

      <button
        type="button"
        className={styles.save}
        disabled={!canSave}
        aria-label="Сохранить операцию"
        onClick={() => {
          setAmount('')
          setCategory(null)
          setDay(null)
          setComment('')
        }}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </main>
  )
}
