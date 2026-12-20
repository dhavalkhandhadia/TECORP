import { lazySection } from '../lazySection'
import { Link } from 'react-router-dom'
import { Suspense, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import '../components/sourcing.css'
import Icon from '../components/SourcingIcon'
import MediaImage from '../components/MediaImage'
import LoadBoundary from '../components/LoadBoundary'
import Showcase from '../components/Showcase'
import './home.css'

const SourcingGrid = lazySection('SourcingGrid', () => import('../components/SourcingGrid'))

const panels = [
  ['earthing', 'earthing', 'Tanker earthing', -1],
  ['cables', 'cables', 'Armoured cables', 0],
  ['lockout', 'safety', 'Lockout and tagout', 1],
]

function ProductFan() {
  const reduced = useReducedMotion()
  return (
    <nav className="hero-fan" aria-label="Featured products">
      {panels.map(([name, id, label, side]) => {
        const path = '/media/lead-' + name
        const small = path + '-small.webp'
        const full = path + '.webp'
        return (
          <motion.div
            key={name}
            className={'fan-card fan-' + name}
            initial={
              reduced ? false : { x: -side * 74, y: side ? 18 : 14, scale: side ? 0.95 : 0.963, rotate: 0 }
            }
            animate={{ x: 0, y: 0, scale: 1, rotate: side * 4 }}
            transition={{ type: 'spring', stiffness: 141, damping: 21, mass: 0.87, delay: side ? 0.08 : 0 }}
          >
            <Link to={'/products#' + id} aria-label={label}>
              <MediaImage
                src={full}
                srcSet={small + (side ? ' 420w, ' : ' 640w, ') + full + (side ? ' 850w' : ' 1200w')}
                sizes={
                  side
                    ? '(max-width: 640px) 39vw, (max-width: 1350px) 29vw, 408px'
                    : '(max-width: 640px) 52vw, (max-width: 1350px) 46vw, 625px'
                }
                fallbackSrc={small}
                alt={label}
                width={side ? 850 : 1200}
                height={side ? 567 : 800}
                fetchPriority={side ? 'auto' : 'high'}
                draggable="false"
              />
              <span aria-hidden="true">
                {label}
                <Icon name="open" size={13} />
              </span>
            </Link>
          </motion.div>
        )
      })}
    </nav>
  )
}

export default function Home() {
  const [paused, setPaused] = useState(false)
  return (
    <main>
      <section className="home-hero" aria-labelledby="home-heading">
        <div className="home-intro">
          <Link to="/resources" className="hero-guide">
            Parts list template <Icon name="arrow" size={16} />
          </Link>
          <h1 id="home-heading">
            <span>Sourcing Excellence</span> <span>in Electrical, Electronics</span>{' '}
            <span>&amp; Instrumentation</span>
          </h1>
          <p>
            Industrial cables, tanker earthing, safety systems and precision piping from our team in Valsad,
            Gujarat.
          </p>
          <div className="actions">
            <Link to="/quote" className="site-button vermilion">
              Get a quote
            </Link>
            <Link to="/products" className="text-link">
              Explore products
            </Link>
          </div>
        </div>
        <ProductFan />
        <Showcase />
      </section>
      <section
        id="sourcing"
        className={paused ? 'sourcing paused' : 'sourcing'}
        aria-labelledby="sourcing-heading"
      >
        <div className="section-heading">
          <h2 id="sourcing-heading">
            From part number to delivery<span>.</span>
          </h2>
          <button aria-label={paused ? 'Play motion' : 'Pause motion'} onClick={() => setPaused(!paused)}>
            <Icon name={paused ? 'play' : 'pause'} size={17} />
          </button>
        </div>
        <LoadBoundary section>
          <Suspense
            fallback={
              <div className="sourcing-pending" aria-label="Loading sourcing examples" aria-busy="true" />
            }
          >
            <SourcingGrid paused={paused} />
          </Suspense>
        </LoadBoundary>
      </section>
    </main>
  )
}
