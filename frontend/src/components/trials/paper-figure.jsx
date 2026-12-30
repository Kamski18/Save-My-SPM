import { useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { extraFiguresOf, figureOf } from './mcq-figure'
import { useDialog } from './use-dialog'
import { useT } from '../../lib/i18n'

// Every figure's real size, fetched once beside the first paper. With it the
// page holds the space, so nothing moves when the picture arrives.
let sizes = {}

export async function loadFigureSizes() {
  try {
    sizes = (await import('../../content/trials/figure-sizes.json')).default
  } catch {
    // Without them a figure still shows; it only takes its space when it lands.
  }
}

function sizeOf(src) {
  const [, folder, name] = /\/trials\/([^/]+)\/([^/]+)\.webp$/.exec(src) || []
  return sizes[folder]?.[name] || null
}

// Question text keeps the line breaks it was printed with.
export const KEEP_LINES = '[&_p]:whitespace-pre-line [&_li]:whitespace-pre-line [&_p+p]:mt-3'

const TALLEST = 32

// Wider than this, a scan loses its small print on a phone.
const WIDE = 480

// The figure again at a size its labels can be read, moved about by scrolling.
function FigureZoom({ src, alt, size, onClose }) {
  const { t } = useT()
  const panelRef = useDialog(true, onClose)
  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      data-testid="figure-zoom"
      data-lenis-prevent
      className="dialog-backdrop fixed inset-0 z-50 overflow-auto overscroll-contain bg-white"
    >
      <div className="sticky left-0 top-0 z-10 flex h-0 w-full justify-end">
        <button type="button" onClick={onClose} data-autofocus aria-label={t('close')} className="tap btn m-2 h-11 w-11 shrink-0 !border-graphite !bg-white !px-0 !text-graphite">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <img
        src={src}
        alt=""
        width={size[0]}
        height={size[1]}
        style={{ width: `min(${size[0]}px, max(100vw, 54rem))` }}
        className="mx-auto block h-auto max-w-none px-3 pb-6 pt-16"
      />
    </div>,
    document.body,
  )
}

// One figure at its own size, or as large as fits. Always on white: the
// diagrams are black line drawings.
export function Figure({ src, alt, caption = '', eager = false, className = 'mt-5' }) {
  const { t } = useT()
  const [zoomed, setZoomed] = useState(false)
  const size = sizeOf(src)
  const image = (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      width={size?.[0]}
      height={size?.[1]}
      style={
        size
          ? { aspectRatio: `${size[0]} / ${size[1]}`, width: `min(100%, ${size[0]}px, ${((TALLEST * size[0]) / size[1]).toFixed(2)}rem)` }
          : { maxHeight: `${TALLEST}rem` }
      }
      className={`mx-auto block h-auto max-w-full ${size ? '' : 'w-auto'}`}
    />
  )
  return (
    <figure className={`rounded-[14px] border-2 border-graphite/15 bg-white p-2 dark:border-transparent ${className}`}>
      {caption && <figcaption className="mb-2 font-print text-[15px] text-graphite-soft">{caption}</figcaption>}
      {size?.[0] > WIDE ? (
        <button type="button" onClick={() => setZoomed(true)} className="block w-full cursor-zoom-in">
          {image}
          <span className="mt-1.5 block text-right font-print text-[15px] text-graphite-soft sm:sr-only">{t('pp_zoom')}</span>
        </button>
      ) : (
        image
      )}
      {zoomed && <FigureZoom src={src} alt={alt} size={size} onClose={() => setZoomed(false)} />}
    </figure>
  )
}

const picturesOf = (question) => {
  const picture = figureOf(question)
  return [picture.diagram, picture.mode !== 'none' && { src: picture.src, alt: picture.alt }, ...extraFiguresOf(question)].filter(Boolean)
}

export function QuestionFigures({ question, eager = false }) {
  return picturesOf(question).map((item) => <Figure key={item.src} src={item.src} alt={item.alt} eager={eager} />)
}

// The next question's pictures, fetched while this one is being answered.
export function preloadFigures(question) {
  for (const { src } of question ? picturesOf(question) : []) new Image().src = src
}
