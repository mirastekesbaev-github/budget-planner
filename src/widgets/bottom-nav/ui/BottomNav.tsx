import styles from './BottomNav.module.css'

/** A section of the app reachable from {@link BottomNav}. */
export type Section = 'add' | 'accounts' | 'limits' | 'analytics' | 'settings'

const SECTIONS: readonly { id: Section; label: string }[] = [
  { id: 'add', label: 'Добавить' },
  { id: 'accounts', label: 'Счета' },
  { id: 'limits', label: 'Лимиты' },
  { id: 'analytics', label: 'Аналитика' },
  { id: 'settings', label: 'Настройки' },
]

/** Props of {@link BottomNav}. */
export type BottomNavProps = {
  /** The section the user is in. */
  current: Section
}

/**
 * The frosted-glass navigation bar at the bottom of the screen.
 *
 * Only the current section exists so far; the others are shown but disabled.
 */
export function BottomNav({ current }: BottomNavProps) {
  return (
    <nav className={styles.nav} aria-label="Разделы">
      {SECTIONS.map(({ id, label }) => {
        const isCurrent = id === current
        return (
          <button
            key={id}
            type="button"
            className={isCurrent ? `${styles.item} ${styles.current}` : styles.item}
            aria-current={isCurrent ? 'page' : undefined}
            disabled={!isCurrent}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}
