import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion, useSpring } from 'framer-motion'
import { createGlobe } from './routeGlobe'
import { cameraAt, destination, examples, project, projection, wrap } from './flightGeometry'
import './global-sourcing.css'

// CSS uses these projected anchors when WebGL is unavailable.
const overview = cameraAt(0, 0, 0, 1)
const view = projection(660, 660, 1)
const locations = [...examples, { country: 'India', start: destination, flag: 'in' }].map((place) => {
  const at = project(overview, place.start, view)
  return { ...place, x: (at.x - 330) / view.r, y: (at.y - view.cy) / view.r }
})

function Network({ open, active, onSelect, highlight }) {
  const [tip, setTip] = useState(-1)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  function reveal(i, transient = false) {
    clearTimeout(timer.current)
    setTip(i)
    highlight(i)
    if (transient) timer.current = setTimeout(() => reveal(-1), 1800)
  }
  const camera = cameraAt(active)
  return (
    <div className="network" role="group" aria-label="Example routes to India">
      {locations.map(({ start, flag, country, x, y }, i) => {
        const hub = flag === 'in'
        const canSelect = open && !hub
        return (
          <button
            key={flag}
            className="node"
            data-flag={flag}
            data-shown={tip === i}
            hidden={!open && !hub && active !== i}
            style={{ '--x': x, '--y': y, '--detail-x': (project(camera, start).x - 330) / 6.6 }}
            aria-label={canSelect ? country + ' to India' : country}
            aria-current={active === i ? 'true' : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') reveal(i)
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') reveal(-1)
            }}
            onFocus={(e) => {
              if (e.target.matches(':focus-visible')) reveal(i)
            }}
            onBlur={() => reveal(-1)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') reveal(-1)
            }}
            onClick={(e) => {
              if (canSelect) onSelect(i)
              if (!canSelect || e.nativeEvent.pointerType === 'touch') reveal(i, true)
            }}
          >
            <span aria-hidden="true">{country}</span>
          </button>
        )
      })}
    </div>
  )
}

function inSpace(event, map) {
  const rect = map.getBoundingClientRect()
  const { r, cy } = projection(rect.width, rect.height, 0)
  return Math.hypot(event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - cy) > r
}

