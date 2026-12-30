// Challenge rules, shared by the challenge list and the play screen. Correct
// answers decide a challenge; when the challenger ticked "count time too", the
// faster player takes a tie on corrects. Anything else is a draw.
// Pure so the rules can be tested without a database.

// A challenge created from the challenges page has neither score until that
// player submits, so both correct counts must be in before there is a verdict.
export function challengeVerdict(challenge) {
  if (!challenge) return { state: 'pending', reason: '' }
  const { challenger_correct: challenger, opponent_correct: opponent } = challenge
  if (challenger == null || opponent == null) return { state: 'pending', reason: '' }
  if (challenger !== opponent) {
    return { state: challenger > opponent ? 'challenger' : 'opponent', reason: 'correct' }
  }
  const { by_time, challenger_seconds, opponent_seconds } = challenge
  if (by_time && challenger_seconds != null && opponent_seconds != null) {
    if (challenger_seconds !== opponent_seconds) {
      return {
        state: challenger_seconds < opponent_seconds ? 'challenger' : 'opponent',
        reason: 'time',
      }
    }
  }
  return { state: 'draw', reason: by_time ? 'time' : 'correct' }
}

// The copy of a set that goes into a challenge: only what the site can mark, with
// the reading text beside its questions. A text used by ten questions is stored
// with the first; the rest hold that question's number.
export function packQuestions(questions = []) {
  const first = new Map()
  return questions.map(({ q, choices, answer, marks, figure, figures, optionFigure, passage }, index) => {
    const row = { q, choices, answer, marks, figure, figures, optionFigure }
    if (!passage?.text) return row
    if (first.has(passage.text)) return { ...row, passage: first.get(passage.text) }
    first.set(passage.text, index)
    return { ...row, passage: { title: String(passage.title || ''), text: passage.text } }
  })
}

// The reading text of question `index`, and whether it is the first to use it.
export function readPassage(questions, index) {
  const own = questions[index]?.passage
  const passage = Number.isInteger(own) ? questions[own]?.passage : own
  if (typeof passage?.text !== 'string') return null
  return { title: String(passage.title || ''), text: passage.text, first: !Number.isInteger(own) }
}

// Each player ticks one of the choices, so a question to write an answer to, or
// one with no answer key, stays out. Answers keep pointing at their questions.
export function playable(questions = [], answers = {}) {
  const kept = questions.flatMap((question, index) =>
    Array.isArray(question?.choices) && question.choices.length > 1 && Number.isInteger(question.answer) && !question.needsKey ? [index] : [],
  )
  return {
    questions: kept.map((index) => questions[index]),
    answers: Object.fromEntries(kept.flatMap((index, at) => (answers[index] === undefined ? [] : [[at, answers[index]]]))),
  }
}

// 95 -> "1:35", 12 -> "12s". Challenge times are minutes at most, so a single
// minute field is enough.
export function formatSeconds(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0))
  if (total < 60) return `${total}s`
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}
