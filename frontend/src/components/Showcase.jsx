import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useIsPresent, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'
import { catalogue } from '../config/products'
import { useMechanism, usePull } from './useMechanism'
import CatalogueImage from './CatalogueImage'
import ProductDetails from './ProductDetails'
import Icon from './SourcingIcon'

const features = ['cables', 'automation', 'earthing', 'safety', 'piping', 'electrical'].map((id) =>
  catalogue.find((part) => part.id === id),
)
const wrap = (n) => (n + features.length) % features.length
const spring = { type: 'spring', stiffness: 430, damping: 34, mass: 0.88 }

function Feature({ group, direction, still }) {
  const [loaded, setLoaded] = useState(false)
  const current = useIsPresent()
  const cable = group.id === 'cables'
  const sizes = cable
    ? '(max-width: 620px) 96vw, (max-width: 1560px) 52vw, 800px'
    : '(max-width: 620px) 65vw, (max-width: 1350px) 32vw, 430px'
  return (
    <motion.span
      data-part={group.id}
      data-main={current || undefined}
      className="feature-object"
      initial={still ? false : { x: direction * 42, opacity: 0, scale: 0.96 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: still ? 1 : 0.96, transition: { duration: still ? 0 : 0.13 } }}
      transition={{ ...spring, opacity: { duration: still ? 0 : 0.18 } }}
    >
      <span className="family-art">
        {!loaded && <CatalogueImage group={group} miniature className="contact-print" />}
        <CatalogueImage
          group={group}
          alt={group.example}
          sizes={sizes}
          fetchPriority="high"
          onLoad={() => setLoaded(true)}
        />
      </span>
    </motion.span>
  )
}

export default function Showcase() {
  const { still, tick } = useMechanism(false)
  const rail = useRef(null)
  const [detail, setDetail] = useState(null)
  const [{ index, direction }, setCurrent] = useState({ index: 0, direction: 1 })
  const dragX = useSpring(0, spring)
  const group = features[index]

  function select(n, touch, focus) {
    const next = wrap(n)
    if (index !== next) {
      tick(touch)
      setCurrent({ index: next, direction: Math.sign(n - index) })
    }
    if (focus) rail.current.children[next].focus({ preventScroll: true })
  }

  function keys(e) {
    const key = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: features.length - 1 }
    if (!Object.hasOwn(key, e.key)) return
    e.preventDefault()
    select(key[e.key], false, rail.current.contains(e.target))
  }
  const gesture = usePull({
    start: () => ({ origin: dragX.get() }),
    move: (h) => {
      if (!still) dragX.jump(h.origin + 42 * Math.tanh(h.dx / 120))
    },
    release: (h, cancel, e) => {
      if (!h.moved) return
      dragX.set(0)
      if (cancel) return
      const distance = h.dx + Math.max(-36, Math.min(36, e.timeStamp - h.time < 80 ? h.velocity * 42 : 0))
      if (
        Math.sign(distance) === Math.sign(h.dx) &&
        Math.abs(h.dx) > 12 &&
        Math.abs(distance) > Math.min(62, h.bounds.width * 0.17)
      ) {
        select(index - Math.sign(distance), h.touch)
      }
    },
    tap: (e) => setDetail({ group, opener: e.currentTarget, keyboard: !e.detail }),
  })

  return (
    <section className="home-hero" aria-labelledby="home-heading">
      <div className="hero-layout wrap">
        <div className="home-intro">
          <h1 id="home-heading">
            Electrical supplies <br />
            &amp; instrumentation
          </h1>
          <p className="hero-lead">
            Our team in Valsad, Gujarat, sources industrial parts from India and abroad.
          </p>
          <Link to="/products" className="site-button">
            Browse products <Icon name="arrow" size={18} />
          </Link>
        </div>

        <div className="home-exhibit">
          <button
            className="feature-view"
            type="button"
            aria-label={'View ' + group.example + ' details'}
            aria-haspopup="dialog"
            onKeyDown={keys}
            {...gesture}
          >
            <motion.span className="feature-stage" style={{ x: dragX }} aria-hidden="true">
              <AnimatePresence initial={false}>
                <Feature key={group.id} group={group} direction={direction} still={still} />
              </AnimatePresence>
            </motion.span>
            <span className="feature-caption">
              <span>
                <Icon name="plus" size={17} />
              </span>
              <span aria-live="polite" aria-atomic="true">
                {group.example}
              </span>
            </span>
          </button>
          <div
            className="feature-rail"
            role="group"
            aria-label="Featured products"
            ref={rail}
            onKeyDown={keys}
          >
            {features.map((part, i) => (
              <button
                type="button"
                key={part.id}
                aria-pressed={index === i}
                title={part.example}
                aria-label={part.name}
                onClick={(e) => select(i, e.nativeEvent.pointerType === 'touch', false)}
              >
                <span className="feature-thumb" data-part={part.id}>
                  <CatalogueImage group={part} miniature />
                </span>
                {index === i &&
                  (still ? (
                    <i aria-hidden="true" />
                  ) : (
                    <motion.i layoutId="selected-product" transition={spring} aria-hidden="true" />
                  ))}
              </button>
            ))}
          </div>
        </div>
      </div>
      {detail &&
        createPortal(
          <ProductDetails {...detail} cutaway={detail.group.id === 'cables'} paused={still} dismiss={() => setDetail(null)} />,
          document.body,
        )}
    </section>
  )
}
