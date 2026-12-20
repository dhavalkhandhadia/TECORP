import { useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { usePull, clamp, useMechanism } from './useMechanism'
import MediaImage from './MediaImage'
import './part-selector.css'

// The seat stays still. Across the 35 poses of the moving assembly, 2 and 32
// are the detents. The extra two poses at each end let the spring settle.
function useLeverPose(position) {
  return useTransform(position, (t) => {
    const frame = clamp(Math.round(17 + 15 * t), 0, 34)
    return 'translate3d(' + (-(frame % 7) * 100) / 7 + '%,' + -Math.floor(frame / 7) * 20 + '%,0)'
  })
}

export default function PartSelector({ paused, alternatives, onChoose }) {
  const { still, tick } = useMechanism(paused)
  const [side, setSide] = useState(!!alternatives)
  const detent = useRef(side)
  const position = useSpring(side ? 1 : -1, { stiffness: 660, damping: 31, mass: 0.67, restDelta: 0.003 })
  const transform = useLeverPose(position)
  const glow = useTransform(position, [-1, 1], ['18%', '82%'])
  function choose(next, touch = false) {
    if (next !== detent.current) tick(touch, 10)
    detent.current = next
    setSide(next)
    if (still) position.jump(next ? 1 : -1)
    else position.set(next ? 1 : -1)
    onChoose(next)
  }
  const pull = usePull({
    start: () => ({ from: position.get(), initial: !!alternatives }),
    move: (h) => {
      const n = clamp(h.from + h.dx / (h.bounds.width * 0.214), -1.1, 1.1)
      // Over-centre action, with a little hysteresis at the centre.
      const next = n > 0.095 ? true : n < -0.095 ? false : detent.current
      if (next !== detent.current) tick(h.touch, 10)
      detent.current = next
      setSide(next)
      if (!still) position.jump(n * 0.76 + (next ? 0.24 : -0.24))
      else position.jump(next ? 1 : -1)
    },
    release: (h, cancel, e) => {
      if (!h.moved) return
      if (cancel) {
        detent.current = h.initial
        setSide(h.initial)
        if (still) position.jump(h.initial ? 1 : -1)
        else position.set(h.initial ? 1 : -1)
        return
      }
      const flick = e.timeStamp - h.time < 65 && Math.abs(h.velocity) > 0.55 && Math.abs(h.dx) > 16
      choose(flick ? h.velocity > 0 : detent.current, h.touch)
    },
    tap: (e, touch) => {
      const b = e.currentTarget.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width
      const edge = e.detail && e.clientY - b.top > b.height * 0.55
      choose(edge && x < 0.25 ? false : edge && x > 0.75 ? true : !side, touch)
    },
  })
  return (
    <article className="small mechanism match-selector" data-alt={side}>
      <button
        type="button"
        className="machine-space match-lever pull-part"
        role="switch"
        aria-label="Allow alternative parts in my enquiry"
        aria-checked={side}
        {...pull}
        onKeyDown={(e) => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
          e.preventDefault()
          choose(e.key === 'ArrowRight' || e.key === 'End')
        }}
      >
        <motion.span className="switch-light" style={{ left: glow }} />
        <span className="switch-body" aria-hidden="true">
          <MediaImage
            className="switch-seat"
            width={666}
            height={504}
            alt=""
            draggable="false"
            fetchPriority="low"
            src="/media/selector-seat.webp"
          />
          <span className="arm-clip">
            <motion.span className="arm-atlas" style={{ transform }}>
              <MediaImage
                alt=""
                width={3108}
                height={1180}
                src="/media/selector-arm.webp"
                draggable="false"
                fetchPriority="low"
              />
            </motion.span>
          </span>
        </span>
        <span className="switch-word only" aria-hidden="true">
          <i />
          Exact
        </span>
        <span className="switch-word other" aria-hidden="true">
          <i />
          Similar
        </span>
      </button>
      <div className="card-copy">
        <h3>Part matching</h3>
        <div className="machine-status" role="status">
          {side ? 'Alternatives welcome.' : 'Exact model only.'}
        </div>
      </div>
    </article>
  )
}
