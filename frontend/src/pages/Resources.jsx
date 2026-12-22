import { useState } from 'react'
import { Link, useOutletContext, useLocation } from 'react-router-dom'
import { catalogue } from '../config/products'
import { requirementsFrom } from '../config/enquiry'
import Icon from '../components/SourcingIcon'
import MediaImage from '../components/MediaImage'
import './guides.css'

const questions = [
  [
    'Can I send a drawing or a bill of materials?',
    'Yes. Open the email draft and attach the files before sending it.',
  ],
  [
    'What if I only have a part number?',
    'Send the number and the make if you know it. A nameplate photo or datasheet can help us identify the part.',
  ],
  [
    'How do I ask about a delivery date?',
    'Include the delivery location, PIN code and the date you need the parts. We’ll check availability and timing.',
  ],
  [
    'What if the original part is no longer available?',
    'Tell us if you can consider an alternative and which specifications must stay the same.',
  ],
]

function Checklist() {
  const { product } = useOutletContext()
  const { state } = useLocation()
  const [group, setGroup] = useState(() => catalogue.find((item) => item.name === (state?.product || product)) || catalogue[0])
  const [excluded, setExcluded] = useState([])
  const fields = Array.from(
    new Set([...group.highlights, 'Quantity', 'Delivery location', 'Required documents']),
  )
  const included = fields.filter((field) => !excluded.includes(field))
  const request = { product: group.name, fields: included }
  const file = 'data:text/plain;charset=utf-8,' + encodeURIComponent(requirementsFrom(request) + '\n')

  return (
    <section className="parts-builder">
      <div className="builder-settings">
        <div className="intro">
          <h1>Parts list template</h1>
          <p>Choose the details you’d like to include in your enquiry.</p>
        </div>
        <label htmlFor="family-select">Product family</label>
        <div className="family-select">
          <select
            id="family-select"
            value={group.id}
            onChange={(event) => {
              setGroup(catalogue.find((item) => item.id === event.target.value))
              setExcluded([])
            }}
          >
            {catalogue.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <Icon name="chevron" size={18} />
        </div>
        <p className="parts-tip" aria-live="polite">
          {group.guide}
        </p>
      </div>
      <fieldset className="template-fields">
        <legend className="sr-only">Fields to include in your template</legend>
        <div>
          <MediaImage width="32" height="42" src="/tec-ink.svg" alt="TEC" />
          <span>{group.name}</span>
        </div>
        {fields.map((field) => (
          <label key={field}>
            <input
              type="checkbox"
              checked={!excluded.includes(field)}
              onChange={(event) => {
                setExcluded(
                  event.target.checked ? excluded.filter((name) => name !== field) : [...excluded, field],
                )
              }}
            />
            <span>
              <Icon name="check" size={14} />
            </span>
            {field}
          </label>
        ))}
      </fieldset>
      <div className="actions">
        <Link className="site-button" to="/quote" state={request}>
          Use in enquiry <Icon name="arrow" size={18} />
        </Link>
        <a className="text-link" download={'TEC-' + group.id + '.txt'} href={file}>
          Download .txt <Icon name="download" size={17} />
        </a>
      </div>
    </section>
  )
}

export default function Resources() {
  return (
    <main className="wrap guide-page">
      <Checklist />
      <section className="resource-notes">
        <div id="compliance">
          <h2>Product documents</h2>
          <p>See how a cable drum’s batch number connects its datasheet, test certificate and delivery note.</p>
          <Link className="text-link" to="/compliance">
            Check a sample batch <Icon name="open" size={16} />
          </Link>
        </div>
        <div id="faqs" className="questions">
          <h2>Common questions</h2>
          {questions.map(([title, answer]) => (
            <details name="questions" key={title}>
              <summary>
                {title}
                <Icon name="plus" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
