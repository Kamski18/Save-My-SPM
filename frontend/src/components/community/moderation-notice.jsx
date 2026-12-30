import { Heart, MessageCircle, Phone, X } from 'lucide-react'
import { useT } from '../../lib/i18n'

// Checked 22 Dec 2026. Check again now and then: a wrong number here matters.
//   Befrienders KL 03-7627 2929, 24 hours: https://www.befrienders.org.my
//   Talian HEAL 15555, 8am to midnight every day (Ministry of Health; a move to
//     24 hours was announced in Oct 2026): https://www.befrienders.org.my (its
//     "I need help right now" page), https://www.unicef.org/malaysia/helplines-malaysia-children-child-rights-issues
//   Talian Kasih 15999, 24 hours, WhatsApp 019-261 5999:
//     https://www.malaysia.gov.my/en/topics/talian-kasih-15999
//     The number to report child abuse and violence at home, checked on
//     https://www.jkm.gov.my/en/contact-us/frequently-ask-questions
const LINES = [
  { name: 'Befrienders KL', number: '03-7627 2929', tel: '+60376272929', hours: 'cm_lineAllDay' },
  { name: 'Talian HEAL', number: '15555', tel: '15555', hours: 'cm_lineHeal' },
  { name: 'Talian Kasih', number: '15999', tel: '15999', hours: 'cm_lineAllDay', whatsapp: '60192615999' },
]

export function HelpLines({ abuse = false }) {
  const { t } = useT()
  const lines = abuse ? [...LINES].sort((a, b) => (b.name === 'Talian Kasih') - (a.name === 'Talian Kasih')) : LINES
  return (
    <div>
      <ul className="grid gap-2">
        {lines.map((line) => (
          <li key={line.name} className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <a href={`tel:${line.tel}`} className="tap btn btn-quiet">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {line.name} <span className="tabular-nums">{line.number}</span>
            </a>
            <span className="small-print">{t(line.hours)}</span>
            {line.whatsapp && (
              <a href={`https://wa.me/${line.whatsapp}`} target="_blank" rel="noreferrer" className="tap inline-flex min-h-11 items-center gap-1.5 font-print text-[16px] text-graphite underline dark:text-paper">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2.5 font-print text-[16px] text-graphite dark:text-paper">{t('cm_emergency')}</p>
    </div>
  )
}

// Shown in place of posting when the writer may be in danger. No scolding, no
// rules, and the next step is theirs.
function SupportCard({ abuse, onEdit, onDiscard }) {
  const { t } = useT()
  return (
    <section role="alert" aria-label={t('cm_supportTitle')} className="swap-in mt-3 rounded-2xl bg-highlight-green/45 p-4 dark:bg-highlight-green/10" data-testid="support-card">
      <h3 className="flex items-center gap-2 title-card">
        <Heart className="h-5 w-5 shrink-0 fill-current text-doodle-red" aria-hidden="true" />
        {t('cm_supportTitle')}
      </h3>
      <p className="mb-3 mt-2 text-[16.5px] leading-7 text-graphite dark:text-paper">{t(abuse ? 'cm_supportAbuse' : 'cm_supportBody')}</p>
      <HelpLines abuse={abuse} />
      <p className="mt-3 small-print !text-graphite-soft dark:!text-paper/75">{t('cm_supportPrivate')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onEdit} className="tap btn btn-quiet">
          {t('cm_supportEdit')}
        </button>
        {onDiscard && (
          <button type="button" onClick={onDiscard} className="tap btn btn-quiet">
            {t('cm_supportKeep')}
          </button>
        )}
      </div>
    </section>
  )
}

// What to change, in one friendly line. `onAnyway` is offered for a nudge only.
export default function ModerationNotice({ notice, onEdit, onAnyway, onDiscard, anywayLabel }) {
  const { t } = useT()
  if (!notice) return null
  if (notice.action === 'support') return <SupportCard abuse={notice.reasons[0] === 'abuse'} onEdit={onEdit} onDiscard={onDiscard} />

  const nudge = notice.action === 'warn'
  const reason = notice.reasons[0]
  return (
    <div role="alert" data-testid="moderation-notice" data-action={notice.action} className={`swap-in mt-3 rounded-2xl p-3.5 ${nudge ? 'bg-highlight-yellow/60 dark:bg-highlight-yellow/10' : 'bg-highlight-pink/60 dark:bg-highlight-pink/10'}`}>
      <p className="font-print text-[17px] leading-6 text-graphite dark:text-paper">{t(nudge && (reason === 'insult' || reason === 'threat') ? 'cm_mod_harsh' : `cm_mod_${reason}`)}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" onClick={onEdit} className="tap btn btn-sm btn-quiet max-sm:!h-11">
          {t('cm_modEdit')}
        </button>
        {nudge && onAnyway && (
          <button type="button" onClick={onAnyway} className="tap btn btn-sm btn-quiet max-sm:!h-11">
            {anywayLabel || t('cm_modAnyway')}
          </button>
        )}
      </div>
    </div>
  )
}

const RULES = ['cm_rule1', 'cm_rule2', 'cm_rule3', 'cm_rule4', 'cm_rule5']

export function KindRules({ onClose }) {
  const { t } = useT()
  return (
    <section aria-labelledby="kind-rules" className="swap-in relative rounded-2xl bg-highlight-pink/40 p-4 pr-12 dark:bg-highlight-pink/10">
      <h3 id="kind-rules" className="title-card">
        {t('cm_rulesTitle')}
      </h3>
      <ol className="mt-2.5 grid gap-1.5 font-print text-[16.5px] leading-6 text-graphite dark:text-paper">
        {RULES.map((rule, index) => (
          <li key={rule} className="flex gap-2.5">
            <span className="w-4 shrink-0 text-right font-hand text-[20px] font-bold leading-6" aria-hidden="true">
              {index + 1}
            </span>
            {t(rule)}
          </li>
        ))}
      </ol>
      <button type="button" onClick={onClose} aria-label={t('close')} className="tap absolute right-1.5 top-1.5 grid h-11 w-11 place-items-center rounded-lg text-graphite dark:text-paper">
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </section>
  )
}
