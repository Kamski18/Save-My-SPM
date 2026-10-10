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

## Deployment

The frontend is fully static and can be hosted on Vercel, Netlify, or any static hosting provider.

1. Set build command: `yarn build`
2. Set output directory: `dist`
3. Ensure SPA routing redirects all requests to `index.html`.

---

## License

MIT License. Free to use, modify, and distribute.
