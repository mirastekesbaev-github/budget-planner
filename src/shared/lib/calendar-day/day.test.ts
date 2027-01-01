import { describe, expect, it } from 'vitest'
import { formatDay, toDay } from './index'

describe('toDay', () => {
  it('uses the local day, not the UTC one', () => {
    expect(toDay(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05')
    expect(toDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
  })
})

describe('formatDay', () => {
  it('names the days around today', () => {
    expect(formatDay('2026-12-30', '2026-12-30')).toBe('Сегодня')
    expect(formatDay('2026-12-29', '2026-12-30')).toBe('Вчера')
    expect(formatDay('2027-01-01', '2026-12-31')).toBe('Завтра')
  })

  it('shows the year only when it is not the current one', () => {
    expect(formatDay('2026-12-20', '2026-12-30')).toBe('20 декабря')
    expect(formatDay('2025-12-20', '2026-12-30')).toContain('20 декабря 2025')
  })
})
