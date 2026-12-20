#!/usr/bin/env node
// Convert every Paper 1 PDF already on disk that has a real text layer, and
// register the ones that pass the converter's own checks.
//
//   node tools/papers/backlog.mjs [--dry-run] [--years=2024,2025] [--limit=20]
//
// Nothing here weakens the converter: each file goes through
// `to-json.mjs --figures --no-ocr`, exactly as it runs by hand. A scan (no text
// layer) is left alone and listed as refused, never OCR'd. A file that fails a
// gate stays refused and is listed with its reason.
//
// Two outputs besides the paper JSONs:
//   papers/reports/backlog-summary.json   machine-readable totals and refusals
//   papers/reports/backlog-summary.md     the same, for reading
//   frontend/src/content/trials/backlog.js  TRIALS/LOADERS entries, regenerated
//                                           whole on every run, so a re-run
//                                           never adds a duplicate entry.

import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { canonicalSubject, trialIdentity, trialIdFor, slugify, PLACES } from './to-json.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const PAPERS = path.join(ROOT, 'papers')
const CONTENT = path.join(ROOT, 'frontend/src/content/trials')
const REPORTS = path.join(ROOT, 'papers/reports')
const SUMMARY_JSON = path.join(REPORTS, 'backlog-summary.json')
const SUMMARY_MD = path.join(REPORTS, 'backlog-summary.md')
const INDEX_MODULE = path.join(CONTENT, 'backlog.js')

// Agreed scope: Paper 1 only, and these three subjects are out.
const SKIP_SUBJECTS = new Set(['Bahasa Inggeris', 'Bahasa Melayu', 'Matematik Tambahan'])
// Agreed scope: nothing before 2021 goes on the site.
const MIN_YEAR = 2021

// Subject codes printed on the paper header, from the papers themselves.
const SUBJECT_INFO = {
  Matematik: { code: '1449', duration: '1 hour 30 minutes' },
  Sains: { code: '1511', duration: '1 hour 15 minutes' },
  Biologi: { code: '4551', duration: '1 hour 15 minutes' },
  Fizik: { code: '4531', duration: '1 hour 15 minutes' },
  Kimia: { code: '4541', duration: '1 hour 15 minutes' },
  Sejarah: { code: '1249', duration: '1 hour' },
  Geografi: { code: '2280', duration: '1 hour 15 minutes' },
  'Prinsip Perakaunan': { code: '3756', duration: '1 hour 15 minutes' },
  Perniagaan: { code: '3766', duration: '1 hour 15 minutes' },
  Ekonomi: { code: '3757', duration: '1 hour' },
  'Pendidikan Islam': { code: '1223', duration: '1 hour 15 minutes' },
  'Pendidikan Moral': { code: '1225', duration: '1 hour' },
  'Bahasa Cina': { code: '6351', duration: '1 hour 15 minutes' },
  'Sains Komputer': { code: '3767', duration: '1 hour 15 minutes' },
}
const DEFAULT_DURATION = '1 hour 15 minutes'

const opts = { dryRun: false, years: null, limit: 0, concurrency: 3, help: false }
for (const arg of process.argv.slice(2)) {
  if (arg === '--dry-run') opts.dryRun = true
  else if (arg === '--help' || arg === '-h') opts.help = true
  else if (arg.startsWith('--years=')) opts.years = arg.slice(8).split(',').map(Number)
  else if (arg.startsWith('--limit=')) opts.limit = Number(arg.slice(8))
  else if (arg.startsWith('--concurrency=')) opts.concurrency = Number(arg.slice(14))
}

if (opts.help) {
  console.log(`Usage: node tools/papers/backlog.mjs [options]

  --years=2024,2025   only these years
  --limit=<n>         stop after n papers (for a trial run)
  --concurrency=<n>   papers converted at once (default 3)
  --dry-run           list what would run, convert nothing

Paper 1 only, no OCR: a PDF without a text layer is listed as refused.`)
  process.exit(0)
}

// --- walking ------------------------------------------------------------------

