import MediaImage from './MediaImage'
import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import Icon from './SourcingIcon'
import './product-viewer.css'
import { productLines } from '../config/products'

const requestDetails = {
  cables: ['Core size', 'Cable type', 'Length'],
  earthing: ['Clamp type', 'Model', 'Cable length'],
  safety: ['Lock size', 'Hasp type', 'Quantity'],
  piping: ['Diameter', 'Material', 'Fitting type'],
}

const count = productLines.length
const wrap = (value) => ((value % count) + count) % count
const distance = (value) => wrap(value + count / 2) - count / 2

// Annotation anchors are percentages of the square illustrations.
const parts = {
  automation: { image: 'meter' },
  cables: {
    image: 'cable',
    pins: [
      [15, 84],
      [79, 34],
      [70, 73],
    ],
  },
  earthing: {
    image: 'earthing',
    pins: [
      [15, 53],
      [83, 45],
      [61, 84],
    ],
  },
  safety: {
    image: 'lock',
    pins: [
      [26, 23],
      [73, 25],
      [73, 71],
    ],
  },
  piping: {
    image: 'pipes',
    pins: [
      [12, 64],
      [80, 26],
      [39, 63],
    ],
  },
}
const annotations = {
  cables: 'Include the size, cores and length.',
  earthing: 'Specify the monitor and clamp.',
  safety: 'Include shackle size and quantity.',
  piping: 'Share the diameter and material.',
}

const summaries = {
  automation: 'Test the pressure transmitter.',
  cables: 'Power and instrumentation cables.',
  earthing: 'Monitors, cables and clamps.',
  safety: 'Padlocks, hasps and safety tags.',
  piping: 'Conduits, fittings and supports.',
}

function Readout({ probe, pressure }) {
  const reading = useTransform(probe, (value) => (6.25 + value * 2.8).toFixed(2))
  return (
    <svg className="readout" viewBox="0 0 275 275">
      <g transform="translate(160.5 115.5)">
        <motion.text
          x="0"
          textAnchor="middle"
          y="8.5"
          fontSize="27"
          letterSpacing="-1.8"
          fontWeight="600"
          fontFamily="Geist, sans-serif"
          fill="#2a5350"
        >
          {pressure === null ? reading : pressure.toFixed(2)}
        </motion.text>
      </g>
    </svg>
  )
}
function Product({ item, i, position, probe, pressure }) {
  // Wrap out of view, so reversing the gesture always brings back the same object.
  const offset = useTransform(position, (value) => distance(i - value))
  const x = useTransform(offset, (d) => 100 * d + '%')
  const rotate = useTransform(offset, (d) => 18 * d)
  const y = useTransform(offset, (d) => 20 * Math.abs(d))
  const scale = useTransform(offset, [-1, 0, 1], [0.73, 1, 0.73])
  const opacity = useTransform(offset, [-1, -0.55, 0, 0.55, 1], [0, 0.85, 1, 0.85, 0])
  return (
    <motion.span className="product-object" style={{ x, rotate, y, scale, opacity }}>
      <MediaImage
        fetchPriority="low"
        alt=""
        draggable={false}
        src={'/media/satin-' + parts[item.id].image + '.webp'}
      />
      {i === 0 && <Readout probe={probe} pressure={pressure} />}
    </motion.span>
  )
}

// A fictional 0–10 bar transmitter with a linear 4–20 mA output.
function Signal({ pressure }) {
  return (
    <span className="signal" aria-hidden="true">
      <span className="led-bar">
        {Array.from({ length: 20 }, (_, i) => (
          <i key={i} data-lit={i < Math.round(pressure * 2)} />
        ))}
      </span>
      <span>
        {(4 + pressure * 1.6).toFixed(1)} <small>mA</small>
      </span>
    </span>
  )
}

function PressureControl({ value, onChange }) {
  return (
    <label className="pressure-control">
      <b>{value.toFixed(2)} bar</b>
      <span className="rail" style={{ '--level': value * 10 + '%' }}>
        <span aria-hidden="true">
          <i />
        </span>
        <input
          type="range"
          min="0"
          max="10"
          step="0.05"
          value={value}
          onChange={(event) => onChange(event.target.valueAsNumber)}
          aria-label="Sample transmitter pressure"
          aria-valuetext={value.toFixed(2) + ' bar, output ' + (4 + value * 1.6).toFixed(1) + ' milliamps'}
        />
      </span>
    </label>
  )
}

