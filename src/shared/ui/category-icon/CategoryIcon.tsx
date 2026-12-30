import aliponchik from './icons/aliponchik.webp'
import bankFee from './icons/bank-fee.webp'
import barbershop from './icons/barbershop.webp'
import cafe from './icons/cafe.webp'
import coffee from './icons/coffee.webp'
import crypto from './icons/crypto.webp'
import date from './icons/date.webp'
import debtGiven from './icons/debt-given.webp'
import deposit from './icons/deposit.webp'
import education from './icons/education.webp'
import fastFood from './icons/fast-food.webp'
import gifts from './icons/gifts.webp'
import groceries from './icons/groceries.webp'
import gym from './icons/gym.webp'
import health from './icons/health.webp'
import installment from './icons/installment.webp'
import leisure from './icons/leisure.webp'
import loan from './icons/loan.webp'
import makosik from './icons/makosik.webp'
import meals from './icons/meals.webp'
import otbasy from './icons/otbasy.webp'
import other from './icons/other.webp'
import parents from './icons/parents.webp'
import party from './icons/party.webp'
import pool from './icons/pool.webp'
import renovation from './icons/renovation.webp'
import rent from './icons/rent.webp'
import scooter from './icons/scooter.webp'
import stocks from './icons/stocks.webp'
import subscription from './icons/subscription.webp'
import supplements from './icons/supplements.webp'
import taxi from './icons/taxi.webp'
import transport from './icons/transport.webp'
import travel from './icons/travel.webp'
import utilities from './icons/utilities.webp'
import styles from './CategoryIcon.module.css'

/** Pictures exported from the Figma icon library at 132 px, three times their largest size. */
const ICONS = {
  aliponchik,
  'bank-fee': bankFee,
  barbershop,
  cafe,
  coffee,
  crypto,
  date,
  'debt-given': debtGiven,
  deposit,
  education,
  'fast-food': fastFood,
  gifts,
  groceries,
  gym,
  health,
  installment,
  leisure,
  loan,
  makosik,
  meals,
  otbasy,
  other,
  parents,
  party,
  pool,
  renovation,
  rent,
  scooter,
  stocks,
  subscription,
  supplements,
  taxi,
  transport,
  travel,
  utilities,
} as const satisfies Record<string, string>

/** A category that has its own icon. */
export type CategoryIconId = keyof typeof ICONS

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
