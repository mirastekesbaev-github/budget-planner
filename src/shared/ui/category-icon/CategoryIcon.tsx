import { ICONS, type CategoryIconId } from './icons'
import styles from './CategoryIcon.module.css'

/** Props of {@link CategoryIcon}. */
export type CategoryIconProps = {
  icon: CategoryIconId
  /** Width and height: `small` is 25 px, `large` is 44 px. */
  size?: 'small' | 'large'
}

/**
 * The picture of a spending category in a rounded square.
 *
 * @example
 * <CategoryIcon icon="groceries" size="large" />
 */
export function CategoryIcon({ icon, size = 'small' }: CategoryIconProps) {
  return (
    <img className={`${styles.icon} ${styles[size]}`} src={ICONS[icon]} alt="" decoding="async" />
  )
}
