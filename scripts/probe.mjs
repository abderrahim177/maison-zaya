import puppeteer from 'puppeteer-core'
const args=['--no-sandbox','--disable-setuid-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--hide-scrollbars']
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args})
const p=await b.newPage(); await p.setViewport({width:1440,height:900})
await p.goto('https://abderrahim177.github.io/maison-zaya/#/admin/orders',{waitUntil:'networkidle2',timeout:60000})
await new Promise(r=>setTimeout(r,3500))
const info=await p.evaluate(()=>{
  const table=document.querySelector('table'); const wrap=table?.parentElement; const card=wrap?.parentElement
  const row=document.querySelector('tbody tr'); const last=row?.lastElementChild
  const r=(el)=>el?{x:Math.round(el.getBoundingClientRect().x),w:Math.round(el.getBoundingClientRect().width),sw:el.scrollWidth,cw:el.clientWidth}:null
  return {table:r(table),wrap:r(wrap),card:r(card),lastCell:r(last),icons:r(last?.querySelector('div')),dir:getComputedStyle(document.documentElement).direction}
})
console.log(JSON.stringify(info))
await b.close()
