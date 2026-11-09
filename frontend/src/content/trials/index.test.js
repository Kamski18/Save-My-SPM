import test from 'node:test'
import assert from 'node:assert/strict'
import { groupTrials } from './index.js'

function trial(id, subject, year, state, district, place) {
  return { id, subject, year, state, district, place }
}

test('groupTrials nests subject, newest year, then source place', () => {
  const groups = groupTrials([
    trial('a', 'Sejarah', 2025, 'Johor', 'Batu Pahat'),
    trial('b', 'Sejarah', 2026, 'Melaka'),
    trial('c', 'Physics', 2026, 'Selangor', 'SBP'),
    trial('d', 'Sejarah', 2026, 'Johor', 'MRSM'),
  ])

  assert.deepEqual(
    groups.map((group) => group.subject),
    ['Physics', 'Sejarah'],
  )

  const sejarah = groups[1]
  assert.deepEqual(
    sejarah.years.map((year) => year.year),
    [2026, 2025],
  )
  assert.deepEqual(
    sejarah.years[0].places.map((place) => place.place),
    ['Melaka', 'MRSM'],
  )
  assert.equal(sejarah.years[0].places[1].trials[0].id, 'd')
})

test('groupTrials falls back to the state when there is no district', () => {
  const groups = groupTrials([trial('a', 'Sejarah', 2026, 'Johor')])
  assert.equal(groups[0].years[0].places[0].place, 'Johor')
})

test('groupTrials lets MRSM/SBP sets set their own group name', () => {
  const groups = groupTrials([
    trial('a', 'Sejarah', 2026, 'Johor', 'MRSM Tun Ghafar Baba', 'MRSM'),
  ])
  assert.equal(groups[0].years[0].places[0].place, 'MRSM')
})
