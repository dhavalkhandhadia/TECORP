import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Lifecycle, Inspection } from '../components/BatchRecords'
import { records, sampleRows, batch, otherBatch } from '../config/sampleRecords'
import { useScrub } from '../components/useScrub'
import Icon from '../components/SourcingIcon'
import './guides.css'
import './documents.css'

const prompts = [
  'Compare the core count, conductor size and jacket material with your specification.',
  'Check the test reference and drum ID to see which cable the report covers.',
  'Compare the drum ID, quantity and cable length with the order and drum label.',
]

export default function Compliance() {
  const { state } = useLocation()
  const [selected, setSelected] = useState(state?.testSheet ? 1 : 0)
  const [comparison, compare] = useState(state?.comparison ?? null)
  function select(index) {
    setSelected(index)
    compare(null)
  }
  const scrub = useScrub(selected, select, records.length)
  const record = records[selected]
  const mismatch = comparison === 'mismatch'
  const sheetNumber = mismatch ? otherBatch : batch
  const verdict = mismatch ? otherBatch+' differs from '+batch+'.' : batch+' matches the drum tag.'

  return (
    <main className="wrap guide-page document-page">
      <div className="intro">
        <h1>Product documents</h1>
        <p>Compare the batch number on a sample cable drum with its paperwork.</p>
      </div>
      <section id="case-studies" className="sample-reader" data-match={comparison}>
        <h2 className="sr-only">Sample cable records</h2>
        <div className="choices" {...scrub} style={{'--choice':selected}} role="group" aria-label="Inspect sample documents">
          {records.map(({paper,title},i)=>
            <button type="button" key={paper} aria-label={paper + ', ' + title} onClick={()=>select(i)} aria-pressed={i===selected}>
              {paper}
            </button>
          )}
        </div>
        <div className="batch-desk">
          <Lifecycle comparison={comparison} active={selected} select={select}/>
          <Inspection index={selected} number={sheetNumber} comparison={comparison}/>
        </div>
        <div className="batch-comparison">
          <p role="status">{comparison ? verdict : record.tip}</p>
          <div className="compare-actions">
            <button type="button" onClick={()=>compare(comparison?null:'match')}>
              <Icon name={comparison?'restart':'search'} size={16} />
              {comparison?'Reset':'Check batch'}
            </button>
            <button type="button" onClick={()=>compare(mismatch?'match':'mismatch')}>
              {mismatch?'Original sheet':'Swap sheet'}
              <Icon name="sheet" size={15}/>
            </button>
          </div>
        </div>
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
          <p>Tell us which reports, certificates or drawings you need.</p>
        </div>
        <Link className="site-button" to="/quote">
          Request a quote <Icon name="arrow" size={18} />
        </Link>
      </section>
    </main>
  )
}
