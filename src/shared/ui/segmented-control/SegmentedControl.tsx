import { useEffect, useRef, useState, type CSSProperties } from 'react'
import styles from './SegmentedControl.module.css'

/** How long the thumb stays glassy while it slides to the new option, in ms. */
const GLASS_DURATION = 420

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
 * The selection is a thumb that slides to the tapped option. While it slides
 * it turns into a magnifying "liquid glass" lens, like iOS 26 controls.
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
  const [moving, setMoving] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  )

  const select = (next: T) => {
    if (next === value) return
    clearTimeout(timer.current)
    setMoving(true)
    timer.current = setTimeout(() => setMoving(false), GLASS_DURATION)
    onChange(next)
  }

  return (
    <div
      className={moving ? `${styles.control} ${styles.moving}` : styles.control}
      role="radiogroup"
      aria-label={label}
      style={{ '--count': options.length, '--index': index } as CSSProperties}
    >
      <span className={styles.thumb} aria-hidden="true" />
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={selected ? `${styles.option} ${styles.selected}` : styles.option}
            onClick={() => select(option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
