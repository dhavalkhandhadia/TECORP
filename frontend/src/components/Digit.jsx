import { useState } from 'react'
import { motion } from 'framer-motion'

// Never queue a wheel of old values. Reversals replace the two visible faces,
// and unchanged digits never start a new transition.
export default function Digit({ digit, direction, still }) {
  const [pair, setPair] = useState({ from: null, to: digit })
  if (pair.to !== digit) {
    setPair({ from: still ? null : pair.to, to: digit, direction })
  }
  const moving = !still && pair.from !== null
  const travel = moving ? pair.direction * 23 : 0
  return (
    <span className="digit">
      {moving && (
        <motion.i
          key={'out-' + digit}
          initial={{ y: 0, rotateX: 0, opacity: 1 }}
          animate={{ y: -travel, rotateX: pair.direction * 55, opacity: 0 }}
          transition={{ duration: 0.17, ease: [0.33, 0, 0.64, 1] }}
          onAnimationComplete={() =>
            setPair((current) => (current === pair ? { from: null, to: digit } : current))
          }
        >
          {pair.from}
        </motion.i>
      )}
      <motion.b
        key={digit}
        initial={moving ? { y: travel, rotateX: -pair.direction * 55, opacity: 0.12 } : false}
        animate={{ y: 0, rotateX: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 510, damping: 34, mass: 0.78, opacity: { duration: 0.14 } }}
      >
        {digit}
      </motion.b>
    </span>
  )
}
