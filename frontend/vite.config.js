import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { renderNoteHtml, renderNoteMath } from './build/note-html.js'
import { writeChapterSlices } from './build/chapters.js'
import { SUBJECT_FILES } from './src/content/files.js'
import { SUBJECTS, formLabel } from './src/content/subjects.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const contentDir = join(__dirname, 'src', 'content')
const notesDir = join(contentDir, 'notes')

const catalogId = 'virtual:content-catalog'
const searchId = 'virtual:content-search'
const resolvedCatalogId = '\0' + catalogId
const resolvedSearchId = '\0' + searchId

function readContent(file) {
  return JSON.parse(readFileSync(join(contentDir, file), 'utf8'))
}

// Build a tiny metadata module. Pages, the ticker and the hero only need titles
// and counts, so they never pull the 1.2 MB of notes into the initial bundle.
function buildCatalog() {
  const catalog = {}
  for (const [slug, file] of Object.entries(SUBJECT_FILES)) {
    const data = readContent(file)
    const chapters = (data.chapters || []).map((chapter) => {
      const noteChars = (chapter.topics || []).reduce((total, topic) => {
        if (topic.notesFile) {
          try {
            return total + readFileSync(join(notesDir, topic.notesFile), 'utf8').length
          } catch {
            return total
          }
        }
        return total + (topic.notes?.length || 0)
      }, 0)
      const topicQuizCount = (chapter.topics || []).reduce(
        (total, topic) =>
          total +
          ['easy', 'medium', 'hard'].reduce(
            (sum, level) => sum + (topic.quiz?.[level]?.length || 0),
            0,
          ),
        0,
      )
      return {
        id: chapter.id,
        title: chapter.title,
        titleBm: chapter.titleBm || '',
        slug: chapter.slug,
        blurb: chapter.blurb || '',
        topicCount: chapter.topics?.length || 0,
        questionCount: chapter.questions?.length || 0,
        // Chapters without a chapter-wide question bank still have topic
        // quizzes; keep their count in the catalog so the header does not show
        // "0 questions" or shift when the chapter chunk arrives.
        topicQuizCount,
        flashcardCount: chapter.flashcards?.length || 0,
        // Computed at build time so the chapter header does not change height
        // (or shift) when note bodies finish loading later.
        readingMinutes: noteChars > 0 ? Math.max(2, Math.ceil(noteChars / 950)) : 0,
      }
    })
    catalog[slug] = {
      title: data.title,
      description: data.description || '',
      // Content language belongs to the subject, not the interface. Sejarah is
      // BM; the DLP subjects are English. The UI only renders a BM badge when
      // this is 'bm'.
      language: data.language === 'bm' ? 'bm' : 'en',
      chapters,
      chapterCount: chapters.length,
      questionCount: chapters.reduce((total, chapter) => total + chapter.questionCount, 0),
      // Used only when a subject has no chapter-wide question bank at all, so
      // Physics can show its real topic-quiz count without changing the 641
      // chapter-question site total.
      topicQuizCount: chapters.reduce((total, chapter) => total + chapter.topicQuizCount, 0),
      flashcardCount: chapters.reduce((total, chapter) => total + chapter.flashcardCount, 0),
    }
  }
  return `export const CATALOG = ${JSON.stringify(catalog)}`
}

