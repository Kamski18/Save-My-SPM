import test from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_TIMETABLE, STUDY_MINUTES, bedMinute, busyOn, cleanTimetable, slotsFor, weekdayOf } from './timetable.js'
import { minutesOf } from './assignments.js'

const times = (table, day, from) => slotsFor(table, day, from).map((slot) => `${slot.time}+${slot.minutes}`)

test('the week starts on Monday', () => {
  assert.equal(weekdayOf('2026-12-28'), 0)
  assert.equal(weekdayOf('2027-01-03'), 6)
})

test('stored timetables are cleaned', () => {
  assert.deepEqual(cleanTimetable(null), DEFAULT_TIMETABLE)
  assert.deepEqual(cleanTimetable({ busy: [{ kind: 'x', days: [6, 9, 1, 1, '2'], start: '25:00', end: '10:00' }, null], bed: 'late', minutes: 45 }), {
    busy: [{ id: 'busy-0', kind: 'other', name: '', days: [1, 6], start: '', end: '10:00' }],
    bed: '23:00',
    minutes: 60,
  })
})

test('a school day is studied in the evening, a free one from the morning', () => {
  assert.deepEqual(times(DEFAULT_TIMETABLE, 0), ['20:00+60'])
  assert.deepEqual(times({ ...DEFAULT_TIMETABLE, minutes: 120 }, 5), ['10:00+60', '11:15+60'])
})

test('tuition in the evening moves study out of its way', () => {
  const busy = [...DEFAULT_TIMETABLE.busy, { id: 't', kind: 'tuition', name: '', days: [0], start: '19:30', end: '21:30' }]
  assert.deepEqual(times({ ...DEFAULT_TIMETABLE, busy }, 0), ['16:30+60'])
})

test('sessions never touch what is on, each other or bedtime', () => {
  for (const minutes of STUDY_MINUTES)
    for (const bed of ['21:00', '22:30', '00:30'])
      for (const [start, end] of [['15:00', '17:00'], ['16:00', '20:15'], ['20:00', '22:00'], ['14:00', '23:00']]) {
        const table = { ...DEFAULT_TIMETABLE, minutes, bed, busy: [...DEFAULT_TIMETABLE.busy, { id: 'a', kind: 'other', name: '', days: [2], start, end }] }
        const slots = slotsFor(table, 2)
        const all = [...slots.map((slot) => [slot.start, slot.start + slot.minutes]), ...busyOn(table, 2).map((row) => [row.from, row.to])].sort((a, b) => a[0] - b[0])
        all.forEach((row, index) => index && assert.ok(row[0] >= all[index - 1][1]))
        assert.ok(slots.every((slot) => slot.start + slot.minutes <= bedMinute(bed)))
        assert.ok(slots.reduce((sum, slot) => sum + slot.minutes, 0) <= minutes)
      }
})

test('today only offers hours that are still to come', () => {
  assert.deepEqual(times(DEFAULT_TIMETABLE, 0, minutesOf('20:30')), ['21:15+60'])
  assert.deepEqual(times(DEFAULT_TIMETABLE, 0, minutesOf('22:40')), [])
})

test('a row without a day, or ending before it starts, is not counted', () => {
  const rows = [{ id: 'a', kind: 'other', name: '', days: [], start: '19:00', end: '22:00' }, { id: 'b', kind: 'other', name: '', days: [0], start: '22:00', end: '19:00' }]
  assert.deepEqual(busyOn({ busy: rows }, 0), [])
})
