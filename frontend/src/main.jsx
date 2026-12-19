import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { getLanguage, translate } from './lib/i18n'

// A deploy renames the hashed chunks; a tab holding old HTML then asks for files
// that are gone. Recover in bounded steps, never in a loop: reload once, then try
// a URL the CDN cannot have cached, then stop and say so.
const CHUNK_KEY = 'chunk-recovery'
const MAX_ATTEMPTS = 2

function previousAttempt() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHUNK_KEY) || 'null')
    // Ignore attempts from before the latest deploy.
    if (!saved || Date.now() - saved.at > 60_000) return { tries: 0 }
    return { tries: Number(saved.tries) || 0 }
  } catch {
    return { tries: 0 }
  }
}

function showChunkNotice() {
  const notice = document.createElement('p')
  notice.setAttribute('role', 'alert')
  notice.textContent = translate(getLanguage(), 'chunkError')
  notice.style.cssText =
    'position:fixed;inset:auto 1rem 1rem;z-index:9999;margin:0 auto;max-width:34rem;padding:.75rem 1rem;border:1px solid #1D4ED8;background:#fff;color:#111827;font:14px/1.6 system-ui,sans-serif;box-shadow:0 8px 24px rgba(15,23,42,.18)'
  document.body.appendChild(notice)
}

window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  const { tries } = previousAttempt()

  if (tries >= MAX_ATTEMPTS) {
    showChunkNotice()
    return
  }

  try {
    sessionStorage.setItem(CHUNK_KEY, JSON.stringify({ tries: tries + 1, at: Date.now() }))
  } catch {
    // Private mode: still worth one reload.
  }

  if (tries === 0) {
    window.location.reload()
  } else {
    window.location.replace(`${window.location.pathname}?reload=${Date.now()}`)
  }
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
