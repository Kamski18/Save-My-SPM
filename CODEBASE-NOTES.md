# Codebase Study Notes — Save-My-SPM

Written 2026-11-05 after a fresh full study of the repo. Purpose: re-orient any future
session without re-reading everything. Facts verified against the source on this date.

## What this app is

`Save-My-SPM` — a React SPA of SPM (Malaysia Form 4/5) study material: subject notes,
practice trials (MCQ/cloze papers), topical quizzes, flashcards. Pure frontend (no
backend), content is JSON + Markdown baked into the repo.

## Stack

| Piece | Detail |
|---|---|
| Build | Vite 5 (`npm run build`), dev server `npm run dev` → **port 3000** |
| React | 18.3, `react-router-dom` 7.18 |
| Markdown | `react-markdown` + `remark-gfm` + `remark-math` + `rehype-raw`, KaTeX 0.19 for math |
| Styling | Tailwind 3.4 + heavy custom CSS in `frontend/src/index.css` (1.6k lines), light/dark dual theme |
| Anim | GSAP + `lenis` smooth scroll |
| Tests | `node --test` (`src/lib/*.test.js`) |

## Directory map (what matters)

```
frontend/
  public/images/            ← 262 SVG diagram files (served at /images/*.svg)
  src/
    content/                ← ALL content data
      physics.json          ← Physics FORM 5 (subject-agnostic chapters→topics, questions, quizzes)
      chemistry-form-4.json, chemistry-form-5.json
      addmath_form4.json, math_form5.json ...
      notes/                ← per-subject per-chapter Markdown notes
        physics/            ← EN notes (7.1-quantum-theory-of-light.md, …)
        physics/bm/         ← full Malay mirror (1.1-daya-paduan.md, …)  ← completed Nov 2026
        chemistry/, chemistry-t4/   ← EN notes; bm/ mirrors being written
        addmath-f4/bm/      ← completed earlier
    lib/
      content.js            ← note loading; lang === 'bm' reads topic.notesFileBm mirror
      markdown-processing.js← the custom pre-render pipeline (see below)
      econ-charts.js        ← chart generation used in econ notes
      quiz-choices.js, shuffle.js, search.js, i18n.js … ← UI machinery
    pages/
      Chapter.jsx           ← chapter page: topic sidebar, EN/BM toggle (notesFileBm-driven),
                              `hasBmNotes = topics.some(t => t.notesFileBm)` shows the toggle
      Subject.jsx, Trials.jsx, TrialPaper.jsx, TopicalTopic.jsx …
    components/             ← trial paper components (mcq-paper.jsx, cloze-paper.jsx),
                              trials/trial-cover.jsx, ui/ small widgets
```

## Content wiring pattern

Every topic entry in `*.json`:

```json
{ "id": 1.1, "title": "Resultant Force", "notesFile": "physics/1.1-resultant-force.md" }
// BM mirror added in the Nov 2026 pass:
{ "notesFileBm": "physics/bm/1.1-daya-paduan.md" }
```

`src/lib/content.js` → `lang === 'bm' && topic.notesFileBm` → loads the mirror file.
BM toggle appears on the Chapter page automatically when any topic has `notesFileBm`
(the toggle markup is in `Chapter.jsx`, English copy like `notesLanguageEn` from i18n).

## Markdown authoring conventions (critical)

Notes use **custom command macros**, not raw HTML:

- `\note{...}` → amber side note, `\important{...}`, `\tip{...}`, `\warning{...}`,
  `\info{...}` (can nest `\info{\center{...}}`), `\definition{...}` grey definition box,
  `\center{...}` centred text.
- Renderer: `lib/markdown-processing.js` walks the string, replaces each macro with
  `<div class="md-<name>" data-md-content="…">` (body EMPTY, source stashed in the
  attribute, re-parsed by the React renderer). Nested braces are handled manually.
- Roman-numbered inline lists `(i) (ii)` → converted to `<span class="roman-marker">`.
- `$$…$$` handled by `normalizeMarkdown`; single-line maths wrap OK.
- Tables are GFM — used heavily (E° tables, physical-property tables).

## Image pipeline (the part that matters for diagram redrawing)

Syntax in notes: `![alt](/images/name.svg =0.3x)` →
`preprocessImageSizes()` in `lib/markdown-processing.js` →
`<img src="/images/name.svg" style="width:30%;…">` centred block (margin auto).
Scale suffixes seen: `=0.3x`, `=0.5x`.
There is **also a legacy crop mode** `![x](src =@x1,y1,x2,y2)` which wraps the image
in `<svg class="md-crop-svg" viewBox="…"><image width="612" height="792">` — 612×792 =
scanned Letter pages from the original OCR/TeX-extract pipeline.

