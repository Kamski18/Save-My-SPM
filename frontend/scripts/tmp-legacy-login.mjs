import { createRequire } from 'node:module'
const require = createRequire('C:/Users/User/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/')
const { chromium } = require('playwright')

const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (err) => console.log('PAGE ERROR:', String(err)))
page.on('console', (m) => m.type() === 'error' && console.log('CONSOLE:', m.text().slice(0, 200)))

await page.goto('http://localhost:3000/account', { waitUntil: 'networkidle' })
await page.waitForTimeout(1500)
console.log('body start:', (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 160))
console.log('inputs:', await page.locator('input').count())
await page.fill('input[name="username"]', 'zzlegacy')
await page.fill('input[name="password"]', 'probe-9f3k2x')
await page.click('[data-testid="account-submit"]')
await page.waitForTimeout(3000)

console.log('alerts:', await page.locator('[role="alert"]').allInnerTexts())
console.log('still on sign-in form:', await page.locator('[data-testid="account-submit"]').count())
console.log('signed-in h1:', (await page.locator('h1').first().innerText()).replace(/\s+/g, ' ').slice(0, 60))
await browser.close()
