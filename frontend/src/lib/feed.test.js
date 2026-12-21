import test from 'node:test'
import assert from 'node:assert/strict'
import { ago, feedError, postProblem, sortPosts } from './feed.js'

test('a post is checked before it is sent', () => {
  assert.equal(postProblem({ kind: 'question', body: 'Why does ice float?' }), '')
  assert.equal(postProblem({ kind: 'rant', body: 'hello there' }), 'feed_errKind')
  assert.equal(postProblem({ kind: 'tip', body: '  a ' }), 'feed_errShort')
  assert.equal(postProblem({ kind: 'note', body: 'x'.repeat(2001) }), 'feed_errLong')
})

test('new is newest first, top weighs upvotes against age', () => {
  const now = Date.parse('2026-12-21T12:00:00Z')
  const posts = [
    { id: 'old-loved', upvotes: 40, comments: 2, created_at: '2026-12-01T12:00:00Z' },
    { id: 'fresh', upvotes: 6, comments: 1, created_at: '2026-12-21T09:00:00Z' },
    { id: 'newest', upvotes: 0, comments: 0, created_at: '2026-12-21T11:59:00Z' },
  ]
  assert.deepEqual(sortPosts(posts, 'new', now).map((p) => p.id), ['newest', 'fresh', 'old-loved'])
  assert.equal(sortPosts(posts, 'top', now)[0].id, 'fresh')
})

test('times and refusals read as words', () => {
  const now = Date.parse('2026-12-21T12:00:00Z')
  assert.deepEqual(ago('2026-12-21T11:59:40Z', now), { key: 'feed_now' })
  assert.deepEqual(ago('2026-12-21T09:00:00Z', now), { key: 'feed_hours', n: 3 })
  assert.equal(ago('2026-11-01T09:00:00Z', now).key, 'feed_date')
  assert.equal(feedError({ code: '42501' }), 'feed_dailyLimit')
  assert.equal(feedError({ code: 'PGRST205' }), 'feed_unavailable')
  assert.equal(feedError(null), '')
})
