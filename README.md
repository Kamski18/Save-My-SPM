# Save My SPM

Open-source revision notes platform for Malaysian SPM students, built with Vite, React, and Tailwind CSS.

---

## Quick Start

```bash
cd frontend
yarn install
yarn dev      # Starts development server at http://localhost:3000
yarn build    # Creates production build in frontend/dist
```

---

## Project Structure

```
.
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components (Navbar, Markdown, Flashcard, Quiz, …)
│   │   ├── content/       # Syllabus content (JSON per subject + subjects registry)
│   │   │   └── notes/     # Long topic notes as Markdown files
│   │   ├── lib/           # Utility hooks, content registry, search, storage, i18n
│   │   └── pages/         # Route views (Home, Subject, Chapter, Bookmarks, NotFound)
│   ├── public/            # Static assets & diagrams (served from /)
│   └── package.json
├── textbook/              # Source KSSM PDFs (reference only)
├── verify_chapter.py      # Optional content QA sweep (see "Checking your notes")
└── README.md
```

---

## Content & Notes Management

Every subject is one JSON file under `frontend/src/content/`. Flashcards,
timelines, key points and practice questions all sit next to the chapters in
that file, while long topic notes usually live in their own Markdown file.

| File | What it is |
|---|---|
| `content/subjects.js` | Subject registry — form, names, icon, accent colour, which subjects are live |
| `content/sejarah.json` / `sejarah-t4.json` | Sejarah Form 5 / Form 4 |
| `content/chemistry-form-5.json` / `chemistry-form-4.json` | Kimia |
| `content/physics.json` | Fizik Form 5 |
| `content/notes/<subject>/<topic>.md` | Long topic notes (recommended) |

### Chapter shape

A chapter is an object in the file's `chapters` array:

```json
{
  "id": 11,
  "slug": "bab-11-tajuk-baharu",
  "title": "Tajuk Baharu",
  "blurb": "One or two sentences shown on the chapter card.",
  "topics": [
    { "id": "11.1", "title": "Subtopik", "notesFile": "sejarah/11.1-subtopik.md" }
  ],
  "keyPoints": ["Penting 1", "Penting 2"],
  "timeline": [{ "year": "2026", "event": "Peristiwa penting" }],
  "questions": [{ "q": "Soalan latihan?", "a": "Jawapan." }],
  "flashcards": [{ "front": "Istilah", "back": "Definisi" }]
}
```

| Field | Notes |
|---|---|
| `id` | Chapter number, used for the "Bab 11" label and search. |
| `slug` | URL fragment, unique within the subject. Keep it lowercase and hyphenated — it is part of `/subject/<subject>/<slug>`. |
| `title` / `blurb` | Shown on the chapter card. `blurb` is a short teaser, not the notes. |
| `topics[].notes` / `topics[].notesFile` | The lesson body — see below. |
| `keyPoints` | Plain text (no Markdown) shown in the Key Points tab. |
| `timeline` | `year` is free text (e.g. `"1971–1975"`, `"Abad ke-15"`) + `event`. |
| `questions` | Open questions with worked answers; `q` and `a` accept Markdown and LaTeX. |
| `topics[].quiz` | Optional multiple-choice quiz for the topic (see below). |
| `flashcards` | `front` / `back` are plain text. |

### Writing topic notes

You have two options, and you can mix them within a subject:

1. **`notesFile` (recommended).** Put the body in
   `frontend/src/content/notes/<subject>/<topic>.md` and point the topic at it:

   ```json
   { "id": "11.1", "title": "Subtopik", "notesFile": "sejarah/11.1-subtopik.md" }
   ```

   The file is real Markdown with real newlines — no `\n` or quote escaping — so
   long equations and lists stay readable and diff cleanly.

2. **Inline `notes`.** A single JSON string; `\n` becomes a line break. Fine for
   a couple of sentences, painful for anything long.

`frontend/src/lib/content.js` loads every `.md` under `content/notes/` at build
time (Vite `?raw`) and exposes it as `topic.notes`, so the rest of the app does
not care which option you used.

### Multiple-choice quizzes

The **Practice** tab is a multiple-choice quiz. Questions live on the topic as
`quiz`, split into three difficulties. The UI shows one question at a time, the
reader switches difficulty, and clicking a choice turns it green (correct) or
red (wrong, with the right answer revealed).

```json
{
  "id": "1.1",
  "title": "Resultant Force",
  "notesFile": "physics/1.1-resultant-force.md",
  "quiz": {
    "easy": [
      {
        "q": "Two forces of 6 N and 8 N act in the same direction. Resultant?",
        "choices": ["2 N", "10 N", "14 N", "48 N"],
        "answer": 2
      }
    ],
    "medium": [],
    "hard": []
  }
}
```

- `choices` is the list of options (four is the expected shape; more still render).
- `answer` is the **0-based index** of the correct choice.
- `q` and each choice accept Markdown and LaTeX.
- A difficulty with no questions appears but is disabled, so you can fill them in
  over time.
- The quiz opens on the topic the reader is currently viewing; a topic picker
  appears when a chapter has more than one quiz topic.

### Adding a new subject

