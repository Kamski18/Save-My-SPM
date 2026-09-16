import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, Moon, Sun } from 'lucide-react'
import { useLanguage } from '../lib/hooks'
import { t } from '../lib/i18n'

// Split button: the main part exports the printable (light) PDF, the caret
// opens the theme choice. Light stays the one-click default so nobody
// accidentally prints a black page.
export default function DownloadPdfMenu({ onSelect }) {
  const { lang } = useLanguage()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (mode) => {
    setOpen(false)
    onSelect(mode)
  }

  const shell =
    'inline-flex items-center h-10 border border-ink-200 dark:border-ink-800 bg-white dark:bg-surface-dark hover:border-accent/60 transition-all'

  const options = [
    { mode: 'light', icon: Sun, label: t(lang, 'downloadPdfLight'), testid: 'download-pdf-light' },
    { mode: 'dark', icon: Moon, label: t(lang, 'downloadPdfDark'), testid: 'download-pdf-dark' },
  ]

  return (
    <div ref={wrapRef} className="print:hidden relative inline-flex">
      <div className={shell}>
        <button
          onClick={() => pick('light')}
          data-testid="download-pdf"
          title={t(lang, 'downloadPdfHint')}
          className="inline-flex items-center gap-2 h-full pl-4 pr-3 rounded-l-full text-sm font-semibold text-ink-700 dark:text-ink-200"
        >
          <Download className="w-4 h-4" />
          {t(lang, 'downloadPdf')}
        </button>
        <span className="w-px h-5 bg-ink-200 dark:bg-ink-800" aria-hidden="true" />
        <button
          onClick={() => setOpen((v) => !v)}
          data-testid="download-pdf-menu"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t(lang, 'downloadPdfMenu')}
          className="inline-flex items-center h-full pl-1.5 pr-3 rounded-r-full text-ink-500 hover:text-accent"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && (
        <div
          role="menu"
          data-testid="download-pdf-options"
          className="absolute right-0 top-full mt-2 z-50 w-56 py-1.5 rounded-2xl border border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-lift animate-fade-in"
        >
          {options.map((opt) => {
            const Ic = opt.icon
            return (
              <button
                key={opt.mode}
                role="menuitem"
                onClick={() => pick(opt.mode)}
                data-testid={opt.testid}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-ink-700 dark:text-ink-200 hover:bg-ink-50 dark:hover:bg-ink-800/60"
              >
                <Ic className="w-4 h-4 text-accent shrink-0" />
                {opt.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
