# Save My SPM

Save My SPM is a static KSSM revision site for SPM students. It provides chapter notes, practice questions, flashcards, trial papers, and topical trial study in one interface.

The interface comes in English and Bahasa Melayu, switched from the EN/BM pill in the header. Subject content has its own language and is marked with a `BM` badge. Accounts and the community layer are optional and stay off until Supabase keys are set; without them, bookmarks, theme, and trial progress are stored in the browser.

**Stack:** React 18, Vite 5, Tailwind CSS, React Router, GSAP, Lenis, optional Supabase for accounts.

---

## At a glance

| Item | Current content |
| --- | --- |
| Subjects | 19 active across Forms 4 and 5: Sejarah, Mathematics, Additional Mathematics, Physics, Chemistry, Science, Biology, Ekonomi, Pendidikan Islam, Pendidikan Moral |
| Chapters | 169 |
| Topics | 535 |
| Chapter question bank | 3,262 questions |
| Flashcards | 1,956 |
| Topic quiz questions | 310 |
| Trial papers | 99 trials across 10 subjects (2021–2026) |
| Topical study sets | 56 topics, 1,318 questions |
| Note files | 536 English notes and 276 Malay mirrors |

---

## Quick start

Requirements: Node.js 18 or newer and npm.

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:3000>.

Other commands:

```bash
npm run build      # production build in frontend/dist
npm run preview    # preview the production build on port 3000
```

The development and preview servers open on this computer only, on port `3000`. To try the site on a phone on the same Wi-Fi, run `npm run dev:phone`.

---

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/home` | Form and subject browser |
| `/subject/:subjectSlug` | Chapter list for a subject |
| `/subject/:subjectSlug/:chapterSlug` | Notes, practice questions, flashcards, and PDF export |
| `/bookmarks` | Chapters saved on this device |
| `/trials` | Trial archive and the Topical section |
| `/trials/:trialId` | Trial overview and the Topical section |
| `/trials/:trialId/paper/:paperId` | Paper 1 or Paper 2 runner |
| `/trials/topical/:topicId` | Answer-first practice set for one topic |
| `/account` | Account and sign-in |
| `/analysis` | Mark targets and progress analysis |
| `/tools` | Pomodoro timer and exam countdown |
| `/challenges` | Challenges between two readers |
| `/community` | Community papers, explanation threads and leaderboard |
| `/admin` | Admin page |

`frontend/vercel.json` rewrites all paths to `index.html`, so direct links work on a static host.

---

## Project structure

```text
Save-My-SPM/
  frontend/
    src/
      components/
        bookshelf/           Landing bookshelf component
        community/           Explanation thread and leaderboard
        trials/              Trial paper and topical study components
        ui/                  Shared small UI components
        ...                  Notes, quiz, flashcard, search, and chapter components
      content/
        chapters/<subject>/  Generated per-chapter JSON slices (do not edit)
        notes/<subject>/     Topic notes as Markdown
        trials/              Trial registry, paper JSON, and topic map
        *.json               One subject content file per subject
        files.js             Subject slug to content file map
        subjects.js          Subject registry and form metadata
      lib/                   Content loading, search, storage, theme, print, trials, i18n
      locales/               Interface strings (en.js, ms.js)
      pages/                 Route-level pages
    public/images/           Diagrams and other static images
    scripts/                 Image optimisation helpers
    package.json
    vite.config.js
    vercel.json
  textbook/                  Local reference PDFs, ignored by Git
  trials/sejarah/            Local trial source PDFs, ignored by Git
  verify_chapter.py          Optional content QA script
  README.md
