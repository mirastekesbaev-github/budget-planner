import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './BottomSheet.module.css'

/** Props of {@link BottomSheet}. */
export type BottomSheetProps = {
  title: string
  /** Called when the user taps outside the sheet or presses Escape. */
  onClose: () => void
  children: ReactNode
}

/**
 * A modal panel that slides up from the bottom of the screen.
 *
 * Render it only while it is open.
 *
 * @example
 * {open && <BottomSheet title="Выбрать счёт" onClose={close}>…</BottomSheet>}
 */
export function BottomSheet({ title, onClose, children }: BottomSheetProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    panelRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      previouslyFocused?.focus()
    }
  }, [onClose])

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <span className={styles.handle} aria-hidden="true" />
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  )
}
