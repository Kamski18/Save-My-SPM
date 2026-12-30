import test from 'node:test'
import assert from 'node:assert/strict'
import { moderate, moderateAll } from './moderation.js'
import { ABUSED, BLOCK, PASS, SUPPORT, WARN } from './moderation.cases.js'

// Every miss is listed at once, which is far easier to tune than the first one.
function misses(rows, action) {
  return rows.flatMap(([text, reason]) => {
    const got = moderate(text)
    const right = got.action === action && (!reason || got.reasons.includes(reason))
    return right ? [] : [`${JSON.stringify(text)} -> ${got.action} ${got.reasons}`]
  })
}

test('schoolwork and everyday chat pass', () => {
  assert.deepEqual(misses(PASS.map((text) => [text]), 'allow'), [])
})

test('careless words get a nudge, not a block', () => {
  assert.deepEqual(misses(WARN, 'warn'), [])
})

test('insults, slurs, threats, contact details and spam are stopped', () => {
  assert.deepEqual(misses(BLOCK, 'block'), [])
})

test('someone who may be in danger gets help, and nothing else', () => {
  assert.deepEqual(misses(SUPPORT.map((text) => [text, 'selfharm']), 'support'), [])
  assert.deepEqual(misses(ABUSED.map((text) => [text, 'abuse']), 'support'), [])
})

test('there are plenty of examples, and half are legitimate', () => {
  assert.ok(PASS.length >= 60)
  assert.ok(WARN.length + BLOCK.length + SUPPORT.length >= 60)
})

test('odd input is safe, and long text is quick', () => {
  for (const text of [undefined, null, '', '   ', 42, '$', '***', '🎉']) assert.equal(moderate(text).action, 'allow')
  const started = Date.now()
  moderate('Fotosintesis ialah proses tumbuhan membuat makanan. '.repeat(80).slice(0, 4000).replace(/\. /g, (dot, at) => `, ${at} `))
  for (const text of ['a '.repeat(2000), '0'.repeat(4000), 'saya '.repeat(800), '@'.repeat(4000), 'a.'.repeat(2000)]) moderate(text)
  assert.ok(Date.now() - started < 1500, 'moderation should not hang the phone')
})

test('an upload is as bad as its worst field, and headings may be in capitals', () => {
  assert.equal(moderateAll(['BAB DUA NOTA RINGKAS PERGERAKAN BAHAN MERENTASI MEMBRAN', 'Osmosis']).action, 'allow')
  assert.deepEqual(moderateAll(['Bab 2', 'wasap saya', 'wtf']), { action: 'block', reasons: ['contact'] })
})
