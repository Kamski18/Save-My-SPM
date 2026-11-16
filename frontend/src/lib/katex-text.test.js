import { test } from 'node:test'
import assert from 'node:assert/strict'
import { escapeUserHtml, renderMathInText } from './katex-text.js'

test('renderMathInText turns inline and block math into KaTeX HTML', async () => {
  const output = await renderMathInText('Angle $\\theta$ and\n\n$$F = ma$$')
  assert.match(output, /class="katex"/)
  assert.doesNotMatch(output, /\$\\theta\$/)
})

test('renderMathInText leaves text without math alone', async () => {
  const plain = 'No formulas here, just **bold** text.'
  assert.equal(await renderMathInText(plain), plain)
})

test('renderMathInText keeps a broken formula readable instead of throwing', async () => {
  const output = await renderMathInText('$\\frac{$')
  assert.equal(typeof output, 'string')
})

test('uploaded HTML is escaped, not executed', async () => {
  const attack = '<img src=x onerror="alert(1)"> and <script>bad()</script>'
  const output = await renderMathInText(attack)
  assert.doesNotMatch(output, /<img|<script/)
  assert.match(output, /&lt;img/)
  assert.match(output, /&lt;script/)
})

test('a formula cannot carry HTML through either', async () => {
  const output = await renderMathInText('<b>bold</b> then $x^2$')
  assert.doesNotMatch(output, /<b>/)
  assert.match(output, /class="katex"/)
})

test('escapeUserHtml neutralises tags and entities but keeps blockquote markers', () => {
  assert.equal(escapeUserHtml('a < b & c > d'), 'a &lt; b &amp; c > d')
  assert.equal(escapeUserHtml('> quoted'), '> quoted')
  assert.equal(escapeUserHtml('&lt;script&gt;'), '&amp;lt;script&amp;gt;')
})
