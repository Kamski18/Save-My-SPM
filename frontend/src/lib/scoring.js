// Scoring rules shared by the quiz result screens, the target-mark display and
// the strength/weakness analysis. Pure functions only, so they are cheap to test.

import { fillIsCorrect, hasAnswerKey, isRightChoice } from './trials.js'

// A question carries an optional `marks` value in the content JSON; every
// question without one is worth a single mark.
export function marksOf(question) {
  const marks = Number(question?.marks)
  return Number.isFinite(marks) && marks > 0 ? marks : 1
}

// A one-word written answer ('fill') is graded against the words it accepts.
function isFill(question) {
  return question?.type === 'fill' && question.answer != null
}

// Multiple-choice and one-word answers can be graded automatically. Open-ended
// ones are read and self-checked, so they are shown but never scored.
export function isGraded(question) {
  const hasChoices = Array.isArray(question?.choices) && question.choices.length > 0
  return (isFill(question) || hasChoices) && hasAnswerKey(question)
}

export function grade(question, chosen) {
  const marks = marksOf(question)
  // One-word answers use the same helper as the paper screens.
  const correct = isFill(question)
    ? fillIsCorrect(question, chosen)
    : isGraded(question) && isRightChoice(question, chosen)
  return { correct, marks, earned: correct ? marks : 0 }
}

// Total for a whole set. `earned` counts marks, `correct` counts questions.
export function scoreSet(questions = [], answers = {}) {
  let earned = 0
  let total = 0
  let correct = 0
  let count = 0

  questions.forEach((question, index) => {
    if (!isGraded(question)) return
    count += 1
    const result = grade(question, answers[index])
    earned += result.earned
    total += result.marks
    if (result.correct) correct += 1
  })

  return {
    earned,
    total,
    correct,
    count,
    percentage: total ? Math.round((earned / total) * 100) : 0,
  }
}

// Groups attempt rows (one per graded question) into per-topic accuracy for the
// analysis page. A topic needs a few answers before it can be called a strength
// or a weakness; a single lucky guess should not move the label.
export const MIN_ATTEMPTS = 3
export const STRONG_AT = 80
export const WEAK_BELOW = 60

export function summariseAttempts(rows = []) {
  const groups = new Map()

  for (const row of rows) {
    const key = row.topic || row.set_label || row.set_key
    if (!key) continue
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        // The topic is the finer name ("Topic 3 · Trigonometry"); the set label
        // carries the difficulty and is only a fallback for older rows.
        label: row.topic || row.set_label || key,
        subject: row.subject || '',
        // Where the questions came from, so the page can lead back to them.
        setKey: row.set_key || '',
        // Every row of one finished set is inserted together, so created_at
        // identifies the run. Only the newest run is scored: averaging in every
        // past run kept the topic near its old score forever, so a set answered
        // at 80% still read 48% and improvement never appeared.
        run: '',
        attempts: 0,
        earned: 0,
        total: 0,
      })
    }
    const group = groups.get(key)
    const run = row.created_at || ''
    if (run < group.run) continue
    if (run > group.run) {
      group.run = run
      group.attempts = 0
      group.earned = 0
      group.total = 0
    }
    const marks = Number(row.marks) > 0 ? Number(row.marks) : 1
    group.attempts += 1
    group.total += marks
    group.earned += row.correct ? marks : 0
  }

  const all = [...groups.values()].map((group) => ({
    ...group,
    percentage: group.total ? Math.round((group.earned / group.total) * 100) : 0,
  }))

  const ranked = all
    .filter((group) => group.attempts >= MIN_ATTEMPTS)
    .sort((a, b) => b.percentage - a.percentage)

  return {
    totalAnswered: rows.length,
    tracked: all.length,
    // Every practised topic, best first: the analysis page ranks them in one map.
    topics: [...all].sort((a, b) => b.percentage - a.percentage),
    strengths: ranked.filter((group) => group.percentage >= STRONG_AT),
    weaknesses: ranked.filter((group) => group.percentage < WEAK_BELOW).reverse(),
    average: all.length
      ? Math.round(
          all.reduce((sum, group) => sum + group.earned, 0) /
            Math.max(1, all.reduce((sum, group) => sum + group.total, 0)) *
            100,
        )
      : 0,
  }
}
