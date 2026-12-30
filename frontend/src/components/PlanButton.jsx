import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarCheck, CalendarPlus, X } from 'lucide-react'
import { addDays, dayKey, daysUntil, parseDay } from '../lib/assignments'
import { plannedItem, usePlan, withPlanned, withoutPlanned } from '../lib/plan'
import { dateLocale, useT } from '../lib/i18n'

// "Plan" on a chapter or a paper: pick a day and it joins the dashboard's plan.
// Once planned the button says when, and opening it again moves or removes it.
// `iconOnPhone` leaves the words out where a phone needs the room for a title.
export default function PlanButton({ to, title, subject, compact = false, iconOnPhone = false, className = '' }) {
  const { t, lang } = useT()
  const [plan, setPlan] = usePlan()
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState(null)
  const buttonRef = useRef(null)
  const menuRef = useRef(null)
  const today = dayKey(new Date())
  const planned = plannedItem(plan, to)

  const close = (refocus = true) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    if (!open) return
    const button = buttonRef.current.getBoundingClientRect()
    const menu = menuRef.current.getBoundingClientRect()
    const below = button.bottom + 6
    setPlace({
      left: Math.max(8, Math.min(button.right - menu.width, document.documentElement.clientWidth - menu.width - 8)),
      top: below + menu.height > window.innerHeight ? Math.max(8, button.top - menu.height - 6) : below,
    })
    menuRef.current.querySelector('button')?.focus({ preventScroll: true })
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onPointer = (event) => {
      if (!menuRef.current?.contains(event.target) && !buttonRef.current?.contains(event.target)) close(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    const onScroll = () => close(false)
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [open])

  const choose = (due) => {
    setPlan((list) => withPlanned(list, { to, title, subject, due }))
    close()
  }

  const days = planned?.due ? daysUntil(planned.due, today) : null
  const when =
    days === null
      ? t('plan_planned')
      : days === 0
        ? t('plan_today')
        : days === 1
          ? t('plan_tomorrow')
          : parseDay(planned.due).toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })
  const Icon = planned ? CalendarCheck : CalendarPlus
  const choices = [
    { label: t('plan_today'), due: today },
    { label: t('plan_tomorrow'), due: addDays(today, 1) },
    { label: t('plan_week'), due: addDays(today, 7) },
  ]

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        data-testid="plan-button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={planned ? t('plan_changeLabel', { name: title, when }) : t('plan_addLabel', { name: title })}
        className={`tap btn btn-quiet ${compact ? 'btn-sm' : ''} ${planned ? '!border-graphite !bg-highlight-green !text-graphite' : ''} ${className}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        <span className={iconOnPhone ? 'max-sm:sr-only' : undefined}>{planned ? when : t('plan_add')}</span>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="dialog"
            aria-label={t('plan_addLabel', { name: title })}
            style={{ left: place?.left ?? 0, top: place?.top ?? 0 }}
            className="sheet fixed z-[60] grid w-60 gap-1.5 p-2 shadow-lift"
          >
            {choices.map((choice) => (
              <button
                key={choice.due}
                type="button"
                onClick={() => choose(choice.due)}
                aria-pressed={planned?.due === choice.due}
                className={`tap btn btn-sm btn-quiet !justify-between ${planned?.due === choice.due ? '!bg-highlight-yellow !text-graphite' : ''}`}
              >
                {choice.label}
                <span className="text-[14px] opacity-80">
                  {parseDay(choice.due).toLocaleDateString(dateLocale(lang), { weekday: 'short', day: 'numeric' })}
                </span>
              </button>
            ))}
            <input
              type="date"
              min={today}
              value={planned?.due || ''}
              onChange={(event) => event.target.value && setPlan((list) => withPlanned(list, { to, title, subject, due: event.target.value }))}
              aria-label={t('plan_pickDay')}
              className="field !h-10 sm:!h-9"
            />
            {planned && (
              <button
                type="button"
                onClick={() => {
                  setPlan((list) => withoutPlanned(list, to))
                  close()
                }}
                className="tap btn btn-sm btn-quiet btn-danger"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                {t('plan_remove')}
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}
