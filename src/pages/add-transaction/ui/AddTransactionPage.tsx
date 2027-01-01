import { useI18n } from '@/shared/lib/i18n'
import { useState } from 'react'
import { SAMPLE_ACCOUNTS, parseMinor, withCurrency } from '@/entities/accounts'
import type { Account, DefaultCurrency, TransactionDraft } from '@/entities/accounts'
import { applyKey, formatAmount, isPositiveAmount } from '@/shared/lib/amount-input'
import { toDay } from '@/shared/lib/calendar-day'
import type { CategorySetting } from '@/shared/lib/category-settings'
import { Keypad } from '@/shared/ui/keypad'
import { SegmentedControl, type SegmentedOption } from '@/shared/ui/segmented-control'
import { configuredCategories } from '@/entities/expense-categories'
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
type AddTransactionPageProps = {
  accounts?: readonly Account[]
  defaultCurrency?: DefaultCurrency
  categorySettings?: readonly CategorySetting[]
  hidden?: boolean
  transactionType?: TransactionType
  onTypeChange?: (type: TransactionType) => void
  onAddAccount?: () => void
  onSave?: (draft: TransactionDraft) => Promise<void>
}

export function AddTransactionPage({
  accounts = SAMPLE_ACCOUNTS, defaultCurrency = 'KZT', categorySettings, hidden, transactionType, onTypeChange, onAddAccount, onSave,
}: AddTransactionPageProps) {
  const { language, t } = useI18n()
  const [localType, setLocalType] = useState<TransactionType>('expense')
  const type = transactionType ?? localType
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState<string>()
  const [transferToId, setTransferToId] = useState<string>()
  const [expenseCategoryId, setExpenseCategoryId] = useState<string>()
  const [incomeCategoryId, setIncomeCategoryId] = useState<string>()
  const [openCategoryType, setOpenCategoryType] = useState<'expense' | 'income' | null>(null)
  const [day, setDay] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const account = accounts.find(item => item.id === accountId) ?? accounts[0]
  const expenseCategories = configuredCategories('expense', categorySettings).filter(item => !item.hidden)
  const incomeCategories = configuredCategories('income', categorySettings).filter(item => !item.hidden)
  const expenseCategory = expenseCategories.find(item => item.id === expenseCategoryId) ?? null
  const incomeCategory = incomeCategories.find(item => item.id === (incomeCategoryId ?? 'extra-income')) ?? null
  const category = type === 'expense' ? expenseCategory : type === 'income' ? incomeCategory : null
  const destinations = accounts.filter(item => item.currency === account?.currency)
  const transferTo = destinations.find(item => item.id === transferToId && item.id !== account?.id)
    ?? destinations.find(item => item.id !== account?.id)
  const amountText = withCurrency(formatAmount(amount, language), account?.currency ?? defaultCurrency, language)
  const hasAmount = isPositiveAmount(amount)
  const expenseComment = comment.trim()
  const canSave = Boolean(account && hasAmount && (type !== 'transfer' || transferTo)
    && (type !== 'expense' || (expenseCategory && expenseComment && openCategoryType !== 'expense')))
  const closeCategory = () => setOpenCategoryType(null)

  /** Picking the same account on both sides of a transfer swaps them instead. */
  const selectTransferFrom = (next: Account) => {
    if (next.id === transferTo?.id) setTransferToId(account?.id)
    setAccountId(next.id)
  }
  const selectTransferTo = (next: Account) => {
    if (next.id === account?.id && transferTo) setAccountId(transferTo.id)
    setTransferToId(next.id)
  }

  const save = async () => {
    const amountMinor = parseMinor(amount)
    if (!account || !amountMinor || !canSave || saving) return
    setError('')
    try {
      if (onSave) {
        setSaving(true)
        await onSave({
          type,
          accountId: account.id,
          toId: transferTo?.id,
          amountMinor,
          date: (type === 'expense' ? day : null) ?? toDay(new Date()),
          label: category?.name ?? (type === 'expense' ? 'Расход' : 'Доход'),
          comment: type === 'expense' ? expenseComment : '',
          categoryId: category?.id,
        })
      }
      setAmount('')
      setExpenseCategoryId(undefined)
      setIncomeCategoryId(undefined)
      setDay(null)
      setComment('')
    } catch (cause) {
      setError(cause instanceof Error ? t(cause.message) : t('Не удалось сохранить операцию.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className={styles.content} style={hidden ? { display: 'none' } : undefined}>
      <SegmentedControl
        label={t('Тип операции')}
        options={TRANSACTION_TYPES}
        value={type}
        onChange={onTypeChange ?? setLocalType}
      />

      <section className={styles.amount}>
        <span className={styles.amountLabel} id="amount-label">{t('Сумма')}{' '}</span>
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
              label={t('Счёт списания')}
              accounts={accounts}
              selected={account}
              onSelect={next => setAccountId(next.id)}
              onAddAccount={onAddAccount}
            />
            <CategoryField
              categories={expenseCategories}
              selected={expenseCategory}
              open={openCategoryType === 'expense'}
              onOpen={hasAmount ? () => setOpenCategoryType('expense') : undefined}
              onClose={closeCategory}
              onSelect={item => {
                setExpenseCategoryId(item.id)
                if (expenseComment) closeCategory()
              }}
            >
              <DetailsFields
                day={day}
                onDayChange={setDay}
                comment={comment}
                onCommentChange={setComment}
                onCommentDone={() => {
                  if (expenseCategory && expenseComment) closeCategory()
                }}
              />
            </CategoryField>
          </>
        )}
        {type === 'income' && (
          <>
            <CategoryField
              categories={incomeCategories}
              selected={incomeCategory}
              open={openCategoryType === 'income'}
              onOpen={() => setOpenCategoryType('income')}
              onClose={closeCategory}
              onSelect={item => {
                setIncomeCategoryId(item.id)
                closeCategory()
              }}
            />
            <AccountField
              label={t('Куда')}
              accounts={accounts}
              selected={account}
              onSelect={next => setAccountId(next.id)}
              onAddAccount={onAddAccount}
            />
          </>
        )}
        {type === 'transfer' && (
          <>
            <AccountField
              label={t('Откуда')}
              accounts={accounts}
              selected={account}
              onSelect={selectTransferFrom}
              onAddAccount={onAddAccount}
            />
            <AccountField
              label={t('Куда')}
              accounts={destinations}
              selected={transferTo}
              onSelect={selectTransferTo}
              onAddAccount={onAddAccount}
            />
          </>
        )}
      </div>

      <div className={styles.keypad}>
        <Keypad onKey={(key) => setAmount((prev) => applyKey(prev, key))} />
      </div>

      {error && <p role="alert">{error}</p>}
      {type === 'transfer' && account && !transferTo && (
        <p>{t('Для перевода нужны два счёта в одной валюте.')}</p>
      )}
      <button
        type="button"
        className={styles.save}
        disabled={!canSave || saving}
        aria-label={t('Сохранить операцию')}
        onClick={() => { void save() }}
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
