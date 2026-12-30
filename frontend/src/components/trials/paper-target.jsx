import { useEffect, useState } from 'react'
import MarkDial from '../ui/mark-dial'
import { loadTarget, saveTarget, useAccount } from '../../lib/account'
import { useT } from '../../lib/i18n'

// The mark a signed-in student is aiming for on this paper, kept with the account.
export default function PaperTarget({ setKey, setLabel, earned, total }) {
  const { t } = useT()
  const { user } = useAccount()
  const [target, setTarget] = useState(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!user) return undefined
    let live = true
    loadTarget(setKey).then((saved) => {
      if (!live || saved == null) return
      setTarget(saved)
      setValue(saved)
    })
    return () => {
      live = false
    }
  }, [user, setKey])

  if (!user || !total) return null
  const gap = target == null ? 0 : earned - target

  async function save(next) {
    await saveTarget(setKey, setLabel, Math.round(next))
    setTarget(Math.round(next))
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-5 border-t-2 border-graphite/10 pt-5 dark:border-paper/10">
      <MarkDial value={value} max={total} label={t('targetMarks')} onChange={setValue} onCommit={save} />
      <div className="min-w-0">
        <h3 className="title-card">{t('targetMarks')}</h3>
        <p className={`mt-1 small-print ${target != null && gap >= 0 ? 'good' : ''}`}>
          {target == null
            ? t('dialHelp')
            : gap > 0
              ? `${t('targetMet')} +${gap}`
              : gap === 0
                ? t('targetMet')
                : `${-gap} ${t(gap === -1 ? 'targetShortOne' : 'targetShort')}`}
        </p>
      </div>
    </div>
  )
}
