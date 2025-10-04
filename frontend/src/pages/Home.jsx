import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import IllustrationSlot from '../components/IllustrationSlot.jsx'
import BentoCard from '../components/BentoCard.jsx'
import AppleGlassStepperExact from '../components/AppleGlassStepperExact.jsx'
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from '../components/ui/marquee.jsx'
import heroFallback from '../assets/hero-industrial-kit.png'
import useInitialHomeReveal from '../hooks/useInitialHomeReveal.js'

const heroSideTransition = {
  type: 'spring',
  stiffness: 130,
  damping: 22,
  mass: 0.92,
  bounce: 0.14,
  restDelta: 0.001,
  delay: 0.08,
}

const heroSideVariants = {
  left: {
    hidden: {
      opacity: 0,
      x: 72,
      scale: 0.94,
      rotate: 0,
      zIndex: 4,
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      rotate: -4,
      zIndex: 8,
      transition: heroSideTransition,
    },
  },
  right: {
    hidden: {
      opacity: 0,
      x: -72,
      scale: 0.94,
      rotate: 0,
      zIndex: 4,
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      rotate: 4,
      zIndex: 8,
      transition: heroSideTransition,
    },
  },
}

const heroHeadlineVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.45, ease: 'easeOut' } },
}

const heroBadgeVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.32, ease: 'easeOut' } },
}

const heroSupportingVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.42, ease: 'easeOut' } },
}

const heroCtaVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.48, ease: 'easeOut', delay: 0.08 } },
}

const heroStatsVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.56, ease: 'easeOut' } },
}

const heroPrimaryImageVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.48, ease: 'easeOut' } },
}

const heroMarqueeVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.38, ease: 'easeOut' } },
}

const stats = [
  { value: '750k+', label: 'Parts Supplied' },
  { value: '95%', label: 'On-Time Delivery' },
  { value: '500+', label: 'Import Orders Fulfilled' },
  { value: '50+ Years', label: 'Experience' },
]

const productLines = [
  {
    title: 'Cables',
    body: 'Armoured flexible earthing, screened, instrumentation cables.',
  },
  {
    title: 'Tanker Earthing Systems',
    body: 'Farming relays, clamps, bonding, grounding monitors.',
  },
  {
    title: 'Precision Electrical Piping',
    body: 'Conduits, supports, niche imported items.',
  },
  {
    title: 'Lockout Tecout Safety Products',
    body: 'Padlocks, tags, devices for critical lockout procedures.',
  },
  {
    title: 'Instrumentation & Control',
    body: 'Controllers, transmitters, industrial sensors, SIL-rated equipment.',
  },
]

const whyItems = [
  'Global sourcing of add / niche parts',
  'Project pricing, transparent costing',
  'Rapid delivery timelines',
  'Specialized procurement partner',
  'How quickly can you deliver?',
  'Which industries do you serve?',
]

const marqueeImages = [
  {
    src: '/media/marquee-cables.png',
    alt: 'Armoured cables bundle',
    hint: 'Add marquee image at public/media/marquee-cables.png',
    frameClassName: '-ml-5',
    imageClassName:'scale-[1.5]',
  },
  {
    src: '/media/marquee-instrumentation.png',
    alt: 'Instrumentation control panel',
    hint: 'Add marquee image at public/media/marquee-instrumentation.png',
    frameClassName: '',
    imageClassName: 'scale-[1.5]',
  },
  {
    src: '/media/marquee-earthing1.png',
    alt: 'Tanker earthing clamp setup',
    hint: 'Add marquee image at public/media/marquee-earthing.png',
    frameClassName: 'scale-[2]',
    imageClassName: '',
  },
  {
    src: '/media/marquee-safety.png',
    alt: 'Lockout tagout safety devices',
    hint: 'Add marquee image at public/media/marquee-safety.png',
    frameClassName: '',
    imageClassName:'scale-[1.5]',
  },
  {
    src: '/media/marquee-piping.png',
    alt: 'Precision electrical piping components',
    hint: 'Add marquee image at public/media/marquee-piping.png',
    frameClassName: '',
    imageClassName:'scale-[1.5]',
  },
  {
    src: '/media/marquee-sourcing.png',
    alt: 'Global sourcing logistics collage',
    hint: 'Add marquee image at public/media/marquee-sourcing.png',
    frameClassName: 'scale-[1.5]',
    imageClassName: '',
  },
]

