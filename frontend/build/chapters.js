// Chapter slices.
//
// Content is authored one JSON file per subject, but a chapter page only ever
// renders one chapter. Before this, opening "6.11 Qualitative analysis" also
// downloaded and parsed every other chapter of Chemistry, and because the LaTeX
// in quiz text is expanded to HTML at build time those files are big
// (physics.json becomes a 1.3 MB module). Slicing each subject into one file
// per chapter means a chapter route fetches only what it paints.
//
// The slicer runs from the Vite plugin in vite.config.js at build start and on
// every content edit in dev. Slices are generated from the authored JSON, so
// there is a single source of truth: never edit anything in src/content/chapters.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs'
import { join } from 'path'

/**
 * Rewrite src/content/chapters from the authored subject files.
 * Returns the number of files that actually changed.
 */
export function writeChapterSlices({ contentDir, subjects }) {
  const target = join(contentDir, 'chapters')
  const wanted = new Map()

  for (const [slug, file] of Object.entries(subjects)) {
    const data = JSON.parse(readFileSync(join(contentDir, file), 'utf8'))
    for (const chapter of data.chapters || []) {
      if (!chapter?.slug) continue
      mkdirSync(join(target, slug), { recursive: true })
      wanted.set(join(target, slug, `${chapter.slug}.json`), JSON.stringify(chapter))
    }
  }

  if (wanted.size === 0) {
    throw new Error('[chapter-slices] generated no chapter files — check SUBJECT_FILES')
  }

  let changed = 0
  for (const [path, json] of wanted) {
    let previous = null
    try {
      previous = readFileSync(path, 'utf8')
    } catch {
      // A new chapter: write it below.
    }
    // Skipping identical files matters in dev, where every write is a watcher
    // event and would otherwise trigger a reload for all 100+ slices.
    if (previous === json) continue
    writeFileSync(path, json)
    changed += 1
  }

  // Drop slices for chapters that no longer exist, so a rename cannot leave a
  // stale route chunk behind.
  for (const slug of readdirSync(target, { withFileTypes: true })) {
    if (!slug.isDirectory()) continue
    const dir = join(target, slug.name)
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry)
      if (wanted.has(path)) continue
      rmSync(path, { force: true })
      changed += 1
    }
  }

  return changed
}
