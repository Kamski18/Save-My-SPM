import { createPortal } from 'react-dom'
import { Flag, X } from 'lucide-react'
import { useT } from '../../lib/i18n'
import { useDialog } from './use-dialog'

// The whole paper as numbers: which questions are answered, blank or flagged
// while answering, and right or wrong afterwards. Tap one to go there.
const LOOK = {
  blank: 'border-graphite/30 text-graphite dark:border-paper/30 dark:text-paper/80',
  part: 'border-graphite bg-highlight-blue/50 text-graphite dark:border-paper/60 dark:bg-white/10 dark:text-paper',
  done: 'border-graphite bg-graphite text-paper dark:border-paper/60 dark:bg-paper/75 dark:text-graphite',
  off: 'border-dashed border-graphite/25 text-graphite-muted dark:border-paper/20 dark:text-paper/50',
  right: 'border-doodle-green bg-highlight-green/70 text-graphite dark:bg-highlight-green/20 dark:text-paper',
  wrong: 'border-doodle-red bg-highlight-pink text-graphite dark:bg-highlight-pink/20 dark:text-paper',
}
const NAME = {
  blank: 'mcq_unansweredLower',
  part: 'pp_partly',
  done: 'mcq_answeredLower',
  off: 'pp_notChosen',
  right: 'resultCorrect',
  wrong: 'pp_wrongLower',
}

// `items` are { key, n, state, flagged, current, marks }.
export function MapGrid({ items, onJump, className = '' }) {
  const { t } = useT()
  return (
    <ul className={`grid gap-2 ${className}`}>
      {items.map((item) => (
        <li key={item.key}>
          <button
            type="button"
            onClick={() => onJump(item)}
            data-state={item.state}
            aria-label={[
              `${t('questionWord')} ${item.n}`,
              t(NAME[item.state]),
              item.marks,
              item.flagged && t('pp_flaggedLower'),
              item.current && t('mcq_currentLower'),
            ]
              .filter(Boolean)
              .join(', ')}
            aria-current={item.current ? 'true' : undefined}
            className={`tap relative grid h-11 w-full place-items-center rounded-xl border-2 font-print text-[17px] leading-none tabular-nums ${LOOK[item.state]} ${
              item.current ? 'ring-[3px] ring-doodle-blue ring-offset-2 ring-offset-paper dark:ring-offset-surface-dark' : ''
            }`}
          >
            <span>
              {item.n}
              {item.marks && <span className="mt-0.5 block text-[13px] leading-none opacity-80">{item.marks}</span>}
            </span>
            {item.flagged && (
              <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-doodle-red text-white">
                <Flag className="h-3 w-3 fill-current" />
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}

export function MapKey({ states }) {
  const { t } = useT()
  return (
    <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1.5">
      {states.map((state) => (
        <li key={state} className="flex items-center gap-1.5 small-print">
          {state === 'flag' ? (
            <Flag className="h-4 w-4 fill-doodle-red text-doodle-red" />
          ) : (
            <span className={`h-4 w-4 rounded-[5px] border-2 ${LOOK[state]}`} />
          )}
          {t(state === 'flag' ? 'pp_flaggedLower' : NAME[state])}
        </li>
      ))}
    </ul>
  )
}

// The map over the page: up from the bottom on a phone, in the middle elsewhere.
export function MapSheet({ open, onClose, onJump, items, states, children }) {
  const { t } = useT()
  const panelRef = useDialog(open, onClose)
  if (!open) return null

  return createPortal(
    <div
      className="dialog-backdrop fixed inset-0 z-50 flex items-end justify-center bg-graphite/50 dark:bg-black/60 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="question-map-title"
        data-testid="question-map"
        data-lenis-prevent
        className="sheet dialog-panel max-h-[85svh] w-full max-w-md overflow-y-auto overscroll-contain px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-3 max-sm:rounded-b-none max-sm:border-x-0 max-sm:border-b-0 sm:p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="question-map-title" className="title-section">
            {t('mcq_answerSheet')}
          </h2>
          <button type="button" onClick={onClose} data-autofocus aria-label={t('close')} className="tap btn btn-quiet w-11 !px-0">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mb-3.5 mt-2.5">
          <MapKey states={states} />
        </div>
        <MapGrid
          items={items}
          className="grid-cols-6 sm:grid-cols-8"
          onJump={(item) => {
            onClose()
            onJump(item)
          }}
        />
        {children && <div className="mt-4 flex flex-wrap gap-2.5">{children}</div>}
      </div>
    </div>,
    document.body,
  )
}
