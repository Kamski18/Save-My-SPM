import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { measureFigures } from './figure-sizes.build.mjs'

test('figure-sizes.json lists every figure at its real size', () => {
  const listed = JSON.parse(readFileSync(new URL('./figure-sizes.json', import.meta.url), 'utf8'))
  assert.deepEqual(listed, measureFigures(), 'run: node src/content/trials/figure-sizes.build.mjs')
})