const isScheme = (name) => /skema|jawapan|answer|marking/i.test(name)
const isPaper2 = (name) => /\b(k2|paper\s*2|kertas\s*2|p2)\b/i.test(name.replace(/\.[^.]+$/, ''))

function subjectFolder(name) {
  const known = canonicalSubject(name)
  if (known) return known
  // Folder spellings the converter's own map does not carry.
  const key = String(name || '').replace(/[_()/]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase()
  if (/^add\s*maths?$/i.test(key)) return 'Matematik Tambahan'
  if (/^(bm|bahasa melayu)$/i.test(key)) return 'Bahasa Melayu'
  if (/english|inggeris/i.test(key)) return 'Bahasa Inggeris'
  return null
}

async function findPapers() {
  const found = []
  const walk = async (dir) => {
    let entries
    try {
      entries = await fs.readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        // Answer-key folders and the review/draft folders hold no paper.
        if (/^(drafts|reports)$/i.test(entry.name)) continue
        if (isScheme(entry.name)) continue
        await walk(full)
      } else if (/\.pdf$/i.test(entry.name)) {
        if (isScheme(entry.name) || isPaper2(entry.name)) continue
        found.push(full)
      }
    }
  }
  await walk(PAPERS)
  return found.sort()
}

// The subject a file belongs to, from its folder. A file whose folder names no
// subject we know (a module pack, an answer bundle) is not a paper we can place.
function subjectOf(file) {
  const parts = path.relative(ROOT, file).split(path.sep).slice(1, -1)
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const subject = subjectFolder(parts[i])
    if (subject) return subject
  }
  return null
}

// Words a state-level folder adds beyond the state itself: "Johor Kluang" →
// "Kluang", "Sarawak SMK Rosli Dhoby" → "SMK Rosli Dhoby". Used to keep two
// districts of one state apart in the id, and to name the district.
function extrasOf(file, identity) {
  const parts = path.relative(ROOT, file).split(path.sep)
  const rest = parts.slice(1, -1)
  if (!/^20\d{2}$/.test(rest[0] ?? '')) return null
  const words = rest.slice(2).join(' ')
  if (!words) return null
  let text = words
  if (identity.place) {
    text = text.replace(new RegExp(identity.place.replace(/ /g, '\\s+'), 'gi'), ' ')
  }
  // "Penang" adds nothing to "Pulau Pinang".
  for (const alias of ['Penang', 'WP Kuala Lumpur', 'KL']) {
    text = text.replace(new RegExp(`\\b${alias.replace(/ /g, '\\s+')}\\b`, 'gi'), ' ')
  }
  text = text.replace(/\bset\s*[12]\b/gi, ' ').replace(/\s+/g, ' ').trim()
  return text || null
}

async function registeredIds() {
  // The papers a human already picked, by hand, in index.js. They stay.
  const source = await fs.readFile(path.join(CONTENT, 'index.js'), 'utf8')
  const ids = new Set()
  for (const match of source.matchAll(/^ {4}id: '([^']+)',$/gm)) ids.add(match[1])
  return ids
}

// --- converting ---------------------------------------------------------------

function run(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { cwd: ROOT })
    let out = ''
    child.stdout.on('data', (chunk) => (out += chunk))
    child.stderr.on('data', (chunk) => (out += chunk))
    child.on('close', (code) => resolve({ code, out }))
  })
}

