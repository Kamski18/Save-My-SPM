import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ago,
  askFrom,
  cleanHidden,
  feedError,
  filterPosts,
  isRepeat,
  mergePosts,
  packRef,
  postProblem,
  readRef,
  refusalReason,
  safeRef,
  searchWord,
  sortPosts,
} from './feed.js'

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

test('a post can only link to the site\'s own papers and chapters', () => {
  for (const good of ['/subject/physics-t4/measurement', '/trials/kedah-2026', '/trials/kedah-2026/paper/paper-1?q=12', '/trials/topical/algebra#q3']) {
    assert.equal(safeRef(good), good)
  }
  const bad = ['//evil.com/subject/a', 'https://evil.com', 'javascript:alert(1)', '/\\evil.com', '/admin', '/account', '/subject/../admin', '/subject/%2e%2e/x', '/subject//evil', '/trials/a b', ' /trials/a', '/trials/a\n', '/subject/', undefined, `/trials/${'a'.repeat(300)}`]
  for (const ref of bad) assert.equal(safeRef(ref), '', String(ref))
})

test('a link travels in the chapter text, and plain chapters still read', () => {
  const packed = packRef('Kedah 2026 [K1]  Q12', '/trials/kedah-2026/paper/paper-1')
  assert.deepEqual(readRef(packed), { label: 'Kedah 2026 K1 Q12', to: '/trials/kedah-2026/paper/paper-1' })
  assert.deepEqual(readRef('Bab 3: Garam'), { label: 'Bab 3: Garam', to: '' })
  assert.deepEqual(readRef(null), { label: '', to: '' })
  // Someone writing to the table directly gets a label, never a link out.
  assert.deepEqual(readRef('Free gift [//evil.com]'), { label: 'Free gift', to: '' })
  assert.equal(packRef('Bab 1', 'https://evil.com'), 'Bab 1')
})

test('an "ask about this" link fills the composer', () => {
  const ask = (query) => askFrom(new URLSearchParams(query), ['Chemistry'])
  assert.deepEqual(ask('ask=Kedah%20Q3&subject=Chemistry&ref=/trials/kedah'), { label: 'Kedah Q3', ref: '/trials/kedah', subject: 'Chemistry' })
  assert.deepEqual(ask('ask=Hi&subject=Hacking&ref=//evil.com'), { label: 'Hi', ref: '', subject: '' })
  assert.equal(ask('subject=Chemistry'), null)
})

test('the feed can be narrowed down', () => {
  const posts = [
    { id: 1, author: 'a', author_name: 'aina', kind: 'question', subject: 'Biology', body: 'Kenapa enzim spesifik?', comments: 0 },
    { id: 2, author: 'b', author_name: 'weijie', kind: 'question', subject: 'Chemistry', body: 'What is a mole?', comments: 2 },
    { id: 3, author: 'b', author_name: 'weijie', kind: 'tip', subject: 'Chemistry', body: 'Café method', comments: 0 },
  ]
  const ids = (options) => filterPosts(posts, options).map((post) => post.id)
  assert.deepEqual(ids({}), [1, 2, 3])
  assert.deepEqual(ids({ view: 'unanswered' }), [1])
  assert.deepEqual(ids({ view: 'unanswered', touched: new Set([2]) }), [1, 2])
  assert.deepEqual(ids({ view: 'mine', userId: 'b' }), [2, 3])
  assert.deepEqual(ids({ query: 'CAFE weijie' }), [3])
  assert.deepEqual(ids({ query: 'kimia', namesOf: (name) => (name === 'Chemistry' ? 'Chemistry Kimia' : name) }), [2, 3])
  assert.deepEqual(ids({ hidden: { posts: [1], people: [] } }), [2, 3])
  assert.deepEqual(ids({ hidden: { posts: [], people: [{ id: 'b', name: 'weijie' }] } }), [1])
})

test('hidden posts survive odd storage', () => {
  assert.deepEqual(cleanHidden(null), { posts: [], people: [] })
  assert.deepEqual(cleanHidden({ posts: 'x', people: [null, { id: 'b' }, { id: 'c', name: 'kavin', extra: 1 }] }), { posts: [], people: [{ id: 'c', name: 'kavin' }] })
})

test('a repeat is spotted, and a database refusal is understood', () => {
  const now = Date.parse('2026-12-21T12:00:00Z')
  const posts = [{ author: 'a', body: 'Tolong  saya!', created_at: '2026-12-21T09:00:00Z' }]
  assert.equal(isRepeat(posts, 'a', 'tolong saya!', now), true)
  assert.equal(isRepeat(posts, 'b', 'tolong saya!', now), false)
  assert.equal(isRepeat(posts, 'a', 'tolong saya!', now + 48 * 36e5), false)
  assert.equal(refusalReason({ message: 'moderation:contact' }), 'contact')
  assert.equal(refusalReason({ message: 'new row violates row-level security' }), '')
})

test('older pages join the list once, without a gap', () => {
  const post = (id, day, more = {}) => ({ id, body: id, created_at: `2026-12-${day}T00:00:00Z`, ...more })
  const list = mergePosts([post('a', 20), post('b', 10)], [post('b', 10, { upvotes: 3 }), post('c', '05')])
  assert.deepEqual(list.map((item) => item.id), ['a', 'b', 'c'])
  assert.equal(list[1].upvotes, 3)
  assert.deepEqual(filterPosts(list, { since: '2026-12-10T00:00:00+00:00' }).map((item) => item.id), ['a', 'b'])
})

test('a lost connection and a sign-in that ran out are told apart', () => {
  assert.equal(feedError({ code: 'offline' }), 'feed_offline')
  assert.equal(feedError({ code: 'signed-out' }), 'feed_signedOut')
  assert.equal(feedError({ code: '42501' }, 'explain_dailyLimit'), 'explain_dailyLimit')
})

test('a search word is safe to put in a filter', () => {
  assert.equal(searchWord('nota, (fotosintesis) *'), 'fotosintesis')
  assert.equal(searchWord('a%,)('), '')
})
