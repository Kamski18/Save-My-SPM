// Plain rules about where a page sits in the notebook. No DOM in here, so the
// tests can read it.

// Two addresses with the same key are the same page: only a filter, a tab or an
// anchor changed, so nothing should change over. Past papers is one route that shows a
// different page for each subject.
export function pageKey({ pathname, search = '' }) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path !== '/trials') return path
  return `${path}?${new URLSearchParams(search).get('subject') || ''}`
}

// Pages that open under a band in their subject's colour.
function hasBand(location) {
  return /^\/(subject\/|trials\/|trials\?.)/.test(pageKey(location))
}

// Whether something on the old page can grow into the new one: a card into the
// band of the page it opens, one band into another, or a band back into its card
// on the list it came from.
export function sharesPieces(from, to) {
  if (hasBand(to)) return true
  const [path, subject] = pageKey(from).split('?')
  const list = pageKey(to)
  if (list === '/home') return /^\/subject\/[^/]+$/.test(path)
  if (list === '/bookmarks') return /^\/subject\/[^/]+\/./.test(path)
  return list === '/trials?' && path === '/trials' && Boolean(subject)
}
