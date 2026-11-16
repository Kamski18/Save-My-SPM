import { createRequire } from 'node:module'
const require = createRequire('C:/Users/User/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/')
const { chromium } = require('playwright')

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (err) => console.log('PAGE ERROR:', String(err).slice(0, 300)))
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE:', m.text().slice(0, 300)))

await page.goto('http://localhost:3000/account', { waitUntil: 'networkidle' })
await page.waitForTimeout(2000)
console.log('inputs:', await page.locator('input').count())
console.log('body:', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 240))
await page.screenshot({ path: '.tmp-look.png', fullPage: true })
await browser.close()
