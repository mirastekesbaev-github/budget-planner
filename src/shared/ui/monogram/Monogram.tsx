import styles from './Monogram.module.css'

/** Colour pair of a {@link Monogram}. */
export type MonogramTone = 'green' | 'red' | 'yellow' | 'gray' | 'mint'

/** Props of {@link Monogram}. */
export type MonogramProps = {
  /** One or two characters shown in the circle. */
  text: string
  tone: MonogramTone
  /** Diameter: `small` is 25 px, `large` is 34 px. */
  size?: 'small' | 'large'
}

/**
 * A coloured circle with a letter, standing in for an account or category icon.
 *
 * @example
 * <Monogram text="F" tone="green" />
 */
export function Monogram({ text, tone, size = 'small' }: MonogramProps) {
  return (
    <span className={`${styles.monogram} ${styles[tone]} ${styles[size]}`} aria-hidden="true">
      {text}
    </span>
  )
}
