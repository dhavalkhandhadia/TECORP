import Digit from './Digit'
import { useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import './delivery-dial.css'

const targets = [
  ['90 days', 'Flag long-lead items early.'],
  ['60 days', 'Share the project schedule for phased deliveries.'],
  ['45 days', 'Include any approved alternatives.'],
  ['30 days', 'List quantities and required ratings.'],
  ['21 days', 'Mark the parts that need to arrive first.'],
  ['14 days', 'Planning a shutdown? Include the spares list.'],
  ['10 days', 'Include your installation date.'],
  ['7 days', 'Add the part numbers and delivery PIN code.'],
  ['6 days', 'Tell us which makes you can accept.'],
  ['5 days', 'Can you take a partial delivery?'],
  ['4 days', 'Include your site’s receiving hours.'],
  ['3 days', 'Send a nameplate photo and the quantity.'],
  ['2 days', 'For a breakdown, add a callback number.'],
]
const last = targets.length - 1
const clamp = (value) => Math.min(last, Math.max(0, value))
const angle = (value) => -75 + (150 * value) / last
const colours = ['#82e2ca', '#ffdc78', '#ffbf30', '#ff9863', '#ff7969']
const spring = { stiffness: 540, damping: 34, mass: 0.8 }

// All three layers use the same centre, including during an interrupted turn.
function point(degrees, radius) {
  const rad = (degrees * Math.PI) / 180
  return [170 + Math.sin(rad) * radius, 170 - Math.cos(rad) * radius].map(n => +n.toFixed(4))
}

const marks = Array.from({ length: 73 }, (_, i) => {
  const major = i >= 6 && i <= 66 && (i - 6) % 5 === 0
  const degrees = i * 2.5 - 90
  return (
    <path
      key={i}
      d={`M${point(degrees, major ? 159 : 155)}L${point(degrees, major ? 136 : 143)}`}
      strokeWidth={major ? 3.4 : 2.1}
    />
  )
})

function Scale({ rotation }) {
  const id = useId()
  const wedge = useTransform(
    rotation,
    (value) => `M170 170H-30A200 200 0 0 1 ${point(Math.min(90, value + 1.3), 200)}Z`,
  )
  return (
    <svg viewBox="0 0 340 176" aria-hidden="true" className="dial-scale" strokeLinecap="round">
      <defs>
        <clipPath id={id}>
          <motion.path d={wedge} />
        </clipPath>
      </defs>
      <g stroke="#8b8b85">{marks}</g>
      <g clipPath={`url(#${id})`} stroke="var(--dial-ink)">
        {marks}
      </g>
      <path d="M42 170a128 128 0 0 1 256 0" fill="none" stroke="#201b0f1c" />
      {targets.map(([name], i) => {
        const [cx, cy] = point(angle(i), 122)
        return <circle key={name} cx={cx} cy={cy} r="1.6" fill="#63635e" />
      })}
    </svg>
  )
}

// A short, optional mechanical click. The context is only created by the sound button.
function useClickSound() {
  const audio = useRef(null)
  const [enabled, setEnabled] = useState(false)
  useEffect(
    () => () => {
      audio.current?.close()
    },
    [],
  )

  function tick(position) {
    const ctx = audio.current
    if (!ctx || ctx.state !== 'running') return
    const tone = ctx.createOscillator()
    const gain = ctx.createGain()
    const now = ctx.currentTime
    tone.type = 'triangle'
    tone.frequency.setValueAtTime(1150 + position * 38, now)
    tone.frequency.exponentialRampToValueAtTime(290, now + 0.018)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.001)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032)
    tone.connect(gain).connect(ctx.destination)
    tone.start(now)
    tone.stop(now + 0.034)
  }

  async function toggle() {
    if (!enabled) {
      audio.current ??= new AudioContext()
      await audio.current.resume()
      tick(5)
    }
    setEnabled(!enabled)
  }
  return { tick, toggle, enabled }
}

function DayCount({ index, direction, still }) {
  const days = parseInt(targets[index][0], 10)
  return (
    <div className="number-window" aria-hidden="true">
      {String(days)
        .padStart(2)
        .split('')
        .map((digit, place) => (
          <Digit key={place} digit={digit} direction={direction} still={still} />
        ))}
      <span className="day-unit">days</span>
    </div>
  )
}

