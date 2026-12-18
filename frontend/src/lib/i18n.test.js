import test from 'node:test'
import assert from 'node:assert/strict'
import en from '../locales/en.js'
import ms from '../locales/ms.js'
import { LANGUAGES, translate, localized, contentKey, dateLocale } from './i18n.js'

const placeholders = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

test('every listed language has a dictionary with the English keys', () => {
  for (const { code } of LANGUAGES) {
    if (code === 'en') continue
    const dictionary = { ms }[code]
    assert.ok(dictionary, `no dictionary for ${code}`)
    const missing = Object.keys(en).filter((key) => !(key in dictionary))
    assert.deepEqual(missing, [], `${code} is missing keys`)
  }
})

test('translations keep the same {placeholders} as English', () => {
  for (const [key, text] of Object.entries(ms)) {
    assert.ok(key in en, `ms has a key English does not: ${key}`)
    assert.deepEqual(placeholders(text), placeholders(en[key]), `placeholders differ for ${key}`)
  }
})

test('translate fills placeholders and falls back to English, then the key', () => {
  assert.equal(translate('ms', 'chapterCount', { n: 3 }), '3 bab')
  assert.equal(translate('en', 'chapterCount', { n: 3 }), '3 chapters')
  assert.equal(translate('xx', 'notes'), 'Notes')
  assert.equal(translate('ms', 'no-such-key'), 'no-such-key')
})

test('content fields map the interface language to the data language', () => {
  assert.equal(contentKey('ms'), 'bm')
  assert.equal(localized({ en: 'History', bm: 'Sejarah' }, 'ms'), 'Sejarah')
  assert.equal(localized({ en: 'History', bm: 'Sejarah' }, 'en'), 'History')
  assert.equal(localized({ bm: 'Sejarah' }, 'en'), 'Sejarah')
  assert.equal(localized('plain', 'ms'), 'plain')
  assert.equal(dateLocale('ms'), 'ms-MY')
})
