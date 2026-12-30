import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, RotateCw } from 'lucide-react'
import { trialSubjectName } from '../../content/trials'
import { SUBJECTS } from '../../content/subjects'
import { useAccount } from '../../lib/account'
import { bestFirst, explainedQuestions, explainedSubjects, uploadsIn } from '../../lib/explained'
import { EXPLAINED_ROWS, loadExplained, loadMyVotes, loadThreads } from '../../lib/explanations'
import { readHidden } from '../../lib/feed'
import { useT } from '../../lib/i18n'
import { questionPath } from '../../lib/paper-results'
import { loadRedo } from '../../lib/redo-questions'
import { subjectId, subjectName } from '../../lib/subject-name'
import { supabase } from '../../lib/supabase'
import Markdown from '../Markdown'
import MathText from '../MathText'
import { KEEP_LINES, QuestionFigures, loadFigureSizes } from '../trials/paper-figure'
import { trialTitle } from '../trials/paper-header'
import { usePaperName } from '../trials/paper-tile'
import { CoverFan } from '../ui/page-header'
import { Choice, markedState } from '../ui/question'
import BookCover from '../ui/subject-art'
import ExplanationThread from './explanation-thread'

// Each question brings its paper with it, so a few are opened at a time.
const STEP = 8

const CHIP =
  'tap inline-flex h-11 shrink-0 items-center rounded-full border-2 border-graphite/25 px-3.5 font-print text-[16px] text-graphite-soft aria-pressed:border-graphite aria-pressed:bg-highlight-yellow aria-pressed:text-graphite dark:border-paper/25 dark:text-paper/70 dark:aria-pressed:text-graphite sm:h-9'

const EMPTY = { rows: [], uploads: {}, end: true }

// Students' own uploads, once approved. The rest stay out of sight.
async function loadUploads(ids) {
  if (!ids.length) return {}
  const { data, error } = await supabase.from('community_sets').select('id,title,subject,questions').eq('status', 'approved').in('id', ids)
  if (error) throw error
  return Object.fromEntries(
    (data || []).map((set) => [set.id, { ...set, subject: subjectId(SUBJECTS.find((subject) => subject.slug === set.subject)?.name.en || set.subject) }]),
  )
}

// The questions behind these entries, each with its whole thread.
async function loadEntries(entries, uploads, user, muted) {
  const [found, threads] = await Promise.all([loadRedo(entries.filter((entry) => !entry.upload)), loadThreads(entries.map((entry) => entry.key)), loadFigureSizes()])
  const votes = user ? await loadMyVotes(threads.map((row) => row.id)) : {}
  const papers = new Map(found.map((item) => [item.item.key, item]))
  return Object.fromEntries(
    entries.map((entry) => {
      const set = uploads[entry.upload]
      const source = entry.upload ? set.questions?.[entry.index] && { set, question: set.questions[entry.index] } : papers.get(entry.key)
      const items = bestFirst(threads.filter((row) => row.question_key === entry.key && !muted.has(row.author)))
      return [entry.key, source && items.length ? { ...source, first: { items, votes } } : null]
    }),
  )
}

