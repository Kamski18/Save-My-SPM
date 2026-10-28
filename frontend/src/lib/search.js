import { SEARCH_INDEX } from 'virtual:content-search'

// The index is a flat, normalized string per chapter. It is generated at build
// time and imported only when somebody actually searches.
export function searchAll(query) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return []

  const results = []
  for (const entry of SEARCH_INDEX) {
    if (!entry.h.includes(q)) continue
    results.push({
      subjectSlug: entry.s,
      subjectTitle: entry.st,
      chapter: { id: entry.id, title: entry.t, slug: entry.sl },
    })
  }
  return results
}
