import assert from 'node:assert/strict'
import test from 'node:test'
import { matchTitle } from './task-title-match.js'

const NAMES = [{ en: 'Waves', ms: 'Gelombang' }, { en: 'Practise: Waves', ms: 'Latihan: Gelombang' }]

test('a title the site gave follows the language, one the student typed does not', () => {
  assert.equal(matchTitle('Waves', NAMES, 'ms'), 'Gelombang')
  assert.equal(matchTitle('Latihan: Gelombang', NAMES, 'en'), 'Practise: Waves')
  assert.equal(matchTitle('Waves with Ali', NAMES, 'ms'), 'Waves with Ali')
  assert.equal(matchTitle('waves', NAMES, 'ms'), 'waves')
  assert.equal(matchTitle('Anything', [], 'ms'), 'Anything')
  const long = 'x'.repeat(200)
  assert.equal(matchTitle(long.slice(0, 140), [{ en: long, ms: 'pendek' }], 'ms'), 'pendek')
})
