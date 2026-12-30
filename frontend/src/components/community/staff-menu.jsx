import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Ban, Clock, RotateCcw, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react'
import FinishDialog from '../trials/finish-dialog'
import Avatar from '../ui/avatar'
import { useAccount } from '../../lib/account'
import { moderateItem } from '../../lib/admin'
import { actOn, loadPerson, useRole } from '../../lib/staff'
import { TIMEOUTS, actionsFor, staffError } from '../../lib/staff-rules'
import { dateLocale, useT } from '../../lib/i18n'

// "Until 3:40 pm", or with the day when that is not today.
export function useUntil() {
  const { t, lang } = useT()
  return (iso) => {
    const end = new Date(iso)
    const today = end.toDateString() === new Date().toDateString()
    return t('st_until', {
      time: end.toLocaleString(dateLocale(lang), { ...(today ? {} : { weekday: 'short', day: 'numeric', month: 'short' }), hour: 'numeric', minute: '2-digit' }),
    })
  }
}

export function PersonTags({ person }) {
  const { t } = useT()
  const until = useUntil()
  if (!person) return null
  return (
    <>
      {person.role && <span className="tag !border-graphite !bg-highlight-yellow !text-graphite">{t(`st_${person.role}`)}</span>}
      {person.kind === 'ban' && <span className="tag !border-doodle-red !bg-highlight-pink !text-graphite">{t('st_banned')}</span>}
      {person.kind === 'timeout' && (
        <span className="tag !border-graphite/60 !bg-highlight-orange !text-graphite">
          {t('st_timedOut')} · {until(person.ends_at)}
        </span>
      )}
    </>
  )
}

const ROW =
  'tap flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 text-left font-print text-[17px] text-graphite hover:bg-highlight-yellow/50 focus-visible:bg-highlight-yellow/50 focus-visible:outline-none disabled:opacity-50 dark:text-paper dark:hover:bg-white/10 dark:focus-visible:bg-white/10'

const ICON = { promote: ShieldCheck, demote: ShieldOff, ban: Ban, lift: RotateCcw }

