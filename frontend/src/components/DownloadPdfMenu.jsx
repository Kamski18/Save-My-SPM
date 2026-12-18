import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom' // CHANGED
import { ChevronDown, Download, Moon, Sun } from 'lucide-react'
import { t } from '../lib/i18n'

const MENU_WIDTH = 224 // CHANGED: matches w-56

// Split button: the main part exports the printable (light) PDF, the caret
// opens the theme choice. Light stays the one-click default so nobody
// accidentally prints a black page. `tone="dark"` means the control sits on
// the page masthead, which is navy only in dark mode.
export default function DownloadPdfMenu({ onSelect, tone = 'light' }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 }) // CHANGED
  const wrapRef = useRef(null)
  const menuRef = useRef(null) // CHANGED
  const dark = tone === 'dark'

  // CHANGED: place the menu under the button, and keep it there on scroll/resize.
  // The menu lives in <body>, so it is positioned from the button's screen position.
  useLayoutEffect(() => {
    if (!open) return undefined
    const place = () => {
      const el = wrapRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const wide = window.innerWidth >= 640
      let left = wide ? r.right - MENU_WIDTH : r.left // right-aligned on sm+, left-aligned on phones
      left = Math.max(8, Math.min(left, window.innerWidth - MENU_WIDTH - 8))
      setPos({ top: r.bottom + 8, left })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event) => {
      // CHANGED: the menu is no longer inside wrapRef, so check both
      const inside =
        wrapRef.current?.contains(event.target) || menuRef.current?.contains(event.target)
      if (!inside) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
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

  const options = [
    { mode: 'light', icon: Sun, label: t('en', 'downloadPdfLight'), testid: 'download-pdf-light' },
    { mode: 'dark', icon: Moon, label: t('en', 'downloadPdfDark'), testid: 'download-pdf-dark' },
  ]

  return (
    <div ref={wrapRef} className="relative inline-flex print:hidden">
      <div
        className={`inline-flex h-10 items-center border transition-colors ${
          dark
            ? 'border-rule bg-surface-light hover:border-school/40 dark:border-white/15 dark:bg-transparent dark:hover:border-white/30'
            : 'border-rule bg-surface-light hover:border-school/40 dark:border-rule-dark dark:bg-surface-dark dark:hover:border-school-light/30'
        }`}
      >
        <button
          type="button"
          onClick={() => pick('light')}
          data-testid="download-pdf"
          title={t('en', 'downloadPdfHint')}
          className={`tap inline-flex h-full items-center gap-2 pl-3 pr-2.5 text-[12.5px] font-semibold transition-colors ${
            dark
              ? 'text-graphite-soft hover:text-graphite dark:text-white/65 dark:hover:text-white'
              : 'text-graphite-soft hover:text-graphite dark:text-paper/65 dark:hover:text-paper'
          }`}
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          {t('en', 'downloadPdf')}
        </button>
        <span
          className={`h-5 w-px ${dark ? 'bg-rule dark:bg-white/15' : 'bg-rule dark:bg-rule-dark'}`}
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          data-testid="download-pdf-menu"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t('en', 'downloadPdfMenu')}
          className={`tap inline-flex h-full items-center pl-1.5 pr-2.5 transition-colors ${
            dark
              ? 'text-graphite-muted hover:text-school dark:text-white/45 dark:hover:text-white'
              : 'text-graphite-muted hover:text-school dark:text-paper/55 dark:hover:text-school-light'
          }`}
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* CHANGED: rendered in <body> with fixed positioning so no parent can cover it.
          z-[9000] keeps it above the page but below the custom cursor (z-index 9999). */}
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            data-testid="download-pdf-options"
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: MENU_WIDTH }}
            className="panel-in print:hidden z-[9000] overflow-hidden border border-rule bg-surface-light py-1 shadow-menu dark:border-rule-dark dark:bg-surface-dark"
          >
            {options.map((option) => {
              const OptionIcon = option.icon
              return (
                <button
                  key={option.mode}
                  type="button"
                  role="menuitem"
                  onClick={() => pick(option.mode)}
                  data-testid={option.testid}
                  className="tap-row flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm text-graphite-soft transition-colors hover:bg-paper-warm hover:text-graphite active:bg-paper-warm dark:text-paper/65 dark:hover:bg-white/5 dark:hover:text-paper dark:active:bg-white/5"
                >
                  <OptionIcon className="h-4 w-4 shrink-0 text-school dark:text-school-light" aria-hidden="true" />
                  {option.label}
                </button>
              )
            })}
          </div>,
          document.body,
        )}
    </div>
  )
}