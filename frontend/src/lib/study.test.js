import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { KEYS, cleanStudy, leaveStudy, mergeStudy, pullStudy, pushStudy, readStudy, setStudyClient, setStudyUser } from './study.js'

test('mergeStudy keeps both devices bookmarks and highlights, without duplicates', () => {
  const merged = mergeStudy(
    { bookmarks: ['physics/1'], highlights: [{ id: 'a', color: 'sage' }] },
    { bookmarks: ['physics/1', 'chem/2'], highlights: [{ id: 'a', color: 'rose' }, { id: 'b' }] },
  )
  assert.deepEqual(merged.bookmarks, ['physics/1', 'chem/2'])
  assert.deepEqual(
    merged.highlights.map((item) => item.id),
    ['a', 'b'],
  )
})

test('mergeStudy keeps the newer reading position per chapter', () => {
  const merged = mergeStudy(
    { positions: { 'chem/1': { topic: 'old', at: 1 } } },
    { positions: { 'chem/1': { topic: 'new', at: 2 }, 'chem/2': { topic: 'two', at: 5 } } },
  )
  assert.equal(merged.positions['chem/1'].topic, 'new')
  assert.equal(merged.positions['chem/2'].topic, 'two')
})

test('mergeStudy survives a first sign-in with no server row', () => {
  const merged = mergeStudy({ bookmarks: ['a/b'], highlights: [], positions: {} }, null)
  assert.deepEqual(merged.bookmarks, ['a/b'])
  assert.deepEqual(merged.positions, {})
})

test('damaged saved data is left out instead of stopping the page', () => {
  assert.deepEqual(cleanStudy('sms-bookmarks', null), [])
  assert.deepEqual(cleanStudy('sms-bookmarks', {}), [])
  assert.deepEqual(cleanStudy('sms-bookmarks', [null, 3, 'a/b']), ['a/b'])
  assert.deepEqual(cleanStudy('sms-highlights', [null, { id: '1', text: 'x' }]), [{ id: '1', text: 'x' }])
  assert.deepEqual(cleanStudy('sms-reading-position', []), {})
})

test('a merge with the last known copy keeps removals from both sides', () => {
  const known = { bookmarks: { 'a/1': '', 'a/2': '', 'a/3': '' }, highlights: { h: 'sage' } }
  const merged = mergeStudy(
    { bookmarks: ['a/1', 'a/2', 'a/new'], highlights: [{ id: 'h', color: 'rose' }] },
    { bookmarks: ['a/2', 'a/3', 'a/phone'], highlights: [{ id: 'h', color: 'sage' }] },
    known,
  )
  assert.deepEqual(merged.bookmarks, ['a/2', 'a/new', 'a/phone'])
  assert.equal(merged.highlights[0].color, 'rose')
})

/* ---------- a browser and an account ---------- */

let store
let rows
let online
let session

const tick = () => new Promise((resolve) => setTimeout(resolve, 5))
const save = (...ids) => {
  store.set(KEYS.bookmarks, JSON.stringify(ids))
  pushStudy()
}
const saved = () => readStudy(KEYS.bookmarks)

async function enter(id) {
  session = id
  setStudyUser(id)
  await pullStudy()
}

async function leave() {
  const safe = await leaveStudy(50)
  session = null
  setStudyUser(null)
  return safe
}

beforeEach(() => {
  store = new Map()
  rows = {}
  online = true
  session = null
  globalThis.window = new EventTarget()
  globalThis.localStorage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  }
  const answer = async (work) => (online ? work() : { data: null, error: new Error('Failed to fetch') })
  setStudyClient({
    auth: { getSession: async () => ({ data: { session: session && { user: { id: session } } } }) },
    from: () => ({
      select: () => ({
        eq: (_column, id) => ({ maybeSingle: () => answer(() => ({ data: structuredClone(rows[id] || null), error: null })) }),
      }),
      upsert: ({ user_id: id, ...row }) =>
        answer(() => {
          rows[id] = structuredClone(row)
          return { error: null }
        }),
    }),
  })
  setStudyUser(null)
})

test('signing out leaves nothing for the next person, and the account keeps it all', async () => {
  await enter('aina')
  save('physics/1')
  assert.equal(await leave(), true)
  assert.deepEqual(rows.aina.bookmarks, ['physics/1'])
  assert.deepEqual(saved(), [])
  await enter('bala')
  assert.deepEqual(saved(), [])
  assert.deepEqual(rows.bala.bookmarks, [])
  await leave()
  await enter('aina')
  assert.deepEqual(saved(), ['physics/1'])
})

test('what was saved before signing in joins the account', async () => {
  rows.aina = { bookmarks: ['chem/2'], highlights: [], positions: {} }
  store.set(KEYS.bookmarks, '["physics/1"]')
  await enter('aina')
  assert.deepEqual(rows.aina.bookmarks, ['physics/1', 'chem/2'])
})

test('unsent changes are set aside when signing out offline, for their owner only', async () => {
  rows.aina = { bookmarks: ['a/1', 'a/2'], highlights: [], positions: {} }
  await enter('aina')
  online = false
  save('a/2', 'a/3')
  await tick()
  assert.equal(await leave(), false)
  assert.deepEqual(saved(), [])
  online = true
  await enter('bala')
  assert.deepEqual(rows.bala.bookmarks, [])
  await leave()
  await enter('aina')
  // The removal made offline holds too.
  assert.deepEqual(rows.aina.bookmarks, ['a/2', 'a/3'])
  assert.deepEqual(saved(), ['a/2', 'a/3'])
  assert.equal(await leave(), true)
  assert.equal(store.size, 0)
})

test('signing out offline with nothing unsent is safe', async () => {
  rows.aina = { bookmarks: ['a/1'], highlights: [], positions: {} }
  await enter('aina')
  online = false
  assert.equal(await leave(), true)
  assert.deepEqual(saved(), [])
})

test('a session that ends by itself does not hand its lists on', async () => {
  await enter('aina')
  save('a/1')
  await tick()
  session = null
  setStudyUser(null)
  assert.deepEqual(saved(), [])
  store.set(KEYS.bookmarks, '["b/1"]')
  await enter('bala')
  assert.deepEqual(rows.bala.bookmarks, ['b/1'])
})

test('a tab left open does not undo what another device added', async () => {
  await enter('aina')
  save('a/1')
  await tick()
  rows.aina = { bookmarks: ['a/1', 'phone/1'], highlights: [], positions: {} }
  save('a/1', 'a/2')
  await tick()
  assert.deepEqual(rows.aina.bookmarks, ['a/1', 'a/2', 'phone/1'])
  assert.deepEqual(saved(), ['a/1', 'a/2', 'phone/1'])
})

test('an account that answers as empty never empties this browser', async () => {
  await enter('aina')
  save('a/1')
  await tick()
  delete rows.aina
  pushStudy()
  await tick()
  assert.deepEqual(saved(), ['a/1'])
  assert.deepEqual(rows.aina.bookmarks, ['a/1'])
})
