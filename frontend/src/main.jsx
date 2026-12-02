import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

// A deploy renames the hashed chunks, so a lazy route that a tab asks for after
// the swap comes back 404 and the page keeps running old JavaScript. Recover in
// bounded steps: reload once (fresh HTML), then try a URL the CDN cannot have a
// cached copy of, then stop and say so. Without the cap, a CDN still serving the
// previous index.html reloads the page forever — which is exactly what a reader
// saw as "the past papers page keeps refreshing".
const CHUNK_KEY = 'chunk-recovery'
const MAX_ATTEMPTS = 2

function previousAttempt() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHUNK_KEY) || 'null')
    // A failure a minute ago says nothing about the deploy that just landed.
    if (!saved || Date.now() - saved.at > 60_000) return { tries: 0 }
    return { tries: Number(saved.tries) || 0 }
  } catch {
    return { tries: 0 }
  }
}

function showChunkNotice() {
  const notice = document.createElement('p')
  notice.setAttribute('role', 'alert')
  notice.textContent = 'New files for this page could not be loaded. Check your connection, then reload.'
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
    // Private mode: one reload still beats a page stuck on old JavaScript.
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
