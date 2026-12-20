// Read a page as rows of cells, not as one string per visual line.
//
// A two-column option block prints "A" and "C" on one baseline and "B" and "D"
// on the next, and a marking scheme prints its numbers in one row with the
// letters in the row below. Read line by line, the label column and the text
// column come out as two separate runs, so no letter can be matched to its
// value. This module puts the pieces back in the order a person reads them:
// row by row, and left to right inside a row.
//
// It works for both paper sources: the text-layer reader already splits two
// runs that sit far apart into two lines, and the OCR reader gives every line
// its word boxes, so a line that Tesseract joined across two columns is split
// here as well. Nothing is added: a cell that was not read stays missing.

// A horizontal gap wider than this (PDF points) is a gap between columns.
export const COLUMN_GAP = 25

// Two lines belong to one row when their baselines differ by less than this
// share of a line's height. A wrapped sentence is a whole line height lower,
// so it stays on its own row.
const ROW_TOLERANCE = 0.55

// A line may carry its own cells (two runs of text far apart on one baseline).
// Without them the line is one cell.
export function cellsOf(line) {
  if (Array.isArray(line.cells) && line.cells.length) {
    return line.cells.map((cell) => ({ ...line, ...cell }))
  }
  return [{ ...line }]
}

// Lines → rows. An input without positions (a test fixture, a plain string
// list) is left in the order it came in.
export function rowsOf(lines) {
  if (!lines.length) return []
  if (!lines.every((line) => Number.isFinite(line.y))) {
    return lines.map((line) => ({ page: line.page, y: null, lines: [line], cells: cellsOf(line) }))
  }
  // Tesseract writes a page in paragraph order, so the label column and the
  // text column can arrive in two separate runs. Sort each page from the top
  // down first; the sort is stable, so lines on one baseline keep their order.
  const byPage = []
  for (const line of lines) {
    const last = byPage[byPage.length - 1]
    if (!last || last.page !== line.page) byPage.push({ page: line.page, lines: [line] })
    else last.lines.push(line)
  }
  const rows = []
  for (const group of byPage) {
    const ordered = group.lines.slice().sort((a, b) => b.y - a.y)
    for (const line of ordered) {
      const last = rows[rows.length - 1]
      const tolerance = Math.max(3, (Number.isFinite(line.h) ? line.h : 10) * ROW_TOLERANCE)
      const sameRow = last && last.page === line.page && Math.abs(last.y - line.y) <= tolerance
      if (sameRow) last.lines.push(line)
      else rows.push({ page: line.page, y: line.y, lines: [line] })
    }
  }
  return rows.map((row) => ({
    ...row,
    cells: row.lines.flatMap(cellsOf).sort((a, b) => a.x - b.x),
  }))
}

// The cells of a set of lines in reading order: each row from top to bottom,
// and each cell from left to right. This is what the option parser and the
// answer reader consume.
export function readingOrder(lines) {
  return rowsOf(lines).flatMap((row) => row.cells)
}

// Answer-key tables. A scheme prints its answers in a grid, and several
// layouts are common:
//   1  A  2  B          one cell holding a number and its letter
//   1 | A               a number column and a letter column
//   1  2  3  4  5       all the numbers in one row, then the letters
//   A  B  C  D  A
// Only a clear pair is taken: a number and a letter that share a row or that
// sit in the same column of two adjacent rows. Anything else stays missing.
export function tableAnswers(pages, expected) {
  const found = new Map()
  const pairs = []
  const take = (n, letter, how) => {
    if (!(n >= 1 && n <= expected)) return
    if (found.has(n)) return
    found.set(n, letter)
    pairs.push({ n, letter, how })
  }
  const numbers = (cell) => (/^\d{1,2}$/.test(cell.text.trim()) ? Number(cell.text.trim()) : null)
  const letter = (cell) => (/^[A-D]$/.test(cell.text.trim()) ? cell.text.trim() : null)

  for (const page of pages) {
    const rows = rowsOf(page.lines.filter((line) => !line.margin))
    for (let i = 0; i < rows.length; i += 1) {
      const cells = rows[i].cells
      // A number and a letter in two cells of the same row.
      for (let k = 0; k + 1 < cells.length; k += 1) {
        const n = numbers(cells[k])
        const l = letter(cells[k + 1])
        if (n !== null && l) take(n, l, 'row')
      }
      // A row of numbers and the row of letters under it.
      const next = rows[i + 1]
      if (!next || next.cells.length !== cells.length || cells.length < 4) continue
      const n = cells.map(numbers)
      const l = next.cells.map(letter)
      if (n.some((value) => value === null) || l.some((value) => !value)) continue
      n.forEach((value, k) => take(value, l[k], 'column'))
    }
  }
  return { answers: found, pairs }
}
