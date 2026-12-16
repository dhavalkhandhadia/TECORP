import { useState } from 'react'
import GlobalSourcing from './GlobalSourcing'
import OrderWalkthrough from './OrderWalkthrough'
import Icon from './SourcingIcon'
import { Lifecycle, Compliance } from './BatchRecords'
import { Link } from 'react-router-dom'
import ProductViewer from './ProductViewer'
import './sourcing.css'
import DeliveryDial from './DeliveryDial'

function Enquiry({ product, timing }) {
  const brief = [product && 'Product group: ' + product, timing && 'Requested delivery: ' + timing]
    .filter(Boolean)
    .join('\n')
  const summary = [product, timing && 'Target ' + timing.replace(' ', '\u00a0')].filter(Boolean).join(' · ')
  return (
    <article className="enquiry medium">
      <div className="envelope" aria-hidden="true">
        <img loading="lazy" alt="" src="/media/satin-envelope.webp" />
        <div key={summary} className="letter">
          <b>TEC</b>
          <small>RFQ</small>
          <i>{product || 'Parts list'}</i>
          <i>{timing ? 'Target · ' + timing : 'Valsad'}</i>
        </div>
        <img className="envelope-face" loading="lazy" alt="" src="/media/satin-envelope.webp" />
      </div>
      <div className="card-copy">
        <h3>Need a quote?</h3>
        <p key={summary}>{summary || 'Send your parts list to our team in Valsad.'}</p>
        <Link to="/quote" state={{ brief }}>
          {brief ? 'Review enquiry' : 'Get a quote'} <Icon name="arrow" size={18} />
        </Link>
      </div>
    </article>
  )
}

export default function SourcingGrid() {
  const [record, selectRecord] = useState(0)
  const [product, setProduct] = useState(null)
  const [timing, setTiming] = useState(null)
  const [paused, setPaused] = useState(false)
  return (
    <section
      id="sourcing"
      className={paused ? 'sourcing paused' : 'sourcing'}
      aria-labelledby="sourcing-heading"
    >
      <div className="section-heading">
        <h2 id="sourcing-heading">
          From part number to delivery<span>.</span>
        </h2>
        <button aria-label={paused ? 'Play motion' : 'Pause motion'} onClick={() => setPaused(!paused)}>
          <Icon name={paused ? 'play' : 'pause'} size={17} />
        </button>
      </div>
      <div className="sourcing-grid">
        <GlobalSourcing paused={paused} />
        <DeliveryDial paused={paused} onChoose={setTiming} />
        <ProductViewer onChoose={setProduct} paused={paused} />
        <Lifecycle paused={paused} active={record} select={selectRecord} />
        <Compliance active={record} select={selectRecord} paused={paused} />
        <OrderWalkthrough paused={paused} />
        <Enquiry product={product} timing={timing} />
      </div>
    </section>
  )
}
