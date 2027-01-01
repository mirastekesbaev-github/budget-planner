import { useI18n } from '@/shared/lib/i18n'
import { useState } from 'react'
import {
  AccountIcon, accountName, addAccount, canChangeCurrency, correctBalance, deleteAccount, editAccount,
  entryKind, formatMoney, moveAccount, parseMinor, recordTransaction, setAccountFlag,
} from '@/entities/accounts'
import type { Account, Currency, DefaultCurrency, Ledger, SaveLedger } from '@/entities/accounts'
import { findCategory } from '@/entities/expense-categories'
import { applyKey, formatAmount } from '@/shared/lib/amount-input'
import { formatDay, toDay } from '@/shared/lib/calendar-day'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { Keypad } from '@/shared/ui/keypad'
import { AccountForm } from './AccountForm'
import styles from './AccountsPage.module.css'

export type AccountsRoute =
  | { view: 'list' | 'create' | 'sort' }
  | { view: 'detail' | 'edit' | 'balance' | 'deposit'; id: string }

type AccountsPageProps = {
  ledger: Ledger
  route: AccountsRoute
  onRoute: (route: AccountsRoute) => void
  save: SaveLedger
  newId: () => string
  defaultCurrency: DefaultCurrency
  onCreateDone: () => void
  onCreateCancel: () => void
}

const LIST = { view: 'list' } as const

type AccountListProps = {
  accounts: readonly Account[]
  open: (id: string) => void
  sorting?: boolean
  busy: boolean
  move: (id: string, direction: -1 | 1) => void
}

