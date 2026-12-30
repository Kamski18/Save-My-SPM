// Content is loaded on demand, one chapter at a time. The build-time catalog
// (virtual:content-catalog) covers titles and counts for list pages, so the
// full notes never sit in the landing bundle.
import { SUBJECT_FILES } from '../content/files'
import { loadPart } from './route-preload'

// One file per chapter, generated at build time by build/chapters.js. Loading a
// chapter used to pull its whole subject (up to ~300 KB gzipped once the quiz
// LaTeX is inlined), which is most of what a chapter route downloaded.
const CHAPTER_JSON = import.meta.glob('../content/chapters/*/*.json', { import: 'default' })
const NOTE_FILES = import.meta.glob('../content/notes/**/*.md', {
  query: '?note',
  import: 'default',
})

const chapterCache = new Map()
const noteCache = new Map()

function chapterLoader(subjectSlug, chapterSlug) {
  if (!SUBJECT_FILES[subjectSlug]) return null
  return CHAPTER_JSON[`../content/chapters/${subjectSlug}/${chapterSlug}.json`] || null
}

function noteLoader(notesFile) {
  const suffix = `notes/${notesFile}`
  const key = Object.keys(NOTE_FILES).find((path) => path.split('?')[0].endsWith(suffix))
  return key ? NOTE_FILES[key] : null
}


// Notes are loaded per topic, not as one chapter-wide Promise.all. Previously
// opening a chapter waited for every Markdown file before the header and first
// topic could paint; on a phone that turned one small request into a waterfall.
// The chapter now renders as soon as its metadata arrives, and each topic pulls
// its own note when it approaches the viewport.
function loadNoteFile(notesFile) {
  if (!notesFile) return Promise.resolve('')
  if (noteCache.has(notesFile)) return noteCache.get(notesFile)

  const loader = noteLoader(notesFile)
  if (!loader) {
    console.warn(`[content] missing notes file: ${notesFile}`)
    return Promise.resolve('')
  }

  const promise = loadPart(loader)
  noteCache.set(notesFile, promise)
  promise.catch(() => {
    if (noteCache.get(notesFile) === promise) noteCache.delete(notesFile)
  })
  return promise
}

// `lang` picks which note body a topic resolves to: 'en' reads the English
// file, 'bm' reads the parallel Malay mirror (topic.notesFileBm) when the topic
// has one. Each language caches onto its own field — `notes` must stay the
// untouched English text, because the loading skeleton and hydration both
// measure against it. Topics without a Malay mirror always resolve to English.
export function loadTopicNotes(topic, lang = 'en') {
  if (!topic) return Promise.resolve('')
  if (lang === 'bm' && topic.notesFileBm) {
    if (typeof topic.notesBm === 'string') return Promise.resolve(topic.notesBm)
    return loadNoteFile(topic.notesFileBm).then((text) => {
      topic.notesBm = text
      return text
    })
  }
  if (typeof topic.notes === 'string') return Promise.resolve(topic.notes)
  if (!topic.notesFile) return Promise.resolve('')

  return loadNoteFile(topic.notesFile).then((text) => {
    topic.notes = text
    return text
  })
}

export function preloadTopicNotes(topic) {
  loadTopicNotes(topic).catch(() => {})
}

// Used by Print / PDF export, which needs every note body in the DOM. All
// requests share the same per-file cache, so a topic the reader already opened
// costs nothing extra.
export async function hydrateChapterNotes(chapter, lang = 'en') {
  if (!chapter?.topics?.length) return chapter
  await Promise.allSettled(chapter.topics.map((topic) => loadTopicNotes(topic, lang)))
  return chapter
}

export function loadChapter(subjectSlug, chapterSlug) {
  const key = `${subjectSlug}/${chapterSlug}`
  if (!chapterCache.has(key)) {
    const loader = chapterLoader(subjectSlug, chapterSlug)
    const promise = loader
      ? loader().then((chapter) => chapter || null)
      : Promise.resolve(null)
    chapterCache.set(key, promise)
    promise.catch(() => {
      if (chapterCache.get(key) === promise) chapterCache.delete(key)
    })
  }
  return chapterCache.get(key)
}

// Whether this build actually contains a chapter slice. The catalog ships titles
// from the authored files, while the slices are generated during the build; when
// the two drift (an older deployment, a stale dev server) the picker should skip
// the chapter instead of failing to load it.
export function hasChapter(subjectSlug, chapterSlug) {
  return Boolean(chapterLoader(subjectSlug, chapterSlug))
}

// Warm the chapter metadata on touch-down/hover. A failed prefetch is harmless:
// the real navigation will try again and show its normal loading state.
export function preloadChapter(subjectSlug, chapterSlug) {
  loadChapter(subjectSlug, chapterSlug).catch(() => {})
}
