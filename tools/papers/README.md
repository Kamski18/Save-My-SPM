# Trial paper downloader

Mirrors [trial.spmpaper.me](https://trial.spmpaper.me) onto this Mac and keeps
it up to date on its own. The source is a plain PHP directory listing (no
login, no JavaScript), so this is an ordinary recursive crawl.

Nothing here is used by the site at build time, and nothing leaves the machine:
no API keys, no services, no network calls other than the paper site itself.

## Run it by hand

```sh
npm run papers:download                        # whole site, Paper 1 only (default)
npm run papers:download -- --paper=both        # every paper, both papers
npm run papers:download -- --dir=2026          # one folder only
npm run papers:download -- --dir="2025/Matematik (Mathematics)/Johor" --delay=500
```

`--dir` takes the folder path as written on the site (decoded, not
`?dir=`-encoded). `--paper=1` (default), `--paper=2` or `--paper=both` picks the
paper from the PDF filename before anything is requested. Other flags:
`--out=<dir>` (default `papers/`), `--log-dir=<dir>` (default `logs/`),
`--delay=<ms>` between requests (default 1000), `--no-verify` (size check only,
no hashing).

### Paper 1 filter

The filename decides the paper: `Paper 1`, `Kertas 1`, `K1`, `K 1`, `P1` and
their marking-scheme variants (`SKEMA KERTAS 1`, `K1 Skema`, `Jawapan K1`) all
count as Paper 1. `Kertas 2`, `K2`, `P2` count as Paper 2. A lone `K`/`P` only
counts when the digit follows it, so a `Set 1` tail never decides the paper.

Files that name no paper at all (`2025 Kedah Matematik.pdf`, `SKEMA KEDAH
2025.pdf`) are **not** fetched under `--paper=1`, because nothing identifies
them as Paper 1. They are counted in `status.json` (`filteredForPaper`,
`filteredFiles`) so you can review them; run `--paper=both` to take everything.

Filtering happens at crawl time, so skipped files are never requested. On start
the manifest is pruned to match the current filter: a Paper 2 entry downloaded
earlier is removed from the manifest (the PDF stays on disk) and cannot
affect the run. A later `--paper=both` adopts those files without
downloading them again.

The shortest real run on a fresh machine is a single state folder:

```sh
npm run papers:download -- --dir="2025/Matematik (Mathematics)/Johor"
```

## Where files land

```
papers/<year>/<subject>/<state>/<set>/<file>.pdf
papers/.manifest.json     source URL, local path, size, sha256, downloadedAt
papers/status.json        last run time, counts, failing URLs
logs/papers-YYYY-MM-DD.log
```

Root-level files (such as `_Jadual_SPM_2026.pdf`) land directly under
`papers/`. Folder and file names keep their original spaces, brackets and
Malay names, so `papers/2025/Matematik (Mathematics)/Johor/Set 1/…` is exactly
what the site shows.

`papers/` and `logs/` are git-ignored.

## How re-runs behave

Every run re-crawls the listing (that is the only way to see new papers) and
then, for each PDF:

- manifest entry + file present with matching size and sha256 → **skipped**;
- manifest entry but the file is missing, truncated or edited → **downloaded
  again**;
- file present with no manifest entry (e.g. the manifest was deleted) →
  **adopted**, hashed and recorded, never re-downloaded.

Downloads are written to `<file>.pdf.part` and renamed into place, so a killed
run never leaves a half file where the real one should be. The manifest is
flushed every 20 downloads and on Ctrl-C, so an interrupted run resumes where
it stopped instead of starting over.

Requests are sequential with a ~1s pause, use a desktop User-Agent, and retry
5xx/timeouts three times with backoff. Only same-host folders and same-host
`.pdf` links are followed; every folder is visited at most once.

At the end one line is printed (and logged):

```
papers: new=8 skipped=0 failed=0 filtered=16 duration=11.4s total=8
```

`filtered` is how many PDFs were passed over by `--paper`.

Any failure is printed as `failed: <url>` on stderr and listed in the log and
in `status.json`. The process exits 1 if anything failed.

## Schedule it (daily, while you are away)

```sh
npm run papers:agent:install              # daily at 03:30 local time
npm run papers:agent:install -- 4 15      # or 04:15
```

That writes `~/Library/LaunchAgents/com.spmpaper.trialpapers.plist` and loads
it. `RunAtLoad` is on, so the job also runs once right after install and
launchd replays a missed run when the Mac wakes.

Check it:

```sh
launchctl print gui/$(id -u)/com.spmpaper.trialpapers | head -20
tail -n 20 logs/papers-$(date +%Y-%m-%d).log
cat papers/status.json
```

Change the time: re-run `npm run papers:agent:install -- <hour> <minute>`; it
replaces and reloads the agent. To see the plist it would write without
installing anything, add `--dry-run`:

```sh
sh tools/papers/install-agent.sh --dry-run 4 15
```

Remove it:

```sh
npm run papers:agent:uninstall
```

Downloaded files, the manifest, the status file and the logs stay on disk.

The agent runs `node` from whatever path was on `PATH` at install time. If you
switch Node versions (nvm, Homebrew upgrades), re-run the install command.

## PDF → paper JSON (`tools/papers/to-json.mjs`)

Converts a Paper 1 PDF plus its marking scheme into the JSON the app already
loads:

```json
{ "id": "matematik-kedah-2026", "paperId": "paper-1",
  "questions": [ { "n": 1, "stem": "…", "choices": ["…","…","…","…"], "answer": 4 } ] }
```

```sh
npm run papers:to-json -- "papers/<year>/<subject>/<state>/<file>.pdf"
npm run papers:to-json -- --dir=papers/2025 --dry-run --report
npm run papers:to-json -- <paper.pdf> --scheme=<scheme.pdf> --force
```

| Flag | Meaning |
|---|---|
| `--dir=<dir>` | walk every Paper 1 PDF under a folder (schemes are auto-paired) |
| `--scheme=<pdf>` | use this marking scheme instead of the sibling it finds |
| `--out=<dir>` | where the JSON goes (default `frontend/src/content/trials`) |
| `--id=<trial-id>` | override the id taken from the folder path |
| `--expected=<n>` | question count to check (default 40; Science/Physics are often 50) |
| `--force` | overwrite an existing `<trial-id>.paper1.json` |
| `--figures` | crop the paper's diagrams and picture options into `frontend/public/trials/<trial-id>/` |
| `--draft` | write a review draft of what was read, with a flag and a reason on each bad question, to `papers/drafts/<trial-id>/` (JSON, report, page pictures, `preview.html`). Never registered in the app |
| `--dry-run` | parse and report, write nothing |
| `--report[=<path>]` | write the JSON report (default `papers/reports/<trial-id>.report.json`) |
| `--json` | print the generated paper to stdout |
| `--no-ocr` | do not run OCR on a scanned PDF |
| `--ocr-engine=<e>` | `tesseract` (default) or `vision` (Apple's own reader, macOS) |
| `--ocr-dpi=<n>` | resolution of the page image for OCR (default 300) |
| `--ocr-psm=<n>` | Tesseract page layout mode, 0–13 (default 3; unused by `vision`) |

**Trial id.** From the folder path: `<subject>-<place>-<year>`, with a `-set1`
part when the folder or file names a set — `papers/2025/Matematik
(Mathematics)/Johor/Set 2/…` → `matematik-johor-set2-2025`. Site folder names
are normalised (`Matematik (Mathematics)` → `Matematik`, `Pendidkan Islam` →
`Pendidikan Islam`, `BM` → `Bahasa Melayu`, …). Flat subject folders fall back
to the year and place in the filename.

**Refusals.** The converter writes nothing and exits 1 when: the PDF is a scan
and OCR is off or unavailable (`needs-ocr`), the question count does not match
`--expected`, any question has fewer than four text choices, a question's
options are pictures (`image-options`), or no scheme was found (`no-answers`).
Answers that cannot be read unambiguously are written as `null` and listed in
the report rather than guessed.

**Drafts (`--draft`).** A paper that fails a gate can be written as a draft
instead. The draft keeps every question that was read and adds one flagged
placeholder for each question number that was not read. Each bad question gets
a flag with a reason: `missing-option-letter` (and which letters),
`number-not-read`, `no-answer`, `table-options`, `no-stem` or
`figure-or-table`. A missing letter or answer is left empty, never filled from
position or from a neighbour. The draft is not a paper: it is written to
`papers/drafts/<trial-id>/` (git-ignored with `papers/`), and the converter
does not add anything to `TRIALS`/`LOADERS`. Open `preview.html` in that folder
to review it: one row per question, the page picture beside it, bad questions
in red.

**Scanned papers (OCR).** A PDF with no usable text layer is rendered page by
page at 300 dpi and read with Tesseract. The OCR text goes into the same
parser, the same objective-paper gate and the same answer reader as a normal
PDF. The marking scheme is read the same way when it is a scan.

Install Tesseract and the Malay language data once:

```sh
brew install tesseract tesseract-lang
```

The converter reads Malay and English together (`-l msa+eng`, or `eng` alone if
the Malay data is missing). It needs no other program: pages are rendered with
the same `pdfjs-dist` and `@napi-rs/canvas` the figure cropper uses.

**Apple Vision (`--ocr-engine=vision`).** On macOS the pages can be read with
the system text recogniser instead of Tesseract. A small Swift helper
(`tools/papers/vision-ocr.swift`) is built once into `.cache/vision/` and run
on the page images; it prints each line with its box and confidence. Vision
finds the question numbers Tesseract drops, but it reads single option letters
as their own lines and often misses one (A or C) in a block, so most questions
fail the four-choice gate. On 2026 Perlis Geografi it read 39 of 40 questions
and 34 answers (Tesseract: 39 questions, 0 answers), but only 6 of its 40
option blocks had all four letters. On 2026 Perlis Biologi it read 39 questions
and 25 answers, and 31 of the 39 blocks had four letters; 14 answers were still
missing. Neither paper is writable. It is kept for experiments, not for the normal run.

Tesseract's page layout mode changes what it finds. Mode 3 (the default) treats
the page as columns and often drops the lone option letters in the left column.
Mode 4 (a single column of text) keeps them and keeps the paragraph language
tag. On the 2026 Prinsip Perakaunan (Kuala Lumpur) paper, mode 4 read all 40
questions and 39 answers, against 36 questions and 36 answers with mode 3. A
higher render (400 dpi) was worse, not better.

Tesseract gives every word a confidence from 0 to 100, and that score decides
what may be written. The report marks the paper and every question:

```json
"ocr": { "used": true, "name": "tesseract", "version": "5.5.5",
         "languages": "msa+eng", "dpi": 300, "words": 1198,
         "weakWords": 78, "confidence": 89 },
"questionConfidence": [ { "n": 1, "words": 26, "low": 1, "confidence": 92 } ]
```

The paper is refused with `ocr-low-confidence` when its own confidence is
below 75, or when any question is below 60. A question number that OCR lost is
not filled in: the next question starts where its own number says, the gap is
therefore visible, and the count gate refuses the paper. A choice, a letter or
a formula is never repaired or guessed.

Tesseract's own layout analysis sometimes drops a question number that sits in
the left margin, and reads `C` as `Cc` or `Co`. Those papers are refused; they
are not written with a guessed letter.

**Column and table layouts.** A paper often prints an option block as a grid: a
column of letters and a column of values, or two options on each row (A and C
above B and D). A marking scheme prints its answers the same way. Read line by
line, the two columns arrive as two separate runs, so no letter can be matched
to its value. `tools/papers/columns.mjs` reads a page as rows of cells instead:
lines on one baseline become one row, a wide gap inside a line splits it into
cells, and the text is then read row by row and left to right. Both readers
supply the same shape, so this works for a PDF with a text layer and for a
scan.

It fixes the order, not the text. A question whose option letters Tesseract did
not read at all stays unreadable: the paper is refused, and the report names the
question. A table drawn with rules is read only where its cells were read.

**Figures (`--figures`).** A Science paper draws its diagram as a picture on
the page, not as text, so the converter crops it out of the PDF at 300 dpi and
records an optional field on the question:

```json
{ "n": 12, "stem": "Rajah 5 menunjukkan…", "choices": ["…"], "answer": 2,
  "figure": { "src": "/trials/sains-batu-pahat-2022/q12.webp", "alt": "Rajah bagi Soalan 12" } }
```

A question whose four options are pictures gets one strip instead, and its
choices stay the letters A–D:

```json
{ "n": 32, "choices": ["A", "B", "C", "D"], "answer": 3,
  "optionFigure": { "src": "/trials/sains-batu-pahat-2022/q32.webp", "alt": "Empat pilihan bergambar bagi Soalan 32" } }
```

The crop is the picture's own box on the page (taken from the PDF's drawing
operators), padded by a few points, so neighbouring text is never inside it.
Background and watermark images are skipped: a real figure is artwork the paper
placed, with no text layer printed across it. A question that names a figure
("Rajah 6") but has no picture box — a graph drawn with vector lines — refuses
the whole paper instead of shipping the question without its picture. Cropped
images are written next to the paper but stay out of git, like `papers/`
itself. The report lists every crop (`cropped`: question, page, rect, bytes) so
the results can be eyeballed.

## Sejarah Paper 2 (`tools/papers/paper2.mjs`)

Converts one Sejarah Paper 2 PDF into the app's Paper 2 JSON shape. The PDF must
hold both the Kertas 2 question pages and the Kertas 2 marking scheme, and must
have a text layer (OCR never runs). Scope is Sejarah only, 2021 onwards.

```sh
node tools/papers/paper2.mjs "papers/2024/Sejarah/Sarawak/<file>.pdf" \
  --id=sejarah-sarawak-serian-2024 --report
```

| Flag | Meaning |
|---|---|
| `--id=<trial-id>` | trial id, also the JSON file name (required in practice) |
| `--out=<dir>` | where the JSON goes (default `frontend/src/content/trials`) |
| `--report` | write `papers/reports/<id>.paper2.report.json` |
| `--dry-run` | parse and check, write nothing |
| `--json` | print the generated paper to stdout |

**What it reads.** Every question number (1–4 in Bahagian A, 5–9 in Bahagian
B), every part (a)/(b)/(c), and the marks printed beside each part. From the
scheme it keeps every marking point and the "Mana-mana …" note verbatim. It
does not read the scheme's prose into a cloze sentence, and it does not guess a
single-word answer: `text` stays empty and `answers`/`bank` stay empty, so a
converted paper is a question-and-scheme paper, not a fill-in-the-blank game.

**Checks.** The paper is refused when a question number, a part, a mark or a
scheme block is missing, when a part's marks do not add up (40 in Bahagian A;
20 per question in Bahagian B, three of five), or when a blank has no answer.
Every part with no word-bank answer is listed as a flag, not filled in.

