import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { AlertCircle } from 'lucide-react'
import SectionLabel from '../ui/section-label'
import { useT } from '../../lib/i18n'

// A small, deliberate confirmation before something irreversible — scoring a
// paper with blanks, or deleting an upload. Cancelling is the default action.
export default function FinishDialog({
  open,
  title,
  body,
  overline: overlineProp,
  confirmLabel: confirmProp,
  cancelLabel: cancelProp,
  tone = 'default',
  onCancel,
  onConfirm,
}) {
  const { t } = useT()
  const overline = overlineProp ?? t('beforeYouFinish')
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
        className="dialog-panel w-full max-w-md border border-rule bg-paper card-inset-lg shadow-lift dark:border-rule-dark dark:bg-paper-dark"
      >
        <SectionLabel>{overline}</SectionLabel>
        <div className="mt-3 flex items-start gap-3">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center border border-school/25 bg-school-50 text-school dark:border-school-light/25 dark:bg-school-light/10 dark:text-school-light">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="finish-dialog-title"
              className="font-serif text-xl leading-snug tracking-[-0.015em] text-graphite dark:text-paper"
            >
              {title}
            </h2>
            <p className="mt-1.5 text-[15px] leading-6 text-graphite-soft dark:text-paper/60">{body}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-rule pt-4 dark:border-rule-dark">
          <button
            type="button"
            onClick={onCancel}
            data-autofocus
            className="tap inline-flex h-9 items-center border border-rule px-3 text-[14.5px] font-print text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite dark:border-rule-dark dark:text-paper/55 dark:hover:border-paper/30 dark:hover:text-paper"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`tap inline-flex h-9 items-center border px-4 text-[14.5px] font-print transition-colors ${
              tone === 'danger'
                ? 'border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700'
                : 'border-graphite bg-graphite text-paper hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
