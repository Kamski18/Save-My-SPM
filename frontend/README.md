# Save My SPM

Open-source revision notes platform for Malaysian SPM students, built with Vite, React, and Tailwind CSS.

---

## Features

- Structured revision notes aligned with KSSM syllabus
- Key points, timelines, practice questions, and flashcards per chapter
- Dark/light mode with system preference detection
- Global search across all subjects and chapters
- Local bookmarks (no account required)
- BM/EN language toggle for DLP subjects
- Fully responsive design
- Static output — deploys to Vercel, Netlify, or any static host

---

## Quick Start

### Requirements

- Node.js 18+
- Yarn (`npm install -g yarn`)

### Development

```bash
git clone https://github.com/your-username/save-my-spm.git
cd save-my-spm/frontend
yarn install
yarn dev
```

Visit `http://localhost:3000` — hot reload is enabled.

### Production Build

```bash
yarn build      # outputs to dist/
yarn preview    # preview the production build locally
```

---

## Deployment (Vercel)

1. Push the `frontend/` folder to a new GitHub repository.
2. On Vercel: **Add New Project** → Import your repo.
3. Confirm settings:
   - Framework Preset: **Vite**
   - Build Command: `yarn build`
   - Output Directory: `dist`
   - Install Command: `yarn install`
4. Deploy. Every push to `main` triggers a new build.

A `vercel.json` is included to handle SPA routing (deep links work on refresh).

---

## Adding Content

All notes live as plain JSON in `src/content/`. No database, no CMS — just edit files and push.

### File Structure

```
src/content/
├── subjects.js        # Subject registry (metadata, icons, active flags)
├── sejarah.json       # Sejarah Form 5 (10 chapters)
└── sejarah-t4.json    # Sejarah Form 4 (10 chapters)
```

### Add a Chapter

Edit the `chapters` array in the relevant JSON file. Each chapter requires:

| Field | Type | Description |
|-------|------|-------------|
| `id` | number | Chapter number (used for ordering) |
| `slug` | string | URL-safe identifier |
| `title` | string | Display title |
| `blurb` | string | Short summary shown on subject page |
| `topics` | array | Topic objects with `id`, `title`, `notes` (Markdown/HTML) |
| `keyPoints` | array | Bullet-point summaries |
| `timeline` | array | `{ year, event }` objects |
| `questions` | array | `{ q, a }` practice Q&A pairs |
| `flashcards` | array | `{ front, back }` flip cards |

### Add a New Subject

1. Create `src/content/<slug>.json` using `sejarah.json` as a template.
2. Register it in `src/lib/content.js`:

```js
import sejarah from '../content/sejarah.json'
import newSubject from '../content/new-subject.json'

export const CONTENT = {
  sejarah,
  'new-subject': newSubject,
}
```

3. Enable it in `src/content/subjects.js` — set `active: true`.

---

## Customisation

| Purpose | Location |
|---------|----------|
| Colors & theme | `tailwind.config.js` |
| Fonts | `index.html` (Google Fonts) |
| UI strings (BM/EN) | `src/lib/i18n.js` |
| Subject icons | `src/content/subjects.js` → `icon` field |
| Site metadata | `index.html` |

---

## Tech Stack

- **Vite** — fast build tooling
- **React 18** — UI framework
- **Tailwind CSS** — utility-first styling
- **React Router** — client-side routing
- **DOMPurify** — HTML sanitization
- **lucide-react** — icon set

---

## License

MIT — free to fork, modify, and re-host. Attribution appreciated but not required.

---

## Credits

- Inspired by [Save My Exams](https://www.savemyexams.com)
- Content follows the **KSSM** (Kurikulum Standard Sekolah Menengah) syllabus
- Built with open-source tools by the community