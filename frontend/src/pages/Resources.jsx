import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { catalogue } from '../config/products'
import { requirementsFrom } from '../config/enquiry'
import Icon from '../components/SourcingIcon'
import MediaImage from '../components/MediaImage'
import './guides.css'

const questions = [
  [
    'Can I send a drawing or a bill of materials?',
    'Yes. Prepare an enquiry here, then attach your files in your email app before sending it to TEC.',
  ],
  [
    'What if I only have a part number?',
    'Include the part number and make, if known. A photo of the nameplate or the original datasheet can help identify the item.',
  ],
  [
    'How do I ask about a delivery date?',
    'Include the delivery location, PIN code and the date you need the parts. The delivery dial on the home page sets a target for your request. Availability and timing need confirmation.',
  ],
  [
    'What if the original part is no longer available?',
    'Tell us whether you need the exact make and model or can consider an alternative. Include the specifications that must stay the same.',
  ],
]

function Checklist() {
  const { product } = useOutletContext()
  const [group, setGroup] = useState(() => catalogue.find((item) => item.name === product) || catalogue[0])
  const [excluded, setExcluded] = useState([])
  const fields = Array.from(
    new Set([...group.highlights, 'Quantity', 'Delivery location', 'Required documents']),
  )
  const included = fields.filter((field) => !excluded.includes(field))
  const request = { product: group.name, fields: included }
  const file = 'data:text/plain;charset=utf-8,' + encodeURIComponent(requirementsFrom(request) + '\n')

  return (
    <div className="parts-builder">
      <div>
        <h2>Parts list template</h2>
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
        <p key={group.id} aria-live="polite">
          {group.guide}
        </p>
      </div>
      <fieldset className="template-fields">
        <legend className="sr-only">Fields to include in your template</legend>
        <div>
          <b>TEC</b>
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
    </div>
  )
}

export default function Resources() {
  return (
    <main className="wrap guide-page">
      <div className="intro guide-intro">
        <div>
          <h1>
            Resources<span>.</span>
          </h1>
          <p>
            Choose a product family and keep the fields you need. Download a blank template or fill it in on
            the quote page.
          </p>
        </div>
        <MediaImage width="520" height="520" src="/media/spec-folder.webp" alt="" fetchPriority="high" />
      </div>
      <Checklist />
      <section className="resource-notes">
        <div id="compliance">
          <h2>Product documents</h2>
          <p>Use a sample cable order to compare a datasheet, test certificate and delivery note.</p>
          <Link className="text-link" to="/compliance">
            Explore sample documents <Icon name="open" size={16} />
          </Link>
        </div>
        <div id="faqs" className="questions">
          <h2>Common questions</h2>
          {questions.map(([title, answer]) => (
            <details key={title}>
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
