import { CATALOG } from 'virtual:content-catalog'
// Topics carry their form as "Form 4" or "Form 5".
export function formLabelOf(form, lang) {
  return lang === 'ms' ? String(form).replace(/^Form\b/, 'Tingkatan') : form
}

// A chapter's name in the reader's language: the notes know both, the topic
// list only the English one.
export function topicName(topic, lang) {
  const chapter = CATALOG[topic.subjectSlug]?.chapters.find((item) => item.slug === topic.chapterSlug)
  return (lang === 'ms' && chapter?.titleBm) || topic.title
}