```

The build creates a small metadata catalogue and a lazy search index from the subject files. Full notes and paper JSON are loaded only when a route needs them.

---

## Content workflow

### Subject files

Each subject is one JSON file under `frontend/src/content/`:

| File | Subject |
| --- | --- |
| `sejarah.json` | Sejarah Form 5 |
| `sejarah-t4.json` | Sejarah Form 4 |
| `physics.json` | Physics Form 5 |
| `chemistry-form-5.json` | Chemistry Form 5 |
| `chemistry-form-4.json` | Chemistry Form 4 |
| `math_form5.json` | Mathematics Form 5 |
| `math_form4.json` | Mathematics Form 4 |
| `addmath_form4.json` | Additional Mathematics Form 4 |
| `ekonomi.json` | Ekonomi Form 5 |
| `ekonomi-t4.json` | Ekonomi Form 4 |

`subjects.js` holds the public subject registry. `files.js` maps each active subject slug to its JSON file. Every active subject in `subjects.js` must have a matching entry in `files.js`.

A chapter uses this shape:

```json
{
  "id": 11,
  "slug": "bab-11-tajuk-baharu",
  "title": "Tajuk Baharu",
  "blurb": "One or two sentences for the chapter card.",
  "topics": [
    {
      "id": "11.1",
      "title": "Subtopik",
      "notesFile": "sejarah/11.1-subtopik.md"
    }
  ],
  "questions": [
    {
      "q": "Soalan latihan?",
      "choices": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
      "answer": 0,
      "difficulty": "medium",
      "a": "Penjelasan jawapan."
    }
  ],
  "flashcards": [
    { "front": "Istilah", "back": "Definisi" }
  ]
}
```

Chapter questions may be multiple choice (`choices` and a zero-based `answer`) or open response (`q` and `a`). Difficulty tags are `easy`, `medium`, and `hard`; the interface shows a difficulty picker when a chapter uses them.

Topic quizzes live on the topic as `quiz.easy`, `quiz.medium`, and `quiz.hard`. Each question uses `{ "q": "...", "choices": [...], "answer": 0 }`.

### Writing notes

A chapter page is a list of topics. Each topic points at one Markdown file, and the page loads a topic only when it scrolls close to the viewport. That is why notes are split by section (1.1, 1.2, …) instead of one giant chapter file.

| Level | Where it lives | Heading in the file |
| --- | --- | --- |
| Chapter | `topics` array in the subject JSON | not in the note |
| Section (1.1) | one `.md` file per topic | not in the note — the page prints the topic title |
| Sub-section (1.1.1) | inside that same file | `## 1.1.1 …` |
| Deeper detail | inside that same file | `### …` |

So `1.1.1` and `1.1.2` stay together, while `1.1` and `1.2` are separate files:

```text
frontend/src/content/notes/ekonomi/
  f4-bab-1-1.md     -> topic 1.1  Konsep Kekurangan, Pilihan dan Kos Lepas
  f4-bab-1-2.md     -> topic 1.2  Sistem Ekonomi dan Penyelesaian Masalah Asas
```

Do not start a note file with `#`. The chapter page already renders the topic title, so an `#` line shows up as a duplicate heading.

#### Checklist for a new topic

1. Create `frontend/src/content/notes/<subject>/<name>.md`.
2. Add the topic to the chapter in the subject JSON:

```json
{
  "id": "1.3",
  "title": "Alat Dasar Ekonomi",
  "notesFile": "ekonomi/f5-bab-1-3.md"
}
```

3. Start the file at the first sub-section heading (`## 1.3.1 …`). Do not repeat the chapter title or a topic introduction: the page already prints both.
4. Run `npm run dev` and open the chapter route. The new topic must appear in the outline and its text must render.
5. Run `npm run build` before committing.

A topic may carry its note inline as a `notes` string instead of `notesFile`, but that is only useful for very short stubs.

#### Markdown the site supports

Plain GFM plus a few site extras. Everything below is rendered by `MarkdownRenderer`.

