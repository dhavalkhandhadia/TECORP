import MediaImage from './MediaImage'
import { motion } from 'framer-motion'
import './product-art.css'

export default function ProductArt({ group, priority = 'auto', reading, warm }) {
  return (
    <span className="family-art" aria-hidden="true">
      <MediaImage
        src={group.src}
        width={group.id === 'electrical' ? 520 : 480}
        height={group.id === 'electrical' ? 520 : 480}
        alt=""
        fetchPriority={priority}
        loading={priority === 'low' && !warm ? 'lazy' : 'eager'}
        draggable={false}
      />
      {group.id === 'automation' && (
        <svg viewBox="0 0 275 275">
          <motion.text
            x="160.5"
            y="124"
            textAnchor="middle"
            fontSize="27"
            letterSpacing="-1.8"
            fontWeight="600"
            fontFamily="Geist, sans-serif"
            fill="#2a5350"
          >
            {reading ?? '6.25'}
          </motion.text>
        </svg>
      )}
    </span>
  )
}