Files live in `frontend/public/images/` (referenced from HTML root as `/images/…`).
**Most physics SVGs end in `-cropped.svg`** — hand-cropped slices of TeX-rendered
textbook scans; `zero-resultant.svg` (the one non-suffixed file) contains TeX glyph
paths with `viewBox="235.49 128.15 140.26 76.69"` — genuinely tiny vector crops.

### Theme contract for new SVGs (do not break)

`src/index.css` (lines ~283–302):

```css
html.dark .prose-spm img[src$=".svg"] { filter: invert(1) hue-rotate(180deg) brightness(1.2); }
html.dark .prose-spm svg.md-crop-svg { filter: invert(1) hue-rotate(180deg); }
```

⇒ **Draw new diagrams as black-on-transparent with red/blue accent colours.**
invert+hue-rotate(180) maps black→white, red→red, blue→blue, green→green.
Never use mid-greys (they invert badly), never bake in a background fill.
Accents currently in use: red arrows/labels, some blue. Keep that palette.

### Sizing contract

Notes reference images at 30–50% of column width (~250–420 px on desktop, less on
mobile). Canvas must be tight around the artwork and text must be LARGE relative to
canvas (a 640-wide stroke-text diagram shown at 30% ≈ 190 px needs ≈14–18 px text at
canvas scale to stay legible). Keep `viewBox` as small as the art needs.

## Physics notes inventory (Form 5)

7 chapters, 25 topics (physics.json): 1 Daya & Gerakan II (4 topics), 2 Tekanan (6),
3 Elektrik (4), 4 Elektromagnet (3), 5 Elektronik (3), 6 Nuklear (2), 7 Kuantum (3).
English notes: `notes/physics/*.md`. BM mirror: `notes/physics/bm/*.md` — DONE.
Chapter titles/topics/blurbs in physics.json itself are still English-only.

### Diagram references inside physics notes (26 unique files)

Ch1 (13): `1-2-1..8-cropped.svg` (resultant-force/plane force steps), `same-direction`,
`situation-2`, `situation-3`, `3-step1/2/3/31`, `step4`, `s41..s45`, `zero-resultant.svg`,
`to-right-cropped`, `to-left-cropped`, `box-cropped`, `rocket-cropped` (=0.5x).
Ch2–4: pendulum-and-spring-like diagrams  etc. (see per-topic references; alert: exact
list per topic was collected by grep `/images/[a-z0-9-]*\.svg`).
Ch5–7: remaining 5 svgs.
(Authoritative inventory regenerate with the grep above; ensure any redraw keeps the
SAME filename so no note text needs editing.)

## Design language (for consistency)

Tailwind palette: `paper` cream bg (#F5F1EA-ish), `graphite` text, `navy` primary
(dark theme flips paper/graphite). Notes styling: `md-note` amber, `md-important` red
left-border, serif body (`prose-spm`), chapter pages with `<Rule>` dividers.
No rounded corners; hairline rules; tabular numerals; small-caps labels.

## Current work state (as of 2026-11-05)

1. All ash-grey cropped scans in physics EN+BM notes are slated for REDRAW as clean
   TikZ-inspired SVGs; use the installed skill `latex-drawing-guide`
   (`.agents/skills/latex-drawing-guide/SKILL.md`, from the
   `Auto-Empirical-Research-Skills` repo)
   — TikZ itself doesn't run in the browser; the skill informs the DRAWING STYLE
   (thin strokes, anatomic proportions, TikZ-like arrowheads `<->`, end-labels).
2. Chemistry BM translation was mid-flight: F5 Ch1 (6/6 done: 1.1…1.6), F5 Ch2
   (2.1, 2.2 done; 2.3 written, 2.4 pending) — see write history; ideal to resume
   at `chemistry/bm/2.4-isomers-…md` if that file does not exist yet.
3. Not yet wired: `chemistry-form-5.json` has no `notesFileBm` entries (wiring is the
   final step, same pattern as physics.json).

## Gotchas learned the hard way

- `str_replace` needs exact match; when refactors are confusing use sed but carefully
  (BM suku kata not escaped in bash sed if U+ chars are matched — python is safer).
- BM physics translation terminology sheets: see physics/bm 1.x files; KSSM glossary
  Park: daya paduan, penguraian daya, daya垂 dalam keseimbangan, pemalar spring,
  keanjalan, tekanan air/atmosfera/gas, prinsip Pascal/Archimedes/Bernoulli, arus semula jadi…
- Keep `=` in `=0.3x` — viz pipeline regex.
- The repo previously had a light-mode masthead bug: `bg-navy text-paper` mastheads
  (`trial-cover.jsx`, sections) resisted theming — theme-aware mastheads were fixed by
  moving to bg-paper/bg-ink tokens (see `trial-cover` etc. changed files).
