import { useI18n } from '@/shared/lib/i18n'
import type { ReactNode } from 'react'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { CategoryIcon } from '@/shared/ui/category-icon'
import { PickerField } from '@/shared/ui/picker-field'
import type { Category } from '@/entities/expense-categories'
import styles from './CategoryField.module.css'

/** Props of {@link CategoryField}. */
export type CategoryFieldProps = {
  categories: readonly Category[]
  /** The chosen category, or `null` while nothing is chosen. */
  selected: Category | null
  open: boolean
  onOpen?: () => void
  onClose: () => void
  onSelect: (category: Category) => void
  selectionDisabled?: boolean
  /** Shown above the grid; stays in place while the grid scrolls. */
  children?: ReactNode
}

/** Shows the chosen category and its picker. */
export function CategoryField({
  categories, selected, open, onOpen, onClose, onSelect, selectionDisabled, children,
}: CategoryFieldProps) {
  const { t } = useI18n()

  return (
    <>
      <PickerField
        label={t('Категория')}
        icon={selected && <CategoryIcon icon={selected.icon} />}
        value={selected?.customName ? selected.name : t(selected?.name ?? 'Выбрать')}
        onClick={onOpen}
      />
      <BottomSheet open={open} title={t('Выбрать категорию')} size="picker" onClose={onClose}>
        <div>
          {children && <div className={styles.top}>{children}</div>}
          <div className={styles.grid} role="radiogroup" aria-label={t('Категория')}>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="radio"
                aria-checked={category.id === selected?.id}
                disabled={selectionDisabled}
                className={styles.cell}
                onClick={() => onSelect(category)}
              >
                <CategoryIcon icon={category.icon} size="large" />
                <span className={styles.name}>{category.customName ? category.name : t(category.name)}</span>
              </button>
            ))}
          </div>
        </div>
      </BottomSheet>
    </>
  )
}
