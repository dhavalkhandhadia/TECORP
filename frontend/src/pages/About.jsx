import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MediaImage from '../components/MediaImage'
import Icon from '../components/SourcingIcon'
import { address, businessName, salesEmail, mapUrl } from '../config/contact'
import './about.css'

function ContactLine({ name, value, href, external }) {
  const [status, setStatus] = useState('')
  const text = useRef(null)
  const reset = useRef()
  useEffect(() => () => clearTimeout(reset.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('Copied')
    } catch {
      if (!text.current) return
      const range = document.createRange()
      range.selectNodeContents(text.current)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      setStatus('Copy selected text')
    }
    clearTimeout(reset.current)
    reset.current = setTimeout(() => setStatus(''), 2500)
  }

  return (
    <div>
      <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
        <span ref={text}>{value}</span>
        <Icon name="open" size={16} />
      </a>
      <button type="button" onClick={copy} aria-label={'Copy ' + name} title={'Copy ' + name}>
        <Icon name={status === 'Copied' ? 'check' : 'copy'} size={19} />
        <span role="status">{status}</span>
      </button>
    </div>
  )
}

export default function About() {
  return (
    <main className="wrap about-page">
      <section className="about-intro" aria-labelledby="about-heading">
        <div>
          <h1 className="page-heading" id="about-heading">
            {businessName}
          </h1>
          <p className="page-lead">
            Based in Valsad, Gujarat, we supply industrial electrical equipment, instruments, cables, earthing
            systems and safety products.
          </p>
          <p className="page-lead">
            If you’re replacing a part, send us the model number or a photo of the nameplate. We’ll check{' '}
            <Link to="/global-sourcing" className="supply-link">options in India and overseas</Link>.
          </p>
        </div>
        <MediaImage
          className="equipment-case"
          src="/media/catalogue/case-620.webp"
          srcSet="/media/catalogue/case-620.webp 620w, /media/catalogue/case-1120.webp 1120w"
          sizes="(max-width: 760px) min(86vw, 416px), (max-width: 1440px) 40vw, 548px"
          width="1312"
          height="1199"
          alt="An equipment case with a pressure transmitter, earthing clamp and lockout padlock"
          fetchPriority="high"
          draggable="false"
        />
        <address className="business-contact" aria-label="Contact TEC">
          <ContactLine name="email address" value={salesEmail} href={'mailto:' + salesEmail} />
          <ContactLine name="address" value={address} href={mapUrl} external />
        </address>
      </section>
    </main>
  )
}
