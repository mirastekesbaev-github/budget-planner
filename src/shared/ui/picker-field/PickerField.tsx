import type { ReactNode } from 'react'
import styles from './PickerField.module.css'

/** Props of {@link PickerField}. */
export type PickerFieldProps = {
  /** Caption above the value, e.g. «Счёт списания». */
  label: string
  /** Icon before the value, usually a monogram. */
  icon: ReactNode
  /** The chosen value. */
  value: string
  /** Opens the choice. Without it the field only shows the value. */
  onClick?: () => void
}

/**
 * A field that shows a chosen value and opens a picker when tapped.
 *
 * @example
 * <PickerField label="Откуда" icon={<Monogram text="F" tone="green" />} value="Freedom" onClick={open} />
 */
export function PickerField({ label, icon, value, onClick }: PickerFieldProps) {
  const content = (
    <>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>
        {icon}
        <span className={styles.text}>{value}</span>
        <span className={styles.chevron} aria-hidden="true">
          ⌄
        </span>
      </span>
    </>
  )

  if (!onClick) return <div className={styles.field}>{content}</div>

  return (
    <button type="button" className={`${styles.field} ${styles.interactive}`} onClick={onClick}>
      {content}
    </button>
  )
}
