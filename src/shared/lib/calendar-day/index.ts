import { localeFor, translate, type Language } from '@/shared/lib/i18n'
const DAY_MS = 24 * 60 * 60 * 1000

/**
 * A calendar day of the phone's own time zone as `YYYY-MM-DD`, the form date inputs use.
 *
 * @example
 * toDay(new Date(2026, 11, 30)) // '2026-12-30'
 */
export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/**
 * Names a day in words, leaving out the year when it is the current one.
 *
 * @example
 * formatDay('2026-12-29', '2026-12-30') // 'Вчера'
 * formatDay('2026-12-20', '2026-12-30') // '20 декабря'
 */
export function formatDay(day: string, today: string, language: Language = 'ru'): string {
  // Both are read as UTC midnight, so clock changes cannot shift the difference.
  const distance = (Date.parse(day) - Date.parse(today)) / DAY_MS
  if (distance === 0) return translate(language, 'Сегодня')
  if (distance === -1) return translate(language, 'Вчера')
  if (distance === 1) return translate(language, 'Завтра')
  return new Date(day).toLocaleDateString(localeFor[language], {
    day: 'numeric',
    month: 'long',
    year: day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
    timeZone: 'UTC',
  })
}
