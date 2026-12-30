import puppeteer from 'puppeteer-core'

const URL = process.env.URL || 'https://abderrahim177.github.io/maison-zaya/'
const OUT = process.env.OUT || '/downloads/shots'
const CHROME = '/usr/bin/google-chrome'
const args = [
  '--no-sandbox', '--disable-setuid-sandbox', '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage',
  '--hide-scrollbars', '--force-device-scale-factor=1',
]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args })
const page = await browser.newPage()
page.on('pageerror', (e) => console.log('PAGE EXCEPTION:', e.message))
await page.setViewport({ width: 1440, height: 900 })
await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 })
await sleep(3500)

// 1. header nav must scroll, not route away
await page.evaluate(() => document.querySelector('header nav a')?.click())
await sleep(1600)
const afterNav = await page.evaluate(() => ({ y: Math.round(window.scrollY), hash: location.hash, h: document.body.innerText.length }))
console.log('nav-click', JSON.stringify(afterNav))

// 2. fill the order form
await page.evaluate(() => document.querySelector('#order')?.scrollIntoView({ block: 'start' }))
await sleep(1500)
const inputs = await page.$$('#order input')
for (const el of inputs) await el.click({ clickCount: 3 })
await inputs[0].type('اختبار الطلب الآلي', { delay: 8 })
await inputs[1].type('0612345678', { delay: 8 })
const tas = await page.$$('#order textarea')
if (tas[0]) { await tas[0].click(); await tas[0].type('زنقة الأطلس 12، حي المعاريف، الدار البيضاء', { delay: 4 }) }
const sels = await page.$$('#order select')
if (sels[0]) {
  const vals = await page.evaluate(() => [...document.querySelectorAll('#order select option')].map((o) => o.value).filter(Boolean))
  if (vals[0]) await page.select('#order select', vals[0])
}
const filled = await page.evaluate(() => ({ inputs: document.querySelectorAll('#order input').length, textarea: !!document.querySelector('#order textarea'), city: document.querySelector('#order select')?.value }))
console.log('filled', JSON.stringify(filled))
await page.screenshot({ path: `${OUT}/e2e-form.png` })

await page.evaluate(() => document.querySelector('#order form button[type=submit]')?.click())
await sleep(2500)
const success = await page.evaluate(() => {
  const t = document.querySelector('#order')?.innerText || ''
  const m = t.match(/ORD-\d+/)
  return { ref: m ? m[0] : null, snippet: t.slice(0, 260) }
})
console.log('success', JSON.stringify(success))
await page.screenshot({ path: `${OUT}/e2e-success.png` })

// 3. the dashboard must show it
await page.goto(URL + '#/admin/orders', { waitUntil: 'networkidle2', timeout: 60000 })
await sleep(3000)
const admin = await page.evaluate((ref) => {
  const t = document.body.innerText
  const rows = [...document.querySelectorAll('tbody tr')].map((r) => r.innerText.replace(/\s+/g, ' ').slice(0, 120))
  return { hasRef: ref ? t.includes(ref) : false, firstRow: rows[0] || null, rowCount: rows.length }
}, success.ref)
console.log('admin', JSON.stringify(admin))
await page.screenshot({ path: `${OUT}/e2e-admin.png` })

await browser.close()
