import { useId, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import Digit from './Digit'
import MediaImage from './MediaImage'
import Icon from './SourcingIcon'
import './cable-reel.css'

const limit = (value) => Math.max(1, Math.min(999, value))
const format = (value) => value + (value === 1 ? ' metre' : ' metres')
const spring = { stiffness: 540, damping: 34, mass: 0.78 }

// The drum was rendered orthographically. Project onto the same inclined face.
// Only the centre of each bolt revolves so the lighting stays in the room.
function Bolt({ rotation, index }) {
  const angle = useTransform(rotation, (radians) => radians + (index * Math.PI) / 3)
  const x = useTransform(angle, (a) => ((73 * (0.694 * Math.sin(a) - 0.0864 * Math.cos(a))) / 24) * 100 + '%')
  const y = useTransform(angle, (a) => ((-73 * 0.9928 * Math.cos(a)) / 22) * 100 + '%')
  return (
    <motion.span className="drum-bolt" style={{ x, y }}>
      <MediaImage alt="" src="/media/reel-bolt.webp" fetchPriority="low" />
    </motion.span>
  )
}

function Drum({ position, tension }) {
  const id = useId()
  const angle = useTransform(position, (metres) => (-(metres - 100) * Math.PI) / 36)
  const degrees = useTransform(angle, (a) => (a * 180) / Math.PI)
  const end = useTransform(tension, (n) => (n / 80) * 100 + '%')
  const lead = useTransform(tension, (dx) => 'M134 186 C168 193 203 189 ' + (245 + dx) + ' 189')
  return (
    <span className="cable-scene" aria-hidden="true">
      <MediaImage
        className="drum-body"
        width="340"
        height="226"
        alt=""
        src="/media/reel-drum.webp"
        fetchPriority="low"
      />
      <svg viewBox="0 0 340 226" fill="none">
        <defs>
          <linearGradient id={id + '-cable'} gradientUnits="userSpaceOnUse" x1="0" y1="181" x2="0" y2="197">
            <stop stopColor="#0e1c32" />
            <stop offset=".22" stopColor="#425e7c" />
            <stop offset=".46" stopColor="#263952" />
            <stop offset=".85" stopColor="#09111e" />
            <stop offset="1" stopColor="#151f31" />
          </linearGradient>
          <clipPath id={id + '-edge'}>
            <path d="M145 216Q157 207 172 166H315V216Z" />
          </clipPath>
        </defs>
        <g clipPath={'url(#' + id + '-edge)'} strokeLinecap="round">
          <motion.path d={lead} stroke="#0005" strokeWidth="19" transform="translate(0 5)" />
          <motion.path d={lead} stroke={'url(#' + id + '-cable)'} strokeWidth="16" />
        </g>
        <g transform="matrix(.694 0 .0864 .9928 108 120)">
          <motion.g style={{ rotate: degrees }}>
            {/* Keep the pivot on the axle even with an asymmetric index mark. */}
            <circle r="88" />
            <circle r="53" stroke="#81d2c3" strokeWidth="3" strokeDasharray="1 5.94" opacity=".6" />
            <g transform="rotate(-29)">
              <path d="M-6 -87H6V-62H-6Z" fill="#ffb618" />
              <path d="M-6 -86H6" stroke="#ffe498" strokeWidth="1.5" />
              <path d="M-6 -59H6L0 -49Z" fill="#ffcf46" />
            </g>
          </motion.g>
        </g>
      </svg>
      {Array.from({ length: 6 }, (_, i) => (
        <Bolt rotation={angle} index={i} key={i} />
      ))}
      <motion.span className="cable-end" style={{ x: end }}>
        <MediaImage alt="" src="/media/reel-collar.webp" fetchPriority="low" />
        <svg
          viewBox="0 0 80 38"
          fill="none"
          stroke="#613609"
          strokeWidth="2.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m30 14 5 5-5 5m8-10 5 5-5 5" />
        </svg>
      </motion.span>
    </span>
  )
}

function MetreCounter({ length, direction, still, commit }) {
  const [entry, setEntry] = useState(null)
  const editing = entry !== null
  return (
    <label className="metre-counter" data-editing={editing}>
      <span className="number-window" aria-hidden="true">
        {String(length)
          .padStart(3, '0')
          .split('')
          .map((digit, i) => (
            <Digit key={i} digit={digit} direction={direction} still={still || editing} />
          ))}
        <span className="day-unit">m</span>
      </span>
      <input
        aria-label="Edit cable length in metres, 1 to 999"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        enterKeyHint="done"
        maxLength={3}
        autoComplete="off"
        value={entry ?? String(length)}
        onFocus={(event) => {
          setEntry(String(length))
          event.target.select()
        }}
        onChange={(event) => setEntry(event.target.value.replace(/\D/g, ''))}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.currentTarget.value = String(length)
            event.currentTarget.blur()
          } else if (event.key === 'Enter') event.currentTarget.blur()
        }}
        onBlur={(event) => {
          const n = Number(event.target.value)
          if (n > 0 && n !== length) commit(n)
          setEntry(null)
        }}
      />
    </label>
  )
}

