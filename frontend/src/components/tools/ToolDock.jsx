import { useEffect, useRef } from 'react'
import { CardContext } from './ToolCard'
import { gsap, reducedMotion } from '../../lib/motion'

// The tools that are only needed now and then: a row of small icons, each of
// which opens its card in a panel over the dashboard.
export default function ToolDock({ tools, openId, onOpen, label }) {
  const open = tools.find((tool) => tool.id === openId)
  const dialogRef = useRef(null)
  const isOpen = Boolean(open)

  // A real dialog brings Escape, the focus trap and the return of focus to the
  // icon that opened it.
  useEffect(() => {
    const dialog = dialogRef.current
    if (isOpen && !dialog.open) {
      dialog.showModal()
      if (!reducedMotion()) {
        gsap.fromTo(dialog, { scale: 0.9, y: 24, autoAlpha: 0 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'all' })
      }
    }
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  return (
    <>
      <div role="group" data-dock aria-label={label} className="flex shrink-0 items-start gap-2.5">
        {tools.map(({ id, icon: Icon, tint, name, badge }) => (
          <button
            key={id}
            type="button"
            data-testid={`dock-${id}`}
            aria-haspopup="dialog"
            title={name}
            onClick={() => onOpen(id)}
            className="tap group flex flex-col sm:w-[76px] items-center gap-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-school"
          >
            <span
              className={`wobble relative grid h-11 w-11 place-items-center rounded-xl border-2 border-graphite text-graphite shadow-note dark:border-paper/25 ${tint}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {badge != null && (
                <span className="absolute -right-2 -top-2 rounded-full sm:-right-3 border-2 border-graphite bg-paper px-1.5 font-print text-[13px] leading-[18px] tabular-nums dark:border-paper/40 dark:bg-surface-dark dark:text-paper">
                  {badge}
                </span>
              )}
            </span>
            <span className="text-center font-print text-[14px] max-sm:sr-only leading-4 text-graphite-soft dark:text-paper/60">
              {name}
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={open?.name}
        data-lenis-prevent
        onClose={() => onOpen(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) onOpen(null)
        }}
        className="mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-full overflow-y-auto rounded-t-[20px] border-2 border-graphite bg-paper p-0 text-graphite backdrop:bg-graphite/50 dark:border-paper/30 dark:bg-surface-dark dark:text-paper sm:my-auto sm:max-w-md sm:rounded-[18px]"
      >
        {open && (
          <CardContext.Provider value={{ kind: 'panel', onClose: () => onOpen(null) }}>{open.node}</CardContext.Provider>
        )}
      </dialog>
    </>
  )
}
