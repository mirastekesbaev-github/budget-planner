import { useEffect, useRef, useState, type ReactNode } from 'react'
import styles from './BottomSheet.module.css'

/** How far, in px, the sheet must be pulled down to close when let go slowly. */
const CLOSE_DISTANCE = 90
/** Speed, in px per ms, of a flick down that closes the sheet however short it is. */
const CLOSE_SPEED = 0.5
/** Length of the closing slide, in ms. */
const EXIT_MS = 240

/** Props of {@link BottomSheet}. */
export type BottomSheetProps = {
  /** Whether the sheet is shown; on `false` it slides away before it leaves the page. */
  open: boolean
  /** Accessible name of the sheet; it is not shown. */
  title: string
  /** Called when the user taps outside, swipes the sheet down or presses Escape. */
  onClose: () => void
  children: ReactNode
}

/**
 * A modal panel that slides up from the bottom of the screen and slides back down to close.
 * It can be swiped down with a finger.
 *
 * @example
 * <BottomSheet open={open} title="Выбрать счёт" onClose={close}>…</BottomSheet>
 */
export function BottomSheet({ open, title, onClose, children }: BottomSheetProps) {
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)

  if (!shown) return null
  return (
    <Sheet
      closing={!open}
      title={title}
      onClose={onClose}
      onClosed={() => {
        setShown(false)
      }}
    >
      {children}
    </Sheet>
  )
}

type SheetProps = Omit<BottomSheetProps, 'open'> & {
  closing: boolean
  onClosed: () => void
}

function Sheet({ closing, title, onClose, onClosed, children }: SheetProps) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const onClosedRef = useRef(onClosed)
  useEffect(() => {
    onCloseRef.current = onClose
    onClosedRef.current = onClosed
  })

  // Focus, Escape and page scroll lock, for as long as the sheet is on the page.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    panelRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKeyDown)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      previouslyFocused?.focus()
    }
  }, [])

  // Slide away from wherever the sheet is (even mid-swipe), then leave the page.
  useEffect(() => {
    if (!closing) return
    const panel = panelRef.current
    const backdrop = backdropRef.current
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!panel || !backdrop || reduced) {
      onClosedRef.current()
      return
    }
    const transition = `${EXIT_MS}ms cubic-bezier(0.4, 0, 1, 1)`
    panel.style.animation = 'none'
    backdrop.style.animation = 'none'
    panel.style.transition = `transform ${transition}`
    // Same length as the slide, but the dimming holds on and fades mostly at the end.
    backdrop.style.transition = `opacity ${EXIT_MS}ms cubic-bezier(0.8, 0, 1, 1)`
    panel.style.transform = 'translateY(100%)'
    backdrop.style.opacity = '0'
    const timer = window.setTimeout(() => onClosedRef.current(), EXIT_MS + 40)
    return () => window.clearTimeout(timer)
  }, [closing])

  // Swipe down to close. Touch events, not pointer events: iOS cancels pointers once it scrolls.
  useEffect(() => {
    const panel = panelRef.current
    const backdrop = backdropRef.current
    const body = bodyRef.current
    if (!panel || !backdrop || !body) return

    let startY = 0
    let startX = 0
    let lastY = 0
    let lastTime = 0
    let speed = 0
    let state: 'idle' | 'pending' | 'dragging' | 'scrolling' = 'idle'

    const setOffset = (offset: number) => {
      panel.style.transform = offset ? `translateY(${offset}px)` : ''
      backdrop.style.opacity = offset ? String(Math.max(0, 1 - offset / panel.offsetHeight)) : ''
    }

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]
      startY = lastY = touch.clientY
      startX = touch.clientX
      lastTime = event.timeStamp
      speed = 0
      state = 'pending'
      panel.style.transition = 'none'
      backdrop.style.transition = 'none'
      panel.style.animation = 'none'
      backdrop.style.animation = 'none'
    }

    const onTouchMove = (event: TouchEvent) => {
      if (state === 'idle' || state === 'scrolling') return
      const touch = event.touches[0]
      const dy = touch.clientY - startY
      if (state === 'pending') {
        const dx = touch.clientX - startX
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return
        // Pull the sheet only downward, and only when the list is at its top.
        const inList = body.contains(event.target as Node)
        state =
          dy > 0 && Math.abs(dy) > Math.abs(dx) && (!inList || body.scrollTop <= 0)
            ? 'dragging'
            : 'scrolling'
        if (state === 'scrolling') return
        startY = touch.clientY
      }
      event.preventDefault()
      const now = event.timeStamp
      if (now > lastTime) speed = (touch.clientY - lastY) / (now - lastTime)
      lastY = touch.clientY
      lastTime = now
      setOffset(Math.max(0, touch.clientY - startY))
    }

    const onTouchEnd = () => {
      const wasDragging = state === 'dragging'
      state = 'idle'
      if (!wasDragging) return
      const offset = lastY - startY
      if (offset > CLOSE_DISTANCE || speed > CLOSE_SPEED) {
        onCloseRef.current()
        return
      }
      const transition = '220ms cubic-bezier(0.2, 0.8, 0.2, 1)'
      panel.style.transition = `transform ${transition}`
      backdrop.style.transition = `opacity ${transition}`
      setOffset(0)
    }

    panel.addEventListener('touchstart', onTouchStart, { passive: true })
    panel.addEventListener('touchmove', onTouchMove, { passive: false })
    panel.addEventListener('touchend', onTouchEnd)
    panel.addEventListener('touchcancel', onTouchEnd)
    return () => {
      panel.removeEventListener('touchstart', onTouchStart)
      panel.removeEventListener('touchmove', onTouchMove)
      panel.removeEventListener('touchend', onTouchEnd)
      panel.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [])

  return (
    <div ref={backdropRef} className={styles.backdrop} onClick={() => onCloseRef.current()}>
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-hidden={closing || undefined}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <span className={styles.handle} aria-hidden="true" />
        <div ref={bodyRef} className={styles.body}>
          {children}
        </div>
      </div>
    </div>
  )
}
