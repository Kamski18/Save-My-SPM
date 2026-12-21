import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import {
  blankValues,
  hasWordBank,
  isPartFilled,
  normalizeAnswer,
  partScore,
  shuffleWithSeed,
} from '../../lib/trials'
import { useT } from '../../lib/i18n'

const PLACEHOLDER = /(\{\{\d+\}\})/g

function Blank({ index, value, answer, checked, active, disabled, typed, onTap, onType }) {
  const { t } = useT()
  // Same comparison the score uses, so a typed "Sel Puteh" counts for "sel puteh".
  const correct = checked && normalizeAnswer(value) === normalizeAnswer(answer)

  let tone =
    'border-graphite/30 bg-transparent text-graphite dark:border-paper/25 dark:text-paper'
  if (!checked) {
    if (active) {
      tone =
        'border-graphite bg-highlight-yellow text-graphite dark:border-highlight-yellow dark:bg-highlight-yellow/25 dark:text-paper'
    } else if (value) {
      tone =
        'border-graphite bg-highlight-blue/50 text-graphite dark:border-paper/50 dark:bg-white/10 dark:text-paper'
    }
  } else if (correct) {
    tone =
      'good border-doodle-green bg-highlight-green/60 dark:bg-highlight-green/15'
  } else {
    tone = 'bad border-doodle-red bg-highlight-pink/60 dark:bg-highlight-pink/15'
  }

  return (
    <span className="inline-flex max-w-full items-baseline">
      {typed ? (
        <input
          type="text"
          value={value || ''}
          onChange={(event) => onType(event.target.value)}
          disabled={disabled}
          data-blank={index}
          aria-label={t('cloze_blank', { n: index + 1 })}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className={`mx-0.5 min-h-[2.1rem] w-[8.5rem] max-w-full translate-y-[2px] border-b-2 bg-transparent px-2 text-[16.5px] font-semibold leading-tight outline-none transition-colors placeholder:font-normal placeholder:text-graphite-muted/60 focus:border-school dark:placeholder:text-paper/30 dark:focus:border-school-light ${tone}`}
        />
      ) : (
        <button
          type="button"
          onClick={onTap}
          disabled={disabled}
          data-blank={index}
          data-active={active || undefined}
          aria-label={`${t('cloze_blank', { n: index + 1 })}${value ? `: ${value}` : ''}`}
          className={`mx-0.5 inline-flex min-h-[2.1rem] min-w-[6rem] max-w-full translate-y-[2px] items-center justify-center border-b-2 px-2 text-[16.5px] font-semibold leading-tight transition-colors ${tone} ${
            disabled ? 'cursor-default' : 'cursor-pointer'
          }`}
        >
          <span className="truncate">{value || '\u00a0'}</span>
          {active && !value && !checked && (
            <span
              aria-hidden="true"
              className="blank-caret ml-0.5 h-4 w-[2px] shrink-0 bg-graphite dark:bg-paper"
            />
          )}
        </button>
      )}
      {checked && !correct && (
        <span className="ml-1 inline-flex items-center gap-1 align-baseline good font-print text-[16px]">
          <Check className="h-4 w-4" aria-hidden="true" />
          {answer}
        </span>
      )}
    </span>
  )
}

