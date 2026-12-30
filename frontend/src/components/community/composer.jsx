import { useEffect, useRef, useState } from 'react'
import { Paperclip, Send, X } from 'lucide-react'
import Avatar from '../ui/avatar'
import { useAccount } from '../../lib/account'
import { POST_KINDS, POST_MAX, createPost, feedError, isRepeat, packRef, postProblem } from '../../lib/feed'
import { useDraft } from '../../lib/draft'
import { burst } from '../../lib/motion'
import { useT } from '../../lib/i18n'
import { SUBJECT_NAMES, nameIn, useAutoGrow } from './feed-parts'
import ModerationNotice from './moderation-notice'
import { useModerator } from './use-moderator'

const BLANK = { kind: 'question', subject: '', body: '' }

// `ask` is what the student came to ask about ({ label, ref, subject }), from a
// paper or a chapter. It is clipped to the post until they take it off.
export default function Composer({ ask, onDropAsk, posts, onPosted, boxRef }) {
  const { t, lang } = useT()
  const { user, username } = useAccount()
  const [draft, setDraft, forget] = useDraft('feed-post', BLANK)
  const { kind, subject, body } = draft
  const setKind = (value) => setDraft((now) => ({ ...now, kind: value }))
  const setSubject = (value) => setDraft((now) => ({ ...now, subject: value }))
  const setBody = (value) => setDraft((now) => ({ ...now, body: value }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [focused, setFocused] = useState(false)
  const { notice, allows, refused, clear } = useModerator(forget)
  const formRef = useRef(null)
  const open = focused || body.length > 0 || Boolean(ask)
  useAutoGrow(boxRef, `${open}${body}`)

  useEffect(() => {
    if (!ask) return
    if (!body) setKind('question')
    if (ask.subject) setSubject(ask.subject)
    formRef.current?.scrollIntoView({ block: 'center' })
    boxRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask, boxRef])

  async function send(sure) {
    const problem = postProblem({ kind, body }) || (isRepeat(posts, user.id, body) ? 'cm_repeat' : '')
    if (problem) return setError(t(problem))
    setBusy(true)
    setError('')
    const chapter = ask ? packRef(ask.label, ask.ref) : ''
    if (await allows([body, ask?.label].filter(Boolean).join('\n'), { sure })) {
      const { error: refusal } = await createPost({ kind, subject, chapter, body, username })
      if (refusal) {
        if (!refused(refusal)) setError(t(feedError(refusal)))
      } else {
        burst(formRef.current?.querySelector('[type=submit]'), { count: 16, spread: 60 })
        reset()
        onPosted()
      }
    }
    setBusy(false)
  }

  function reset() {
    setDraft((now) => ({ ...BLANK, subject: now.subject }))
    forget()
    setFocused(false)
    clear()
    boxRef.current?.blur()
    onDropAsk()
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault()
        send(false)
      }}
      className="p-4 sm:pl-[76px] sm:pr-5"
      data-testid="feed-composer"
    >
      <Avatar name={username || '?'} className="absolute left-[10px] top-4 hidden h-10 w-10 text-[20px] sm:grid" />
      {ask && (
        <p className="mb-2 flex min-w-0 items-center gap-1.5 font-print text-[16px] text-graphite dark:text-paper" data-testid="ask-chip">
          <Paperclip className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 truncate rounded-[4px] bg-highlight-blue px-1.5 leading-7 text-graphite">{ask.label}</span>
          <button type="button" onClick={onDropAsk} aria-label={t('cm_dropRef')} title={t('cm_dropRef')} className="tap -my-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </p>
      )}
      <label className="block">
        <span className="sr-only">{t('feed_placeholder')}</span>
        <textarea
          ref={boxRef}
          value={body}
          onChange={(event) => {
            setBody(event.target.value)
            setError('')
            if (notice && notice.action !== 'support') clear()
          }}
          onFocus={() => setFocused(true)}
          maxLength={POST_MAX}
          rows={open ? 3 : 1}
          placeholder={t(open ? `cm_write_${kind}` : 'feed_placeholder')}
          className="field min-h-[44px] resize-none !leading-6"
        />
      </label>

      <ModerationNotice
        notice={notice}
        onEdit={() => {
          clear()
          boxRef.current?.focus()
        }}
        onAnyway={() => send(true)}
        onDiscard={reset}
      />
      {error && (
        <p role="alert" className="mt-2 font-print text-[16px] bad">
          {error}
        </p>
      )}

      {open && notice?.action !== 'support' && (
        <div className="swap-in mt-3 grid gap-3">
          <div className="seg w-full sm:w-auto sm:justify-self-start" role="group" aria-label={t('feed_kind')}>
            {POST_KINDS.map((item) => (
              <button key={item} type="button" className="tap flex-1 !px-1.5 !text-[15px] max-sm:!h-11 sm:!px-3" aria-pressed={kind === item} onClick={() => setKind(item)}>
                {t(`feed_kind_${item}`)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            <label className="min-w-0 flex-1 sm:max-w-56">
              <span className="sr-only">{t('community_subject')}</span>
              <select value={subject} onChange={(event) => setSubject(event.target.value)} className="field !text-[16px]">
                <option value="">{t('feed_anySubject')}</option>
                {SUBJECT_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {nameIn(name, lang)}
                  </option>
                ))}
              </select>
            </label>
            {/* The count only matters near the end. */}
            {body.length > POST_MAX * 0.8 && (
              <span className="small-print tabular-nums">
                {body.length}/{POST_MAX}
              </span>
            )}
            <button type="submit" disabled={busy || !body.trim()} className="tap btn btn-primary ml-auto">
              <Send className="h-4 w-4" aria-hidden="true" />
              {t(busy ? 'feed_posting' : 'feed_post')}
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
