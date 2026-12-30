import { useEffect, useRef, useState } from 'react'
import { ArrowBigUp, Check, EyeOff, Flag, HandHelping, MessageCircle, MoreHorizontal, Send, ShieldCheck, Trash2, VolumeX } from 'lucide-react'
import MathText from '../MathText'
import FinishDialog from '../trials/finish-dialog'
import Avatar from '../ui/avatar'
import BookCover from '../ui/subject-art'
import { useAccount } from '../../lib/account'
import {
  COMMENT_MAX,
  REPORT_REASONS,
  addComment,
  canModerate,
  deleteComment,
  deletePost,
  feedError,
  isUnanswered,
  loadComments,
  markHelped,
  reportComment,
  reportPost,
} from '../../lib/feed'
import { readDraft, useDraft } from '../../lib/draft'
import { burst, popAway, squish } from '../../lib/motion'
import { useT } from '../../lib/i18n'
import { KindWord, RefChip, When, nameIn, useAutoGrow } from './feed-parts'
import ModerationNotice, { HelpLines } from './moderation-notice'
import { useModerator } from './use-moderator'

const QUIET = 'tap inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-print text-[16px] text-graphite-soft hover:text-graphite dark:text-paper/70 dark:hover:text-paper sm:min-h-9'

// One tap for why, then a thank you. "Worried about them" shows where to get help.
function ReportReasons({ send }) {
  const { t } = useT()
  const [sent, setSent] = useState('')
  const [error, setError] = useState('')

  if (sent) {
    return (
      <div role="status" className="swap-in">
        <p className="flex items-center gap-1.5 font-print text-[16.5px] good">
          <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          {t('cm_reportThanks')}
        </p>
        {sent === 'worry' && (
          <div className="mt-3">
            <p className="mb-2.5 text-[16px] leading-6 text-graphite dark:text-paper">{t('cm_worryBody')}</p>
            <HelpLines />
          </div>
        )}
      </div>
    )
  }
  return (
    <div className="swap-in" role="group" aria-label={t('cm_reportWhy')}>
      <p className="mb-2 font-print text-[16.5px] text-graphite dark:text-paper">{t('cm_reportWhy')}</p>
      <div className="flex flex-wrap gap-2">
        {REPORT_REASONS.map((reason) => (
          <button
            key={reason}
            type="button"
            onClick={async () => {
              const { error: refusal } = await send(reason)
              if (refusal) setError(t(feedError(refusal)))
              else setSent(reason)
            }}
            className="tap btn btn-sm btn-quiet max-sm:!h-11"
          >
            {t(`cm_reason_${reason}`)}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-2 font-print text-[16px] bad">{error}</p>}
    </div>
  )
}

function Reply({ post, reply, helped, staff, onHelped, onDelete, onGone }) {
  const { t } = useT()
  const { user } = useAccount()
  const [reporting, setReporting] = useState(false)
  const mine = user?.id === reply.author
  const canMark = canModerate(post) && post.kind === 'question' && user?.id === post.author && !mine
  const rowRef = useRef(null)
  const moderate = (event) =>
    staff.open(event, { account: reply.author, name: reply.author_name, message: { kind: 'reply', id: String(reply.id), body: reply.body }, onDeleted: () => popAway(rowRef.current, onGone) })

  return (
    <li ref={rowRef} data-reply={reply.id} onContextMenu={staff.role ? moderate : undefined} className="swap-in flex gap-2.5">
      <Avatar name={reply.author_name} className="h-8 w-8 text-[16px]" />
      <div className="min-w-0 flex-1">
        <p className="flex min-h-8 items-center gap-2">
          <span className="min-w-0 truncate font-print text-[16.5px] text-graphite dark:text-paper">{reply.author_name}</span>
          <When iso={reply.created_at} />
          {staff.role && !mine ? (
            <button
              type="button"
              onClick={moderate}
              aria-haspopup="menu"
              aria-label={t('st_menu', { name: reply.author_name })}
              title={t('st_moderate')}
              className="tap relative ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-lg text-graphite-muted before:absolute before:-inset-1.5 before:content-[''] hover:text-graphite dark:text-paper/60 dark:hover:text-paper"
            >
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : (mine || (user && canModerate(post))) && (
            <button
              type="button"
              onClick={() => (mine ? onDelete(reply.id, rowRef.current) : setReporting(!reporting))}
              aria-expanded={mine ? undefined : reporting}
              aria-label={t(mine ? 'delete' : 'feed_report')}
              title={t(mine ? 'delete' : 'feed_report')}
              className="tap relative ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-lg text-graphite-muted before:absolute before:-inset-1.5 before:content-[''] hover:text-doodle-red dark:text-paper/50"
            >
              {mine ? <Trash2 className="h-4 w-4" aria-hidden="true" /> : <Flag className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
        </p>
        <div className="whitespace-pre-wrap break-words text-[16.5px] leading-7 text-graphite-soft dark:text-paper/85">
          <MathText>{reply.body}</MathText>
        </div>
        {canModerate(reply) && ['hidden', 'removed'].includes(reply.mod_status) && <p className="mt-1 small-print">{t('cm_hiddenMine')}</p>}
        {canMark ? (
          <button
            type="button"
            data-helped
            aria-pressed={helped}
            onClick={(event) => {
              if (!helped) burst(event.currentTarget, { count: 12, spread: 44 })
              onHelped(helped ? null : reply.id)
            }}
            className={`tap btn btn-sm btn-quiet mt-1.5 max-sm:!h-11 ${helped ? '!border-graphite !bg-highlight-green !text-graphite' : ''}`}
          >
            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
            {t('cm_helped')}
          </button>
        ) : (
          helped && (
            <p className="mt-1.5 inline-flex items-center gap-1 rounded-[4px] bg-highlight-green px-1.5 font-print text-[15.5px] leading-6 text-graphite">
              <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
              {t('cm_helpedThem', { name: post.author_name })}
            </p>
          )
        )}
        {reporting && (
          <div className="mt-2">
            <ReportReasons send={(reason) => reportComment(reply.id, reason)} />
          </div>
        )}
      </div>
    </li>
  )
}

function Replies({ post, muted, focus, staff, held, onChange, onReplied }) {
  const { t } = useT()
  const { user, username } = useAccount()
  const [items, setItems] = useState(null)
  const [body, setBody, forget] = useDraft(`feed-reply-${post.id}`, '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { notice, allows, refused, clear } = useModerator(forget)
  const boxRef = useRef(null)
  useAutoGrow(boxRef, body)

  async function refresh() {
    const { comments, error: failure } = await loadComments(post.id)
    setItems(comments)
    if (failure) setError(t('feed_failed'))
    else onChange({ comments: comments.length })
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.id])

  useEffect(() => {
    if (focus) boxRef.current?.focus()
  }, [focus])

  async function send(sure) {
    if (!body.trim()) return
    setBusy(true)
    setError('')
    if (await allows(body, { sure })) {
      const { error: refusal } = await addComment({ postId: post.id, body, username })
      if (refusal) {
        if (!refused(refusal)) setError(t(feedError(refusal)))
      } else {
        setBody('')
        onReplied()
        await refresh()
      }
    }
    setBusy(false)
  }

  async function helped(id) {
    const { error: refusal } = await markHelped(post.id, id)
    if (refusal) setError(t(feedError(refusal)))
    else onChange({ helped_comment: id })
  }

  // The reply that helped is the one to read first.
  const shown = (items || [])
    .filter((item) => !muted.has(item.author))
    .sort((a, b) => (b.id === post.helped_comment) - (a.id === post.helped_comment))

  return (
    <div className="mt-3 border-l-2 border-graphite/15 pl-3 dark:border-paper/15 sm:pl-4">
      {items === null ? (
        <p className="small-print">{t('feed_loading')}</p>
      ) : (
        shown.length > 0 && (
          <ul className="grid gap-4">
            {shown.map((reply) => (
              <Reply
                key={reply.id}
                post={post}
                reply={reply}
                helped={reply.id === post.helped_comment}
                staff={staff}
                onGone={() => {
                  if (reply.id === post.helped_comment) onChange({ helped_comment: null })
                  refresh()
                }}
                onHelped={helped}
                onDelete={async (id, row) => {
                  const { error: refusal } = await deleteComment(id)
                  if (refusal) return setError(t(feedError(refusal)))
                  if (id === post.helped_comment) onChange({ helped_comment: null })
                  popAway(row, refresh)
                }}
              />
            ))}
          </ul>
        )
      )}
      {user && !held && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            send(false)
          }}
          className={shown.length ? 'mt-4' : ''}
        >
          <div className="flex items-end gap-2">
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t('feed_reply')}</span>
              <textarea
                ref={boxRef}
                rows={1}
                value={body}
                onChange={(event) => {
                  setBody(event.target.value)
                  setError('')
                  if (notice && notice.action !== 'support') clear()
                }}
                // Enter sends from a keyboard. On a phone it is a new line.
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || !window.matchMedia('(pointer: fine)').matches) return
                  event.preventDefault()
                  if (!busy) send(false)
                }}
                maxLength={COMMENT_MAX}
                placeholder={t('feed_reply')}
                className="field block min-h-[44px] resize-none"
              />
            </label>
            <button type="submit" disabled={busy || !body.trim()} aria-label={t('feed_send')} title={t('feed_send')} className="tap btn btn-primary w-11 !px-0">
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ModerationNotice
            notice={notice}
            onEdit={() => {
              clear()
              boxRef.current?.focus()
            }}
            onAnyway={() => send(true)}
            onDiscard={() => {
              clear()
              setBody('')
            }}
          />
        </form>
      )}
      {error && <p role="alert" className="mt-2 font-print text-[16px] bad">{error}</p>}
    </div>
  )
}

