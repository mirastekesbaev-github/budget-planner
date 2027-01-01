import { useI18n } from '@/shared/lib/i18n'
import { useState } from 'react'
import { formatMoney, type Currency } from '@/entities/accounts'
import { formatShare, type ReportCategory } from '../model/report'
import styles from './AnalyticsPage.module.css'

const COLORS = ['#007b73', '#b98128', '#4883a9', '#8c67a9', '#a9bec2']

export function WeeklyChart({ weeks, days, currency }: {
  weeks: readonly number[]; days: number; currency: Currency
}) {
  const { language, showDecimals, t } = useI18n()
  const [selected, setSelected] = useState<number>()
  const max = Math.max(...weeks, 1)
  const label = (index: number) => `${index * 7 + 1}–${Math.min(days, (index + 1) * 7)}`
  return (
    <div className={styles.chart} aria-label={t('Динамика по неделям')}>
      <div className={styles.bars} style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}>
        {weeks.map((amount, index) => (
          <button
            key={index}
            type="button"
            aria-label={`${label(index)}: ${formatMoney(amount, currency, language, showDecimals)}`}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            <span className={styles.barSpace}>
              <span className={styles.bar} style={{ height: `${amount / max * 100}%` }} />
            </span>
            <span>{label(index)}</span>
          </button>
        ))}
      </div>
      {selected !== undefined && selected < weeks.length && (
        <p className={styles.note} role="status">{label(selected)} · {formatMoney(weeks[selected], currency, language, showDecimals)}</p>
      )}
    </div>
  )
}

export function ShareChart({ categories, total }: { categories: readonly ReportCategory[]; total: number }) {
  const { language, t } = useI18n()
  const sorted = [...categories].sort((a, b) => b.total - a.total)
  const top = sorted.slice(0, 4)
  const portions = top.map(({ key, name, total, customName }) => ({ key, name, total, customName }))
  const remaining = sorted.slice(4).reduce((sum, category) => sum + category.total, 0)
  if (remaining) portions.push({ key: 'remaining', name: 'Остальные', total: remaining, customName: false })
  let end = 0
  const segments: string[] = []
  for (const [index, portion] of portions.entries()) {
    const start = end
    end += portion.total / total * 100
    segments.push(`${COLORS[index]} ${start}% ${index === portions.length - 1 ? 100 : end}%`)
  }

  return (
    <div className={styles.share}>
      <div className={styles.donut} style={{ background: `conic-gradient(${segments.join(', ')})` }} aria-hidden="true">
        <span>100%</span>
      </div>
      <ul className={styles.legend} aria-label={t('Доли по категориям')}>
        {portions.map((portion, index) => (
          <li key={portion.key}>
            <span className={styles.swatch} style={{ background: COLORS[index] }} aria-hidden="true" />
            <span>{portion.customName ? portion.name : t(portion.name)}</span>
            <strong>{formatShare(portion.total, total, language)}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
