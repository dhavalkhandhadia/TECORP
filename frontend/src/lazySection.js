import { lazy } from 'react'

// Vite preloads the module and its stylesheet before import(). In WebKit a
// failed URL can stay failed across reloads. Only retry our own build files.
const failed = new Map()

function buildPath(link) {
  const url = new URL(link.href, location.href)
  if (url.origin !== location.origin || url.search || url.hash) return
  if (/^\/assets\/[\w-]+\.(js|css)$/.test(url.pathname)) return url.pathname
}

if (typeof document !== 'undefined')
  document.addEventListener(
    'error',
    (event) => {
      const link = event.target
      if (link instanceof HTMLLinkElement && link.hasAttribute('data-route-style')) return
      if (
        !(link instanceof HTMLLinkElement) ||
        !['modulepreload', 'stylesheet', 'preload'].includes(link.rel)
      )
        return
      const path = buildPath(link)
      if (path) failed.set(path, link)
    },
    true,
  )

function retryStyle(path, original) {
  return new Promise((resolve, reject) => {
    const sheet = document.createElement('link')
    sheet.rel = 'stylesheet'
    sheet.href = path + '?retry=1'
    sheet.onload = () => {
      failed.delete(path)
      resolve()
    }
    sheet.onerror = () => reject(new Error('Stylesheet unavailable'))
    original.replaceWith(sheet)
  })
}

// The import promise can reject before the browser dispatches the preload
// error. Restrict recovery to the entry requested by this section of the app.
function sectionScript(name, error) {
  const matches = (path) => path?.startsWith('/assets/' + name + '-') && path.endsWith('.js')
  const entry = [...failed.keys()].find(matches)
  if (entry || !(error instanceof TypeError)) return entry

  const links = document.head.querySelectorAll('link[rel="modulepreload"], link[rel="preload"][as="script"]')
  return Array.from(links, buildPath).find(matches)
}

export function lazySection(name, load) {
  return lazy(async () => {
    if (import.meta.env.SSR) return load()
    try {
      return await load()
    } catch (error) {
      const entry = sectionScript(name, error)
      const sheets = [...failed].filter(([path]) => path.endsWith('.css'))
      await Promise.all(sheets.map(([path, link]) => retryStyle(path, link)))
      if (entry) {
        const section = await import(/* @vite-ignore */ entry + '?retry=1')
        failed.delete(entry)
        return section
      }
      if (sheets.length) return load()
      throw error
    }
  })
}

// A shared dependency can also fail. Refresh that response on explicit
// reload, leaving working modules and the visitor's other tabs alone.
export async function reloadPage() {
  await Promise.allSettled([...failed.keys()].map((path) => fetch(path, { cache: 'reload' })))
  window.location.reload()
}