export default function ProductViewer({ onChoose, paused, initialProduct }) {
  const checklistId = useId()
  const [index, select] = useState(() =>
    Math.max(
      0,
      productLines.findIndex((item) => item.name === initialProduct),
    ),
  )
  const [pressure, setPressure] = useState(6.25)
  const current = productLines[index]
  const [expanded, setExpanded] = useState(false)
  const testing = index === 0 && expanded
  const drag = useRef(null)
  const swiped = useRef(false)
  const position = useSpring(index, { stiffness: 360, damping: 33, mass: 0.94 })
  const probe = useSpring(0, { stiffness: 220, damping: 25 })
  const tilt = useTransform(probe, [-1, 1], [-7, 7])
  const reduced = useReducedMotion()
  const staticView = paused || reduced

  function settle(value, chosen = true) {
    staticView ? position.jump(value) : position.set(value)
    const next = wrap(value)
    select(next)
    if (chosen) onChoose(productLines[next].name)
  }

  function press(event) {
    if (!event.isPrimary || event.button !== 0) return
    swiped.current = false
    probe.set(0)
    const width = event.currentTarget.clientWidth
    drag.current = {
      id: event.pointerId,
      origin: position.get(),
      width,
      x: event.clientX,
      time: event.timeStamp,
      lastX: event.clientX,
      speed: 0,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event) {
    if (!expanded && !staticView && event.pointerType === 'mouse' && !drag.current) {
      const box = event.currentTarget.getBoundingClientRect()
      probe.set((2 * (event.clientX - box.left)) / box.width - 1)
    }
    const start = drag.current
    if (event.pointerId !== start?.id) return
    const dx = start.x - event.clientX
    if (!swiped.current && Math.abs(dx) < 6) return
    swiped.current = true
    const dt = event.timeStamp - start.time
    if (dt > 0) {
      start.speed = 0.35 * start.speed + (0.65 * (start.lastX - event.clientX)) / dt
      start.lastX = event.clientX
      start.time = event.timeStamp
    }
    if (!staticView) position.jump(start.origin + dx / (start.width * 0.68))
  }

  function release(event) {
    const start = drag.current
    if (event.pointerId !== start?.id) return
    drag.current = null
    if (!swiped.current) return
    const dx = (start.x - event.clientX) / start.width
    const speed = event.timeStamp - start.time < 80 ? start.speed : 0
    // A flick can complete a short throw. Reversing toward the starting point
    // should never fling the carousel past it into the opposite product.
    const projection = dx + Math.min(0.22, Math.max(-0.22, speed * 0.32))
    const step =
      Math.abs(dx) > 0.045 && Math.sign(projection) === Math.sign(dx) && Math.abs(projection) >= 0.18
        ? Math.sign(dx)
        : 0
    if (step) settle(Math.round(start.origin) + step)
    else choose(index, false)
  }

  function cancel() {
    if (!drag.current) return
    drag.current = null
    settle(position.get() + distance(index - position.get()), false)
  }

  function choose(i, chosen = true) {
    const nearest = Math.round(position.get())
    settle(nearest + distance(i - nearest), chosen)
  }

  return (
    <article
      className="catalog small"
      data-expanded={expanded}
      data-testing={testing}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && expanded) {
          setExpanded(false)
          event.currentTarget.querySelector('.catalog-view').focus({ preventScroll: true })
        }
      }}
    >
      <Link className="product-link" to={'/products#' + current.id} aria-label={'Explore ' + current.name}>
        <Icon name="open" size={19} />
      </Link>
      <button
        className="catalog-view"
        aria-expanded={expanded}
        aria-controls={checklistId}
        onPointerDown={press}
        onPointerMove={move}
        onPointerLeave={() => probe.set(0)}
        onPointerUp={release}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
        onClick={(event) => {
          if (swiped.current && event.detail) return
          if (!expanded) onChoose(current.name)
          setExpanded(!expanded)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            choose(index + (event.key === 'ArrowRight' ? 1 : -1))
          }
        }}
      >
        <span className="spec-trigger">
          <Icon name={expanded ? 'close' : 'focus'} size={15} />
          {expanded ? 'Close' : 'Inspect'}
          <span className="sr-only">{' ' + current.name + ' details'}</span>
        </span>
        <motion.span className="product-stage" aria-hidden="true" style={{ rotate: staticView ? 0 : tilt }}>
          {productLines.map((item, i) => (
            <Product
              key={item.id}
              item={item}
              i={i}
              position={position}
              probe={probe}
              pressure={testing ? pressure : null}
            />
          ))}
        </motion.span>
        {testing && <Signal pressure={pressure} />}
        <span className="quote-hints" aria-hidden="true" key={current.id}>
          {current.id !== 'automation' &&
            requestDetails[current.id].map((text, i) => {
              const [x, y] = parts[current.id].pins[i]
              const [endX, endY] = [
                [-11, 20],
                [110, 21],
                [115, 85],
              ][i]
              return (
                <span key={text} className="sample-point" style={{ '--order': i }}>
                  <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
                    <path
                      d={'M' + x + ' ' + y + 'L' + (endX + (i === 0 ? 12 : -12)) + ' ' + endY + 'H' + endX}
                      stroke="#ffce78"
                      strokeWidth=".75"
                      pathLength="1"
                    />
                    <circle cx={x} cy={y} r="2.35" fill="#ffbd47" stroke="white" strokeWidth="1.1" />
                  </svg>
                  <span style={{ left: endX + '%', top: endY + '%' }}>{text}</span>
                </span>
              )
            })}
        </span>
      </button>
      <div className="card-copy" id={checklistId}>
        <h3 aria-live="polite">{current.name}</h3>
        {testing ? (
          <PressureControl value={pressure} onChange={setPressure} />
        ) : (
          <p key={index + '-' + expanded}>{expanded ? annotations[current.id] : summaries[current.id]}</p>
        )}
      </div>
      <div
        className="products"
        role="group"
        aria-label="Product range"
        style={{ '--category': index }}
        onKeyDown={(event) => {
          const keys = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 }
          if (!Object.hasOwn(keys, event.key)) return
          event.preventDefault()
          const target = wrap(keys[event.key])
          choose(target)
          event.currentTarget.querySelectorAll('button')[target].focus({ preventScroll: true })
        }}
      >
        {productLines.map(({ name, id }, i) => (
          <button
            key={id}
            aria-label={name}
            title={name}
            onClick={() => choose(i)}
            aria-pressed={index === i}
          >
            <MediaImage fetchPriority="low" src={'/media/satin-' + parts[id].image + '.webp'} alt="" />
          </button>
        ))}
      </div>
    </article>
  )
}