function AccountList({ accounts, open, sorting, busy, move }: AccountListProps) {
  const { language, showDecimals, t } = useI18n()
  return (
    <ul className={styles.list}>
      {accounts.map((account, index) => (
        <li key={account.id} className={styles.row}>
          <button type="button" className={styles.rowButton} onClick={() => open(account.id)} disabled={sorting}>
            <AccountIcon account={account} size="large" />
            <span className={styles.rowName}>{accountName(account, language)}</span>
            <span className={styles.rowAmount}>{formatMoney(account.balanceMinor, account.currency, language, showDecimals)}</span>
            {!sorting && <span className={styles.chevron} aria-hidden="true">›</span>}
          </button>
          {sorting && (
            <div className={styles.order}>
              <button type="button" onClick={() => move(account.id, -1)} aria-label={t('Поднять: {0}', accountName(account, language))} disabled={busy || index === 0}>↑</button>
              <button type="button" onClick={() => move(account.id, 1)} aria-label={t('Опустить: {0}', accountName(account, language))} disabled={busy || index === accounts.length - 1}>↓</button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

function AccountBalance({ account, deposit, busy, onSubmit }: {
  account: Account; deposit: boolean; busy: boolean; onSubmit: (amountMinor: number) => void
}) {
  const { language, t } = useI18n()
  const [amount, setAmount] = useState(deposit ? '' : String(account.balanceMinor / 100))
  const parsed = parseMinor(amount || '0')
  return (
    <div className={styles.amountForm}>
      <div className={styles.balanceInput}>
        <p>{accountName(account, language)}</p>
        <label htmlFor="account-amount">{deposit ? t('Сумма поступления') : t('Новый остаток')}</label>
        <input
          id="account-amount"
          value={formatAmount(amount, language)}
          inputMode="none"
          readOnly
          onKeyDown={event => {
            const key = event.key
            if (key === 'Backspace' || key === ',' || key === '.' || /^[0-9]$/.test(key)) {
              event.preventDefault()
              setAmount(current => enterAmount(current, key))
            }
          }}
        />
        <span>{account.currency}</span>
      </div>
      <p className={styles.hint}>{deposit ? t('Пополнение появится в истории счёта как поступление.') : t('Разница будет записана как корректировка баланса.')}</p>
      {!deposit && (
        <button className={styles.secondary} type="button" onClick={() => setAmount(value => value.startsWith('-') ? value.slice(1) : `-${value || '0'}`)}>{t('Изменить знак')}</button>
      )}
      <Keypad onKey={key => setAmount(current => enterAmount(current, key))} />
      <button className={styles.primary} type="button" disabled={busy || parsed === null || (deposit && parsed <= 0)} onClick={() => { if (parsed !== null) onSubmit(parsed) }}>
        {deposit ? t('Записать пополнение') : t('Сохранить баланс')}
      </button>
    </div>
  )
}

function enterAmount(value: string, key: string): string {
  if (key === 'Backspace' || key === 'backspace') return value.slice(0, -1)
  const normalized = key === ',' ? '.' : key
  if (normalized !== '.' && !/^[0-9]$/.test(normalized)) return value
  const prefix = value.startsWith('-') ? '-' : ''
  return prefix + applyKey(value.slice(prefix.length), normalized as Parameters<typeof applyKey>[1])
}

export function AccountsPage({ ledger, route, onRoute, save, newId, defaultCurrency, onCreateDone, onCreateCancel }: AccountsPageProps) {
  const { language, showDecimals, t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showArchive, setShowArchive] = useState(false)
  const [sheet, setSheet] = useState<'more' | 'archive' | 'delete' | null>(null)
  const account = 'id' in route ? ledger.accounts.find(item => item.id === route.id) : undefined
  const active = ledger.accounts.filter(item => !item.archived)
  const archived = ledger.accounts.filter(item => item.archived)
  const title = route.view === 'create' ? t('Добавить счёт')
    : route.view === 'edit' ? t('Редактировать счёт')
    : route.view === 'deposit' ? t('Пополнить счёт')
    : route.view === 'balance' ? t('Изменить баланс')
    : route.view === 'detail' ? account ? accountName(account, language) : t('Счёт') : t('Счета')

  function go(next: AccountsRoute) {
    setError('')
    setSheet(null)
    onRoute(next)
  }

  async function change(action: Parameters<SaveLedger>[0], done?: () => void) {
    if (busy) return
    setError('')
    setBusy(true)
    try {
      await save(action)
      done?.()
    } catch (cause) {
      setError(cause instanceof Error ? t(cause.message) : t('Не удалось сохранить изменения.'))
    } finally {
      setBusy(false)
    }
  }

  const open = (id: string) => go({ view: 'detail', id })
  const back = () => {
    if (route.view === 'create') onCreateCancel()
    else if (account && route.view !== 'detail') open(account.id)
    else go(LIST)
  }

  function overview() {
    const totals = new Map<Currency, number>()
    for (const item of active) if (item.includeInTotal) {
      totals.set(item.currency, (totals.get(item.currency) ?? 0) + item.balanceMinor)
    }
    if (!totals.size) totals.set(defaultCurrency, 0)
    return (
      <div className={styles.overview}>
        <section className={styles.hero} aria-label={t('Общий баланс')}>
          <p>{t('Общий баланс')}</p>
          {[...totals].map(([currency, minor]) => <strong key={currency}>{formatMoney(minor, currency, language, showDecimals)}</strong>)}
          <small>{t('Сумма активных счетов, включённых в общий баланс')}</small>
        </section>
        <h2 className={styles.subheading}>{t('Активные счета')}</h2>
        {active.length ? (
          <AccountList accounts={active} open={open} sorting={route.view === 'sort'} busy={busy} move={(id, direction) => { void change(current => moveAccount(current, id, direction)) }} />
        ) : <p className={styles.hint}>{t('Активных счетов пока нет.')}</p>}
        {archived.length > 0 && route.view !== 'sort' && (
          <>
            <button type="button" className={styles.secondary} aria-expanded={showArchive} onClick={() => setShowArchive(value => !value)}>{t('Архивные счета ·')}{' '}{archived.length}
            </button>
            {showArchive && <AccountList accounts={archived} open={open} busy={busy} move={() => undefined} />}
          </>
        )}
      </div>
    )
  }

  function details(item: Account) {
    const entries = ledger.entries.filter(entry => entry.accountId === item.id).reverse().sort((a, b) => b.date.localeCompare(a.date))
    const today = toDay(new Date())
    const deletable = canChangeCurrency(ledger, item)
    return (
      <>
        <section className={styles.hero} aria-label={t('Текущий баланс')}>
          <div className={styles.heroLabel}><p>{t('Текущий баланс')}</p><AccountIcon account={item} /></div>
          <strong>{formatMoney(item.balanceMinor, item.currency, language, showDecimals)}</strong>
          <small>{item.archived ? t('Архивный счёт') : item.currency}</small>
        </section>
        {item.archived ? (
          <button type="button" className={styles.secondary} disabled={busy} onClick={() => { void change(current => setAccountFlag(current, item.id, 'archived', false)) }}>{t('Восстановить счёт')}{' '}</button>
        ) : (
          <>
            <div className={styles.actions}>
              <button type="button" onClick={() => go({ view: 'deposit', id: item.id })}>{t('Пополнить')}<small>{t('Записать поступление')}</small></button>
              <button type="button" onClick={() => go({ view: 'balance', id: item.id })}>{t('Изменить баланс')}<small>{t('Сверить остаток')}</small></button>
              <button type="button" onClick={() => go({ view: 'edit', id: item.id })}>{t('Редактировать')}<small>{t('Название, валюта и цвет')}</small></button>
              <button type="button" onClick={() => setSheet('more')}>{t('Ещё')}<small>{t('Архив и удаление')}</small></button>
            </div>
            <label className={styles.toggle}>
              <span>{t('В общем балансе')}</span>
              <input type="checkbox" role="switch" checked={item.includeInTotal} disabled={busy} onChange={event => {
                const checked = event.target.checked
                void change(current => setAccountFlag(current, item.id, 'includeInTotal', checked))
              }} />
            </label>
          </>
        )}
        <h2 className={styles.subheading}>{t('Операции')}</h2>
        {entries.length ? (
          <ul className={styles.list}>
            {entries.map(entry => {
              const kind = entryKind(entry)
              const category = kind === 'expense' || kind === 'income' ? findCategory(kind, entry.categoryId, entry.label, ledger.categories) : undefined
              const name = category?.customName ? category.name : t(category?.name ?? entry.label)
              return (
              <li key={entry.id} className={styles.entry}>
                <div><strong>{entry.label.startsWith('Перевод · ') ? t('Перевод · {0}', entry.label.slice('Перевод · '.length)) : name}</strong><small>{formatDay(entry.date, today, language)}{entry.comment && ` · ${entry.comment}`}</small></div>
                <span className={entry.amountMinor > 0 ? styles.positive : undefined}>
                  {entry.amountMinor > 0 && '+'}{formatMoney(entry.amountMinor, item.currency, language, showDecimals)}
                </span>
              </li>
              )
            })}
          </ul>
        ) : <p className={styles.hint}>{t('Операций пока нет.')}</p>}
        <BottomSheet open={sheet !== null} title={sheet === 'delete' ? t('Удалить счёт?') : sheet === 'archive' ? t('Архивировать счёт?') : t('Действия со счётом')} onClose={() => setSheet(null)}>
          <h2 className={styles.subheading}>{sheet === 'delete' ? t('Удалить «{0}»?', item.name) : sheet === 'archive' ? t('Архивировать счёт?') : t('Действия со счётом')}</h2>
          {sheet === 'more' && (
            <>
              <button type="button" className={styles.secondary} onClick={() => setSheet('archive')}>{t('Архивировать счёт')}</button>
              {deletable ? (
                <button type="button" className={styles.danger} onClick={() => setSheet('delete')}>{t('Удалить счёт')}</button>
              ) : <p className={styles.hint}>{t('Удалить можно счёт с нулевым балансом и без операций.')}</p>}
            </>
          )}
          {sheet === 'archive' && (
            <>
              <p className={styles.hint}>{t('Счёт исчезнет из выбора для новых операций. История сохранится.')}</p>
              <button type="button" className={styles.primary} disabled={busy} onClick={() => {
                void change(current => setAccountFlag(current, item.id, 'archived', true), () => {
                  setShowArchive(true)
                  go(LIST)
                })
              }}>{t('Архивировать')}</button>
            </>
          )}
          {sheet === 'delete' && (
            <>
              <p className={styles.hint}>{t('Восстановить удалённый счёт будет невозможно.')}</p>
              <button type="button" className={styles.danger} disabled={busy} onClick={() => {
                void change(current => deleteAccount(current, item.id), () => go(LIST))
              }}>{t('Удалить счёт')}</button>
            </>
          )}
          {sheet && error && <p role="alert" className={styles.error}>{error}</p>}
          <button type="button" className={styles.secondary} onClick={() => setSheet(null)}>{t('Отмена')}</button>
        </BottomSheet>
      </>
    )
  }

  const isList = route.view === 'list' || route.view === 'sort'
  return (
    <main className={isList ? `${styles.page} ${styles.pageList}` : styles.page}>
      <header className={styles.header}>
        {!isList && <button type="button" aria-label={t('Назад')} className={styles.back} disabled={busy} onClick={back}>‹</button>}
        <h1>{title}</h1>
        {isList && active.length > 1 && (
          <button type="button" className={styles.secondary} onClick={() => go({ view: route.view === 'sort' ? 'list' : 'sort' })}>
            {route.view === 'sort' ? t('Готово') : t('Порядок')}
          </button>
        )}
      </header>
      {isList && overview()}
      {route.view === 'list' && (
        <button type="button" className={styles.primary} onClick={() => go({ view: 'create' })}>{t('＋ Добавить счёт')}</button>
      )}
      {route.view === 'detail' && account && details(account)}
      {route.view === 'create' && (
        <AccountForm key="create" defaultCurrency={defaultCurrency} canEditCurrency busy={busy} onSubmit={(draft, balance) => {
          const id = newId()
          void change(current => addAccount(current, id, draft, balance), onCreateDone)
        }} />
      )}
      {route.view === 'edit' && account && (
        <AccountForm key={account.id} account={account} defaultCurrency={defaultCurrency} busy={busy} canEditCurrency={canChangeCurrency(ledger, account)} onSubmit={draft => {
          void change(current => editAccount(current, account.id, draft), () => open(account.id))
        }} />
      )}
      {(route.view === 'balance' || route.view === 'deposit') && account && (
        <AccountBalance key={`${route.view}-${account.id}`} account={account} deposit={route.view === 'deposit'} busy={busy} onSubmit={amountMinor => {
          const id = newId()
          const date = toDay(new Date())
          void change(
            current => route.view === 'deposit'
              ? recordTransaction(current, { type: 'income', accountId: account.id, amountMinor, date, label: 'Пополнение', comment: '' }, id)
              : correctBalance(current, account.id, amountMinor, id, date),
            () => open(account.id),
          )
        }} />
      )}
      {'id' in route && !account && <p className={styles.hint}>{t('Счёт не найден.')}</p>}
      {error && !sheet && <p role="alert" className={styles.error}>{error}</p>}
    </main>
  )
}