const marqueeSequence = [...marqueeImages, ...marqueeImages]

const badgeBackgrounds = [
  'linear-gradient(150deg,#9F1D18,#E13730)',
  'linear-gradient(150deg,#C02B1C,#F04E2A)',
  'linear-gradient(150deg,#D9481F,#F76C2F)',
  'linear-gradient(150deg,#F79336,#FFC248)',
  'linear-gradient(150deg,#FFD95A,#FFEFA1)',
]

const badgeIconBaseProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: '#0B0C0F',
  strokeWidth: 2.1,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const productLineIcons = {
  Cables: (props) => (
    <svg {...badgeIconBaseProps} {...props}>
      <path d="M5 7c3.2 0 3.2 10 6.4 10" />
      <path d="M12 7c3.2 0 3.2 10 6.4 10" />
      <path d="M4 5h3" />
      <path d="M17 19h3" />
      <circle cx="4" cy="5" r="1.4" fill="#0B0C0F" stroke="none" />
      <circle cx="20" cy="19" r="1.4" fill="#0B0C0F" stroke="none" />
    </svg>
  ),
  'Tanker Earthing Systems': (props) => (
    <svg {...badgeIconBaseProps} {...props}>
      <path d="M7 15h10" />
      <path d="M12 9v6" />
      <path d="M9 9l3-4 3 4" />
      <path d="M6 17h12" />
      <path d="M8 19h8" />
    </svg>
  ),
  'Precision Electrical Piping': (props) => (
    <svg {...badgeIconBaseProps} {...props}>
      <rect x="5" y="6" width="14" height="4" rx="1.4" />
      <rect x="5" y="14" width="14" height="4" rx="1.4" />
      <path d="M7 10v4" />
      <path d="M17 10v4" />
    </svg>
  ),
  'Lockout Tecout Safety Products': (props) => (
    <svg {...badgeIconBaseProps} {...props}>
      <rect x="7" y="11" width="10" height="8" rx="2" />
      <path d="M9 11V9a3 3 0 0 1 6 0v2" />
      <path d="M12 14v2" />
      <circle cx="12" cy="16" r="0.6" fill="#0B0C0F" stroke="none" />
    </svg>
  ),
  'Instrumentation & Control': (props) => (
    <svg {...badgeIconBaseProps} {...props}>
      <circle cx="12" cy="13" r="6" />
      <path d="M12 7V5" />
      <path d="M9 4h6" />
      <path d="M12 13l3-2" />
      <circle cx="12" cy="13" r="0.6" fill="#0B0C0F" stroke="none" />
    </svg>
  ),
  default: (props) => (
    <svg {...badgeIconBaseProps} {...props}>
      <circle cx="12" cy="12" r="6" />
      <path d="M12 9v3l2 2" />
    </svg>
  ),
}

const planningTimeline = [
  {
    title: 'Specification Pack',
    detail: 'Upload BOM, datasheets, hazardous ratings, and layout drawings.',
    status: 'Stage 01',
  },
  {
    title: 'Compliance Sweep',
    detail: 'TEC engineers map ATEX / IECEx / SIL requirements and certifications.',
    status: 'Stage 02',
  },
  {
    title: 'Logistics Orchestration',
    detail: 'Route design, QA checkpoints, customs paperwork, site handover.',
    status: 'Stage 03',
  },
]

const responseHighlights = [
  { value: '12h', label: 'Commercial response SLA' },
  { value: '48h', label: 'Critical spares mobilised' },
  { value: '98%', label: 'QA documentation accuracy' },
]

const quickActionLinks = [
  {
    label: 'Compliance clinic',
    accent: 'ATEX · IECEx · SIL support on demand',
    to: '/quote',
  },
  {
    label: 'Shutdown playbook',
    accent: 'Expedited sparing templates in 48h',
    to: '/products',
  },
]

