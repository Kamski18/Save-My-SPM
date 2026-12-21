import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useT } from '../../lib/i18n'

// A small, deliberate confirmation before something irreversible — scoring a
// paper with blanks, or deleting an upload. Cancelling is the default action.
export default function FinishDialog({
  open,
  title,
  body,
  confirmLabel: confirmProp,
  cancelLabel: cancelProp,
  tone = 'default',
  onCancel,
  onConfirm,
}) {
  const { t } = useT()
  const confirmLabel = confirmProp ?? t('finishAndScore')
  const cancelLabel = cancelProp ?? t('keepGoing')
  const panelRef = useRef(null)
  const previousFocus = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    previousFocus.current = document.activeElement
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = [
        ...(panelRef.current?.querySelectorAll(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ) || []),
      ]
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const frame = requestAnimationFrame(() => {
      panelRef.current?.querySelector('[data-autofocus]')?.focus()
    })
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      previousFocus.current?.focus?.()
    }
  }, [open, onCancel])

  if (!open) return null

  return createPortal(
    <div
      className="dialog-backdrop fixed inset-0 z-50 grid place-items-center bg-graphite/50 p-4 backdrop-blur-sm dark:bg-black/60"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="finish-dialog-title"
        className="sheet dialog-panel w-full max-w-md bg-paper card-inset-lg shadow-lift dark:bg-paper-dark"
      >
        <h2 id="finish-dialog-title" className="title-section">
          {title}
        </h2>
        <p className="mt-2 text-[16px] leading-6 text-graphite-soft dark:text-paper/65">{body}</p>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            data-autofocus
            className="tap btn btn-quiet"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`tap btn ${tone === 'danger' ? 'border-doodle-red bg-doodle-red !text-white hover:brightness-95' : 'btn-primary'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
