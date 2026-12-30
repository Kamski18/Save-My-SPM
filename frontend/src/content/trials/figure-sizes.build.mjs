// Writes figure-sizes.json: the width and height of every paper figure, so a page
// can hold the space before the picture arrives. Run it after adding figures:
//   node src/content/trials/figure-sizes.build.mjs
import { closeSync, openSync, readSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const FIGURES = new URL('../../../public/trials/', import.meta.url)
const OUT = new URL('./figure-sizes.json', import.meta.url)

// The size sits in the first bytes of a lossy WebP, which every figure is.
function sizeOfWebp(url) {
  const head = Buffer.alloc(30)
  const file = openSync(url, 'r')
  readSync(file, head, 0, 30, 0)
  closeSync(file)
  if (head.toString('latin1', 12, 16) !== 'VP8 ') return null
  return [head.readUInt16LE(26) & 0x3fff, head.readUInt16LE(28) & 0x3fff]
}

export function measureFigures() {
  const sizes = {}
  for (const folder of readdirSync(FIGURES).sort()) {
    const files = readdirSync(new URL(`${folder}/`, FIGURES)).filter((name) => name.endsWith('.webp')).sort()
    for (const name of files) {
      const size = sizeOfWebp(new URL(`${folder}/${name}`, FIGURES))
      if (size) (sizes[folder] ??= {})[name.slice(0, -5)] = size
    }
  }
  return sizes
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folders = Object.entries(measureFigures()).map(([folder, sizes]) => `  ${JSON.stringify(folder)}: ${JSON.stringify(sizes)}`)
  writeFileSync(OUT, `{\n${folders.join(',\n')}\n}\n`)
}