export default function CableReel({ cableLength, onChoose, paused }) {
  const [length, setLength] = useState(cableLength ?? 100)
  const [direction, setDirection] = useState(1)
  const position = useSpring(length, spring)
  const tension = useSpring(0, { stiffness: 460, damping: 24, mass: 0.72 })
  const dragging = useRef(null)
  const indicated = useRef(length)
  const pulse = useRef(-Infinity)
  const reduced = useReducedMotion()
  const still = paused || reduced
  const added = cableLength != null

  function indicate(n, touch) {
    const previous = indicated.current
    if (n === previous) return
    setDirection(Math.sign(n - previous))
    indicated.current = n
    setLength(n)
    if (
      touch &&
      !still &&
      Math.floor(previous / 10) !== Math.floor(n / 10) &&
      performance.now() - pulse.current > 60
    ) {
      navigator.vibrate?.(6)
      pulse.current = performance.now()
    }
  }

  function commit(value, touch = false) {
    const n = limit(Math.round(value))
    indicate(n, touch)
    if (still || Math.abs(n - position.get()) > 100) position.jump(n)
    else position.set(n)
    if (added) onChoose(n)
  }

  function press(event) {
    if (!event.isPrimary || event.button !== 0) return
    const width = event.currentTarget.clientWidth
    dragging.current = {
      id: event.pointerId,
      x: event.clientX,
      length,
      scale: Math.min(2.4, width / 168),
      moved: false,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    position.jump(position.get())
  }

  function pull(event) {
    const start = dragging.current
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.x
    if (!start.moved && Math.abs(dx) < 4) return
    start.moved = true
    const raw = start.length + dx / start.scale
    // A little extra resistance at each ten-metre mark, with no fling past
    // the measurement visible to the buyer at the moment they let go.
    const value = limit(raw - Math.sin((raw * Math.PI) / 5) * 0.87)
    const n = Math.round(value)
    indicate(n, event.pointerType === 'touch')
    position.jump(still ? n : value)
    if (!still) tension.jump(26 * Math.tanh(dx / 37))
  }

  function release(event, cancelled = false) {
    const start = dragging.current
    if (start?.id !== event.pointerId) return
    dragging.current = null
    if (still) tension.jump(0)
    else tension.set(0)
    const n = start.moved ? indicated.current : start.length + 10
    commit(cancelled ? start.length : n, !cancelled && event.pointerType === 'touch')
  }

  function keys(event) {
    const values = {
      ArrowRight: length + 1,
      ArrowUp: length + 1,
      ArrowLeft: length - 1,
      ArrowDown: length - 1,
      PageUp: length + 10,
      PageDown: length - 10,
      Home: 1,
      End: 999,
    }
    if (!Object.hasOwn(values, event.key)) return
    event.preventDefault()
    commit(values[event.key])
  }

  return (
    <article className="cut-length small" data-added={added}>
      <div
        className="cable-drum"
        role="slider"
        tabIndex={0}
        aria-label="Cable length in metres"
        aria-valuemin={1}
        aria-valuemax={999}
        aria-valuenow={length}
        aria-valuetext={format(length)}
        onPointerDown={press}
        onPointerMove={pull}
        onPointerUp={(event) => release(event)}
        onPointerCancel={(event) => release(event, true)}
        onLostPointerCapture={(event) => release(event, true)}
        onKeyDown={keys}
      >
        <Drum position={position} tension={tension} />
      </div>
      <div className="card-copy">
        <h3>Cable length</h3>
        <p>{added ? 'Changes update your enquiry.' : 'Pull the cable to set the length.'}</p>
      </div>
      <div className="cut-controls">
        <div className="meter-control">
          <button
            type="button"
            aria-label="One metre less"
            disabled={length === 1}
            onClick={() => commit(length - 1)}
          >
            <Icon name="minus" size={17} />
          </button>
          <MetreCounter length={length} direction={direction} still={still} commit={commit} />
          <span className="sr-only" role="status">
            {format(length)}
          </span>
          <button
            type="button"
            aria-label="One metre more"
            disabled={length === 999}
            onClick={() => commit(length + 1)}
          >
            <Icon name="plus" size={17} />
          </button>
        </div>
        <button
          type="button"
          className="cut-add"
          aria-pressed={added}
          aria-label={(added ? 'Added to quote, ' : 'Add to quote, ') + format(length) + ' of cable'}
          onClick={() => onChoose(added ? null : length)}
        >
          {added && <Icon name="check" size={16} />} {added ? 'Added' : 'Add to quote'}
        </button>
      </div>
    </article>
  )
}
