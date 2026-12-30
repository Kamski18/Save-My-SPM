import { getTrial, getTrialPaper, loadTrialPaper } from '../content/trials/index.js'
import { loadChapter } from './content.js'
import { hasAnswerKey } from './trials.js'
import { ofLevel, topicQuestions } from './topic-questions.js'

// The questions behind a few entries of the pile. A paper that cannot be
// fetched fails the whole sitting; a question that has since left the site is
// only skipped.

async function loadSet(setKey) {
  const [kind, a, b, c, d] = setKey.split('/')
  if (kind === 'trial') {
    const trial = getTrial(a)
    const paper = getTrialPaper(a, b)
    const data = await loadTrialPaper(a, b)
    return (index) => {
      const question = data.questions[index]
      return question && { question, passage: data.passages?.find((item) => item.id === question.passage), trial, paper }
    }
  }
  const chapter = await loadChapter(a, b)
  if (!chapter) return () => null
  const topic = kind === 'topic' ? (chapter.topics || []).find((item) => String(item.id) === c) : null
  if (kind === 'topic' && !topic) return () => null
  const list = ofLevel(topic ? topicQuestions(topic, chapter.questions || []) : chapter.questions || [], topic ? d : c)
  return (index) => {
    const question = list[index]
    // Trial questions call these `stem` and `a`; one shape is enough here.
    return question && { question: { ...question, stem: question.q }, chapter, topic, to: `/subject/${a}/${b}` }
  }
}

export async function loadRedo(items) {
  const sets = new Map()
  for (const { setKey } of items) if (!sets.has(setKey)) sets.set(setKey, loadSet(setKey))
  const found = await Promise.all(items.map(async (item) => ({ item, ...(await sets.get(item.setKey))(item.index) })))
  return found.filter((entry) => entry.question && hasAnswerKey(entry.question))
}
