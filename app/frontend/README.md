# Save My SPM 📘

> **Free, open-source revision notes for Malaysian SPM students.** Inspired by Save My Exams.

A modern, fast, fully-static notes website built with **Vite + React + Tailwind CSS**.
Notes are written in plain JSON files in this repo — anyone can contribute.

🌐 **Demo (after you deploy):** `https://save-my-spm.vercel.app`

---

## ✨ Features

- 📚 Notes, **key points**, **timelines**, **practice questions**, and **flashcards** for every chapter
- 🌗 **Dark / light mode** toggle (saved to your browser)
- 🔍 Global **search** across all chapters and topics
- ❤️ **Bookmark** chapters (saved locally — no login required)
- 🇲🇾 / 🇬🇧 **BM / EN** language switcher (for DLP subjects)
- 📱 Fully **responsive** — mobile, tablet, desktop
- ⚡ Static site — deploys instantly to Vercel for free

---

## 🚀 Quick Start (Local Development)

> Requires **Node.js 18+** and **yarn** (`npm install -g yarn`).

```bash
git clone https://github.com/<your-username>/save-my-spm.git
cd save-my-spm
yarn install
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) — the app supports hot reload.

To build for production:

```bash
yarn build      # outputs to /dist
yarn preview    # preview the production build locally
```

---

## ☁️ Deploy to Vercel (Free Hosting)

The easiest way to host this site:

### Option A — One-click Deploy from GitHub (recommended)

1. Push this folder to a **new GitHub repo**.
   > Tip: from Emergent, click the **"Save to GitHub"** button in the chat input to push directly.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your repo.
3. Vercel auto-detects Vite. Confirm:
   - **Framework Preset:** `Vite` (or "Other" — both work)
   - **Build Command:** `yarn build`
   - **Output Directory:** `dist`
   - **Install Command:** `yarn install`
4. Click **Deploy**. ⏱️ Done in ~30 seconds.
5. Vercel gives you a URL like `save-my-spm.vercel.app`. You can add a custom domain later under **Settings → Domains**.

> Every push to `main` triggers a new deployment automatically.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel        # follow prompts
vercel --prod # promote to production
```

A `vercel.json` is already included that configures SPA fallback routing (so deep links like `/subject/sejarah/bab-1-...` work after a refresh).

---

## ✏️ How to Edit / Add Notes

All notes live as **plain JSON** under `src/content/`. No code, no database — just edit the file and push.

### 📂 File structure

```
src/
├── content/
│   ├── subjects.js         # registry of all subjects (Sejarah, BM, Math, …)
│   └── sejarah.json        # notes for Sejarah Form 5 (10 chapters)
│   └── <new-subject>.json  # ← add one of these per subject
├── pages/
├── components/
└── lib/
```

### ✅ Add or edit a chapter (Sejarah)

1. Open `src/content/sejarah.json`.
2. Find the chapter you want to edit, or copy this template into the `chapters` array:

```json
{
  "id": 11,
  "slug": "bab-11-tajuk-baharu",
  "title": "Bab 11 – Tajuk Baharu",
  "blurb": "Ringkasan satu ayat tentang bab ini.",
  "topics": [
    {
      "id": "11.1",
      "title": "Sub-topik pertama",
      "notes": "<p>Tulis nota anda di sini. <strong>HTML asas dibenarkan</strong>: p, ul, ol, li, strong, em.</p>"
    }
  ],
  "keyPoints": [
    "Point penting 1",
    "Point penting 2"
  ],
  "timeline": [
    { "year": "1957", "event": "Peristiwa penting." }
  ],
  "questions": [
    { "q": "Soalan?", "a": "Jawapan." }
  ],
  "flashcards": [
    { "front": "Istilah", "back": "Maksud / definisi." }
  ]
}
```

3. Save the file → commit → push → Vercel rebuilds.
   That's it. The new chapter appears automatically on the Sejarah page.

> 📝 **Notes formatting tip:** the `notes` field accepts simple HTML
> (`<p>`, `<strong>`, `<em>`, `<ul>/<ol>/<li>`, `<br>`).
> If you prefer Markdown, you can extend `Chapter.jsx` with a Markdown renderer later.

### ➕ Add a brand-new subject (e.g. Bahasa Melayu)

1. **Create a content file** at `src/content/bahasa-melayu.json`. Copy `sejarah.json` as a template and replace the chapters with your own.

2. **Register it** in `src/lib/content.js`:

```js
import sejarah from '../content/sejarah.json'
import bahasaMelayu from '../content/bahasa-melayu.json'  // ← add

export const CONTENT = {
  sejarah,
  'bahasa-melayu': bahasaMelayu,                          // ← add
}
```

3. **Activate the subject card** in `src/content/subjects.js` — find the entry and change `active: false` → `active: true`.

4. Save → commit → push. Done.

### 🏫 Add Form 1–4

Open `src/content/subjects.js` and flip the relevant `FORMS` entry's `active` to `true`. Then duplicate any subject content file for that form.

### 🌐 Adding the EN translation (DLP subjects)

For STEM/DLP subjects, structure the JSON with both languages. The simplest pattern:

```json
{
  "title": { "bm": "Bab 1 – Daya & Gerakan", "en": "Chapter 1 – Forces & Motion" },
  "blurb": { "bm": "...", "en": "..." },
  "topics": [{ "id": "1.1", "title": { "bm": "...", "en": "..." }, "notes": { "bm": "...", "en": "..." } }]
}
```

Then update `Chapter.jsx` to read `chapter.title[lang]` instead of `chapter.title`. (Sejarah is BM-only so it uses plain strings.)

---

## 🎨 Customisation

| What                         | Where                                    |
| ---------------------------- | ---------------------------------------- |
| Colors / theme               | `tailwind.config.js`                     |
| Fonts                        | `index.html` (Google Fonts) + Tailwind   |
| UI strings (BM/EN)           | `src/lib/i18n.js`                        |
| Subject icons (lucide-react) | `src/content/subjects.js` → `icon` field |
| Site title / meta            | `index.html`                             |

---

## 🤝 Contributing

PRs welcome! Fork → branch → edit JSON → commit → PR.
For a new subject, please follow the JSON schema above so all 5 tabs work consistently.

---

## 📜 License

MIT — free to fork, modify, and re-host. Attribution appreciated but not required.

---

## 🙏 Credits

- Inspired by [Save My Exams](https://www.savemyexams.com)
- Notes follow the **KSSM** (Kurikulum Standard Sekolah Menengah) syllabus
- Built with [Vite](https://vitejs.dev), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [lucide-react](https://lucide.dev)
