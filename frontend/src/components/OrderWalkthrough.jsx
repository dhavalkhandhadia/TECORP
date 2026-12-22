import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { original } from '../review/variant'
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion'
import { clamp, useMechanism, usePull } from './useMechanism'
import useModel from '../hooks/useModel'
import MediaImage from './MediaImage'
import Icon from './SourcingIcon'
import './order-walkthrough.css'

const steps = [
  ['Parts list', 'Start with the part number and quantity.'],
  ['Enquiry', 'Add your delivery location and target date.'],
  ['Sourcing', 'We check the model and available options.'],
  ['Approval', 'Review the price and lead time before ordering.'],
  ['Delivery', 'Check the parts against your delivery note.'],
]
const last = steps.length - 1
// Allow time for the gripper to release and both pairs of flaps to tuck in.
const travel = original ? [0, 1.65, 1.65, 2.05, 2.58] : [0, 1.86, 2.26, 3.42, 3.24]
const limit = (n) => clamp(n, 0, last)
const load = original
  ? () => import('../models/dispatch').then((m) => m.makeDispatch)
  : () => import('../models/consignment').then((m) => m.prepareConsignment())
const folder = original ? '/media/review/' : '/media/'
const posters = steps.map((_, i) => folder + 'order-' + i + '.webp')