function reasonFor(report) {
  const notes = report.notes || []
  if (report.status === 'needs-ocr') return 'scan with no text layer (no OCR run)'
  if (report.status === 'not-paper-1') {
    if (/marking scheme/i.test(notes.join(' '))) return 'file is a marking scheme, not a paper'
    if (/Kertas 2|Paper 2/i.test(notes.join(' '))) return 'file is Paper 2, not Paper 1'
    return 'no A–D option structure (essay paper or letters not in the text)'
  }
  if (report.status === 'no-answers') {
    if (/no scheme/i.test(notes.join(' '))) return 'no marking scheme found'
    return 'no answer could be read from the scheme'
  }
  const note = notes.find((line) => line.startsWith('refused: ')) || notes[0] || report.status
  const text = note.replace(/^refused: /, '')
  if (/found \d+ questions, expected/.test(text)) return 'question count does not match'
  if (/picture could not be boxed/.test(text)) return 'figure could not be cropped'
  if (/picture-only options/.test(text)) return 'picture options with no crop'
  if (/without a stem/.test(text)) return 'question without a stem'
  if (/no scheme, so every answer/.test(text)) return 'no marking scheme found'
  if (/parse error/.test(text)) return 'parse error'
  if (/could not derive a trial id/.test(text)) return 'no subject/year in path or text'
  if (/no questions could be read/.test(text)) return 'no questions read'
  if (/no option strip/.test(text)) return 'picture options with no crop'
  const problems = notes.find((line) => /^questions\[/.test(line))
  if (problems) return 'paper JSON failed validation'
  return 'other refusal'
}

async function convertOne(file, id) {
  const tmpReport = path.join(os.tmpdir(), `smspm-backlog-${id}.json`)
  const base = [
    path.join(ROOT, 'tools/papers/to-json.mjs'),
    file,
    '--figures',
    '--no-ocr',
    '--force',
    `--id=${id}`,
    `--report=${tmpReport}`,
  ]
  let result = await run(base)
  let report
  try {
    const parsed = JSON.parse(await fs.readFile(tmpReport, 'utf8'))
    report = parsed.files[0]
  } catch {
    report = { file: path.relative(ROOT, file), status: 'failed', notes: ['no report written'], questionsFound: 0, expected: 40 }
  }
  // Science and Physics often print 50 questions; the converter takes that as
  // an argument, not a gate. Retry once at 50 when that is what was found.
  if (report.status === 'failed' && report.questionsFound === 50 && report.expected !== 50) {
    result = await run([...base, '--expected=50'])
    try {
      const parsed = JSON.parse(await fs.readFile(tmpReport, 'utf8'))
      report = parsed.files[0]
    } catch {
      /* keep the first report */
    }
  }
  await fs.rm(tmpReport, { force: true })
  return { report, log: result.out }
}

function titleCase(text) {
  const keepUpper = new Set(['MRSM', 'SBP', 'SMK', 'SMKA', 'SABK', 'MPSM', 'JUJ', 'SPM', 'SMJK', 'K1'])
  return String(text)
    .replace(/[_]+/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      keepUpper.has(word.toUpperCase())
        ? word.toUpperCase()
        : word.length <= 3 && /^[A-Z0-9]+$/.test(word)
          ? word
          : word[0].toUpperCase() + word.slice(1).toLowerCase(),
    )
    .join(' ')
}

async function main() {
  const all = await findPapers()
  const registered = await registeredIds()

  const candidates = []
  const ignored = { subject: 0, beforeYear: 0, unplaceable: 0, registered: 0, duplicate: 0 }
  const seen = new Map()
  // The site often stores one paper twice, under its site name and its
  // original file name. Identical bytes are one paper, so it is converted once.
  const digests = new Map()

  for (const file of all) {
    const base = path.basename(file, path.extname(file))
    const identity = trialIdentity(file, [base])
    const subject = subjectOf(file) ?? identity.subject
    if (subject && SKIP_SUBJECTS.has(subject)) {
      ignored.subject += 1
      continue
    }
    if (opts.years && !opts.years.includes(identity.year)) continue
    if (Number(identity.year) < MIN_YEAR) {
      ignored.beforeYear += 1
      continue
    }
    if (!subject) {
      ignored.unplaceable += 1
      continue
    }
    // A folder like "Johor Kluang" names the state and the district together,
    // which the converter's own place list does not split. Without this the
    // paper would be filed under "Other" with "Johor Kluang" as its district.
    if (!identity.place) {
      const parts = path.relative(ROOT, file).split(path.sep)
      const folder = /^20\d{2}$/.test(parts[1] ?? '') ? parts[3] ?? '' : path.basename(path.dirname(file))
      const hit = [...PLACES]
        .sort((a, b) => b.length - a.length)
        .find((place) => new RegExp(`^${place.replace(/ /g, '\\s+')}\\b`, 'i').test(folder))
      if (hit) identity.place = hit
    }
    const digest = createHash('sha256').update(await fs.readFile(file)).digest('hex')
    if (digests.has(digest)) {
      ignored.duplicate += 1
      continue
    }
    digests.set(digest, file)
    const plain = trialIdFor(identity)
    if (!plain) {
      ignored.unplaceable += 1
      continue
    }
    const extras = extrasOf(file, identity)
    let id = plain
    if (extras) {
      const bits = [slugify(identity.subject)]
      if (identity.place) bits.push(slugify(identity.place))
      if (identity.set) bits.push(`set${identity.set}`)
      bits.push(slugify(extras))
      bits.push(String(identity.year))
      id = bits.filter(Boolean).join('-')
    }
    if (registered.has(id)) {
      ignored.registered += 1
      continue
    }
    if (seen.has(id)) {
      let n = 2
      while (seen.has(`${id}-${n}`)) n += 1
      id = `${id}-${n}`
    }
    if (seen.has(id)) continue
    const entry = {
      file,
      id,
      subject,
      year: identity.year,
      place: identity.place,
      set: identity.set,
      // "Johor Bahru" is one district name; "Bahru" alone is not.
      district: extras ? titleCase(extras) === 'Bahru' ? 'Johor Bahru' : titleCase(extras) : null,
    }
    seen.set(id, entry)
    candidates.push(entry)
  }

  const queue = opts.limit ? candidates.slice(0, opts.limit) : candidates
  console.log(
    `backlog: ${all.length} PDFs on disk · ${candidates.length} Paper 1 candidates · ${ignored.subject} skipped by subject · ${ignored.beforeYear} before 2021 · ${ignored.registered} already in the app · ${ignored.duplicate} identical copies · ${ignored.unplaceable} with no subject`,
  )
  if (opts.dryRun) {
    for (const entry of queue)
      console.log(`  would convert ${entry.id}  [${entry.place ?? 'no place'}]  ${path.relative(ROOT, entry.file)}`)
    return
  }

  const results = []
  // Two different files can still hold the same paper (a re-export, or a copy
  // with the scheme pages added). Each converted paper is compared here, so a
  // paper is never listed twice.
  const byBody = new Map()
  const duplicates = []
  const total = queue.length
  let done = 0
  // The reports and the generated index are rewritten as the run goes, so a
  // run that is stopped still leaves a true record of what it did.
  let lastCheckpoint = 0
  const checkpoint = async (force = false) => {
    if (!force && Date.now() - lastCheckpoint < 15000) return
    lastCheckpoint = Date.now()
    await writeOutputs(all.length, ignored, results, duplicates, total)
  }
  const worker = async () => {
    while (queue.length) {
      const entry = queue.shift()
      const { report } = await convertOne(entry.file, entry.id)
      done += 1
      const ok = report.status === 'ok' && report.written
      const row = {
        id: entry.id,
        subject: entry.subject,
        year: entry.year,
        place: entry.place,
        district: entry.district,
        file: path.relative(ROOT, entry.file),
        status: ok ? 'converted' : 'refused',
        reason: ok ? null : reasonFor(report),
        questions: report.questionsFound ?? 0,
        answers: report.answersMatched ?? 0,
        figures: (report.cropped || []).length,
        note: ok ? null : (report.notes || []).find((line) => line.startsWith('refused:')) || (report.notes || [])[0] || null,
      }
      if (ok) {
        const file = path.join(CONTENT, `${entry.id}.paper1.json`)
        // The id is the one field that differs between two copies, so it is not
        // part of the comparison.
        const paper = JSON.parse(await fs.readFile(file, 'utf8'))
        const key = createHash('sha256')
          .update(JSON.stringify({ ...paper, id: null }))
          .digest('hex')
        const first = byBody.get(key)
        if (first) {
          duplicates.push({ id: entry.id, sameAs: first.id, file: row.file })
          row.status = 'duplicate'
          await fs.rm(file, { force: true })
          await fs.rm(path.join(ROOT, 'frontend/public/trials', entry.id), { recursive: true, force: true })
        } else {
          byBody.set(key, row)
        }
      }
      results.push(row)
      console.log(
        `[${done}/${queue.length + done}] ${ok ? 'ok  ' : 'no  '} ${entry.id}${ok ? '' : ` — ${row.reason}`}`,
      )
      await checkpoint()
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, opts.concurrency) }, worker))

  await checkpoint(true)
}

