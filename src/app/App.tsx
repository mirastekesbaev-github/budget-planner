import { useEffect, useState } from 'react'
import { DEFAULT_PREFERENCES, accessLedger, recordTransaction } from '@/entities/accounts'
import type { Ledger, LedgerChange, TransactionDraft } from '@/entities/accounts'
import { AccountsPage, type AccountsRoute } from '@/pages/accounts'
import { AddTransactionPage } from '@/pages/add-transaction'
import { AnalyticsPage } from '@/pages/analytics'
import { LimitsPage } from '@/pages/limits'
import { SettingsPage } from '@/pages/settings'
import { DecimalsContext, LanguageContext, translate } from '@/shared/lib/i18n'
import { BottomNav, type Section } from '@/widgets/bottom-nav'
import styles from './App.module.css'

function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

const LIST = { view: 'list' } as const

function App() {
  const [ledger, setLedger] = useState<Ledger>()
  const [error, setError] = useState(false)
  const [route, setRoute] = useState<AccountsRoute | null>(null)
  const [section, setSection] = useState<Section>('add')
  const [transactionType, setTransactionType] = useState<TransactionDraft['type']>('expense')
  const [limitTarget, setLimitTarget] = useState<string | null>(null)
  const [creatingFromAdd, setCreatingFromAdd] = useState(false)
  const [draftVersion, setDraftVersion] = useState(0)
  const preferences = ledger?.preferences ?? DEFAULT_PREFERENCES

  useEffect(() => {
    document.documentElement.lang = preferences.language
  }, [preferences.language])

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)')
    const updateTheme = () => {
      const theme = preferences.theme ?? 'light'
      document.documentElement.dataset.theme = theme === 'system'
        ? system.matches ? 'dark' : 'light'
        : theme
    }
    updateTheme()
    system.addEventListener('change', updateTheme)
    return () => system.removeEventListener('change', updateTheme)
  }, [preferences.theme])

  useEffect(() => {
    let active = true
    void accessLedger().then(
      data => { if (active) setLedger(data) },
      () => { if (active) setError(true) },
    )
    return () => { active = false }
  }, [])

  async function save(change: LedgerChange) {
    setLedger(await accessLedger(change))
  }

  function saveTransaction(draft: TransactionDraft) {
    const id = newId()
    return save(current => recordTransaction(current, draft, id))
  }

  function finishCreate() {
    setRoute(creatingFromAdd ? null : LIST)
    setCreatingFromAdd(false)
  }

  const limitsOpen = section === 'limits'
  const analyticsOpen = section === 'analytics'
  const showNav = limitsOpen ? limitTarget === null : route === null || route.view === 'list' || route.view === 'sort'
  return (
    <LanguageContext.Provider value={preferences.language}>
      <DecimalsContext.Provider value={preferences.showDecimals ?? true}>
        <div className={route || section !== 'add' ? `${styles.screen} ${styles.fixedScreen}` : styles.screen}>
          {error && <p role="alert">{translate(preferences.language, 'Не удалось открыть локальное хранилище. Перезагрузите приложение.')}</p>}
          {!error && !ledger && <p role="status">{translate(preferences.language, 'Загрузка счетов…')}</p>}
          {ledger && (
            <>
              <AddTransactionPage
                key={draftVersion}
                hidden={route !== null || section !== 'add'}
                accounts={ledger.accounts.filter(account => !account.archived)}
                categorySettings={ledger.categories}
                defaultCurrency={preferences.defaultCurrency}
                transactionType={transactionType}
                onTypeChange={setTransactionType}
                onSave={saveTransaction}
                onAddAccount={() => {
                  setCreatingFromAdd(true)
                  setRoute({ view: 'create' })
                }}
              />
              {route && (
                <AccountsPage ledger={ledger} route={route} onRoute={setRoute} save={save} newId={newId} defaultCurrency={preferences.defaultCurrency} onCreateDone={finishCreate} onCreateCancel={finishCreate} />
              )}
              {limitsOpen && <LimitsPage ledger={ledger} target={limitTarget} onTarget={setLimitTarget} save={save} />}
              {analyticsOpen && <AnalyticsPage ledger={ledger} defaultCurrency={preferences.defaultCurrency} onAdd={kind => {
                setTransactionType(kind)
                setSection('add')
              }} />}
              {section === 'settings' && <SettingsPage ledger={ledger} preferences={preferences} save={save} newId={newId}
                resetDraft={() => setDraftVersion(version => version + 1)} />}
              {showNav && (
                <div className={styles.nav}>
                  <BottomNav current={section} onNavigate={section => {
                    setCreatingFromAdd(false)
                    setRoute(section === 'accounts' ? LIST : null)
                    setSection(section)
                    setLimitTarget(null)
                  }} />
                </div>
              )}
            </>
          )}
        </div>
      </DecimalsContext.Provider>
    </LanguageContext.Provider>
  )
}

export default App
