import { useRef, useState } from 'react'
import type { Ledger, SaveLedger } from '@/entities/accounts'
import { toDay } from '@/shared/lib/calendar-day'
import { useI18n } from '@/shared/lib/i18n'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { createBackup, exportTransactions, readBackup, removeAllData, removeTransactions } from '../model/data'
import styles from './SettingsPage.module.css'

type Confirmation = { kind: 'restore'; ledger: Ledger } | { kind: 'transactions' | 'all' }

function download(content: string, suffix: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const link = document.createElement('a')
  link.href = url
  link.download = `budget-planner-${toDay(new Date())}.${suffix}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function DataSettings({ ledger, save, resetDraft, back }: {
  ledger: Ledger; save: SaveLedger; resetDraft: () => void; back: () => void
}) {
  const { t } = useI18n()
  const upload = useRef<HTMLInputElement>(null)
  const [confirmation, setConfirmation] = useState<Confirmation>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const title = confirmation?.kind === 'restore' ? t('Восстановить резервную копию')
    : confirmation?.kind === 'transactions' ? t('Удалить все операции') : t('Удалить все данные')

  async function stageBackup(file: File) {
    setError('')
    try {
      const saved = readBackup(await file.text())
      if (!saved) throw new Error()
      setConfirmation({ kind: 'restore', ledger: saved })
    } catch {
      setError(t('Не удалось прочитать резервную копию.'))
    }
  }

  async function confirm() {
    if (!confirmation || busy) return
    setBusy(true)
    setError('')
    try {
      await save(confirmation.kind === 'restore' ? () => confirmation.ledger
        : confirmation.kind === 'transactions' ? removeTransactions : removeAllData)
      resetDraft()
      setConfirmation(undefined)
    } catch {
      setError(t('Не удалось изменить данные.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button className={styles.action} type="button" onClick={back} disabled={busy}>{t('Назад')}</button>
      <h1>{t('Данные')}</h1>
      <button type="button" className={styles.row} onClick={() => download(createBackup(ledger), 'json', 'application/json')}>
        <strong>{t('Сохранить резервную копию')}</strong>
      </button>
      <button type="button" className={styles.row} onClick={() => upload.current?.click()}>
        <strong>{t('Восстановить резервную копию')}</strong>
      </button>
      <input ref={upload} type="file" hidden accept=".json,application/json" aria-label={t('Файл резервной копии')} onChange={event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        if (file) void stageBackup(file)
      }} />
      <button type="button" className={styles.row} onClick={() => download(exportTransactions(ledger), 'csv', 'text/csv;charset=utf-8')}>
        <strong>{t('Экспорт в CSV')}</strong>
      </button>
      <h2>{t('Удаление данных')}</h2>
      <button type="button" className={`${styles.row} ${styles.error}`} onClick={() => {
        setError('')
        setConfirmation({ kind: 'transactions' })
      }}><strong>{t('Удалить все операции')}</strong></button>
      <button type="button" className={`${styles.row} ${styles.error}`} onClick={() => {
        setError('')
        setConfirmation({ kind: 'all' })
      }}><strong>{t('Удалить все данные')}</strong></button>
      {!confirmation && error && <p className={styles.error} role="alert">{error}</p>}
      <BottomSheet open={Boolean(confirmation)} title={title} onClose={() => { if (!busy) setConfirmation(undefined) }}>
        <h2>{title}</h2>
        <p className={styles.hint}>{confirmation?.kind === 'restore'
          ? t('Данные из файла заменят счета, операции, категории, лимиты и настройки на этом устройстве.')
          : confirmation?.kind === 'transactions'
            ? t('История будет удалена, а счета вернутся к начальным остаткам. Категории и лимиты сохранятся.')
            : t('Счета, операции, категории и лимиты будут удалены. Настройки интерфейса сохранятся.')}</p>
        {confirmation && error && <p className={styles.error} role="alert">{error}</p>}
        <button type="button" className={confirmation?.kind === 'restore' ? styles.primary : styles.danger} disabled={busy}
          onClick={() => { void confirm() }}>{confirmation?.kind === 'restore' ? t('Восстановить') : t('Подтвердить удаление')}</button>
        <button type="button" className={styles.action} disabled={busy} onClick={() => setConfirmation(undefined)}>{t('Отмена')}</button>
      </BottomSheet>
    </>
  )
}