Registering still follows the app's own rule: add the trial and its loader to
`frontend/src/content/trials/index.js` by hand.

## The whole backlog (`tools/papers/backlog.mjs`)

Converts every Paper 1 already on disk that has a real text layer, and
registers the ones that pass the converter's own checks:

```sh
npm run papers:backlog
npm run papers:backlog -- --years=2024,2025 --limit=20
npm run papers:backlog -- --dry-run
```

Scope is fixed: Paper 1 only, 2021 onwards (older papers are counted and left
out), Bahasa Inggeris, Bahasa Melayu and Matematik Tambahan are out, and **OCR
never runs**, so a scan is refused, not read. Each
file goes through `to-json.mjs --figures --no-ocr --force --id=<id>`, exactly as
it runs by hand, so no gate is lowered. A file found with 50 questions is
retried once with `--expected=50` (Science and Physics often print 50).

One paper stored twice (the site name and the original file name) is converted
once: files with identical bytes are skipped, and two converted papers with the
same questions are collapsed to one.

**Ids.** The folder path decides the paper, with the district added when the
folder carries one: `papers/2025/Sejarah/Johor/Kulai/Set 1/…` →
`sejarah-johor-set1-kulai-2025`. A district already in the id is kept, so two
districts of one state never collide. The papers a human already registered in
`index.js` are left alone.

