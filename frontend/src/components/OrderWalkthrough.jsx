import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { useScrub } from './useScrub'
import Icon from './SourcingIcon'
import './order-walkthrough.css'

const steps = [
  {
    name: 'Parts list',
    icon: 'brief',
    detail: 'List the part numbers, quantities and any certificates your site needs.',
  },
  {
    name: 'Enquiry',
    icon: 'submit',
    detail: 'Send the list with the delivery address and your required date.',
  },
  {
    name: 'Sourcing',
    icon: 'source',
    detail: 'We check availability and quote for the requested make or an agreed alternative.',
  },
  {
    name: 'Approval',
    icon: 'approval',
    detail: 'Review the price, specifications and delivery terms before placing your order.',
  },
  {
    name: 'Delivery',
    icon: 'delivery',
    detail: 'Match the parts and documents to your order when the shipment arrives.',
  },
]

// Preserve the original choreography, including the pauses either side of the
// transfer. Use one cancellable clock so a previous hover cannot resume later.
const timeline = [
  { index: 0, phase: 'intro', ms: 720 },
  ...steps.flatMap((_, index) => [
    { index, phase: 'land', ms: 144 },
    { index, phase: 'loading', ms: 1375 },
    { index, phase: 'glow', ms: 528 },
    { index, phase: 'done', ms: index === 4 ? 120 : 220 },
    ...(index < 4 ? [{ index: index + 1, phase: 'hop', ms: 360 }] : []),
  ]),
  { index: 4, phase: 'burst', ms: 900 },
  { index: 0, phase: 'reset', ms: 900 },
]

function OrderStep({ step, status, selected, onClick }) {
  return (
    <button aria-pressed={selected} data-status={status} onClick={onClick}>
      <span className="step-illustration" aria-hidden="true">
        <img
          className="step-object"
          alt=""
          loading="lazy"
          draggable="false"
          src={'/media/satin-' + step.icon + '.webp'}
        />
        <svg className="order-progress" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="38" fill="none" stroke="currentColor" strokeWidth="3" pathLength="1" />
        </svg>
        <span className="order-check">
          <Icon name="check" size={26} />
        </span>
      </span>
      <span className="step-label">{step.name}</span>
    </button>
  )
}

export default function OrderWalkthrough({ paused }) {
  const card = useRef(null)
  const visible = useInView(card, { amount: 0.6 })
  const reduced = useReducedMotion()
  const [coarse, setCoarse] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const [hovered, setHovered] = useState(false)
  const [mode, setMode] = useState('auto')
  const [frame, setFrame] = useState(0)
  const [picked, setPicked] = useState(0)

  const canPlay = !paused && !reduced
  const active = canPlay && visible && (mode === 'play' || (mode === 'auto' && (coarse || hovered)))
  const { index, phase, ms } = timeline[frame]
  const held = mode === 'hold' || (mode === 'play' && !active)
  const showingFrame = active || held
  const selected = showingFrame ? index : picked
  const clock = useRef(null)
  const scrub = useScrub(selected, choose, steps.length)

  useEffect(() => {
    const media = window.matchMedia('(pointer: coarse)')
    const update = () => setCoarse(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!active) return
    const duration = coarse && phase === 'reset' ? 300 : ms
    const remaining = clock.current?.frame === frame ? clock.current.remaining : duration
    const deadline = performance.now() + remaining
    let completed = false
    const timer = setTimeout(() => {
      completed = true
      clock.current = null
      const next = (frame + 1) % timeline.length
      setFrame(next)
      if (!next && mode === 'play') setMode('inspect')
    }, remaining)
    return () => {
      clearTimeout(timer)
      if (!completed) clock.current = { frame, remaining: Math.max(0, deadline - performance.now()) }
    }
  }, [active, coarse, frame, mode, ms, phase])

  useEffect(() => {
    if (mode === 'auto' && !active) {
      clock.current = null
      setFrame(0)
    }
    if (mode === 'inspect') clock.current = null
  }, [active, mode])

  function choose(i) {
    setMode('inspect')
    setPicked(i)
    setFrame(0)
  }

  function togglePlayback() {
    if (active) setMode('hold')
    else if (held) setMode('play')
    else {
      setPicked(0)
      setFrame(0)
      setMode('play')
    }
  }

  function status(i) {
    if (!showingFrame || phase === 'reset' || i > index) return 'idle'
    if (i < index || phase === 'burst') return 'done'
    return phase
  }

  return (
    <article
      className="pipeline wide"
      ref={card}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          setHovered(true)
          if (mode === 'inspect') setMode('auto')
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        setHovered(false)
      }}
    >
      <div
        className="track"
        {...scrub}
        role="group"
        aria-label="Steps for your first order"
        data-held={held || undefined}
        data-phase={showingFrame ? phase : mode === 'inspect' ? 'inspect' : 'idle'}
        style={{ '--step': selected }}
      >
        <div className="order-line" aria-hidden="true" />
        {steps.map((step, i) => (
          <OrderStep
            key={step.name}
            step={step}
            status={status(i)}
            selected={selected === i}
            onClick={() => choose(i)}
          />
        ))}
        <div className="order-ring" aria-hidden="true" />
      </div>
      <div className="card-copy">
        <h3>Your first order</h3>
        <p key={selected} aria-live={active ? 'off' : 'polite'}>
          {steps[selected].detail}
        </p>
        <div className="step-actions">
          {canPlay && (
            <button onClick={togglePlayback} aria-label={active ? 'Pause walkthrough' : 'Play walkthrough'}>
              <Icon name={active ? 'pause' : 'play'} size={17} />
            </button>
          )}
          <button
            aria-label={selected === 4 ? 'Restart order steps' : 'Next order step'}
            onClick={() => choose((selected + 1) % steps.length)}
          >
            <Icon name={selected === 4 ? 'restart' : 'arrow'} />
          </button>
        </div>
      </div>
    </article>
  )
}
