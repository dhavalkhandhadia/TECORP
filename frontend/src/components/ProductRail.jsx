import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { catalogue } from '../config/products'
import { clamp, useMechanism, usePull } from './useMechanism'
import ProductArt from './ProductArt'
import ProductDetails from './ProductDetails'
import Icon from './SourcingIcon'
import './product-rail.css'

const count = catalogue.length
const wrap = (n) => ((n % count) + count) % count
const distance = (n) => wrap(n + count / 2) - count / 2
const pitchFor = (width) => clamp(width * 0.423, 135, 231)

// Image padding differs with each silhouette. Place the lowest point of
// every object on the same plane as the rollers, including during a drag.
const mounts = {
  automation: [1, 0.993, 0.02, 0.55],
  cables: [1.11, 0.918, -0.014, 0.88],
  earthing: [1.16, 0.888, 0, 0.83],
  safety: [1.08, 0.895, 0, 0.65],
  piping: [1.14, 0.775, 0, 0.85],
  electrical: [1, 0.95, 0, 0.78],
}

function RailPart({ item, index, position, pitch, selected, reading, warm }) {
  const [size, foot, shift, width] = mounts[item.id]
  const offset = useTransform(position, (n) => distance(index - n))
  const x = useTransform([offset, pitch], ([d, p]) => d * p)
  const scale = useTransform(offset, [-1.8, -1, 0, 1, 1.8], [0.64, 0.76, 1, 0.76, 0.64])
  const y = useTransform(offset, (d) => -Math.min(1, Math.abs(d)) * 5)
  const filter = useTransform(
    offset,
    [-1.8, -1, -0.3, 0, 0.3, 1, 1.8],
    [
      'brightness(.32)',
      'brightness(.58)',
      'brightness(.95)',
      'brightness(1)',
      'brightness(.95)',
      'brightness(.58)',
      'brightness(.32)',
    ],
  )
  return (
    <motion.span className="rail-part" style={{ x, y, scale, filter }} data-main={selected || undefined}>
      <span className="part-shadow" style={{ width: width * 100 + '%' }} />
      <span
        className="rail-mount"
        style={{
          width: size * 100 + '%',
          bottom: (foot - 1) * size * 100 + '%',
          left: (0.5 + shift) * 100 + '%',
        }}
      >
        <ProductArt group={item} priority="low" reading={reading} warm={warm} />
      </span>
    </motion.span>
  )
}

export default function ProductRail({ initialProduct, paused, onChoose, reading }) {
  const { tick, still } = useMechanism(paused)
  const stage = useRef(null)
  const nearby = useInView(stage, { once: true, margin: '200px 0px' })
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      catalogue.findIndex((group) => group.name === initialProduct),
    ),
  )
  const [detail, setDetail] = useState(null)
  const selection = useRef(index)
  const position = useSpring(index, { stiffness: 410, damping: 33, mass: 0.93, restDelta: 0.0005 })
  const pitch = useMotionValue(225)
  const drive = useTransform([position, pitch], ([n, p]) => (-n * p) % 24)
  const group = catalogue[index]

  useLayoutEffect(() => {
    const node = stage.current
    const update = () => pitch.set(pitchFor(node.clientWidth))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [pitch])

  function settle(n, select = true, touch = false) {
    if (selection.current !== n) tick(touch, 8)
    selection.current = n
    if (still) position.jump(n)
    else position.set(n)
    setIndex(wrap(n))
    if (select) onChoose(catalogue[wrap(n)].name)
  }
  function step(delta, touch = false) {
    settle(selection.current + delta, true, touch)
  }
  function inspect(e) {
    // A tap can interrupt a movement. Lift the object under the pointer.
    const n = e.detail ? Math.round(position.get()) : selection.current
    const current = catalogue[wrap(n)]
    position.jump(n)
    settle(n)
    setDetail({ group: current, opener: stage.current, keyboard: !e.detail })
  }
  const drag = usePull({
    start: () => ({ origin: position.get(), pitch: pitch.get(), selected: selection.current }),
    move: (h) => {
      const n = h.origin - h.dx / h.pitch
      if (!still) position.jump(n)
    },
    release: (h, cancel, e) => {
      if (!h.moved) return
      if (cancel) return settle(h.selected, false)
      const travel = -h.dx / h.pitch
      const speed = e.timeStamp - h.time < 80 ? -h.velocity : 0
      const coast = clamp((speed * 83) / h.pitch, -0.5, 0.5)
      const n = Math.round(h.origin + travel + coast)
      const target = Math.abs(travel) < 0.075 ? h.selected : n
      settle(target, target !== h.selected, h.touch)
    },
    tap: (e, touch) => {
      if (!e.detail) return inspect(e)
      const rect = e.currentTarget.getBoundingClientRect()
      const offset = Math.round(position.get() + (e.clientX - rect.left - rect.width / 2) / pitch.get())
      if (offset !== Math.round(position.get())) settle(offset, true, touch)
      else inspect(e)
    },
  })
  function keys(e) {
    const n = selection.current
    const targets = {
      ArrowLeft: n - 1,
      ArrowRight: n + 1,
      Home: n + distance(-n),
      End: n + distance(count - 1 - n),
    }
    if (!Object.hasOwn(targets, e.key)) return
    e.preventDefault()
    settle(targets[e.key])
  }
  return (
    <article className="range-rail wide mechanism">
      <button
        type="button"
        className="machine-space range-stage pull-part"
        ref={stage}
        {...drag}
        onKeyDown={keys}
        aria-label={'Inspect ' + group.name}
        aria-haspopup="dialog"
      >
        <span className="rail-bed" aria-hidden="true">
          <span className="roller-plane">
            <span className="roller-table">
              <motion.span className="rollers" style={{ x: drive }} />
            </span>
          </span>
          <span className="roller-edge">
            <i />
          </span>
        </span>
        <span className="rail-load" aria-hidden="true">
          {catalogue.map((item, i) => (
            <RailPart
              key={item.id}
              item={item}
              index={i}
              position={position}
              pitch={pitch}
              selected={i === index}
              reading={reading}
              warm={nearby && (!navigator.connection?.saveData || Math.abs(distance(i - index)) <= 1)}
            />
          ))}
        </span>
      </button>
      <div className="card-copy rail-navigation">
        <div>
          <h3>Product range</h3>
          <div className="machine-status" aria-live="polite" aria-atomic="true">
            <Link to={'/products#' + group.id} aria-label={'Explore ' + group.name}>
              {group.name} <Icon name="open" size={16} />
            </Link>
          </div>
        </div>
        <div className="rail-keys">
          <button
            type="button"
            className="rail-prev"
            aria-label="Previous product"
            onClick={(e) => step(-1, e.nativeEvent.pointerType === 'touch')}
          >
            <Icon name="chevron" />
          </button>
          <button
            type="button"
            className="rail-next"
            aria-label="Next product"
            onClick={(e) => step(1, e.nativeEvent.pointerType === 'touch')}
          >
            <Icon name="chevron" />
          </button>
        </div>
      </div>
      {detail &&
        createPortal(
          <ProductDetails {...detail} reading={reading} paused={paused} dismiss={() => setDetail(null)} />,
          document.body,
        )}
    </article>
  )
}
