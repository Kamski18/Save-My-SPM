// Print-to-PDF for chapter notes.
//
// The site is static (no backend) and the notes use custom markdown styling,
// so the PDF is produced by the browser's own print path — that way the
// printout is the real DOM with the real CSS, not a re-implementation.

// Two classes on <html> decide what comes out:
//   `dark`       — Tailwind's dark: utilities, so a dark PDF matches the site
//   `print-dark` — the print stylesheet's switch between the paper palette and
//                  the dark one
//
// Dark mode cannot be done in CSS alone for the light direction: the notes
// carry dozens of Tailwind `dark:` utilities (dark:text-ink-300 on the body,
// dark:text-ink-50 on headings, dark:bg-surface-dark on the cards). Resetting
// them individually in the print stylesheet means enumerating every one and
// re-stating its light value, and missing a single one prints near-white text
// on white paper. Dropping the `dark` class instead makes the whole page fall
// back to its light styling in one move.
let restoreTheme = null
let pendingMode = null

function applyMode(mode) {
  const el = document.documentElement
  const wasDark = el.classList.contains('dark')
  if (mode === 'dark') {
    el.classList.add('print-dark')
    el.classList.add('dark')
  } else {
    el.classList.remove('print-dark')
    el.classList.remove('dark')
  }
  restoreTheme = () => {
    el.classList.remove('print-dark')
    el.classList.toggle('dark', wasDark)
    restoreTheme = null
  }
}

function restoreThemeIfNeeded() {
  if (restoreTheme) restoreTheme()
}

if (typeof window !== 'undefined') {
  // Ctrl+P and the browser's Print menu item print a light, printable page —
  // dark is opt-in through the download menu. Skipped when we are mid-way
  // through an explicit dark export, since our own window.print() fires this
  // too and would otherwise undo the mode we just applied.
  window.addEventListener('beforeprint', () => {
    if (pendingMode) return
    applyMode('light')
  })
  window.addEventListener('afterprint', restoreThemeIfNeeded)
  // Safety net: if a browser never fires afterprint, don't leave the reader
  // stranded in the wrong theme.
  window.addEventListener('focus', restoreThemeIfNeeded)
}

// Diagrams render with `loading="lazy"` (see components/Markdown.jsx). An
// image far down the page may never have been scrolled into view, and merely
// attaching `onload` does not start a fetch for a lazy image — so the print
// preview would come out with blank diagrams. Flipping to `eager` first
// forces the request.
function forceEager(imgs) {
  imgs.forEach((img) => {
    img.loading = 'eager'
  })
}

// Resolves for both success and failure: one broken image must not leave the
// student staring at a button that never opens the print dialog. `complete` is
// the right signal — it means the bitmap has finished loading (or failed) and
// will paint. Deliberately not using img.decode() here: it can return a promise
// that never settles, which would hang the whole export.
const IMAGE_WAIT_MS = 5000

function settle(img) {
  if (img.complete) return Promise.resolve()
  return new Promise((resolve) => {
    img.addEventListener('load', resolve, { once: true })
    img.addEventListener('error', resolve, { once: true })
    setTimeout(resolve, IMAGE_WAIT_MS)
  })
}

export async function printNotes(mode = 'light', root = document) {
  const imgs = Array.from(root.querySelectorAll('.prose-spm img'))
  forceEager(imgs)
  await Promise.all(imgs.map(settle))

  pendingMode = mode
  applyMode(mode)
  try {
    window.print()
  } finally {
    pendingMode = null
    restoreThemeIfNeeded()
  }
}
