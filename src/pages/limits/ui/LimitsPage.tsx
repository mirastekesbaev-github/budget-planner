import { useI18n } from '@/shared/lib/i18n'
import { useState } from 'react'
import { formatMoney, parseMinor } from '@/entities/accounts'
import type { BudgetLimits, Ledger, LimitPeriod, SaveLedger } from '@/entities/accounts'
import { configuredCategories, type Category } from '@/entities/expense-categories'
import { applyKey, formatAmount } from '@/shared/lib/amount-input'
import { toDay } from '@/shared/lib/calendar-day'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { CategoryIcon } from '@/shared/ui/category-icon'
import { Keypad } from '@/shared/ui/keypad'
import styles from './LimitsPage.module.css'
import { DEFAULT_LIMITS, expenseProgress, periodBounds } from '../model/progress'

const TOTAL = 'total'
const PERIODS: readonly [LimitPeriod, string][] = [['month', 'Месяц'], ['week', 'Неделя']]
const WEEKDAYS = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]
const MONTH_DAYS = Array.from({ length: 31 }, (_, index) => index + 1)
const PREVIEW_ORDER = ['groceries', 'transport', 'cafe', 'utilities', 'health', 'gifts', 'leisure', 'coffee']

function rangeLabel(bounds: { start: string; end: string }, limits: BudgetLimits, locale: string): string {
  const start = new Date(bounds.start)
  if (limits.period === 'month' && limits.monthStart === 1) {
    const label = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(start)
    return label[0].toUpperCase() + label.slice(1)
  }
  const last = new Date(bounds.end)
  last.setUTCDate(last.getUTCDate() - 1)
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' })
  return `${day.format(start)} – ${day.format(last)}`
}

function Progress({ used, limit }: { used: number; limit: number }) {
  const ratio = Math.min(used / limit, 1)
  return (
    <span className={styles.track} aria-hidden="true">
      <span className={used > limit ? styles.over : styles.meter} style={{ width: `${ratio * 100}%` }} />
    </span>
  )
}

function LimitEditor({ title, category, initial, period, busy, onBack, onSave }: {
  title: string
  category?: Category
  initial: number
  period: LimitPeriod
  busy: boolean
  onBack: () => void
  onSave: (amount: number) => void
}) {
  const { language, t } = useI18n()
  const [value, setValue] = useState(initial ? String(initial / 100) : '')
  const amount = parseMinor(value)
  return (
    <>
      <header className={styles.header}>
        <button type="button" className={styles.back} aria-label={t('Назад к лимитам')} disabled={busy} onClick={onBack}>‹</button>
        <h1>{title}</h1>
      </header>
      <div className={styles.editor}>
        {category && <CategoryIcon icon={category.icon} size="large" />}
        <label htmlFor="limit-amount">{period === 'month' ? t('Лимит на месяц') : t('Лимит на неделю')}</label>
        <div className={styles.editorAmount}>
          <input
            id="limit-amount"
            readOnly
            inputMode="none"
            value={formatAmount(value, language)}
            onKeyDown={event => {
              const key = event.key
              if (key === 'Backspace' || key === '.' || key === ',' || /^\d$/.test(key)) {
                event.preventDefault()
                const normalized = key === 'Backspace' ? 'backspace' : key === ',' ? '.' : key
                setValue(current => applyKey(current, normalized as Parameters<typeof applyKey>[1]))
              }
            }}
          />
          <span aria-hidden="true">₸</span>
        </div>
        <p className={styles.note}>{category ? t('В лимит попадают расходы этой категории.') : t('Расходы за период сравниваются с этой суммой.')}</p>
        <Keypad onKey={key => setValue(current => applyKey(current, key))} />
      </div>
      {initial > 0 && <button type="button" className={styles.remove} disabled={busy} onClick={() => onSave(0)}>{t('Снять лимит')}</button>}
      <button type="button" className={styles.primary} disabled={busy || amount === null || amount <= 0} onClick={() => {
        if (amount !== null && amount > 0) onSave(amount)
      }}>{t('Сохранить лимит')}</button>
    </>
  )
}