| You write | You get |
| --- | --- |
| `## 1.1.1 Tajuk` / `### Tajuk` | Section heading (`##`) and sub-heading (`###`) |
| `**tebal**`, `*condong*`, `` `kod` `` | Bold, italic, inline code |
| `- item` | Bullet list |
| `1. item` | Numbered list |
| `(i) item` at the start of a line | Styled roman-numeral list, notation kept |
| `> petikan` | Block quote (used for a chapter-level scope note) |
| `---` | Horizontal rule between sections |
| `[teks](https://…)` | Link; external links open in a new tab |
| `$…$` | Inline formula |
| `$$…$$` | Display formula on its own line |
| Pipe table | Table inside a horizontal scroller |
| `- [ ] tugas` | Task list |
| Raw HTML | Passed through (`rehype-raw`), use sparingly |

Tables are wrapped in a scroll container, so keep to three or four columns with short headers. Align a column by putting `:---`, `:---:`, or `---:` in the separator row:

```markdown
| Keadaan | Harga | Kuantiti |
| :--- | :---: | ---: |
| Lebihan | Turun | Naik |
```

#### Callout blocks

Seven brace commands turn a paragraph into a themed box. They work in light, dark, mobile, and print.

| Command | Class | Use it for |
| --- | --- | --- |
| `\definition{…}` | `md-center-box` | The one-sentence definition of a term |
| `\center{…}` | `md-center-text` | A centred label or worked-example preamble |
| `\note{…}` | `md-note` | A summary line at the end of a section |
| `\important{…}` | `md-important` | The rule the examiner looks for |
| `\tip{…}` | `md-tip` | A shortcut, mnemonic, or exam technique |
| `\warning{…}` | `md-warning` | A common mistake or a trap |
| `\info{…}` | `md-info` | Context, a source link, or extra reading |

```markdown
\definition{**Kos lepas** ialah nilai alternatif terbaik yang terpaksa dilepaskan.}

\warning{Jangan keliru antara peralihan keluk dengan pergerakan sepanjang keluk.}

\info{Untuk kadar pertukaran semasa, rujuk [Bank Negara Malaysia](https://www.bnm.gov.my).}
```

Rules of thumb:

- Put each block on one line, with a blank line before and after it.
- Braces must balance. One stray `{` or `}` swallows the rest of the file.
- Markdown inside the braces still works: bold, italics, links, `$math$`.
- Blocks can nest, for example `\info{\center{…}}`.
- Do not use a command without braces; the literal text will show up in the note.

#### Math

Formulas are rendered to HTML at build time with KaTeX, so they are sharp in print and cost nothing at runtime.

```markdown
Keanjalan harga permintaan ialah $E_d = \dfrac{\%\,\Delta Q_d}{\%\,\Delta P}$.

$$
\text{Yd} = \text{Jumlah Pendapatan} - \text{Potongan Wajib}
$$
```

- Use `$…$` inside a sentence, `$$…$$` for a formula that stands alone on its own line.
- Leave a blank line before and after display math, and never put a table, list, or fence on the line directly below the closing `$$`.
- Wrap words inside a formula in `\text{…}` or they render as italic variables.
- `\frac` is rendered as `\dfrac` for display math, so fractions stay readable at note width.
- The site never renders maths at runtime; a typo shows as red KaTeX output, not an exception.

#### Tree diagrams

A `tree` fence becomes a themed hierarchy, not monospace art. Depth comes from indentation, so two spaces, four spaces, and tabs all work. Leading `-`, `*`, or `+` is optional.

````markdown
```tree
Dasar fiskal
  Mengembang
    Tambah perbelanjaan kerajaan
    Turunkan cukai
  Menguncup
    Kurangkan perbelanjaan
    Naikkan cukai
```
````

Keep the root to one or two words and stop at about three levels; the tree is laid out for a phone column, not a slide.

#### Charts

A `chart` fence draws one of the diagrams registered in `frontend/src/lib/econ-charts.js`. The fence body is only the spec name:

````markdown
```chart
harga-siling
```
````

