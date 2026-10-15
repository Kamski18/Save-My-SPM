// Central content registry. Add new subjects here when you create their JSON.
// To add a subject: 1) create /src/content/<slug>.json, 2) import it, 3) add to CONTENT map.
import sejarah from '../content/sejarah.json'
import sejarahT4 from '../content/sejarah-t4.json'
// import physicsf5 from "../content/physics.json"

export const CONTENT = {
  sejarah,
  'sejarah-t4': sejarahT4, 
  // 'physics' : physicsf5,
}

export function getSubjectContent(slug) {
  return CONTENT[slug] || null
}

export function findChapter(slug, chapterSlug) {
  const subject = CONTENT[slug]
  if (!subject) return null
  return subject.chapters.find((c) => c.slug === chapterSlug) || null
}

export function searchAll(query) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return []
  const results = []
  for (const [slug, data] of Object.entries(CONTENT)) {
    for (const chapter of data.chapters || []) {
      const haystack = [
        chapter.title,
        chapter.blurb,
        ...(chapter.keyPoints || []),
        ...(chapter.topics || []).map((t) => t.title + ' ' + (t.notes || '').replace(/<[^>]+>/g, ' ')),
      ]
        .join(' ')
        .toLowerCase()
      if (haystack.includes(q)) {
        results.push({
          subjectSlug: slug,
          subjectTitle: data.title,
          chapter,
        })
      }
    }
  }
  return results
}
