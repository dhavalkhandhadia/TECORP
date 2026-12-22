import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { animate, useMotionValue, useReducedMotion } from 'framer-motion'
import ProductArt from './ProductArt'
import Icon from './SourcingIcon'
import './product-details.css'

// The card changes aspect ratio. The picture keeps its proportions, the close
// control follows the top right corner, and the text stays at its final size.
function project(from, to, ratio) {
  // Very short viewports use a text-only sheet.
  if (!to.width || !to.height || !from.width || !from.height) return () => ''
  const dx = from.left + from.width / 2 - (to.left + to.width / 2)
  const dy = from.top + from.height / 2 - (to.top + to.height / 2)
  const scale = ratio && Math.min(from.width / ratio, from.height) / Math.min(to.width / ratio, to.height)
  const width = scale || from.width / to.width
  const height = scale || from.height / to.height
  return (remaining) => {
    const w = 1 + (width - 1) * remaining
    const h = 1 + (height - 1) * remaining
    return 'translate3d(' + dx * remaining + 'px,' + dy * remaining + 'px,0) scale(' + w + ',' + h + ')'
  }
}

function position(part, x, y, opacity) {
  part.style.opacity = opacity
  part.style.transform = x || y ? 'translate3d(' + x + 'px,' + y + 'px,0)' : ''
}

function measureTransition(opener, thumb, frame, art, cutaway, roll) {
  const shape = frame.querySelector('.product-surface')
  const backdrop = frame.previousElementSibling
  const close = frame.querySelector('.product-dismiss')
  const info = frame.querySelector('.product-info')
  const actions = frame.querySelector('.product-actions')
  const source = (opener.querySelector('.family-object') || opener).getBoundingClientRect()
  const start = (thumb || opener).getBoundingClientRect()
  const target = frame.getBoundingClientRect()
  const end = art.parentElement.getBoundingClientRect()
  const moveSurface = project(source, target)
  const moveArt = project(start, end, cutaway ? 1.5 : 1)
  const dx = (source.left + source.right - target.left - target.right) / 2
  const dy = start.bottom - end.bottom
  // The large cable exits the right edge. Clip the moving picture to that
  // edge as the small catalogue plate grows into the open product sheet.
  const crop = frame.querySelector('.product-stage-slot')
  const bounds = crop.getBoundingClientRect()
  const edge =
    (opener.classList.contains('feature-view') ? document.documentElement.clientWidth : source.right) -
    bounds.right
  const bottom = source.bottom - target.bottom
  const right = source.right - target.right
  const top = source.top - target.top
  const width = source.width - target.width
  const height = source.height - target.height

  // This callback only writes styles. No layout reads on animation frames.
  return (value) => {
    const t = Math.max(0, Math.min(1, value))
    const remaining = 1 - t
    const reveal = Math.max(0, (t - 0.67) / 0.33)
    backdrop.style.opacity = t
    shape.style.opacity = Math.min(1, t * 5)
    shape.style.transform = remaining ? moveSurface(remaining) : ''
    shape.style.borderRadius = remaining
      ? (28 * target.width) / (target.width + width * remaining) +
        'px / ' +
        (28 * target.height) / (target.height + height * remaining) +
        'px'
      : ''
    art.style.transform = remaining ? moveArt(remaining) : ''
    if (roll) art.firstElementChild.style.rotate = roll * remaining + 'deg'
    if (cutaway)
      crop.style.clipPath = remaining ? 'inset(-100vh ' + -edge * remaining + 'px -100vh -100vw)' : ''
    position(close, right * remaining, top * remaining, Math.min(1, t * 1.8))
    position(info, dx * remaining, dy * remaining, reveal)
    position(actions, dx * remaining, bottom * remaining, reveal * reveal)
    const side = Math.max(0, (-width * remaining) / 2)
    const trim = Math.max(0, (dy - bottom) * remaining)
    info.style.clipPath = remaining ? 'inset(0 ' + side + 'px ' + trim + 'px)' : ''
    actions.style.clipPath = remaining ? 'inset(0 ' + side + 'px)' : ''
  }
}

