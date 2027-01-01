import { BankIcon } from '@/shared/ui/bank-icon'
import { Monogram } from '@/shared/ui/monogram'
import type { Account } from '../model/account'

/** Props of {@link AccountIcon}. */
export type AccountIconProps = {
  account: Pick<Account, 'icon'>
  size?: 'small' | 'large'
}

/** The bank icon of an account, or its coloured letter when it has no bank. */
export function AccountIcon({ account, size }: AccountIconProps) {
  const { icon } = account
  if (icon.kind === 'bank') return <BankIcon bank={icon.bank} size={size} />
  return <Monogram text={icon.initial} tone={icon.tone} size={size} />
}
