import { build } from 'vite'
import { rememberQuickView } from './catalogue-intent.js'
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises'
import { pages, absolute, primaryImages } from '../src/config/search.js'

const read = async (file) => readFile('dist/' + file, 'utf8')
const save = async (file, text) => writeFile('dist/' + file, text)
const manifest = JSON.parse(await read('manifest.json'))
const shell = (await read('index.html'))
  .replace(/<meta data-tec [^>]*>/, '')
  .replace(/<title data-tec>.*?<\/title>/, '')
await build({
  build: { ssr: 'src/prerender.jsx', outDir: 'dist-ssr', copyPublicDir: false, manifest: false },
  logLevel: 'warn',
})
const { render, head } = await import('../dist-ssr/prerender.js')

function assets(path) {
  const styles = new Set()
  const visited = new Set()
  function collect(key) {
    if (visited.has(key)) return
    visited.add(key)
    const chunk = manifest[key]
    if (!chunk) throw new Error('Missing client entry ' + key)
    chunk.imports?.forEach(collect)
    chunk.css?.forEach((file) => styles.add(file))
  }
  if (path === '/') collect('src/components/SourcingGrid.jsx')
  else if (path !== '/404') {
    const name =
      path.startsWith('/products/') || path === '/global-sourcing'
        ? 'Supply'
        : path[1].toUpperCase() + path.slice(2)
    collect('src/pages/' + name + '.jsx')
  }
  const catalogue = path === '/products'
    ? '<link rel="modulepreload" crossorigin href="/' + manifest['src/pages/Products.jsx'].file +
      '">\n<script>(' + rememberQuickView.toString() + ')()</script>\n'
    : ''
  return catalogue + [...styles]
    .filter((file) => !shell.includes('href="/' + file + '"'))
    .map((file) => '<link rel="stylesheet" data-route-style href="/' + file + '">')
    .join('\n')
}
await mkdir('dist/products', { recursive: true })
const urls = Object.keys(pages)
for (const path of [...urls, '/404']) {
  const markup = await render(path)
  if (
    !markup.includes('<h1') ||
    markup.includes('class="load-failure"') ||
    markup.includes('<!--$?-->') ||
    markup.includes('<div hidden id="S:')
  )
    throw Error('Incomplete static page ' + path)
  const html = shell
    .replace('<html ', '<html data-path="' + path + '" ')
    .replace('</head>', () => head(path) + '\n' + assets(path) + '\n  </head>')
    .replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>')
  await save(path === '/' ? 'index.html' : path.slice(1) + '.html', html)
}
await save(
  'review.html',
  shell.replace('</head>', () => head('/', true) + '</head>'),
)
await save(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    urls
      .map((p) => {
        const picture = primaryImages[p]
        const image = picture
          ? '<image:image><image:loc>' + absolute(picture) + '</image:loc></image:image>'
          : ''
        return '  <url><loc>' + absolute(p) + '</loc>' + image + '</url>'
      })
      .join('\n') +
    '\n</urlset>\n',
)
await save('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + absolute('/sitemap.xml') + '\n')
await unlink('dist/manifest.json')
console.log('Rendered ' + urls.length + ' public routes, a 404 page and a private review shell.')
