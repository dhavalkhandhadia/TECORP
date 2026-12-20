import { useEffect, useState } from 'react'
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
  useEffect(() => {
    setSelection(null)
    setQuery('')
  }, [hash])

  const clean = query.trim()
  const words = keyWords(clean)
  const matches = catalogue.filter((group) => {
    const terms = [group.name, group.keywords, group.detail, ...group.highlights].join(' ').toLowerCase()
    return !clean || (words.length > 0 && words.every((word) => terms.includes(word)))
  })

  return (
    <main className="wrap products-page">
      <section className="intro catalogue-intro">
        <div>
          <h1>
            Products<span>.</span>
          </h1>
          <p>Explore a product family to see what to include in your enquiry.</p>
        </div>
        <label className="product-search">
          <Icon name="search" size={21} />
          <input
            aria-label="Find a product family"
            type="search"
            placeholder="Search by product or part number"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </section>
      <p role="status" className="sr-only">
        {matches.length} product families
      </p>
      <section className="product-list" aria-label="Product families">
        {matches.map((group) => (
          <button
            className="family"
            key={group.id}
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
            <span className="family-caption">
              <strong>{group.name}</strong>
              <span>{group.detail}</span>
            </span>
            <span className="family-open">
              <Icon name="plus" size={19} />
            </span>
          </button>
        ))}
      </section>
      <section className="page-next">
        <div>
          <h2>{clean ? 'Enquire about “' + clean + '”' : 'Already have a parts list?'}</h2>
          <p>
            {clean && !matches.length
              ? 'This catalogue shows product families. Send the make and part number so we can check the exact item.'
              : 'Include the quantity, delivery location and any documentation you need.'}
          </p>
        </div>
        <Link to="/quote" state={clean ? { item: clean } : null} className="site-button">
          Request a quote <Icon name="arrow" />
        </Link>
      </section>
      {selection && <ProductDetails {...selection} dismiss={() => setSelection(null)} />}
    </main>
  )
}
