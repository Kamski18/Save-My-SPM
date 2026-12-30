import test from 'node:test'
import assert from 'node:assert/strict'
import { pageKey, sharesPieces } from './route-order.js'

const at = (path) => {
  const [pathname, search] = path.split('?')
  return { pathname, search: search ? `?${search}` : '' }
}

test('a filter or a tab is the same page, another past paper subject is not', () => {
  assert.equal(pageKey(at('/subject/physics/a?tab=quiz')), pageKey(at('/subject/physics/a')))
  assert.equal(pageKey(at('/home/')), pageKey(at('/home')))
  assert.equal(pageKey(at('/trials?subject=Physics&view=topic')), pageKey(at('/trials?subject=Physics')))
  assert.notEqual(pageKey(at('/trials?subject=Physics')), pageKey(at('/trials')))
})

test('a cover grows into its page and back into its own list, nowhere else', () => {
  const shares = (from, to) => sharesPieces(at(from), at(to))
  assert.equal(shares('/home', '/subject/physics'), true)
  assert.equal(shares('/subject/physics', '/home'), true)
  assert.equal(shares('/subject/physics', '/subject/physics/a'), true)
  assert.equal(shares('/subject/physics/a', '/bookmarks'), true)
  assert.equal(shares('/trials?subject=Physics', '/trials'), true)
  assert.equal(shares('/subject/physics/a', '/home'), false)
  assert.equal(shares('/subject/physics', '/dashboard'), false)
  assert.equal(shares('/home', '/trials'), false)
})
