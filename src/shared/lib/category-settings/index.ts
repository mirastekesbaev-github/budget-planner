import type { CategoryIconId } from '@/shared/ui/category-icon'

export type CategoryKind = 'expense' | 'income'

export type CategorySetting = {
  id: string
  kind: CategoryKind
  name?: string
  icon?: CategoryIconId
  hidden?: boolean
}
