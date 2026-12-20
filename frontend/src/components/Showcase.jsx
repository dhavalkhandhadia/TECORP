import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import MediaImage from './MediaImage'
import Icon from './SourcingIcon'

// Original TEC illustrations, including the lettering. Keep one real, focusable
// link per drawing even where the end of the strip wraps around to the front.
const marks = [
  ['cables', 'Armoured cable', '/products#cables', 468, 182],
  ['instrumentation', 'Instrumentation control panel', '/products#automation', 514, 168],
  ['earthing', 'Tanker earthing systems', '/products#earthing', 416, 160],
  ['safety', 'Lockout tagout safety', '/products#safety', 376, 224],
  ['piping', 'Precision electrical piping', '/products#piping', 418, 185],
  ['sourcing', 'Global sourcing logistics', '/#sourcing', 404, 201],
]
const wrap = (n) => ((((n + 1) % marks.length) + marks.length) % marks.length) - 1

function stripMotion(belt) {
  const items = Array.from(belt.children)
  let travel = 0,
    width = 1,
    frame = 0,
    last = 0,
    drift = 0
  let pressed,
    drag = false,
    hover = false,
    focused = false,
    auto = false
  function paint() {
    travel = wrap(travel)
    for (let i = 0; i < items.length; i++) {
      items[i].style.transform = 'translate3d(' + wrap(i - travel) * 100 + '%,0,0)'
    }
  }
  function measure() {
    width = items[0].getBoundingClientRect().width
    paint()
  }
  function start() {
    if (!frame && !pressed && !focused && (Math.abs(drift) > 0.005 || (auto && !hover))) {
      last = performance.now()
      frame = requestAnimationFrame(move)
    }
  }
  function move(time) {
    frame = 0
    if (pressed || focused) return
    const dt = Math.max(0, Math.min(48, time - last))
    last = time
    travel += (((auto && !hover ? 0.033 : 0) + drift) * dt) / width
    drift *= Math.exp(-dt / 206)
    paint()
    if (Math.abs(drift) > 0.005 || (auto && !hover)) frame = requestAnimationFrame(move)
  }
  function down(e) {
    if (pressed || !e.isPrimary || e.button !== 0) return
    drag = false
    focused = false
    drift = 0
    pressed = { id: e.pointerId, start: e.clientX, from: travel, x: e.clientX, t: e.timeStamp }
  }
  function pull(e) {
    if (!pressed || e.pointerId !== pressed.id) return
    const dx = pressed.start - e.clientX
    if (!drag && Math.abs(dx) < 5) return
    if (!drag) {
      drag = true
      belt.setPointerCapture(e.pointerId)
      belt.dataset.drag = 'true'
    }
    const dt = e.timeStamp - pressed.t
    if (dt > 0) drift = Math.min(1.4, Math.max(-1.4, 0.4 * drift + (0.6 * (pressed.x - e.clientX)) / dt))
    pressed.x = e.clientX
    pressed.t = e.timeStamp
    travel = pressed.from + dx / width
    paint()
  }
  function release(e) {
    if (!pressed || e.pointerId !== pressed.id) return
    if (
      e.type !== 'pointerup' ||
      e.timeStamp - pressed.t > 85 ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      drift = 0
    pressed = null
    delete belt.dataset.drag
    start()
  }
  function center(item) {
    focused = true
    drift = 0
    travel = items.indexOf(item) - 0.5 * (belt.clientWidth / width - 1)
    paint()
  }
  const events = {
    pointerdown: down,
    pointermove: pull,
    pointerup: release,
    pointercancel: release,
    lostpointercapture: release,
    pointerenter: (e) => {
      if (e.pointerType === 'mouse') hover = true
    },
    pointerleave: () => {
      hover = false
      start()
    },
    click: (e) => {
      if (drag && e.detail) e.preventDefault()
      drag = false
    },
    wheel: (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !e.cancelable) return
      e.preventDefault()
      drift = 0
      travel += e.deltaX / width
      paint()
    },
    focusin: (e) => {
      if (!e.target.matches(':focus-visible')) return
      center(e.target)
    },
    keydown: (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const i = items.indexOf(e.target)
      const key = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: items.length - 1 }
      if (!Object.hasOwn(key, e.key)) return
      e.preventDefault()
      const next = items[(key[e.key] + items.length) % items.length]
      next.focus({ preventScroll: true })
      center(next)
    },
    focusout: () => {
      focused = false
      start()
    },
  }
  const observer = new ResizeObserver(measure)
  observer.observe(belt)
  measure()
  for (const [name, handle] of Object.entries(events)) belt.addEventListener(name, handle, { passive: false })
  return {
    run(value) {
      auto = value
      if (!value) drift = 0
      start()
    },
    destroy() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      for (const [name, handle] of Object.entries(events)) belt.removeEventListener(name, handle)
    },
  }
}

export default function Showcase() {
  const belt = useRef(null)
  const motion = useRef(null)
  const reduced = useReducedMotion()
  const visible = useInView(belt)
  const [paused, setPaused] = useState(null)
  const playing = !(paused ?? reduced)
  useEffect(() => {
    const controller = stripMotion(belt.current)
    motion.current = controller
    return controller.destroy
  }, [])
  useEffect(() => motion.current.run(playing && visible), [playing, visible])

  return (
    <nav aria-label="Product showcase" className="showcase wrap">
      <div className="showcase-belt" ref={belt}>
        {marks.map(([name, label, to, w, h], i) => (
          <Link
            key={name}
            to={to}
            className={'strip-' + name}
            draggable="false"
            style={{ transform: 'translate3d(' + i * 100 + '%,0,0)' }}
          >
            <MediaImage
              src={'/media/strip-' + name + '.webp'}
              alt={label}
              width={w}
              height={h}
              draggable="false"
              loading="eager"
              fetchPriority="low"
            />
          </Link>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPaused(playing)}
        aria-label={(playing ? 'Pause' : 'Play') + ' product showcase'}
      >
        <Icon name={playing ? 'pause' : 'play'} size={15} />
      </button>
    </nav>
  )
}