export default function DeliveryDial({ onChoose, paused, initialTiming }) {
  const [selected, setSelected] = useState(() => {
    const previous = targets.findIndex(([label]) => label === initialTiming)
    return previous < 0 ? 5 : previous
  })
  const [confirmed, setConfirmed] = useState(selected)
  const active = useRef(selected)
  const pointer = useRef(null)
  const lastPulse = useRef(-Infinity)
  const reduced = useReducedMotion()
  const sound = useClickSound()
  const [soundAvailable, setSoundAvailable] = useState(false)
  useEffect(() => setSoundAvailable(typeof AudioContext !== 'undefined'), [])
  const position = useSpring(selected, spring)
  const rotation = useTransform(position, angle)
  const colour = useTransform(position, [0, 3, 5, 9, last], colours)
  const scaleInk = useTransform(position, [0, 3, 5, 9, last], ['#167e69', '#b97a0a', '#ee9400', '#d36123', '#bd3a28'])
  const [direction, setDirection] = useState(1)

  function indicate(value, touch) {
    if (active.current === value) return
    setDirection(Math.sign(active.current - value))
    active.current = value
    setSelected(value)
    if (sound.enabled) sound.tick(value)
    if (touch && !paused && !reduced && navigator.vibrate && performance.now() - lastPulse.current > 50) {
      navigator.vibrate(7)
      lastPulse.current = performance.now()
    }
  }

  function commit(value, touch = false) {
    const index = clamp(value)
    indicate(index, touch)
    setConfirmed(index)
    if (reduced || paused) position.jump(index)
    else position.set(index)
    onChoose(targets[index][0])
  }

  // A press selects the mark underneath it. Once the hand moves, the
  // wheel turns by the change in angle from where it was picked up.
  function gripAngle(x, y, radius) {
    // Soften the pivot so a drag across the centre cannot flip by 180°.
    return Math.atan2(x, Math.max(y, radius * .34))
  }
  function read(event) {
    const {startX,start,centerX,centerY,radius,inner,moved,grip} = pointer.current
    const x = event.clientX - centerX
    const y = centerY - event.clientY
    const perRadian = (180 / Math.PI) * (last / 150)
    if (!moved) return inner ? start : clamp(last / 2 + Math.atan2(x,Math.max(0,y)) * perRadian)
    if (inner) return clamp(start + (event.clientX - startX) / (radius * .18))
    return clamp(start + (gripAngle(x,y,radius) - grip) * perRadian)
  }

  function press(event) {
    if (pointer.current || !event.isPrimary || event.button !== 0) return
    const { left, top, width } = event.currentTarget.getBoundingClientRect()
    const radius = width / 2
    const centerX = left + radius
    const centerY = top + radius
    const x = event.clientX - centerX
    const y = centerY - event.clientY
    pointer.current = {
      centerX,
      centerY,
      radius,
      inner: Math.hypot(x,y) < radius * .5,
      grip: gripAngle(x,y,radius),
      startX: event.clientX,
      startY: event.clientY,
      start: active.current,
      id: event.pointerId,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    // A tap travels to its destination. Only a drag takes direct control.
    position.jump(position.get())
  }

  function turn(event) {
    if (pointer.current?.id !== event.pointerId) return
    const { startX, startY, moved } = pointer.current
    if (!moved && Math.hypot(startX - event.clientX, startY - event.clientY) < 4) return
    pointer.current.moved = true
    const value = read(event)
    // Resist the first fraction of a turn away from a stop, then release it.
    const magnet = value - Math.sin(value * Math.PI * 2) * 0.105
    const index = Math.abs(value - active.current) < 0.54 ? active.current : Math.round(value)
    indicate(index, event.pointerType === 'touch')
    position.jump(reduced || paused ? index : magnet)
  }

  function release(event) {
    if (pointer.current?.id !== event.pointerId) return
    const target = pointer.current.moved ? active.current : Math.round(read(event))
    pointer.current = null
    commit(target, event.pointerType === 'touch')
  }

  function cancel() {
    if (!pointer.current) return
    const { start } = pointer.current
    pointer.current = null
    setDirection(Math.sign(active.current - start))
    active.current = start
    setSelected(start)
    position.jump(start)
  }

  function onKey(event) {
    const keys = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: -3,
      PageUp: 3,
      Home: -last,
      End: last,
    }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    commit(selected + keys[event.key])
  }

  return (
    <motion.article className="priority medium" style={{ '--signal': colour, '--dial-ink': scaleInk }}>
      {soundAvailable && (
        <button
          className="dial-sound"
          aria-label="Dial sound"
          title={sound.enabled ? 'Mute dial' : 'Enable dial sound'}
          aria-pressed={sound.enabled}
          onClick={sound.toggle}
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 9h4l5-5v16l-5-5H3Z" />
            <path d={sound.enabled ? 'M16 8q4 4 0 8m3-11q7 7 0 14' : 'm16 10 5 5m0-5-5 5'} />
          </svg>
        </button>
      )}
      <div
        className="gauge"
        role="slider"
        aria-label="Delivery urgency"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={selected}
        aria-valuetext={targets[selected][0]}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={press}
        onPointerMove={turn}
        onPointerUp={release}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
      >
        <Scale rotation={rotation} />
        <div className="knob" aria-hidden="true">
          <motion.div className="dial-grip" style={{ rotate: rotation }} />
          <div className="dial-face">
            <svg width="28" height="24" viewBox="8 10 32 32" fill="currentColor">
              <path d="M8 11h32l-3 7H11zm9 10h14l-8 9h5l-11 11 3-9h-5l6-8h-4z" />
            </svg>
          </div>
          <motion.div className="dial-pointer" style={{ rotate: rotation }} />
        </div>
      </div>
      <div className="dial-console">
        <button
          disabled={selected === 0}
          onClick={(e) => commit(selected - 1, e.nativeEvent.pointerType === 'touch')}
          aria-label="Later delivery target"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="m12 4-6 6 6 6" />
          </svg>
        </button>
        <div className="dial-readout">
          <span>Delivery target</span>
          <DayCount index={selected} direction={direction} still={reduced || paused} />
          <span className="sr-only" aria-live="polite">
            {targets[confirmed][0]}
          </span>
        </div>
        <button
          disabled={selected === last}
          onClick={(e) => commit(selected + 1, e.nativeEvent.pointerType === 'touch')}
          aria-label="Earlier delivery target"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
            <path d="m8 4 6 6-6 6" />
          </svg>
        </button>
      </div>
      <div className="card-copy">
        <h3>Delivery planning</h3>
        <p key={confirmed}>{targets[confirmed][1]}</p>
      </div>
    </motion.article>
  )
}