function Home() {
  const navigate = useNavigate()
  const { stage: revealStage } = useInitialHomeReveal(true)

  const heroHeadingLines = [
    {
      text: 'Sourcing Excellence',
      gradient:
        'linear-gradient(92deg, rgba(188,192,204,0.96) 0%, rgba(236,238,244,0.98) 48%, rgba(182,186,198,0.95) 100%)',
    },
    {
      text: 'in Electrical, Electronics',
      gradient:
        'linear-gradient(92deg, rgba(194,198,210,0.96) 0%, rgba(240,242,248,0.98) 50%, rgba(188,192,204,0.95) 100%)',
    },
    {
      text: '& Instrumentation',
      gradient:
        'linear-gradient(92deg, rgba(186,190,202,0.96) 0%, rgba(234,236,244,0.98) 49%, rgba(180,184,198,0.95) 100%)',
    },
  ]

  const heroRef = useRef(null)
  const heroInView = useInView(heroRef, { once: true, amount: 0.55 })
  const [heroShouldAnimate, setHeroShouldAnimate] = useState(false)

  useEffect(() => {
    if (heroShouldAnimate || revealStage < 4) return

    const delay = heroInView ? 140 : 0
    const timeoutId = setTimeout(() => {
      setHeroShouldAnimate(true)
    }, delay)

    return () => clearTimeout(timeoutId)
  }, [heroInView, heroShouldAnimate, revealStage])

  return (
    <main className="min-h-screen bg-[#07080C] text-[#F5F6FA]">
      <section className="home-hero-background relative -mt-[75px] overflow-hidden pt-[120px] sm:pt-[132px] lg:pt-[144px]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col items-center gap-12 px-5 pb-16 text-center md:px-10 lg:px-12">
          <div className="flex -mb-6 md:-mb-0 flex-col items-center gap-8">
            <div className="flex flex-col items-center gap-5">
              <motion.button
                type="button"
                onClick={() => navigate('/resources')}
                variants={heroBadgeVariants}
                initial="hidden"
                animate={revealStage >= 2 ? 'visible' : 'hidden'}
                className="group scale-[0.9] flex -translate-y-6 -mb-3 hover:cursor-pointer  items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.35)] transition-colors duration-200 hover:border-[#FFC628]/60 hover:bg-white/10 hover:text-white sm:-translate-y-3 lg:-translate-y-6"
                style={{ textShadow: '0 1px 4px rgba(0, 0, 0, 0.35)' }}
              >
                <span className="text-sm font-medium text-gray-200">Import compliance playbook</span>
                <span className="text-base bottom-1 scale-[1.2] text-[#FFC628] transition-transform duration-200 group-hover:translate-x-0.5">→</span>
              </motion.button>
              <div className="space-y-6 text-center">
                <motion.h1
                  className="mx-auto max-w-4xl text-center text-[2.05rem] font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl xl:text-6xl/none __className_bb4e88"
                  variants={heroHeadlineVariants}
                  initial="hidden"
                  animate={revealStage >= 1 ? 'visible' : 'hidden'}
                >
                  {heroHeadingLines.map((line) => (
                    <span
                      key={line.text}
                      className="block bg-clip-text text-transparent"
                      style={{ backgroundImage: line.gradient }}
                    >
                      {line.text}
                    </span>
                  ))}
                </motion.h1>
                <motion.p
                  className="mx-auto max-w-2xl text-base leading-relaxed text-[#C0C3CE]"
                  variants={heroSupportingVariants}
                  initial="hidden"
                  animate={revealStage >= 2 ? 'visible' : 'hidden'}
                >
                  50+ years of trusted expertise in cables, instrumentation, tanker earthing, safety systems, and precision piping.
                </motion.p>
              </div>
            </div>
            <motion.div
              className="flex w-full flex-nowrap items-center justify-center gap-3 sm:gap-4"
              variants={heroCtaVariants}
              initial="hidden"
              animate={revealStage >= 2 ? 'visible' : 'hidden'}
            >
              <button
                className="btn-quote-embossed cursor-pointer rounded-full bg-[#E13730] px-5 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#d6322c] sm:px-7 sm:text-sm"
                onClick={() => navigate('/quote')}
              >
                Get a Quote
              </button>
              <button
                className="cursor-pointer rounded-full px-5 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.06em] text-[#FFC628] transition-colors duration-200 hover:bg-white/5 hover:text-[#FFD65C] sm:px-7 sm:text-sm"
                onClick={() => navigate('/products')}
              >
                Explore Products
              </button>
            </motion.div>
            <motion.div
              className="grid w-full max-w-4xl gap-6 text-center sm:grid-cols-2 lg:grid-cols-4"
              variants={heroStatsVariants}
              initial="hidden"
              animate={revealStage >= 3 ? 'visible' : 'hidden'}
            >
              {stats.map((stat) => (
                <div key={stat.value} className="space-y-1">
                  <p className="text-3xl font-semibold text-[#FFC628]">{stat.value}</p>
                  <p className="text-sm uppercase tracking-[0.05em] text-[#B7BAC5]">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <div className="-mt-8 md:-mt-3 flex w-full items-end justify-center">
            <div
              ref={heroRef}
              className="relative flex w-full max-w-[600px] items-end justify-center gap-2 pt-16 sm:gap-3 md:max-w-[680px] md:pt-10 lg:max-w-[760px] lg:gap-4"
            >
              <motion.div
                variants={heroSideVariants.left}
                initial="hidden"
                animate={heroShouldAnimate && revealStage >= 5 && heroInView ? 'visible' : 'hidden'}
                className="relative z-20 -mr-4 left-10 flex origin-bottom rounded-[18px] border border-[rgba(255,198,40,0.22)] bg-[#0C0D12]/80 px-3 py-5 shadow-[0_18px_60px_rgba(0,0,0,0.45)] sm:-mr-6 sm:px-4 sm:py-6 md:-mr-8 lg:-mr-10 lg:shadow-[0_22px_70px_rgba(0,0,0,0.45)]"
              >
                <IllustrationSlot
                  src="/media/home-hero-left.png"
                  fallbackSrc={heroFallback}
                  alt="Supporting product montage left"
                  hint="Add supporting hero image at public/media/home-hero-left.png"
                  className="flex h-[80px] w-[130px] items-center justify-center sm:h-[175px] sm:w-[270px] md:h-[200px] md:w-[320px] lg:h-[270px] lg:w-[400px]"
                  imgClassName="rounded-[16px] object-cover opacity-90"
                />
              </motion.div>

              <motion.div
                className="relative z-30 mx-auto flex transform-gpu rounded-[24px] border border-[rgba(255,198,40,0.45)] bg-[#101117] px-4 py-5 shadow-[0_32px_120px_rgba(0,0,0,0.6)] sm:px-5 sm:py-7 lg:px-6 lg:py-8"
                variants={heroPrimaryImageVariants}
                initial="hidden"
                animate={heroShouldAnimate && revealStage >= 4 ? 'visible' : 'hidden'}
              >
                <IllustrationSlot
                  src="/media/home-hero.png"
                  fallbackSrc={heroFallback}
                  alt="TEC hero montage"
                  hint="Add hero artwork at public/media/home-hero.png"
                  className="flex h-[90px] w-[135px] items-center justify-center sm:h-[250px] sm:w-[320px] md:h-[280px] md:w-[360px] lg:h-[350px] lg:w-[490px]"
                  imgClassName="rounded-[22px] scale-[1.3] md:scale-[1.2] object-cover"
                />
              </motion.div>

              <motion.div
                variants={heroSideVariants.right}
                initial="hidden"
                animate={heroShouldAnimate && revealStage >= 5 && heroInView ? 'visible' : 'hidden'}
                className="relative z-20 -ml-4 right-10 flex origin-bottom rounded-[18px] border border-[rgba(255,198,40,0.22)] bg-[#0C0D12]/80 px-3 py-5 shadow-[0_18px_60px_rgba(0,0,0,0.45)] sm:-ml-6 sm:px-4 sm:py-6 md:-ml-8 lg:-ml-10 lg:shadow-[0_22px_70px_rgba(0,0,0,0.45)]"
              >
                <IllustrationSlot
                  src="/media/home-hero-right.png"
                  fallbackSrc={heroFallback}
                  alt="Supporting product montage right"
                  hint="Add supporting hero image at public/media/home-hero-right.png"
                  className="flex h-[80px] w-[130px] items-center justify-center sm:h-[175px] sm:w-[270px] md:h-[200px] md:w-[320px] lg:h-[270px] lg:w-[400px]"
                  imgClassName="rounded-[16px] object-cover opacity-90"
                />
              </motion.div>
              
            </div>
          </div>

          <motion.div
            className="w-full"
            variants={heroMarqueeVariants}
            initial="hidden"
            animate={revealStage >= 4 ? 'visible' : 'hidden'}
          >
            <Marquee className="hero-marquee mt-12 w-full py-4 backdrop-blur-sm">
              <MarqueeFade side="left" />
              <MarqueeContent autoFill={false} speed={52} gradient={false} className="flex items-center gap-5 px-6 sm:gap-7 sm:px-8">
                {marqueeSequence.map((item, index) => (
                  <MarqueeItem
                    key={`${item.src}-${index}`}
                    className={`hero-marquee__item group flex flex-shrink-0 items-center justify-center ${item.frameClassName ?? ''}`}
                  >
                    <IllustrationSlot
                      src={item.src}
                      fallbackSrc={heroFallback}
                      alt={item.alt}
                      hint={item.hint}
                      className="flex h-[90px]  min-w-[190px] items-center justify-center overflow-hidden sm:h-[80px] sm:min-w-[200px] lg:h-[80px] lg:min-w-[200px]"
                      imgClassName={`marquee-image  object-contain ${item.imageClassName ?? ''}`}
                      objectFit="contain"
                    />
                  </MarqueeItem>
                ))}
              </MarqueeContent>
              <MarqueeFade side="right" />
            </Marquee>
          </motion.div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent via-[#08090d]/80 to-[#07080C]" />
      </section>

      <div className="bg-[#07080C]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-12 px-5 pb-20 pt-12 md:px-10 lg:px-12">
          <section className="grid auto-rows-[minmax(200px,auto)] gap-6 md:grid-cols-6">
            <div className="col-span-6 md:col-span-4 rounded-[32px] border border-[#1F2130] bg-[linear-gradient(150deg,#101117_0%,#07080C_100%)] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.45)]">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="text-left">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#7C7F8C]">Sourcing Playboard</span>
                  <h3 className="mt-2 text-2xl font-semibold text-[#F5F6FA] md:text-3xl">Plan your next procurement sprint</h3>
                  <p className="mt-3 max-w-xl text-sm text-[#9FA3B4]">
                    Plug in specs, compliance docs, and logistics triggers. We line up suppliers, certifications, and deliveries in one synchronized lane.
                  </p>
                </div>
                <div className="hidden items-center gap-3 rounded-full border border-[#2A2C38] bg-[#0D0F17] px-4 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[#FFC628] lg:inline-flex">
                  <span className="inline-flex h-2 w-2 rounded-full bg-[#FFC628]" />
                  Sprint ready
                </div>
              </div>
              <div className="mt-8 space-y-4">
                {planningTimeline.map((step, index) => (
                  <div
                    key={step.title}
                    className="flex items-center gap-4 rounded-[28px] border border-[#1F2130] bg-[rgba(12,14,20,0.9)] px-5 py-4"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#12141C] text-[0.75rem] font-semibold text-[#FFC628]">
                      {`0${index + 1}`}
                    </span>
                    <div className="flex flex-1 items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[#F5F6FA]">{step.title}</p>
                        <p className="mt-1 text-xs text-[#9297A8]">{step.detail}</p>
                      </div>
                      <span className="rounded-full border border-[#2C2F3B] bg-[#12141B] px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-[#FFC628]">
                        {step.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#1F2130] bg-[#0D0F16] px-4 py-3">
                  <p className="text-[0.68rem] uppercase tracking-[0.1em] text-[#7C7F8C]">Docs in review</p>
                  <div className="mt-3 h-2 rounded-full bg-white/5">
                    <span className="block h-full w-[78%] rounded-full bg-[#FFC628]" />
                  </div>
                </div>
                <div className="rounded-2xl border border-[#1F2130] bg-[#0D0F16] px-4 py-3">
                  <p className="text-[0.68rem] uppercase tracking-[0.1em] text-[#7C7F8C]">Vetted suppliers</p>
                  <div className="mt-4 flex h-7 items-center gap-2">
                    <span className="h-1.5 w-full rounded-full bg-white/5">
                      <span className="block h-full w-[92%] rounded-full bg-[#F79336]" />
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#1F2130] bg-[#0D0F16] px-4 py-3">
                  <p className="text-[0.68rem] uppercase tracking-[0.1em] text-[#7C7F8C]">Logistics ready</p>
                  <div className="mt-4 flex items-center gap-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-[#FFC628]" />
                    <span className="text-xs text-[#9297A8]">Route draft shared</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-span-6 md:col-span-2 flex h-full flex-col justify-between rounded-[32px] border border-white/10 bg-[rgba(11,12,18,0.92)] p-6 shadow-[0_24px_72px_rgba(0,0,0,0.5)]">
              <div>
                <span className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#8A8FA1]">Ops Pulse</span>
                <h4 className="mt-2 text-xl font-semibold text-[#F5F6FA]">Always-on response desk</h4>
                <p className="mt-3 text-sm text-[#B7BAC5]">Monitor lead times and trigger escalation playbooks before downtime hits.</p>
                <div className="mt-6 space-y-3">
                  {responseHighlights.map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-2xl border border-white/10 bg-[rgba(15,16,24,0.92)] px-4 py-3">
                      <span className="text-lg font-semibold text-[#FFC628]">{item.value}</span>
                      <p className="max-w-[140px] text-right text-xs text-[#B7BAC5]">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {quickActionLinks.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => navigate(action.to)}
                    className="group flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[rgba(255,255,255,0.04)] px-4 py-3 text-left transition-colors duration-200 hover:border-[#FFC628]/50 hover:bg-[rgba(255,198,40,0.08)]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F5F6FA]">{action.label}</p>
                      <p className="text-xs text-[#B7BAC5]">{action.accent}</p>
                    </div>
                    <span className="text-lg text-[#FFC628] transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </button>
                ))}
              </div>
              <ul className="mt-5 space-y-2 text-xs text-[#B7BAC5]">
                {whyItems.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="inline-flex h-1.5 w-1.5 rounded-full bg-[#FFC628]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-6 md:col-span-3 flex h-full flex-col rounded-[32px] border border-white/10 bg-[rgba(11,12,18,0.92)] p-7 shadow-[0_26px_78px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#8A8FA1]">Product Stacks</span>
                  <h4 className="mt-2 text-xl font-semibold text-[#F5F6FA]">Build the kit you need</h4>
                  <p className="mt-3 text-sm text-[#B7BAC5]">Mix cables, instrumentation, safety, and piping into one delivery.</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/products')}
                  className="hidden rounded-full border border-[#FFC628]/40 bg-[rgba(255,198,40,0.1)] px-4 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#FFDB7A] shadow-[0_10px_24px_rgba(255,198,40,0.18),inset_0_1px_2px_rgba(255,255,255,0.12)] transition-colors duration-200 hover:border-[#FFC628]/60 hover:bg-[rgba(255,198,40,0.16)] hover:text-[#FFE7A4] sm:inline-flex"
                  style={{ textShadow: '0 1px 8px rgba(0, 0, 0, 0.45)' }}
                >
                  Catalog
                </button>
              </div>
              <div className="mt-6 flex-1 space-y-4">
                {productLines.map((line, index) => {
                  const Icon = productLineIcons[line.title] ?? productLineIcons.default
                  return (
                    <div
                      key={line.title}
                      className="flex items-start gap-4 rounded-[26px] border border-white/10 bg-[rgba(14,15,22,0.9)] px-4 py-4 transition duration-200 hover:border-[#FFC628]/40 hover:bg-[rgba(20,21,30,0.92)]"
                    >
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 shadow-[0_18px_42px_rgba(0,0,0,0.4)]"
                        style={{ background: badgeBackgrounds[index % badgeBackgrounds.length] }}
                      >
                        <Icon />
                      </span>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[#F5F6FA]">{line.title}</p>
                        <p className="text-xs leading-relaxed text-[#B7BAC5]">{line.body}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
              <button
                type="button"
                onClick={() => navigate('/quote')}
                className="btn-quote-secondary mt-6 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.08em] transition-colors duration-200"
              >
                Assemble a project brief
              </button>
            </div>
            <div className="col-span-6 md:col-span-3 flex h-full flex-col gap-4">
              <BentoCard
                className="flex-1 basis-0"
                imageRatio={0.35}
                variant="standard"
                title="Interactive Compliance Desk"
                description="Plan shutdown playbooks, attach spec sheets, and preview compliance gaps before you release the RFQ."
                imageUrl="/media/home-hero.png"
                href="/industries"
                onSettingsClick={() => navigate('/quote')}
              />
              <BentoCard
                className="flex-1 basis-0"
                imageRatio={0.68}
                variant="sustainable"
                title="Lifecycle Traceability"
                description="Track vendor approvals, certificates, and site inspections with one tap handoffs to your QA team."
                href="/quote"
                onSettingsClick={() => navigate('/products')}
              />
              <div className="flex-1 basis-0">
                <AppleGlassStepperExact className="w-full" />
              </div>
            </div>
            <div className="col-span-6 overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(160deg,rgba(33,20,10,0.85),rgba(8,9,13,0.94))] p-8 shadow-[0_36px_110px_rgba(0,0,0,0.6)]">
              <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                <div className="text-left">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#8A8FA1]">Next Project</span>
                  <h4 className="mt-2 text-3xl font-semibold text-[#F5F6FA]">Co-engineer your next expansion phase</h4>
                  <p className="mt-4 max-w-xl text-sm text-[#B7BAC5]">
                    Drop in your timelines and instrumentation wish-list. We align sourcing, certification, and last-mile delivery before your window closes.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('/quote')}
                      className="inline-flex items-center justify-center rounded-full bg-[#FFC628] px-6 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-[#0B0C0F] transition-colors duration-200 hover:bg-[#f1b717]"
                    >
                      Start a project brief
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/products')}
                      className="inline-flex items-center justify-center rounded-full border border-[#FFC628]/50 bg-[rgba(255,198,40,0.1)] px-6 py-3 text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-[#FFDB7A] shadow-[0_12px_28px_rgba(255,198,40,0.2),inset_0_1px_2px_rgba(255,255,255,0.12)] transition-colors duration-200 hover:border-[#FFC628]/70 hover:bg-[rgba(255,198,40,0.16)] hover:text-[#FFE7A4]"
                      style={{ textShadow: '0 1px 8px rgba(0, 0, 0, 0.45)' }}
                    >
                      Talk to a specialist
                    </button>
                  </div>
                </div>
                <div className="relative flex items-center justify-center">
                  <div className="relative w-full max-w-[320px] rounded-[30px] border border-dashed border-[#FFC628]/40 bg-[rgba(10,11,16,0.65)] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
                    <div className="space-y-4">
                      <div className="h-4 w-3/5 rounded-full bg-[#FFC628]/40" />
                      <div className="h-3 w-2/3 rounded-full bg-white/10" />
                      <div className="space-y-3">
                        <div className="h-3 rounded-full bg-white/10" />
                        <div className="h-3 rounded-full bg-white/10" />
                        <div className="h-3 rounded-full bg-white/10" />
                      </div>
                      <div className="mt-6 flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#FFC628]/50 bg-[#11131B] text-sm font-semibold text-[#FFC628]">TEC</span>
                        <div className="flex-1 space-y-2">
                          <div className="h-3 rounded-full bg-white/10" />
                          <div className="h-3 w-1/2 rounded-full bg-white/10" />
                        </div>
                      </div>
                      <div className="pt-4">
                        <div className="h-24 rounded-2xl border border-white/10 bg-[rgba(255,255,255,0.02)]">
                          <div className="h-full animate-pulse rounded-2xl bg-gradient-to-tr from-[#FFC628]/20 via-transparent to-transparent" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default Home