export default function GlobalSourcing({ paused }) {
  const stage = useRef(null)
  const canvas = useRef(null)
  const viewport = useRef(null)
  const toggle = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const zoom = useSpring(0, { stiffness: 72, damping: 17, mass: 1 })
  const feedback = useRef(null)
  const scene = useRef(null)
  const drag = useRef(null)
  const manual = useRef(false)
  const swiped = useRef(false)
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const still = reduced || paused
  const visible = useInView(stage)
  const near = useInView(stage, { margin: '200px', once: true })
  const rotation = useSpring(0, { stiffness: 115, damping: 22, mass: 0.9 })
  const driftX = useSpring(0, { stiffness: 140, damping: 20 })
  const driftY = useSpring(0, { stiffness: 140, damping: 20 })
  const active = wrap(index)
  const origin = examples[active]
  useEffect(() => {
    if (!near) return
    // Change cities at touchdown. A visitor's selection takes priority for the rest of the visit.
    const card = stage.current
    function advance() {
      if (manual.current || drag.current || card.matches(':hover, :focus-within')) return
      const next = Math.round(rotation.get()) + 1
      setIndex(next)
      rotation.set(next)
    }
    const renderer = createGlobe(canvas.current, rotation, driftX, driftY, zoom, advance)
    scene.current = renderer
    return () => {
      renderer?.dispose()
      scene.current = null
    }
  }, [near, rotation, driftX, driftY, zoom])

  useEffect(() => {
    const refresh = () => scene.current?.play(visible && !still && !document.hidden)
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [visible, near, still])

  useEffect(
    () => () => {
      clearTimeout(feedback.current)
    },
    [still],
  )
  function pulse() {
    if (still || !navigator.vibrate || !navigator.userActivation?.isActive) return
    clearTimeout(feedback.current)
    navigator.vibrate(7)
    feedback.current = setTimeout(() => {
      if (!document.hidden) navigator.vibrate(11)
    }, 275)
  }
  function changeView(next) {
    toggle.current.focus({ preventScroll: true })
    scene.current?.highlight(-1)
    setExpanded(next)
    driftX.set(0)
    driftY.set(0)
    if (still) zoom.jump(next ? 1 : 0)
    else zoom.set(next ? 1 : 0)
    pulse()
  }
  function choose(i) {
    manual.current = true
    if (!expanded && i !== index) pulse()
    setIndex(i)
    if (still) rotation.jump(i)
    else rotation.set(i)
  }
  function selectRoute(i) {
    // Take the shortest arc when switching directly between the first and last cities.
    const delta = wrap(i - active)
    const target = index + (delta > examples.length / 2 ? delta - examples.length : delta)
    if (expanded) {
      // Set the chosen camera while the full globe still hides the close-up.
      rotation.jump(target)
      changeView(false)
    }
    choose(target)
  }
  function press(e) {
    if (!e.isPrimary || e.button !== 0) return
    swiped.current = false
    drag.current = { id: e.pointerId, at: e.clientX }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e) {
    if (e.pointerType === 'mouse' && !drag.current)
      e.currentTarget.style.cursor = inSpace(e, viewport.current) ? 'zoom-out' : 'grab'
    if (!still && e.pointerType === 'mouse' && !drag.current) {
      const b = e.currentTarget.getBoundingClientRect()
      const amount = b.width < 480 ? 0.35 : 1
      driftX.set(((e.clientX - b.left) / b.width - 0.5) * 13 * amount)
      driftY.set(((e.clientY - b.top) / b.height - 0.5) * 7 * amount)
    }
    if (drag.current?.id !== e.pointerId) return
    const dx = drag.current.at - e.clientX
    if (Math.abs(dx) < 5 && !swiped.current) return
    swiped.current = true
    if (!still) rotation.jump(index + Math.max(-1, Math.min(1, dx / (e.currentTarget.clientWidth * 0.62))))
  }
  function finish(e, cancelled = false) {
    if (drag.current?.id !== e.pointerId) return
    const dx = drag.current.at - e.clientX
    drag.current = null
    if (swiped.current) choose(index + (!cancelled && Math.abs(dx) > 32 ? Math.sign(dx) : 0))
  }
  return (
    <article
      className="world wide"
      ref={stage}
      data-wide={expanded}
      onKeyDown={(e) => {
        if (expanded && e.key === 'Escape') changeView(false)
      }}
    >
      <div className="map-view" ref={viewport} aria-hidden="true">
        <img
          className="still-world"
          alt=""
          loading="lazy"
          src={'/media/flight-' + (expanded ? 'all' : origin.flag) + '.webp'}
        />
        <canvas ref={canvas} aria-hidden="true" width="1320" height="560" />
      </div>
      <span className="sample-route">{expanded ? 'Example routes' : 'Example route'}</span>
      <button
        className="map-zoom"
        aria-label={expanded ? 'Return to flight' : 'Zoom out to all example routes'}
        aria-expanded={expanded}
        ref={toggle}
        onClick={() => changeView(!expanded)}
      >
        <svg
          viewBox="0 0 24 24"
          width="17"
          height="17"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d={expanded ? 'M8 3v5H3m13-5v5h5M3 16h5v5m13-5h-5v5' : 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5'}
          />
        </svg>
        {expanded ? 'Back' : 'All routes'}
      </button>
      <Network
        highlight={(i) => scene.current?.highlight(i)}
        open={expanded}
        active={active}
        onSelect={selectRoute}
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
        inert={expanded}
        className="orbit"
        aria-label={'Example route from ' + origin.country + ' to India. Show next route'}
        onPointerDown={press}
        onPointerMove={move}
        onPointerLeave={() => {
          driftX.set(0)
          driftY.set(0)
        }}
        onPointerUp={(e) => finish(e)}
        onPointerCancel={(e) => finish(e, true)}
        onLostPointerCapture={(e) => finish(e, true)}
        onClick={(e) => {
          if (e.detail && swiped.current) return
          if (e.detail && inSpace(e, viewport.current)) changeView(true)
          else choose(index + 1)
        }}
        onKeyDown={(e) => {
          if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault()
            choose(index + (e.key === 'ArrowLeft' ? -1 : 1))
          }
        }}
      />
      <div className="card-copy" inert={expanded}>
        <div className="world-title">
          <h3>Global sourcing</h3>
          <div className="route-controls" role="group" aria-label="Example routes to India">
            {examples.map(({ name, country }, i) => (
              <button
                key={name}
                aria-label={country + ' to India'}
                aria-pressed={active === i}
                onClick={() => selectRoute(i)}
              />
            ))}
          </div>
        </div>
        <p>
          Share the make and part number. We’ll compare options in India and abroad, including freight and
          lead time to your site.
        </p>
      </div>
    </article>
  )
}
