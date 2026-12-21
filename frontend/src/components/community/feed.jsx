import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowBigUp, Flag, Lightbulb, MessageCircle, NotebookPen, Send, Sparkles, Trash2, HelpCircle } from 'lucide-react'
import MathText from '../MathText'
import Avatar from '../ui/avatar'
import BookCover from '../ui/subject-art'
import { SUBJECTS } from '../../content/subjects'
import { useAccount } from '../../lib/account'
import {
  COMMENT_MAX,
  POST_KINDS,
  POST_MAX,
  addComment,
  ago,
  createPost,
  deleteComment,
  deletePost,
  feedError,
  loadComments,
  loadFeed,
  loadMyUpvotes,
  postProblem,
  reportPost,
  setUpvote,
  sortPosts,
} from '../../lib/feed'
import { burst, squish } from '../../lib/motion'
import { dateLocale, useT } from '../../lib/i18n'

// Posts are tagged with the subject's name, so Form 4 and Form 5 share a tag.
const SUBJECT_NAMES = [...new Set(SUBJECTS.filter((subject) => subject.active).map((subject) => subject.name.en))]
const nameIn = (name, lang) => {
  const subject = SUBJECTS.find((item) => item.name.en === name)
  return subject ? (lang === 'ms' ? subject.name.bm : subject.name.en) : name
}

const KIND = {
  question: { icon: HelpCircle, tint: 'bg-highlight-blue' },
  note: { icon: NotebookPen, tint: 'bg-highlight-yellow' },
  explanation: { icon: Sparkles, tint: 'bg-highlight-green' },
  tip: { icon: Lightbulb, tint: 'bg-highlight-orange' },
}

function When({ iso }) {
  const { t, lang } = useT()
  const value = ago(iso)
  return (
    <time dateTime={iso} className="small-print">
      {value.key === 'feed_date'
        ? value.date.toLocaleDateString(dateLocale(lang), { day: 'numeric', month: 'short' })
        : t(value.key, value)}
    </time>
  )
}

function Composer({ onPosted }) {
  const { t, lang } = useT()
  const { username } = useAccount()
  const [kind, setKind] = useState('question')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [focused, setFocused] = useState(false)
  const open = focused || body.length > 0

  async function submit(event) {
    event.preventDefault()
    const button = event.currentTarget.querySelector('[type=submit]')
    const problem = postProblem({ kind, body })
    if (problem) return setError(t(problem))
    setBusy(true)
    setError('')
    const { error: refusal } = await createPost({ kind, subject, body, username })
    setBusy(false)
    if (refusal) return setError(t(feedError(refusal)))
    burst(button, { count: 16, spread: 60 })
    setBody('')
    setFocused(false)
    onPosted()
  }

  return (
    <form onSubmit={submit} className="sheet p-4" data-testid="feed-composer">
      <div className="flex items-start gap-3">
        <Avatar name={username || '?'} className="mt-0.5 h-10 w-10 text-[20px]" />
        <label className="min-w-0 flex-1">
          <span className="sr-only">{t('feed_placeholder')}</span>
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onFocus={() => setFocused(true)}
            maxLength={POST_MAX}
            rows={open ? 4 : 1}
            placeholder={t('feed_placeholder')}
            className="field min-h-[44px] resize-y transition-[height]"
          />
        </label>
      </div>
      {open && (
        <div className="mt-3 flex flex-wrap items-center gap-2.5 sm:pl-[52px]">
          <div className="seg seg-sm" role="group" aria-label={t('feed_kind')}>
            {POST_KINDS.map((item) => (
              <button key={item} type="button" className="tap" aria-pressed={kind === item} onClick={() => setKind(item)}>
                {t(`feed_kind_${item}`)}
              </button>
            ))}
          </div>
          <label className="min-w-0">
            <span className="sr-only">{t('community_subject')}</span>
            <select value={subject} onChange={(event) => setSubject(event.target.value)} className="field !h-9 !py-0 !text-[15px]">
              <option value="">{t('feed_anySubject')}</option>
              {SUBJECT_NAMES.map((name) => (
                <option key={name} value={name}>
                  {nameIn(name, lang)}
                </option>
              ))}
            </select>
          </label>
          <span className="ml-auto small-print tabular-nums">
            {body.length}/{POST_MAX}
          </span>
          <button type="submit" disabled={busy} className="tap btn btn-sm btn-primary">
            <Send className="h-4 w-4" aria-hidden="true" />
            {t(busy ? 'feed_posting' : 'feed_post')}
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 font-print text-[15.5px] bad sm:pl-[52px]">
          {error}
        </p>
      )}
    </form>
  )
}