// A part with no word bank is an essay part. It shows the question, a place to
// write, and the marking scheme. It never shows a score.
function WrittenPart({ part, locked, value, onChange }) {
  const { t } = useT()
  const answer = typeof value === 'string' ? value : ''

  return (
    <div className="py-6 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="title-card">
            {part.label}
          </div>
          <p className="mt-1 font-sans text-[1.2rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.3rem]">
            {part.prompt}
          </p>
        </div>
        <span className="mt-0.5 shrink-0 tag">
          {part.marks} {t(part.marks === 1 ? 'markLabel' : 'marksLabel')}
        </span>
      </div>

      {part.context && (
        <div className="mt-3 rounded-xl bg-graphite/5 callout-inset text-[15px] leading-6 text-graphite-soft dark:bg-white/5 dark:text-paper/60">
          {part.context.split('\n').map((line, index) => (
            <p key={index} className={index > 0 ? 'mt-1' : ''}>
              {line.replace(/^>\s?/, '')}
            </p>
          ))}
        </div>
      )}

      <textarea
        rows={4}
        value={answer}
        onChange={(event) => onChange(event.target.value)}
        disabled={locked}
        placeholder={t('cloze_writeHere')}
        aria-label={t('cloze_writtenFor', { label: part.label })}
        className="mt-4 field"
      />

      <details className="sheet-quiet mt-3">
        <summary className="cursor-pointer px-3.5 py-2.5 font-print text-[16px] text-graphite dark:text-paper/80">
          {t('cloze_markingScheme')}
        </summary>
        <div className="px-3.5 pb-3.5">
          <ul className="space-y-1.5">
            {part.scheme.map((point, index) => (
              <li
                key={`${index}-${point}`}
                className="flex gap-2 text-[14.5px] leading-5 text-graphite-soft dark:text-paper/60"
              >
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-doodle-green" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          {part.schemeNote && (
            <p className="mt-2.5 small-print">
              {part.schemeNote}
            </p>
          )}
        </div>
      </details>
    </div>
  )
}

function Figure({ figure }) {
  return (
    <figure className="mt-4 border border-rule bg-paper-warm/40 p-2 dark:border-rule-dark dark:bg-white/[0.02]">
      {figure.caption && (
        <figcaption className="mb-2 text-[14.5px] font-print font-semibold uppercase tracking-[0.12em] text-graphite-muted dark:text-paper/50">
          {figure.caption}
        </figcaption>
      )}
      <img
        src={figure.src}
        alt={figure.alt || figure.caption || 'Bahan'}
        loading="lazy"
        className="mx-auto block h-auto max-h-[30rem] w-auto max-w-full"
      />
    </figure>
  )
}

export default function ClozePart({
  part,
  values,
  checked,
  locked = false,
  hideRetry = false,
  typed = false,
  onChange,
  onCheck,
  onReset,
}) {
  const { t } = useT()
  const written = !hasWordBank(part)
  const current = written ? [] : blankValues(part, values)
  const [active, setActive] = useState(null)
  const rootRef = useRef(null)
  const filled = written ? false : isPartFilled(part, values)
  const score = written ? 0 : partScore(part, values)
  const bank = useMemo(
    () => (written ? [] : shuffleWithSeed(part.bank, `${part.id}-bank`)),
    [part, written],
  )
  const disabled = checked || locked

  // Keep the active blank in view when a tap advances to a blank that is
  // outside the viewport. Only this part owns the cursor, so the page does
  // not jump while another question is being read.
  useEffect(() => {
    if (written || active == null) return
    const el = rootRef.current?.querySelector(`[data-blank="${active}"]`)
    if (!el) return
    const rect = el.getBoundingClientRect()
    const top = 88
    const bottom = window.innerHeight - 24
    if (rect.top < top || rect.bottom > bottom) {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
    }
  }, [active])

  function place(word) {
    if (disabled) return

    const next = blankValues(part, values)
    let target = active
    if (target == null || next[target]) target = next.findIndex((value) => !value)
    if (target === -1) return

    next[target] = word
    onChange(next)

    const after = next.findIndex((value, index) => index > target && !value)
    setActive(after === -1 ? null : after)
  }

  // Hard mode: the answer is typed instead of picked from the word bank. It is
  // compared with normalizeAnswer, so case and spacing do not matter.
  function typeIn(index, text) {
    if (disabled) return
    const next = blankValues(part, values)
    next[index] = text
    onChange(next)
  }

  function tapBlank(index) {
    if (disabled) return
    const next = blankValues(part, values)
    if (next[index]) {
      next[index] = null
      onChange(next)
    }
    setActive(index)
  }

  function reset() {
    onChange([])
    setActive(0)
    onReset?.()
  }

  if (written) {
    return (
      <WrittenPart
        part={part}
        locked={locked}
        value={typeof values === 'string' ? values : ''}
        onChange={(text) => onChange(text)}
      />
    )
  }

  const leadFigure = part.figure?.src ? part.figure : null
  const figures = (part.figures || []).filter((item) => item?.src)
  const tokens = part.text.split(PLACEHOLDER)
  let blankIndex = -1

  return (
    <div ref={rootRef} className="py-6 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="title-card">
            {part.label}
          </div>
          {/* Read, not sketched: the prompt in the body face, like question text. */}
          <p className="mt-1 font-sans text-[1.25rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.35rem]">
            {part.prompt}
          </p>
        </div>
        <span className="mt-0.5 tag">
          {part.marks} {t(part.marks === 1 ? 'markLabel' : 'marksLabel')}
        </span>
      </div>

      {leadFigure && <Figure figure={leadFigure} />}

      {part.context && (
        <div className="mt-3 rounded-xl bg-graphite/5 callout-inset text-[15.5px] leading-6 text-graphite-soft dark:bg-white/5 dark:text-paper/60">
          {part.context.split('\n').map((line, index) => (
            <p key={index} className={index > 0 ? 'mt-1' : ''}>
              {line.replace(/^>\s?/, '')}
            </p>
          ))}
        </div>
      )}

      {figures.map((item, index) => (
        <Figure key={`${item.src}-${index}`} figure={item} />
      ))}

      <div className="mt-4 text-[17.5px] leading-[2.3] text-graphite-soft dark:text-paper/75">
        {tokens.map((token, index) => {
          const match = token.match(/^\{\{(\d+)\}\}$/)
          if (!match) return <span key={index}>{token}</span>

          blankIndex += 1
          const position = blankIndex
          return (
            <Blank
              key={index}
              index={position}
              value={current[position]}
              answer={part.answers[position]}
              checked={checked}
              active={active === position}
              disabled={disabled}
              typed={typed}
              onTap={() => tapBlank(position)}
              onType={(text) => typeIn(position, text)}
            />
          )
        })}
      </div>

      {!typed && (
        <div className="mt-4 ">
          <span className="sr-only">{t('cloze_wordBank')}</span>
          <div className="flex flex-wrap gap-1.5">
          {bank.map((word) => {
            const used = current.includes(word)
            return (
              <button
                key={word}
                type="button"
                onClick={() => place(word)}
                disabled={used || disabled}
                className={`tap inline-flex min-h-10 items-center rounded-xl border-2 px-3 font-print text-[17px] leading-5 transition-colors ${
                  used
                    ? 'border-graphite/10 text-graphite/30 dark:border-paper/10 dark:text-paper/25'
                    : 'border-graphite/30 bg-paper text-graphite enabled:hover:border-graphite enabled:hover:bg-highlight-yellow/40 dark:border-paper/25 dark:bg-paper-dark dark:text-paper/85 dark:enabled:hover:border-paper/60 dark:enabled:hover:bg-white/5'
                } ${disabled && !used ? 'opacity-50' : ''}`}
              >
                {word}
              </button>
            )
          })}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" className="min-h-[1.25rem]">
          {checked ? (
            <span
              className={`inline-flex items-center gap-1.5 font-print text-[17px] ${
                score === part.marks
                  ? 'good'
                  : 'bad'
              }`}
            >
              {score === part.marks ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <X className="h-4 w-4" aria-hidden="true" />
              )}
              {t('chart_marks', { earned: score, total: part.marks })}
            </span>
          ) : locked ? (
            <span className="small-print">
              {t('cloze_notChecked')}
            </span>
          ) : filled ? null : (
            <span className="small-print">{typed ? t('cloze_typeEach') : t('cloze_tapBlank')}</span>
          )}
        </div>

        {checked ? (
          hideRetry ? (
            <span className="tap btn btn-sm btn-quiet">
              <Check className="h-4 w-4" aria-hidden="true" />
              {t('cloze_checked')}
            </span>
          ) : (
            <button
              type="button"
              onClick={reset}
              disabled={locked}
              className="tap btn btn-sm btn-quiet"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t('cloze_tryPart')}
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={onCheck}
            disabled={!filled || locked}
            className="tap btn btn-primary"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {t('cloze_check')}
          </button>
        )}
      </div>

      {checked && (
        <details
          open={score < part.marks}
          className="sheet-quiet mt-3"
        >
          <summary className="cursor-pointer px-3.5 py-2.5 font-print text-[16px] text-graphite dark:text-paper/80">
            {t('cloze_markingScheme')}
          </summary>
          <div className="px-3.5 pb-3.5">
            <ul className="space-y-1.5">
              {part.scheme.map((point) => (
                <li
                  key={point}
                  className="flex gap-2 text-[15.5px] leading-5 text-graphite-soft dark:text-paper/60"
                >
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-doodle-green" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            {part.schemeNote && (
              <p className="mt-2.5 small-print">
                {part.schemeNote}
              </p>
            )}
          </div>
        </details>
      )}
    </div>
  )
}
