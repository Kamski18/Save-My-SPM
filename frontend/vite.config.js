import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'fs'
import { createHash } from 'crypto'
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
        // The Malay names of the topics that can be practised, for the lists of
        // weak spots. Results are saved under the English name.
        quizTopicsBm: Object.fromEntries(
          (chapter.topics || []).filter((topic) => topic.quiz && topic.titleBm).map((topic) => [topic.id, topic.titleBm]),
        ),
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
  // The opening of a note, where the definitions are.
  const opening = (file, inline = '') => {
    let note = inline
    try {
      if (file) note = readFileSync(join(notesDir, file), 'utf8')
    } catch {
      // A note file that has not been written yet must not break the whole
      // build; the chapter simply contributes no note text.
    }
    return plain(note).slice(0, 900)
  }
  // Notes are matched word by word, so each word is kept once, without formulas.
  const words = (text, skip) => {
    const seen = new Set(skip.split(' '))
    return text
      .split(' ')
      .map((word) => word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
      .filter((word) => word.length > 1 && !/[\\{}$=|]/.test(word) && !seen.has(word) && seen.add(word))
      .join(' ')
  }

  for (const [slug, file] of Object.entries(SUBJECT_FILES)) {
    const data = readContent(file)
    const meta = SUBJECTS.find((subject) => subject.slug === slug)
    const subjectTitle = meta
      ? `${meta.name.en || meta.name.bm} · ${formLabel(meta.form, 'en')}`
      : data.title
    // Everything else a student may call it: "kimia tingkatan 4", "add maths".
    const alias = meta
      ? `${meta.name.bm} ${formLabel(meta.form, 'ms')} ${meta.name.en === 'Additional Mathematics' ? 'add maths addmaths' : ''}`
      : ''
    for (const chapter of data.chapters || []) {
      const topicTitles = (chapter.topics || [])
        .map((topic) => `${topic.id} ${topic.title} ${topic.titleBm || ''}`)
        .join(' ')
      // Both languages: "fotosintesis" and "photosynthesis" are the same chapter.
      const topicText = (chapter.topics || [])
        .map((topic) => `${opening(topic.notesFile, topic.notes)} ${topic.notesFileBm ? opening(topic.notesFileBm) : ''}`)
        .join(' ')
      const named = plain(`${subjectTitle} ${alias} bab ${chapter.id} chapter ${chapter.id} ${chapter.title} ${chapter.titleBm || ''} ${topicTitles}`)
      entries.push({
        s: slug,
        st: subjectTitle,
        id: chapter.id,
        t: chapter.title,
        tb: chapter.titleBm || '',
        sl: chapter.slug,
        // k = the words a student would actually type (subject, chapter and
        // topic titles). h holds the words found only in the notes, so ranking
        // can prefer a title over a chapter that mentions the word in passing.
        k: named,
        h: words(`${plain(chapter.blurb || '')} ${topicText}`, named),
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
      // `$` is also a currency symbol. LaTeX carries a backslash command
      // (`\rho`, `\times`, ...) or a script (`$10^{-9}$`, `$X^{B}$`); "$250 ribu"
      // has neither.
      const hasMath = (value) => typeof value === 'string' && (value.includes('\\') || /\$[^$]*[\^_]\{[^$]*\$/.test(value))
      if (!fields.some(hasMath)) {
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

// Every route is a dynamic import, so its JS chunk normally starts only after
// the main bundle has parsed. That puts the page behind two serial downloads.
// Inject a tiny route map into index.html so the browser can start the page's
// own files while the main bundle is still loading.
const ROUTE_PAGES = {
  '': 'Landing',
  home: 'Home',
  subject: 'Subject',
  chapter: 'Chapter',
  dashboard: 'Dashboard',
  tools: 'Dashboard',
  analysis: 'Analysis',
  trials: 'Trials',
  paper: 'TrialPaper',
  community: 'Community',
  account: 'Account',
}
// Pages that open with body copy, which is set in Inter.
const INTER_PAGES = ['Chapter', 'TrialPaper']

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
      // The hrefs are long and shared between pages, so each is written once.
      const files = []
      const at = (file) => (files.includes(file) ? files.indexOf(file) : files.push(file) - 1)
      const pages = {}
      for (const name of new Set(Object.values(ROUTE_PAGES))) {
        const page = chunks.find((chunk) => chunk.isDynamicEntry && chunk.facadeModuleId?.replace(/\\/g, '/').endsWith(`/src/pages/${name}.jsx`))
        if (!page) continue
        const found = new Set()
        const visit = (chunk) => {
          if (!chunk || chunk.type !== 'chunk' || chunk.isEntry || found.has(chunk.fileName)) return
          found.add(chunk.fileName)
          chunk.viteMetadata?.importedCss?.forEach((file) => found.add(file))
          chunk.imports.forEach((file) => visit(bundle[file]))
        }
        visit(page)
        pages[name] = [...found].map(at)
      }
      const data = JSON.stringify([ROUTE_PAGES, pages, files, INTER_PAGES])

      const script = `<script>(function(d){try{var s=location.pathname.replace(/\\/+$/,"").split("/").slice(1);var k=s[0]||"";if(k==="subject"&&s[2])k="chapter";if(k==="trials"&&s[1])k=s[2]==="paper"?"paper":"none";var n=d[0][k];function add(r,h,a,t){var l=document.createElement("link");l.rel=r;l.crossOrigin="anonymous";if(a)l.as=a;if(t)l.type=t;l.href=h;document.head.appendChild(l)}(d[1][n]||[]).forEach(function(i){var f="/"+d[2][i];/css$/.test(f)?add("preload",f,"style"):add("modulepreload",f)});if(d[3].indexOf(n)>=0)add("preload","/fonts/inter-latin-var.woff2","font","font/woff2")}catch(e){}})(${data});</script>`

      writeFileSync(htmlPath, html.replace('<!--route-chunk-preload-->', () => script))
    },
  }
}

// Tells the browser which scripts are the site's own, so that one slipped into the
// page by any other way does not run. The inline ones are named by their hash,
// worked out here because they change with every build. Must run last.
function contentPolicy(accounts) {
  return {
    name: 'content-policy',
    enforce: 'post',
    writeBundle(options) {
      const htmlPath = join(options.dir, 'index.html')
      let html = ''
      try {
        html = readFileSync(htmlPath, 'utf8')
      } catch {
        return
      }
      const inline = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
        ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
      )
      const api = accounts ? new URL(accounts).origin : ''
      const policy = [
        "default-src 'self'",
        `script-src 'self' ${inline.join(' ')}`,
        // KaTeX and React place things with style attributes.
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' data: blob: ${api}`,
        "font-src 'self' data:",
        `connect-src 'self' blob: data: ${api} ${api.replace(/^http/, 'ws')}`,
        "worker-src 'self' blob:",
        "object-src 'none'",
        "frame-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ]
        .map((rule) => rule.trim().replace(/ +/g, ' '))
        .join('; ')
      writeFileSync(htmlPath, html.replace(/<meta charset="UTF-8" \/>/i, (tag) => `${tag}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`))
    },
  }
}

const katexFontsPath = join(__dirname, 'node_modules', 'katex', 'dist', 'fonts')
// Global user-level KaTeX fonts (outside the project folder)
const globalKatexFontsPath = join('C:', 'Users', 'User', 'node_modules', 'katex', 'dist', 'fonts')

export default defineConfig(({ mode }) => ({
  plugins: [chapterSlices(), noteSource(), contentModules(), quizMath(), react(), routePreload(), contentPolicy(loadEnv(mode, __dirname, 'VITE_').VITE_SUPABASE_URL)],
  server: {
    // This computer only. `npm run dev:phone` opens it to the same Wi-Fi.
    host: 'localhost',
    port: 3000,
    strictPort: true,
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
  build: {
    rollupOptions: {
      output: {
        // Left alone, every icon two pages share becomes a request of its own:
        // the dashboard asked for 25 files of 300 bytes each.
        manualChunks: (id) => (id.includes('/lucide-react/dist/') ? 'icons' : undefined),
      },
    },
  },
  preview: {
    host: 'localhost',
    port: 3000,
  },
}))
