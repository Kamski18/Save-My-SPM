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
│   │   ├── components/    # Reusable UI components (Navbar, Flashcard, Quiz, etc.)
│   │   ├── content/       # Syllabus content stored as JSON (Sejarah T4 & T5, subjects registry)
│   │   ├── lib/           # Utility hooks, search engine, storage helpers, i18n
│   │   └── pages/         # Route views (Home, Subject, Chapter, Bookmarks, NotFound)
│   ├── public/          # Static assets & diagrams
│   └── package.json
└── README.md
```

---

## Content & Notes Management

All revision notes, flashcards, timelines, and practice questions are stored in JSON format under `frontend/src/content/`:

- **Subjects Registry:** `frontend/src/content/subjects.js`
- **Sejarah Form 5:** `frontend/src/content/sejarah.json`
- **Sejarah Form 4:** `frontend/src/content/sejarah-t4.json`

### Adding a New Chapter

Add an entry to the `chapters` array in the relevant JSON file (`sejarah.json` or `sejarah-t4.json`):

```json
{
  "id": 11,
  "slug": "bab-11-tajuk-baharu",
  "title": "Tajuk Baharu",
  "blurb": "Ringkasan ringkas bab ini.",
  "topics": [
    {
      "id": "11.1",
      "title": "Subtopik",
      "notes": "Nota dalam format Markdown atau HTML."
    }
  ],
  "keyPoints": ["Penting 1", "Penting 2"],
  "timeline": [{ "year": "2026", "event": "Peristiwa penting" }],
  "questions": [{ "q": "Soalan latihan?", "a": "Jawapan." }],
  "flashcards": [{ "front": "Istilah", "back": "Definisi" }]
}
```

---

## Markdown Formatting Guide

All revision notes are written in **Markdown** and rendered through the `Markdown` component (`frontend/src/components/Markdown.jsx`). The parser supports standard GFM, LaTeX math (via KaTeX), raw HTML, and a set of custom callout commands.

### Custom Callout Commands

These commands are processed before the markdown is parsed and turn into styled boxes:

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

### Standard Markdown

- **Bold:** `**text**`
- **Italic:** `*text*`
- **Headings:** `### Subtopic` / `#### Smaller heading`
- **Lists:** `- bullet` or `1. numbered`
- **Tables:** GFM syntax (no blank lines between header, separator, and rows)
- **Links:** `[text](https://example.com)`
- **Images:** `![alt](/images/filename.png "caption")`

### LaTeX Math

- **Inline:** `$E = mc^2$`
- **Block (centered):**
  ```markdown
  $$
  \int_0^\infty e^{-x^2}\,dx = \dfrac{\sqrt{\pi}}{2} // must use \dfrac{}{}
  $$
  ```

### Raw HTML

Raw HTML is allowed and rendered. Use it for custom styling:

```html
<div style="text-align: center; font-weight: bold;">
  This is centered and bold.
</div>
```

> **Note:** The `style` attribute must be explicitly allowed in `sanitize.js` (`ALLOWED_ATTR`).

---
## Deployment

The frontend is fully static and can be hosted on Vercel, Netlify, or any static hosting provider.

1. Set build command: `yarn build`
2. Set output directory: `dist`
3. Ensure SPA routing redirects all requests to `index.html`.

---

## License

MIT License. Free to use, modify, and distribute.
