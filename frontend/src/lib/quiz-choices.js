import { shuffleWithSeed } from './shuffle.js'

// The question banks were written with the correct choice first far more often
// than chance (Economics 100%, Additional Maths 96%, Maths 54%), so practice
// read as "the answer is always A". Reorder the options when a question is read
// instead of rewriting ~1,300 hand-authored questions.
//
// A set is repaired as a whole, not question by question: shuffling each
// question on its own still let a ten-question set come out with seven A's, so
// `shuffleQuestions` hands out the correct letters from a balanced bag and then
// swaps apart any two neighbours that drew the same letter. Each set therefore
// uses A-D evenly and never shows the same letter twice in a row.
//
// The seed is the caller's key plus the set itself, so the order stays put
// while the reader is answering and in the end-of-set review.
const CYCLE = 4

function range(size) {
  return Array.from({ length: size }, (_, index) => index)
}

function correctIndex(question) {
  const index = Number(question?.answer)
  if (!Array.isArray(question?.choices) || question.choices.length < 2) return -1
  if (!Number.isInteger(index) || index < 0 || index >= question.choices.length) return -1
  return index
}

// A balanced bag of target letters, shuffled, with repeated neighbours removed.
// The starting letter is seeded too, so a set whose length is not a multiple of
// four does not always hand its extra question to A and B.
function targetLetters(size, seed) {
  const offset = shuffleWithSeed(range(CYCLE), seed)[0]
  const targets = shuffleWithSeed(
    range(size).map((index) => (index + offset) % CYCLE),
    seed,
  )

  for (let index = 1; index < targets.length; index += 1) {
    if (targets[index] !== targets[index - 1]) continue

    let swap = index + 1
    while (swap < targets.length && targets[swap] === targets[index - 1]) swap += 1

    if (swap === targets.length) {
      // Nothing different left ahead; borrow from an earlier slot. A balanced
      // bag never has more than ceil(size / 4) of one letter, so this is a
      // guard rather than a common path.
      swap = index - 2
      if (swap < 0) continue
    }

    ;[targets[index], targets[swap]] = [targets[swap], targets[index]]
  }

  return targets
}

// Move the correct choice to `target`, keeping every other choice, shuffled
// independently so the distractors do not stay in their authored order either.
function placeCorrect(question, target, seed) {
  const correct = correctIndex(question)
  if (correct < 0) return question

  const size = question.choices.length
  const position = target % size
  const others = shuffleWithSeed(
    range(size).filter((index) => index !== correct),
    `${seed}|distractors`,
  )
  const order = []
  for (let slot = 0; slot < size; slot += 1) {
    order.push(slot === position ? correct : others.shift())
  }

  return {
    ...question,
    choices: order.map((index) => question.choices[index]),
    answer: position,
  }
}

export function shuffleQuestion(question, key = '') {
  const correct = correctIndex(question)
  if (correct < 0) return question

  // Shuffle positions, not strings: duplicate option text would otherwise make
  // indexOf() point at the wrong one.
  const order = shuffleWithSeed(range(question.choices.length), `${key}|${question.q}`)

  return {
    ...question,
    choices: order.map((index) => question.choices[index]),
    answer: order.indexOf(correct),
  }
}

export function shuffleQuestions(questions = [], key = '') {
  if (questions.length < 2) {
    return questions.map((question) => shuffleQuestion(question, key))
  }

  const seed = `${key}|${questions.length}|${questions[0]?.q || ''}|${questions[questions.length - 1]?.q || ''}`
  const targets = targetLetters(questions.length, seed)

  // A question with three (or two) choices can land on the letter its neighbour
  // already used, because `target % size` wraps onto it. Step one slot along in
  // that case, so the run rule holds across mixed question lengths too.
  let previous = -1
  return questions.map((question, index) => {
    const size = Array.isArray(question?.choices) ? question.choices.length : 0
    let target = targets[index]
    if (size > 1) {
      target %= size
      if (target === previous) target = (target + 1) % size
      previous = target
    }

    return placeCorrect(question, target, `${key}|${question?.q || index}`)
  })
}
