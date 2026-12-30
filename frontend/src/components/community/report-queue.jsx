import { useEffect, useState } from 'react'
import { Check, EyeOff, Heart, Trash2 } from 'lucide-react'
import { loadReportQueue, moderateItem } from '../../lib/admin'
import { staffError } from '../../lib/staff-rules'
import { useT } from '../../lib/i18n'
import FinishDialog from '../trials/finish-dialog'
import MathText from '../MathText'
import { When } from './feed-parts'

// Posts and replies that students reported or the database hid. Every action is
// checked again by the database, so showing the buttons grants nothing.
export default function ReportQueue({ onCount }) {
  const { t } = useT()
  const [queue, setQueue] = useState(null)
  const [tab, setTab] = useState('waiting')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)

  async function refresh() {
    const next = await loadReportQueue()
    setQueue(next)
    setError(next.error ? 'ad_loadFailed' : '')
    onCount(next.rows.filter((row) => row.status !== 'removed').length)
  }
  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function act(item, action) {
    setBusy(true)
    const { error: refusal } = await moderateItem(item, action)
    if (refusal) setError(staffError(refusal))
    else await refresh()
    setBusy(false)
  }

  if (!queue) return <div className="mt-4 h-24 animate-pulse rounded-2xl bg-graphite/5 motion-reduce:animate-none dark:bg-white/[0.04]" />
  if (queue.missing) return <p className="sheet mt-4 p-4 font-print text-[17px] leading-6 text-graphite dark:text-paper">{t('cm_queueSetup')}</p>

  const groups = {
    waiting: queue.rows.filter((row) => row.status !== 'removed'),
    removed: queue.rows.filter((row) => row.status === 'removed'),
  }

  return (
    <div className="mt-3">
      <div className="seg" role="group" aria-label={t('cm_queue')}>
        {['waiting', 'removed'].map((name) => (
          <button key={name} type="button" className="tap" aria-pressed={tab === name} onClick={() => setTab(name)}>
            {t(name === 'waiting' ? 'cm_queueWaiting' : 'cm_queueRemoved')}
            <span className="tabular-nums opacity-90">{groups[name].length}</span>
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 font-print text-[16px] bad">{t(error)}</p>}
      {!groups[tab].length && <p className="mt-5 title-card">{t('cm_queueEmpty')}</p>}

      <ul className="mt-4 grid gap-3.5">
        {groups[tab].map((item) => (
          <li key={`${item.kind}-${item.id}`} className="sheet p-4" data-queue={item.kind}>
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="font-print text-[17px] text-graphite dark:text-paper">{item.author_name}</span>
              <When iso={item.created_at} />
              <span className="small-print">{t(item.kind === 'reply' ? 'cm_queueReply' : 'cm_queuePost')}</span>
              {item.reports > 0 && <span className="tag">{t(Number(item.reports) === 1 ? 'cm_queueReport' : 'cm_queueReports', { n: item.reports })}</span>}
              {(item.reasons || []).map((reason) => (
                <span key={reason} className={`tag ${reason === 'worry' ? '!border-doodle-red !bg-highlight-pink !text-graphite' : ''}`}>
                  {reason === 'worry' && <Heart className="h-3.5 w-3.5 fill-current text-doodle-red" aria-hidden="true" />}
                  {t(`cm_reason_${reason}`)}
                </span>
              ))}
            </p>
            <div className="mt-2 whitespace-pre-wrap break-words text-[16.5px] leading-7 text-graphite dark:text-paper">
              <MathText>{item.body}</MathText>
            </div>
            {item.status === 'hidden' && <p className="mt-1.5 small-print">{t('cm_queueAuto')}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => act(item, 'keep')} className="tap btn btn-sm btn-quiet max-sm:!h-11">
                <Check className="h-4 w-4" aria-hidden="true" />
                {t('cm_queueKeep')}
              </button>
              {item.status !== 'removed' && (
                <button type="button" disabled={busy} onClick={() => act(item, 'hide')} className="tap btn btn-sm btn-quiet max-sm:!h-11">
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                  {t('cm_queueHide')}
                </button>
              )}
              <button type="button" disabled={busy} onClick={() => setDeleting(item)} className="tap btn btn-sm btn-quiet btn-danger ml-auto max-sm:!h-11">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {t('delete')}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <FinishDialog
        open={Boolean(deleting)}
        title={t('cm_queueDelete')}
        body={deleting ? t('cm_queueDeleteBody', { text: `${deleting.body.slice(0, 80)}${deleting.body.length > 80 ? '…' : ''}`, name: deleting.author_name }) : ''}
        confirmLabel={t('delete')}
        cancelLabel={t('keepIt')}
        tone="danger"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          const item = deleting
          setDeleting(null)
          act(item, 'delete')
        }}
      />
    </div>
  )
}
