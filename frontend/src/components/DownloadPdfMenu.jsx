import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom' // CHANGED
import { ChevronDown, Download, Moon, Sun } from 'lucide-react'
import { useT } from '../lib/i18n'

const MENU_WIDTH = 224 // CHANGED: matches w-56

// Split button: the main part exports the printable (light) PDF, the caret
// opens the theme choice. Light stays the one-click default so nobody
// accidentally prints a black page.
export default function DownloadPdfMenu({ onSelect }) {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState({ top: 0, left: 0 }) // CHANGED
  const wrapRef = useRef(null)
  const menuRef = useRef(null) // CHANGED
  const caretRef = useRef(null)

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
    // The menu is at the end of the page, so the keyboard is taken there and back.
    const items = [...menuRef.current.querySelectorAll('[role=menuitem]')]
    items[0].focus({ preventScroll: true })
    const onKey = (event) => {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
      if (step) {
        event.preventDefault()
        items[(items.indexOf(document.activeElement) + step + items.length) % items.length].focus()
      } else if (event.key === 'Escape' || event.key === 'Tab') {
        event.preventDefault()
        setOpen(false)
        caretRef.current?.focus({ preventScroll: true })
      }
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
    { mode: 'light', icon: Sun, label: t('downloadPdfLight'), testid: 'download-pdf-light' },
    { mode: 'dark', icon: Moon, label: t('downloadPdfDark'), testid: 'download-pdf-dark' },
  ]

  return (
    <div ref={wrapRef} className="relative inline-flex print:hidden">
      <div className="btn btn-quiet !gap-0 !p-0">
        <button
          type="button"
          onClick={() => pick('light')}
          data-testid="download-pdf"
          title={t('downloadPdfHint')}
          className="tap inline-flex h-full items-center gap-2 pl-3.5 pr-2"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          PDF
        </button>
        <button
          ref={caretRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          data-testid="download-pdf-menu"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t('downloadPdfMenu')}
          className="tap inline-flex h-full items-center pl-1 pr-3"
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>

      {/* CHANGED: rendered in <body> with fixed positioning so no parent can cover it.
          z-[9000] keeps it above the page but below the custom cursor (z-index 9999). */}
      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={t('downloadPdfMenu')}
            data-testid="download-pdf-options"
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: MENU_WIDTH }}
            className="sheet panel-in print:hidden z-[9000] overflow-hidden p-1.5 shadow-lift"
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
                  className="tap-row flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left font-print text-[17px] text-graphite hover:bg-highlight-yellow/40 dark:text-paper/85 dark:hover:bg-white/5"
                >
                  <OptionIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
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