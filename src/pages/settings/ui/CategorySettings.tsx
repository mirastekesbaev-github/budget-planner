import { useState, type FormEvent } from 'react'
import type { Ledger, SaveLedger } from '@/entities/accounts'
import { EXPENSE_CATEGORIES, configuredCategories, type Category } from '@/entities/expense-categories'
import type { CategoryKind } from '@/shared/lib/category-settings'
import { useI18n } from '@/shared/lib/i18n'
import { CATEGORY_ICON_IDS, CategoryIcon, type CategoryIconId } from '@/shared/ui/category-icon'
import styles from './SettingsPage.module.css'

type Props = {
  ledger: Ledger
  kind: CategoryKind
  save: SaveLedger
  newId: () => string
  back: () => void
}

const ICON_NAMES = new Map(EXPENSE_CATEGORIES.map(category => [category.icon, category.name]))
ICON_NAMES.set('debt-received', 'Получение долга')

function CategoryEditor({ category, busy, cancel, submit }: {
  category?: Category
  busy: boolean
  cancel: () => void
  submit: (name: string, icon: CategoryIconId, hidden: boolean) => void
}) {
  const { t } = useI18n()
  const initial = category ? (category.customName ? category.name : t(category.name)) : ''
  const [name, setName] = useState(initial)
  const [icon, setIcon] = useState<CategoryIconId>(category?.icon ?? 'other')
  const [hidden, setHidden] = useState(category?.hidden ?? false)

  function update(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (name.trim() && !busy) submit(name.trim(), icon, hidden)
  }

  return (
    <form className={styles.editor} onSubmit={update}>
      <button className={styles.action} type="button" onClick={cancel} disabled={busy}>{t('Назад')}</button>
      <h1>{category ? t('Редактировать категорию') : t('Новая категория')}</h1>
      <label className={styles.field}>
        {t('Название категории')}
        <input value={name} onChange={event => setName(event.target.value)} maxLength={60} required />
      </label>
      <label className={styles.row}><strong>{t('Скрыть категорию')}</strong>
        <input role="switch" type="checkbox" checked={hidden} onChange={event => setHidden(event.target.checked)} />
      </label>
      <fieldset className={styles.fieldset}>
        <legend>{t('Иконка категории')}</legend>
        <div className={styles.iconGrid}>
          {CATEGORY_ICON_IDS.map(key => (
            <button type="button" key={key} aria-pressed={icon === key} aria-label={t('Иконка: {0}', t(ICON_NAMES.get(key) ?? key))}
              onClick={() => setIcon(key)}>
              <CategoryIcon icon={key} size="large" />
            </button>
          ))}
        </div>
      </fieldset>
      <button className={styles.primary} type="submit" disabled={busy || !name.trim()}>{t('Сохранить')}</button>
    </form>
  )
}

export function CategorySettings({ ledger, kind, save, newId, back }: Props) {
  const { t } = useI18n()
  const [editing, setEditing] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const categories = configuredCategories(kind, ledger.categories)
  const selected = categories.find(item => item.id === editing)

  async function update(name: string, icon: CategoryIconId, hidden: boolean) {
    setBusy(true)
    setError(false)
    const id = selected?.id ?? newId()
    const displayName = selected && !selected.customName && name === t(selected.name) ? undefined : name
    try {
      await save(current => ({
        ...current,
        categories: [
          ...current.categories?.filter(item => item.id !== id || item.kind !== kind) ?? [],
          { id, kind, name: displayName, hidden, icon },
        ],
      }))
      setEditing(null)
    } catch {
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return editing !== null ? (
    <>
      <CategoryEditor key={editing} category={selected} busy={busy} cancel={() => setEditing(null)}
        submit={(name, icon, hidden) => { void update(name, icon, hidden) }} />
      {error && <p role="alert" className={styles.error}>{t('Не удалось сохранить настройки.')}</p>}
    </>
  ) : (
    <>
      <button className={styles.action} type="button" onClick={back}>{t('Назад')}</button>
      <h1>{kind === 'expense' ? t('Категории расходов') : t('Категории доходов')}</h1>
      <button className={styles.primary} type="button" onClick={() => setEditing('new')}>{t('Новая категория')}</button>
      {categories.map(item => (
        <button className={styles.row} type="button" key={item.id} onClick={() => setEditing(item.id)}>
          <CategoryIcon icon={item.icon} />
          <strong>{item.customName ? item.name : t(item.name)}</strong>
          {item.hidden && <small>{t('Скрыта')}</small>}<span aria-hidden="true">›</span>
        </button>
      ))}
    </>
  )
}
