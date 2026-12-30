import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Clock, EyeOff, Heart, Paperclip, PenLine, RotateCw, Search, VolumeX, X } from 'lucide-react'
import { CoverFan } from '../ui/page-header'
import { useAccount } from '../../lib/account'
import {
  FEED_PAGE,
  askFrom,
  filterPosts,
  isUnanswered,
  loadFeed,
  loadMyUpvotes,
  mergePosts,
  readHidden,
  searchWord,
  setUpvote,
  sortPosts,
  writeHidden,
} from '../../lib/feed'
import { useT } from '../../lib/i18n'
import { loadRestriction } from '../../lib/staff'
import { feedDraftWaiting } from '../../lib/draft'
import { reducedMotion } from '../../lib/motion'
import Composer from './composer'
import { SUBJECT_NAMES, bothNames, nameIn, useSettle } from './feed-parts'
import { KindRules } from './moderation-notice'
import PostEntry from './post-entry'
import { useStaffMenu, useUntil } from './staff-menu'

const CHIP =
  'tap inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-graphite/25 px-3.5 font-print text-[16px] text-graphite-soft aria-pressed:border-graphite aria-pressed:bg-highlight-yellow aria-pressed:text-graphite dark:border-paper/25 dark:text-paper/70 dark:aria-pressed:text-graphite sm:h-9'

// What the student came to ask about survives the trip to the sign-in page.
const ASK_KEY = 'sms-ask' // also read by pages/Account.jsx
function savedAsk() {
  try {
    return new URLSearchParams(sessionStorage.getItem(ASK_KEY) || '')
  } catch {
    return new URLSearchParams()
  }
}
function saveAsk(query) {
  try {
    if (query) sessionStorage.setItem(ASK_KEY, query)
    else sessionStorage.removeItem(ASK_KEY)
  } catch {
    // Storage blocked: the address still holds it.
  }
}

const reachKey = ({ view = 'all', subject = '', word = '' } = {}) => [view, subject, word].join('|')

// Pencil lines where the posts will be, a screen tall so that nothing below is
// seen jumping away when they arrive.
function Loading({ label }) {
  return (
    <div role="status" aria-label={label} className="min-h-screen">
      {[70, 92, 55].map((width) => (
        <div key={width} className="animate-pulse border-b-2 border-rule px-4 py-5 last:border-b-0 motion-reduce:animate-none dark:border-rule-dark sm:pl-[76px] sm:pr-5">
          <span className="block h-4 w-28 rounded-full bg-graphite/10 dark:bg-paper/10" />
          <span className="mt-4 block h-3.5 rounded-full bg-graphite/10 dark:bg-paper/10" style={{ width: `${width}%` }} />
          <span className="mt-3 block h-3.5 w-2/5 rounded-full bg-graphite/10 dark:bg-paper/10" />
        </div>
      ))}
    </div>
  )
}

function Blank({ title, art = false, children }) {
  return (
    <div className="swap-in grid justify-items-center gap-4 px-6 py-10 text-center sm:pl-[76px]">
      {art && <CoverFan names={['Biology', 'Mathematics', 'Sejarah']} />}
      <p className="font-hand text-[1.6rem] font-bold leading-tight text-graphite dark:text-paper">{title}</p>
      {children}
    </div>
  )
}

// In place of the box to write in, for someone in a time-out or banned. It says
// what still works, and nothing more: this is not the place for a telling-off.
function Held({ held }) {
  const { t } = useT()
  const until = useUntil()
  const ban = held.kind === 'ban'
  return (
    <div role="status" data-testid="held" className="flex items-start gap-3 p-4 font-print text-[17px] leading-6 text-graphite dark:text-paper sm:pl-[76px] sm:pr-5">
      <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p>
        {ban ? t('st_heldBan') : `${t('st_heldTimeout')} ${until(held.ends_at)}.`} <span className="text-graphite-soft dark:text-paper/75">{t('st_heldStill')}</span>
      </p>
    </div>
  )
}

