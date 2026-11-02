# Save My SPM

Save My SPM is a static KSSM revision site for SPM students. It provides chapter notes, practice questions, flashcards, trial papers, and topical trial study in one interface.

The interface is in English. Subject content may be in Bahasa Melayu and is marked with a `BM` badge. The site has no backend and no account system; bookmarks, theme, and trial progress are stored in the browser.

**Stack:** React 18, Vite 5, Tailwind CSS, React Router, GSAP, Lenis.

---

## At a glance

| Item | Current content |
| --- | --- |
| Subjects | Sejarah, Mathematics, Additional Mathematics, Physics, Chemistry and Ekonomi across Forms 4 and 5 |
| Chapters | 62 |
| Chapter question bank | 1,492 questions (at least 10 per difficulty per chapter) |
| Flashcards | 1,262 |
| Topic quiz questions | 194 |
| Trial papers | 2026 Johor Batu Pahat Sejarah, Paper 1 and Paper 2 |
| Topical study sets | 20 topics covering all 49 trial question groups |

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

The development and preview servers bind to `0.0.0.0` on port `3000`.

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
| `/trials/:trialId/topical/:topicId` | Answer-first practice set for one topic |

`frontend/vercel.json` rewrites all paths to `index.html`, so direct links work on a static host.

---

## Project structure

```text
Save-My-SPM/
  frontend/
    src/
      components/
        trials/              Trial paper and topical study components
        ui/                  Shared small UI components
        ...                  Notes, quiz, flashcard, search, and chapter components
      content/
        notes/<subject>/     Topic notes as Markdown
        trials/              Trial registry, paper JSON, and topic map
        *.json               One subject content file per subject
        files.js             Subject slug to content file map
        subjects.js          Subject registry and form metadata
      lib/                   Content loading, search, storage, theme, print, trials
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

### Notes

Long notes live in `frontend/src/content/notes/<subject>/` and are referenced with `notesFile`. A topic may keep its note inline in `notes` instead, but `notesFile` is the preferred form.

Notes support:

- Markdown with tables, task lists, and raw HTML.
- Raw HTML where a layout needs it.
- LaTeX math. Formulas are rendered to HTML at build time.
- Images stored in `frontend/public/images/` and referenced as `/images/<file>`.
- Tree diagrams in a `tree` fence. Indent children with two spaces; bullet markers are optional.

### Tree diagrams

Use a `tree` fence for hierarchy. The site renders it as a themed tree (light, dark, mobile and print) instead of monospace ASCII:

```tree
Dasar Fiskal
  Mengembang
    Tambah perbelanjaan kerajaan (G ↑)
  Menguncup
    Naikkan kadar cukai (T ↑)
```

Keep the root to one or two words and the tree to about three levels deep so it stays readable on a phone.

### Images

Place source images in `frontend/public/images/`. Optional image pipeline helpers are in `frontend/scripts/optimize-images.py` and `frontend/scripts/responsive-images.py`. The site serves images from `/images/...`.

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
| `sms-trials-v1` | Trial drafts and best scores |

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
