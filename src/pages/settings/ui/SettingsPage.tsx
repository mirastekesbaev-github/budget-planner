import { useState } from 'react'
import { DEFAULT_CURRENCIES, DEFAULT_PREFERENCES } from '@/entities/accounts'
import type { AppPreferences, Ledger, SaveLedger } from '@/entities/accounts'
import { LANGUAGES, useI18n } from '@/shared/lib/i18n'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { CategorySettings } from './CategorySettings'
import { DataSettings } from './DataSettings'
import styles from './SettingsPage.module.css'

const CURRENCY_NAMES = { KZT: 'Казахстанский тенге', USD: 'Доллар США' } as const
const THEMES = { system: 'Системная', light: 'Светлая', dark: 'Тёмная' } as const
type Picker = 'language' | 'defaultCurrency' | 'theme'
type Page = 'home' | 'expense' | 'income' | 'data' | 'about'

export function SettingsPage({ ledger, preferences, save, newId, resetDraft }: {
  ledger: Ledger; preferences: AppPreferences; save: SaveLedger; newId: () => string; resetDraft: () => void
}) {
  const { t } = useI18n()
  const [page, setPage] = useState<Page>('home')
  const [field, setField] = useState<Picker>('language')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const selectedLanguage = LANGUAGES.find(option => option.id === preferences.language)?.name
  const theme = preferences.theme ?? 'light'
  const title = field === 'language' ? t('Выберите язык') : field === 'theme' ? t('Тема оформления') : t('Выберите валюту')

  function show(next: Picker) {
    setField(next)
    setError(false)
    setOpen(true)
  }

  async function choose(next: Partial<AppPreferences>) {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      await save(current => ({
        ...current,
        preferences: { ...(current.preferences ?? DEFAULT_PREFERENCES), ...next },
      }))
      setOpen(false)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  const back = () => setPage('home')
  if (page === 'expense' || page === 'income') {
    return <main className={styles.page}><CategorySettings ledger={ledger} kind={page} save={save} newId={newId} back={back} /></main>
  }
  if (page === 'data') {
    return <main className={styles.page}><DataSettings ledger={ledger} save={save} resetDraft={resetDraft} back={back} /></main>
  }
  if (page === 'about') {
    return (
      <main className={styles.page}>
        <button className={styles.action} type="button" onClick={back}>{t('Назад')}</button>
        <h1>{t('О приложении')}</h1>
        <h2>Budget Planner</h2>
        <p className={styles.hint}>{t('Планирование бюджета, учёт счетов и анализ расходов.')}</p>
        <p className={styles.hint}>{t('Данные сохраняются в этом браузере. Резервную копию можно перенести на другое устройство.')}</p>
      </main>
    )
  }
  return (
    <main className={styles.page}>
      <h1>{t('Настройки')}</h1>
      <button type="button" className={styles.row} onClick={() => show('language')}>
        <span className={styles.language} aria-hidden="true">{preferences.language.toUpperCase()}</span>
        <strong>{t('Язык интерфейса')}</strong>
        <span className={styles.value}>{selectedLanguage}</span><span aria-hidden="true">›</span>
      </button>
      <button type="button" className={styles.row} onClick={() => show('defaultCurrency')}>
        <span className={styles.currency} aria-hidden="true">{preferences.defaultCurrency === 'KZT' ? '₸' : '$'}</span>
        <strong>{t('Валюта по умолчанию')}</strong>
        <span className={styles.value}>{preferences.defaultCurrency}</span><span aria-hidden="true">›</span>
      </button>
      <p className={styles.hint}>{t('Эта валюта подставляется при создании счёта. Валюта существующих счетов сохраняется.')}</p>
      <button type="button" className={styles.row} onClick={() => show('theme')}>
        <strong>{t('Тема оформления')}</strong><span className={styles.value}>{t(THEMES[theme])}</span><span aria-hidden="true">›</span>
      </button>
      <label className={styles.row}>
        <strong>{t('Два знака после запятой')}</strong>
        <input type="checkbox" role="switch" checked={preferences.showDecimals ?? true} disabled={busy}
          onChange={event => { void choose({ showDecimals: event.target.checked }) }} />
      </label>
      <h2>{t('Категории')}</h2>
      <button type="button" className={styles.row} onClick={() => setPage('expense')}><strong>{t('Категории расходов')}</strong><span aria-hidden="true">›</span></button>
      <button type="button" className={styles.row} onClick={() => setPage('income')}><strong>{t('Категории доходов')}</strong><span aria-hidden="true">›</span></button>
      <button type="button" className={styles.row} onClick={() => setPage('data')}><strong>{t('Данные')}</strong><span aria-hidden="true">›</span></button>
      <button type="button" className={styles.row} onClick={() => setPage('about')}><strong>{t('О приложении')}</strong><span aria-hidden="true">›</span></button>
      {!open && error && <p role="alert" className={styles.error}>{t('Не удалось сохранить настройки.')}</p>}
      <BottomSheet open={open} title={title} onClose={() => setOpen(false)}>
        <h2>{title}</h2>
        {field === 'language' ? LANGUAGES.map(option => (
          <button key={option.id} type="button" className={styles.row} aria-pressed={preferences.language === option.id} disabled={busy}
            onClick={() => { void choose({ language: option.id }) }}>
            <span className={styles.language} aria-hidden="true">{option.id.toUpperCase()}</span>
            <strong lang={option.id}>{option.name}</strong>
            {preferences.language === option.id && <span className={styles.value} aria-hidden="true">✓</span>}
          </button>
        )) : field === 'theme' ? Object.entries(THEMES).map(([value, label]) => (
          <button key={value} type="button" className={styles.row} aria-pressed={theme === value} disabled={busy}
            onClick={() => { void choose({ theme: value as keyof typeof THEMES }) }}>
            <strong>{t(label)}</strong>{theme === value && <span aria-hidden="true">✓</span>}
          </button>
        )) : DEFAULT_CURRENCIES.map(code => (
          <button key={code} type="button" className={styles.row} aria-pressed={preferences.defaultCurrency === code} disabled={busy}
            onClick={() => { void choose({ defaultCurrency: code }) }}>
            <span className={styles.currency} aria-hidden="true">{code === 'KZT' ? '₸' : '$'}</span>
            <strong>{t(CURRENCY_NAMES[code])}</strong><span className={styles.value}>{code}</span>
            {preferences.defaultCurrency === code && <span aria-hidden="true">✓</span>}
          </button>
        ))}
        {error && <p role="alert" className={styles.error}>{t('Не удалось сохранить настройки.')}</p>}
      </BottomSheet>
    </main>
  )
}
