import { useI18n } from '@/shared/lib/i18n'
import { useState, type ReactNode } from 'react'
import { CURRENCIES, accountName, formatMoney } from '@/entities/accounts'
import type { Currency, DefaultCurrency, Ledger } from '@/entities/accounts'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { toDay } from '@/shared/lib/calendar-day'
import { CategoryIcon } from '@/shared/ui/category-icon'
import { SegmentedControl } from '@/shared/ui/segmented-control'
import { daysInMonth, formatShare, monthAt, operationAccountLabel, operationAmount, operationsForMonth, reportFor } from '../model/report'
import type { Operation, ReportCategory } from '../model/report'
import { ShareChart, WeeklyChart } from './Charts'
import { OperationHistory } from './OperationHistory'
import styles from './AnalyticsPage.module.css'

const TABS = [
  { value: 'expense', label: 'Расходы' },
  { value: 'income', label: 'Доходы' },
  { value: 'transactions', label: 'Транзакции' },
] as const
const CHARTS = [{ value: 'timeline', label: 'По времени' }, { value: 'shares', label: 'По долям' }] as const
const SORTS = [{ value: 'amount', label: 'По сумме' }, { value: 'name', label: 'По названию' }] as const
const MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'))
type Tab = (typeof TABS)[number]['value']
type Chart = (typeof CHARTS)[number]['value']
type Sort = (typeof SORTS)[number]['value']
type Sheet = 'months' | 'sort' | 'cashflow' | null

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1)

function Statistics({ title, children }: { title: string; children: ReactNode }) {
  return <dl className={styles.statistics} aria-label={title}>{children}</dl>
}

