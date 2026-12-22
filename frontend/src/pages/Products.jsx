import { useLayoutEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { catalogue } from '../config/products'
import ProductDetails from '../components/ProductDetails'
import ProductArt from '../components/ProductArt'
import Icon from '../components/SourcingIcon'
import './products.css'

function keyWords(text) {
  return text.toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu) || []
}

export default function Products() {
  const [selection, setSelection] = useState(null)
  const [query, setQuery] = useState('')
  const { hash } = useLocation()
  useLayoutEffect(() => {
    const intent = window.takeTecQuickView?.()
    const group = intent && catalogue.find((item) => item.id === intent.id)
    const opener = group && document.getElementById(group.id)
    setSelection(opener ? { group, opener, keyboard: intent.keyboard } : null)
    setQuery('')
  }, [hash])

  const clean = query.trim()
  const words = keyWords(clean)
  const matches = catalogue.filter((group) => {
    const terms = [group.name, group.keywords, group.detail, group.example, ...group.highlights]
      .join(' ')
      .toLowerCase()
    return !clean || (words.length > 0 && words.every((word) => terms.includes(word)))
  })

  return (
    <main className="wrap products-page">
      <section className="intro catalogue-intro">
        <div>
          <h1>Product catalogue</h1>
          <p>Industrial electrical supplies and instrumentation from Valsad, Gujarat.</p>
        </div>
        <div className="product-search">
          <Icon name="search" size={21} />
          <input
            aria-label="Find a product family"
            type="search"
            placeholder="Search by product or application"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={(e) => {
                setQuery('')
                e.currentTarget.previousElementSibling.focus()
              }}
            >
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
      </section>
      <p role="status" className="sr-only">
        {matches.length} product {matches.length === 1 ? 'family' : 'families'}
      </p>
      <section className="product-list" aria-label="Product families">
        {!matches.length && (
          <div className="empty-search">
            <h2>No matching product family</h2>
            <button type="button" className="text-link" onClick={() => setQuery('')}>
              Show all products <Icon name="restart" size={16} />
            </button>
          </div>
        )}
        {matches.map((group) => (
          <article className="family-entry" key={group.id}>
            <button
              className="family"
              aria-label={'Quick view of ' + group.name}
              id={group.id}
              data-target={hash === '#' + group.id || undefined}
              type="button"
              aria-haspopup="dialog"
              onClick={(event) =>
                setSelection({ group, opener: event.currentTarget, keyboard: event.detail === 0 })
              }
            >
              <span className="family-object">
                <ProductArt group={group} />
              </span>
              <span className="family-open" aria-hidden="true">
                <Icon name="plus" size={18} />
              </span>
            </button>
            <div className="family-caption">
              <h2>
                <Link to={group.path}>
                  {group.name} <Icon name="open" size={17} />
                </Link>
              </h2>
              <span>{group.detail}</span>
            </div>
          </article>
        ))}
      </section>
      <section className="page-next">
        <div>
          <h2>{clean ? 'Enquire about “' + clean + '”' : 'Already have a parts list?'}</h2>
          {clean && !matches.length && (
            <p>Send us the make or a part number and we’ll check the exact item.</p>
          )}
        </div>
        <Link to="/quote" state={clean ? { item: clean } : null} className="site-button">
          Request a quote <Icon name="arrow" />
        </Link>
      </section>
      {selection && <ProductDetails {...selection} dismiss={() => setSelection(null)} />}
    </main>
  )
}
