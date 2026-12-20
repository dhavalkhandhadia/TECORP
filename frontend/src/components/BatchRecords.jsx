import MediaImage from './MediaImage'
import { useCallback, useEffect, useId, useRef } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import Icon from './SourcingIcon'
import { useScrub } from './useScrub'
import { batch, otherBatch, records, sampleRows } from '../config/sampleRecords'
import './batch-records.css'

function Controls({ active, select, trace = false }) {
  const scrub = useScrub(active, select, records.length)
  return (
    <div
      className={trace ? 'record-track' : 'choices'}
      {...scrub}
      style={{ '--choice': active }}
      role="group"
      aria-label={trace ? 'Follow sample batch' : 'Inspect sample documents'}
    >
      {records.map(({ paper, step, icon }, i) => (
        <button key={step} onClick={() => select(i)} aria-pressed={active === i} data-past={active > i}>
          {trace && (
            <span>
              <Icon name={active > i ? 'check' : icon} size={15} />
            </span>
          )}
          {trace ? step : paper}
        </button>
      ))}
    </div>
  )
}

export function Lifecycle({ active, select, paused, comparison }) {
  const reduced = useReducedMotion()
  const drag = useRef(null)
  const swiped = useRef(false)
  const angle = useSpring(7, { stiffness: 176, damping: 12, mass: 0.83 })
  const travel = useSpring(0, { stiffness: 330, damping: 20, mass: 0.84 })
  // The paper and the knot share one coordinate system, even on a small phone.
  const tagX = useTransform(travel, (dx) => (dx / 136) * 100 + '%')
  const tagY = useTransform(travel, (dx) => -Math.abs(dx) * 0.16 + '%')
  const cord = useTransform(travel, (dx) => {
    const end = 198 + dx
    const lift = Math.abs(dx) * 0.25
    return (
      'M75 121C' +
      (107 + dx * 0.26) +
      ' ' +
      (142 - lift) +
      ' ' +
      (147 + dx * 0.68) +
      ' ' +
      (37 - lift) +
      ' ' +
      end +
      ' ' +
      (52 - lift)
    )
  })
  const still = reduced || paused
  function press(e) {
    if (!e.isPrimary || e.button !== 0) return
    swiped.current = false
    const width = e.currentTarget.querySelector('.reel-scene').offsetWidth
    drag.current = { id: e.pointerId, x: e.clientX, width }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function pull(e) {
    if (drag.current?.id === e.pointerId) {
      const dx = e.clientX - drag.current.x
      if (Math.abs(dx) > 6) swiped.current = true
      if (still) return
      const limit = dx < 0 ? 52 : 21
      travel.jump(limit * Math.tanh((dx * 340) / (drag.current.width * limit)))
      angle.set(Math.max(-4, Math.min(18, 7 - dx * 0.16)))
    } else if (!still && e.pointerType === 'mouse') {
      const r = e.currentTarget.getBoundingClientRect()
      angle.set(13 - (16 * (e.clientX - r.left)) / r.width)
    }
  }
  function drop(e, cancel = false) {
    if (drag.current?.id !== e.pointerId) return
    const dx = drag.current.x - e.clientX
    drag.current = null
    travel.set(0)
    angle.set(7)
    if (!cancel && Math.abs(dx) > 32) select((active + Math.sign(dx) + records.length) % records.length)
  }

  const record = records[active]
  return (
    <article className="small lifecycle" data-record={active} data-match={comparison}>
      <button
        className="reel"
        onPointerDown={press}
        onPointerMove={pull}
        onPointerUp={(e) => drop(e)}
        onPointerLeave={() => {
          if (!drag.current) angle.set(7)
        }}
        onPointerCancel={(e) => drop(e, true)}
        onLostPointerCapture={(e) => drop(e, true)}
        onClick={(e) => {
          if (e.detail && swiped.current) return
          if (!still) {
            angle.jump(0)
            angle.set(7)
          }
          select((active + 1) % records.length)
        }}
      >
        <span className="sr-only">
          Follow sample batch {batch}. {record.tag}, {record.field} {record.number}. Next record,{' '}
          {records[(active + 1) % records.length].step}.
        </span>
        <span className="reel-scene" aria-hidden="true">
          <MediaImage
            fetchPriority="low"
            width="480"
            height="480"
            draggable="false"
            src="/media/satin-reel.webp"
            alt=""
          />
          <svg className="twine" viewBox="0 0 340 226" fill="none">
            <motion.path
              stroke="#b45e06"
              strokeLinecap="round"
              strokeWidth="5"
              d={still ? 'M75 121C107 142 147 37 198 52' : cord}
            />
            <motion.path
              stroke="#ffcc55"
              strokeWidth="1.4"
              strokeLinecap="round"
              d={still ? 'M75 121C107 142 147 37 198 52' : cord}
            />
          </svg>
          <motion.span
            className="tag-shadow"
            style={still ? { rotate: 7 } : { rotate: angle, x: tagX, y: tagY }}
          >
            <span className="batch-tag">
              <span className="tag-head">
                <i /> TEC <small>Sample</small>
              </span>
              <span key={active} className="ticket-body">
                <small>{record.tag}</small>
                <strong>{batch}</strong>
                <span className="barcode">
                  <span key={comparison} />
                </span>
                <span className="tag-line">
                  <small>{record.field}</small>
                  <b>{record.number}</b>
                </span>
              </span>
            </span>
          </motion.span>
        </span>
      </button>
      <div className="card-copy">
        <h3>Trace the batch</h3>
        <p key={active} aria-live="polite">
          {record.trace}
        </p>
      </div>
      <Controls active={active} select={select} trace />
    </article>
  )
}

function CableSection() {
  return (
    <g transform="translate(68 115)" stroke="#254a9b" strokeWidth="1.2">
      <circle r="31" fill="#dbe8ff" />
      <circle r="27" fill="white" />
      {[
        [0, -13],
        [13, 0],
        [0, 13],
        [-13, 0],
      ].map(([x, y]) => (
        <g key={x + '-' + y} transform={'translate(' + x + ' ' + y + ')'}>
          <circle r="9" fill="#ddeaff" />
          <circle r="5.9" fill="#fff" />
          {Array.from({ length: 7 }, (_, i) => (
            <circle
              key={i}
              r="1.2"
              fill="#577dcb"
              stroke="none"
              cx={i ? 3.52 * Math.cos(i * 1.0472) : 0}
              cy={i ? 3.52 * Math.sin(i * 1.0472) : 0}
            />
          ))}
        </g>
      ))}
      <path
        d="M-30 -7H-47M-30 8H-47M-43 -13V14M-41 -4L-45 -10M-41 11L-45 5M14 -25L25 -35H41M0 12L29 30H48M32 -8H50M29 11H43"
        fill="none"
        strokeWidth=".9"
      />
      <circle cx="14" cy="-25" r="1.5" />
      <circle cx="0" cy="12" r="1.5" />
    </g>
  )
}

function Sheet({ index, number, comparison }) {
  const record = records[index]
  const rows = sampleRows[index]
  return (
    <g fill="#173367" fontFamily="Geist, sans-serif">
      <path d="M13 0H213L236 23V199Q236 212 223 212H13Q0 212 0 199V13Q0 0 13 0" fill="#fff" />
      <path d="M213 0L236 23H218Q213 23 213 18" fill="#dee7f7" />
      <text x="17" y="23" fill="#586e9a" fontWeight="700" fontSize="8.7" letterSpacing="1.3">
        SAMPLE / {record.reference}
      </text>
      <text x="17" y="47" fontWeight="700" fontSize="18" letterSpacing="-.6">
        {record.title}
      </text>
      <path d="M17 58H217" stroke="#284589" strokeWidth="2" />
      {index === 0 && <CableSection />}
      {index === 1 && (
        <g transform="translate(67 110)" stroke="#3958ab" fill="none">
          <path d="M-12 20L-27 48 -13 43 -8 55 3 28 12 50 18 39 30 44 16 15Z" fill="#e2edff" />
          <circle r="30" strokeDasharray="2.5 1.6" strokeWidth="5" />
          <circle r="25" strokeWidth="1.7" />
          <path d="m-12 0 8 8 17-18" strokeWidth="3" />
        </g>
      )}
      {index === 2 && (
        <g
          transform="translate(24,83)"
          fill="#eff5ff"
          stroke="#4266a4"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M0 16 36 0 76 16 39 33ZM0 16V50L39 69V33ZM39 33V69L76 51V16Z" />
          <path d="M15 9 54 26V39L61 36V23L22 6Z" fill="#a1b9ec" />
          <path d="M7 43l16 8m-16-3 10 5" />
        </g>
      )}
      {rows.map(([key, value], i) => (
        <g key={key} transform={'translate(122 ' + (83 + i * 21) + ')'}>
          <path d="M-1 6H97" stroke="#cbdaec" />
          <text fontSize="9.5" fill="#576f97">
            {key}
          </text>
          <text x="96" fontSize="9.5" textAnchor="end" fontWeight="600">
            {value}
          </text>
        </g>
      ))}
      <rect
        x="16"
        y="170"
        width="202"
        height="26"
        rx="4"
        fill={comparison === 'match' ? '#d5f5e3' : comparison === 'mismatch' ? '#ffe0d5' : '#e7efff'}
      />
      <text x="24" y="187" fontSize="11" fontWeight="600">
        Batch
      </text>
      <text x="210" y="187" textAnchor="end" fontFamily="monospace" fontWeight="700" fontSize="10.8">
        {number}
      </text>
    </g>
  )
}

export function Inspection({ index, paused, number = batch, comparison }) {
  const reduced = useReducedMotion()
  const paper = useRef(null)
  const spring = { stiffness: 470, damping: 37, mass: 0.8 }
  const x = useSpring(68, spring)
  const y = useSpring(115, spring)
  // Lift the lens at the bottom of the paper so the hand and the card edge
  // never cover the identifier we are sampling.
  const lensY = useTransform(y, (v) => Math.min(v, 148))
  const zoom = 1.5
  const shiftX = useTransform(x, (v) => -zoom * v)
  const shiftY = useTransform(y, (v) => -zoom * v)
  const id = useId()
  const place = useCallback(
    (a, b) => {
      if (paused || reduced) {
        x.jump(a)
        y.jump(b)
      } else {
        x.set(a)
        y.set(b)
      }
    },
    [paused, reduced, x, y],
  )
  const rest = useCallback(() => {
    if (comparison) place(187, 183)
    else place(68, 115)
  }, [comparison, place])
  useEffect(() => rest(), [rest, index])

  function inspect(e) {
    if (e.pointerType === 'touch' && e.type === 'pointermove' && !e.buttons) return
    const svg = paper.current
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
    if (pt.y >= 163 && pt.x >= 148) place(187, 183)
    else place(Math.max(35, Math.min(199, pt.x)), Math.max(38, Math.min(183, pt.y)))
  }
  return (
    <button
      className="inspection"
      aria-label={
        'Inspect sample ' +
        records[index].title +
        ', batch ' +
        number +
        '. Tap a field or use the arrow keys to magnify it.'
      }
      onPointerMove={inspect}
      onPointerDown={inspect}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') rest()
      }}
      onClick={(e) => {
        if (!e.detail) place(x.get() > 120 ? 68 : 177, x.get() > 120 ? 115 : 100)
      }}
      onKeyDown={(e) => {
        const points = {
          ArrowLeft: [68, 115],
          ArrowRight: [174, 103],
          ArrowDown: [187, 183],
          ArrowUp: [98, 40],
        }
        if (Object.hasOwn(points, e.key)) {
          e.preventDefault()
          place(...points[e.key])
        }
      }}
    >
      <span className="desk" aria-hidden="true">
        <span className="back-sheet"></span>
        <span className="back-sheet second"></span>
        <svg ref={paper} className="report" viewBox="0 0 236 212" fill="none">
          <defs>
            <g id={id + '-page'}>
              <Sheet index={index} number={number} comparison={comparison} />
            </g>
            <clipPath id={id + '-glass'}>
              <circle r="39" />
            </clipPath>
            <linearGradient id={id + '-rim'} x1=".2" y1="0" x2=".8" y2="1">
              <stop stopColor="#9fbaff" />
              <stop offset=".47" stopColor="#477cf8" />
              <stop offset="1" stopColor="#2754cb" />
            </linearGradient>
            <linearGradient id={id + '-grip'} x1=".02" y1="0" x2=".96" y2=".16">
              <stop stopColor="#346be0" />
              <stop offset=".38" stopColor="#628fff" />
              <stop offset="1" stopColor="#214cbb" />
            </linearGradient>
          </defs>
          <use href={'#' + id + '-page'} className="report-page" key={index + '-' + number} />
          <motion.g className="loupe" style={{ x, y: lensY }}>
            <g transform="rotate(55)">
              <rect x="-11" y="39" width="22" height="69" rx="11" fill={'url(#' + id + '-grip)'} />
            </g>
            <circle r="49" fill="#315ed7" />
            <circle r="44.5" stroke={'url(#' + id + '-rim)'} strokeWidth="11" />
            {comparison && (
              <circle r="41" stroke={comparison === 'match' ? '#72edb5' : '#ff8f69'} strokeWidth="3.5" />
            )}
            <g clipPath={'url(#' + id + '-glass)'}>
              <circle r="39" fill="#fff" />
              <motion.g style={{ x: shiftX, y: shiftY }}>
                <use href={'#' + id + '-page'} transform={'scale(' + zoom + ')'} />
              </motion.g>
              <circle r="39" fill="#9dd7ff29" stroke="#91ace755" strokeWidth="6" />
              <path
                d="M-29 -11Q-25-23-13-27"
                strokeWidth="4"
                strokeLinecap="round"
                stroke="white"
                opacity=".8"
              />
            </g>
          </motion.g>
        </svg>
      </span>
    </button>
  )
}
export function Compliance({ active, select, paused, comparison, compare }) {
  const mismatch = comparison === 'mismatch'
  const number = mismatch ? otherBatch : batch
  const verdict = mismatch ? otherBatch + ' differs from ' + batch + '.' : batch + ' matches the drum tag.'
  return (
    <article className="small compliance" data-match={comparison}>
      <Inspection index={active} number={number} comparison={comparison} paused={paused} />
      <div className="card-copy">
        <h3>Inspect the sheet</h3>
        <div className="batch-comparison">
          <p role="status">{comparison ? verdict : records[active].tip}</p>
          <div className="compare-actions">
            <button type="button" onClick={() => compare(comparison ? null : 'match')}>
              <Icon name={comparison ? 'restart' : 'search'} size={16} />
              {comparison ? 'Reset' : 'Check batch'}
            </button>
            <button type="button" onClick={() => compare(mismatch ? 'match' : 'mismatch')}>
              {mismatch ? 'Original sheet' : 'Swap sheet'}
              <Icon name="sheet" size={15} />
            </button>
          </div>
        </div>
      </div>
      <Controls active={active} select={select} />
    </article>
  )
}
