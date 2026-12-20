import { useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import MediaImage from './MediaImage'
import Digit from './Digit'
import Icon from './SourcingIcon'
import { clamp, useMechanism, usePull } from './useMechanism'
import './cable-measure.css'

const limit = (n) => clamp(n, 1, 999)
const format = (n) => n + (n === 1 ? ' metre' : ' metres')
const pitch = 7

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

function Ruler({ value, position }) {
  const x = useTransform(position, (v) => -pitch * v)
  // Only the visible stretch of the tape moves. Its zero never drifts.
  const center = Math.floor(value / 10)
  const labels = Array.from({ length: 11 }, (_, i) => (center + i - 5) * 10).filter((n) => n >= 0 && n < 1000)
  return (
    <span className="length-track" aria-hidden="true">
      <motion.span className="length-tape" style={{ x }}>
        {labels.map((n) => (
          <span key={n} className="length-division" style={{ left: n * pitch }} data-selected={value === n}>
            <b>{n}</b>
          </span>
        ))}
      </motion.span>
      <i className="length-pointer" />
    </span>
  )
}

export default function CableMeasure({ cableLength, onChoose, paused }) {
  const { tick, still } = useMechanism(paused)
  const [length, setLength] = useState(cableLength ?? 100)
  const [direction, setDirection] = useState(1)
  const position = useSpring(length, { stiffness: 553, damping: 39, mass: 0.74 })
  const tension = useSpring(0, { stiffness: 435, damping: 24, mass: 0.68 })
  const wire = useTransform(tension, (dx) => dx + '%')
  const current = useRef(length)
  const added = cableLength != null

  function indicate(value, touch) {
    const n = limit(Math.round(value)),
      old = current.current
    if (n === old) return
    if (Math.floor(n / 5) !== Math.floor(old / 5)) tick(touch)
    setDirection(Math.sign(n - old))
    current.current = n
    setLength(n)
  }
  function commit(value, touch = false) {
    const n = limit(Math.round(value))
    indicate(n, touch)
    if (still || Math.abs(position.get() - n) > 20) position.jump(n)
    else position.set(n)
    if (added) onChoose(n)
  }

  const drag = usePull({
    start: (e, bounds) => ({
      tape: e.clientY - bounds.top >= bounds.height - 68,
      length,
      value: length,
      origin: tension.get(),
    }),
    move: (h) => {
      const raw = limit(h.length + h.dx / (h.tape ? -pitch : 2.1))
      const n = raw - 0.58 * Math.sin((raw * Math.PI) / 5)
      h.value = limit(Math.round(n))
      indicate(h.value, h.touch)
      position.jump(still ? h.value : n)
      if (!still) tension.jump(clamp(h.origin + 6.3 * Math.tanh((raw - h.length) / 18), -9, 6.3))
    },
    release: (h, cancel) => {
      if (still) tension.jump(0)
      else tension.set(0)
      if (h.moved) commit(cancel ? h.length : h.value, !cancel && h.touch)
    },
    tap: (e, touch) => {
      const rect = e.currentTarget.getBoundingClientRect()
      const onRuler = e.detail && e.clientY - rect.top >= rect.height - 68
      const delta = onRuler ? Math.round((e.clientX - rect.left - rect.width / 2) / pitch) : 10
      commit(length + delta, touch)
      if (!still) {
        tension.jump(3 * Math.sign(delta))
        tension.set(0)
      }
    },
  })
  function keys(e) {
    const change = {
      ArrowRight: length + 1,
      ArrowLeft: length - 1,
      ArrowUp: length + 1,
      ArrowDown: length - 1,
      PageUp: length + 10,
      PageDown: length - 10,
      Home: 1,
      End: 999,
    }
    if (!Object.hasOwn(change, e.key)) return
    e.preventDefault()
    commit(change[e.key])
  }
  return (
    <article className="small mechanism cable-measure" data-added={added}>
      <div
        className="machine-space pull-part cut-assembly"
        role="slider"
        tabIndex={0}
        aria-label="Cable length in metres"
        aria-valuemin={1}
        aria-valuemax={999}
        aria-valuenow={length}
        aria-valuetext={format(length)}
        onKeyDown={keys}
        {...drag}
      >
        <motion.span className="cut-wire" style={{ x: wire }}>
          <MediaImage
            src="/media/cable-cutaway.webp"
            fetchPriority="low"
            alt=""
            draggable="false"
            width={1000}
            height={392}
          />
        </motion.span>
        <Ruler position={position} value={length} />
      </div>
      <div className="card-copy">
        <h3>Cable length</h3>
        <div className="machine-status cable-controls">
          <div className="edit-length">
            <button
              type="button"
              disabled={length === 1}
              aria-label="One metre less"
              onClick={(e) => commit(length - 1, e.nativeEvent.pointerType === 'touch')}
            >
              <Icon name="minus" size={16} />
            </button>
            <MetreCounter length={length} direction={direction} still={still} commit={commit} />
            <button
              type="button"
              disabled={length === 999}
              aria-label="One metre more"
              onClick={(e) => commit(length + 1, e.nativeEvent.pointerType === 'touch')}
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
          <button
            type="button"
            className="cut-add"
            aria-pressed={added}
            aria-label={(added ? 'Remove from quote, ' : 'Add to quote, ') + format(length) + ' of cable'}
            onClick={() => onChoose(added ? null : length)}
          >
            {added && <Icon name="check" size={15} />}
            {added ? 'Added' : 'Add to quote'}
          </button>
        </div>
      </div>
    </article>
  )
}
