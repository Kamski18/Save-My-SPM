import { createPortal } from 'react-dom'
import { useT } from '../../lib/i18n'
import { useDialog } from './use-dialog'

// A small, deliberate confirmation before something irreversible — scoring a
// paper with blanks, or deleting an upload. Cancelling is the default action;
// `onBack` lets that button also go somewhere, such as the first blank question.
export default function FinishDialog({
  open,
  title,
  body,
  confirmLabel: confirmProp,
  cancelLabel: cancelProp,
  tone = 'default',
  onCancel,
  onBack = onCancel,
  onConfirm,
}) {
  const { t } = useT()
  const confirmLabel = confirmProp ?? t('finishAndScore')
  const cancelLabel = cancelProp ?? t('keepGoing')
  const panelRef = useDialog(open, onCancel)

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
            onClick={onBack}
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