The figure is inline SVG that inherits the site palette through `currentColor`, so it follows the light/dark toggle and stays sharp when printed. An unknown name renders nothing at all — no error, no placeholder — so check the name against the registry.

Available names:

| Group | Names |
| --- | --- |
| Permintaan dan penawaran | `keluk-permintaan-individu`, `permintaan-pasaran`, `pergerakan-keluk-permintaan`, `peralihan-permintaan`, `keluk-penawaran-firma`, `penawaran-pasaran`, `pergerakan-keluk-penawaran`, `peralihan-penawaran`, `pertambahan-permintaan`, `pengurangan-permintaan`, `pertambahan-penawaran`, `pengurangan-penawaran`, `keseimbangan-pasaran`, `keseimbangan-seluar-sukan`, `keanjalan-permintaan`, `keanjalan-penawaran` |
| Campur tangan kerajaan | `harga-siling`, `harga-dasar`, `cukai-permintaan-anjal`, `cukai-permintaan-tak-anjal`, `subsidi-permintaan-anjal`, `subsidi-permintaan-tak-anjal`, `tarif-import` |
| Kos dan hasil | `kos-purata-marginal`, `pulangan-berkurangan`, `hasil-dan-kos` |
| Makro dan lain-lain | `kkp`, `risiko-pulangan`, `kadar-pertukaran-asing` |

To add a diagram, append a spec to `CHART_SPECS` in `econ-charts.js`. Do not reuse an existing key: the later definition silently wins.

```js
'harga-siling': {
  title: 'Harga Siling (Harga Maksimum)',      // figure caption
  x: { label: 'Kuantiti', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
  y: { label: 'Harga (RM)', min: 0, max: 6, ticks: [0, 1.5, 3, 4.5, 6] },
  series: [
    { label: 'D (Permintaan)', tone: 'demand', points: [[0, 6], [10, 0]] },
    { label: 'S (Penawaran)', tone: 'supply', points: [[0, 0], [10, 6]] },
  ],
  rules: [{ y: 1.5, label: 'Pmax', tone: 'muted' }],
  marks: [{ x: 2, y: 1.5, label: 'A', place: 'above', guide: true }],
}
```

| Field | Meaning |
| --- | --- |
| `title` | Caption above the figure and the accessible name of the SVG |
| `x`, `y` | Axis label, `min`, `max`, and the tick values to label |
| `y2` | Optional right-hand axis for a second scale; a series opts in with `axis: 'right'` |
| `series` | One entry per curve: `label`, `tone`, and `points` as `[x, y]` pairs |
| `rules` | Horizontal reference lines such as `P1`, `Pmin`, `RM4.50` |
| `marks` | Labelled dots: `x`, `y`, `label`, `place` (`above`, `below`, `left`, `right`), optional `guide` line and `tone` |

Allowed `tone` values are `demand`, `supply`, `tariff`, `marginal`, and `muted`. Each maps to a Tailwind token pair, so never hard-code a colour in a spec.

#### Images

Put the file in `frontend/public/images/` and reference it by URL. The build also records intrinsic dimensions in `src/image-dimensions.json`, which reserves the right box before the bitmap loads.

```markdown
![Carta perlembagaan](/images/carta-perlembagaan-1957.webp)
```

Size and crop straight from the alt-text bracket:

| Syntax | Result |
| --- | --- |
| `![alt](/images/x.webp =2x)` | Scaled to 200% |
| `![alt](/images/x.webp =0.5x)` | Scaled to 50% |
| `![alt](/images/x.webp =400x)` | 400 px wide, height auto |
| `![alt](/images/x.webp =x400)` | 400 px tall, width auto |
| `![alt](/images/x.webp =400x300)` | Fixed 400 × 300, cropped to fit |
| `![alt](/images/x.webp =400x300@120,80,900,700)` | Crop the region then resize |

