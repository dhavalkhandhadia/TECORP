import { useState } from 'react'
import { motion } from 'framer-motion'

function BentoCard({
  title,
  description,
  imageUrl,
  href = '#',
  onSettingsClick,
  className = '',
  imageRatio = 0.35,
  variant = 'standard',
}) {
  const [settingsHovered, setSettingsHovered] = useState(false)
  const [ctaHovered, setCtaHovered] = useState(false)
  const [leafHovered, setLeafHovered] = useState(false)

  const isImmersive = variant === 'immersive'
  const isSustainable = variant === 'sustainable'
  const clampedRatio = Math.max(
    Math.min(imageRatio ?? (isImmersive ? 0.55 : isSustainable ? 0.58 : 0.35), 0.8),
    0.15,
  )

  const imageDropInfo = {
    fileName: 'bento-hero.jpg',
    location: 'frontend/public/images/bento-hero.jpg',
    publicPath: '/images/bento-hero.jpg',
  }

  const settingsVariants = isImmersive
    ? { rest: { rotate: 0 }, hover: { rotate: 32 }, tap: { rotate: 42 } }
    : { rest: { rotate: 0 }, hover: { rotate: 36 }, tap: { rotate: 48 } }

  const controls = (
    <div className="mt-auto flex items-center justify-between pt-2">
      <motion.button
        type="button"
        onClick={onSettingsClick}
        onHoverStart={() => setSettingsHovered(true)}
        onHoverEnd={() => setSettingsHovered(false)}
        onFocus={() => setSettingsHovered(true)}
        onBlur={() => setSettingsHovered(false)}
        className="grid h-11 w-11 place-items-center rounded-full border border-[#1F2130] bg-[#0C0E15] text-[#FFC628] shadow-[0_0_20px_rgba(255,198,40,0.18)] transition-shadow duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC628]/50"
        aria-label="Settings"
      >
        <motion.svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          animate={settingsHovered ? 'hover' : 'rest'}
          whileTap="tap"
          variants={settingsVariants}
          transition={{ duration: 0.45, ease: [0.25, 0.8, 0.25, 1] }}
          aria-hidden="true"
        >
          <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09c-.66 0-1.26.39-1.51 1Z" />
        </motion.svg>
      </motion.button>

      <motion.a
        href={href}
        initial="rest"
        animate={ctaHovered ? 'hover' : 'rest'}
        whileTap="tap"
        onHoverStart={() => setCtaHovered(true)}
        onHoverEnd={() => setCtaHovered(false)}
        onFocus={() => setCtaHovered(true)}
        onBlur={() => setCtaHovered(false)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#FFC628] transition-colors duration-200 hover:text-[#FFD65C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC628]/40"
        aria-label={`Learn more about ${title}`}
      >
        <span>Learn more</span>
        <motion.svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18px] w-[18px]"
          variants={{ rest: { x: 0 }, hover: { x: 3 }, tap: { x: 4 } }}
          transition={{ duration: 0.35, ease: [0.25, 0.8, 0.25, 1] }}
          aria-hidden="true"
        >
          <path d="M5 12h14" />
          <path d="m13 5 7 7-7 7" />
        </motion.svg>
      </motion.a>
    </div>
  )

  if (isSustainable) {
    const dustParticles = [
      { left: '28%', delay: 0 },
      { left: '52%', delay: 0.45 },
      { left: '74%', delay: 0.85 },
    ]
    const airflowVariants = {
      breezy: {
        rest: { pathLength: 0, opacity: 0, pathOffset: 0 },
        hover: {
          pathLength: [0, 0.32, 0.64, 1],
          pathOffset: [0, -0.08, -0.03, 0],
          opacity: [0, 0.78, 0.72, 0],
          transition: {
            duration: 1.24,
            ease: 'easeInOut',
            times: [0, 0.3, 0.68, 1],
            repeat: Infinity,
            repeatDelay: 0.34,
            delay: 0,
          },
        },
      },
      steady: {
        rest: { pathLength: 0, opacity: 0, pathOffset: 0 },
        hover: {
          pathLength: [0, 0.24, 0.56, 0.88, 1],
          pathOffset: [0, -0.02, -0.12, -0.04, 0],
          opacity: [0, 0.88, 0.94, 0.74, 0],
          transition: {
            duration: 1.46,
            ease: 'easeInOut',
            times: [0, 0.26, 0.58, 0.84, 1],
            repeat: Infinity,
            repeatDelay: 0.42,
            delay: 0.12,
          },
        },
      },
      drift: {
        rest: { pathLength: 0, opacity: 0, pathOffset: 0 },
        hover: {
          pathLength: [0, 0.28, 0.5, 0.78, 1],
          pathOffset: [0, -0.06, -0.14, -0.06, 0],
          opacity: [0, 0.74, 0.86, 0.68, 0],
          transition: {
            duration: 1.64,
            ease: 'easeInOut',
            times: [0, 0.28, 0.54, 0.82, 1],
            repeat: Infinity,
            repeatDelay: 0.48,
            delay: 0.26,
          },
        },
      },
    }

    const windTrails = [
      {
        id: 'wind-overhead',
        d: 'M3.05,14.75 C3.09,14.74 3.13,14.73 3.27,14.70 C3.41,14.68 3.63,14.63 3.89,14.57 C4.16,14.52 4.50,14.45 4.85,14.37 C5.21,14.30 5.63,14.21 6.04,14.12 C6.45,14.04 6.89,13.95 7.30,13.86 C7.72,13.77 8.14,13.68 8.51,13.61 C8.87,13.53 9.22,13.46 9.50,13.40 C9.78,13.34 10.02,13.29 10.18,13.26 C10.33,13.22 10.36,13.11 10.45,13.20 C10.53,13.30 10.58,13.55 10.70,13.83 C10.82,14.11 10.95,14.56 11.16,14.87 C11.36,15.18 11.64,15.47 11.93,15.70 C12.23,15.92 12.58,16.10 12.93,16.21 C13.28,16.32 13.66,16.38 14.03,16.36 C14.39,16.35 14.77,16.27 15.10,16.14 C15.44,16.01 15.77,15.81 16.03,15.57 C16.30,15.34 16.54,15.04 16.71,14.73 C16.89,14.43 17.01,14.07 17.07,13.73 C17.13,13.38 17.13,13.01 17.07,12.67 C17.01,12.33 16.88,11.99 16.71,11.69 C16.55,11.39 16.31,11.11 16.06,10.89 C15.81,10.67 15.50,10.49 15.19,10.37 C14.88,10.25 14.53,10.18 14.21,10.17 C13.88,10.16 13.54,10.21 13.23,10.31 C12.92,10.41 12.62,10.57 12.37,10.77 C12.12,10.96 11.89,11.21 11.72,11.47 C11.55,11.73 11.43,12.04 11.36,12.34 C11.28,12.64 11.27,12.96 11.30,13.26 C11.33,13.56 11.45,13.92 11.55,14.13 C11.66,14.35 11.52,14.59 11.94,14.57 C12.36,14.54 13.08,14.26 14.06,14.00 C15.04,13.74 16.65,13.32 17.81,13.01 C18.98,12.70 20.36,12.34 21.06,12.15 C21.75,11.97 21.84,11.94 22.00,11.90',
        stroke: '#dcfbd9',
        strokeWidth: 0.9,
        strokeOpacity: 0.65,
        variants: airflowVariants.breezy,
        layer: 'behind',
      },
      {
        id: 'wind-back-loop',
        d: 'M3.05,15.20 C3.08,15.19 3.12,15.19 3.24,15.16 C3.37,15.13 3.57,15.09 3.80,15.04 C4.04,14.99 4.35,14.93 4.67,14.86 C5.00,14.79 5.38,14.71 5.76,14.63 C6.14,14.55 6.56,14.47 6.95,14.38 C7.34,14.30 7.75,14.21 8.12,14.14 C8.49,14.06 8.85,13.99 9.15,13.92 C9.45,13.86 9.72,13.80 9.92,13.76 C10.12,13.72 10.25,13.65 10.36,13.67 C10.48,13.69 10.53,13.68 10.62,13.90 C10.71,14.11 10.77,14.65 10.93,14.98 C11.09,15.32 11.31,15.64 11.57,15.90 C11.83,16.17 12.15,16.40 12.48,16.56 C12.81,16.73 13.19,16.84 13.56,16.88 C13.92,16.93 14.31,16.91 14.67,16.83 C15.03,16.75 15.39,16.61 15.70,16.42 C16.01,16.22 16.30,15.97 16.53,15.69 C16.76,15.41 16.95,15.07 17.07,14.73 C17.19,14.39 17.26,14.01 17.26,13.66 C17.26,13.30 17.20,12.93 17.09,12.59 C16.97,12.26 16.79,11.93 16.57,11.65 C16.36,11.38 16.08,11.13 15.79,10.95 C15.49,10.76 15.15,10.63 14.82,10.55 C14.49,10.47 14.13,10.45 13.80,10.49 C13.46,10.53 13.12,10.63 12.83,10.78 C12.53,10.92 12.24,11.12 12.02,11.35 C11.79,11.58 11.59,11.87 11.46,12.15 C11.32,12.44 11.23,12.77 11.20,13.07 C11.17,13.38 11.19,13.71 11.26,14.01 C11.33,14.31 11.46,14.60 11.62,14.85 C11.78,15.10 12.01,15.39 12.22,15.51 C12.42,15.64 12.34,15.72 12.84,15.60 C13.33,15.49 14.22,15.14 15.21,14.80 C16.20,14.47 17.69,13.97 18.76,13.61 C19.84,13.25 21.05,12.84 21.67,12.63 C22.29,12.42 22.36,12.40 22.50,12.35',
        stroke: '#c5f2b3',
        strokeWidth: 1.05,
        strokeOpacity: 0.7,
        variants: airflowVariants.steady,
        layer: 'behind',
      },
      {
        id: 'wind-main-loop',
        d: 'M3.05,15.45 C3.08,15.44 3.10,15.44 3.21,15.42 C3.31,15.40 3.47,15.36 3.66,15.32 C3.86,15.28 4.11,15.23 4.38,15.17 C4.66,15.11 4.98,15.05 5.30,14.98 C5.63,14.91 5.99,14.83 6.35,14.76 C6.70,14.69 7.07,14.61 7.42,14.53 C7.77,14.46 8.13,14.39 8.44,14.32 C8.76,14.25 9.06,14.19 9.32,14.14 C9.58,14.08 9.80,14.04 9.98,14.00 C10.15,13.96 10.25,13.87 10.36,13.92 C10.47,13.96 10.54,14.04 10.63,14.27 C10.72,14.50 10.78,14.96 10.92,15.28 C11.07,15.59 11.28,15.89 11.51,16.15 C11.75,16.40 12.04,16.63 12.34,16.80 C12.65,16.97 12.99,17.10 13.33,17.17 C13.67,17.23 14.04,17.25 14.39,17.21 C14.73,17.17 15.09,17.07 15.41,16.93 C15.72,16.79 16.03,16.58 16.29,16.35 C16.54,16.11 16.77,15.83 16.95,15.53 C17.12,15.23 17.25,14.88 17.32,14.55 C17.39,14.21 17.41,13.84 17.37,13.50 C17.33,13.16 17.23,12.81 17.09,12.50 C16.96,12.19 16.76,11.89 16.53,11.64 C16.30,11.39 16.02,11.17 15.73,11.00 C15.45,10.84 15.11,10.71 14.79,10.65 C14.47,10.58 14.12,10.57 13.80,10.60 C13.48,10.64 13.14,10.73 12.85,10.86 C12.56,10.99 12.28,11.18 12.05,11.39 C11.82,11.61 11.61,11.87 11.46,12.13 C11.31,12.40 11.19,12.71 11.13,13.00 C11.07,13.30 11.06,13.62 11.09,13.91 C11.13,14.20 11.21,14.50 11.33,14.77 C11.45,15.03 11.62,15.28 11.81,15.49 C12.00,15.70 12.23,15.88 12.47,16.02 C12.70,16.15 12.95,16.32 13.23,16.31 C13.52,16.29 13.61,16.16 14.20,15.94 C14.79,15.71 15.82,15.31 16.77,14.95 C17.72,14.59 18.98,14.10 19.89,13.75 C20.80,13.40 21.74,13.04 22.25,12.85 C22.75,12.66 22.79,12.64 22.90,12.60',
        stroke: '#a6e58f',
        strokeWidth: 1.18,
        strokeOpacity: 0.82,
        variants: airflowVariants.drift,
        layer: 'behind',
      },
      {
        id: 'wind-front-loop',
        d: 'M3.05,15.90 C3.08,15.89 3.11,15.89 3.22,15.86 C3.34,15.84 3.51,15.80 3.73,15.76 C3.95,15.71 4.22,15.65 4.52,15.59 C4.82,15.53 5.17,15.46 5.52,15.38 C5.87,15.31 6.26,15.23 6.63,15.15 C7.01,15.07 7.40,14.99 7.76,14.91 C8.12,14.84 8.48,14.76 8.79,14.70 C9.10,14.63 9.39,14.57 9.63,14.52 C9.86,14.47 10.06,14.43 10.20,14.40 C10.33,14.37 10.33,14.15 10.44,14.35 C10.55,14.56 10.69,15.26 10.86,15.63 C11.04,16.01 11.22,16.33 11.47,16.62 C11.73,16.90 12.05,17.16 12.39,17.35 C12.72,17.53 13.12,17.67 13.50,17.73 C13.88,17.80 14.30,17.79 14.69,17.72 C15.07,17.66 15.47,17.51 15.81,17.32 C16.15,17.12 16.47,16.85 16.73,16.55 C16.98,16.25 17.20,15.89 17.34,15.52 C17.48,15.15 17.56,14.73 17.57,14.34 C17.57,13.95 17.51,13.53 17.38,13.16 C17.26,12.79 17.06,12.42 16.81,12.11 C16.57,11.81 16.26,11.53 15.93,11.33 C15.60,11.13 15.22,10.97 14.84,10.89 C14.47,10.82 14.06,10.80 13.69,10.85 C13.32,10.91 12.93,11.03 12.61,11.20 C12.28,11.37 11.97,11.62 11.72,11.89 C11.48,12.15 11.27,12.48 11.13,12.81 C11.00,13.13 10.92,13.50 10.90,13.85 C10.88,14.19 10.93,14.56 11.03,14.88 C11.12,15.20 11.29,15.52 11.48,15.78 C11.68,16.04 11.93,16.28 12.19,16.45 C12.46,16.63 12.76,16.76 13.06,16.83 C13.36,16.91 13.69,16.93 13.97,16.90 C14.25,16.86 14.21,16.84 14.74,16.63 C15.26,16.42 16.20,16.03 17.12,15.65 C18.05,15.27 19.34,14.74 20.28,14.35 C21.22,13.97 22.23,13.55 22.75,13.34 C23.28,13.12 23.33,13.10 23.45,13.05',
        stroke: '#91d973',
        strokeWidth: 1.08,
        strokeOpacity: 0.92,
        variants: airflowVariants.steady,
        layer: 'front',
        style: { filter: 'drop-shadow(0 0 4px rgba(145,217,115,0.35))' },
      },
      {
        id: 'wind-under-flow',
        d: 'M3.05,16.40 C3.09,16.39 3.14,16.38 3.29,16.35 C3.45,16.32 3.70,16.26 4.00,16.20 C4.29,16.14 4.67,16.06 5.06,15.98 C5.46,15.90 5.92,15.80 6.35,15.71 C6.79,15.62 7.27,15.52 7.70,15.43 C8.12,15.34 8.56,15.25 8.91,15.17 C9.27,15.10 9.60,15.03 9.84,14.98 C10.09,14.93 10.20,14.69 10.37,14.87 C10.53,15.04 10.63,15.64 10.83,16.04 C11.03,16.43 11.24,16.89 11.56,17.23 C11.87,17.56 12.29,17.86 12.72,18.04 C13.14,18.22 13.65,18.33 14.12,18.33 C14.60,18.32 15.11,18.21 15.54,18.02 C15.98,17.82 16.41,17.52 16.73,17.16 C17.05,16.80 17.33,16.34 17.48,15.89 C17.63,15.43 17.69,14.90 17.65,14.42 C17.60,13.94 17.44,13.43 17.21,13.01 C16.97,12.59 16.62,12.19 16.24,11.90 C15.86,11.62 15.38,11.40 14.92,11.29 C14.46,11.19 13.94,11.18 13.49,11.27 C13.03,11.36 12.56,11.56 12.19,11.82 C11.82,12.08 11.48,12.45 11.25,12.83 C11.02,13.20 10.87,13.66 10.81,14.09 C10.76,14.52 10.80,14.98 10.92,15.38 C11.04,15.78 11.27,16.17 11.52,16.48 C11.78,16.78 12.13,17.04 12.48,17.21 C12.82,17.37 13.26,17.45 13.59,17.47 C13.92,17.50 14.07,17.48 14.47,17.35 C14.87,17.23 15.15,17.07 15.99,16.73 C16.83,16.38 18.37,15.75 19.49,15.28 C20.62,14.82 22.03,14.24 22.73,13.95 C23.44,13.66 23.54,13.62 23.70,13.55',
        stroke: '#7bcf64',
        strokeWidth: 1.04,
        strokeOpacity: 0.58,
        variants: airflowVariants.drift,
        layer: 'below',
      },
    ]

    const windTrailsByLayer = windTrails.reduce(
      (acc, trail) => {
        acc[trail.layer] = acc[trail.layer] || []
        acc[trail.layer].push(trail)
        return acc
      },
      { below: [], behind: [], front: [] },
    )

    const renderWindLayer = (layerKey) => {
      const trails = windTrailsByLayer[layerKey]
      if (!trails?.length) return null

      const layerStyles = {
        below: { zIndex: 1, filter: 'blur(0.25px)' },
        behind: { zIndex: 6 },
        front: { zIndex: 18 },
      }

      return (
        <motion.svg
          key={layerKey}
          viewBox="0 0 24 24"
          className="pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
          initial="rest"
          animate={leafHovered ? 'hover' : 'rest'}
          style={layerStyles[layerKey]}
        >
          {trails.map((trail) => (
            <motion.path
              key={trail.id}
              d={trail.d}
              stroke={trail.stroke}
              strokeWidth={trail.strokeWidth}
              strokeOpacity={trail.strokeOpacity}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              variants={trail.variants}
              style={trail.style}
              pathLength={1}
            />
          ))}
        </motion.svg>
      )
    }

    return (
      <motion.article
        className={`group relative isolate flex h-full w-full min-h-[440px] flex-col overflow-hidden rounded-[36px] border-2 border-[#d2e6ba] bg-[#f6faf1] text-[#1e2a17] shadow-[0_36px_80px_rgba(166,196,138,0.22)] focus:outline-none sm:min-h-[480px] ${className}`}
        tabIndex={0}
        aria-label={`${title} card`}
      >
        <div
          className="relative w-full overflow-hidden"
          style={{ flexBasis: `${clampedRatio * 100}%` }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_58%_12%,#e8f9d6_0%,#c8edb0_42%,#b0e39a_72%,#8dd27b_100%)]" />
          <svg
            viewBox="0 0 320 220"
            className="absolute inset-0 h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="skySweep" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#e9fad7" />
                <stop offset="55%" stopColor="#c4eca8" />
                <stop offset="100%" stopColor="#abdf8f" />
              </linearGradient>
              <linearGradient id="hillFar" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#b7ef9d" />
                <stop offset="100%" stopColor="#8fd87a" />
              </linearGradient>
              <linearGradient id="hillNear" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#9bdc7d" />
                <stop offset="100%" stopColor="#66b35a" />
              </linearGradient>
              <linearGradient id="houseFill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c9f1ab" />
                <stop offset="100%" stopColor="#9cdd88" />
              </linearGradient>
              <linearGradient id="treeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#80c86b" />
                <stop offset="100%" stopColor="#4f8f43" />
              </linearGradient>
              <pattern id="hillGrain" width="10" height="10" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.2" fill="#b6e7a0" opacity="0.32" />
                <circle cx="7" cy="5" r="1" fill="#a0d888" opacity="0.3" />
                <circle cx="5" cy="8" r="0.9" fill="#9ad180" opacity="0.22" />
              </pattern>
            </defs>

            <rect x="0" y="0" width="320" height="220" fill="url(#skySweep)" />
            <path
              d="M-18 156Q94 102 214 138T340 154L340 230H-18Z"
              fill="url(#hillFar)"
            />
            <path
              d="M-24 184Q92 134 218 174T344 200L344 246H-24Z"
              fill="url(#hillNear)"
              stroke="#4c9f55"
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <path
              d="M-24 184Q92 134 218 174T344 200"
              fill="none"
              stroke="#7ac86b"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.4"
            />
            <path
              d="M-24 184Q92 134 218 174T344 200"
              fill="none"
              stroke="#9fdf8b"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.35"
            />
            <path
              d="M-24 184Q92 134 218 174T344 200L344 246H-24Z"
              fill="url(#hillGrain)"
              opacity="0.35"
            />

            {/* tree */}
            <g transform="translate(74 140)">
              <path d="M20 46v-24" stroke="#2f6f3a" strokeWidth="4" strokeLinecap="round" />
              <circle cx="20" cy="10" r="14" fill="url(#treeFill)" stroke="#2f6f3a" strokeWidth="3" />
            </g>

            {/* house */}
            <g transform="translate(120 104)" fill="url(#houseFill)" stroke="#2f6f3a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
              <path d="M0 48V22l38-12 46 16v40l-46 14Z" />
              <path d="M38 10V-8l28-10 24 8V30l-24-8V10Z" fillOpacity="0.85" />
              <path d="M16 34l22-7v18l-22 7Z" fill="#d3f3b7" fillOpacity="0.5" stroke="none" />
              <path d="M58 20l16 5v16l-16-5Z" fill="#d3f3b7" fillOpacity="0.45" stroke="none" />
              <path d="M18 26v16" />
              <path d="M60 18v20" />
              <path d="M38-8l28 10" />
              <path d="M0 22l38 12" />
              <path d="M46 44l26 8" />
            </g>

            {/* wind turbines */}
            <g transform="translate(230 110)" stroke="#2f6f3a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 86V20" />
              <path d="M16 22l28-10" />
              <path d="M16 22l-14-26" />
              <path d="M16 22l-26 12" />
              <circle cx="16" cy="22" r="4.8" fill="#9fdf8b" />
            </g>
            <g transform="translate(268 98) scale(0.82)" stroke="#2f6f3a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 96V30" />
              <path d="M16 32l26-10" />
              <path d="M16 32L4 6" />
              <path d="M16 32L-10 46" />
              <circle cx="16" cy="32" r="4.5" fill="#94d57f" />
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-[-38px] h-48 bg-gradient-to-b from-transparent via-[#d9f3bf]/60 to-[#f6faf1]" />
          <div className="pointer-events-none absolute inset-x-6 bottom-[-20px] h-32 rounded-[36px] bg-gradient-to-b from-[#e8f8d5]/0 via-[#e8f8d5]/52 to-[#f6faf1] opacity-95" />
        </div>

        <div className="relative flex flex-1 flex-col px-6 pb-9 pt-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#f6faf1] via-[#f4f9ed]/65 to-transparent" />
          <div className="relative z-10 flex h-full flex-col gap-3">
            <h3 className="text-[clamp(1.5rem,2.4vw,1.75rem)] font-semibold tracking-[-0.01em] text-[#1d2c15]">
              {title}
            </h3>
            <p className="text-[0.98rem] leading-relaxed text-[#2f4222]">
              {description}
            </p>
            <div className="mt-auto flex items-center justify-between pt-8">
              <motion.div
                className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-[#c3e2a4] bg-[radial-gradient(circle_at_30%_30%,#f3fce3,#d7edb7)] shadow-[0_18px_38px_rgba(140,178,103,0.3)]"
                onHoverStart={() => setLeafHovered(true)}
                onHoverEnd={() => setLeafHovered(false)}
                aria-hidden="true"
              >
                {renderWindLayer('below')}
                {renderWindLayer('behind')}
                {dustParticles.map((particle, index) => (
                  <motion.span
                    key={index}
                    className="pointer-events-none absolute bottom-[-4px] block h-1.5 w-1.5 rounded-full bg-[radial-gradient(circle,#ffffff_0%,rgba(255,255,255,0)_70%)] opacity-0"
                    style={{ left: particle.left, zIndex: 14 }}
                    animate={{
                      y: [-2, -14],
                      opacity: [0, 0.7, 0],
                      scale: [0.6, 1, 0.8],
                    }}
                    transition={{
                      duration: 3.2,
                      delay: particle.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    aria-hidden="true"
                  />
                ))}
                <motion.svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2f5226"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="relative z-[12] h-6 w-6"
                  animate={leafHovered ? { rotate: [-8, 5, -6], y: [-1.5, 1.5, -1.5] } : { rotate: 0, y: 0 }}
                  transition={leafHovered ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.35, ease: 'easeOut' }}
                  aria-hidden="true"
                >
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" fill="#c9efb5" fillOpacity="0.9" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </motion.svg>
                {renderWindLayer('front')}
              </motion.div>
              <motion.a
                href={href}
                initial="rest"
                animate={ctaHovered ? 'hover' : 'rest'}
                whileTap="tap"
                onHoverStart={() => setCtaHovered(true)}
                onHoverEnd={() => setCtaHovered(false)}
                onFocus={() => setCtaHovered(true)}
                onBlur={() => setCtaHovered(false)}
                className="inline-flex items-center gap-2 text-[0.98rem] font-semibold tracking-[0.04em] text-[#d19a00] transition-colors duration-200 hover:text-[#b78400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d19a00]/40"
                aria-label={`Learn more about ${title}`}
              >
                Explore
                <motion.span
                  variants={{ rest: { x: 0 }, hover: { x: 3 }, tap: { x: 4 } }}
                  transition={{ duration: 0.3, ease: [0.25, 0.8, 0.25, 1] }}
                  aria-hidden="true"
                  className="scale-[1.2]"
                >
                  →
                </motion.span>
              </motion.a>
            </div>
          </div>
        </div>
      </motion.article>
    )
  }

  return (
    <motion.article
      className={`group relative isolate flex h-full w-full flex-col overflow-hidden rounded-[32px] border border-[#1F2130] bg-[rgba(11,12,18,0.96)] shadow-[0_24px_80px_rgba(0,0,0,0.48)] focus:outline-none ${className}`}
      tabIndex={0}
      aria-label={`${title} card`}
    >
      {isImmersive ? (
        <>
          <div
            className="relative w-full overflow-hidden"
            style={{ flexBasis: `${clampedRatio * 100}%` }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <ImageDropPlaceholder info={imageDropInfo} />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 mix-blend-multiply"
              style={{
                background:
                  'radial-gradient(1200px 400px at 10% 0%, rgba(225,55,48,0.22), transparent 60%), radial-gradient(1200px 400px at 90% 0%, rgba(255,198,40,0.2), transparent 60%)',
              }}
            />
            <div className="absolute left-5 top-5 h-9 w-9 rounded-full bg-[radial-gradient(circle,#ff4d3b_0%,rgba(255,77,59,0)_70%)] opacity-80" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent via-[rgba(11,12,18,0.65)] to-[#07080C]" />
            <div className="pointer-events-none absolute inset-x-6 bottom-8 h-16 rounded-full bg-[#FFC628]/20 blur-3xl" />
          </div>

          <div className="relative flex flex-1 flex-col px-6 pb-6 pt-10">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#07080C]/80 via-[#07080C]/40 to-transparent" />
            <div className="relative z-10 flex h-full flex-col space-y-3">
              <h3 className="text-[clamp(22px,2.1vw,28px)] font-semibold leading-tight text-[#F5F6FA]">
                {title}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#A2A6B8]">{description}</p>
              {controls}
            </div>
          </div>
        </>
      ) : (
        <>
          <div
            className="relative w-full overflow-hidden border-b border-[#1F2130]"
            style={{ flexBasis: `${clampedRatio * 100}%` }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt=""
                className="block h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <ImageDropPlaceholder info={imageDropInfo} />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 mix-blend-multiply"
              style={{
                background:
                  'radial-gradient(1200px 400px at 10% 0%, rgba(225,55,48,0.18), transparent 60%), radial-gradient(1200px 400px at 90% 0%, rgba(255,198,40,0.16), transparent 60%)',
              }}
            />
            <div className="absolute left-5 top-5 h-8 w-8 rounded-full bg-[radial-gradient(circle,#ff4d3b_0%,rgba(255,77,59,0)_70%)]" />
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#07080C] via-transparent to-transparent" />
          </div>

          <div className="flex flex-1 flex-col space-y-3 p-6">
            <h3 className="text-[clamp(22px,2.1vw,28px)] font-semibold leading-tight text-[#F5F6FA]">
              {title}
            </h3>
            <p className="text-[15px] leading-relaxed text-[#A2A6B8]">{description}</p>
            {controls}
          </div>
        </>
      )}
    </motion.article>
  )
}

function ImageDropPlaceholder({ info }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[inherit] border-2 border-dashed border-[#6fb76a] bg-[#dff4d0]/55 px-6 text-center text-[#285d32]"
      aria-hidden="true"
    >
      <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#2f6b38]">
        Image Placeholder
      </span>
      <code className="rounded-full bg-[#c8eeba] px-3 py-1 text-[11px] font-semibold text-[#20502c]">
        {info.fileName}
      </code>
      <p className="max-w-[220px] text-[11px] leading-relaxed text-[#35663b]">
        Drop the asset at <span className="font-medium">{info.location}</span> and set
        <span className="font-medium"> imageUrl=&quot;{info.publicPath}&quot;</span> when ready.
      </p>
    </div>
  )
}

export default BentoCard
