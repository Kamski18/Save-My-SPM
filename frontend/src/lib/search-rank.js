// Pure ranking for the search index, kept apart from the virtual-module import
// so it can be tested without a build.

// A number has to be that number: "bab 2" is not chapter 12, nor topic 2.4.
function has(text, word) {
  if (!/\d$/.test(word)) return text.includes(word)
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) {
    if (!/[\d.]/.test(text[at - 1] || '') && !/^\.?\d/.test(text.slice(at + word.length))) return true
  }
  return false
}

export function rankEntries(entries, query) {
  const q = (query || '').trim().toLowerCase()
  if (!q) return []

  // Every word must appear somewhere: "composite functions" finds the chapter
  // even though no single string contains the whole phrase.
  const words = (q.match(/(?:bab|chapter)\s*\d+(?!\S)|\S+/g) || []).map((word) => word.replace(/^(bab|chapter)\s*(?=\d)/, '$1 '))
  const hasAll = (text) => words.every((word) => has(text, word))

  const hits = []
  for (const entry of entries) {
    const all = ` ${entry.k || ''} ${entry.h}`
    if (!hasAll(all)) continue
    const titles = [entry.t, entry.tb || ''].map((title) => title.toLowerCase())
    // Subject, chapter or topic title beats a chapter that only mentions the
    // word inside a note, so "functions" opens Additional Mathematics first.
    const rank = titles.some((title) => title.startsWith(q))
      ? 0
      : titles.some((title) => title.includes(q))
        ? 1
        : titles.some(hasAll)
          ? 2
          : hasAll(entry.k || '')
            ? 3
            : // A word that starts that way beats the same letters inside another.
              words.every((word) => all.includes(` ${word}`))
              ? 4
              : 5
    hits.push({ rank, entry })
  }

  // Stable sort keeps the build order inside each rank.
  return hits.sort((a, b) => a.rank - b.rank).map((hit) => hit.entry)
}
