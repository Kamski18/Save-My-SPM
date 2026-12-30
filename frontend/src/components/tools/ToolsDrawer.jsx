import { useLayoutEffect, useRef } from 'react'
import { ArrowLeft, Briefcase, LayoutDashboard } from 'lucide-react'
import ToolCard, { CardContext } from './ToolCard'
import { useT } from '../../lib/i18n'

// The Tools tab: everything taken off the dashboard with its X, plus the tools
// that only live here. Each opens inside this panel and can go back on the board,
// except on a phone, where the dashboard is not arranged (no `onRestore`).
// Shows a dashboard tile that lives in the Tools tab. The tile itself stays
// mounted by the board; its element is only lent to this panel while open.
function Parked({ host }) {
  const slot = useRef(null)
  useLayoutEffect(() => {
    if (!host) return undefined
    slot.current.append(host)
    return () => {
      if (host.parentElement === slot.current) host.remove()
    }
  }, [host])
  return <div ref={slot} />
}

export default function ToolsDrawer({ items, pick, onPick, onRestore, onClose, hostOf }) {
  const { t } = useT()
  const open = items.find((item) => item.id === pick)

  if (open) {
    return (
      <div>
        <div className="flex items-center justify-between gap-2 border-b-2 border-graphite/10 px-3 py-2 dark:border-white/10">
          <button type="button" onClick={() => onPick(null)} className="btn btn-quiet btn-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('tools_title')}
          </button>
          {open.board && onRestore && (
            <button type="button" data-testid={`restore-${open.id}`} onClick={() => onRestore(open.id)} className="btn btn-quiet btn-sm">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              {t('tools_putBack')}
            </button>
          )}
        </div>
        {open.board ? (
          <Parked host={hostOf(open.id)} />
        ) : (
          <CardContext.Provider value={{ kind: 'panel', onClose }}>{open.node}</CardContext.Provider>
        )}
      </div>
    )
  }

  return (
    <ToolCard id="tools" icon={Briefcase} tint="bg-highlight-orange" title={t('tools_title')}>
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {items.map(({ id, icon: Icon, tint, name, board }) => (
          <li key={id} className="relative">
            <button
              type="button"
              data-testid={`tools-${id}`}
              onClick={() => onPick(id)}
              className="tap flex w-full flex-col items-start gap-2 rounded-xl border-2 border-graphite/15 p-3 text-left transition-colors hover:border-graphite dark:border-white/15 dark:hover:border-paper/50"
            >
              <span className={`wobble grid h-10 w-10 place-items-center rounded-lg border-2 border-graphite text-graphite dark:border-paper/25 ${tint}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-print text-[17px] leading-5">{name}</span>
            </button>
            {board && onRestore && (
              <button
                type="button"
                onClick={() => onRestore(id)}
                title={t('tools_putBack')}
                aria-label={`${t('tools_putBack')}: ${name}`}
                className="tap absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-lg text-graphite-muted hover:bg-graphite/5 hover:text-graphite dark:text-paper/50 dark:hover:bg-white/10 dark:hover:text-paper"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {onRestore && <p className="small-print mt-4">{t('tools_hint')}</p>}
    </ToolCard>
  )
}
