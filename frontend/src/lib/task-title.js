import { useMemo } from 'react'
import { CATALOG } from 'virtual:content-catalog'
import { TRIALS, trialPlace, trialTitle } from '../content/trials'
import { getCombinedTopics } from '../content/trials/topics'
import { translate, useT } from './i18n'
import { matchTitle } from './task-title-match'

// A task made from a chapter or a paper keeps the name it had when it was
// planned. These are all the names the site itself gives that chapter or paper,
// so the name can follow the interface language. A title the student typed or
// changed is none of them, and is left alone.

const both = (key, name, names) => ({ en: translate('en', key, { [name]: names.en }), ms: translate('ms', key, { [name]: names.ms }) })

let topics = null
function namesOf(to) {
  const path = to.split(/[?#]/)[0]
  const [, kind, id, part, paperId] = path.split('/')
  topics ??= getCombinedTopics()
  if (kind === 'subject') {
    const chapter = CATALOG[id]?.chapters.find((item) => item.slug === part)
    if (!chapter) return []
    const own = { en: chapter.title, ms: chapter.titleBm || chapter.title }
    // The past papers' list of chapters words some of them differently.
    const others = topics.filter((topic) => topic.subjectSlug === id && topic.chapterSlug === part).map((topic) => ({ en: topic.title, ms: own.ms }))
    return [own, both('flow_practise', 'chapter', own), ...[own, ...others].map((names) => both('loop_revise', 'topic', names))]
  }
  if (id === 'topical') {
    return topics.filter((topic) => topic.id === part).map((topic) => both('loop_revise', 'topic', { en: topic.title, ms: topic.title }))
  }
  const trial = TRIALS.find((item) => item.id === id)
  const paper = trial?.papers.find((item) => item.id === paperId)
  if (!paper) return []
  const inBoth = (set) => {
    const say = (lang) => `${set}, ${paper.name.replace(/^Paper\b/, translate(lang, 'paperWord'))}`
    return { en: say('en'), ms: say('ms') }
  }
  return [inBoth(`${trialPlace(trial)} ${trial.year}`), inBoth(trialTitle(trial))]
}

const known = new Map()
export function taskTitle(item, lang) {
  if (!item.to) return item.title
  if (!known.has(item.to)) known.set(item.to, namesOf(item.to))
  return matchTitle(item.title, known.get(item.to), lang)
}

// The plan with every task named in the reader's language.
export function useShownPlan(plan) {
  const { lang } = useT()
  return useMemo(
    () =>
      plan.map((item) => {
        const title = taskTitle(item, lang)
        return title === item.title ? item : { ...item, title }
      }),
    [plan, lang],
  )
}