export default function ProductDetails({ group, opener, keyboard, dismiss, reading, paused, cutaway = false }) {
  const dialog = useRef(null)
  const panel = useRef(null)
  const product = useRef(null)
  const progress = useMotionValue(0)
  const reduced = useReducedMotion() || paused
  const closing = useRef(false)
  const transition = useRef(null)

  useLayoutEffect(() => {
    const modal = dialog.current
    const frame = panel.current
    const art = product.current
    const thumb = opener.querySelector('[data-main] .family-art') || opener.querySelector('.family-art')
    const roll = thumb ? parseFloat(getComputedStyle(thumb).getPropertyValue('--roll')) : 0
    modal.showModal()
    modal.querySelector('button').focus({ preventScroll: true })
    // Hide the original while its duplicate travels. Reserve the entire slot.
    if (thumb) thumb.style.visibility = 'hidden'
    opener.dataset.presenting = 'true'
    let paint
    function measure() {
      paint = measureTransition(opener, thumb, frame, art, cutaway, roll)
      paint(progress.get())
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(frame)
    observer.observe(opener)
    window.addEventListener('resize', measure)
    const unsubscribe = progress.on('change', (value) => paint(value))
    if (reduced || document.hidden) {
      progress.jump(1)
      paint(1)
    } else
      transition.current = animate(progress, 1, { type: 'spring', stiffness: 480, damping: 40, mass: 0.86 })

    return () => {
      transition.current?.stop()
      unsubscribe()
      observer.disconnect()
      window.removeEventListener('resize', measure)
      if (thumb) thumb.style.visibility = ''
      delete opener.dataset.presenting
      modal.close()
      if (opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [opener, progress, reduced, cutaway])

  useEffect(() => {
    // WebKit can suspend animation frames as soon as a tab loses visibility.
    // Complete any pending action before it is put in the background.
    function finishMotion() {
      if (!document.hidden) return
      transition.current?.stop()
      if (closing.current) dismiss()
      else progress.jump(1)
    }
    document.addEventListener('visibilitychange', finishMotion)
    return () => document.removeEventListener('visibilitychange', finishMotion)
  }, [dismiss, progress])

  function close() {
    if (closing.current) return
    closing.current = true
    if (reduced || document.hidden) return dismiss()
    transition.current?.stop()
    transition.current = animate(progress, 0, {
      type: 'spring',
      stiffness: 710,
      damping: 43,
      mass: 0.8,
      restDelta: 0.006,
      restSpeed: 0.3,
      onComplete: dismiss,
    })
  }

  return (
    <dialog
      className="product-dialog"
      ref={dialog}
      data-keyboard={keyboard || undefined}
      onKeyDown={(event) => {
        if (event.key === 'Tab') event.currentTarget.dataset.keyboard = 'true'
      }}
      aria-labelledby="product-detail-title"
      aria-describedby="product-detail-summary"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="product-scrim" aria-hidden="true" />
      <div ref={panel} className="product-sheet">
        <div className="product-surface" aria-hidden="true" />
        <button type="button" onClick={close} className="product-dismiss" aria-label="Close product details">
          <Icon name="close" />
        </button>
        <div className="product-stage-slot" data-part={cutaway ? group.id : undefined}>
          <div className="product-placement">
            <div className="product-art" ref={product}>
              <ProductArt group={group} priority="high" reading={reading} cutaway={cutaway} />
            </div>
          </div>
        </div>
        <div className="product-info">
          <h2 id="product-detail-title">{group.name}</h2>
          <p id="product-detail-summary">{group.detail}</p>
          <h3>Include in your enquiry</h3>
          <ul aria-label="Information to include">
            {group.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="product-actions">
          <Link className="text-link product-guide" to={group.path}>Product guide <Icon name="open" size={16}/></Link>
          <Link className="site-button" to="/quote" state={{ product: group.name }}>
            Request quote <Icon name="arrow" size={18} />
          </Link>
        </div>
      </div>
    </dialog>
  )
}
