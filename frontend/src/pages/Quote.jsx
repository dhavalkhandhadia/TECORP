import { useEffect, useRef, useState } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import { salesEmail } from '../config/contact'
import { emailDraft, requirementsFrom } from '../config/enquiry'
import Envelope from '../components/Envelope'
import Icon from '../components/SourcingIcon'
import './quote.css'

const fields = [
  ['name', 'Full name', 'text', 'name'],
  ['company', 'Company', 'text', 'organization'],
  ['email', 'Email address', 'email', 'email'],
  ['phone', 'Phone', 'tel', 'tel'],
]

export default function Quote() {
  const { state } = useLocation()
  const selection = useOutletContext()
  const [form, setForm] = useState(() => ({
    name: '',
    company: '',
    email: '',
    phone: '',
    requirements: requirementsFrom(state, selection),
  }))
  // Before hydration, keep a native form submission from putting enquiry
  // details in the URL. The direct email link is always available.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const [status, setStatus] = useState('')
  const preview = useRef(null)
  const { body, href } = emailDraft(form)
  const firstLine = form.requirements.split('\n')[0].replace(/^(Product group|Item):\s*/, '')

  function update(event) {
    setStatus('')
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  function openDraft(event) {
    event.preventDefault()
    setStatus('Review and send in your email app. If it didn’t open, copy the request below.')
    window.location.href = href
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(body)
      setStatus('Copied. Paste your request into an email to ' + salesEmail + '.')
    } catch {
      setStatus('Select and copy this request, then paste it into your email app.')
      requestAnimationFrame(() => {
        preview.current?.focus()
        preview.current?.select()
      })
    }
  }

  return (
    <main className="wrap quote-page">
      <div className="quote-heading">
        <h1 className="page-heading">Request a quote</h1>
        <p className="page-lead">
          Prepare an email for our team in Valsad. You can attach drawings or a parts list before sending.
        </p>
        <a className="text-link" href={'mailto:' + salesEmail}>
          {salesEmail} <Icon name="open" size={16} />
        </a>
        <div className="quote-art">
          <Envelope line1={form.company || 'Parts list'} line2={firstLine || 'Valsad'} />
        </div>
      </div>
      <div className="request-panel" id="contact">
        <form onSubmit={openDraft}>
          <div className="contact-fields">
            {fields.map(([id, label, type, autoComplete]) => (
              <label key={id} htmlFor={id}>
                <span>
                  {label}
                  {id === 'phone' && <small>Optional</small>}
                </span>
                <input
                  id={id}
                  name={id}
                  type={type}
                  autoComplete={autoComplete}
                  required={id !== 'phone'}
                  pattern={type === 'text' ? '.*\\S.*' : undefined}
                  value={form[id]}
                  onChange={update}
                />
              </label>
            ))}
          </div>
          <label htmlFor="requirements">
            <span>What do you need?</span>
            <textarea
              rows="6"
              id="requirements"
              name="requirements"
              value={form.requirements}
              onChange={update}
              required
              placeholder="Part numbers, quantities, delivery location, target date and any documents you need."
            />
          </label>
          <div className="actions">
            <button className="site-button" type="submit" disabled={!ready}>
              Open email draft <Icon name="open" size={17} />
            </button>
            <button className="text-link" type="button" onClick={copyRequest}>
              <Icon name="copy" size={17} />
              Copy request
            </button>
          </div>
          {!status && <p>You can review and send the draft in your email app.</p>}
        </form>
        <p role="status">{status}</p>
        {status && (
          <textarea
            className="request-text"
            aria-label="Request text"
            ref={preview}
            value={body}
            readOnly
            rows={7}
            onFocus={(event) => event.target.select()}
          />
        )}
      </div>
    </main>
  )
}
