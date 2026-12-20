#!/usr/bin/env node
// Unattended downloader for SPM trial papers from trial.spmpaper.me.
//
// The site is a PHP recursive directory index: each folder is a page at
// ?dir=<path> and each PDF is a plain link. This crawler walks the tree from
// the root (or from --dir=<path>), mirrors it under papers/, and records every
// file in a manifest so later runs only fetch what is new.
//
// No dependencies: Node 18+ built-in fetch, fs and crypto only.

import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const HOST = 'trial.spmpaper.me'
const BASE = `https://${HOST}/`
const UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

// --- arguments ---------------------------------------------------------------

function parseArgs(argv) {
  const opts = {
    dir: '',
    out: 'papers',
    logDir: 'logs',
    delay: 1000,
    verify: true,
    paper: '1',
    help: false,
  }
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--no-verify') opts.verify = false
    else if (arg.startsWith('--dir=')) opts.dir = arg.slice(6)
    else if (arg.startsWith('--out=')) opts.out = arg.slice(6)
    else if (arg.startsWith('--log-dir=')) opts.logDir = arg.slice(10)
    else if (arg.startsWith('--delay=')) opts.delay = Number(arg.slice(8))
    else if (arg.startsWith('--paper=')) opts.paper = arg.slice(8).toLowerCase()
    else {
      console.error(`Unknown argument: ${arg}`)
      process.exit(2)
    }
  }
  if (!Number.isFinite(opts.delay) || opts.delay < 0) opts.delay = 1000
  if (!['1', '2', 'both'].includes(opts.paper)) {
    console.error(`--paper must be 1, 2 or both (got ${opts.paper})`)
    process.exit(2)
  }
  return opts
}

const opts = parseArgs(process.argv.slice(2))

if (opts.help) {
  console.log(`Usage: node tools/papers/download.mjs [options]

  --dir=<path>     only crawl this folder (decoded, e.g. "2026" or
                   "2025/Matematik (Mathematics)/Johor"). Default: whole site.
  --out=<dir>      where PDFs and the manifest live. Default: papers/
  --log-dir=<dir>  where the daily log lives. Default: logs/
  --delay=<ms>     pause between HTTP requests. Default: 1000
  --paper=<n>      1 (default), 2 or both. Files naming the other paper in the
                   filename (Paper/Kertas/K/P + number) are never requested.
  --no-verify      skip hashing existing files (size check only). Faster, less safe.

Mirror: papers/<year>/<subject>/<...>/<file>.pdf
Manifest: papers/.manifest.json
Status: papers/status.json
Log: logs/papers-YYYY-MM-DD.log`)
  process.exit(0)
}

const OUT_DIR = path.resolve(ROOT, opts.out)
const LOG_DIR = path.resolve(ROOT, opts.logDir)
const MANIFEST_PATH = path.join(OUT_DIR, '.manifest.json')
const STATUS_PATH = path.join(OUT_DIR, 'status.json')

const startedAt = new Date()
const startedMs = Date.now()

// --- small helpers -----------------------------------------------------------

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function safeDecode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

// Paper number in a filename: "Paper 1", "Kertas 1", "K1", "P1", "K 1",
// "PPC JOHOR KERTAS 2 SET 1" (matches Kertas 2 first), "K1 Skema". A bare
// "K"/"P" only counts when the digit follows it directly, so "SMK 1" or a
// "Set 1" tail never decides the paper.
const PAPER_TOKEN = /(?:^|[^A-Za-z0-9])(?:PAPER|KERTAS|P|K)[\s._-]*([12])(?![0-9])/i

function paperNumber(name) {
  const base = name.replace(/\.[A-Za-z0-9]{1,5}$/, '')
  const match = PAPER_TOKEN.exec(base)
  return match ? Number(match[1]) : null
}

function passesPaperFilter(name) {
  if (opts.paper === 'both') return true
  return paperNumber(name) === Number(opts.paper)
}

function filenameOf(url) {
  return safeDecode(new URL(url).pathname).split('/').filter(Boolean).pop() ?? ''
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex')
}

function sha256File(file) {
  return fs.readFile(file).then(sha256)
}

function encodePath(decodedPath) {
  return decodedPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')
}