// One explained question: where it is from, the question, and what students
// wrote. The answer stays folded away for whoever has not sat the paper yet.
function Entry({ entry, data, muted }) {
  const { t, lang } = useT()
  const paperName = usePaperName()
  const [open, setOpen] = useState(false)
  const { question, set, trial, paper, passage, first } = data
  const Text = set ? MathText : Markdown
  const text = set ? question.q : question.stem
  const number = set ? entry.index + 1 : question.n
  const subject = subjectName(entry.subject, lang)
  const place = set ? set.title : `${trialTitle(trial)} · ${paperName(paper)}`
  const href = set ? '/community' : questionPath(trial.id, paper.id, question.n)
  const choices = question.choices || []

  return (
    <li data-explained={entry.key} className="sheet min-w-0 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <BookCover mini name={entry.subject} className="w-10 shrink-0" />
        <h3 className="min-w-0 flex-1 break-words font-print text-[16.5px] leading-6 text-graphite dark:text-paper">
          {subject} · {t('questionWord')} {number}
          <span className="block small-print">{place}</span>
        </h3>
      </div>

      {open && passage && (
        <details className="sheet-quiet mt-4 px-3.5 py-2.5">
          <summary className="cursor-pointer font-print text-[16px] text-graphite dark:text-paper/80">{passage.title}</summary>
          <div className={`mt-2.5 text-[16px] leading-7 text-graphite-soft dark:text-paper/70 ${KEEP_LINES}`}>
            <Markdown>{passage.text}</Markdown>
          </div>
        </details>
      )}
      <div className={`mt-3.5 break-words text-[17px] leading-relaxed text-graphite dark:text-paper ${KEEP_LINES} ${open ? '' : 'line-clamp-4'}`}>
        <Text>{text}</Text>
      </div>
      {open && (
        <div className="swap-in">
          {!set && <QuestionFigures question={question} />}
          {choices.length > 0 ? (
            <div className="mt-4 space-y-2">
              {choices.map((choice, position) => (
                <Choice key={position} index={position} done state={markedState(position, undefined, question)}>
                  {set ? <MathText>{choice}</MathText> : choice}
                </Choice>
              ))}
            </div>
          ) : (
            question.model && (
              <div className="mt-3 rounded-2xl bg-highlight-green/40 p-4 text-[16px] leading-7 text-graphite dark:bg-highlight-green/10 dark:text-paper/85">
                <MathText>{question.model}</MathText>
              </div>
            )
          )}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="tap btn btn-sm btn-quiet max-sm:!h-11">
          {t(open ? 'exp_hideQuestion' : 'exp_showQuestion')}
          <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {!set && (
          <Link to={href} className="tap btn btn-sm btn-quiet max-sm:!h-11">
            {t('exp_open')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      <ExplanationThread
        setKey={entry.setKey}
        index={entry.index}
        question={text}
        answer={choices[question.answer] || question.model || ''}
        label={set ? set.title : `${trialSubjectName(trial.subject)} · ${paper.name}`}
        href={href}
        subject={set ? entry.subject : trialSubjectName(trial.subject)}
        first={first}
        muted={muted}
      />
    </li>
  )
}

function Loading({ label }) {
  return (
    <div role="status" aria-label={label} className="grid gap-4">
      {[0, 1, 2].map((item) => (
        <div key={item} className="sheet-quiet h-56 animate-pulse motion-reduce:animate-none" />
      ))}
    </div>
  )
}

// The questions students have explained, from every past paper and upload. The
// explanations themselves are the ones under each question in a paper's results.
export default function Explained() {
  const { t, lang } = useT()
  const { ready, user } = useAccount()
  const [order, setOrder] = useState('new')
  const [mine, setMine] = useState(false)
  const [subject, setSubject] = useState('')
  const [found, setFound] = useState(null)
  const [trouble, setTrouble] = useState('')
  const [data, setData] = useState({})
  const [count, setCount] = useState(STEP)
  const [busy, setBusy] = useState(false)
  const [reload, setReload] = useState(0)
  // Muted in the feed is muted here.
  const [muted] = useState(() => new Set(readHidden().people.map((person) => person.id)))
  const latest = useRef(0)
  const author = mine && user ? user.id : ''

  async function load(before) {
    const turn = ++latest.current
    setTrouble('')
    setBusy(true)
    try {
      const { rows, error } = await loadExplained({ order, author, from: before.rows.length })
      if (error) throw error
      const uploads = await loadUploads(uploadsIn(rows).filter((id) => !before.uploads[id]))
      if (turn !== latest.current) return
      setFound({ rows: [...before.rows, ...rows], uploads: { ...before.uploads, ...uploads }, end: rows.length < EXPLAINED_ROWS })
    } catch (error) {
      if (turn === latest.current) setTrouble(['PGRST205', '42P01'].includes(error?.code) ? 'missing' : 'failed')
    }
    if (turn === latest.current) setBusy(false)
  }

  useEffect(() => {
    if (!ready) return
    setFound(null)
    setData({})
    setCount(STEP)
    load(EMPTY)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user?.id, order, author, reload])

  const all = useMemo(() => (found ? explainedQuestions(found.rows, { order, uploads: found.uploads, muted }) : []), [found, order, muted])
  const subjects = explainedSubjects(all)
  const entries = subject ? all.filter((entry) => entry.subject === subject) : all
  const shown = entries.slice(0, count)
  const waiting = shown.filter((entry) => !(entry.key in data))
  const wanted = waiting.map((entry) => entry.key).join()

  useEffect(() => {
    if (!wanted) return undefined
    let live = true
    loadEntries(waiting, found.uploads, user, muted).then(
      (next) => live && setData((now) => ({ ...now, ...next })),
      () => live && setTrouble('failed'),
    )
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, found])

  function pick(next) {
    setSubject(next)
    setCount(STEP)
  }

  const listed = shown.filter((entry) => data[entry.key])
  const loading = !found || waiting.length > 0
  const more = entries.length > count || (found && !found.end)
  // With older rows still to fetch, a subject may have more than is here.
  const nothing = found && !loading && !listed.length && !more

  return (
    <section aria-labelledby="explained-title" className="grid min-w-0 grid-cols-1 gap-3.5" data-testid="explained">
      {/* The switch above already says what this is. */}
      <h2 id="explained-title" className="sr-only">
        {t('exp_title')}
      </h2>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start sm:justify-between">
        {(user || subjects.length > 1 || subject) && !trouble && (
          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-1 sm:flex-wrap sm:px-0" role="group" aria-label={t('feed_filter')}>
            <button
              type="button"
              aria-pressed={!mine && !subject}
              onClick={() => {
                setMine(false)
                pick('')
              }}
              className={CHIP}
            >
              {t('feed_all')}
            </button>
            {user && (
              <button
                type="button"
                aria-pressed={mine}
                onClick={() => {
                  setMine(!mine)
                  pick('')
                }}
                className={CHIP}
              >
                {t('exp_mine')}
              </button>
            )}
            {(subject && !subjects.includes(subject) ? [subject, ...subjects] : subjects).map((name) => (
              <button key={name} type="button" aria-pressed={subject === name} onClick={() => pick(subject === name ? '' : name)} className={CHIP}>
                {subjectName(name, lang)}
              </button>
            ))}
          </div>
        )}
        <div className="seg shrink-0 self-start sm:ml-auto" role="group" aria-label={t('exp_sort')}>
          {['new', 'top'].map((item) => (
            <button key={item} type="button" className="tap max-sm:!h-11" aria-pressed={order === item} onClick={() => setOrder(item)}>
              {t(`exp_${item}`)}
            </button>
          ))}
        </div>
      </div>

      {listed.length > 0 && (
        <ul className="grid grid-cols-1 gap-4">
          {listed.map((entry) => (
            <Entry key={entry.key} entry={entry} data={data[entry.key]} muted={muted} />
          ))}
        </ul>
      )}

      {trouble ? (
        <div className="sheet grid justify-items-center gap-4 px-6 py-10 text-center">
          <p className="title-card" role="alert">
            {t(trouble === 'missing' ? 'exp_unavailable' : 'exp_failed')}
          </p>
          {trouble === 'failed' && (
            <button type="button" onClick={() => setReload((value) => value + 1)} className="tap btn btn-quiet">
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              {t('tryAgain')}
            </button>
          )}
        </div>
      ) : loading ? (
        <Loading label={t('explain_loading')} />
      ) : nothing ? (
        <div className="sheet swap-in grid justify-items-center gap-4 px-6 py-10 text-center">
          <CoverFan names={['Physics', 'Mathematics', 'Biology']} />
          <p className="title-section">{t(mine ? 'exp_noneMine' : 'exp_none')}</p>
          <p className="max-w-md font-print text-[17px] leading-6 text-graphite-soft dark:text-paper/75">{t('exp_noneHint')}</p>
          <Link to="/trials" className="tap btn btn-primary">
            {t('flow_pickPaper')}
          </Link>
        </div>
      ) : (
        more && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (entries.length <= count) load(found)
              setCount(count + STEP)
            }}
            className="tap btn btn-quiet justify-self-start"
          >
            {t(busy ? 'explain_loading' : 'exp_more')}
          </button>
        )
      )}
    </section>
  )
}
