import { Link, useOutletContext } from 'react-router-dom'
import { useMotionValue } from 'framer-motion'
import Envelope from './Envelope'
import GlobalSourcing from './GlobalSourcing'
import ProductRail from './ProductRail'
import OrderWalkthrough from './OrderWalkthrough'
import Icon from './SourcingIcon'
import SignalMeter from './SignalMeter'
import './mechanisms.css'
import DeliveryDial from './DeliveryDial'
import CableMeasure from './CableMeasure'
import PartSelector from './PartSelector'
import { cables } from '../config/products'

// Reprint just the changed words. The paper, its hover position and the
// button stay mounted even through a continuous drag of the cable reel.
function Ink({ children }) {
  return children ? (
    <span className="enquiry-ink" key={children}>
      {children}
    </span>
  ) : null
}

function Enquiry({ product, timing, cableLength, alternatives }) {
  const cable = cableLength && cableLength + (product === cables.name ? '\u00a0m' : '\u00a0m cable')
  const preference = alternatives == null ? '' : alternatives ? 'Alternatives OK' : 'Exact only'
  const target = timing?.replace(' ', '\u00a0')
  const subject = product || cable
  const options = target || preference
  const selected = subject || options
  return (
    <article className="enquiry medium">
      <Envelope
        line1={<Ink>{subject || 'Parts list'}</Ink>}
        line2={<Ink>{timing ? 'Target · ' + timing : (product && cable) || preference || 'Valsad'}</Ink>}
      />
      <div className="card-copy">
        <h3>Need a quote?</h3>
        <p>
          {!selected && <span className="enquiry-invite">Send your parts list to our team in Valsad.</span>}
          <Ink>{product}</Ink>
          {product && cable ? ' · ' : null}
          <Ink>{cable}</Ink>
          {subject && options ? '\n' : null}
          {target && (
            <>
              Target <Ink>{target}</Ink>
            </>
          )}
          {target && preference ? ' · ' : null}
          <Ink>{preference}</Ink>
        </p>
        <Link to="/quote">
          <Ink>{selected ? 'Review enquiry' : 'Get a quote'}</Ink>
          <Icon name="arrow" size={18} />
        </Link>
      </div>
    </article>
  )
}

export default function SourcingGrid({ paused }) {
  const {
    product,
    timing,
    cableLength,
    alternatives,
    setProduct,
    setAlternatives,
    setTiming,
    setCableLength,
  } = useOutletContext()
  const reading = useMotionValue('6.25')
  return (
    <>
      <div className="sourcing-grid">
        <GlobalSourcing paused={paused} />
        <DeliveryDial initialTiming={timing} paused={paused} onChoose={setTiming} />
        <SignalMeter paused={paused} reading={reading} />
        <CableMeasure paused={paused} cableLength={cableLength} onChoose={setCableLength} />
        <PartSelector paused={paused} alternatives={alternatives} onChoose={setAlternatives} />
        <ProductRail paused={paused} reading={reading} initialProduct={product} onChoose={setProduct} />
        <Enquiry product={product} timing={timing} cableLength={cableLength} alternatives={alternatives} />
      </div>
      <OrderWalkthrough paused={paused} />
    </>
  )
}
