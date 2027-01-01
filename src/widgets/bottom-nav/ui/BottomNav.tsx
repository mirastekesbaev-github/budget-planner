import { useI18n } from '@/shared/lib/i18n'
import type { ReactNode } from 'react'
import styles from './BottomNav.module.css'

/** A section of the app reachable from {@link BottomNav}. */
export type Section = 'add' | 'accounts' | 'limits' | 'analytics' | 'settings'

/** Wraps icon paths in a 22 px outline icon that takes the text colour. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className={styles.icon}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const SECTIONS: readonly { id: Section; label: string; icon: ReactNode }[] = [
  {
    id: 'add',
    label: 'Добавить',
    icon: (
      <Icon>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </Icon>
    ),
  },
  {
    id: 'accounts',
    label: 'Счета',
    icon: (
      <Icon>
        <rect x="3" y="6" width="18" height="13" rx="2.5" />
        <path d="M3 10h18M16 15h2" />
      </Icon>
    ),
  },
  {
    id: 'limits',
    label: 'Лимиты',
    icon: (
      <Icon>
        <g transform="rotate(-90 12 12)" strokeLinecap="butt">
          <circle cx="12" cy="12" r="8.4" pathLength="100" strokeDasharray="68.6 31.4" strokeDashoffset="-2.2" />
          <circle cx="12" cy="12" r="8.4" pathLength="100" strokeDasharray="23 77" strokeDashoffset="-74.8" opacity="0.35" />
        </g>
      </Icon>
    ),
  },
  {
    id: 'analytics',
    label: 'Аналитика',
    icon: (
      <Icon>
        <path d="M5 20V11M12 20V5M19 20v-6" />
      </Icon>
    ),
  },
  {
    id: 'settings',
    label: 'Настройки',
    icon: (
      <Icon>
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="17" r="2" />
      </Icon>
    ),
  },
]

/** Props of {@link BottomNav}. */
export type BottomNavProps = {
  /** The section the user is in. */
  current: Section
  onNavigate: (section: Section) => void
}

/** Navigation between the available sections of the app. */
export function BottomNav({ current, onNavigate }: BottomNavProps) {
  const { t } = useI18n()
  return (
    <nav className={current === 'add' ? styles.nav : `${styles.nav} ${styles.solid}`} aria-label={t('Разделы')}>
      {SECTIONS.map(({ id, label, icon }) => {
        const isCurrent = id === current
        return (
          <button
            key={id}
            type="button"
            className={isCurrent ? `${styles.item} ${styles.current}` : styles.item}
            aria-current={isCurrent ? 'page' : undefined}
            onClick={() => onNavigate(id)}
          >
            {icon}
            {t(label)}
          </button>
        )
      })}
    </nav>
  )
}