function Comments({ post, onCount }) {
  const { t } = useT()
  const { user, username } = useAccount()
  const [items, setItems] = useState(null)
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const refresh = async () => {
    const rows = await loadComments(post.id)
    setItems(rows)
    onCount(rows.length)
  }
  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id])

  async function submit(event) {
    event.preventDefault()
    if (!body.trim()) return
    setBusy(true)
    const { error: refusal } = await addComment({ postId: post.id, body, username })
    setBusy(false)
    if (refusal) return setError(t(feedError(refusal)))
    setBody('')
    setError('')
    refresh()
  }

  return (
    <div className="mt-3 border-t-2 border-dashed border-graphite/15 pt-3 dark:border-paper/15">
      {items === null ? (
        <p className="small-print">{t('feed_loading')}</p>
      ) : (
        <ul className="grid gap-2.5">
          {items.map((comment) => (
            <li key={comment.id} className="flex gap-2.5">
              <Avatar name={comment.author_name} className="h-7 w-7 text-[14px]" />
              <div className="min-w-0 flex-1 rounded-xl bg-graphite/[0.04] px-3 py-2 dark:bg-white/5">
                <p className="flex items-center gap-2">
                  <span className="font-print text-[15px] text-graphite dark:text-paper">{comment.author_name}</span>
                  <When iso={comment.created_at} />
                  {user?.id === comment.author && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteComment(comment.id)
                        refresh()
                      }}
                      aria-label={t('delete')}
                      title={t('delete')}
                      className="tap ml-auto grid h-7 w-7 place-items-center rounded-md text-graphite-muted hover:text-doodle-red dark:text-paper/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </p>
                <div className="mt-0.5 whitespace-pre-wrap break-words text-[16px] leading-6 text-graphite-soft dark:text-paper/80">
                  <MathText>{comment.body}</MathText>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {user ? (
        <form onSubmit={submit} className="mt-3 flex items-center gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">{t('feed_reply')}</span>
            <input
              value={body}
              onChange={(event) => setBody(event.target.value)}
              maxLength={COMMENT_MAX}
              placeholder={t('feed_reply')}
              className="field !h-10"
            />
          </label>
          <button type="submit" disabled={busy || !body.trim()} aria-label={t('feed_send')} title={t('feed_send')} className="tap btn btn-sm btn-primary w-10 !px-0">
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      ) : null}
      {error && <p role="alert" className="mt-2 font-print text-[15px] bad">{error}</p>}
    </div>
  )
}

function PostCard({ post, upvoted, onUpvote, onRemoved }) {
  const { t, lang } = useT()
  const { user } = useAccount()
  const [open, setOpen] = useState(false)
  const [comments, setComments] = useState(post.comments || 0)
  const [reported, setReported] = useState(false)
  const kind = KIND[post.kind] || KIND.question
  const Icon = kind.icon
  const mine = user?.id === post.author

  return (
    <li className="sheet p-4" data-post={post.id}>
      <div className="flex gap-3">
        <div className="flex w-11 shrink-0 flex-col items-center gap-0.5">
          <button
            type="button"
            data-upvote
            aria-pressed={upvoted}
            aria-label={t(upvoted ? 'feed_unvote' : 'feed_upvote')}
            title={t(upvoted ? 'feed_unvote' : 'feed_upvote')}
            disabled={!user}
            onClick={(event) => {
              if (!upvoted) burst(event.currentTarget, { count: 10, spread: 34 })
              squish(event.currentTarget, 0.25)
              onUpvote(post, !upvoted)
            }}
            className={`tap grid h-10 w-10 place-items-center rounded-xl border-2 transition-colors disabled:opacity-50 ${
              upvoted
                ? 'border-graphite bg-highlight-yellow text-graphite'
                : 'border-graphite/25 text-graphite-soft hover:border-graphite hover:bg-highlight-yellow/40 dark:border-paper/25 dark:text-paper/70'
            }`}
          >
            <ArrowBigUp className={`h-6 w-6 ${upvoted ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
          <span className="font-hand text-[1.35rem] font-bold leading-none tabular-nums text-graphite dark:text-paper">{post.upvotes || 0}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <Avatar name={post.author_name} className="h-7 w-7 text-[14px]" />
            <span className="font-print text-[16px] text-graphite dark:text-paper">{post.author_name}</span>
            <When iso={post.created_at} />
            <span className={`tag inline-flex items-center gap-1 !border-graphite/60 ${kind.tint} !text-graphite`}>
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {t(`feed_kind_${post.kind}`)}
            </span>
            {post.subject && (
              <span className="inline-flex items-center gap-1.5 small-print">
                <BookCover mini name={post.subject} className="w-5" />
                {nameIn(post.subject, lang)}
                {post.chapter ? ` · ${post.chapter}` : ''}
              </span>
            )}
          </div>

          <div className="mt-2 whitespace-pre-wrap break-words text-[17px] leading-7 text-graphite dark:text-paper">
            <MathText>{post.body}</MathText>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              data-comments
              className="tap btn btn-sm btn-quiet"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t(comments === 1 ? 'feed_comment' : 'feed_comments', { n: comments })}
            </button>
            {mine ? (
              <button
                type="button"
                onClick={async () => {
                  await deletePost(post.id)
                  onRemoved(post.id)
                }}
                className="tap btn btn-sm btn-quiet btn-danger ml-auto"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {t('delete')}
              </button>
            ) : user ? (
              <button
                type="button"
                disabled={reported}
                onClick={async () => {
                  await reportPost(post.id)
                  setReported(true)
                }}
                title={t('feed_report')}
                className="tap ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 small-print hover:text-doodle-red disabled:opacity-60"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                {t(reported ? 'feed_reported' : 'feed_report')}
              </button>
            ) : null}
          </div>

          {open && <Comments post={post} onCount={setComments} />}
        </div>
      </div>
    </li>
  )
}

// The feed on the Community page: write a post, filter by subject, sort by new
// or top, upvote and reply.
export default function Feed() {
  const { t, lang } = useT()
  const { ready, user } = useAccount()
  const [posts, setPosts] = useState(null)
  const [missing, setMissing] = useState(false)
  const [upvotes, setUpvotes] = useState(new Set())
  const [subject, setSubject] = useState('')
  const [order, setOrder] = useState('new')
  const listRef = useRef(null)

  async function refresh() {
    const { posts: rows, error } = await loadFeed()
    setMissing(Boolean(error))
    setPosts(rows)
    if (user) setUpvotes(await loadMyUpvotes(rows.map((row) => row.id)))
  }

  useEffect(() => {
    if (ready) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?.id])

  const tags = useMemo(() => {
    const count = new Map()
    for (const post of posts || []) if (post.subject) count.set(post.subject, (count.get(post.subject) || 0) + 1)
    return [...count].sort((a, b) => b[1] - a[1])
  }, [posts])

  const shown = sortPosts((posts || []).filter((post) => !subject || post.subject === subject), order)

  // The number moves at once; the database catches up behind it.
  async function vote(post, on) {
    setUpvotes((current) => {
      const next = new Set(current)
      if (on) next.add(post.id)
      else next.delete(post.id)
      return next
    })
    setPosts((list) => list.map((row) => (row.id === post.id ? { ...row, upvotes: Math.max(0, (row.upvotes || 0) + (on ? 1 : -1)) } : row)))
    await setUpvote(post.id, on)
  }

  return (
    <section aria-labelledby="feed-title" className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="feed-title" className="title-section">
          {t('feed_title')}
        </h2>
        <div className="seg seg-sm" role="group" aria-label={t('feed_sort')}>
          {['new', 'top'].map((item) => (
            <button key={item} type="button" className="tap" aria-pressed={order === item} onClick={() => setOrder(item)}>
              {t(`feed_${item}`)}
            </button>
          ))}
        </div>
      </div>

      {ready && user ? (
        <Composer onPosted={refresh} />
      ) : ready ? (
        <p className="sheet flex flex-wrap items-center justify-between gap-3 p-4 font-print text-[16.5px] text-graphite-soft dark:text-paper/75">
          {t('feed_signIn')}
          <Link to="/account" className="tap btn btn-sm btn-primary">
            {t('feed_signInButton')}
          </Link>
        </p>
      ) : null}

      {tags.length > 1 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t('feed_filter')}>
          {[['', posts?.length || 0], ...tags].map(([name, count]) => (
            <button
              key={name || 'all'}
              type="button"
              aria-pressed={subject === name}
              onClick={() => setSubject(name)}
              className="tap inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border-2 border-graphite/25 px-3 font-print text-[15px] text-graphite-soft aria-pressed:border-graphite aria-pressed:bg-highlight-yellow aria-pressed:text-graphite dark:border-paper/25 dark:text-paper/70"
            >
              {name ? nameIn(name, lang) : t('feed_all')}
              <span className="tabular-nums opacity-60">{count}</span>
            </button>
          ))}
        </div>
      )}

      {posts === null ? (
        <div className="min-h-40" aria-busy="true" />
      ) : missing ? (
        <p className="title-card">{t('feed_unavailable')}</p>
      ) : !shown.length ? (
        <p className="sheet p-6 text-center font-hand text-[1.5rem] font-bold text-graphite dark:text-paper">{t('feed_empty')}</p>
      ) : (
        <ul ref={listRef} className="grid gap-3.5">
          {shown.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              upvoted={upvotes.has(post.id)}
              onUpvote={vote}
              onRemoved={(id) => setPosts((list) => list.filter((row) => row.id !== id))}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
