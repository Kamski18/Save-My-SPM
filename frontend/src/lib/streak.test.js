import { test } from 'node:test'
import assert from 'node:assert/strict'
import { streakOf, weekOf } from './streak.js'

const today = '2027-03-02'

test('counts back from today, across a month end', () => {
  const days = ['2027-02-27', '2027-02-28', '2027-03-01', '2027-03-02']
  assert.deepEqual(streakOf(days, today), { current: 4, longest: 4, studiedToday: true, total: 4 })
})

test('a streak survives until the day is over', () => {
  assert.equal(streakOf(['2027-02-28', '2027-03-01'], today).current, 2)
  assert.equal(streakOf(['2027-02-27', '2027-02-28'], today).current, 0)
})

test('the longest run is kept, repeats and later dates are ignored', () => {
  const days = ['2027-01-03', '2027-01-01', '2027-01-02', '2027-01-02', '2027-03-02', '2027-03-09']
  assert.deepEqual(streakOf(days, today), { current: 1, longest: 3, studiedToday: true, total: 4 })
  assert.deepEqual(streakOf([], today), { current: 0, longest: 0, studiedToday: false, total: 0 })
})

test('the week runs from Monday to Sunday', () => {
  const week = weekOf(['2027-03-01'], today)
  assert.equal(week[0].day, '2027-03-01')
  assert.equal(week[6].day, '2027-03-07')
  assert.deepEqual(week.map((item) => item.studied), [true, false, false, false, false, false, false])
  assert.equal(week[1].today, true)
  assert.equal(week[2].future, true)
  assert.equal(weekOf([], '2027-03-07')[0].day, '2027-03-01')
})

test('the last seven days end today', async () => {
  const { recentOf } = await import('./streak.js')
  const week = recentOf(['2026-12-18', '2026-12-21'], '2026-12-21')
  assert.equal(week.length, 7)
  assert.equal(week[0].day, '2026-12-15')
  assert.deepEqual(week.filter((day) => day.studied).map((day) => day.day), ['2026-12-18', '2026-12-21'])
  assert.equal(week[6].today, true)
})
