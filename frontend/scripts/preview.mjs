import { readFileSync } from 'node:fs'
import { pages } from '../src/config/search.js'

// Keep production URL behaviour in vite preview, including real errors.
// Development still uses Vite's normal history fallback and HMR.
export function staticPreview() {
  return {
    name: 'tec-static-preview',
    configurePreviewServer(server) {
      const { redirects } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'))
      const missing = readFileSync(new URL('../dist/404.html', import.meta.url))
      server.middlewares.use((req, res, next) => {
        const { pathname, search } = new URL(req.url, 'http://localhost')
        const path =
          pathname
            .replace(/\.html$/, '')
            .replace(/\/index$/, '')
            .replace(/\/+$/, '') || '/'
        const legacy = redirects.find((entry) => entry.source === path)
        if (legacy) {
          res.writeHead(308, { location: legacy.destination + search })
          return res.end()
        }
        const review = /^\/(?:review(?:\/[ab](?:\/.*)?)?|compare)$/.test(path)
        if (review || Object.hasOwn(pages, path)) {
          if (pathname !== path) {
            res.writeHead(308, { location: path + search })
            return res.end()
          }
          req.url = (review ? '/review' : path === '/' ? '/index' : path) + '.html' + search
          return next()
        }
        if (/^\/(assets|media|images)\//.test(path) || /^\/[\w.-]+\.(svg|txt|xml)$/.test(path)) return next()
        res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' })
        res.end(missing)
      })
    },
  }
}
