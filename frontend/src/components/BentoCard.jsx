import { useState } from 'react'
import { motion } from 'framer-motion'
import IllustrationSlot from './IllustrationSlot.jsx'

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
    const lifecyclePlaceholder = {
      fileName: 'LIFECYCLE-TRACEABILITY.jpg',
      location: 'frontend/public/media/LIFECYCLE-TRACEABILITY.jpg',
      publicPath: '/media/LIFECYCLE-TRACEABILITY.jpg',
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
          <IllustrationSlot
            src={lifecyclePlaceholder.publicPath}
            fallbackSrc={lifecyclePlaceholder.publicPath}
            alt="Lifecycle traceability visual"
            hint={`Add lifecycle image at ${lifecyclePlaceholder.location}`}
            className="h-full w-full"
            imgClassName="h-full w-full object-cover"
            objectFit="cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.45),rgba(255,255,255,0)_55%)]" />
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
                <motion.svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#2f5226"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="relative z-[12] h-6 w-6"
                  animate={leafHovered ? { rotate: [-8, 5, -6], y: [-1.5, 1.5, -1.5] } : { rotate: 0, y: 0 }}
                  transition={leafHovered ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.35, ease: 'easeOut' }}
                  aria-hidden="true"
                >
                  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" fill="#c9efb5" fillOpacity="0.9" />
                  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </motion.svg>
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