function Metric({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt>{label}</dt><dd>{children}</dd></div>
}

function EmptyState({ tab, onAdd }: { tab: Tab; onAdd: (kind: 'expense' | 'income') => void }) {
  const { t } = useI18n()
  return (
    <section className={styles.empty}>
      <h2>{tab === 'transactions' ? t('Пока нет транзакций') : tab === 'expense' ? t('Расходов пока нет') : t('Доходов пока нет')}</h2>
      <p className={styles.note}>{t('За выбранный период ещё нет операций.')}</p>
      {tab !== 'transactions' && (
        <button type="button" className={styles.primary} onClick={() => onAdd(tab)}>
          {tab === 'expense' ? t('Добавить расход') : t('Добавить доход')}
        </button>
      )}
    </section>
  )
}

export function AnalyticsPage({ ledger, defaultCurrency, onAdd }: {
  ledger: Ledger; defaultCurrency: DefaultCurrency; onAdd: (kind: 'expense' | 'income') => void
}) {
  const { language, locale, showDecimals, t } = useI18n()
  const [month, setMonth] = useState(() => toDay(new Date()).slice(0, 7))
  const [pickerYear, setPickerYear] = useState(() => Number(month.slice(0, 4)))
  const [currency, setCurrency] = useState<Currency>(defaultCurrency)
  const [tab, setTab] = useState<Tab>('expense')
  const [chart, setChart] = useState<Chart>('timeline')
  const [sort, setSort] = useState<Sort>('amount')
  const [sheet, setSheet] = useState<Sheet>(null)
  const [category, setCategory] = useState<ReportCategory | null>(null)
  const [operation, setOperation] = useState<Operation | null>(null)

  const operations = operationsForMonth(ledger, month, currency)
  const expenses = reportFor(operations, 'expense', month)
  const incomes = reportFor(operations, 'income', month)
  const summary = tab === 'income' ? incomes : expenses
  const previousMonth = monthAt(month, -1)
  const previous = tab === 'transactions' ? 0 : reportFor(operationsForMonth(ledger, previousMonth, currency), tab, previousMonth).total
  const categories = [...summary.categories].sort(sort === 'amount'
    ? (a, b) => b.total - a.total
    : (a, b) => (a.customName ? a.name : t(a.name)).localeCompare(b.customName ? b.name : t(b.name), locale))
  const days = daysInMonth(month)
  const names = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const monthNames = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' })
  const range = capitalize(names.format(new Date(`${month}-01T00:00:00Z`)))
  const isDetail = Boolean(category || operation)
  const money = (value: number) => formatMoney(value, currency, language, showDecimals)
  const currencies = CURRENCIES.filter(code => code !== 'EUR' || ledger.accounts.some(account => account.currency === code))

  function selectMonth(value: string) {
    setMonth(value)
    setSheet(null)
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        {isDetail && (
          <button className={styles.arrow} type="button" aria-label={t('Назад')} onClick={() => {
            if (operation) setOperation(null)
            else setCategory(null)
          }}>‹</button>
        )}
        <h1>{operation?.customName ? operation.name : category?.customName && !operation ? category.name : t(operation?.name ?? category?.name ?? 'Аналитика')}</h1>
        {!isDetail && (
          <select className={styles.currency} aria-label={t('Валюта отчёта')} value={currency} onChange={event => setCurrency(event.target.value as Currency)}>
            {currencies.map(value => <option key={value}>{value}</option>)}
          </select>
        )}
      </header>
      {!isDetail && (
        <>
          <div className={styles.period}>
            <button type="button" className={styles.arrow} aria-label={t('Предыдущий месяц')} onClick={() => selectMonth(previousMonth)}>‹</button>
            <button type="button" className={styles.month} onClick={() => {
              setPickerYear(Number(month.slice(0, 4)))
              setSheet('months')
            }}>{range}<span aria-hidden="true">⌄</span></button>
            <button type="button" className={styles.arrow} aria-label={t('Следующий месяц')} onClick={() => selectMonth(monthAt(month, 1))}>›</button>
          </div>
          <SegmentedControl label={t('Раздел аналитики')} value={tab} options={TABS} onChange={setTab} />
        </>
      )}
      <div className={styles.scroll} key={operation ? 'operation' : category ? 'category' : tab + month}>
        {operation ? (
          <>
            <section className={styles.detailHero} aria-label={t('Сумма операции')}>
              <span>{operation.kind === 'transfer' ? t('Сумма перевода') : t('Сумма операции')}</span>
              <strong>{operationAmount(operation, currency, language, showDecimals)}</strong>
            </section>
            <Statistics title={t('Детали операции')}>
              <Metric label={t('Дата')}>{new Date(operation.date).toLocaleDateString(locale, { timeZone: 'UTC' })}</Metric>
              {operation.kind === 'transfer' && operation.account && operation.destination ? (
                <>
                  <Metric label={t('Со счёта')}>{accountName(operation.account, language)}</Metric>
                  <Metric label={t('На счёт')}>{accountName(operation.destination, language)}</Metric>
                </>
              ) : <Metric label={operation.kind === 'transfer' ? t('Счета') : t('Счёт')}>{operationAccountLabel(operation, language)}</Metric>}
              {operation.comment && <Metric label={t('Комментарий')}>{operation.comment}</Metric>}
            </Statistics>
          </>
        ) : category ? (
          <>
            <section className={styles.detailHero} aria-label={t('Итого по категории')}>
              <span>{range}</span><strong>{money(category.total)}</strong>
            </section>
            <OperationHistory operations={category.operations} currency={currency} onOpen={setOperation} />
          </>
        ) : tab === 'transactions' ? (
          operations.length > 0
            ? <OperationHistory operations={operations} currency={currency} onOpen={setOperation} />
            : <EmptyState tab={tab} onAdd={onAdd} />
        ) : (
          <>
            {summary.total > 0 ? (
              <section className={styles.chartCard}>
                <div className={styles.chartHeader}>
                  <h2>{tab === 'expense' ? t('Всего расходов') : t('Всего доходов')}</h2>
                  <SegmentedControl label={t('Вид графика')} value={chart} options={CHARTS} onChange={setChart} />
                </div>
                <strong className={styles.total}>{money(summary.total)}</strong>
                {chart === 'timeline'
                  ? <WeeklyChart key={`${month}-${tab}-${currency}`} weeks={summary.weeks} days={days} currency={currency} />
                  : <ShareChart categories={summary.categories} total={summary.total} />}
              </section>
            ) : <EmptyState tab={tab} onAdd={onAdd} />}
            <Statistics title={t('Сравнение периодов')}>
              <Metric label={t('В прошлом месяце')}>{money(previous)}</Metric>
              <Metric label={t('В среднем в день')}>{money(Math.round(summary.total / days))}</Metric>
            </Statistics>
            <button type="button" className={styles.month} onClick={() => setSheet('cashflow')}>{t('Денежный поток')}<span aria-hidden="true">›</span></button>
            {categories.length > 0 && (
              <>
                <div className={styles.subheader}>
                  <h2>{t('Категории')}</h2>
                  <button type="button" className={styles.secondary} aria-label={t('Сортировка категорий')}
                    onClick={() => setSheet('sort')}>{sort === 'amount' ? t('По сумме') : t('По названию')}</button>
                </div>
                <ul className={styles.categoryList}>
                  {categories.map(item => (
                    <li key={item.key}>
                      <button type="button" className={styles.row} onClick={() => setCategory(item)}>
                        {item.icon ? <CategoryIcon icon={item.icon} size="large" /> : <span className={styles.marker} aria-hidden="true">{tab === 'income' ? '+' : '−'}</span>}
                        <span className={styles.rowLabel}><strong>{item.customName ? item.name : t(item.name)}</strong><small>{t('Операций:')}{' '}{item.operations.length}</small></span>
                        <span className={styles.rowLabelRight}><strong>{money(item.total)}</strong><small>{formatShare(item.total, summary.total, language)}</small></span>
                        <span aria-hidden="true">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
      <BottomSheet open={sheet !== null} title={sheet === 'months' ? t('Выбрать месяц') : sheet === 'sort' ? t('Сортировка категорий') : t('Денежный поток')} onClose={() => setSheet(null)}>
        {sheet === 'months' && (
          <>
            <h2 className={styles.sheetHeading}>{t('Выбрать месяц')}</h2>
            <div className={styles.period}>
              <button className={styles.arrow} type="button" aria-label={t('Предыдущий год')} onClick={() => setPickerYear(year => year - 1)}>‹</button>
              <strong>{pickerYear}</strong>
              <button className={styles.arrow} type="button" aria-label={t('Следующий год')} onClick={() => setPickerYear(year => year + 1)}>›</button>
            </div>
            <div className={styles.months}>
              {MONTHS.map(code => {
                const value = `${pickerYear}-${code}`
                return (
                  <button type="button" key={code} className={styles.secondary} aria-pressed={value === month} onClick={() => selectMonth(value)}>
                    {capitalize(monthNames.format(new Date(`${value}-01T00:00:00Z`)))}
                  </button>
                )
              })}
            </div>
          </>
        )}
        {sheet === 'sort' && (
          <>
            <h2 className={styles.sheetHeading}>{t('Сортировка категорий')}</h2>
            {SORTS.map(option => (
              <button key={option.value} type="button" aria-pressed={sort === option.value} className={styles.secondary} onClick={() => {
                setSort(option.value)
                setSheet(null)
              }}>{t(option.label)}</button>
            ))}
          </>
        )}
        {sheet === 'cashflow' && (
          <>
            <h2 className={styles.sheetHeading}>{t('Денежный поток')}</h2>
            <Statistics title={t('Итоги денежного потока')}>
              <Metric label={t('Доходы')}>{money(incomes.total)}</Metric>
              <Metric label={t('Расходы')}>{money(expenses.total)}</Metric>
              <Metric label={t('Чистый поток')}>{money(incomes.total - expenses.total)}</Metric>
            </Statistics>
          </>
        )}
      </BottomSheet>
    </main>
  )
}