`frontend/scripts/optimize-images.py` and `responsive-images.py` generate the `-1000.webp` variants used for the responsive `srcset`. Every image in `public/images` must be referenced by a note or a JSON file; nothing is trimmed automatically.

#### Style guide

- **Language:** match the subject. Sejarah, Ekonomi, and the BM Mathematics track are written in Bahasa Melayu; Physics and Chemistry are English and carry the `dlp` flag in the subject JSON.
- **Numbers and units:** write `RM4.50`, `10 unit`, `20%` — a space between the number and the unit, no space after the currency code.
- **Definitions:** one `\definition` per term, at the term's first appearance, and use the same wording in the flashcard that covers it.
- **Length:** a section file should read in three to six minutes. If it grows past that, it is really two sections.
- **Diagrams:** every curve chart gets one sentence that says what the figure shows, plus the point it proves. A figure with no text around it does not teach anything.
- **English filenames:** lower case with hyphens, matching the topic id, for example `f5-bab-2-3.md`.

#### Common mistakes

| Symptom | Cause |
| --- | --- |
| The rest of the file disappeared | An unbalanced `{` or `}` in a callout block |
| A heading or table shows as plain text | No blank line before the `##`, table, or fence |
| A chart is missing but the note is fine | The name in the fence is not a key in `CHART_SPECS` |
| The topic is empty on the page | `notesFile` path is wrong; the console warns `missing notes file` |
| The title appears twice | The note file starts with its own `#` heading |
| Formula shows raw `$$` | Display maths not alone on its own line, or the closing `$$` is missing |

### Adding a subject

1. Add an entry to `SUBJECTS` in `frontend/src/content/subjects.js`.
2. Create `frontend/src/content/<subject>.json`.
3. Add the slug and file name to `SUBJECT_FILES` in `frontend/src/content/files.js`.
4. Run `npm run build` and check the subject, chapter, search, and flashcard routes.

### Checking content

`verify_chapter.py` runs a focused check on one chapter: note file resolution, image paths, flashcard fields, and related content issues.

```bash
python verify_chapter.py 0 --file frontend/src/content/sejarah-t4.json
```

Run it from the repository root. The first argument is the zero-based chapter index.

---

## Trial papers

Trial content is separated from the chapter content so a paper can be loaded only when opened.

| File | Purpose |
| --- | --- |
| `frontend/src/content/trials/index.js` | Trial registry, paper metadata, and dynamic paper loaders |
| `frontend/src/content/trials/<trial>.paper1.json` | Paper 1 questions |
| `frontend/src/content/trials/<trial>.paper2.json` | Paper 2 sections, questions, and marking scheme |
| `frontend/src/content/trials/topics.js` | Topic-to-question map for topical study |

### Paper 1

Paper 1 is a multiple-choice paper:

```json
{
  "n": 1,
  "stem": "Question text in Bahasa Melayu.",
  "choices": ["A", "B", "C", "D"],
  "answer": 0,
  "a": "Optional explanation."
}
```

The runner marks the paper after all questions are answered. The best score is kept when a paper is retaken; a draft answer set survives a refresh.

### Paper 2

Paper 2 is rebuilt from the official marking scheme. Each section contains questions, and each question contains parts:

```json
{
  "id": "A",
  "title": "Bahagian A",
  "instruction": "Answer all questions.",
  "marks": 40,
  "questions": [
    {
      "n": 1,
      "stimulus": "Optional source or context.",
      "parts": [
        {
          "id": "1a",
          "label": "1 (a)",
          "prompt": "Nyatakan dua ciri...",
          "marks": 2,
          "text": "Dua ciri ialah {{1}} dan {{2}}.",
          "answers": ["Kerajaan", "Rakyat"],
          "bank": ["Kerajaan", "Rakyat", "Kedaulatan"],
          "scheme": ["Kerajaan", "Rakyat", "Kedaulatan"],
          "schemeNote": "Accept any two."
        }
      ]
    }
  ]
}
```

