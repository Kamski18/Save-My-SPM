import { LayoutGrid } from 'lucide-react'
import ToolCard from './ToolCard'
import { GRID, TEMPLATES, templateOf, widthOf } from '../../lib/dashboard-layout'
import { useT } from '../../lib/i18n'

// Roughly how tall each tile is, in rows of the little drawings.
const ROWS = { assignments: 9, notes: 7, calendar: 8, todo: 5, papers: 7, timer: 4, saved: 4 }
const TINT = {
  assignments: 'bg-highlight-yellow',
  notes: 'bg-highlight-blue',
  calendar: 'bg-highlight-green',
  todo: 'bg-highlight-pink',
  papers: 'bg-highlight-orange',
  timer: 'bg-doodle-red/40',
  saved: 'bg-paper',
}

// A small drawing of a layout: the same grid as the board, packed the same way.
function Sketch({ layout }) {
  return (
    <span
      aria-hidden="true"
      className="grid w-full gap-[3px]"
      style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`, gridAutoRows: '4px', gridAutoFlow: 'row dense' }}
    >
      {layout.order.map((id) => (
        <span
          key={id}
          className={`rounded-[3px] border border-graphite/50 ${TINT[id]} dark:border-paper/40`}
          style={{ gridColumnEnd: `span ${widthOf(layout, id)}`, gridRowEnd: `span ${layout.closed.includes(id) ? 2 : ROWS[id]}` }}
        />
      ))}
    </span>
  )
}

// Ready-made dashboards to start from. Picking one rearranges the board; the
// student can still move and resize from there.
export default function LayoutPicker({ layout, onPick }) {
  const { t } = useT()
  const current = templateOf(layout)
  return (
    <ToolCard id="layouts" icon={LayoutGrid} tint="bg-highlight-blue" title={t('layout_title')}>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {TEMPLATES.map((template) => (
          <li key={template.id}>
            <button
              type="button"
              onClick={() => onPick(template.layout)}
              aria-pressed={current === template.id}
              data-template={template.id}
              className="tap group grid h-full w-full content-start gap-2 rounded-xl border-2 border-graphite/20 p-2.5 text-left transition-colors hover:border-graphite aria-pressed:border-graphite aria-pressed:bg-highlight-yellow/30 dark:border-paper/20 dark:hover:border-paper/60 dark:aria-pressed:border-paper/70 dark:aria-pressed:bg-white/5"
            >
              <Sketch layout={template.layout} />
              <span className="font-print text-[16px] leading-5 text-graphite dark:text-paper">{t(`layout_${template.id}`)}</span>
              <span className="font-print text-[13.5px] leading-4 text-graphite-muted dark:text-paper/60">{t(`layout_${template.id}Hint`)}</span>
            </button>
          </li>
        ))}
      </ul>
    </ToolCard>
  )
}
