import { lazySection } from '../lazySection'
import { Suspense, useState } from 'react'
import '../components/sourcing.css'
import Icon from '../components/SourcingIcon'
import LoadBoundary from '../components/LoadBoundary'
import Showcase from '../components/Showcase'
import './home.css'

const SourcingGrid = lazySection('SourcingGrid', () => import('../components/SourcingGrid'))

export default function Home() {
  const [paused, setPaused] = useState(false)
  return (
    <main>
      <Showcase />
      <section
        id="sourcing"
        className={paused ? 'sourcing paused' : 'sourcing'}
        aria-labelledby="sourcing-heading"
      >
        <div className="section-heading">
          <h2 id="sourcing-heading">Sourcing &amp; delivery</h2>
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
