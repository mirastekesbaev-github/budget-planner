import { createContext, useContext } from 'react'
import { messages } from './messages'

export const LANGUAGES = [
  { id: 'ru', name: 'Русский' },
  { id: 'kk', name: 'Қазақша' },
  { id: 'en', name: 'English' },
] as const

export type Language = (typeof LANGUAGES)[number]['id']
export type Translate = (source: string, ...values: (string | number)[]) => string

export const localeFor: Record<Language, string> = {
  ru: 'ru-RU', kk: 'kk-KZ', en: 'en-US',
}

export function translate(language: Language, source: string, ...values: (string | number)[]): string {
  const localized = language === 'ru' ? source : messages[source]?.[language === 'kk' ? 0 : 1] ?? source
  return localized.replace(/\{(\d+)\}/g, (token, index: string) => String(values[Number(index)] ?? token))
}

export const LanguageContext = createContext<Language>('ru')
export const DecimalsContext = createContext(true)

export function useI18n() {
  const language = useContext(LanguageContext)
  const t: Translate = (source, ...values) => translate(language, source, ...values)
  const showDecimals = useContext(DecimalsContext)
  return { language, locale: localeFor[language], t, showDecimals }
}