// A post the reader just hid leaves a line to undo it.
function Gone({ item, onUndo }) {
  const { t } = useT()
  const Icon = item.person ? VolumeX : EyeOff
  return (
    <li data-post={`gone-${item.id}`} className="flex min-h-14 items-center gap-2.5 border-b-2 border-rule px-4 py-2 last:border-b-0 dark:border-rule-dark sm:pl-[76px] sm:pr-5" role="status">
      <Icon className="h-4 w-4 shrink-0 text-graphite-muted dark:text-paper/55" aria-hidden="true" />
      <span className="min-w-0 truncate font-print text-[16px] text-graphite-soft dark:text-paper/70">{item.person ? t('cm_muted', { name: item.person.name }) : t('cm_postHidden')}</span>
      <button type="button" onClick={onUndo} className="tap btn btn-sm btn-quiet ml-auto max-sm:!h-11">
        {t('cm_undo')}
      </button>
    </li>
  )
}

// The database is asked when the typing stops, not at every letter.
function useSearchPause(word) {
  const [settled, setSettled] = useState('')
  useEffect(() => {
    const wait = setTimeout(() => setSettled(word), word ? 350 : 0)
    return () => clearTimeout(wait)
  }, [word])
  return settled
}

// The feed on the Community page, written as one shared notebook page: a line to
// write on at the top, then everyone's entries under each other.
export default function Feed() {
  const { t, lang } = useT()
  const { ready, user } = useAccount()
  const [params, setParams] = useSearchParams()
  const [posts, setPosts] = useState(null)
  // '' while fine, 'missing' before the feed SQL has been run, 'failed' offline.
  const [trouble, setTrouble] = useState('')
  // How far back each filter has been loaded: { [filter]: { since, busy, failed } }.
  // `since` is '' once there is nothing older.
  const [reach, setReach] = useState({})
  const [upvotes, setUpvotes] = useState(new Set())
  const [view, setView] = useState('all')
  const [subject, setSubject] = useState('')
  const [order, setOrder] = useState('new')
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [rules, setRules] = useState(false)
  const [hidden, setHidden] = useState(readHidden)
  const [gone, setGone] = useState([])
  const [touched, setTouched] = useState(new Set())
  const [writeAway, setWriteAway] = useState(false)
  const [onFeed, setOnFeed] = useState(false)
  const [ask, setAsk] = useState(() => askFrom(params, SUBJECT_NAMES) || askFrom(savedAsk(), SUBJECT_NAMES))
  const [held, setHeld] = useState(null)
  const staff = useStaffMenu()
  const listRef = useRef(null)
  const boxRef = useRef(null)
  const composerRef = useRef(null)
  const pageRef = useRef(null)
  const searchRef = useRef(null)

  const asked = params.toString()
  useEffect(() => {
    const next = askFrom(new URLSearchParams(asked), SUBJECT_NAMES)
    if (!next) return
    setAsk(next)
    saveAsk(asked)
  }, [asked])

  function dropAsk() {
    setAsk(null)
    saveAsk('')
    if (params.has('ask') || params.has('ref')) setParams({}, { replace: true })
  }

  async function refresh() {
    const { posts: rows, error } = await loadFeed()
    // A refresh that fails keeps what is already on the page.
    if (error && posts?.length) return
    setTrouble(!error ? '' : error.code === 'PGRST205' || error.code === '42P01' ? 'missing' : 'failed')
    setPosts(rows)
    setReach({ [reachKey()]: { since: rows.length < FEED_PAGE ? '' : rows.at(-1).created_at } })
    if (!user) return
    setUpvotes(await loadMyUpvotes(rows.map((row) => row.id)))
    setHeld(await loadRestriction())
  }

  // The first or the next page of one filter.
  async function loadOlder(filter) {
    const key = reachKey(filter)
    setReach((all) => ({ ...all, [key]: { ...all[key], busy: true, failed: false } }))
    const { posts: rows, error } = await loadFeed({ ...filter, userId: user?.id, before: reach[key]?.since })
    if (error) return setReach((all) => ({ ...all, [key]: { ...all[key], busy: false, failed: true } }))
    setPosts((list) => mergePosts(list || [], rows))
    setReach((all) => ({ ...all, [key]: { since: rows.length < FEED_PAGE ? '' : rows.at(-1).created_at } }))
    if (user) {
      const mine = await loadMyUpvotes(rows.map((row) => row.id))
      setUpvotes((current) => new Set([...current, ...mine]))
    }
  }

  // The box comes back by itself when a time-out runs out.
  useEffect(() => {
    if (!held?.ends_at) return undefined
    const left = new Date(held.ends_at).getTime() - Date.now()
    if (left > 2 ** 31 - 1) return undefined
    const timer = setTimeout(() => setHeld(null), Math.max(0, left) + 1000)
    return () => clearTimeout(timer)
  }, [held])

  useEffect(() => {
    if (ready) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?.id])

  // On a phone the write button comes to the thumb once the box scrolls away.
  useEffect(() => {
    if (!composerRef.current) return undefined
    const above = new IntersectionObserver(([entry]) => setWriteAway(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    above.observe(composerRef.current)
    // Only while the feed is under the thumb, not over what comes after it.
    const under = new IntersectionObserver(([entry]) => setOnFeed(entry.isIntersecting), { rootMargin: '-85% 0px 0px 0px' })
    under.observe(pageRef.current)
    return () => {
      above.disconnect()
      under.disconnect()
    }
  }, [ready, user, trouble])

  const all = useMemo(() => posts || [], [posts])
  const visible = useMemo(() => filterPosts(all, { hidden }), [all, hidden])
  const muted = useMemo(() => new Set(hidden.people.map((person) => person.id)), [hidden])
  const waiting = visible.filter(isUnanswered).length
  const tags = useMemo(() => {
    const count = new Map()
    // Within Unanswered or Mine, a subject counts only what tapping it will show.
    for (const post of filterPosts(visible, { view, userId: user?.id, touched })) if (post.subject) count.set(post.subject, (count.get(post.subject) || 0) + 1)
    return [...count].sort((a, b) => b[1] - a[1])
  }, [visible, view, user?.id, touched])

  // While the whole feed is not here yet, each filter is loaded for itself.
  const word = useSearchPause(searchWord(query))
  const filter = { view, subject, word }
  const partial = Boolean(reach[reachKey()]?.since)
  const here = !partial ? { since: '' } : reach[reachKey(filter)]
  const doneWith = (view) => !partial || reach[reachKey({ view })]?.since === ''
  useEffect(() => {
    if (!partial) return
    // Unanswered and Mine show their counts before they are opened.
    for (const item of [filter, { view: 'unanswered' }, ...(user ? [{ view: 'mine' }] : [])]) if (!reach[reachKey(item)]) loadOlder(item)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reach[reachKey()], view, subject, word])

  const options = { view, subject, query, userId: user?.id, touched, namesOf: bothNames, since: here?.since }
  const goneIds = new Set(gone.map((item) => item.id))
  const shown = sortPosts(
    filterPosts(all, options).filter((post) => goneIds.has(post.id) || visible.includes(post)),
    order,
  )
  useSettle(listRef, shown.map((post) => (goneIds.has(post.id) ? `gone-${post.id}` : String(post.id))))

  function show(next) {
    setView(next)
    setSubject('')
    setTouched(new Set())
    setGone([])
  }

  // The number moves at once; the database catches up behind it, and a refusal
  // puts it back.
  async function vote(post, on) {
    const move = (up) => {
      setUpvotes((current) => {
        const next = new Set(current)
        if (up) next.add(post.id)
        else next.delete(post.id)
        return next
      })
      change(post.id, (row) => ({ upvotes: Math.max(0, (row.upvotes || 0) + (up ? 1 : -1)) }))
    }
    move(on)
    const { error } = (await setUpvote(post.id, on)) || {}
    if (error && error.code !== '23505') move(!on)
  }

  const change = (id, patch) => setPosts((list) => list.map((row) => (row.id === id ? { ...row, ...(typeof patch === 'function' ? patch(row) : patch) } : row)))

  function putAway(post, person) {
    setHidden(writeHidden(person ? { ...hidden, people: [...hidden.people.filter((item) => item.id !== person.id), person] } : { ...hidden, posts: [...hidden.posts, post.id] }))
    setGone((list) => [...list, { id: post.id, person }])
  }

  function bringBack({ id, person }) {
    setHidden(
      writeHidden({
        posts: hidden.posts.filter((item) => item !== id),
        people: person ? hidden.people.filter((item) => item.id !== person.id) : hidden.people,
      }),
    )
    setGone((list) => list.filter((item) => item.id !== id && (!person || item.person?.id !== person.id)))
  }

  const toComposer = () =>
    composerRef.current?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })

  function write() {
    toComposer()
    boxRef.current?.focus({ preventScroll: true })
  }

  const filtered = view !== 'all' || subject || query
  const feedMissing = trouble === 'missing'

  return (
    <section aria-labelledby="feed-title" className="group/feed grid min-w-0 grid-cols-1 gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id="feed-title" className="title-section">
          {t('feed_title')}
        </h2>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setRules(!rules)} aria-expanded={rules} className="tap inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-print text-[16px] text-graphite-soft hover:text-graphite dark:text-paper/70 dark:hover:text-paper">
            <Heart className="h-4 w-4" aria-hidden="true" />
            {t('cm_rulesTitle')}
          </button>
          <div className="seg" role="group" aria-label={t('feed_sort')}>
            {['new', 'top'].map((item) => (
              <button key={item} type="button" className="tap max-sm:!h-11" aria-pressed={order === item} onClick={() => setOrder(item)}>
                {t(`feed_${item}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {rules && <KindRules onClose={() => setRules(false)} />}

      {/* The room the filters take once the posts are here. */}
      {posts === null && <div className="h-12" aria-hidden="true" />}
      {posts && !trouble && posts.length > 0 && (
        <>
          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t('cm_filter')}>
            <button
              type="button"
              aria-expanded={searching}
              aria-label={t('cm_search')}
              title={t('cm_search')}
              onClick={() => {
                if (searching) setQuery('')
                setSearching(!searching)
              }}
              className={`${CHIP} !px-3`}
            >
              {searching ? <X className="h-4 w-4" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
            </button>
            {[['all', filterPosts(visible, { since: reach[reachKey()]?.since }).length], ['unanswered', waiting], ...(user ? [['mine', visible.filter((post) => post.author === user.id).length]] : [])].map(([name, count]) => (
              <button key={name} type="button" data-view={name} aria-pressed={view === name && !(name === 'all' && subject)} onClick={() => show(name)} className={CHIP}>
                {t(name === 'all' ? 'feed_all' : `cm_${name}`)}
                <span className="tabular-nums opacity-90">{doneWith(name) ? count : `${count}+`}</span>
              </button>
            ))}
            {(tags.length > 1 || subject) &&
              tags.map(([name, count]) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={subject === name}
                  onClick={() => setSubject(subject === name ? '' : name)}
                  className={CHIP}
                >
                  {nameIn(name, lang)}
                  <span className="tabular-nums opacity-90">{!partial || reach[reachKey({ view, subject: name })]?.since === '' ? count : `${count}+`}</span>
                </button>
              ))}
          </div>
          {searching && (
            <label className="swap-in block">
              <span className="sr-only">{t('cm_search')}</span>
              <input ref={searchRef} type="search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('cm_searchHint')} className="field" />
            </label>
          )}
        </>
      )}

      {/* The page. On a phone it runs edge to edge instead of sitting in a box. */}
      <div ref={pageRef} className="sheet relative [overflow-anchor:none] max-sm:-mx-4 max-sm:rounded-none max-sm:border-x-0 max-sm:shadow-none">
        <span aria-hidden="true" className="absolute inset-y-0 left-[60px] hidden w-0.5 bg-doodle-red/35 sm:block" />

        {!feedMissing && ready && (
          <div ref={composerRef} className="relative border-b-2 border-rule dark:border-rule-dark">
            {user && held ? (
              <Held held={held} />
            ) : user ? (
              <Composer
                ask={ask}
                boxRef={boxRef}
                posts={all}
                onDropAsk={dropAsk}
                onPosted={() => {
                  show('all')
                  setQuery('')
                  setOrder('new')
                  toComposer()
                  refresh()
                }}
              />
            ) : (
              <div className="flex flex-wrap items-center gap-3 p-4 sm:pl-[76px] sm:pr-5">
                <p className="min-w-0 flex-1 basis-52 font-print text-[17px] leading-6 text-graphite dark:text-paper">
                  {ask ? (
                    <>
                      {t('cm_signInAsk')}
                      <span className="mt-1 flex min-w-0 items-center gap-1.5">
                        <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{ask.label}</span>
                      </span>
                    </>
                  ) : (
                    t(feedDraftWaiting() ? 'cm_signInKept' : 'feed_signIn')
                  )}
                </p>
                <Link to="/account" className="tap btn btn-primary">
                  {t('feed_signInButton')}
                </Link>
              </div>
            )}
          </div>
        )}

        {posts === null ? (
          <Loading label={t('feed_loading')} />
        ) : feedMissing ? (
          <Blank title={t('feed_unavailable')} art />
        ) : trouble ? (
          <Blank title={t('cm_failed')}>
            <button type="button" onClick={refresh} className="tap btn btn-quiet">
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              {t('cm_retry')}
            </button>
          </Blank>
        ) : !shown.length && here?.since !== '' ? (
          !here?.failed && <Loading label={t('feed_loading')} />
        ) : !shown.length ? (
          filtered ? (
            <Blank title={t(view === 'unanswered' && !subject && !query ? 'cm_allAnswered' : view === 'mine' && !subject && !query ? 'cm_noneMine' : 'cm_noMatch')}>
              <button
                type="button"
                onClick={() => {
                  show('all')
                  setQuery('')
                  setSearching(false)
                }}
                className="tap btn btn-quiet"
              >
                {t('cm_showAll')}
              </button>
            </Blank>
          ) : (
            <Blank title={t('feed_empty')} art>
              {user && (
                <button type="button" onClick={write} className="tap btn btn-quiet">
                  <PenLine className="h-4 w-4" aria-hidden="true" />
                  {t('cm_writeFirst')}
                </button>
              )}
            </Blank>
          )
        ) : (
          <ul ref={listRef}>
            {shown.map((post) =>
              goneIds.has(post.id) ? (
                <Gone key={`gone-${post.id}`} item={gone.find((item) => item.id === post.id)} onUndo={() => bringBack(gone.find((item) => item.id === post.id))} />
              ) : (
                <PostEntry
                  key={post.id}
                  post={post}
                  upvoted={upvotes.has(post.id)}
                  muted={muted}
                  staff={staff}
                  held={Boolean(held)}
                  onUpvote={vote}
                  onChange={change}
                  onReplied={(id) => setTouched((current) => new Set(current).add(id))}
                  onRemoved={(id) => setPosts((list) => list.filter((row) => row.id !== id))}
                  onHide={(item) => putAway(item, null)}
                  onMute={(item) => putAway(item, { id: item.author, name: item.author_name })}
                />
              ),
            )}
          </ul>
        )}
        {posts && !trouble && here?.since !== '' && (
          <div className="flex flex-wrap items-center gap-3 border-t-2 border-rule px-4 py-4 dark:border-rule-dark sm:pl-[76px] sm:pr-5">
            <button type="button" disabled={!here || here.busy} onClick={() => loadOlder(filter)} className="tap btn btn-quiet">
              {t(!here || here.busy ? 'feed_loading' : here.failed ? 'cm_retry' : 'cm_older')}
            </button>
            {here?.failed && <p role="alert" className="font-print text-[16px] bad">{t('cm_failed')}</p>}
          </div>
        )}
      </div>

      {(hidden.people.length > 0 || hidden.posts.length > 0) && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="small-print">{t('cm_hiddenHere')}</span>
          {hidden.people.map((person) => (
            <button key={person.id} type="button" onClick={() => bringBack({ person })} aria-label={t('cm_unmute', { name: person.name })} title={t('cm_unmute', { name: person.name })} className="tap tag min-h-11 sm:min-h-8">
              {person.name}
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          {hidden.posts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setHidden(writeHidden({ ...hidden, posts: [] }))
                setGone((list) => list.filter((item) => item.person))
              }}
              className="tap tag min-h-11 sm:min-h-8"
            >
              {t('cm_showHidden', { n: hidden.posts.length })}
            </button>
          )}
        </div>
      )}

      {staff.menu}
      {user && !held && writeAway && onFeed && !feedMissing && (
        <button
          type="button"
          onClick={write}
          aria-label={t('cm_writeFirst')}
          className="swap-in btn btn-primary fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30 !h-14 !w-14 !rounded-full !px-0 group-has-[textarea:focus]/feed:hidden sm:hidden"
        >
          <PenLine className="h-6 w-6" aria-hidden="true" />
        </button>
      )}
    </section>
  )
}
