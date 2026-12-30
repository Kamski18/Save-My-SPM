import { trialPlace, trialSet } from '../content/trials/index.js'
import { fillIsCorrect, hasAnswerKey, isFillQuestion, isQuestionAnswered, isRightChoice, paperPath } from './trials.js'

// What a finished paper says: which questions went wrong, which chapters they
// came from, and where to ask about one.

// One row per question. A blank one is wrong, but is told apart; a question
// with no answer key is neither.
export function markPaper(questions, answers = {}) {
  return questions.map((question, index) => {
    const value = answers[index]
    const keyed = hasAnswerKey(question)
    const answered = isQuestionAnswered(question, value)
    const correct = keyed && (isFillQuestion(question) ? fillIsCorrect(question, value) : isRightChoice(question, value))
    return {
      n: question.n,
      index,
      state: !keyed ? 'unmarked' : correct ? 'right' : answered ? 'wrong' : 'blank',
      earned: correct ? 1 : 0,
      total: keyed ? 1 : 0,
    }
  })
}

export const isMissed = (row) => row.state === 'wrong' || row.state === 'blank'

// Marks by syllabus chapter, weakest first. `topics` is one paper's topical
// index and `rows` are { n, earned, total }. A chapter often has one or two
// questions, so a mark each way is added before ranking: missing three of three
// comes above missing one of one.
export function chapterScores(topics = [], paperId, rows) {
  const list = paperId === 'paper-2' ? 'paper2' : 'paper1'
  const byNumber = new Map(rows.map((row) => [row.n, row]))
  const strength = (item) => (item.earned + 1) / (item.total + 2)
  return topics
    .map((topic) => {
      const mine = topic[list].map((n) => byNumber.get(n)).filter((row) => row?.total > 0)
      return {
        topic,
        earned: mine.reduce((sum, row) => sum + row.earned, 0),
        total: mine.reduce((sum, row) => sum + row.total, 0),
      }
    })
    .filter((item) => item.total > 0)
    .sort((a, b) => strength(a) - strength(b) || b.total - a.total)
}

export const weakChapters = (scores, limit = 3) => scores.filter((item) => item.earned < item.total).slice(0, limit)

export const questionPath = (trialId, paperId, n) => `${paperPath(trialId, paperId)}#q${n}`

// The community's composer, with the question named but its text left out: the
// link back is enough, and nothing long ends up in an address.
export function askPath({ trial, paper, n, subject }) {
  const place = [trialPlace(trial), trialSet(trial)].filter(Boolean).join(' ')
  const params = new URLSearchParams({
    ask: `${trial.year} ${place} ${trial.subject} Paper ${paper.id.replace(/\D+/g, '')} Q${n}`,
    subject,
    ref: questionPath(trial.id, paper.id, n),
  })
  return `/community?${params}`
}

// "#q12" in the address is question 12.
export function questionInHash(hash) {
  const [, n] = /^#q(\d+)$/.exec(hash || '') || []
  return n ? Number(n) : null
}
