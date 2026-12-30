import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react'
import { PaperClock } from './paper-clock'
import { parseDuration } from '../../lib/trials'
import { useT } from '../../lib/i18n'

// What stays on screen while a paper is being answered: the time and how much
// is done above, moving about below, under the thumb.
export function PaperBar({ paper, clock, timed, done, total, line, finishLabel, onFinish }) {
  const { t } = useT()
  return (
    <div role="region" aria-label={t('mcq_paperProgress')} className="paper-bar">
      <div className="page-container flex h-[3.75rem] items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-5">
          {timed && <PaperClock clock={clock} limit={parseDuration(paper.duration)} />}
          <span className={`tabular-nums ${timed ? 'small-print' : 'font-print text-[17px] text-graphite dark:text-paper'}`}>{line}</span>
        </div>
        <button type="button" onClick={onFinish} data-testid="paper-finish" className="tap btn btn-quiet">
          {finishLabel ?? t('mcq_finish')}
        </button>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={t('analysis_answered')}
        className="h-1.5 w-full overflow-hidden bg-graphite/10 dark:bg-paper/10"
      >
        <div
          className="h-full origin-left bg-doodle-blue transition-transform duration-300 motion-reduce:transition-none"
          style={{ transform: `scaleX(${total ? Math.min(1, done / total) : 0})` }}
        />
      </div>
    </div>
  )
}

// It sticks to the bottom of the paper rather than the window, so it comes to
// rest above the site footer.
export function PaperNav({ onBack, onNext, nextLabel, onMap, mapClassName = '', children }) {
  const { t } = useT()
  return (
    <nav
      aria-label={t('pp_moveAbout')}
      className="sticky bottom-0 z-30 border-t-2 border-graphite/15 bg-paper/95 pb-[env(safe-area-inset-bottom,0px)] dark:border-paper/15 dark:bg-paper-dark/95"
    >
      <div className="page-container flex h-[4.25rem] items-center gap-2.5 sm:gap-3">
        <button type="button" onClick={onBack} disabled={!onBack} aria-label={t('prev')} className="tap btn btn-quiet !h-12 max-sm:w-12 max-sm:!px-0">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span className="max-sm:hidden">{t('prev')}</span>
        </button>
        <button type="button" onClick={onMap} data-testid="open-question-map" className={`tap btn btn-quiet !h-12 min-w-0 flex-1 max-sm:!gap-1.5 max-sm:!px-2 sm:flex-none ${mapClassName}`}>
          <LayoutGrid className="h-5 w-5 shrink-0" aria-hidden="true" />
          {children}
        </button>
        <button type="button" onClick={onNext} disabled={!onNext} data-testid="paper-next" className="tap ml-auto btn btn-primary !h-12 !px-5 max-[350px]:!px-4">
          {nextLabel ?? t('next')}
          {!nextLabel && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </nav>
  )
}
