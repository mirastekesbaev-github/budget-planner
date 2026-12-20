import styles from './SegmentedControl.module.css'

/** One option of {@link SegmentedControl}. */
export type SegmentedOption<T extends string> = {
  value: T
  label: string
}

/** Props of {@link SegmentedControl}. */
export type SegmentedControlProps<T extends string> = {
  /** Accessible name of the group. */
  label: string
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
}

/**
 * A row of mutually exclusive options, one of which is selected.
 *
 * @example
 * <SegmentedControl label="Тип операции" options={TYPES} value={type} onChange={setType} />
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className={styles.control} role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={selected ? `${styles.option} ${styles.selected}` : styles.option}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