// --- outputs ------------------------------------------------------------------

const REFUSAL_ORDER = [
  'scan with no text layer (no OCR run)',
  'question count does not match',
  'figure could not be cropped',
  'no A–D option structure (essay paper or letters not in the text)',
  'no answer could be read from the scheme',
  'no marking scheme found',
  'picture options with no crop',
  'no questions read',
  'question without a stem',
  'file is a marking scheme, not a paper',
  'file is Paper 2, not Paper 1',
  'parse error',
  'paper JSON failed validation',
  'no subject/year in path or text',
  'other refusal',
]

function byKey(rows, key) {
  const map = new Map()
  for (const row of rows) {
    const name = typeof key === 'function' ? key(row) : row[key]
    if (!map.has(name)) map.set(name, { converted: 0, refused: 0 })
    map.get(name)[row.status === 'converted' ? 'converted' : 'refused'] += 1
  }
  return [...map].sort(([a], [b]) => String(a).localeCompare(String(b)))
}

function trialEntry(row) {
  const info = SUBJECT_INFO[row.subject] || {}
  const count = row.questions
  const district = row.district && row.district !== row.place ? row.district : null
  const placeLabel = district ? `${row.place} ${district}` : row.place || ''
  const figures = row.figures > 0
  return {
    id: row.id,
    subject: row.subject,
    subjectSlug: slugify(row.subject),
    code: info.code || '',
    year: row.year,
    state: row.place || 'Other',
    ...(district ? { district } : {}),
    language: 'bm',
    source: `${row.year} ${placeLabel} ${row.subject} Paper 1`,
    blurb: `The full ${placeLabel} ${row.subject} trial, Paper 1: ${numberWord(count)} multiple-choice questions${figures ? ' with the paper’s own diagrams' : ''}, marked at the end like the real paper.`,
    papers: [
      {
        id: 'paper-1',
        name: 'Paper 1',
        code: info.code ? `${info.code}/1` : '',
        kind: 'mcq',
        duration: info.duration || DEFAULT_DURATION,
        marks: count,
        count,
        description: `${count} multiple-choice questions`,
        note: 'Answer all questions. Answers are marked at the end, like the real paper.',
      },
    ],
  }
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
function numberWord(n) {
  const small = { 20: 'twenty', 25: 'twenty-five', 30: 'thirty', 35: 'thirty-five', 40: 'forty', 45: 'forty-five', 50: 'fifty', 60: 'sixty' }
  if (small[n]) return small[n]
  if (n < WORDS.length) return WORDS[n]
  return String(n)
}

async function writeOutputs(found, ignored, results, duplicates, total) {
  const converted = results.filter((row) => row.status === 'converted')
  const refused = results.filter((row) => row.status === 'refused')
  const counted = [...converted, ...refused]
  const reasonCounts = new Map()
  for (const row of refused) reasonCounts.set(row.reason, (reasonCounts.get(row.reason) || 0) + 1)
  const reasons = [...reasonCounts]
    .sort((a, b) => b[1] - a[1] || REFUSAL_ORDER.indexOf(a[0]) - REFUSAL_ORDER.indexOf(b[0]))
    .map(([reason, count]) => ({ reason, count }))

  const summary = {
    generatedAt: new Date().toISOString(),
    scope: 'Paper 1 only, 2021 onwards, text-layer PDFs only (no OCR). Bahasa Inggeris, Bahasa Melayu and Matematik Tambahan are out.',
    found,
    paper1Candidates: total,
    processed: converted.length + refused.length,
    converted: converted.length,
    refused: refused.length,
    skipped: { ...ignored, identicalCopies: duplicates.length },
    duplicates,
    perSubject: byKey(counted, 'subject').map(([subject, counts]) => ({ subject, ...counts })),
    perYear: byKey(counted, 'year').map(([year, counts]) => ({ year, ...counts })),
    reasons,
    refusalList: refused
      .slice()
      .sort((a, b) => a.reason.localeCompare(b.reason) || a.id.localeCompare(b.id))
      .map((row) => ({ id: row.id, subject: row.subject, year: row.year, file: row.file, reason: row.reason })),
  }

  await fs.mkdir(REPORTS, { recursive: true })
  await fs.writeFile(SUMMARY_JSON, `${JSON.stringify(summary, null, 2)}\n`)

  const md = []
  md.push('# Paper backlog', '')
  md.push(`Generated ${summary.generatedAt}.`)
  md.push('')
  md.push(
    summary.processed < total
      ? `**This run was stopped early.** It finished ${summary.processed} of ${total} papers.`
      : 'All candidates were processed.',
  )
  md.push('')
  md.push(summary.scope, '')
  md.push(`- PDFs on disk: **${found}**`)
  md.push(`- Paper 1 candidates: **${summary.paper1Candidates}**`)
  md.push(`- Processed: **${summary.processed}**`)
  md.push(`- Converted: **${summary.converted}**`)
  md.push(`- Refused: **${summary.refused}**`)
  md.push(`- Skipped by subject: ${ignored.subject}`)
  md.push(`- Left out, before 2021: ${ignored.beforeYear}`)
  md.push(`- Already in the app (left alone): ${ignored.registered}`)
  md.push(`- Identical copies of a paper already in the list: ${ignored.duplicate + duplicates.length}`)
  md.push(`- No subject in the path: ${ignored.unplaceable}`)
  md.push('', '## Per subject', '', '| Subject | Converted | Refused |', '|---|---:|---:|')
  for (const row of summary.perSubject) md.push(`| ${row.subject} | ${row.converted} | ${row.refused} |`)
  md.push('', '## Per year', '', '| Year | Converted | Refused |', '|---|---:|---:|')
  for (const row of summary.perYear) md.push(`| ${row.year} | ${row.converted} | ${row.refused} |`)
  md.push('', '## Refusal reasons', '', '| Reason | Papers |', '|---|---:|')
  for (const row of reasons) md.push(`| ${row.reason} | ${row.count} |`)
  md.push('', '## Every refused paper', '', '| Paper id | Subject | Year | Reason | File |', '|---|---|---:|---|---|')
  for (const row of summary.refusalList) {
    md.push(`| \`${row.id}\` | ${row.subject} | ${row.year} | ${row.reason} | \`${row.file}\` |`)
  }
  md.push('')
  await fs.writeFile(SUMMARY_MD, md.join('\n'))

  const entries = converted
    .slice()
    .sort((a, b) => a.subject.localeCompare(b.subject) || b.year - a.year || a.id.localeCompare(b.id))
  const module = [
    '// Generated by tools/papers/backlog.mjs — do not edit by hand.',
    '// One entry per paper the backlog batch converted. Re-running the batch',
    '// rewrites this file whole, so no entry is ever added twice.',
    '',
    'export const BACKLOG_TRIALS = [',
    ...entries.map((row) => `  ${JSON.stringify(trialEntry(row))},`),
    ']',
    '',
    'export const BACKLOG_LOADERS = {',
    ...entries.map(
      (row) => `  '${row.id}': { 'paper-1': () => import('./${row.id}.paper1.json') },`,
    ),
    '}',
    '',
  ].join('\n')
  await fs.writeFile(INDEX_MODULE, module)

  console.log(
    `\nbacklog: found ${found} · converted ${converted.length} · refused ${refused.length} · wrote ${path.relative(ROOT, SUMMARY_MD)} and ${path.relative(ROOT, INDEX_MODULE)}`,
  )
}

main().catch((err) => {
  console.error(`backlog: fatal: ${err.stack || err.message}`)
  process.exitCode = 1
})
