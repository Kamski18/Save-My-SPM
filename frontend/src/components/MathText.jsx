import { useEffect, useState } from 'react'
import Markdown from './Markdown'
import { renderMathInText } from '../lib/katex-text'

// Reader-written text has no build step, so its LaTeX is rendered here once per
// string. Everything else on the site arrives with KaTeX already baked in.
//
// Until that resolves the text goes out as plain React text, never through the
// Markdown/HTML parser: a malicious upload must not get its one chance to run
// in the frame before the escaping lands.
export default function MathText({ children }) {
  const [html, setHtml] = useState(null)

  useEffect(() => {
    let live = true
    renderMathInText(children).then((next) => {
      if (live) setHtml(next)
    })
    return () => {
      live = false
    }
  }, [children])

  if (html == null) return <>{children}</>
  return <Markdown untrusted>{html}</Markdown>
}
