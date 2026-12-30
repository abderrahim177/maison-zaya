import puppeteer from 'puppeteer-core'
const URL = process.env.URL || 'https://abderrahim177.github.io/maison-zaya/'
const OUT = process.env.OUT || '/downloads/shots'
const W = Number(process.env.W || 1440), H = Number(process.env.H || 900)
const NAME = process.env.NAME || `success-${W}`
const args = ['--no-sandbox','--disable-setuid-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--hide-scrollbars','--force-device-scale-factor=1']
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args })
const p = await b.newPage()
p.on('pageerror', (e) => console.log('PAGE EXCEPTION:', e.message))
p.on('requestfailed', (r) => console.log('REQ FAIL:', r.url().slice(-60)))
await p.setViewport({ width: W, height: H })
await p.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 })
await sleep(3500)

// every image on the landing page must actually decode
const imgsBefore = await p.evaluate(() => [...document.images].map((i) => ({ src: i.currentSrc.split('/').pop(), ok: i.complete && i.naturalWidth > 0 })))
console.log('landing-images', JSON.stringify(imgsBefore))

await p.evaluate(() => document.querySelector('#order')?.scrollIntoView({ block: 'start' }))
await sleep(1500)
const inputs = await p.$$('#order input')
for (const el of inputs) await el.click({ clickCount: 3 })
await inputs[0].type('اختبار الصورة', { delay: 6 })
await inputs[1].type('0612345678', { delay: 6 })
const tas = await p.$$('#order textarea')
if (tas[0]) { await tas[0].click(); await tas[0].type('زنقة الأطلس 12، حي المعاريف، الدار البيضاء', { delay: 3 }) }
const vals = await p.evaluate(() => [...document.querySelectorAll('#order select option')].map((o) => o.value).filter(Boolean))
if (vals[0]) await p.select('#order select', vals[0])
await p.evaluate(() => document.querySelector('#order form button[type=submit]')?.click())
await sleep(2500)
await p.evaluate(() => document.querySelector('#order')?.scrollIntoView({ block: 'start' }))
await sleep(800)
const imgsAfter = await p.evaluate(() => [...document.images].map((i) => ({ src: i.currentSrc.split('/').pop(), ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth })))
console.log('after-submit-images', JSON.stringify(imgsAfter))
const ref = await p.evaluate(() => (document.querySelector('#order')?.innerText.match(/ORD-\d+/) || [null])[0])
console.log('ref', ref)
await p.screenshot({ path: `${OUT}/${NAME}.png` })
await b.close()