// What the owner and admins get by right-clicking a message, or from its "..."
// on a phone. `target` is { x, y, account, name, message, onDeleted, onChanged }.
function StaffMenu({ target, role, onClose }) {
  const { t } = useT()
  const { user } = useAccount()
  const [person, setPerson] = useState(null)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [asking, setAsking] = useState('')
  const [place, setPlace] = useState(null)
  const boxRef = useRef(null)
  const { account, name, message } = target
  const self = account === user?.id
  const actions = actionsFor({ mine: role, theirs: person?.role, self, held: Boolean(person?.kind) })

  async function refresh() {
    if (!account) return setReady(true)
    const { person: next, error: failure } = await loadPerson(account)
    setPerson(next)
    setError(failure ? t(staffError(failure)) : '')
    setReady(true)
  }
  useEffect(() => {
    refresh()
    const previous = document.activeElement
    return () => previous?.focus?.({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Beside the pointer, but never off the screen. Phones get it at the foot of
  // the screen instead (see the classes below).
  useLayoutEffect(() => {
    const box = boxRef.current.getBoundingClientRect()
    setPlace({
      left: Math.max(8, Math.min(target.x, window.innerWidth - box.width - 8)),
      top: Math.max(8, Math.min(target.y, window.innerHeight - box.height - 8)),
    })
  }, [ready, target, person, error, done])
  useEffect(() => {
    if (ready && !asking) boxRef.current?.querySelector('[role^=menuitem]')?.focus({ preventScroll: true })
  }, [ready, asking])

  useEffect(() => {
    if (asking) return undefined
    const away = (event) => !boxRef.current?.contains(event.target) && onClose()
    // Smooth scrolling can still be settling when the menu opens.
    const from = window.scrollY
    const scrolled = () => Math.abs(window.scrollY - from) > 60 && window.matchMedia('(min-width: 640px)').matches && onClose()
    // Escape works even when an action has just removed the focused button.
    const escape = (event) => event.key === 'Escape' && onClose()
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', escape)
    window.addEventListener('scroll', scrolled, { passive: true })
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', scrolled)
    }
  }, [asking, onClose])

  function onKeyDown(event) {
    if (event.key === 'Tab') {
      event.preventDefault()
      return onClose()
    }
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const items = [...boxRef.current.querySelectorAll('[role^=menuitem]:not(:disabled)')]
    items[(items.indexOf(document.activeElement) + step + items.length) % items.length]?.focus()
  }

  async function run(act, minutes) {
    setAsking('')
    setBusy(true)
    setError('')
    setDone('')
    const { error: refusal } = await actOn(account, act, minutes)
    if (refusal) setError(t(staffError(refusal)))
    else {
      setDone(t(`st_did_${act}`, { name }))
      await refresh()
      target.onChanged?.()
    }
    setBusy(false)
  }

  async function remove() {
    setAsking('')
    setBusy(true)
    const { error: refusal } = await moderateItem(message, 'delete')
    setBusy(false)
    if (refusal) return setError(t(staffError(refusal)))
    onClose()
    target.onDeleted?.()
  }

  const confirm = asking && {
    title: t(asking === 'delete' ? 'st_askDelete' : `st_ask_${asking}`, { name }),
    body: asking === 'delete' ? t('cm_queueDeleteBody', { text: `${message.body.slice(0, 80)}${message.body.length > 80 ? '…' : ''}`, name }) : t(`st_ask_${asking}Body`),
    label: t(asking === 'delete' ? 'delete' : `st_${asking}`),
  }

  return createPortal(
    <>
      <div
        ref={boxRef}
        role="menu"
        aria-label={t('st_menu', { name })}
        data-testid="staff-menu"
        onKeyDown={onKeyDown}
        onContextMenu={(event) => event.preventDefault()}
        style={{ left: place?.left ?? target.x, top: place?.top ?? target.y }}
        className="sheet fixed z-[45] w-72 !rounded-2xl p-2 shadow-lift dark:bg-surface-dark max-sm:!inset-x-3 max-sm:!bottom-[calc(0.75rem+env(safe-area-inset-bottom))] max-sm:!top-auto max-sm:w-auto"
      >
        <div className="flex items-center gap-2.5 px-2 pb-2 pt-1">
          <Avatar name={name} className="h-9 w-9 text-[18px]" />
          <div className="min-w-0">
            <p className="truncate font-print text-[17.5px] leading-6 text-graphite dark:text-paper">{name}</p>
            <p className="flex flex-wrap gap-1 empty:hidden">
              <PersonTags person={person} />
            </p>
          </div>
        </div>

        {message && (
          <button type="button" role="menuitem" disabled={busy} onClick={() => setAsking('delete')} data-act="delete" className={`${ROW} hover:!bg-highlight-pink/60 dark:hover:!bg-highlight-pink/15`}>
            <Trash2 className="h-5 w-5 text-doodle-red" aria-hidden="true" />
            {t('st_delete')}
          </button>
        )}

        {ready && actions.length > 0 && (
          <div className={message ? 'mt-1.5 border-t-2 border-dashed border-graphite/15 pt-1.5 dark:border-paper/15' : ''}>
            {actions.map((act) => {
              if (act === 'timeout') {
                return (
                  <div key={act} role="group" aria-label={t('st_timeout')} className="px-2.5 py-1.5">
                    <p className="mb-1.5 flex items-center gap-2.5 font-print text-[17px] text-graphite dark:text-paper">
                      <Clock className="h-5 w-5" aria-hidden="true" />
                      {t('st_timeout')}
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TIMEOUTS.map((minutes) => (
                        <button key={minutes} type="button" role="menuitem" disabled={busy} data-act={`timeout-${minutes}`} onClick={() => run('timeout', minutes)} className="tap btn btn-sm btn-quiet !px-1 max-sm:!h-11">
                          {t(`st_for_${minutes}`)}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              }
              const Icon = ICON[act]
              return (
                <button key={act} type="button" role="menuitem" disabled={busy} data-act={act} onClick={() => (act === 'lift' ? run(act) : setAsking(act))} className={ROW}>
                  <Icon className={`h-5 w-5 ${act === 'ban' ? 'text-doodle-red' : ''}`} aria-hidden="true" />
                  {t(act === 'lift' ? (person.kind === 'ban' ? 'st_unban' : 'st_untimeout') : `st_${act}`)}
                </button>
              )
            })}
          </div>
        )}
        {done && <p role="status" className="px-2.5 pb-1 pt-2 font-print text-[16px] good">{done}</p>}
        {error && <p role="alert" className="px-2.5 pb-1 pt-2 font-print text-[16px] bad">{error}</p>}
      </div>

      <FinishDialog
        open={Boolean(asking)}
        title={confirm?.title}
        body={confirm?.body}
        confirmLabel={confirm?.label}
        cancelLabel={t('st_cancel')}
        tone={['delete', 'ban'].includes(asking) ? 'danger' : 'default'}
        onCancel={() => setAsking('')}
        onConfirm={() => (asking === 'delete' ? remove() : run(asking))}
      />
    </>,
    document.body,
  )
}

// const staff = useStaffMenu()
//   staff.role                   'owner', 'admin' or null
//   staff.open(event, target)    from a right-click or a button
//   {staff.menu}                 rendered once, anywhere
export function useStaffMenu() {
  const role = useRole()
  const [target, setTarget] = useState(null)

  function open(event, next) {
    if (!role) return
    if (event.type === 'contextmenu') {
      // Shift, a link or a text box keeps the browser's own menu.
      if (event.shiftKey || event.target.closest('a, input, textarea')) return
      event.stopPropagation()
      // A Mac selects the word under a right-click.
      window.getSelection()?.removeAllRanges()
    }
    event.preventDefault()
    const box = event.currentTarget.getBoundingClientRect()
    // The keyboard's menu key gives no pointer position.
    const pointer = event.type === 'contextmenu' && (event.clientX || event.clientY)
    setTarget({ ...next, x: pointer ? event.clientX : box.right - 288, y: pointer ? event.clientY : box.top + 40, key: Date.now() })
  }

  return { role, open, menu: target && role && <StaffMenu key={target.key} target={target} role={role} onClose={() => setTarget(null)} /> }
}
