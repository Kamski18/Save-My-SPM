// Route chunks are lazy. Warm the chapter page on touch-down so the route
// module and its Markdown renderer are already in flight by the time the click
// lands, without putting them in the subject-list bundle.
let chapterPage

export function preloadChapterPage() {
  if (!chapterPage) chapterPage = import('../pages/Chapter')
  return chapterPage
}
