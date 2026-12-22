import { useId } from 'react'
import { motion } from 'framer-motion'
import CatalogueImage from './CatalogueImage'
import MediaImage from './MediaImage'
import './product-art.css'

// The glass and the printed unit belong to the catalogue photograph. Only
// the digits change, in the same plane as the original recessed display.
function Display({ reading }) {
  const id = useId()
  return (
    <svg viewBox="0 0 480 480">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#848e7a" />
          <stop offset="1" stopColor="#7f8974" />
        </linearGradient>
      </defs>
      <g transform="rotate(8 207 156)">
        <rect x="152" y="124" width="116" height="63" rx="11" fill={'url(#' + id + ')'} />
        <motion.text
          x="210" y="178" textAnchor="middle" textLength="107" lengthAdjust="spacingAndGlyphs"
          fontSize="64" fontWeight="535" letterSpacing="-2.6" fontFamily="Geist, sans-serif" fill="#09110d"
        >
          {reading}
        </motion.text>
      </g>
    </svg>
  )
}

export default function ProductArt({ group, priority = 'auto', reading, warm, cutaway = false }) {
  const coil = group.id === 'cables' && !cutaway
  const sizes = priority === 'high' ? '342px' : reading ? '184px' : '(max-width: 640px) 38vw, 240px'
  const loading = priority === 'low' && !warm ? 'lazy' : 'eager'
  return (
    <span className="family-art" data-part={coil ? 'coil' : group.id} aria-hidden="true">
      {coil ? (
        <MediaImage
          width="1200" height="800" src="/media/lead-cables.webp"
          srcSet="/media/lead-cables-small.webp 640w, /media/lead-cables.webp 1200w"
          sizes={sizes} fallbackSrc="/media/lead-cables-small.webp" fetchPriority={priority}
          loading={loading} alt="" draggable={false}
        />
      ) : (
        <CatalogueImage group={group} sizes={sizes} fetchPriority={priority} loading={loading} />
      )}
      {reading && group.id === 'automation' && <Display reading={reading} />}
    </span>
  )
}
