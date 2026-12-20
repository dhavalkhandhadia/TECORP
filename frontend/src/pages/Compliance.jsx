import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Lifecycle, Compliance as RecordDesk } from '../components/BatchRecords'
import { records, sampleRows, batch, otherBatch } from '../config/sampleRecords'
import Icon from '../components/SourcingIcon'
import MediaImage from '../components/MediaImage'
import './guides.css'

const prompts = [
  'A datasheet describes the cable. Compare the core count, conductor size and jacket with your specification.',
  'Use the test reference and the drum ID to check which cable the report covers. Ask for the specific test results you need.',
  'Compare the drum ID, quantity and cable length with the order and the label on the drum.',
]

export default function Compliance() {
  const { state } = useLocation()
  const [selected, setSelected] = useState(state?.testSheet ? 1 : 0)
  const [comparison, compare] = useState(state?.comparison ?? null)
  function select(index) {
    setSelected(index)
    compare(null)
  }
  const record = records[selected]
  const sheetNumber = comparison === 'mismatch' ? otherBatch : batch
  return (
    <main className="wrap guide-page document-page">
      <div className="intro guide-intro">
        <div>
          <h1>
            Documentation<span>.</span>
          </h1>
          <p>Follow a sample cable drum from its datasheet to delivery.</p>
        </div>
        <MediaImage width="520" height="520" src="/media/stamp.webp" alt="" fetchPriority="high" />
      </div>
      <section id="case-studies" className="sourcing sample-reader">
        <h2 className="sr-only">Sample cable records</h2>
        <Lifecycle comparison={comparison} active={selected} select={select} />
        <RecordDesk comparison={comparison} active={selected} select={select} compare={compare} />
      </section>
      <section aria-live="polite" id="sheet-detail">
        <div>
          <h2>{record.title}</h2>
          <p>{prompts[selected]}</p>
        </div>
        <dl>
          {[...sampleRows[selected], ['Batch', sheetNumber]].map(([field, value]) => (
            <div key={field}>
              <dt>{field}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="page-next">
        <div>
          <h2>Need specific documents?</h2>
          <p>List any certificates, reports or drawings you need so we can check availability.</p>
        </div>
        <Link className="site-button" to="/quote">
          Request a quote <Icon name="arrow" size={18} />
        </Link>
      </section>
    </main>
  )
}
