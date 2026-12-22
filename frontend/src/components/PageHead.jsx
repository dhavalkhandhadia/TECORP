import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { metadata } from '../config/search'
import { reviewBase } from '../review/variant'

// Keep client navigations in sync with the HTML sent on a direct visit.
// Only touch tags owned by this component.
function tags(path, privateView) {
  const { title, url, names, properties, json } = metadata(path, privateView)
  const entries = [
    ['title', {}, title],
    ...Object.entries(names).map(([name, content]) => ['meta', { name, content }]),
    ...Object.entries(properties).map(([property, content]) => ['meta', { property, content }]),
  ]
  if (url) entries.push(['link', { rel: 'canonical', href: url }])
  if (json)
    entries.push(['script', { type: 'application/ld+json' }, JSON.stringify(json).replaceAll('<', '\\u003c')])
  return entries
}

export function StaticHead({ path, privateView }) {
  return tags(path, privateView).map(([Tag, attrs, content], i) => {
    if (Tag === 'script')
      return <script key={i} data-tec="" {...attrs} dangerouslySetInnerHTML={{ __html: content }} />
    return (
      <Tag key={i} data-tec="" {...attrs}>
        {content}
      </Tag>
    )
  })
}

export default function PageHead() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (document.documentElement.dataset.path === pathname && !reviewBase) return
    const fragment = document.createDocumentFragment()
    for (const [tag, attrs, text] of tags(pathname, Boolean(reviewBase))) {
      const node = document.createElement(tag)
      node.setAttribute('data-tec', '')
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
      if (text) node.textContent = text
      fragment.append(node)
    }
    document.head.querySelectorAll('[data-tec]').forEach((node) => node.remove())
    document.head.append(fragment)
    document.documentElement.dataset.path = pathname
  }, [pathname])
  return null
}