function dirUrl(dirPath) {
  // The site wants ?dir= with / and spaces encoded; parentheses are fine either
  // way but encoding them matches its own links.
  const encoded = encodePath(dirPath).replace(/\(/g, '%28').replace(/\)/g, '%29')
  return `${BASE}?dir=${encoded}`
}

function fileUrl(decodedPath) {
  return BASE + encodePath(decodedPath).replace(/^\/+/, '')
}

// --- log ---------------------------------------------------------------------

let logFile = null

function stamp() {
  return new Date().toISOString().slice(11, 19)
}

async function openLog() {
  await fs.mkdir(LOG_DIR, { recursive: true })
  const day = startedAt.toISOString().slice(0, 10)
  logFile = path.join(LOG_DIR, `papers-${day}.log`)
  await fs.appendFile(logFile, `\n--- run ${startedAt.toISOString()} scope=${opts.dir || '(root)'}\n`)
}

async function log(line) {
  if (!logFile) return
  await fs.appendFile(logFile, `${stamp()} ${line}\n`)
}

// --- HTTP --------------------------------------------------------------------

let requests = 0

async function request(url, { timeoutMs = 60000, attempts = 3, label = url } = {}) {
  let lastError
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    if (attempt > 1) {
      const backoff = [0, 2000, 5000][attempt - 1] ?? 5000
      await log(`retry ${attempt - 1}/${attempts - 1} in ${backoff}ms: ${label}`)
      await sleep(backoff)
    }
    // Politeness: one request at a time, spaced out.
    if (requests > 0 && opts.delay > 0) await sleep(opts.delay)
    requests += 1
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': UA,
          Accept: 'text/html,application/pdf,*/*;q=0.8',
          'Accept-Language': 'en-MY,en;q=0.9,ms;q=0.8',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(timeoutMs),
      })
      if (res.status >= 500) {
        lastError = new Error(`HTTP ${res.status}`)
        continue
      }
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status}`)
        err.permanent = true
        throw err
      }
      return res
    } catch (err) {
      if (err.permanent) throw err
      lastError = err
    }
  }
  throw lastError ?? new Error('request failed')
}

// --- listing parser ----------------------------------------------------------

const ANCHOR = /<a\b[^>]*?href="([^"]*)"[^>]*>/gi

// URLs passed over because of --paper (never requested).
const filtered = new Set()

function inScope(dirPath) {
  if (!opts.dir) return true
  return dirPath === opts.dir || dirPath.startsWith(`${opts.dir}/`)
}

function normalizeDir(raw) {
  if (raw == null) return null
  let value = raw.trim()
  if (!value) return null
  if (value === '.' || value === './') return null
  value = value.replace(/^\/+|\/+$/g, '')
  if (!value) return null
  const segments = value.split('/')
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) return null
  if (!inScope(value)) return null
  return value
}

// Returns { dirs: string[], files: string[] } where files are canonical URLs and
// dirs are decoded folder paths.
function parseListing(html, pagePath) {
  const dirs = new Set()
  const files = new Set()
  ANCHOR.lastIndex = 0
  let match
  while ((match = ANCHOR.exec(html))) {
    let href = match[1].replace(/&amp;/g, '&')
    if (href === '' || href.startsWith('&')) continue
    let url
    try {
      url = new URL(href, dirUrl(pagePath))
    } catch {
      continue
    }
    if (url.host !== HOST) continue

    if (url.pathname === '/' && url.searchParams.has('dir')) {
      const dir = normalizeDir(url.searchParams.get('dir'))
      if (dir) dirs.add(dir)
      continue
    }
    const decoded = safeDecode(url.pathname)
    if (!/\.pdf$/i.test(decoded)) continue
    const name = decoded.split('/').filter(Boolean).pop() ?? ''
    if (!passesPaperFilter(name)) {
      filtered.add(fileUrl(decoded))
      continue
    }
    files.add(fileUrl(decoded))
  }
  return { dirs: [...dirs].sort(), files: [...files].sort() }
}

// --- manifest ----------------------------------------------------------------

async function loadManifest() {
  try {
    const raw = await fs.readFile(MANIFEST_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || typeof parsed.files !== 'object') {
      throw new Error('unexpected shape')
    }
    return { version: 1, files: parsed.files }
  } catch (err) {
    if (err.code === 'ENOENT') return { version: 1, files: {} }
    // A corrupt manifest is never silently discarded: that would mean
    // re-downloading everything.
    throw new Error(`manifest at ${MANIFEST_PATH} is unreadable (${err.message}); fix or remove it by hand`)
  }
}

let manifest = null
let dirty = false

async function flushManifest(force = false) {
  if (!manifest) return
  if (!dirty && !force) return
  dirty = false
  await fs.mkdir(OUT_DIR, { recursive: true })
  const tmp = `${MANIFEST_PATH}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(manifest, null, 2)}\n`)
  await fs.rename(tmp, MANIFEST_PATH)
}

function record(url, relPath, size, digest) {
  manifest.files[url] = {
    path: relPath,
    size,
    sha256: digest ?? null,
    downloadedAt: new Date().toISOString(),
  }
  dirty = true
}

// --- local paths -------------------------------------------------------------

function localPathFor(decodedPath) {
  const segments = decodedPath
    .split('/')
    .filter(Boolean)
    .map((segment) => segment.replace(/[\u0000-\u001f]/g, '').trim())
  if (!segments.length) return null
  if (segments.some((segment) => segment === '.' || segment === '..')) return null
  const dest = path.join(OUT_DIR, ...segments)
  if (dest !== OUT_DIR && !dest.startsWith(OUT_DIR + path.sep)) return null
  return dest
}

async function statFile(file) {
  try {
    return await fs.stat(file)
  } catch {
    return null
  }
}

async function isVerified(file, entry) {
  const stat = await statFile(file)
  if (!stat || !stat.isFile()) return false
  if (stat.size !== entry.size) return false
  if (!opts.verify || !entry.sha256) return true
  const digest = await sha256File(file)
  return digest === entry.sha256
}

// --- run ---------------------------------------------------------------------

let newFiles = 0
let skipped = 0
let adopted = 0
const failed = []

async function handleFile(url) {
  const decoded = safeDecode(new URL(url).pathname)
  const dest = localPathFor(decoded)
  if (!dest) {
    failed.push(url)
    await log(`! unsafe path: ${decoded}`)
    return
  }
  const rel = path.relative(ROOT, dest)
  const entry = manifest.files[url]

  if (entry && (await isVerified(dest, entry))) {
    skipped += 1
    return
  }
  if (entry) await log(`~ changed on disk, re-fetching ${rel}`)

  if (!entry) {
    // A file that exists without a manifest record is adopted instead of
    // re-downloaded: partial downloads never land at the final path (they are
    // written to .part and renamed), so this is safe and keeps --out usable
    // after a manifest loss.
    const stat = await statFile(dest)
    if (stat && stat.isFile() && stat.size > 0) {
      const digest = opts.verify ? await sha256File(dest) : null
      record(url, rel, stat.size, digest)
      adopted += 1
      skipped += 1
      await log(`= adopted existing ${rel}`)
      return
    }
  }

  try {
    const res = await request(url, { timeoutMs: 180000, label: rel })
    const buffer = Buffer.from(await res.arrayBuffer())
    await fs.mkdir(path.dirname(dest), { recursive: true })
    const tmp = `${dest}.part`
    await fs.writeFile(tmp, buffer)
    await fs.rename(tmp, dest)
    record(url, rel, buffer.length, sha256(buffer))
    newFiles += 1
    await log(`+ ${rel} (${buffer.length} bytes)`)
    if (newFiles % 20 === 0) await flushManifest()
  } catch (err) {
    failed.push(url)
    await log(`! ${rel}: ${err.message}`)
  }
}

// A file downloaded before the filter existed (or with --paper=both) must not
// keep a stale entry: drop it so the manifest describes the current filter.
// The file stays on disk; a later --paper=both run adopts it without fetching.
async function pruneManifest() {
  if (opts.paper === 'both') return 0
  const kept = {}
  let pruned = 0
  for (const [url, entry] of Object.entries(manifest.files)) {
    if (passesPaperFilter(filenameOf(url))) {
      kept[url] = entry
      continue
    }
    filtered.add(url)
    pruned += 1
  }
  if (pruned > 0) {
    manifest.files = kept
    dirty = true
  }
  return pruned
}

async function run() {
  manifest = await loadManifest()
  await openLog()
  const pruned = await pruneManifest()
  if (pruned > 0) await log(`dropped ${pruned} manifest entries outside --paper=${opts.paper}`)

  const scope = normalizeScope(opts.dir)
  const queue = [scope]
  const queued = new Set(queue)
  const visited = new Set()
  const seenFiles = new Set()
  let pages = 0

  while (queue.length) {
    const dir = queue.shift()
    if (visited.has(dir)) continue
    visited.add(dir)
    pages += 1

    let html
    try {
      const res = await request(dirUrl(dir), { label: dirUrl(dir) })
      html = await res.text()
    } catch (err) {
      failed.push(dirUrl(dir))
      await log(`! folder ${dirUrl(dir)}: ${err.message}`)
      continue
    }
    if (pages % 50 === 0) await log(`… ${pages} folders, ${newFiles} new, ${skipped} skipped`)

    const listing = parseListing(html, dir)
    for (const child of listing.dirs) {
      if (visited.has(child) || queued.has(child)) continue
      queued.add(child)
      queue.push(child)
    }
    for (const file of listing.files) {
      if (seenFiles.has(file)) continue
      seenFiles.add(file)
      await handleFile(file)
    }
  }

  return { pages, files: seenFiles.size }
}

function normalizeScope(value) {
  if (!value) return ''
  let scope = value.trim()
  if (scope.includes('%')) scope = safeDecode(scope)
  scope = scope.replace(/^\/+|\/+$/g, '')
  return scope
}

async function writeStatus({ pages, fileCount, aborted = false }) {
  const status = {
    lastRunAt: startedAt.toISOString(),
    finishedAt: new Date().toISOString(),
    scope: opts.dir ? normalizeScope(opts.dir) : '(site root)',
    paper: opts.paper,
    aborted,
    foldersScanned: pages,
    pdfsFound: fileCount,
    newFiles,
    skipped,
    adopted,
    failed: failed.length,
    failedUrls: failed.slice(0, 50),
    filteredForPaper: filtered.size,
    filteredFiles: [...filtered].slice(0, 50),
    manifestFiles: Object.keys(manifest?.files ?? {}).length,
    durationSeconds: Number(((Date.now() - startedMs) / 1000).toFixed(1)),
    log: path.relative(ROOT, logFile ?? ''),
  }
  await fs.mkdir(OUT_DIR, { recursive: true })
  const tmp = `${STATUS_PATH}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(status, null, 2)}\n`)
  await fs.rename(tmp, STATUS_PATH)
  return status
}

function summaryLine(status) {
  const bits = [
    `new=${status.newFiles}`,
    `skipped=${status.skipped}`,
    `failed=${status.failed}`,
    `filtered=${status.filteredForPaper}`,
    `duration=${status.durationSeconds}s`,
    `total=${status.manifestFiles}`,
  ]
  return `papers: ${bits.join(' ')}`
}

let interrupting = false

async function shutdown(signal) {
  if (interrupting) return
  interrupting = true
  await log(`stopped by ${signal}`)
  await flushManifest(true)
  const status = await writeStatus({ pages: 0, fileCount: 0, aborted: true })
  await log(summaryLine(status))
  console.log(summaryLine(status))
  process.exit(signal === 'SIGINT' ? 130 : 143)
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    shutdown(signal).catch(() => process.exit(1))
  })
}

run()
  .then(async ({ pages, files }) => {
    await flushManifest(true)
    const status = await writeStatus({ pages, fileCount: files })
    const line = summaryLine(status)
    await log(line)
    if (status.failed > 0) {
      for (const url of failed) await log(`failed: ${url}`)
      for (const url of failed) console.error(`failed: ${url}`)
    }
    console.log(line)
    process.exitCode = status.failed > 0 ? 1 : 0
  })
  .catch(async (err) => {
    await log(`fatal: ${err.stack || err.message}`)
    console.error(`papers: fatal: ${err.message}`)
    process.exitCode = 1
  })
