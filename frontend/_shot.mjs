import { chromium } from 'file:///C:/Users/User/AppData/Roaming/npm/node_modules/playwright/index.mjs'
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const files = process.argv.slice(2)
const base = pathToFileURL(resolve('public/images')).href
const html = `<!doctype html><meta charset="utf-8">
<body style="margin:0;background:#fff;font-family:sans-serif">
${files.map((f) => `<div style="width:880px;margin:10px auto"><div style="font:12px monospace;color:#888">${f}</div><img src="${base}/${f}" style="width:820px;display:block"></div>`).join('')}
</body>`

writeFileSync('_shot.html', html)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 900, height: 800 } })
await page.goto(pathToFileURL(resolve('_shot.html')).href, { waitUntil: 'networkidle' })
await page.screenshot({ path: '_shot.png', fullPage: true })
await browser.close()
console.log('shot ok')
