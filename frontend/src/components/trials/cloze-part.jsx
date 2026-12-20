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
  const wrong = checked && value && !correct

  let tone =
    'border-graphite/30 bg-transparent text-graphite dark:border-paper/25 dark:text-paper'
  if (!checked) {
    if (active) {
      tone =
        'border-school bg-school-50 text-graphite ring-2 ring-school/20 dark:border-school-light dark:bg-school-light/15 dark:text-paper dark:ring-school-light/20'
    } else if (value) {
      tone =
        'border-graphite/40 bg-paper-warm/80 text-graphite dark:border-paper/30 dark:bg-white/[0.06] dark:text-paper'
    }
  } else if (correct) {
    tone =
      'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-400/10 dark:text-emerald-200'
  } else {
    tone = 'border-red-500 bg-red-50 text-red-700 dark:border-red-400 dark:bg-red-400/10 dark:text-red-200'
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
          className={`mx-0.5 min-h-[2.1rem] w-[8.5rem] max-w-full translate-y-[2px] border-b-2 bg-transparent px-2 text-[16.5px] font-semibold leading-tight outline-none transition-colors placeholder:font-normal placeholder:text-graphite-muted/60 focus:ring-2 focus:ring-school/20 dark:placeholder:text-paper/30 dark:focus:ring-school-light/20 ${tone}`}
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
              className="blank-caret ml-0.5 h-4 w-[2px] shrink-0 bg-school dark:bg-school-light"
            />
          )}
        </button>
      )}
      {checked && !correct && (
        <span className="ml-1 inline-flex items-center gap-1 align-baseline text-[14.5px] font-semibold text-emerald-700 dark:text-emerald-300">
          <Check className="h-3 w-3" aria-hidden="true" />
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
          <div className="text-[14.5px] font-semibold tracking-[0.12em] text-school dark:text-school-light">
            {part.label}
          </div>
          <p className="mt-1 font-sans text-[1.2rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.3rem]">
            {part.prompt}
          </p>
        </div>
        <span className="mt-0.5 shrink-0 border border-rule px-2 py-1 text-[14.5px] font-print text-graphite-muted dark:border-rule-dark dark:text-paper/60">
          {part.marks} {part.marks === 1 ? 'mark' : 'marks'}
        </span>
      </div>

      {part.context && (
        <div className="mt-3 border-l-2 border-rule bg-paper-warm/55 callout-inset text-[15px] leading-6 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/60">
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
        className="mt-4 w-full resize-y border border-rule bg-paper px-3 py-2 text-[16.5px] leading-7 text-graphite outline-none transition-colors placeholder:text-graphite-muted/60 focus:border-school dark:border-rule-dark dark:bg-paper-dark dark:text-paper dark:placeholder:text-paper/30 dark:focus:border-school-light"
      />

      <details className="mt-3 border border-rule bg-paper-warm/45 dark:border-rule-dark dark:bg-white/[0.025]">
        <summary className="cursor-pointer px-3 py-2 text-[14.5px] font-print text-graphite-muted marker:text-school dark:text-paper/60 dark:marker:text-school-light">
          {t('cloze_markingScheme')}
        </summary>
        <div className="border-t border-rule px-3 pb-3 pt-2.5 dark:border-rule-dark">
          <ul className="space-y-1.5">
            {part.scheme.map((point, index) => (
              <li
                key={`${index}-${point}`}
                className="flex gap-2 text-[14.5px] leading-5 text-graphite-soft dark:text-paper/60"
              >
                <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-school dark:bg-school-light" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          {part.schemeNote && (
            <p className="mt-2.5 text-[14.5px] font-print text-graphite-muted dark:text-paper/60">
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
          <div className="text-[15px] font-print text-school dark:text-school-light">
            {part.label}
          </div>
          {/* Read, not sketched: the prompt in the body face, like question text. */}
          <p className="mt-1 font-sans text-[1.25rem] leading-relaxed text-graphite dark:text-paper sm:text-[1.35rem]">
            {part.prompt}
          </p>
        </div>
        <span className="mt-0.5 shrink-0 border border-graphite/20 px-2 py-1 text-[14px] font-print text-graphite-muted dark:border-paper/20 dark:text-paper/50">
          {part.marks} {part.marks === 1 ? 'mark' : 'marks'}
        </span>
      </div>

      {leadFigure && <Figure figure={leadFigure} />}

      {part.context && (
        <div className="mt-3 border-l-2 border-rule bg-paper-warm/60 callout-inset text-[15.5px] leading-6 text-graphite-soft dark:border-rule-dark dark:bg-white/[0.03] dark:text-paper/60">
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
        <div className="mt-4 border-t border-dashed border-rule pt-3 dark:border-rule-dark">
          <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-print text-graphite-muted dark:text-paper/50">
            {t('cloze_wordBank')}
          </span>
          <span className="text-[15px] font-print text-graphite-muted dark:text-paper/40">
            {checked ? t('mcq_marked') : filled ? t('cloze_ready') : t('cloze_blanks', { n: part.answers.length })}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {bank.map((word) => {
            const used = current.includes(word)
            return (
              <button
                key={word}
                type="button"
                onClick={() => place(word)}
                disabled={used || disabled}
                className={`tap inline-flex min-h-[2.25rem] items-center border px-3 text-[15.5px] font-medium transition-colors ${
                  used
                    ? 'cursor-default border-rule/40 bg-transparent text-graphite-muted/30 dark:border-rule-dark/40 dark:text-paper/15'
                    : 'border-rule bg-surface-light text-graphite shadow-soft hover:border-school/45 hover:bg-school-50 hover:text-school active:translate-y-px dark:border-rule-dark dark:bg-surface-dark dark:text-paper/75 dark:hover:border-school-light/35 dark:hover:bg-school-light/[0.08] dark:hover:text-school-light'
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
              className={`inline-flex items-center gap-1.5 text-[14.5px] font-semibold ${
                score === part.marks
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-red-700 dark:text-red-300'
              }`}
            >
              {score === part.marks ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {t('chart_marks', { earned: score, total: part.marks })}
            </span>
          ) : locked ? (
            <span className="text-[15px] font-print text-graphite-muted dark:text-paper/40">
              {t('cloze_notChecked')}
            </span>
          ) : (
            <span className="text-[15px] font-print text-graphite-muted dark:text-paper/40">
              {typed ? t('cloze_typeEach') : t('cloze_tapBlank')}
            </span>
          )}
        </div>

        {checked ? (
          hideRetry ? (
            <span className="inline-flex h-8 items-center gap-1.5 border border-rule px-2.5 text-[14.5px] font-print text-graphite-muted dark:border-rule-dark dark:text-paper/50">
              <Check className="h-3 w-3" aria-hidden="true" />
              {t('cloze_checked')}
            </span>
          ) : (
            <button
              type="button"
              onClick={reset}
              disabled={locked}
              className="tap inline-flex h-9 items-center gap-1.5 border border-rule px-3 text-[15px] font-print text-graphite-muted transition-colors hover:border-graphite/40 hover:text-graphite disabled:cursor-default disabled:opacity-40 dark:border-rule-dark dark:text-paper/50 dark:hover:border-paper/30 dark:hover:text-paper"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              {t('cloze_tryPart')}
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={onCheck}
            disabled={!filled || locked}
            className="tap inline-flex h-9 items-center gap-1.5 bg-graphite px-3.5 text-[15px] font-semibold text-paper transition-colors hover:bg-school disabled:cursor-not-allowed disabled:bg-transparent disabled:text-graphite-muted disabled:opacity-60 dark:bg-paper dark:text-graphite dark:hover:bg-school-light dark:disabled:bg-transparent dark:disabled:text-paper/30"
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            {t('cloze_check')}
          </button>
        )}
      </div>

      {checked && (
        <details
          open={score < part.marks}
          className="mt-3 border border-rule bg-paper-warm/50 dark:border-rule-dark dark:bg-white/[0.025]"
        >
          <summary className="cursor-pointer px-3 py-2 text-[15px] font-print text-graphite-muted marker:text-school dark:text-paper/50 dark:marker:text-school-light">
            {t('cloze_markingScheme')}
          </summary>
          <div className="border-t border-rule px-3 pb-3 pt-2.5 dark:border-rule-dark">
            <ul className="space-y-1.5">
              {part.scheme.map((point) => (
                <li
                  key={point}
                  className="flex gap-2 text-[15.5px] leading-5 text-graphite-soft dark:text-paper/60"
                >
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 bg-school dark:bg-school-light" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            {part.schemeNote && (
              <p className="mt-2.5 text-[15px] font-print text-graphite-muted dark:text-paper/40">
                {part.schemeNote}
              </p>
            )}
          </div>
        </details>
      )}
    </div>
  )
}