**Output.**

```
papers/reports/backlog-summary.json   totals, per subject, per year, every refusal
papers/reports/backlog-summary.md     the same, for reading
frontend/src/content/trials/backlog.js  BACKLOG_TRIALS and BACKLOG_LOADERS
```

`index.js` imports those two and spreads them into `TRIALS` and `LOADERS`. The
file is rewritten whole on every run, so a re-run never adds a duplicate entry.
A refused paper is never registered and never hand-fixed: it stays in the
summary with its reason.

**Registering a converted paper.** Writing the JSON is not enough: the app only
loads papers listed in `TRIALS` with a matching `LOADERS` entry in
`frontend/src/content/trials/index.js`. Add both by hand (one `TRIALS` object
with the paper metadata, one loader `() => import('./<trial-id>.paper1.json')`).

**Text, not typesetting.** Stems and choices are plain text with the PDF's
Unicode symbols kept; formulas are **not** rebuilt as `$$KaTeX$$` — that needs
a human/LLM pass. Questions that reference a figure or table are listed in the
report (`figures`), because the app cannot show the image yet.

## Limitations

- PDF-only. Archives or DOCX files on the site are ignored.
- The crawl is sequential, so a full first run over every year takes a while
  (that is deliberate: polite to a free site).
- The converter is a careful heuristic. Two-column option tables are read by
the cell reader; picture options are refused rather than guessed.
- OCR is a last resort for low-quality scans: expect lost question numbers and
  misread choice letters on many 2026 papers, which the confidence and count
gates then refuse. On the 2026 Prinsip Perakaunan (Kuala Lumpur) paper the cell
reader gives 25 of the 36 readable questions four clean choices; the rest fail
because Tesseract dropped the whole letter column, or read C as "Cc".
