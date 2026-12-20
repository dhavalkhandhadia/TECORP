import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { batch, otherBatch } from '../config/sampleRecords'
import Icon from './SourcingIcon'
import MediaImage from './MediaImage'
import './batch-check.css'

export default function BatchCheck({ paused }) {
  const [number, setNumber] = useState(batch)
  const [checked, setChecked] = useState(false)
  const pending = useRef(null)
  const still = useReducedMotion() || paused
  const travel = useSpring(0, { stiffness: 650, damping: 26, mass: 0.7 })
  const y = useTransform(travel, (v) => v * 20 + '%')
  const tilt = useTransform(travel, [-0.2, 0, 1], [7, 4, 0])
  const matches = number === batch
  const verdict = checked ? (matches ? 'match' : 'mismatch') : undefined
  const message = matches ? 'Both records show ' + batch + '.' : 'Different batches. Check the digits.'

  // Print on contact, not after an arbitrary timer. Swapping the sheet cancels
  // an unfinished press so a new sheet never inherits the previous result.
  useMotionValueEvent(travel, 'change', (value) => {
    if (value < 0.99 || !pending.current) return
    if (pending.current.touch && !still) navigator.vibrate?.(8)
    pending.current = null
    setChecked(true)
    travel.jump(1)
    travel.set(0)
  })

  function stamp(event) {
    if (still) {
      setChecked(true)
      return
    }
    pending.current = { touch: event.nativeEvent.pointerType === 'touch' }
    travel.set(1)
  }

  function reset() {
    pending.current = null
    travel.set(0)
    setChecked(false)
  }

  return (
    <article className="small batch-check" data-verdict={verdict}>
      <Link
        className="product-link"
        to="/compliance"
        state={{ testSheet: true, comparison: matches ? verdict : 'mismatch' }}
        aria-label="Explore sample documents"
      >
        <Icon name="open" size={19} />
      </Link>
      <button
        type="button"
        className="batch-press"
        onClick={stamp}
        onPointerDown={() => {
          if (!still && !pending.current) travel.set(-0.17)
        }}
        onPointerCancel={() => {
          if (!pending.current) travel.set(0)
        }}
        onPointerLeave={() => {
          if (!pending.current) travel.set(0)
        }}
      >
        <span className="sr-only">Check </span>
        <span className="batch-scene">
          <span className="sample-tag">
            <i />
            <small>Drum tag</small>
            <strong>{batch}</strong>
          </span>
          <svg
            aria-hidden="true"
            className="tag-cord"
            viewBox="0 0 340 226"
            fill="none"
            strokeLinecap="round"
          >
            <path d="M58 81C31 72 29 30 42 28C59 26 60 70 60 82" stroke="#ad590d" strokeWidth="5.2" />
            <path d="M58 80C31 71 29 29 42 27C59 25 60 69 60 81" stroke="#ffca5e" strokeWidth="3.3" />
          </svg>
          <span className="sample-sheet" key={number}>
            <small>Sample sheet</small>
            <strong>{number}</strong>
            <span className="sheet-code" />
            {checked && (
              <span className="sheet-ink">
                <Icon name={matches ? 'check' : 'close'} />
              </span>
            )}
          </span>
          <motion.span className="stamp-tool" style={still ? { rotate: 4 } : { y, rotate: tilt }}>
            <MediaImage
              alt=""
              width={520}
              height={520}
              draggable="false"
              fetchPriority="low"
              src="/media/stamp.webp"
            />
          </motion.span>
        </span>
      </button>
      <div className="card-copy">
        <h3>Batch records</h3>
        <p role="status">
          {checked ? message : 'Compare the tag and test sheet.'}
          <span className="sr-only">
            {' '}
            Drum tag {batch}. Sample sheet {number}.
          </span>
        </p>
      </div>
      <div className="batch-actions">
        <button type="button" onClick={checked ? reset : stamp}>
          <Icon name={checked ? 'restart' : 'stamp'} size={17} />
          {checked ? 'Reset' : 'Check batch'}
        </button>
        <button
          type="button"
          className="swap-sheet"
          onClick={() => {
            reset()
            setNumber(matches ? otherBatch : batch)
          }}
        >
          <Icon name="sheet" size={16} />
          Swap sheet
        </button>
      </div>
    </article>
  )
}