type LimitsPageProps = {
  ledger: Ledger
  target: string | null
  onTarget: (target: string | null) => void
  save: SaveLedger
}

export function LimitsPage({ ledger, target, onTarget, save }: LimitsPageProps) {
  const { language, locale, showDecimals, t } = useI18n()
  const [drawer, setDrawer] = useState<'settings' | 'period' | 'start'>('settings')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const limits = ledger.limits ?? DEFAULT_LIMITS
  const period = limits.period
  const startDay = limits.period === 'month' ? limits.monthStart : limits.weekStart
  const bounds = periodBounds(toDay(new Date()), limits.period, startDay)
  const { total, categories } = expenseProgress(ledger, bounds)
  const amounts = limits.amounts[limits.period]
  const totalLimit = amounts[TOTAL] ?? 0
  const categoriesWithSettings = configuredCategories('expense', ledger.categories)
    .filter(category => !category.hidden || Boolean(amounts[category.id]))
  const categoryOrder = [
    ...PREVIEW_ORDER.flatMap(id => categoriesWithSettings.filter(category => category.id === id)),
    ...categoriesWithSettings.filter(category => !PREVIEW_ORDER.includes(category.id)),
  ]
  const selected = categoriesWithSettings.find(category => category.id === target)
  const tenge = (amount: number) => formatMoney(amount, 'KZT', language, showDecimals)
  const remaining = (spent: number, limit: number) => spent <= limit
    ? t('Осталось {0}', tenge(limit - spent))
    : t('Сверх лимита на {0}', tenge(spent - limit))

  function go(next: string | null) {
    setError('')
    onTarget(next)
  }

  async function update(change: (current: BudgetLimits) => BudgetLimits, done?: () => void) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await save(current => ({ ...current, limits: change(current.limits ?? DEFAULT_LIMITS) }))
      done?.()
    } catch {
      setError(t('Не удалось сохранить настройки лимитов.'))
    } finally {
      setBusy(false)
    }
  }

  function setAmount(key: string, amount: number) {
    const activePeriod = limits.period
    void update(current => {
      const next = { ...current.amounts[activePeriod] }
      if (amount === 0) delete next[key]
      else next[key] = amount
      return { ...current, amounts: { ...current.amounts, [activePeriod]: next } }
    }, () => go(null))
  }

  const settingsTitle = drawer === 'period' ? t('Период лимитов') : drawer === 'start'
    ? limits.period === 'month' ? t('Начало месяца') : t('Начало недели') : t('Настройки лимитов')
  return (
    <main className={styles.page}>
      {target ? (
        <LimitEditor
          key={target}
          title={selected?.customName ? selected.name : t(selected?.name ?? 'Общий лимит')}
          category={selected}
          initial={amounts[target] ?? 0}
          period={period}
          busy={busy}
          onBack={() => go(null)}
          onSave={amount => setAmount(target, amount)}
        />
      ) : (
        <>
          <header className={styles.header}>
            <h1>{t('Лимиты')}</h1>
            <button type="button" className={styles.secondary} aria-label={t('Настройки лимитов')} onClick={() => {
              setDrawer('settings')
              setDrawerOpen(true)
            }}>{t('Настройки')}</button>
          </header>
          <div className={styles.scroll}>
            <section className={styles.hero} aria-label={t('Общий лимит')}>
              <span className={styles.time}>{rangeLabel(bounds, limits, locale)}</span>
              <strong>{totalLimit ? tenge(total) : t('Лимит пока не задан')}</strong>
              <span>{totalLimit ? t('из {0} · {1}', tenge(totalLimit), remaining(total, totalLimit))
                : t(period === 'month' ? 'Задайте общий лимит на месяц' : 'Задайте общий лимит на неделю')}</span>
              {totalLimit > 0 && <Progress used={total} limit={totalLimit} />}
              <button type="button" className={styles.secondary} onClick={() => go(TOTAL)}>
                {totalLimit ? t('Изменить общий лимит') : t('Установить общий лимит')}
              </button>
            </section>
            <div className={styles.sectionHeader}>
              <h2>{t('По категориям')}</h2><span>{limits.period === 'month' ? t('Месяц') : t('Неделя')} · KZT</span>
            </div>
            <div className={styles.grid}>
              {categoryOrder.map(category => {
                const used = categories.get(category.id) ?? 0
                const limit = amounts[category.id] ?? 0
                return (
                  <button key={category.id} type="button" className={styles.card} onClick={() => go(category.id)}>
                    <span className={styles.category}><CategoryIcon icon={category.icon} size="large" />{category.customName ? category.name : t(category.name)}</span>
                    {limit ? (
                      <>
                        <span className={used > limit ? styles.warning : styles.progressText}>{t('{0} из {1}', tenge(used), tenge(limit))}</span>
                        <Progress used={used} limit={limit} />
                        <span className={used > limit ? styles.warning : styles.caption}>{remaining(used, limit)}</span>
                      </>
                    ) : <span className={styles.progressText}>{t('Установить лимит')}</span>}
                  </button>
                )
              })}
            </div>
          </div>
          <BottomSheet open={drawerOpen} title={settingsTitle} onClose={() => setDrawerOpen(false)}>
            <h2 className={styles.sheetTitle}>{settingsTitle}</h2>
            {drawer === 'settings' && (
              <>
                <button type="button" className={styles.option} onClick={() => setDrawer('period')}>{t('Период лимитов')}{' '}<strong>{limits.period === 'month' ? t('Месяц') : t('Неделя')}</strong></button>
                <button type="button" className={styles.option} onClick={() => setDrawer('start')}>{t('Начало периода')}{' '}<strong>{limits.period === 'month' ? t('{0}-е число', limits.monthStart) : t(WEEKDAYS[limits.weekStart])}</strong></button>
                <p className={styles.note}>{t('Лимиты повторяются с началом каждого периода.')}</p>
              </>
            )}
            {drawer === 'period' && PERIODS.map(([id, label]) => (
              <button key={id} type="button" className={styles.option} aria-pressed={limits.period === id} disabled={busy}
                onClick={() => { void update(current => ({ ...current, period: id }), () => setDrawer('settings')) }}>
                {t(label)}{limits.period === id && <span aria-hidden="true">✓</span>}
              </button>
            ))}
            {drawer === 'start' && (limits.period === 'month' ? (
              <>
                <div className={styles.days}>
                  {MONTH_DAYS.map(day => (
                    <button key={day} type="button" className={styles.option} aria-pressed={limits.monthStart === day} disabled={busy}
                      onClick={() => { void update(current => ({ ...current, monthStart: day }), () => setDrawer('settings')) }}>{day}</button>
                  ))}
                </div>
                <p className={styles.note}>{t('Если в месяце нет этой даты, период начинается в последний день.')}</p>
              </>
            ) : WEEK_ORDER.map(day => (
              <button key={day} type="button" className={styles.option} aria-pressed={limits.weekStart === day} disabled={busy}
                onClick={() => { void update(current => ({ ...current, weekStart: day }), () => setDrawer('settings')) }}>{t(WEEKDAYS[day])}</button>
            )))}
            {drawer !== 'settings' && <button type="button" className={styles.secondary} onClick={() => setDrawer('settings')}>{t('Назад')}</button>}
            {drawerOpen && error && <p role="alert" className={styles.warning}>{error}</p>}
          </BottomSheet>
        </>
      )}
      {!drawerOpen && error && <p role="alert" className={styles.warning}>{error}</p>}
    </main>
  )
}
