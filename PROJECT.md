# Save My SPM

Save My SPM is a static revision site for Malaysian SPM students. This document explains the
system end to end: data flow, every module, the traps, and the current state of the content.
Facts were read out of the source on 2026-12-20 at commit `88a15f4`.

Author-facing workflow (routes, Markdown syntax, trials, deploy) is in `README.md`. Its
headline counts match the table in section 2.

---

## 1. What the thing is

A **static** React SPA of Malaysian SPM (KSSM Form 4/5) revision material: chapter notes,
practice questions, flashcards, trial papers and topical trial study. All content — notes as
Markdown, banks as JSON, diagrams as SVG — is versioned in the repo and baked in at build
time. Anything "saved" (bookmarks, highlights, theme, trial drafts) lives in
`localStorage`, and is copied to the account when the reader is signed in.

Optional accounts were added on 2026-11-16 and are **off unless configured**: username +
password or Google sign-in via Supabase (a Google account gets a random `player…` handle it
can rename on `/account`), giving mark targets per set (set on a clock-face dial), a gauge and a
dot plot of every topic on `/analysis` (questions answered across, accuracy up, tap a dot for the
marks behind it), challenges between two readers (started from a result screen or
built on `/challenges` out of a practice chapter, a trial Paper 1 or a community paper; correct
answers win, and the challenger can let the faster player take a tie) and community papers of any
number of Paper 1 and Paper 2 questions. Every trial Paper 1 question and every community question
carries a **community explanation thread** (`community_explanations` + `explanation_votes`): readers
post an explanation under their username, upvote or downvote the useful ones, and `/community`
ranks them on a leaderboard built from the `community_leaderboard` view. Any question or
explanation can be saved from the thread and read later on `/bookmarks` (device-local,
`sms-saves`). With no
`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in `frontend/.env` the site builds and browses
exactly as before and those four pages say they are not configured. Schema and one-off setup
live in `supabase/schema.sql`; the client lives in `src/lib/account.js`, with scoring in
`src/lib/scoring.js`.

The interface comes in **English and Bahasa Melayu**, switched from the EN/BM pill in the
header (saved in `localStorage sms-lang`; first visit follows the browser language). Strings
live in `src/locales/<code>.js` (English `en.js` is the source of truth; anything missing in
another language falls back to English) and are read with `const { t, lang } = useT()` from
`src/lib/i18n.js`, e.g. `t('chapterCount', { n: 3 })`. To add a language: copy `en.js` to
`<code>.js`, translate the values, import it in `i18n.js` and add a row to `LANGUAGES`; the
switcher turns into a dropdown past three languages. `i18n.test.js` checks every language
has the English keys and the same `{placeholders}`. The interface code for Malay is `ms`;
subject data stores Malay under `bm`, so use `localized(subject.name, lang)` for those fields.

Content language is still a property of each *subject* (`language: "bm"` shows a `BM` badge).
In Malay, chapters that have Malay note files open on them by default.

The landing page shows the subjects as an animated **bookshelf** (`components/bookshelf/`):
one book per subject name, linking to its newest form. Clicking a book plays a pull-out
animation, then navigates; every book is a real link, so keyboard and middle-click still
work. `/home` stays the form-tab browser.

### If you only remember five things

1. **Two content layers.** `src/content/*.json` = structure + question/flashcard banks.
   `src/content/notes/**/*.md` = the note bodies, one file per topic, loaded lazily.
2. **Two build-time transforms.** Vite plugins pre-render LaTeX to HTML and generate a
   tiny catalogue + search index as *virtual modules*, so the runtime never parses
   KaTeX or walks the note tree up front.
3. **The chapter page is the hard part.** It renders the header from the catalogue
   immediately, then parses each topic's Markdown only when it nears the viewport.
4. **Notes are not plain Markdown.** Seven `\command{…}` callout macros, image sizing
   suffixes (`=0.55x`), roman lists and `tree`/`chart` fences are all processed before
   the renderer sees them.
5. **Nothing here has a server except the optional account layer.** Every feature is
   build-time generation or `localStorage` + `window.print()`; accounts (see §1a) are the one
   thing that talks to the network.

---

## 2. The numbers that are true today

| Metric                             | Value                                                 |
| ---------------------------------- | ----------------------------------------------------- |
| Subjects                           | 19 active (Forms 4 and 5)                             |
| Chapters                           | 169                                                   |
| Topics                             | 535                                                   |
| Chapter question bank              | 3,262                                                 |
| Topic-quiz questions               | 310                                                   |
| Flashcards                         | 1,956                                                 |
| Note files                         | 536 Markdown (+ the notes vault `README.md`)          |
| Malay mirror notes (`bm/` folders) | 276 files                                             |
| Trial papers                       | 99 trials across 10 subjects                          |
| Topical study sets                 | 56 topics, 1,318 questions                            |
| Files in `public/images`           | 718 (642 at the root, 30 in `physics/`, 46 in `science-t5/`) |
| `dist/` after a build              | large (images dominate; ≈ 56 MB in November)          |

| slug | file | form | lang | ch | topics | ch. Q | quiz Q | cards | BM wired |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `sejarah` | `sejarah.json` | 5 | bm | 10 | 50 | 122 | 0 | 306 | – |
| `sejarah-t4` | `sejarah-t4.json` | 4 | bm | 10 | 53 | 102 | 0 | 284 | – |
| `physics` | `physics.json` | 5 | en | 7 | 25 | 210 | 33 | 110 | **all 25** |
| `physics-t4` | `physics-t4.json` | 4 | en | 6 | 30 | 180 | 0 | 62 | **all 30** |
| `chemistry` | `chemistry-form-5.json` | 5 | en | 5 | 22 | 194 | 0 | 181 | **all 22** |
| `chemistry-t4` | `chemistry-form-4.json` | 4 | en | 8 | 44 | 223 | 0 | 297 | **all 44** |
| `mathematics` | `math_form5.json` | 5 | en | 8 | 24 | 240 | 72 | 54 | – |
| `mathematics-t4` | `math_form4.json` | 4 | en | 10 | 29 | 302 | 56 | 59 | – |
| `add-math` | `addmath_form5.json` | 5 | en | 8 | 29 | 120 | 116 | 48 | **all 29** |
| `add-math-t4` | `addmath_form4.json` | 4 | en | 4 | 8 | 124 | 15 | 22 | **all 8** |
| `sains-t4` | `sains-form-4.json` | 4 | en | 5 | 20 | 150 | 0 | 120 | **all 20** |
| `biology-t4` | `biology-form-4.json` | 4 | en | 15 | 71 | 450 | 0 | 150 | **all 71** |
| `biology` | `biology-form-5.json` | 5 | en | 13 | 42 | 390 | 0 | 130 | – |
| `science` | `science-form-5.json` | 5 | en | 9 | 27 | 270 | 0 | 92 | **all 27** |
| `pendidikan-islam` | `pendidikan_islam.json` | 5 | bm | 21 | 21 | 0 | 0 | 0 | – |
| `pendidikan-moral` | `pendidikan-moral.json` | 5 | bm | 12 | 12 | 0 | 0 | 0 | – |
| `pendidikan-moral-t4` | `pendidikan-moral-t4.json` | 4 | bm | 12 | 12 | 0 | 0 | 0 | – |
| `ekonomi` | `ekonomi.json` | 5 | bm | 2 | 7 | 63 | 6 | 16 | – |
| `ekonomi-t4` | `ekonomi-t4.json` | 4 | bm | 4 | 9 | 122 | 12 | 25 | – |

Note the sloppy `language` values in the JSON (`"eng"`, `"en"`, missing) — the catalogue
normalises with `data.language === 'bm' ? 'bm' : 'en'`, so anything not `bm` is English.

---

## 3. Repo map

```text
Save-My-SPM/
├── .obsidian/                  ← this vault (repo root is the vault)
├── README.md                   ← author docs (routes, syntax, trials, deploy)
├── PROJECT.md                  ← this file
├── SETUP.md                    ← local-only setup notes (gitignored)
├── reference-notes/            ← source notes the content was written from
├── verify_chapter.py           ← content QA for one chapter
└── frontend/
    ├── index.html              ← theme boot script, font preloads, route-preload marker
    ├── vite.config.js           ← ALL the build magic (6 plugins, 356 lines)
    ├── vercel.json             ← SPA rewrite + cache headers + build settings
    ├── package.json            ← scripts: dev/build/preview/test
    ├── scripts/                ← Python image pipeline
    │   ├── optimize-images.py  ← PNG→WebP, rewrites refs, writes image-dimensions.json
    │   └── responsive-images.py← adds the `-1000.webp` siblings for srcset
    ├── tools/
    │   ├── gen-physics-svgs.mjs ← font-outline SVG diagram generator
    │   ├── gen-chemistry-svgs.mjs
    │   ├── gen-biology-svgs.mjs
    │   ├── gen-addmath-svgs.mjs
    │   ├── mhchem-notes.mjs    ← one-off: rewrite chemistry notes to \ce{…}
    │   ├── mhchem-explanations.mjs
    │   ├── apply-mcq.mjs       ← one-off: convert old-style questions to MCQ
    │   ├── _mcq/               ← data for that conversion
    │   └── fonts/              ← Latin Modern OTFs used by the SVG generator
    ├── public/
    │   ├── images/             ← 718 files (root + physics/ + science-t5/), served at /images/*
    │   ├── fonts/              ← Fraunces + Plus Jakarta Sans (self-hosted variable)
    │   ├── favicon.png
    │   └── apple-touch-icon.png
    └── src/
        ├── main.jsx            ← ReactDOM root + BrowserRouter + index.css
        ├── App.jsx             ← shell: Lenis, GSAP scroll sync, routes, redirects
        ├── index.css           ← ~2.2k lines: tokens, prose, callouts, print, cursor
        ├── pages/              ← one file per route (all lazy)
        ├── locales/            ← en.js, ms.js interface strings
        ├── components/         ← notes/quiz/UI; bookshelf/, community/, trials/ and ui/ subfolders
        ├── lib/                ← content loading, markdown pipeline, search, storage…
        ├── content/            ← see §4
        └── image-dimensions.json ← generated manifest (dimensions + srcset)
```

---

## 4. Content model

### 4.1 Registries

- `src/content/subjects.js` — `FORMS` (form 1–5, only 4 and 5 `active`) and `SUBJECTS`:
  slug, bilingual `name`, `code` (`SEJ`), lucide `icon`, `form`, `dlp`, `active`,
  `accent` (gradient), `cover` (remote Pexels URL), bilingual `blurb`.
- `src/content/files.js` — `SUBJECT_FILES: { slug → json filename }`. The **only** place
  that maps a public slug to its data file; the build plugins and the runtime loader
  both import it. Add a subject = add to both files or it silently does not exist.

### 4.2 Subject JSON shape

```jsonc
{
  "title": "Physics",
  "description": "…",
  "language": "en",              // "bm" ⇒ BM badge; anything else ⇒ English
  "chapters": [
    {
      "id": 1,                   // display order / number
      "slug": "bab-1-daya-dan-gerakan-ii",
      "title": "…",
      "blurb": "…",
      "topics": [
        { "id": "1.1", "title": "Resultant Force",
          "notesFile": "physics/1.1-resultant-force.md",
          "notesFileBm": "physics/bm/1.1-daya-paduan.md",   // optional mirror
          "quiz": { "easy": [ {"q":"…","choices":["…"],"answer":0} ], "medium": [], "hard": [] } }
      ],
      "questions": [ {"q":"…","choices":["…"],"answer":0,"difficulty":"medium","a":"…"} ],
      "flashcards": [ {"front":"…","back":"…"} ]
    }
  ]
}
```

- `questions` is **chapter-wide** and may be MCQ (`choices` + 0-based `answer`) or
  open-response (`q` + `a`, no `choices`). Old open questions still work.
- `flashcards` are `front`/`back`; both may be Markdown/LaTeX.
- `quiz` lives on the topic, per difficulty. Empty difficulty levels render disabled.
- Both `q`, `a`, choices, `front`, `back` are run through the LaTeX pre-renderer at
  build time (see §6.3).

### 4.3 Note files

One file per topic under `src/content/notes/<subjectDir>/`. Folder names do not exactly
match slugs (`math`, `math-f4`, `addmath-f4`, `chemistry`, `chemistry-t4`), because
`notesFile` is an explicit path — the folder is just organisation.

Conventions that matter:

- **Never start a file with `#`** — the page prints the topic title already.
- Section headings are `## 1.1.1 …`, sub-sections `### …`.
- Malay mirrors live in a `bm/` subfolder beside the English files (physics, addmath,
  chemistry partially).
- **Renaming a file is a breaking change**: the JSON points at the path. A rename means
  the site quietly shows an empty topic (`[content] missing notes file` in console).

### 4.4 Bilingual mechanics

`notesFileBm` on a topic is the whole feature. `Chapter.jsx` computes
`hasBmNotes = topics.some(t => t.notesFileBm)` and only then shows the English /
Bahasa Melayu switch; `lib/content.js` returns `topic.notesBm` for `lang === 'bm'`.
Current wiring: physics (25/25) and addmath (8/8). Chemistry Form 5 has 9 translated
files on disk that **no JSON references yet** — wiring them is a left-over task.

---

## 5. Runtime architecture

### 5.1 Boot

`index.html` does two things before any JS: an inline script sets `html.dark` from
`localStorage.sms-theme` (falling back to `prefers-color-scheme`) so there is no flash of
the wrong theme, and it preloads the two self-hosted variable fonts. A marker comment
`<!--route-chunk-preload-->` is where the build injects the route preload script (§6.5).

`main.jsx` → `ReactDOM.createRoot` + `<BrowserRouter>` + `App`.

### 5.2 App shell (`App.jsx`)

- **`ReactLenis`** root, `autoRaf: false`, `lerp 0.095`, `wheelMultiplier 0.9`,
  `respectReducedMotion`, `stopInertiaOnNavigate`.
- **`ScrollSync`** puts Lenis on GSAP's ticker (`gsap.ticker.add(t => lenis.raf(t*1000))`)
  and calls `ScrollTrigger.update()` on every Lenis scroll, with `lagSmoothing(0)`.
  One clock for both, or pinned reveals lag behind the page.
- **`ScrollToTop`** resets scroll per route (and honours `#hash`), temporarily disabling
  `scroll-behavior: smooth` so the jump is instant, not animated.
- **`AdaptiveCursor`** custom dot/ring cursor, only for fine pointers and only when the
  user has not asked for reduced motion.
- **`Navbar`** (reading-progress rule written straight to the DOM, search entry, theme
  toggle) and **`Footer`** are outside the route `Suspense`.
- **`RENAMED`** maps four old KSSM-era Sejarah chapter slugs to the current ones and
  redirects instead of 404ing.

### 5.3 Routes (all `lazy()`)

| Route | Page | Notes |
| --- | --- | --- |
| `/` | `Landing` | hero search, catalogue preview, subject index, GSAP intro |
| `/home` | `Home` | form tabs → subject grid from the catalogue |
| `/subject/:subjectSlug` | `Subject` | chapter list, form tabs link to sibling subject |
| `/subject/:subjectSlug/:chapterSlug` | `Chapter` | the big one (§7) |
| `/bookmarks` | `Bookmarks` | `sms-bookmarks` |
| `/trials` | `Trials` | archive grouped by subject → year → place |
| `/trials/:trialId` | `Trial` | cover + paper cards + topical index |
| `/trials/:trialId/paper/:paperId` | `TrialPaper` | MCQ or cloze runner |
| `/trials/topical/:topicId` | `TopicalTopic` | answer-first practice across trials |
| `/account` | `Account` | sign-in, handle, avatar |
| `/analysis` | `Analysis` | mark targets, gauge and dot plot per topic |
| `/tools` | `Tools` | pomodoro timer and exam countdown (stored in this browser) |
| `/challenges` | `Challenges` | challenges between two readers |
| `/community` | `Community` | community papers, explanation threads, leaderboard |
| `/admin` | `Admin` | `AdminRoute`, gated |

Fallback while a chunk loads is `RouteLoading` (skeleton, `aria-busy`); unknown routes
render `NotFound`.

### 5.4 Data flow at a glance

```mermaid
flowchart TD
  A[content/*.json] -->|build| B[virtual:content-catalog]
  A -->|build| C[virtual:content-search]
  A -->|quizMath plugin| D[pre-rendered $...$ in banks]
  E[content/notes/**.md] -->|noteSource plugin| F[HTML with KaTeX baked in]
  B --> G[pages: counts, titles, reading time]
  C --> H[lib/search.js lazy chunk]
  F --> I[lib/content.js topic loader]
  D --> J[quiz + flashcard components]
  I --> K[Markdown → preprocessMarkdown → react-markdown]
  J --> L[localStorage: bookmarks/theme/trials]
  K --> M[print-to-PDF via window.print]
```

---

## 6. The build pipeline (`vite.config.js`)

Six plugins, in order: `chapterSlices`, `noteSource`, `contentModules`, `quizMath`, `react`,
`routePreload`. Everything expensive happens **once, at build time**.

### 6.0 `chapterSlices` — one JSON per chapter

Runs on `buildStart` (and on a JSON change in dev). It splits every subject JSON into
one file per chapter under `src/content/chapters/<subject>/`, which is what the pages
actually import. The subject JSON files stay the authored source; the slices are
generated — do not hand-edit them.

### 6.1 `noteSource` — LaTeX → HTML for notes

Handles every `id?note` import (that is what `import.meta.glob(..., { query: '?note' })`
requests). `renderNoteSource(source)`:

1. `normalizeMarkdown()` from `lib/markdown-processing.js` (blank-line spacer for `\n{3,}`,
   single-line `$$…$$` promoted to `aligned`/`gathered` environments).
2. Parse with `unified + remarkParse + remarkMath`, collect `inlineMath`/`math` nodes.
3. `katex.renderToString(..., { throwOnError: false, strict: false, macros: { '\\frac': '\\dfrac' } })`.
4. Patch the KaTeX output for the Markdown pipeline: collapse newlines (a newline inside
   a GFM table row would end the table) and encode `_` as `&#95;` (MathML annotations
   would otherwise be read as emphasis).
5. Splice the HTML back in, re-adding a leading blank line for display math but never
   eating the whitespace after it (would swallow the next block).
6. Return `export default "<the html>"`.

Consequence: **KaTeX never runs in the browser** for note content. A typo renders as red
KaTeX output (because `throwOnError: false`), never as an exception. `mhchem` is imported
at the top of `vite.config.js` so `\ce{…}` works for chemistry.

### 6.2 `contentModules` — the virtual modules

- `virtual:content-catalog` → `CATALOG` object; per subject: `title`, `description`,
  normalised `language`, and per chapter `id/title/slug/blurb/topicCount/questionCount/
  topicQuizCount/flashcardCount/readingMinutes` (`max(2, ceil(noteChars/950))`), plus
  rollup totals. This is why a chapter header can paint before any note is fetched.
- `virtual:content-search` → `SEARCH_INDEX`: one flat lowercase string per chapter made
  of chapter title + blurb + each topic's title + **first 800 characters** of its note.
- In dev, a watcher invalidates both modules when anything under `src/content` changes.

### 6.3 `quizMath` — LaTeX inside JSON banks

Transforms `src/content/*.json`: pre-renders `$…$` inside `questions[].q`, `.a`,
`choices[]`, `flashcards[].front/.back`. It only fires when at least one field contains
a backslash — otherwise `"$250 ribu"` (a currency) would be treated as maths.

### 6.4 `react` — the normal React plugin.

### 6.5 `routePreload` — beat the lazy-chunk waterfall

After the bundle is written, it finds the `Chapter` chunk and injects an inline script
into `dist/index.html` that `modulepreload`s the Chapter chunk **and** its imports for
`/subject/<slug>/<chapter>` paths (Landing's chunk for `/`). Result: the LCP element on
a notes page is not waiting for main bundle → route chunk → JSON.

### 6.6 Dev server

`host localhost` (`npm run dev:phone` opens it to the Wi-Fi), `port 3000`, **`strictPort: true`** (a second dev server fails instead of
silently moving to 3001), `allowedHosts: true`, and `fs.allow` extended with the KaTeX
font directories — including a hard-coded `C:/Users/User/node_modules/katex/dist/fonts`
path, which is machine-specific and the first thing to check if fonts 403 on another box.

---

## 7. The chapter page (`pages/Chapter.jsx`, ~1000 lines)

The most intricate file in the app. Its shape:

1. **Header from the catalogue.** Title, blurb, topic/question/flashcard counts and
   reading time render immediately from `virtual:content-catalog`; only the body waits
   for the chunk. This keeps layout stable (no shift when notes arrive).
2. **Tabs** — Notes / Practice / Flashcards. A tab is mounted the first time it is
   opened and then **kept mounted** (`mountedTabs`); returning to Notes used to
   re-parse the whole chapter in one blocking pass. Practice and flashcards are separate
   lazy chunks so the notes bundle stays small.
3. **Lazy topics.** Each topic section has an `IntersectionObserver`. A topic parses its
   Markdown only when it is about to enter the viewport; topics *above* the viewport do
   not count as visible (otherwise a restored deep scroll parses everything at once).
   A placeholder with estimated height reserves space so the observer is not fooled.
   Long bodies render as a React transition so the header stays responsive.
4. **Language switch** — only when `hasBmNotes`. Switching drops the held text so the
   other language's file is fetched.
5. **Outline / drawer** — desktop sidebar and a mobile sheet (closes on Escape, locks
   background scroll). The observer keeps `activeTopicId` in sync; the Practice tab opens
   on that topic.
6. **PDF export.** `DownloadPdfMenu` → `printNotes(mode)`:
   switch to Notes, `hydrateChapterNotes(chapter, lang)` (loads *every* note via
   `Promise.allSettled`), `renderAll` forces the print-only container, then
   `lib/print.js` flips images to `loading="eager"`, waits for `complete` (5 s cap per
   image, never `decode()`), applies the theme classes, `window.print()`, restores.
   Light is the default one-click action; dark is opt-in from the caret.
7. **Scroll behaviour** — switching tabs scrolls relative to the content shell, not the
   sticky bar (a stuck bar reports viewport coordinates).
8. **Reader annotations** (`components/NoteActions.jsx` + `lib/annotations.js`). One
   instance sits inside each topic body. Selecting text — long-press on a phone, drag on
   desktop — opens a toolbar with three highlighter tints, Bookmark and Remove.
   - Highlights live in `localStorage sms-highlights` as
     `{subject, chapter, topic, text, occurrence, color, id}`. The anchor is the **text
     plus its Nth occurrence**, not a DOM range, so it re-anchors after a reload; the id
     is derived from the same fields, so re-highlighting a range recolours it.
     `applyHighlights()` unwraps and re-wraps `mark[data-hl]` whenever the body's text
     changes (a `MutationObserver` on `textContent.length` catches the lazy Markdown
     arriving; wrapping never changes the text, so it cannot loop).
   - Signed in, `lib/study.js` mirrors all three lists to one `study_state` row per
     account: a write pushes the whole list, and a sign-in **merges** browser and server
     (union by id; newest `at` wins for a reading position) before pushing, so nothing is
     ever overwritten. Signed out it is a no-op and everything still works locally.
   - Bookmark writes `sms-reading-position` (one entry per `subject/chapter`) and also
     adds the chapter to Saved chapters, so the spot is findable from `/bookmarks`.
     Saved-chapter cards show `Continue reading · <topic>` via `ChapterCard`'s `resume`
     prop.
   - The chapter header then shows **Continue reading**; `scrollToPosition()` scrolls to
     the topic, polls ~200 ms for the saved sentence (the body only parses near the
     viewport), then drops a blue `.resume-flash` box on it. The box is positioned in
     **document** coordinates so it rides along with the smooth scroll, and removes
     itself after 2.6 s.
   - On `(pointer: coarse)` the toolbar is a bar pinned to the bottom of the screen.
     Chrome Android's Copy / Select all popup is native UI that always paints on top, so
     the space above the selection is unusable; the bottom bar also ignores scroll.
   - The note body is keyed by language, so an EN/BM switch remounts it instead of React
     diffing a tree that contains reader `<mark>`s.

---

## 8. Notes rendering chain

```text
raw .md ──(vite noteSource: LaTeX→HTML)──► string
   ──(MarkdownBasic: preprocessMarkdown)──► HTML + Markdown mix
      ──(MarkdownRenderer: react-markdown + remark-gfm + rehype-raw)──► DOM
```

- `Markdown.jsx` is a memoised pass-through (`memo` so tab re-renders do not re-parse).
- `MarkdownBasic.jsx` runs `preprocessMarkdown()` in `useMemo` and imports KaTeX's CSS
  (so KaTeX CSS/fonts only load for pages that render notes).
- `MarkdownRenderer.jsx` supplies the custom renderers: `tree`/`chart` fences, table
  scroll wrapper (not `data-lenis-prevent` — it only overflows horizontally), and images
  with intrinsic dimensions + `srcSet`.

### 8.1 `preprocessMarkdown()` — order matters

`normalizeMarkdown` → `preprocessImageSizes` → `preprocessCustomCommands` →
`preprocessRomanLists`.

| Step | What it does |
| --- | --- |
| `normalizeMarkdown` | 3+ blank lines → `&nbsp;` spacer; multi-line `$$…$$` joined into `aligned` (contains `&`) or `gathered`; trailing `\\` cleaned |
| `preprocessImageSizes` | `![alt](src =2x / =0.5x / =400x / =x400 / =400x300 / =@x1,y1,x2,y2)` → `<img style>` or an inline `<svg class="md-crop-svg">` |
| `preprocessCustomCommands` | `\definition \center \note \important \tip \warning \info` → `<div class="md-…" data-md-content="…">` with brace counting and inner-first processing (nesting works) |
| `preprocessRomanLists` | `(i)`, `(ii)`… at line start → `- <span class="roman-marker">(ii)</span>` |

Two details that bite: the callout `<div>` has an **empty body** (source stashed in
`data-md-content`, re-parsed by the renderer) because a blank line inside raw HTML would
end the block; and crop mode assumes a **612 × 792** source canvas (scanned Letter pages).

### 8.2 Images

`image-dimensions.json` (generated) gives each image `{ w, h, s?, sw? }`. The renderer
emits `width`/`height` (kills CLS), an `aspect-ratio` fallback, and — when a `-1000.webp`
sibling exists — `srcSet="small 1000w, full Ww"` with `sizes="(max-width:768px) calc(100vw - 32px), 768px"`.
Explicitly sized images in Markdown keep their authored size.

### 8.3 Note diagrams

- ` ```tree ` fence → `lib/tree-diagram.js` `parseTree()` (indent-depth, bullets ignored)
  → `TreeDiagram` component.
- ` ```chart ` fence → body is a key in `CHART_SPECS` (`lib/econ-charts.js`, 590 lines,
  demand/supply/market/cost figures) → `EconChart` renders inline SVG using
  `currentColor` so it follows the theme and prints sharp. **An unknown key renders
  nothing at all** — no error, no placeholder.
- `\center{…}` wraps figure captions above images (e.g. `\center{**Pressure and depth**}`).

---

## 9. Practice, flashcards, quizzes

- **`ChapterQuestions`** practises the chapter bank one question at a time; a difficulty
  picker appears only when some questions are tagged `easy|medium|hard`; sets with no
  questions render disabled; after the last answer the button becomes "View result".
- **`TopicQuiz`** practises `topic.quiz[level]`, follows the topic currently in view,
  falls back to a level that has questions, and shows `QuizResults` at the end.
- **`QuizResults`** — shared score card + per-question review, with banded verdict copy.
  It avoids repeating the answer as "explanation" when `a` *is* the correct option text.
- **`lib/quiz-choices.js`** — the interesting one. The banks were authored with the
  correct answer first far too often (Economics 100 %, Add Maths 96 %), so options are
  reordered from a **balanced bag**: each set uses A–D evenly, never the same correct
  letter twice in a row (a mixed-length question steps one slot to preserve that), and
  the seed is the question key + the set, so order is stable while answering and in the
  review. Deterministic shuffling is `lib/shuffle.js` (FNV-1a seed + mulberry32 PRNG).
- **`Flashcard`** — 3D flip card (`index.css` `.flip-card`), theme-aware colours;
  `FloatingPanel` is the portal-based shell used for results overlays (closes on outside
  click/Escape, and clicks inside the portal count as inside).
- **`useCalloutReveal`** — GSAP reveals for `\info{}`/`\definition{}` boxes when they
  scroll into view. It reads computed colours, strips the hidden state without painting,
  then animates the border draw + text rise; the animating class is removed afterwards
  and a print safety net keeps boxes visible on paper.

---

## 10. Search

Built at build time, shipped as its own lazy chunk:

- Index = one entry per chapter: `{ s: subjectSlug, st: subjectLabel, id, t: title,
  sl: chapterSlug, h: normalised haystack }`.
- Haystack strips HTML, punctuation and lowercases; it contains the chapter title, blurb,
  topic titles and the first 800 characters of each note (definitions live there).
- `preloadSearch()` on focus; typing debounces 120 ms; the caller caps results (`6` in
  both the navbar and the landing hero). `lib/search-rank.js` ranks results: a query word
  in the chapter title or a topic title scores higher than one only in the notes, and a
  multi-word query needs every word to appear. `search-rank.test.js` covers the order.

---

## 11. Trial papers & topical study

- Registry `src/content/trials/index.js`: `TRIALS` (99 entries today across Sejarah,
  Biologi, Prinsip Perakaunan, Fizik, Matematik, Perniagaan, Geografi, Sains, Kimia and
  Bahasa Inggeris; years 2021–2026; the converted backlog lives in
  `content/trials/backlog.js`, generated), metadata per paper (`kind: 'mcq' | 'cloze'`,
  duration, marks, count), `groupTrials()` for the archive (subject → year → place),
  `getTrial`, `getTrialPaper`, and **`LOADERS`** — `dynamic import()` of
  `<trial>.paper1.json` / `.paper2.json`, so a paper's JSON is only downloaded when opened.
  Paper runners now also have a timer, progress labels and written answers for Paper 2.
- **Paper 1** (MCQ): `{ n, stem, choices[], answer, a }`, marked at the end.
- **Paper 2** (cloze): sections → questions → parts `{ id, label, prompt, marks, text,
  answers[], bank[], scheme[], schemeNote }` where `text` contains `{{1}}`, `{{2}}` …
  Each marker is one blank and one mark; `bank` is the word bank shown to the student.
  **Hard mode** (toggle above Section A, saved in the draft) hides the bank and turns
  every blank into a text input; typing is marked against `answers` through
  `normalizeAnswer`, so case and extra spacing are ignored.
- **Components** (`components/trials/`): `mcq-paper`, `cloze-paper`, `cloze-part`
  (keeps the active blank in view when a tap advances), `finish-dialog` (only appears
  when something is unanswered), `trial-cover` (typographic exam plate, theme-aware),
  `trial-summary`, `topical-index`, `topical-study`.
- **Topical layer** `content/trials/topics.js`: each topic lists the Paper 1 / Paper 2
  question numbers that test a syllabus chapter; the same topic id across trials merges
  (`getCombinedTopic` → `sources` per trial). Question keys are namespaced per trial
  because numbers repeat across papers.
- **Storage** `lib/trials.js`: key `sms-trials-v1`, event `sms-trials-changed`; keeps
  drafts (survive refresh) and the **best** score; storage failures never break a paper.
  Topical practice is session-only and never writes a paper attempt.

---

## 12. Design system & CSS

- Tailwind 3.4 with tokens in `tailwind.config.js`: `paper` (warm cream) + `paper-dark`,
  `graphite` (text) + `graphite-soft/muted`, `navy` page plates, `rule`/`rule-dark`
  hairlines, `school` (blue 50–900, DEFAULT `#1D4ED8`), surface tokens for cards.
  Radii are deliberately tiny (`2px` default), shadows are soft, numerals tabular.
- Fonts: **Fraunces** (serif display) + **Plus Jakarta Sans** (UI), both self-hosted
  variable woff2, preloaded in `index.html`.
- `index.css` (~1.7k lines) sections: page containers/rhythm → touch & focus behaviour →
  note typography (`prose-spm`) → image/figure rules → tables → KaTeX tweaks → callout
  classes (`md-*`) → print stylesheet → chapter reading chrome → hero grid → preview
  panel → adaptive cursor → callout reveal animation.
- **Dark mode** = `html.dark` class (Tailwind `dark:` utilities). New diagrams must be
  drawn black-on-transparent with red/blue/green accents: the CSS inverts
  `.prose-spm img[src$=".svg"]` with `invert(1) hue-rotate(180deg)`, which turns black
  white and leaves those hues intact. Mid-greys invert badly; no baked backgrounds.
- **Print** is a first-class theme: `@media print` rules, `.print-only`, and
  `html.print-dark` for the dark PDF export. Ctrl+P always prints the light theme.
- **Global focus ring** is a `:focus-visible` rule in `index.css` — specificity
  `(0,1,0)`, so it beats Tailwind's plain `outline-none`; suppressing it needs
  `focus-visible:!outline-none` (or a stronger rule). This is what made the landing
  search field look broken before the ring moved to the field wrapper.
- **Motion**: GSAP + Lenis; every animation is gated behind
  `prefers-reduced-motion: no-preference`, and the page is fully readable with no motion.
  GSAP leaves a `transform` on animated wrappers ⇒ those become stacking contexts. Any
  dropdown/popover inside one needs an explicit `z-index` on that wrapper (this is what
  hid the landing search results under the hero stats).

---

## 13. Content tooling

| Tool | Purpose | How to run |
| --- | --- | --- |
| `tools/gen-physics-svgs.mjs` | Generates every physics diagram as SVG with **real Latin Modern glyph outlines** (opentype.js), so labels look like LaTeX with no font at render time. Style contract: magenta vectors with stealth heads, cyan dashed construction, block fills, upright labels, italic variables. Writes into `public/images/`. | `cd frontend && node tools/gen-physics-svgs.mjs` |
| `tools/gen-chemistry-svgs.mjs`, `gen-biology-svgs.mjs`, `gen-addmath-svgs.mjs` | The same generator pattern for those subjects' diagrams. | `cd frontend && node tools/<name>.mjs` |
| `tools/mhchem-notes.mjs` | One-off rewrite of chemistry notes to `\ce{…}` (formulas, ions, `->`, `<=>`), matching Form 5 conventions. | `node tools/mhchem-notes.mjs <notesDir>` |
| `tools/mhchem-explanations.mjs` | Same rewrite for explanation text. | see file header |
| `tools/apply-mcq.mjs` + `tools/_mcq/` | One-off conversion of old open-response questions into MCQ form. | see file header |
| `scripts/optimize-images.py` | Finds `/images/…` references, converts PNG→WebP (≤1800 px, q86), rewrites refs, parks unreferenced rasters, writes `src/image-dimensions.json`. | `python scripts/optimize-images.py` |
| `scripts/responsive-images.py` | Adds `-1000.webp` siblings and records them for `srcSet`. | `python scripts/responsive-images.py` |
| `verify_chapter.py` (root) | QA one chapter: note files resolve, image paths exist, flashcard fields sane. | `python verify_chapter.py 0 --file frontend/src/content/sejarah-t4.json` |

**Diagram rule:** never hand-edit an SVG that the generator owns — edit
`tools/gen-physics-svgs.mjs` and regenerate. Hand-edits vanish on the next run.

---

## 14. Tests, build, deploy

```bash
cd frontend
npm run dev      # port 3000, strictPort
npm run build    # → frontend/dist
npm run preview  # serve dist on 3000
npm test         # node --test (src/lib/*.test.js)
```

- Tests are `node --test`, no framework. `src/lib/*.test.js` has 16 files (quiz choices,
  tree diagram, i18n, annotations, scoring, search rank, markdown processing, study,
  challenge, friends, avatar, dial, explanations, katex text, password, username).
  `src/content/trials/` has 3 more: `index.test.js`, `topics.test.js`, `data.test.js`.
- Useful post-build checks: `grep -ro "katex-error" dist | wc -l` must be `0`; the
  `dist/images` count must match `public/images`.
- Deploy is Vercel-static via `vercel.json`: SPA rewrite to `index.html`, `no-cache`
  HTML, `immutable` for `/assets`, `/images`, `/fonts`; `buildCommand npm run build`,
  `outputDirectory dist`, `installCommand npm ci`.

---

## 15. Traps (all of these have hurt before)

**Markdown / notes**

1. An unbalanced `{` or `}` in a callout swallows the rest of the file.
2. A missing blank line before `##`, a table or a fence turns it into plain text.
3. Display maths must sit alone on its lines, with a blank line after the closing `$$`.
4. A ` ```chart ` name that is not in `CHART_SPECS` renders **nothing**, silently.
5. A note starting with `#` prints the topic title twice.
6. Wrong `notesFile` → empty topic + `[content] missing notes file` warning (build still
   succeeds, because the catalogue tolerates unreadable notes).

**Content wiring**

7. A subject must be in both `subjects.js` and `files.js`; otherwise it simply never
   appears (no error).
8. Renaming/moving a note file breaks the JSON reference silently.
9. BM mirrors do nothing until `notesFileBm` is added to the topic. Wired today: Physics
   F4/F5, Chemistry F4/F5, Add Maths F4/F5, Sains T4, Biology T4 and Science F5.
   Biology F5 has no BM mirror files yet.
10. Recompute project counts before quoting them; section 2 and the README table were
    refreshed at `88a15f4`.

**Build / CSS**

11. KaTeX runs at build time only; a bad formula is red text, not a crash.
12. `quizMath` only touches JSON containing a backslash, so `$` used as currency is safe.
13. The global `:focus-visible` rule beats `outline-none` (see §12).
14. GSAP-animated wrappers are stacking contexts; z-index belongs on the wrapper.
15. `overflow-hidden` on a section clips any dropdown inside it.
16. The dev server has `strictPort: true` — a stale server on 3000 makes the next one fail
    loudly instead of moving ports.
17. `fs.allow` contains a hard-coded user path for KaTeX fonts (machine-specific).

**Diagram specifics**

18. New photo/raster images must be referenced somewhere, and get `-1000.webp` +
    `image-dimensions.json` entries from the Python scripts, or they lose CLS protection.
19. Crop syntax (`=@x1,y1,x2,y2`) assumes a 612 × 792 source page.
20. Dark-mode SVG inversion means no mid-greys, no white/cream backgrounds baked in.

---

## 16. Current state (2026-12-20)

**HEAD:** `88a15f4 Merge pull request #11` (language switch, animated bookshelf).
Recent history: EN/BM interface switch (`eb6a956`), bookshelf + phone homepage
(`53c294b`), trial archive grouped by year and searchable (`f7496c0`, `852e305`), new
trial papers and figures (`ead3130`), trial timer, progress labels and written answers
(`fcd69bc`), compass logo and larger text (`e87fd88`).

**Shipped since the last revision of this file**

- 19 active subjects and 99 trial papers (see §2). New subjects: Sains T4, Biology T4/F5,
  Science F5, Add Maths F5, Pendidikan Islam, Pendidikan Moral F4/F5.
- Generated chapter slices under `content/chapters/<subject>/` (§6.0) and a sixth Vite
  plugin, `chapterSlices`.
- Interface language switch EN/BM (`locales/en.js`, `locales/ms.js`, `lib/i18n.js`).
- Landing bookshelf (`components/bookshelf/`); `/tools` has a pomodoro timer and exam
  countdown; community components live in `components/community/`.
- Ranked search (`lib/search-rank.js`).
- BM mirrors wired for Physics F4/F5, Chemistry F4/F5, Add Maths F4/F5, Sains T4,
  Biology T4 and Science F5 (276 topics).

**Uncommitted work in the tree (as of 2026-12-20, local only)**

- 50 physics note files modified (EN + `bm/`) adding textbook figure references and
  captions, plus the new `phy5-fig-*.webp` images in `public/images/physics/`. Not part
  of HEAD.

**Known open items**

1. **Five legacy physics figures still need replacing** — `public/images/physics/`
   holds `liquid-pressure.svg`, `hydraulic-press.svg`, `transformer.svg`,
   `decay-penetration.svg`, `half-life.svg`. They are still referenced by notes 2.1, 2.4,
   4.3 and 6.1 in EN and `bm/`. Unlike the generated diagrams, they carry English
   captions. Plan: replace them from the generator and delete the old files.
2. **Biology Form 5 BM mirrors** do not exist yet; Biology Form 4 has a full `bm/` set
   (`biology-t4-bm/`).
3. `tools/mhchem-notes.mjs` was one pass over Form 4 chemistry; spot-check remaining
   `$…$` formulas that could still be plain `\text{}` or unbraced subscripts.
4. The notes vault (`frontend/src/content/notes`, opened as its own Obsidian vault with
   an `images` junction) and this repo-root vault are two separate vaults. If that is
   annoying, pick one; the notes folder is the one wired to the site.
5. README's subject list, routes table and content counts were refreshed on 2026-12-20;
   keep them in step with §2 when content is added.

---

## 17. Recipes (the short versions)

| Task | Steps |
| --- | --- |
| New topic | `.md` under `notes/<subject>/` → add `{ id, title, notesFile }` to the chapter. Never start with `#`. |
| New chapter | Add the chapter object (topics + questions + flashcards) to the subject JSON; it appears in the catalogue on the next build/dev reload. |
| New subject | `SUBJECTS` entry + JSON file + `SUBJECT_FILES` mapping + `npm run build`. |
| BM mirror | Write `notes/<subject>/bm/<file>.md`, add `notesFileBm` to the topic. Switch appears automatically. |
| Chapter questions | `questions[]` on the chapter; MCQ needs `choices` + 0-based `answer`; optional `difficulty`; `a` is shown after answering. |
| Topic quiz | `topic.quiz.[easy\|medium\|hard]` — `{ q, choices, answer }`. Empty levels show disabled. |
| Flashcard | `flashcards[]` on the chapter — `{ front, back }`, Markdown/LaTeX allowed. |
| Diagram | Physics: extend `tools/gen-physics-svgs.mjs`, regenerate, reference `/images/ph-….svg =0.55x`. Other subjects: put the file in `public/images`, run the Python image scripts. |
| Econ chart | Append a spec to `CHART_SPECS` (`lib/econ-charts.js`), then ` ```chart <key> `. |
| Trial | `TRIALS` entry + `LOADERS` entry + `paper1.json` / `paper2.json` + `topics.js` mapping. |
| Deploy | `npm run build`, ship `dist` (or push to Vercel). Direct links need the SPA rewrite. |

---

## 18. Starting points

1. Read this file first, then `README.md` for the syntax tables.
2. `cd frontend && npm run dev` (port 3000, `strictPort`). Build check: `npm run build`,
   tests: `npm test`.
3. Before editing content, check whether the file is *generated* (`public/images/ph-*.svg`,
   `src/image-dimensions.json`, `virtual:*` modules): those are never hand-edited.
4. After content edits: verify the note renders (no `missing notes file`), the `katex-error`
   count stays 0, and the build passes.
5. Stage only the files you touched. The tree can carry unrelated work in progress (section 16).
