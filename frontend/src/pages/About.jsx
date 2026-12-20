import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MediaImage from '../components/MediaImage'
import Icon from '../components/SourcingIcon'
import { address, businessName, salesEmail, mapUrl } from '../config/contact'
import './about.css'

function ShippingLabel() {
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const label = useRef(null)
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setManual(false)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(label.current)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      setManual(true)
    }
  }

  return (
    <div className="address-art">
      <MediaImage src="/media/shipment.webp" alt="" width="520" height="520" fetchPriority="high" />
      <section className="shipping-label" aria-label="Business address">
        <div>
          <b>TEC</b>
          <span>Valsad, IN</span>
        </div>
        <address ref={label}>{address}</address>
        <button type="button" onClick={copyAddress} aria-live="polite">
          <Icon name={copied ? 'check' : 'copy'} size={16} />
          {copied ? 'Address copied' : manual ? 'Copy selected text' : 'Copy address'}
        </button>
      </section>
    </div>
  )
}

export default function About() {
  return (
    <main className="wrap about-page">
      <section className="about-intro">
        <div>
          <h1 className="page-heading">
            {businessName}
            <span>.</span>
          </h1>
          <p className="page-lead">
            We’re an industrial supplier based in Valsad, Gujarat. Our range covers electrical equipment,
            instrumentation, cables, earthing systems and safety products.
          </p>
          <p className="page-lead">
            We also handle specialised global procurement. If you’re looking for a specific item, send us its
            make, part number and the quantity you need.
          </p>
          <div className="actions">
            <Link className="site-button" to="/products">
              Explore products <Icon name="arrow" size={18} />
            </Link>
            <a href={mapUrl} target="_blank" rel="noreferrer" className="text-link">
              View map <Icon name="open" size={16} />
            </a>
          </div>
        </div>
        <ShippingLabel />
      </section>
      <section className="page-next">
        <div>
          <h2>Contact TEC</h2>
          <a className="text-link" href={'mailto:' + salesEmail}>
            {salesEmail} <Icon name="open" size={16} />
          </a>
        </div>
        <Link to="/quote" className="site-button button-graphite">
          Prepare an enquiry <Icon name="arrow" size={18} />
        </Link>
      </section>
    </main>
  )
}
