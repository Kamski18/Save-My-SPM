// Central content registry. Add new subjects here when you create their JSON.
// To add a subject: 1) create /src/content/<slug>.json, 2) import it, 3) add to CONTENT map.
import sejarah from '../content/sejarah.json'
import sejarahT4 from '../content/sejarah-t4.json'


// Long notes live in their own Markdown files (src/content/notes/**), referenced
// from a topic by `notesFile` instead of a single escaped `notes` string, so the
// text is a real multi-line file that is easy to read, diff and edit. Vite
// inlines them at build time via `?raw`; there is no runtime fetch.
const NOTE_FILES = import.meta.glob('../content/notes/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

// Vite returns glob keys relative to this module ('../content/notes/x.md') but
// the exact prefix can differ, so match on the tail rather than the whole path.
function notesFor(notesFile) {
  const suffix = `notes/${notesFile}`
  const key = Object.keys(NOTE_FILES).find((k) => k.endsWith(suffix))
  return key ? NOTE_FILES[key] : null
}

// Turn every `notesFile` reference into the `notes` string the rest of the app
// already expects, so chapter views and search keep working untouched.
function withNotes(data) {
  for (const chapter of data.chapters || []) {
    for (const topic of chapter.topics || []) {
      if (!topic.notesFile) continue
      const text = notesFor(topic.notesFile)
      if (typeof text === 'string') {
        topic.notes = text
      } else {
        console.warn(`[content] missing notes file: ${topic.notesFile}`)
      }
    }
  }
  return data
}

export const CONTENT = {
  sejarah: withNotes(sejarah),
  'sejarah-t4': withNotes(sejarahT4),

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
