import test from 'node:test'
import assert from 'node:assert/strict'
import { explanationKey, mostLiked, pointsOf, rankLeaderboard } from './explanations.js'
import { toggleSaved } from './saved.js'

test('a thread key is the set key plus the question position', () => {
  assert.equal(explanationKey('trial/sejarah-batu-pahat-2026/paper1', 3), 'trial/sejarah-batu-pahat-2026/paper1/3')
  assert.equal(explanationKey('community/abc-123', 0), 'community/abc-123/0')
})

test('chapter practice has no community thread', () => {
  assert.equal(explanationKey('chapter/mathematics/bab-1/algebra', 0), '')
  assert.equal(explanationKey('', 0), '')
  assert.equal(explanationKey('trial/x/paper1', -1), '')
  assert.equal(explanationKey('trial/x/paper1', 1.5), '')
})

test('points weigh explanations above questions and likes as credit', () => {
  assert.equal(pointsOf({ questions: 4, explanations: 2, likes: 5, dislikes: 1 }), 4 + 6 + 10 - 1)
  assert.equal(pointsOf({}), 0)
})

test('the leaderboard ranks by points, then likes, and keeps the top ten', () => {
  const rows = [
    { username: 'quiet', questions: 2, explanations: 0, likes: 0, dislikes: 0 },
    { username: 'liked', questions: 0, explanations: 1, likes: 4, dislikes: 0 },
    { username: 'busy', questions: 0, explanations: 2, likes: 1, dislikes: 0 },
  ]
  const ranked = rankLeaderboard(rows)
  assert.deepEqual(
    ranked.map((row) => row.username),
    ['liked', 'busy', 'quiet'],
  )
  assert.equal(ranked[0].points, 11)

  const many = Array.from({ length: 14 }, (_, index) => ({
    username: `reader${index}`,
    questions: index,
    explanations: 0,
    likes: 0,
    dislikes: 0,
  }))
  assert.equal(rankLeaderboard(many).length, 10)
  assert.equal(rankLeaderboard(many)[0].username, 'reader13')
})

test('most liked is the reader with the highest like count, and nobody at zero', () => {
  assert.equal(
    mostLiked([
      { username: 'a', likes: 2, points: 9 },
      { username: 'b', likes: 7, points: 3 },
    ]).username,
    'b',
  )
  assert.equal(mostLiked([{ username: 'a', likes: 0, points: 9 }]), null)
  assert.equal(mostLiked([]), null)
})

test('saving toggles one row per id and puts the newest first', () => {
  const first = { id: 'trial/x/paper1/0', kind: 'question', text: 'Why is the sky blue?' }
  const second = { id: 'abc', kind: 'explanation', text: 'Because of scattering.' }

  const one = toggleSaved([], first)
  assert.equal(one.length, 1)
  assert.equal(one[0].id, first.id)
  assert.ok(one[0].at)

  const two = toggleSaved(one, second)
  assert.deepEqual(
    two.map((row) => row.id),
    [second.id, first.id],
  )

  assert.deepEqual(
    toggleSaved(two, first).map((row) => row.id),
    [second.id],
  )
  assert.deepEqual(toggleSaved([], { text: 'no id' }), [])
})
