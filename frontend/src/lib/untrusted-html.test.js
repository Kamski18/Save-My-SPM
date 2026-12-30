import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import remarkGfm from 'remark-gfm'
import { keepSafe, safeImage, safeLink, safeStyle } from './untrusted-html.js'
import { preprocessMarkdown } from './markdown-processing.js'
import { renderMathInText } from './katex-text.js'

const show = (text) =>
  renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeRaw, keepSafe], children: preprocessMarkdown(text) }))

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '<svg><a xlink:href="javascript:alert(1)"><text>tap</text></a></svg>',
  '<svg><animate attributeName="href" values="javascript:alert(1)"/></svg>',
  '<svg><use href="//evil.com/x.svg#a"/></svg>',
  '<math><mtext href="javascript:alert(1)">x</mtext></math>',
  '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
  '<a href="javascript:alert(1)">x</a>',
  '<a href="https://evil.com">sign in</a>',
  '[sign in](//evil.com/login)',
  '![x](https://evil.com/track.png)',
  '![x](//evil.com/track.png)',
  '![x](https://evil.com/a.png =2x)',
  '![x](https://evil.com/a.png =@1,2,3,4)',
  '![x" style="position:fixed;inset:0" y="](/images/a.png =2x)',
  '<div style="position:fixed;top:0;left:0;background:url(//evil.com/a)">x</div>',
  '<div class="fixed inset-0 z-50 bg-white">x</div>',
  '<form action="https://evil.com"><input name="password"><button>Sign in</button></form>',
  '<style>body{display:none}</style>',
  '<base href="https://evil.com/">',
  '<div id="root" name="body">x</div>',
  '<video src="https://evil.com/a.mp4" autoplay></video>',
]

test('nothing another account writes can run, load from elsewhere or cover the page', () => {
  for (const attack of ATTACKS) {
    const html = show(attack)
    assert.doesNotMatch(html, /<(?:script|iframe|form|input|button|style|base|video|use|animate|image)\b|\son\w+=|javascript:|evil\.com|fixed|inset|url\(|\sid=/i, `${attack}\n-> ${html}`)
  }
})

test('a question keeps its words, tables, pictures, links and formulas', async () => {
  assert.match(show('**bold** and <sub>2</sub>'), /<strong>bold<\/strong> and <sub>2<\/sub>/)
  assert.match(show('| a | b |\n|---|---|\n| 1 | 2 |'), /<table>.*<td>1<\/td>/s)
  assert.match(show('![q](/trials/kedah-2026/q1.webp)'), /<img[^>]* src="\/trials\/kedah-2026\/q1\.webp"/)
  assert.match(show('[wiki](https://en.wikipedia.org/wiki/Osmosis)'), /href="https:\/\/en\.wikipedia\.org\/wiki\/Osmosis"/)
  assert.match(show('\\note{hello}'), /class="md-note" data-md-content="hello"/)
})

test('a formula looks the same after cleaning as before', async () => {
  for (const source of ['$\\frac{1}{2}mv^2$', '$\\sqrt{x^2+1}$', '$$\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}$$', '$\\ce{2H2 + O2 -> 2H2O}$', '$\\overrightarrow{AB}\\ \\cancel{x}$', '$\\left(\\frac{a}{b}\\right)^{\\!2}$', '$\\color{red}{x}\\int_0^1$']) {
    const html = preprocessMarkdown(await renderMathInText(source))
    const render = (plugins) => renderToStaticMarkup(createElement(ReactMarkdown, { remarkPlugins: [remarkGfm], rehypePlugins: plugins, children: html }))
    assert.equal(render([rehypeRaw, keepSafe]), render([rehypeRaw]), source)
  }
})

test('addresses and styles', () => {
  assert.equal(safeLink('/trials/kedah-2026?q=3'), '/trials/kedah-2026?q=3')
  for (const bad of ['//evil.com', '/\\evil.com', 'http://youtube.com', 'https://youtube.com.evil.com', 'https://youtube.com@evil.com', 'data:text/html,x', 'JaVaScript:alert(1)']) assert.equal(safeLink(bad), '', bad)
  assert.equal(safeImage('/images/../../x'), '')
  assert.equal(safeImage('/images/bio/a_b-1.webp'), '/images/bio/a_b-1.webp')
  assert.equal(safeStyle('height:1.2em;position:fixed;top:-9999px;color:red'), 'height:1.2em;color:red')
})
