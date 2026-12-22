// Optional, offline art direction pass. Commit the JPEGs so deployment
// does not depend on a browser or a rendering service.
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { businessName } from '../src/config/contact.js'

const designs = {
  supply: ['Electrical supplies<br>& instrumentation', 'catalogue/cables-1000'],
  automation: ['Industrial<br>instrumentation', 'catalogue/automation-800'],
  cables: ['Armoured &<br>instrumentation<br>cables', 'catalogue/cables-1000'],
  earthing: ['Tanker earthing<br>systems', 'catalogue/earthing-800'],
  electrical: ['Contactors &<br>control panel<br>components', 'catalogue/electrical-800'],
  safety: ['Lockout &<br>tagout supplies', 'catalogue/safety-800'],
  piping: ['Electrical conduit<br>& fittings', 'catalogue/piping-800'],
  sourcing: ['Global sourcing<br>for industrial<br>spares', 'catalogue/case-620'],
  plant: ['Inside an<br>industrial plant', 'plant/ivory-overview'],
}
async function uri(file, type) {
  return 'data:' + type + ';base64,' + (await readFile(file)).toString('base64')
}
const logo = await uri('public/tec-ink.svg', 'image/svg+xml')
const font = await uri(
  'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  'font/woff2',
)
await mkdir('public/media/share', { recursive: true })
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  for (const [key, [title, picture]] of Object.entries(designs)) {
    const photo = await uri('public/media/' + picture + '.webp', 'image/webp')
    await page.setContent(`<!doctype html><meta charset="utf-8">
      <style>
        @font-face{font-family:Geist;src:url(${font});font-weight:100 900}
        body{background:#faf9f6;color:#22211f;margin:0;padding:59px 0 0 64px;font:520 25px Geist;letter-spacing:-.035em}
        header{display:flex;gap:14px;align-items:center;font-size:24px;font-weight:640;line-height:1.14}
        strong{display:block;font-weight:450}
        header img{width:46px}
        h1{position:absolute;top:49.5%;transform:translateY(-50%);font-size:72px;font-weight:575;margin:0;line-height:1.04;letter-spacing:-.062em}
        footer{position:absolute;bottom:60px;font-size:25px;font-weight:450;letter-spacing:-.02em;color:#615e56}
        main img{position:absolute;top:50%;right:45px;width:505px;transform:translateY(-50%);filter:drop-shadow(4px 17px 11px #31221826)}
        .cables img,.supply img{width:751px;right:-183px}
        .supply h1{font-size:68px}
        .plant img{width:616px;right:10px}
      </style>
      <header><img src="${logo}"><div>${businessName.replace(' Corporation', '<strong>Corporation</strong>')}</div></header>
      <main class="${key}"><h1>${title}</h1><img src="${photo}"></main>
      <footer>Valsad, Gujarat &nbsp;·&nbsp; India</footer>`)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((img) => img.decode()))
    })
    await page.screenshot({ path: 'public/media/share/' + key + '.jpg', quality: 90 })
  }
} finally {
  await browser.close()
}