Rules for Paper 2:

- `text` uses `{{1}}`, `{{2}}`, and so on. Each marker is one blank and one mark.
- `answers` lists the accepted words in marker order.
- `bank` is the word bank shown to the student. It may contain more words than the answer list.
- `scheme` lists the marking points. `schemeNote` is optional guidance.
- `context` and `stimulus` are optional and accept the same content formatting as the paper.

### Adding a trial

1. Add the trial and its papers to `TRIALS` in `frontend/src/content/trials/index.js`.
2. Add the paper loaders to `LOADERS` in the same file.
3. Create the Paper 1 and Paper 2 JSON files.
4. Add the topic map to `frontend/src/content/trials/topics.js`.
5. Run the build and open the trial overview, both papers, and each topical study set.

### Trial progress

Trial progress is stored under `sms-trials-v1` in `localStorage`. Draft answers and best scores stay on the device. Clearing site data removes them.

---

## Topical study

The Topical section groups trial questions by the KSSM chapter they test. A student opens one chapter, answers every tagged question in the same format as the paper, then checks the explanation or marking scheme. The set is marked as they go, but the score stays in the session and never changes a saved paper attempt.

The mapping lives in `frontend/src/content/trials/topics.js`:

```js
{
  id: 't4-bab-1',
  form: 'Form 4',
  chapter: 1,
  title: 'Warisan Negara Bangsa',
  subjectSlug: 'sejarah-t4',
  chapterSlug: 'bab-1-warisan-negara-bangsa',
  paper1: [1],
  paper2: [1]
}
```

`paper1` and `paper2` hold the question numbers from the corresponding paper JSON. The helper functions in the same file group topics by form, count questions, and resolve one topic for the study route.

Rules for adding or changing topics:

- Map every Paper 1 and Paper 2 question group exactly once.
- Keep question numbers in paper order.
- Use the exact chapter slug from the subject JSON.
- Do not edit a paper JSON just to add a topic; the topic map is the study layer.
- The study page is session-only. It does not save or change a paper attempt.

Topical links appear on `/trials` and on each trial overview. A study set uses `/trials/:trialId/topical/:topicId`.

---

## Local data

Bookmarks, answers, and trial progress are not sent to a server. The browser stores:

| Key | Data |
| --- | --- |
| `sms-bookmarks` | Saved chapter identifiers |
| `sms-theme` | Light or dark theme |
| `sms-lang` | Interface language (EN or BM) |
| `sms-trials-v1` | Trial drafts and best scores |
| `sms-saves`, `sms-highlights` | Saved questions/explanations and highlighted text |
| `sms-reading-position` | Continue-reading spot per chapter |
| `sms-pomodoro`, `sms-exam-date` | Study timer and exam countdown on `/tools` |

The site respects `prefers-reduced-motion`. The PDF export uses the browser print dialog so the printed page uses the real note layout and styles.

---

## Build and deploy

```bash
cd frontend
npm ci
npm run build
```

The static output is `frontend/dist`. Serve it from any static host. If the host does not rewrite unknown paths to `index.html`, direct links to chapter, paper, and topical routes will return a 404.

`frontend/vercel.json` contains the SPA rewrite, cache headers, and the npm build settings used for deployment.

Before deploying, check:

- `npm run build` completes without errors.
- `/`, `/home`, a subject page, and a chapter page load.
- `/trials`, the trial overview, Paper 1, Paper 2, and a topical study set load.
- The theme toggle and reduced-motion setting work.
- A 390 px wide viewport has no horizontal overflow.

---

## Repository notes

- Source PDFs in `textbook/` and `trials/sejarah/` are local references. They are ignored and are not required to build or run the site.
- Generated screenshots, repository bundles, and content snapshots are ignored.
- Local developer tooling configuration is ignored so it does not enter application commits.
- `verify_chapter.py` is kept in the repository as a content QA helper.