export default function OrderWalkthrough({ paused }) {
  const { still, tick } = useMechanism(paused)
  const article = useRef(null)
  const { hash } = useLocation()
  // A direct link can arrive while the grid is still loading.
  useLayoutEffect(() => {
    if (hash === '#order') article.current.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [hash])
  const visible = useInView(article, { amount: 0.16 })
  const position = useMotionValue(0)
  const amount = useTransform(position, (n) => (n / last) * 100 + '%')
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [engaged, setEngaged] = useState(false)
  const control = useRef(null)
  const [label, copy] = steps[index]
  const { canvas, status, invalidate } = useModel({
    enabled: engaged && !still,
    load,
    live: playing && !still && visible,
    maxPixels: 850000,
    paint: (model, time) => model.draw(position.get(), time),
  })
  const ready = status === 'ready'
  const running = playing && !still
  const pending = engaged && ['idle', 'loading'].includes(status)
  useMotionValueEvent(position, 'change', (n) => {
    setIndex(Math.round(n))
    invalidate()
  })

  function engage() {
    if (!still && !navigator.connection?.saveData) setEngaged(true)
  }
  function stop() {
    control.current?.stop()
    setPlaying(false)
  }
  function seek(next, touch = false) {
    stop()
    engage()
    const dest = limit(next)
    if (dest !== index) tick(touch, 8)
    const distance = Math.abs(dest - position.get())
    if (still || distance < 0.005) position.jump(dest)
    else
      control.current = animate(position, dest, {
        duration: 0.36 + Math.min(1.32, distance * 0.47),
        ease: [0.34, 0.03, 0.23, 1],
      })
  }
  function play() {
    if (running) return stop()
    if (still) return seek(index === last ? 0 : index + 1)
    engage()
    control.current?.stop()
    if (position.get() > last - 0.01) position.jump(0)
    setPlaying(true)
  }

  useEffect(() => {
    if (!running || !visible || pending) return
    let cancelled = false
    let active
    async function run() {
      while (!cancelled && position.get() < last - 0.001) {
        const at = position.get()
        const to = Math.min(last, Math.floor(at + 0.001) + 1)
        const distance = to - at
        const track = animate(position, to, {
          delay: distance > 0.996 ? 1.38 : 0,
          duration: distance * travel[to],
          ease: 'linear',
        })
        control.current = active = track
        await track
      }
      if (!cancelled) setPlaying(false)
    }
    run()
    return () => {
      cancelled = true
      active?.stop()
    }
  }, [visible, running, pending, position])
  useEffect(
    () => () => {
      control.current?.stop()
    },
    [],
  )
  useEffect(() => {
    if (still) {
      control.current?.stop()
      position.jump(Math.round(position.get()))
    }
  }, [position, still])

  const drag = usePull({
    start: () => ({ from: position.get(), step: index, wasPlaying: running }),
    move: (h) => {
      if (!h.interrupted) {
        h.interrupted = true
        stop()
        engage()
      }
      const n = limit(h.from - h.dx / (h.bounds.width * 0.36))
      const step = Math.round(n)
      if (step !== h.step) tick(h.touch)
      h.step = step
      position.jump(still ? step : n)
    },
    release: (h, cancel) => {
      if (!h.moved) return
      if (cancel) {
        position.jump(h.from)
        setPlaying(h.wasPlaying)
      } else seek(h.step)
    },
    tap: (_, touch) => seek(index === last ? 0 : index + 1, touch),
  })
  function place(x, bounds) {
    return limit(((x - bounds.left) / bounds.width) * steps.length - 0.5)
  }
  const timeline = usePull({
    start: () => ({ from: position.get(), step: index, wasPlaying: running }),
    move: (h, e) => {
      if (!h.interrupted) {
        h.interrupted = true
        stop()
        engage()
      }
      const n = place(e.clientX, h.bounds)
      if (Math.round(n) !== h.step) tick(h.touch)
      h.step = Math.round(n)
      position.jump(still ? h.step : n)
    },
    release: (h, cancel) => {
      if (!h.moved) return
      if (cancel) {
        position.jump(h.from)
        setPlaying(h.wasPlaying)
      } else seek(h.step)
    },
    tap: (e, touch) => {
      const next = e.detail
        ? Math.round(place(e.clientX, e.currentTarget.getBoundingClientRect()))
        : Number(e.target.closest('button')?.dataset.step)
      if (Number.isInteger(next)) seek(next, touch)
    },
  })
  function keys(e) {
    const dest = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last }
    if (!Object.hasOwn(dest, e.key)) return
    e.preventDefault()
    const next = limit(dest[e.key])
    seek(next)
    e.currentTarget.querySelector('[data-step="' + next + '"]')?.focus({ preventScroll: true })
  }

  return (
    <article
      className="order-bench"
      id="order"
      ref={article}
      aria-label="Sample first order"
    >
      <div className="order-story">
        <button
          type="button"
          className="dispatch-scene pull-part"
          {...drag}
          onKeyDown={keys}
          aria-label={index === last ? 'Back to parts list' : 'Next step, ' + steps[index + 1][0]}
          data-scene={status}
        >
          {!ready && (
            <MediaImage
              fetchPriority="low"
              src={posters[index]}
              alt=""
              width="1160"
              height="725"
              draggable="false"
            />
          )}
          <canvas ref={canvas} aria-hidden="true" />
        </button>
        <div className="order-copy">
          <h3>{original ? 'Your first order' : 'How to order'}</h3>
          <div aria-live="polite" aria-atomic="true">
            <p>
              <span className="sr-only">{label}.</span> {copy}
            </p>
          </div>
          <button type="button" className="order-play" data-playing={running} onClick={play}>
            <span>
              <Icon
                name={running ? 'pause' : index === last ? 'restart' : still ? 'arrow' : 'play'}
                size={19}
              />
            </span>
            {running
              ? 'Pause'
              : index === last
                ? 'Replay'
                : still
                  ? 'Next step'
                  : position.get() > 0.01
                    ? 'Continue'
                    : 'Play walkthrough'}
          </button>
        </div>
      </div>
      <div
        className="order-stops pull-part"
        role="group"
        aria-label="Order steps"
        {...timeline}
        onKeyDown={keys}
      >
        <div className="order-runner" aria-hidden="true">
          <motion.i style={{ width: amount }} />
          <motion.b style={{ left: amount }} />
        </div>
        {steps.map(([name], i) => (
          <button key={name} type="button" aria-pressed={index === i} data-complete={index > i} data-step={i}>
            <i aria-hidden="true" />
            {name}
          </button>
        ))}
      </div>
    </article>
  )
}
