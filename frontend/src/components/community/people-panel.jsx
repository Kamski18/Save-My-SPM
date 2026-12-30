import { useEffect, useState } from 'react'
import { MoreHorizontal, Search } from 'lucide-react'
import Avatar from '../ui/avatar'
import { useAccount } from '../../lib/account'
import { loadHistory, loadPeople } from '../../lib/staff'
import { actionsFor, staffError } from '../../lib/staff-rules'
import { useT } from '../../lib/i18n'
import { When } from './feed-parts'
import { PersonTags, useStaffMenu } from './staff-menu'

// Everyone with a role, a time-out or a ban, a search for anyone else, and what
// was done lately. The same menu as in the feed does the work.
export default function PeoplePanel() {
  const { t } = useT()
  const { user } = useAccount()
  const staff = useStaffMenu()
  const [find, setFind] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])

  async function refresh() {
    setResult(await loadPeople(find))
    setHistory(await loadHistory())
  }
  useEffect(() => {
    let live = true
    const wait = setTimeout(async () => {
      const next = await loadPeople(find)
      if (live) setResult(next)
    }, find ? 250 : 0)
    return () => {
      live = false
      clearTimeout(wait)
    }
  }, [find])
  useEffect(() => {
    loadHistory().then(setHistory)
  }, [])

  if (result?.missing) return <p className="sheet mt-4 p-4 font-print text-[17px] leading-6 text-graphite dark:text-paper">{t('st_setup')}</p>

  return (
    <div className="mt-3 grid gap-8 lg:grid-cols-2 lg:items-start">
      <section aria-label={t('st_people')} className="min-w-0">
        <label className="relative block">
          <span className="sr-only">{t('st_find')}</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-muted" aria-hidden="true" />
          <input type="search" value={find} onChange={(event) => setFind(event.target.value)} placeholder={t('st_find')} autoCapitalize="none" className="field !pl-10" />
        </label>
        {result?.error && <p role="alert" className="mt-3 font-print text-[16px] bad">{t(staffError(result.error))}</p>}
        {result && !result.people.length && <p className="mt-5 title-card">{t('st_nobody')}</p>}
        <ul className="mt-3 divide-y-2 divide-rule dark:divide-rule-dark">
          {(result?.people || []).map((person) => {
            const open = (event) => staff.open(event, { account: person.account, name: person.username, onChanged: refresh })
            // Nothing to offer on the owner, another admin or yourself: no empty menu.
            const can = actionsFor({ mine: staff.role, theirs: person.role, self: person.account === user?.id, held: Boolean(person.kind) }).length > 0
            return (
              <li key={person.account} data-person={person.username} onContextMenu={can ? open : undefined} className="flex min-h-14 items-center gap-2.5 py-1.5">
                <Avatar name={person.username} className="h-9 w-9 text-[18px]" />
                <span className="min-w-0 truncate font-print text-[17px] text-graphite dark:text-paper">{person.username}</span>
                <span className="flex flex-wrap gap-1">
                  <PersonTags person={person} />
                </span>
                {can && (
                  <button type="button" onClick={open} aria-haspopup="menu" aria-label={t('st_menu', { name: person.username })} className="tap ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-lg text-graphite-muted hover:text-graphite dark:text-paper/60 dark:hover:text-paper">
                    <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {history.length > 0 && (
        <section aria-labelledby="staff-history" className="min-w-0">
          <h2 id="staff-history" className="title-card">{t('st_history')}</h2>
          <ul className="mt-2 grid grid-cols-1 gap-2.5">
            {history.map((row) => (
              <li key={row.id} className="min-w-0 font-print text-[16px] leading-6 text-graphite-soft dark:text-paper/75">
                {t(`st_log_${row.action}`, { actor: row.actor || '?', name: row.target || '?' })} <When iso={row.created_at} />
                {row.detail && row.action !== 'timeout' && <span className="block truncate small-print">“{row.detail}”</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {staff.menu}
    </div>
  )
}