// One entry on the page: who, what about, the words, and what you can do.
export default function PostEntry({ post, upvoted, muted, staff, held, onUpvote, onChange, onReplied, onRemoved, onHide, onMute }) {
  const { t, lang } = useT()
  const { user } = useAccount()
  // A reply half-written before a reload is still there to finish.
  const [open, setOpen] = useState(() => Boolean(readDraft(user?.id, `feed-reply-${post.id}`)))
  const [focusReply, setFocusReply] = useState(0)
  const [menu, setMenu] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const rowRef = useRef(null)
  const mine = user?.id === post.author
  const waiting = isUnanswered(post)
  const comments = post.comments || 0
  const moderate = (event) =>
    staff.open(event, { account: post.author, name: post.author_name, message: { kind: 'post', id: String(post.id), body: post.body }, onDeleted: () => popAway(rowRef.current, () => onRemoved(post.id)) })

  async function remove() {
    setDeleting(false)
    const { error: refusal } = await deletePost(post.id)
    if (refusal) return setError(t(feedError(refusal)))
    popAway(rowRef.current, () => onRemoved(post.id))
  }

  return (
    <li ref={rowRef} data-post={post.id} onContextMenu={staff.role ? moderate : undefined} className="relative border-b-2 border-rule px-4 py-4 last:border-b-0 dark:border-rule-dark sm:py-5 sm:pl-[76px] sm:pr-5">
      <div className="flex min-h-9 items-center gap-2.5">
        <Avatar name={post.author_name} className="h-9 w-9 text-[18px] sm:absolute sm:left-[10px] sm:h-10 sm:w-10 sm:text-[20px]" />
        <span className="min-w-0 truncate font-print text-[17.5px] text-graphite dark:text-paper">{post.author_name}</span>
        <When iso={post.created_at} />
        {user && (
          <button
            type="button"
            aria-expanded={Boolean(menu)}
            aria-label={t('cm_more')}
            title={t('cm_more')}
            onClick={() => setMenu(menu ? '' : 'menu')}
            data-more
            className="tap -my-1 -mr-2 ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-lg text-graphite-muted hover:text-graphite dark:text-paper/60 dark:hover:text-paper"
          >
            <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {menu && (
        <div className="swap-in mb-2 mt-1.5">
          {menu === 'report' ? (
            <ReportReasons send={(reason) => reportPost(post.id, reason)} />
          ) : (
            <div className="flex flex-wrap gap-2">
              {mine ? (
                <button type="button" onClick={() => setDeleting(true)} className="tap btn btn-sm btn-quiet btn-danger max-sm:!h-11">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  {t('delete')}
                </button>
              ) : (
                <>
                  {staff.role && (
                    <button type="button" onClick={moderate} aria-haspopup="menu" data-moderate className="tap btn btn-sm btn-primary max-sm:!h-11">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      {t('st_moderate')}
                    </button>
                  )}
                  <button type="button" onClick={() => setMenu('report')} className="tap btn btn-sm btn-quiet max-sm:!h-11">
                    <Flag className="h-4 w-4" aria-hidden="true" />
                    {t('feed_report')}
                  </button>
                  <button type="button" onClick={() => popAway(rowRef.current, () => onHide(post))} className="tap btn btn-sm btn-quiet max-sm:!h-11">
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                    {t('cm_hidePost')}
                  </button>
                  <button type="button" onClick={() => popAway(rowRef.current, () => onMute(post))} className="tap btn btn-sm btn-quiet max-w-full max-sm:!h-11">
                    <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{t('cm_mute', { name: post.author_name })}</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <KindWord kind={post.kind} />
        {post.helped_comment && (
          <span className="inline-flex items-center gap-1 font-print text-[15.5px] good">
            <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
            {t('cm_solved')}
          </span>
        )}
        {post.subject && (
          <span className="inline-flex items-center gap-1.5 small-print">
            <BookCover mini name={post.subject} className="w-5" />
            {nameIn(post.subject, lang)}
          </span>
        )}
        <RefChip chapter={post.chapter} />
      </div>

      <div className="mt-2 whitespace-pre-wrap break-words text-[17px] leading-7 text-graphite dark:text-paper">
        <MathText>{post.body}</MathText>
      </div>
      {['hidden', 'removed'].includes(post.mod_status) && <p className="mt-2 small-print">{t('cm_hiddenMine')}</p>}

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-upvote
          aria-pressed={upvoted}
          aria-label={`${t(upvoted ? 'feed_unvote' : 'feed_upvote')} (${post.upvotes || 0})`}
          title={t(upvoted ? 'feed_unvote' : 'feed_upvote')}
          disabled={!user}
          onClick={(event) => {
            if (!upvoted) burst(event.currentTarget, { count: 10, spread: 34 })
            squish(event.currentTarget, 0.18)
            onUpvote(post, !upvoted)
          }}
          className={`tap btn btn-sm btn-quiet tabular-nums max-sm:!h-11 ${upvoted ? '!border-graphite !bg-highlight-yellow !text-graphite' : ''}`}
        >
          <ArrowBigUp className={`h-5 w-5 ${upvoted ? 'fill-current' : ''}`} aria-hidden="true" />
          {post.upvotes || 0}
        </button>
        {waiting && user && !mine && !open && !held ? (
          <button
            type="button"
            data-comments
            onClick={() => {
              setOpen(true)
              setFocusReply((count) => count + 1)
            }}
            className="tap btn btn-sm btn-primary max-sm:!h-11"
          >
            <HandHelping className="h-4 w-4" aria-hidden="true" />
            {t('cm_helpOut')}
          </button>
        ) : (
          <button type="button" data-comments aria-expanded={open} onClick={() => setOpen(!open)} className={QUIET}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {t(comments === 1 ? 'feed_comment' : 'feed_comments', { n: comments })}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-2 font-print text-[16px] bad">{error}</p>}

      {open && <Replies post={post} muted={muted} focus={focusReply} staff={staff} held={held} onChange={(patch) => onChange(post.id, patch)} onReplied={() => onReplied(post.id)} />}

      <FinishDialog
        open={deleting}
        title={t('cm_deletePost')}
        body={t('cm_deletePostBody')}
        confirmLabel={t('delete')}
        cancelLabel={t('keepIt')}
        tone="danger"
        onCancel={() => setDeleting(false)}
        onConfirm={remove}
      />
    </li>
  )
}