1. Create `frontend/src/content/<slug>.json` (copy an existing file as a template).
2. Import it in `frontend/src/lib/content.js` and add it to the `CONTENT` map.
3. Add a matching entry to `SUBJECTS` in `frontend/src/content/subjects.js` and
   set `active: true`. `icon` is a `lucide-react` icon name; `form` is one of the
   ids listed in `FORMS`.
4. Drop any diagrams into `frontend/public/images/` and reference them as
   `/images/<file>`.

Run `yarn dev` while writing — the chapter appears as soon as the JSON is saved
(HMR reloads automatically).

### Checking your notes

`verify_chapter.py` is a small QA sweep for one chapter. It flags Markdown
leaking into plain-text fields, broken image paths, out-of-order timeline years,
empty topics and objective-style questions (the content standard is open
questions only). Pass a module text file to also get a coverage score:

```bash
# usage: python verify_chapter.py <chapter index 0-based> [module txt] [--file <content json>]
python verify_chapter.py 0 --file frontend/src/content/sejarah-t4.json
```

---

## Markdown Formatting Guide

Notes are written in **Markdown** and rendered by the `Markdown` component
(`frontend/src/components/Markdown.jsx`). It supports standard GFM, KaTeX math,
raw HTML and a few custom helpers. Everything below can be combined — callouts
may contain lists, tables, images, math, and even other callouts.

### Text & layout

| Syntax | Result |
|---|---|
| `**bold**` / `*italic*` | bold / italic |
| `### Heading` / `#### Heading` | section headings |
| `- item` | bullet list |
| `1. item` | numbered list |
| `(i) item` then `(ii) item` | roman-numbered list (start the line with `(i)`) |
| `> quote` | block quote |
| `[text](https://example.com)` | link (external links open in a new tab) |
| tables | GFM syntax — no blank lines between the header, the separator and the rows |
| blank line | paragraph break; several blank lines add extra spacing |
| raw HTML | rendered as-is, e.g. `<div style="text-align:center">…</div>` |

> Raw HTML is sanitised in `frontend/src/lib/sanitize.js`. To use an attribute
> such as `style`, it must be listed in `ALLOWED_ATTR`.

### Custom callouts

These commands are converted to styled boxes before Markdown is parsed:

| Command | Purpose | Visual |
|---|---|---|
| `\definition{...}` | Definition box (centered) | Dashed border box, centered text |
| `\center{...}` | Centered text (no box) | Plain centered text |
| `\note{...}` | General note | Blue left border |
| `\important{...}` | Important point | Red left border |
| `\tip{...}` | Tip / trick | Green left border |
| `\warning{...}` | Warning | Orange left border |
| `\info{...}` | Informational | Light blue left border |

**Example:**

```markdown
\definition{**Resultant force** is the single force that represents the vector sum of two or more forces acting on an object.}

\center{This text is centered with no box.}

\note{This is a general note.}

\important{Pay attention to this important point!}

\tip{A quick trick for solving this problem...}

\warning{Be careful, this is a common mistake.}

\info{This is some additional information.}
```

### Images & diagrams

Store images in `frontend/public/images/` and reference them with a leading
slash (images are centered automatically):

```markdown
![alt text](/images/zero-resultant.svg)
```

Add an optional `=…` suffix to control size and a `"title"` to add a caption:

| Syntax | Result |
|---|---|
| `![a](/images/x.png =0.5x)` | scale to 50% (use `=2x` for 200%) |
| `![a](/images/x.png =400x)` | width 400px, height auto |
| `![a](/images/x.png =x300)` | height 300px, width auto |
| `![a](/images/x.png =400x300)` | fixed 400×300 |
| `![a](/images/x.png "Figure 1")` | caption shown under the image |

SVG diagrams are themed automatically (inverted in dark mode), so author them
with a transparent background and dark strokes. `=400x300@x1,y1,x2,y2` crops a
region first — intended for the 612×792 textbook page scans.

### LaTeX math

Math is rendered with **KaTeX**.

- **Inline:** `$E = mc^2$` (single `$` signs).
- **Block (centered):** wrap in `$$` on their own lines:

  ```markdown
  $$
  \int_0^\infty e^{-x^2}\,dx = \dfrac{\sqrt{\pi}}{2}
  $$
  ```

- **Multiple lines:** each line inside a `$$…$$` block becomes its own centered
  line — no `\\` needed:

  ```markdown
  $$
  \tan\theta = 0.75
  \theta = \tan^{-1}(0.75)
  $$
  ```

- **Alignment:** add `&` where the lines should line up:

  ```markdown
  $$
  2x + 3y &= 7
  x - y &= 1
  $$
  ```

- `\frac` renders at full display size (it is aliased to `\dfrac`), so you don't
  have to remember the difference. Wrap multi-character exponents in braces:
  `\tan^{-1}(x)`, not `\tan^-1(x)`.

> The line-splitting and alignment helpers only run on block math in the body of
> a topic. Inside a callout (e.g. `\note{…}`), keep math on one line or use the
> inline `$…$` form.

---

## Deployment

The frontend is fully static and can be hosted on Vercel, Netlify, or any static hosting provider.

1. Set build command: `yarn build`
2. Set output directory: `dist`
3. Ensure SPA routing redirects all requests to `index.html`.

---

## License

MIT License. Free to use, modify, and distribute.
