import { formatDay, toDay } from '../model/day'
import styles from './DetailsFields.module.css'

/** Props of {@link DetailsFields}. */
export type DetailsFieldsProps = {
  /** Chosen day as `YYYY-MM-DD`, or `null` for today, whatever day that is by now. */
  day: string | null
  onDayChange: (day: string | null) => void
  comment: string
  onCommentChange: (comment: string) => void
}

/**
 * The day of an operation, picked in the phone's own calendar, and a comment to it.
 *
 * @example
 * <DetailsFields day={day} onDayChange={setDay} comment={comment} onCommentChange={setComment} />
 */
export function DetailsFields({ day, onDayChange, comment, onCommentChange }: DetailsFieldsProps) {
  const today = toDay(new Date())
  const shownDay = day ?? today

  return (
    <div className={styles.fields}>
      <div className={styles.day}>
        <span aria-hidden="true">{formatDay(shownDay, today)}</span>
        {/* Invisible but on top, so that a tap opens the calendar of the system. */}
        <input
          type="date"
          className={styles.dayInput}
          aria-label="Дата"
          value={shownDay}
          onChange={(event) => {
            const { value } = event.target
            onDayChange(value === '' || value === today ? null : value)
          }}
          onClick={(event) => {
            try {
              event.currentTarget.showPicker?.()
            } catch {
              // Not allowed here, e.g. in a frame: the input itself still works.
            }
          }}
        />
      </div>
      <label className={styles.comment}>
        <span className={styles.commentLabel}>Комментарий</span>
        <input
          type="text"
          className={styles.commentInput}
          placeholder="Добавить комментарий"
          autoComplete="off"
          enterKeyHint="done"
          value={comment}
          onChange={(event) => onCommentChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur()
          }}
        />
      </label>
    </div>
  )
}
