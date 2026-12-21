import { useEffect, useRef, useState } from 'react'
import { Download, Share2, X } from 'lucide-react'
import { drawStory, shareStory } from '../../lib/streak-story'
import { parseDay } from '../../lib/assignments'
import { dateLocale, useT } from '../../lib/i18n'

// A preview of the story picture with a button that sends it to the share
// sheet (Instagram, WhatsApp…) or saves it where sharing is not possible.
export default function StoryShare({ streak, onClose }) {
  const { t, lang } = useT()
  const dialogRef = useRef(null)
  const [blob, setBlob] = useState(null)
  const [url, setUrl] = useState('')
  const [said, setSaid] = useState('')
  const canShare = typeof navigator !== 'undefined' && Boolean(navigator.canShare)

  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  useEffect(() => {
    let live = true
    let made = ''
    drawStory(streak, {
      brand: 'Save My SPM',
      days: t(streak.current === 1 ? 'streak_day' : 'streak_days'),
      longest: streak.longest > streak.current ? t('streak_longest', { n: streak.longest }) : '',
      cta: t('story_cta'),
      weekdays: streak.week.map(({ day }) => parseDay(day).toLocaleDateString(dateLocale(lang), { weekday: 'narrow' })),
    }).then((picture) => {
      if (!live || !picture) return
      made = URL.createObjectURL(picture)
      setBlob(picture)
      setUrl(made)
    })
    return () => {
      live = false
      if (made) URL.revokeObjectURL(made)
    }
  }, [streak, t, lang])

  async function share() {
    const result = await shareStory(blob)
    if (result === 'saved') setSaid(t('story_saved'))
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={t('story_title')}
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && dialogRef.current.close()}
      className="m-auto max-h-[94dvh] w-[min(25rem,calc(100%-1.5rem))] overflow-y-auto rounded-[22px] border-2 border-graphite bg-paper p-4 text-graphite backdrop:bg-graphite/60 dark:border-paper/30 dark:bg-surface-dark dark:text-paper"
    >
      <div className="flex items-center gap-2">
        <h2 className="title-card flex-1">{t('story_title')}</h2>
        <button type="button" onClick={() => dialogRef.current.close()} aria-label={t('dash_close')} className="tap grid h-9 w-9 place-items-center rounded-lg hover:bg-graphite/5 dark:hover:bg-white/10">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="mx-auto mt-3 aspect-[9/16] w-full max-w-[16rem] overflow-hidden rounded-xl border-2 border-graphite/20 bg-paper-warm shadow-note dark:border-paper/20">
        {url ? (
          <img src={url} alt={t('story_alt', { n: streak.current })} className="h-full w-full" data-testid="story-preview" />
        ) : (
          <div className="h-full w-full motion-safe:animate-pulse bg-graphite/5" />
        )}
      </div>
      <div className="mt-4 grid gap-2">
        <button type="button" onClick={share} disabled={!blob} data-testid="story-share" className="tap btn btn-primary w-full">
          {canShare ? <Share2 className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
          {t(canShare ? 'story_share' : 'story_download')}
        </button>
        <p className="text-center small-print" role="status">
          {said || t('story_hint')}
        </p>
      </div>
    </dialog>
  )
}
