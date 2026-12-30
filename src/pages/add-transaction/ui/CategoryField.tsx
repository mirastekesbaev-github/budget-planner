import { useCallback, useState, type ReactNode } from 'react'
import { BottomSheet } from '@/shared/ui/bottom-sheet'
import { CategoryIcon } from '@/shared/ui/category-icon'
import { PickerField } from '@/shared/ui/picker-field'
import type { Category } from '../model/category'
import styles from './CategoryField.module.css'

/** Props of {@link CategoryField}. */
export type CategoryFieldProps = {
  categories: readonly Category[]
  /** The chosen category, or `null` while nothing is chosen. */
  selected: Category | null
  onSelect: (category: Category) => void
  /** Shown above the grid; stays in place while the grid scrolls. */
  children?: ReactNode
}

/**
 * Shows the chosen category and lets the user pick another one from a grid in a bottom sheet.
 *
 * @example
 * <CategoryField categories={EXPENSE_CATEGORIES} selected={category} onSelect={setCategory} />
 */
export function CategoryField({ categories, selected, onSelect, children }: CategoryFieldProps) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <>
      <PickerField
        label="Категория"
        icon={selected && <CategoryIcon icon={selected.id} />}
        value={selected?.name ?? 'Выбрать'}
        onClick={() => setOpen(true)}
      />
      <BottomSheet open={open} title="Выбрать категорию" size="medium" onClose={close}>
        <div>
          {children && <div className={styles.top}>{children}</div>}
          <div className={styles.grid} role="radiogroup" aria-label="Категория">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="radio"
                aria-checked={category.id === selected?.id}
                className={styles.cell}
                onClick={() => {
                  onSelect(category)
                  close()
                }}
              >
                <CategoryIcon icon={category.id} size="large" />
                <span className={styles.name}>{category.name}</span>
              </button>
            ))}
          </div>
        </div>
      </BottomSheet>
    </>
  )
}
