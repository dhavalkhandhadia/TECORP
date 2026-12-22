import { memo, useId, useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { clamp, useMechanism, usePull } from './useMechanism'
import Icon from './SourcingIcon'
import './signal-meter.css'

const point = (angle, r) => [
  160 + r * Math.sin((angle * Math.PI) / 180),
  165 - r * Math.cos((angle * Math.PI) / 180),
].map(n => +n.toFixed(4))
const span = 116
const angle = (n) => (n / 10 - 0.5) * span
const output = (bar) => (4 + 1.6 * bar).toFixed(1)

const Scale = memo(function Scale() {
  const id = useId()
  const arc = (a, b, r) => 'M' + point(a, r).join(' ') + 'A' + r + ' ' + r + ' 0 0 1 ' + point(b, r).join(' ')
  return (
    <svg className="signal-scale" aria-hidden="true" viewBox="0 0 320 184">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#4b4438" stopOpacity=".36" />
          <stop offset=".5" stopColor="#4b4438" />
          <stop offset="1" stopColor="#4b4438" stopOpacity=".55" />
        </linearGradient>
      </defs>
      <path d={arc(-58, 58, 137)} fill="none" stroke={'url(#' + id + ')'} strokeWidth="1.3" />
      <path d={arc(43.5, 58, 137)} fill="none" stroke="#ca4e10" strokeWidth="2.8" />
      {Array.from({ length: 81 }, (_, i) => {
        const a = (i * span) / 80 - 58
        const major = i % 10 === 0
        const mid = i % 5 === 0
        const bold = i % 20 === 0
        return (
          <g key={i} transform={'rotate(' + a + ' 160 165)'}>
            <line
              x1="160"
              x2="160"
              y1="28"
              y2={bold ? 47 : major ? 43 : mid ? 40 : 35}
              stroke={i >= 70 ? '#ca4e10' : bold ? '#34312b' : '#504b40'}
              strokeWidth={bold ? 2.8 : mid ? 1.65 : 1.07}
              opacity={mid ? 1 : 0.78}
            />
            {bold && (
              <text
                x="160"
                y="66"
                fill={i === 80 ? '#b33b0a' : '#292824'}
                textAnchor="middle"
                transform={'rotate(' + -a * 0.57 + ' 160 60)'}
              >
                {4 + i / 5}
              </text>
            )}
          </g>
        )
      })}
      <path d={arc(-58, 58, 87)} fill="none" stroke="#3f382a" opacity=".25" strokeWidth=".9" />
      <text x="160" y="104" textAnchor="middle" fill="#514c42" className="unit-etch">
        mA
      </text>
      <g fill="none" stroke="#57544e" strokeWidth="1.45">
        <path d="M152 110h16" />
        <path d="M152 114h16" strokeDasharray="4 2" />
      </g>
    </svg>
  )
})

export default function SignalMeter({ paused, reading }) {
  const { still, tick } = useMechanism(paused)
  const [pressure, setPressure] = useState(6.25)
  const previous = useRef(pressure)
  const start = useRef(null)
  const input = useRef(null)
  const signal = useSpring(pressure, { stiffness: 510, damping: 25, mass: 0.74, restDelta: 0.001 })
  const needle = useTransform(signal, (n) => angle(clamp(n, -0.15, 10.15)))
  const deflection = useTransform(needle, (a) => a * 0.038)
  const handle = useTransform(signal, (n) => clamp(n, 0, 10) * 10 + '%')
  function set(next, touch) {
    const n = clamp(Math.round(next * 20) / 20, 0, 10)
    if (Math.floor(previous.current) !== Math.floor(n)) tick(touch)
    previous.current = n
    reading.set(n.toFixed(2))
    setPressure(n)
    if (still) signal.jump(n)
    else signal.set(n)
  }
  function sample(e, bounds, touch) {
    const dx = e.clientX - bounds.left - bounds.width / 2
    const dy = bounds.top + bounds.width * 0.5 - e.clientY
    const a = (Math.atan2(dx, Math.max(1, dy)) * 180) / Math.PI
    set(5 + (a * 10) / span, touch)
  }
  const face = usePull({
    start: () => {
      input.current.focus({ preventScroll: true })
      return { initial: pressure }
    },
    move: (hand, e) => sample(e, hand.bounds, hand.touch),
    release: (hand, cancel) => {
      if (cancel && hand.moved) set(hand.initial, false)
    },
    tap: (e, touch) => sample(e, e.currentTarget.getBoundingClientRect(), touch),
  })
  return (
    <article className="small mechanism signal-meter">
      <div className="machine-space">
        <div className="meter-instrument">
          <div className="meter-window pull-part" aria-hidden="true" {...face}>
            <Scale />
            <div className="meter-spindle" aria-hidden="true">
              <motion.i className="meter-needle" style={{ rotate: needle }} />
              <div className="spindle-cap">
                <i />
              </div>
            </div>
            <motion.div className="meter-reflection" style={{ x: deflection }} />
          </div>
          <div className="pressure-slot">
            <button
              type="button"
              aria-label="Decrease sample pressure"
              disabled={!pressure}
              onClick={(e) => set(pressure - 0.25, e.nativeEvent.pointerType === 'touch')}
            >
              <Icon name="minus" size={16} />
            </button>
            <div className="pressure-travel" aria-hidden="true">
              <div className="meter-track" />
              <motion.div className="meter-shuttle" style={{ left: handle }}>
                <i />
              </motion.div>
            </div>
            <button
              type="button"
              aria-label="Increase sample pressure"
              disabled={pressure === 10}
              onClick={(e) => set(pressure + 0.25, e.nativeEvent.pointerType === 'touch')}
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
          <input
            ref={input}
            type="range"
            min="0"
            max="10"
            step=".05"
            value={pressure}
            aria-label="Sample transmitter pressure"
            aria-valuetext={pressure.toFixed(2) + ' bar, output ' + output(pressure) + ' milliamps'}
            onPointerDown={(e) => {
              start.current = { value: pressure, touch: e.pointerType === 'touch' }
            }}
            onPointerUp={() => {
              start.current = null
            }}
            onPointerCancel={() => {
              if (start.current) set(start.current.value, false)
              start.current = null
            }}
            onChange={(e) => set(e.currentTarget.valueAsNumber, start.current?.touch)}
          />
        </div>
      </div>
      <div className="card-copy">
        <h3>Instrumentation</h3>
        <div className="machine-status signal-values" aria-hidden="true">
          <strong>{pressure.toFixed(2)} bar</strong>
          <Icon name="arrow" size={17} />
          <span>{output(pressure)} mA</span>
        </div>
      </div>
    </article>
  )
}
