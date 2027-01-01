import type { CategoryIconId } from '@/shared/ui/category-icon'

/** What money was spent on. */
export type Category = {
  /** Also names the category's icon. */
  id: CategoryIconId
  name: string
}

/** Expense categories in the order the picker shows them: everyday ones first. */
export const EXPENSE_CATEGORIES: readonly Category[] = [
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

export function findExpenseCategory(id: string | undefined, label: string): Category | undefined {
  return id ? EXPENSE_CATEGORIES.find(category => category.id === id)
    : EXPENSE_CATEGORIES.find(category => category.name === label)
}
