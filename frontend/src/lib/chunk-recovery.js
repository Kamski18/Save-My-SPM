// A deploy renames the hashed chunks; a tab holding old HTML then asks for files
// that are gone. Recover in bounded steps, never in a loop: reload once, then try
// a URL the CDN cannot have cached, then stop and let the page say so.
const CHUNK_KEY = 'chunk-recovery'
const MAX_ATTEMPTS = 2

let reloading = false
export const isReloading = () => reloading

function previousTries() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHUNK_KEY) || 'null')
    // Ignore attempts from before the latest deploy.
    if (!saved || Date.now() - saved.at > 60_000) return 0
    return Number(saved.tries) || 0
  } catch {
    return 0
  }
}

// Reloading offline swaps the whole site for the browser's error page, and
// reloading under someone's hands loses what they typed.
function mustStay() {
  const field = document.activeElement
  return navigator.onLine === false || Boolean(field?.matches?.('input, textarea') && field.value)
}

// A file that did not arrive, as each browser words it.
export const isChunkError = (error) =>
  /dynamically imported module|importing a module script failed|unable to preload/i.test(error?.message || '')

// isGuessing: whether files are only being fetched because a link might be
// pressed. Nobody has lost anything then, and pressing the link tries again.
export function recoverFromMissingChunks(isGuessing) {
  // The address is only needed for the one request.
  const here = new URL(window.location.href)
  if (here.searchParams.has('reload')) {
    here.searchParams.delete('reload')
    window.history.replaceState(window.history.state, '', here)
  }

  window.addEventListener('vite:preloadError', () => {
    if (isGuessing() || reloading || mustStay()) return
    const tries = previousTries()
    if (tries >= MAX_ATTEMPTS) return
    try {
      sessionStorage.setItem(CHUNK_KEY, JSON.stringify({ tries: tries + 1, at: Date.now() }))
    } catch {
      // Nowhere to count the tries, so a reload could go on for ever.
      return
    }
    reloading = true
    if (tries === 0) {
      window.location.reload()
    } else {
      here.href = window.location.href
      here.searchParams.set('reload', Date.now())
      window.location.replace(here)
    }
  })
}
