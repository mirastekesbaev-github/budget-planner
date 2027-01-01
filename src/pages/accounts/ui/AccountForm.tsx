import { useI18n } from '@/shared/lib/i18n'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { AccountIcon, BANK_OPTIONS, DEFAULT_CURRENCIES, CURRENCY_SYMBOL, parseMinor } from '@/entities/accounts'
import type { Account, AccountAppearance, AccountDetails, Currency, DefaultCurrency } from '@/entities/accounts'
import type { BankId } from '@/shared/ui/bank-icon'
import type { MonogramTone } from '@/shared/ui/monogram'
import styles from './AccountsPage.module.css'

const TONES: readonly [MonogramTone, string][] = [
  ['yellow', 'Золотой'], ['green', 'Зелёный'], ['red', 'Красный'], ['gray', 'Серый'], ['mint', 'Бирюзовый'],
]

type Props = {
  account?: Account
  defaultCurrency: DefaultCurrency
  canEditCurrency: boolean
  busy: boolean
  onSubmit: (details: AccountDetails, initialMinor: number) => void
}

export function AccountForm({ account, defaultCurrency, canEditCurrency, busy, onSubmit }: Props) {
  const { language, t } = useI18n()
  const [name, setName] = useState(account?.name ?? '')
  const [currency, setCurrency] = useState<Currency>(account?.currency ?? defaultCurrency)
  const currencies = account?.currency === 'EUR' ? [...DEFAULT_CURRENCIES, 'EUR'] : DEFAULT_CURRENCIES
  const [bank, setBank] = useState<BankId | ''>(account?.icon.kind === 'bank' ? account.icon.bank : '')
  const [tone, setTone] = useState<MonogramTone>(account?.icon.kind === 'monogram' ? account.icon.tone : 'yellow')
  const [balance, setBalance] = useState('')
  const [error, setError] = useState('')
  const icon: AccountAppearance = bank
    ? { kind: 'bank', bank }
    : { kind: 'monogram', initial: CURRENCY_SYMBOL[currency], tone }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const initialMinor = balance.trim() ? parseMinor(balance) : 0
    if (!name.trim() || initialMinor === null) {
      setError(!name.trim() ? t('Введите название счёта.') : t('Введите сумму с точностью до двух знаков.'))
      return
    }
    setError('')
    onSubmit({ name, currency, icon }, initialMinor)
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label className={styles.field}>
        <span>{t('Название счёта')}</span>
        <input value={name} onChange={event => setName(event.target.value)} maxLength={60} placeholder={t('Например, Наличные')} required />
      </label>
      <label className={styles.field}>
        <span>{t('Валюта')}</span>
        <select value={currency} disabled={!canEditCurrency} onChange={event => setCurrency(event.target.value as Currency)}>
          {currencies.map(code => <option key={code}>{code}</option>)}
        </select>
      </label>
      {!canEditCurrency && <p className={styles.hint}>{t('Валюту можно изменить у счёта с нулевым балансом и без операций.')}</p>}
      {!account && (
        <label className={styles.field}>
          <span>{t('Начальный баланс')}</span>
          <input inputMode="decimal" value={balance} onChange={event => setBalance(event.target.value)} placeholder={language === 'en' ? '0.00' : '0,00'} />
        </label>
      )}
      <div className={styles.appearance}>
        <label className={styles.field}>
          <span>{t('Иконка счёта')}</span>
          <select value={bank} onChange={event => setBank(event.target.value as BankId | '')}>
            <option value="">{t('Символ валюты')}</option>
            {BANK_OPTIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <AccountIcon account={{ icon }} size="large" />
      </div>
      {!bank && (
        <label className={styles.field}>
          <span>{t('Цвет иконки')}</span>
          <select value={tone} onChange={event => setTone(event.target.value as MonogramTone)}>
            {TONES.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
          </select>
        </label>
      )}
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <button className={styles.primary} type="submit" disabled={busy}>{account ? t('Сохранить') : t('Добавить счёт')}</button>
    </form>
  )
}
