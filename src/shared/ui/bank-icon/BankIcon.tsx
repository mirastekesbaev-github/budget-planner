import bereke from './logos/bereke.png'
import binance from './logos/binance.png'
import freedomBroker from './logos/freedom-broker.png'
import freedom from './logos/freedom.png'
import halyk from './logos/halyk.png'
import kaspi from './logos/kaspi.png'
import otbasy from './logos/otbasy.png'
import styles from './BankIcon.module.css'

/** A bank or broker that has its own icon. */
export type BankId =
  | 'kaspi'
  | 'halyk'
  | 'freedom'
  | 'freedom-broker'
  | 'bereke'
  | 'otbasy'
  | 'binance'

/** App icons made from logos and a home-screen screenshot the app's owner supplied. */
const LOGOS: Record<BankId, string> = {
  kaspi,
  halyk,
  freedom,
  'freedom-broker': freedomBroker,
  bereke,
  otbasy,
  binance,
}

/** Props of {@link BankIcon}. */
export type BankIconProps = {
  bank: BankId
  /** Width and height: `small` is 25 px, `large` is 34 px. */
  size?: 'small' | 'large'
}

/**
 * A bank's app icon: a rounded square with a light rim, raised like iOS icons.
 *
 * @example
 * <BankIcon bank="kaspi" size="large" />
 */
export function BankIcon({ bank, size = 'small' }: BankIconProps) {
  return (
    <span className={`${styles.icon} ${styles[size]}`} aria-hidden="true">
      <img className={styles.image} src={LOGOS[bank]} alt="" />
    </span>
  )
}
