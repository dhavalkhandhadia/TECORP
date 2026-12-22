import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'
import MediaImage from './MediaImage'
import { createGlobe } from './routeGlobe'
import { cameraAt, destination, examples, project, projection, wrap } from './flightGeometry'
import './global-sourcing.css'

const places = [...examples, { country: 'India', name: 'Valsad', start: destination, flag: 'in' }]
const view = projection(660, 420, 0)
const full = projection(660, 330, 1)
const overview = cameraAt(0, 0, 0, 1)

// These are also the positions on the pre-rendered versions of the model.
// The live renderer takes over the points as soon as it can draw a frame.
function coordinates(point, camera, expanded) {
  const frame = expanded ? full : view
  const { x, y } = project(expanded ? overview : camera, point, frame)
  return { '--x': +((x - frame.width / 2) / frame.r).toFixed(7), '--y': +((y - frame.cy) / frame.r).toFixed(7) }
}

function Network({ open, active, onSelect, highlight, gesture }) {
  const [tip, setTip] = useState(-1)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  function show(i, momentary = false) {
    clearTimeout(timer.current)
    setTip(i)
    highlight(i)
    if (momentary) timer.current = setTimeout(() => show(-1), 1650)
  }
  const camera = cameraAt(active)
  return (
    <div className="network" role="group" aria-label="Example sourcing locations" {...(open ? {} : gesture)}>
      {places.map(({ country, flag, name, start }, i) => {
        const hub = flag === 'in'
        const canSelect = open && !hub
        const anchor = coordinates(start, camera, open)
        return (
          <button
            key={flag}
            data-flag={flag}
            className="node"
            style={anchor}
            data-left={
              !open && (examples[active].flag === 'de' || examples[active].flag === 'jp')
                ? anchor['--x'] > 0
                : anchor['--x'] < 0
            }
            data-shown={tip === i}
            hidden={!open && !hub && i !== active}
            aria-label={
              canSelect ? country + ' to India' : name === country ? country : name + ', ' + country
            }
            aria-current={active === i ? 'true' : undefined}
            onPointerEnter={(event) => {
              if (event.pointerType !== 'touch') show(i)
            }}
            onPointerLeave={(event) => {
              if (event.pointerType !== 'touch') show(-1)
            }}
            onFocus={(event) => {
              if (event.target.matches(':focus-visible')) show(i)
            }}
            onBlur={() => show(-1)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') show(-1)
            }}
            onClick={() => {
              if (canSelect) {
                show(-1)
                onSelect(i)
              } else show(i, true)
            }}
          >
            <span aria-hidden="true">
              <b key={!open && tip === i ? name : country}>{!open && tip === i ? name : country}</b>
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default function GlobalSourcing({ paused }) {
  const stage = useRef(null)
  const surface = useRef(null)
  const toggle = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const [rendered, setRendered] = useState(false)
  const [contextVersion, setContextVersion] = useState(0)
  const [active, setActive] = useState(0)
  const selection = useRef(0)
  const scene = useRef(null)
  const drag = useRef(null)
  const manual = useRef(false)
  const swiped = useRef(false)
  const reduced = useReducedMotion()
  const still = paused || reduced
  const visible = useInView(stage)
  // A new WebGL context can block the first paint. The matching route image
  // loads normally, so wait until more than the card's top edge is in view.
  const reveal = useInView(stage, { margin: '0px 0px -64px 0px', once: true })
  const rotation = useSpring(1, { stiffness: 148, damping: 23, mass: 0.86 })
  const driftX = useSpring(0, { stiffness: 205, damping: 22, mass: 0.75 })
  const driftY = useSpring(0, { stiffness: 160, damping: 21, mass: 0.78 })
  const zoom = useSpring(0, { stiffness: 92, damping: 18, mass: 0.92 })
  const origin = examples[active]

  useEffect(() => {
    if (!reveal || navigator.connection?.saveData) return
    const card = stage.current
    const restore = () => setContextVersion((version) => version + 1)
    function advance() {
      if (manual.current || drag.current || card.matches(':hover,:focus-within')) return
      const next = wrap(selection.current + 1)
      selection.current = next
      setActive(next)
      scene.current?.change(next, false)
    }
    const renderer = createGlobe(surface.current, rotation, driftX, driftY, zoom, {
      initial: selection.current,
      onArrival: advance,
      onReady: setRendered,
      onRestore: restore,
    })
    scene.current = renderer
    return () => {
      renderer?.dispose()
      scene.current = null
    }
  }, [reveal, rotation, driftX, driftY, zoom, contextVersion])

  useEffect(() => {
    function update() {
      scene.current?.play(visible && !still && !document.hidden)
      if (still) {
        rotation.jump(1)
        driftX.jump(0)
        driftY.jump(0)
        zoom.jump(expanded ? 1 : 0)
      }
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [reveal, visible, still, expanded, rotation, driftX, driftY, zoom, contextVersion])

  function pulse() {
    if (!still && navigator.vibrate && navigator.userActivation?.isActive) navigator.vibrate(8)
  }
  function centre() {
    driftX.set(0)
    driftY.set(0)
  }
  function changeView(next) {
    toggle.current.focus({ preventScroll: true })
    scene.current?.highlight(-1)
    setExpanded(next)
    centre()
    if (still) zoom.jump(next ? 1 : 0)
    else zoom.set(next ? 1 : 0)
    pulse()
  }
  function choose(index) {
    const next = wrap(index)
    manual.current = true
    if (next !== selection.current) {
      selection.current = next
      setActive(next)
      scene.current?.change(next, still || expanded)
      if (!expanded) pulse()
    }
    if (expanded) changeView(false)
    else centre()
  }
  function sky(e) {
    const rect = surface.current.getBoundingClientRect()
    const { r, cy } = projection(rect.width, rect.height, 0)
    return Math.hypot(e.clientX - rect.left - rect.width / 2, e.clientY - rect.top - cy) > r
  }
  function press(e) {
    if (!e.isPrimary || e.button !== 0) return
    swiped.current = false
    const box = e.currentTarget.getBoundingClientRect()
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      at: e.timeStamp,
      width: box.width,
      start: driftX.get(),
      last: e.clientX,
      speed: 0,
    }
    // The network covers the globe, but its buttons are the only hit
    // targets. Capture on the original button so short taps still reach it.
    e.target.closest('button').setPointerCapture(e.pointerId)
  }
  function move(e) {
    const hand = drag.current
    if (!hand && e.pointerType === 'mouse' && e.currentTarget.matches('.orbit')) {
      e.currentTarget.style.cursor = sky(e) ? 'zoom-out' : 'grab'
      if (still) return
      const b = e.currentTarget.getBoundingClientRect()
      driftX.set(((e.clientX - b.left) / b.width - 0.5) * 6.5)
      driftY.set(((e.clientY - b.top) / b.height - 0.5) * 4)
    }
    if (e.pointerId !== hand?.id) return
    const dx = hand.x - e.clientX
    if (!swiped.current && Math.abs(dx) < 5) return
    swiped.current = true
    const dt = e.timeStamp - hand.at
    if (dt > 0) {
      hand.speed = 0.34 * hand.speed + (0.66 * (hand.last - e.clientX)) / dt
      hand.at = e.timeStamp
      hand.last = e.clientX
    }
    if (!still) driftX.jump(hand.start + 27 * Math.tanh(dx / (hand.width * 0.17)))
  }
  function release(e, cancel = false) {
    const hand = drag.current
    if (hand?.id !== e.pointerId) return
    drag.current = null
    if (!swiped.current) return
    const dx = hand.x - e.clientX
    const speed = e.timeStamp - hand.at < 80 ? hand.speed : 0
    const travel = dx + Math.max(-40, Math.min(40, speed * 61))
    if (
      !cancel &&
      Math.sign(travel) === Math.sign(dx) &&
      Math.abs(dx) > 10 &&
      Math.abs(travel) > Math.min(58, hand.width * 0.14)
    ) {
      choose(selection.current + Math.sign(travel))
    } else centre()
  }
  function keys(e) {
    if (e.key === 'Escape' && expanded) {
      changeView(false)
      return
    }
    const direction = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!direction && !['Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const pins = [...stage.current.querySelectorAll('.node')]
    const dots = stage.current.querySelectorAll('.route-controls button')
    const count = expanded ? pins.length : examples.length
    const index = expanded ? pins.indexOf(e.target) : active
    const next =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? count - 1
          : index < 0
            ? active
            : (index + direction + count) % count
    if (expanded) pins[next].focus({ preventScroll: true })
    else {
      const fromButton = e.target.closest('.route-controls,.node')
      choose(next)
      if (fromButton) dots[next].focus({ preventScroll: true })
    }
  }

  const gesture = {
    onPointerDown: press,
    onPointerMove: move,
    onPointerUp: (e) => release(e),
    onPointerCancel: (e) => release(e, true),
    onLostPointerCapture: (e) => release(e, true),
    onClickCapture: (e) => {
      if (e.detail && swiped.current) e.stopPropagation()
    },
  }
  return (
    <article className="world wide" ref={stage} data-wide={expanded} onKeyDown={keys}>
      <div className="map-view" aria-hidden="true">
        {!rendered && (
          <MediaImage
            className="still-world"
            fetchPriority="low"
            alt=""
            src={'/media/flight-' + (expanded ? 'all' : origin.flag) + '.webp?view=ivory'}
          />
        )}
        <div ref={surface} className="globe-surface" />
      </div>
      <span className="sample-route">{expanded ? 'Example routes' : 'Example route'}</span>
      <button
        className="map-zoom"
        ref={toggle}
        aria-expanded={expanded}
        aria-label={expanded ? 'Back to flight' : 'All routes, zoom out to satellite view'}
        title={expanded ? 'Back to flight' : 'All routes'}
        onClick={() => changeView(!expanded)}
      >
        <svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          stroke="currentColor"
          strokeWidth="1.9"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path
            d={expanded ? 'M8 3v5H3m13-5v5h5M3 16h5v5m13-5h-5v5' : 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5'}
          />
        </svg>
      </button>
      <Network
        active={active}
        open={expanded}
        gesture={gesture}
        onSelect={choose}
        highlight={(i) => scene.current?.highlight(i)}
      />
      {expanded && (
        <button
          className="space-back"
          aria-label="Close satellite view"
          tabIndex={-1}
          onClick={() => changeView(false)}
        />
      )}
      <button
        className="orbit"
        inert={expanded}
        aria-label={'Example route from ' + origin.country + ' to India. Show next route'}
        {...gesture}
        onPointerLeave={() => {
          if (!drag.current) centre()
        }}
        onClick={(e) => {
          if (e.detail && sky(e)) changeView(true)
          else choose(active + 1)
        }}
      />
      <div className="card-copy" inert={expanded}>
        <div className="world-title">
          <h3><Link to="/global-sourcing">Global sourcing</Link></h3>
          <div className="route-controls" role="group" aria-label="Choose a sourcing example">
            {examples.map(({ country, flag }, i) => (
              <button
                key={flag}
                aria-label={country + ' to India'}
                aria-pressed={active === i}
                title={country}
                onClick={() => choose(i)}
              />
            ))}
          </div>
        </div>
        <p>Compare local and imported options.</p>
      </div>
    </article>
  )
}
