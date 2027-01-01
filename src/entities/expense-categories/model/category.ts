import type { CategoryIconId } from '@/shared/ui/category-icon'
import type { CategoryKind, CategorySetting } from '@/shared/lib/category-settings'

/** What money was spent on. */
export type Category = {
  id: string
  name: string
  icon: CategoryIconId
  customName?: boolean
  hidden?: boolean
}

/** Expense categories in the order the picker shows them: everyday ones first. */
const EXPENSE_DEFAULTS: readonly { id: CategoryIconId; name: string }[] = [
  { id: 'meals', name: 'Питание' },
  { id: 'cafe', name: 'Кафе / Ресторан' },
  { id: 'fast-food', name: 'ФастФуд' },
  { id: 'groceries', name: 'Продукты' },
  { id: 'coffee', name: 'Кофе / Чай' },
  { id: 'transport', name: 'Транспорт' },
  { id: 'taxi', name: 'Такси' },
  { id: 'scooter', name: 'Самокат' },
  { id: 'rent', name: 'Квартплата' },
  { id: 'utilities', name: 'Коммунальные услуги' },
  { id: 'renovation', name: 'Ремонт' },
  { id: 'subscription', name: 'Подписка' },
  { id: 'health', name: 'Здоровье' },
  { id: 'supplements', name: 'БАД' },
  { id: 'gym', name: 'Тренажёрный зал' },
  { id: 'pool', name: 'Бассейн' },
  { id: 'barbershop', name: 'Барбершоп' },
  { id: 'education', name: 'Образование' },
  { id: 'leisure', name: 'Отдых / Развлечения' },
  { id: 'party', name: 'Тусовка' },
  { id: 'date', name: 'Свидание' },
  { id: 'gifts', name: 'Подарки' },
  { id: 'travel', name: 'Путешествия' },
  { id: 'parents', name: 'Родители' },
  { id: 'makosik', name: 'Макосик' },
  { id: 'aliponchik', name: 'Алипончик' },
  { id: 'debt-given', name: 'Выдача долга' },
  { id: 'installment', name: 'Рассрочка' },
  { id: 'loan', name: 'Кредит' },
  { id: 'bank-fee', name: 'Комиссия' },
  { id: 'deposit', name: 'Депозит' },
  { id: 'otbasy', name: 'Отбасы Банк' },
  { id: 'stocks', name: 'Фондовый рынок' },
  { id: 'crypto', name: 'Криптовалюта' },
  { id: 'other', name: 'Прочие расходы' },
]


export const EXPENSE_CATEGORIES: readonly Category[] = EXPENSE_DEFAULTS.map(item => ({ ...item, icon: item.id }))

const INCOME_CATEGORIES: readonly Category[] = [
  { id: 'salary', name: 'Зарплата', icon: 'deposit' },
  { id: 'extra-income', name: 'Доп. доход', icon: 'stocks' },
  { id: 'debt-received', name: 'Получение долга', icon: 'debt-received' },
]

function defaults(kind: CategoryKind): readonly Category[] {
  return kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES
}

export function configuredCategories(kind: CategoryKind, settings: readonly CategorySetting[] = []): Category[] {
  const chosen = new Map(settings.filter(item => item.kind === kind).map(item => [item.id, item]))
  const items = defaults(kind).map(category => {
    const change = chosen.get(category.id)
    chosen.delete(category.id)
    return {
      ...category,
      name: change?.name ?? category.name,
      icon: change?.icon ?? category.icon,
      hidden: change?.hidden,
      customName: change?.name !== undefined,
    }
  })
  for (const change of chosen.values()) {
    if (change.name && change.icon) items.push({
      id: change.id, name: change.name, icon: change.icon, hidden: change.hidden, customName: true,
    })
  }
  return items
}

export function findCategory(
  kind: CategoryKind, id: string | undefined, label: string, settings?: readonly CategorySetting[],
): Category | undefined {
  const original = id ?? defaults(kind).find(category => category.name === label)?.id
  return original ? configuredCategories(kind, settings).find(category => category.id === original) : undefined
}
