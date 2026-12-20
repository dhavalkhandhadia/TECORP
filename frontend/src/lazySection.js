import { lazy } from 'react'

// Vite preloads the module and its stylesheet before import(). In WebKit a
// failed URL can stay failed across reloads. Only retry our own build files.
const failed = new Map()
document.addEventListener(
  'error',
  (event) => {
    const link = event.target
    if (!(link instanceof HTMLLinkElement) || !['modulepreload', 'stylesheet', 'preload'].includes(link.rel))
      return
    const url = new URL(link.href)
    if (url.origin === location.origin && /^\/assets\/[\w-]+\.(js|css)$/.test(url.pathname) && !url.search) {
      failed.set(url.pathname, link)
    }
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

export function lazySection(name, load) {
  return lazy(async () => {
    try {
      return await load()
    } catch (error) {
      if (!failed.size) throw error
      const sheets = [...failed].filter(([path]) => path.endsWith('.css'))
      await Promise.all(sheets.map(([path, link]) => retryStyle(path, link)))
      const entry = [...failed.keys()].find(
        (path) => path.startsWith('/assets/' + name + '-') && path.endsWith('.js'),
      )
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
