import { useState } from 'react'
import { DEFAULT_CURRENCIES, DEFAULT_PREFERENCES } from '@/entities/accounts'
import type { AppPreferences, SaveLedger } from '@/entities/accounts'
import { LANGUAGES, useI18n } from '@/shared/lib/i18n'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import styles from './SettingsPage.module.css'

const CURRENCY_NAMES = { KZT: 'Казахстанский тенге', USD: 'Доллар США' } as const

export function SettingsPage({ preferences, save }: { preferences: AppPreferences; save: SaveLedger }) {
  const { t } = useI18n()
  const [field, setField] = useState<keyof AppPreferences>('language')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const selectedLanguage = LANGUAGES.find(option => option.id === preferences.language)?.name
  const title = field === 'language' ? t('Выберите язык') : t('Выберите валюту')

  function show(next: keyof AppPreferences) {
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
      <BottomSheet open={open} title={title} onClose={() => setOpen(false)}>
        <h2>{title}</h2>
        {field === 'language' ? LANGUAGES.map(option => (
          <button key={option.id} type="button" className={styles.row} aria-pressed={preferences.language === option.id} disabled={busy}
            onClick={() => { void choose({ language: option.id }) }}>
            <span className={styles.language} aria-hidden="true">{option.id.toUpperCase()}</span>
            <strong lang={option.id}>{option.name}</strong>
            {preferences.language === option.id && <span className={styles.value} aria-hidden="true">✓</span>}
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
