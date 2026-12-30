import puppeteer from 'puppeteer-core'

const URL = process.env.URL || 'http://localhost:5199/'
const OUT = process.env.OUT || '/downloads/shots'
const CHROME = '/usr/bin/google-chrome'

const args = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--enable-unsafe-swiftshader',
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--disable-dev-shm-usage',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
]

const shots = JSON.parse(process.env.SHOTS || '[]')

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args })
const page = await browser.newPage()
page.on('console', (m) => {
  if (m.type() === 'error') console.log('PAGE ERROR:', m.text())
})
page.on('pageerror', (e) => console.log('PAGE EXCEPTION:', e.message))

for (const s of shots) {
  await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: s.dpr || 1 })
  await page.goto(URL + (s.path || ''), { waitUntil: 'networkidle2', timeout: 60000 })
  if (s.reload) {
    await page.reload({ waitUntil: 'networkidle2', timeout: 60000 })
  }
  await new Promise((r) => setTimeout(r, s.wait || 2200))
  if (s.scroll !== undefined) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), s.scroll)
    await new Promise((r) => setTimeout(r, s.settle || 1400))
  }
  if (s.scrollTo) {
    await page.evaluate((sel) => {
      const el = document.querySelector(sel)
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' })
    }, s.scrollTo)
    await new Promise((r) => setTimeout(r, s.settle || 1400))
  }
  if (s.scrollBy) {
    await page.evaluate((d) => window.scrollBy({ top: d, behavior: 'instant' }), s.scrollBy)
    await new Promise((r) => setTimeout(r, s.settle || 1400))
  }
  if (s.clickText) {
    await page.evaluate((txt) => {
      const el = [...document.querySelectorAll('button, a')].find((b) => (b.innerText || '').trim().includes(txt))
      el?.click()
    }, s.clickText)
    await new Promise((r) => setTimeout(r, 1100))
  }
  if (s.click) {
    await page.evaluate((sel) => document.querySelector(sel)?.click(), s.click)
    await new Promise((r) => setTimeout(r, 900))
  }
  await page.screenshot({ path: `${OUT}/${s.name}.png`, fullPage: !!s.full })
  console.log('shot', s.name)
}

await browser.close()
