// A topic's own questions, `topic.quiz.<level>`, in the shape of the chapter bank.
export const LEVELS = ['easy', 'medium', 'hard']

const wordsOf = (text = '') =>
  String(text)
    .replace(/<annotation[\s\S]*?<\/annotation>|<[^>]*>|\\[,;!]/g, ' ')
    .toLowerCase()
    .match(/[\p{L}\p{N}₀-₉⁰-⁹]+/gu) || []

const answerOf = (question) => wordsOf(question.choices?.[question.answer]).join('')

// The bank often asks the same thing in nearly the same words.
export function isRepeat(question, bank) {
  const words = new Set(wordsOf(question.q))
  const answer = answerOf(question)
  return bank.some((other) => {
    const theirs = new Set(wordsOf(other.q))
    const shared = [...words].filter((word) => theirs.has(word)).length
    const all = words.size + theirs.size - shared
    return shared === all || (shared / all >= 0.6 && answerOf(other) === answer)
  })
}

// `hold` marks a question whose key a teacher still has to check.
export function topicQuestions(topic, bank = []) {
  return LEVELS.flatMap((level) =>
    (topic?.quiz?.[level] || [])
      .filter((question) => !question.hold && !isRepeat(question, bank))
      .map((question) => ({ ...question, difficulty: level })),
  )
}

// The questions of one level, or all of them when the set has no levels. Saved
// answers are filed by position in this list.
export function ofLevel(questions, level) {
  return level === 'all' ? questions : questions.filter((question) => question.difficulty === level)
}

// A question may carry a Malay mirror (`qBm`, `choicesBm`, `aBm`). The BM
// choices are authored in the same order as the English ones, so `answer`
// still points at the right option in either language.
export function inLang(question, lang) {
  if (lang !== 'bm' || !question.qBm) return question
  return {
    ...question,
    q: question.qBm,
    choices: question.choicesBm || question.choices,
    a: question.aBm || question.a,
  }
}
