import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

// A deploy renames the hashed chunks, so a lazy route or a chapter file that a
// tab asks for after the swap comes back 404 and the page keeps running old
// JavaScript. Reload once instead of leaving a half-broken page behind; the flag
// stops a reload loop if the fetch keeps failing.
window.addEventListener('vite:preloadError', (event) => {
  if (sessionStorage.getItem('chunk-reloaded')) return
  sessionStorage.setItem('chunk-reloaded', '1')
  event.preventDefault()
  window.location.reload()
})
sessionStorage.removeItem('chunk-reloaded')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
