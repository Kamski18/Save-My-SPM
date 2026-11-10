// Pure ranking for the search index, kept apart from the virtual-module import
// so it can be tested without a build.
export function rankEntries(entries, query) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return []

  // Every word must appear somewhere: "composite functions" finds the chapter
  // even though no single string contains the whole phrase.
  const words = q.split(/\s+/)
  const hasAll = (text) => words.every((word) => text.includes(word))

  const hits = []
  for (const entry of entries) {
    if (!hasAll(entry.h)) continue
    const title = entry.t.toLowerCase()
    // Subject, chapter or topic title beats a chapter that only mentions the
    // word inside a note, so "functions" opens Additional Mathematics first.
    const rank = title.startsWith(q)
      ? 0
      : title.includes(q)
        ? 1
        : hasAll(title)
          ? 2
          : hasAll(entry.k || '')
            ? 3
            : 4
    hits.push({ rank, entry })
  }

  // Stable sort keeps the build order inside each rank.
  return hits.sort((a, b) => a.rank - b.rank).map((hit) => hit.entry)
}
