import { useI18n } from '@/shared/lib/i18n'
import { useRef } from 'react'
import { formatDay, toDay } from '@/shared/lib/calendar-day'
import styles from './DetailsFields.module.css'
import drawerStyles from './DrawerAction.module.css'

/** Props of {@link DetailsFields}. */
export type DetailsFieldsProps = {
  /** Chosen day as `YYYY-MM-DD`, or `null` for today, whatever day that is by now. */
  day: string | null
  onDayChange: (day: string | null) => void
  comment: string
  onCommentChange: (comment: string) => void
  onCommentDone: () => void
}

/**
 * The day of an operation, picked in the phone's own calendar, and a comment to it.
 *
 * @example
 * <DetailsFields day={day} onDayChange={setDay} comment={comment} onCommentChange={setComment} onCommentDone={closeIfComplete} />
 */
export function DetailsFields({ day, onDayChange, comment, onCommentChange, onCommentDone }: DetailsFieldsProps) {
  const { language, t } = useI18n()
  const dayInputRef = useRef<HTMLInputElement>(null)
  const today = toDay(new Date())
  const dayText = formatDay(day ?? today, today, language)

  return (
    <div className={styles.fields}>
      <div className={`${drawerStyles.action} ${styles.day}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 3v4M17 3v4M4 10h16M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
        </svg>
        <span aria-hidden="true">{dayText}</span>
        {/*
          Invisible but on top of the button: iOS opens its calendar only from a tap on the input.

          The input is kept empty while the calendar is closed. «Сбросить» in iOS returns the
          calendar to the value the input had when it opened, and only for an empty one that is
          today. So the calendar always opens on today, and the button always shows its day.
        */}
        <input
          ref={dayInputRef}
          type="date"
          className={styles.dayInput}
          aria-label={t('Дата: {0}', dayText)}
          onChange={(event) => {
            const { value } = event.target
            onDayChange(value === '' || value === today ? null : value)
          }}
          onBlur={() => {
            if (dayInputRef.current) dayInputRef.current.value = ''
          }}
          onClick={(event) => {
            // With a mouse only the input's tiny icon opens the calendar; a tap opens it anyway.
            if (!window.matchMedia?.('(pointer: fine)').matches) return
            try {
              event.currentTarget.showPicker?.()
            } catch {
              // Not allowed here, e.g. in a frame: the input itself still works.
            }
          }}
        />
      </div>
      <label className={styles.comment}>
        <span className={styles.commentLabel}>{t('Комментарий')}</span>
        <textarea
          className={styles.commentInput}
          rows={2}
          placeholder={t('Добавить комментарий')}
          autoComplete="off"
          enterKeyHint="done"
          required
          value={comment}
          onChange={(event) => onCommentChange(event.target.value)}
          onBlur={(event) => {
            if (!event.relatedTarget?.closest('[role="dialog"]')) onCommentDone()
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            event.currentTarget.blur()
          }}
        />
      </label>
    </div>
  )
}