// Search is deliberately its own lazy chunk. It contains only normalized text,
// not the nested content objects, so opening it never re-parses every note.
function buildSearchIndex() {
  const entries = []
  const plain = (value = '') =>
    value
      .replace(/<[^>]*>/g, ' ')
      .replace(/[#>*_`~[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()

  for (const [slug, file] of Object.entries(SUBJECT_FILES)) {
    const data = readContent(file)
    const meta = SUBJECTS.find((subject) => subject.slug === slug)
    const subjectTitle = meta
      ? `${meta.name.en || meta.name.bm} · ${formLabel(meta.form, 'en')}`
      : data.title
    for (const chapter of data.chapters || []) {
      const topicTitles = (chapter.topics || []).map((topic) => topic.title).join(' ')
      const topicText = (chapter.topics || [])
        .map((topic) => {
          let note = topic.notes || ''
          if (topic.notesFile) {
            try {
              note = readFileSync(join(notesDir, topic.notesFile), 'utf8').replace(/<[^>]*>/g, ' ')
            } catch {
              // A note file that has not been written yet must not break the
              // whole build; the chapter simply contributes no note text.
              note = ''
            }
          }
          // Index the opening of each note (where definitions live) instead of
          // the entire chapter. Keeps the lazy search chunk small on phones.
          return `${topic.title} ${note.slice(0, 800)}`
        })
        .join(' ')
      entries.push({
        s: slug,
        st: subjectTitle,
        id: chapter.id,
        t: chapter.title,
        sl: chapter.slug,
        // k = the words a student would actually type (subject, chapter and
        // topic titles). h adds the note text so ranking can prefer a title
        // match over a chapter that only mentions the word in passing.
        k: plain(`${subjectTitle} ${chapter.title} ${topicTitles}`),
        h: plain(`${subjectTitle} ${chapter.title} ${chapter.blurb || ''} ${topicText}`),
      })
    }
  }
  return `export const SEARCH_INDEX = ${JSON.stringify(entries)}`
}

// Chapter notes leave this plugin as pre-rendered HTML (see build/note-html.js).
// The few notes with a ```chart fence stay Markdown: EconChart is a React
// component that reads the fence, so MarkdownRenderer still handles them.
function noteSource() {
  return {
    name: 'note-source',
    enforce: 'pre',
    load(id) {
      const [file, query] = id.split('?')
      if (query !== 'note') return null
      const source = readFileSync(file, 'utf8').replace(/^\uFEFF/, '')
      return `export default ${JSON.stringify(renderNoteHtml(source) ?? renderNoteMath(source))}`
    },
  }
}

// Chapter pages read src/content/chapters/<subject>/<chapter>.json, one file
// per chapter, so a route never downloads the rest of its subject. The files
// are generated from the authored subject JSON below and are gitignored.
function chapterSlices() {
  const write = () => writeChapterSlices({ contentDir, subjects: SUBJECT_FILES })
  return {
    name: 'chapter-slices',
    // Runs for `vite build` and when the dev server starts.
    buildStart() {
      write()
    },
    configureServer(server) {
      // A content edit in dev must reach the slices before the page reloads.
      server.watcher.on('change', (file) => {
        if (file.endsWith('.json') && file.startsWith(contentDir) && !file.includes('chapters')) {
          write()
        }
      })
    },
  }
}

// Quiz, flashcard and written trial text lives in content JSON, not in note
// files, so it never passes through noteSource. Render its LaTeX here too;
// otherwise the cards and trial parts show the raw $...$ source.
function quizMath() {
  return {
    name: 'quiz-math',
    enforce: 'pre',
    transform(code, id) {
      // Matches both the authored subject files and the generated chapter slices
      // under src/content/chapters/<subject>/, which are what pages import.
      if (!/[\\/]content[\\/].*\.json$/.test(id) || !code.includes('$')) return null
      const data = JSON.parse(code)
      // The authored subject files wrap chapters in `chapters`; the generated
      // per-chapter slices, which are what pages actually import, are one bare
      // chapter object. And a chapter's practice questions sit in two places:
      // the flat `questions` list and each topic's `quiz[easy|medium|hard]`.
      const chapters = data.chapters || (data.topics || data.questions ? [data] : [])
      const questions = chapters.flatMap((chapter) => [
        ...(chapter.questions || []),
        ...(chapter.topics || []).flatMap((topic) => Object.values(topic.quiz || {}).flat()),
      ])
      const cards = chapters.flatMap((chapter) => chapter.flashcards || [])
      const fields = []
      const formulaGroups = Array.isArray(data.formulae) ? data.formulae : []
      for (const question of questions) {
        fields.push(question.q, question.a, question.stem)
        if (Array.isArray(question.choices)) fields.push(...question.choices)
        if (Array.isArray(question.parts)) {
          for (const part of question.parts) fields.push(part?.text)
        }
      }
      for (const group of formulaGroups) {
        if (Array.isArray(group.items)) fields.push(...group.items)
      }
      for (const card of cards) fields.push(card.front, card.back)
      // `$` is also a currency symbol. A parsed LaTeX field still carries its
      // backslash commands (`\rho`, `\times`, ...); "$250 ribu" does not.
      if (!fields.some((value) => typeof value === 'string' && value.includes('\\'))) {
        return null
      }

      let changed = false
      const render = (value) => {
        if (typeof value !== 'string' || !value.includes('$')) return value
        const output = renderNoteMath(value)
        if (output !== value) changed = true
        return output
      }
      for (const question of questions) {
        question.q = render(question.q)
        question.a = render(question.a)
        // Trial papers keep their wording in `stem` rather than `q`; render
        // leaves a question without one untouched.
        question.stem = render(question.stem)
        if (Array.isArray(question.choices)) question.choices = question.choices.map(render)
        if (Array.isArray(question.parts)) {
          question.parts = question.parts.map((part) =>
            part && typeof part.text === 'string' ? { ...part, text: render(part.text) } : part,
          )
        }
      }
      for (const group of formulaGroups) {
        if (Array.isArray(group.items)) group.items = group.items.map(render)
      }
      for (const card of cards) {
        card.front = render(card.front)
        card.back = render(card.back)
      }
      return changed ? JSON.stringify(data) : null
    },
  }
}

// Content is plain JSON/Markdown. These virtual modules are generated at build
// time so the same data never has to be duplicated by hand.
function contentModules() {
  return {
    name: 'content-modules',
    resolveId(id) {
      if (id === catalogId) return resolvedCatalogId
      if (id === searchId) return resolvedSearchId
      return null
    },
    load(id) {
      if (id === resolvedCatalogId) return buildCatalog()
      if (id === resolvedSearchId) return buildSearchIndex()
      return null
    },
    configureServer(server) {
      const invalidate = (file) => {
        if (!file.startsWith(contentDir)) return
        for (const id of [resolvedCatalogId, resolvedSearchId]) {
          const mod = server.moduleGraph.getModuleById(id)
          if (mod) server.moduleGraph.invalidateModule(mod)
        }
      }
      server.watcher.on('change', invalidate)
      server.watcher.on('add', invalidate)
      server.watcher.on('unlink', invalidate)
    },
  }
}

// The chapter route is a dynamic import, so its JS chunk normally starts only
// after the main bundle has parsed. That puts the chapter header (the LCP
// element on notes pages) behind two serial downloads. Inject a tiny route
// map into index.html so the browser can start the Chapter chunk, the subject
// JSON and the first note file while the main bundle is still loading.
function routePreload() {
  return {
    name: 'route-preload',
    enforce: 'post',
    writeBundle(options, bundle) {
      const htmlPath = join(options.dir, 'index.html')
      let html = ''
      try {
        html = readFileSync(htmlPath, 'utf8')
      } catch {
        return
      }
      if (!html.includes('<!--route-chunk-preload-->')) return

      const chunks = Object.values(bundle).filter((item) => item.type === 'chunk')
      const facade = (chunk) => (chunk.facadeModuleId || '').replace(/\\/g, '/')

      const chapter = chunks.find((chunk) => chunk.name === 'Chapter' && chunk.isDynamicEntry)
      if (!chapter) return

      const chapterFiles = [
        chapter,
        ...chapter.imports.map((file) => bundle[file]).filter(Boolean),
      ]
      const chapterHrefs = [
        ...new Set(
          chapterFiles
            .filter((chunk) => chunk && !chunk.isEntry && !facade(chunk).includes('src/main.jsx'))
            .map((chunk) => `/${chunk.fileName}`),
        ),
      ]

      const landing = chunks.find((chunk) => chunk.name === 'Landing' && chunk.isDynamicEntry)
      const landingHrefs = landing
        ? [
            ...new Set(
              [landing, ...landing.imports.map((file) => bundle[file]).filter(Boolean)]
                .filter(
                  (chunk) => chunk && !chunk.isEntry && !facade(chunk).includes('src/main.jsx'),
                )
                .map((chunk) => `/${chunk.fileName}`),
            ),
          ]
        : []

      // Every chapter route preloads the same Chapter chunk, so store the
      // hrefs once and identify the route shape at runtime instead of
      // repeating the list for each chapter.
      const routeData = { landing: landingHrefs, chapter: chapterHrefs }

      const script = `<script>(function(){try{var p=location.pathname.replace(/\\/+$/,"");var s=p.split("/");var k=s[1]==="subject"&&s.length===4?"chapter":s.length===1?"landing":"";var f=${JSON.stringify(routeData)}[k];if(!f)return;for(var i=0;i<f.length;i++){var l=document.createElement("link");l.rel="modulepreload";l.crossOrigin="anonymous";l.href=f[i];document.head.appendChild(l)}}catch(e){}})();</script>`

      writeFileSync(htmlPath, html.replace('<!--route-chunk-preload-->', script))
    },
  }
}

const katexFontsPath = join(__dirname, 'node_modules', 'katex', 'dist', 'fonts')
// Global user-level KaTeX fonts (outside the project folder)
const globalKatexFontsPath = join('C:', 'Users', 'User', 'node_modules', 'katex', 'dist', 'fonts')

export default defineConfig({
  plugins: [chapterSlices(), noteSource(), contentModules(), quizMath(), react(), routePreload()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
    fs: {
      allow: [
        // Allow Vite to serve files from the project root
        __dirname,
        // Allow KaTeX fonts (needed for math rendering) from project node_modules
        katexFontsPath,
        // Allow KaTeX fonts from global node_modules (outside project)
        globalKatexFontsPath,
      ],
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
})
