import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import IllustrationSlot from '../components/IllustrationSlot.jsx'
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
      x: 0,
      scale: 0.94,
      rotate: 0,
      zIndex: 4,
    },
    visible: {
      opacity: 1,
      x: -120,
      scale: 1,
      rotate: -4,
      zIndex: 8,
      transition: heroSideTransition,
    },
  },
  right: {
    hidden: {
      opacity: 0,
      x: 0,
      scale: 0.94,
      rotate: 0,
      zIndex: 4,
    },
    visible: {
      opacity: 1,
      x: 120,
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

const faqs = [
  {
    question: 'What products do you specialize in?',
    answer:
      'TEC supplies cables, instrument earthing, tanker earthing, lockout tagout safety products, piping systems, and niche imported items.',
  },
  {
    question: 'Can you supply imported niche components?',
    answer:
      'Yes. We handle compliance-heavy imports, hazardous area certifications, and emergency replenishment for mission-critical components.',
  },
  {
    question: 'Which industries rely on TEC?',
    answer:
      'Oil & gas, petrochemicals, infrastructure, utilities, manufacturing, and process industries across global operations.',
  },
  {
    question: 'How fast can you deliver?',
    answer:
      'Commercial responses within 24 hours, expedited shipping routes, and shutdown-ready logistics playbooks.',
  },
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

function Home() {
  const navigate = useNavigate()
  const { stage: revealStage } = useInitialHomeReveal(true)

  const heroBackground = {
    background:
      'radial-gradient(circle at 12% 18%, rgba(255,198,40,0.35), transparent 52%), radial-gradient(circle at 72% 12%, rgba(225,55,48,0.32), transparent 60%), linear-gradient(175deg, #0B0D16 0%, #04050B 100%)',
  }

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
      <section className="relative -mt-[75px] overflow-hidden pt-[120px] sm:pt-[132px] lg:pt-[144px]" style={heroBackground}>
        <div className="mx-auto flex w-full max-w-[1152px] flex-col items-center gap-12 px-5 pb-16 text-center md:px-10 lg:px-12">
          <div className="flex flex-col items-center gap-8">
            <div className="flex flex-col items-center gap-5">
              <motion.button
                type="button"
                onClick={() => navigate('/resources')}
                variants={heroBadgeVariants}
                initial="hidden"
                animate={revealStage >= 2 ? 'visible' : 'hidden'}
                className="group scale-[0.9] flex -translate-y-6 -mb-3 hover:cursor-pointer  items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.35)] transition-colors duration-200 hover:border-[#FFC628]/60 hover:bg-white/10 hover:text-white sm:-translate-y-3 lg:-translate-y-6"
              >
                <span className="text-sm font-medium text-gray-200">Import compliance playbook</span>
                <span className="text-base bottom-1 text-[#FFC628] transition-transform duration-200 group-hover:translate-x-0.5">→</span>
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

          <div className="-mt-10 flex w-full items-end justify-center">
            <div
              ref={heroRef}
              className="relative flex w-full max-w-[540px] items-center justify-center pt-20 md:max-w-[620px] md:pt-10"
            >
              <motion.div
                variants={heroSideVariants.left}
                initial="hidden"
                animate={heroShouldAnimate && revealStage >= 5 && heroInView ? 'visible' : 'hidden'}
                className="absolute bottom-6 left-1/2 flex -translate-x-1/2 transform-gpu origin-bottom rounded-[18px] border border-[rgba(255,198,40,0.22)] bg-[#0C0D12]/80 px-3 py-5 shadow-[0_18px_60px_rgba(0,0,0,0.45)] sm:bottom-10 sm:px-4 sm:py-6 md:bottom-12 md:px-4 md:py-6 lg:shadow-[0_22px_70px_rgba(0,0,0,0.45)]"
              >
                <IllustrationSlot
                  src="/media/home-hero-left.png"
                  fallbackSrc={heroFallback}
                  alt="Supporting product montage left"
                  hint="Add supporting hero image at public/media/home-hero-left.png"
                  className="flex h-[120px] w-[200px] items-center justify-center sm:h-[185px] sm:w-[290px] md:h-[210px] md:w-[340px] lg:h-[240px] lg:w-[380px]"
                  imgClassName="rounded-[16px] object-cover opacity-90"
                />
              </motion.div>

              <motion.div
                className="relative z-30 mx-auto flex transform-gpu rounded-[24px] border border-[rgba(255,198,40,0.45)] bg-[#101117] px-5 py-6 shadow-[0_32px_120px_rgba(0,0,0,0.6)] sm:px-6 sm:py-7 lg:px-7 lg:py-8"
                variants={heroPrimaryImageVariants}
                initial="hidden"
                animate={heroShouldAnimate && revealStage >= 4 ? 'visible' : 'hidden'}
              >
                <IllustrationSlot
                  src="/media/home-hero.png"
                  fallbackSrc={heroFallback}
                  alt="TEC hero montage"
                  hint="Add hero artwork at public/media/home-hero.png"
                  className="flex h-[140px] w-[200px] items-center justify-center sm:h-[280px] sm:w-[360px] md:h-[300px] md:w-[420px] lg:h-[340px] lg:w-[520px]"
                  imgClassName="rounded-[22px] scale-[1.25] object-cover"
                />
              </motion.div>

              <motion.div
                variants={heroSideVariants.right}
                initial="hidden"
                animate={heroShouldAnimate && revealStage >= 5 && heroInView ? 'visible' : 'hidden'}
                className="absolute bottom-6 left-1/2 flex -translate-x-1/2 transform-gpu origin-bottom rounded-[18px] border border-[rgba(255,198,40,0.22)] bg-[#0C0D12]/80 px-3 py-5 shadow-[0_18px_60px_rgba(0,0,0,0.45)] sm:bottom-10 sm:px-4 sm:py-6 md:bottom-12 md:px-4 md:py-6 lg:shadow-[0_22px_70px_rgba(0,0,0,0.45)]"
              >
                <IllustrationSlot
                  src="/media/home-hero-right.png"
                  fallbackSrc={heroFallback}
                  alt="Supporting product montage right"
                  hint="Add supporting hero image at public/media/home-hero-right.png"
                  className="flex h-[120px] w-[200px] items-center justify-center sm:h-[185px] sm:w-[290px] md:h-[210px] md:w-[340px] lg:h-[240px] lg:w-[380px]"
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
              <MarqueeContent speed={52} gradient={false} className="flex items-center gap-5 px-6 sm:gap-7 sm:px-8">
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
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-24 px-5 pb-16 pt-8 md:px-10 lg:px-12">
          <section className="grid gap-16 lg:grid-cols-[minmax(320px,0.4fr)_minmax(0,0.6fr)] lg:items-start lg:justify-items-center lg:gap-20">
            <div className="order-2 space-y-12 lg:order-1 lg:sticky lg:top-28 lg:self-start lg:justify-self-center">
              <div className="space-y-6 rounded-[32px] bg-[linear-gradient(150deg,#1d1f27_0%,#101117_100%)] px-10 py-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                <h3 className="text-xl font-semibold text-[#FFC628]">Reliable Components Across Every Industry</h3>
                <p className="text-sm text-[#B7BAC5]">Why TEC?</p>
                <ul className="list-disc space-y-2 pl-6 text-sm text-[#B7BAC5]">
                  {whyItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col items-center gap-6 text-center">
                <span className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Circuitry Core Illustration</span>
                <IllustrationSlot
                  src="/media/home-circuit.svg"
                  alt="Circuit core illustration"
                  hint="Add circuit illustration at public/media/home-circuit.svg"
                  className="flex h-[300px] w-[300px] items-center justify-center rounded-full border border-[rgba(255,198,40,0.5)] bg-[radial-gradient(circle_at_50%_38%,rgba(255,198,40,0.16),rgba(7,8,12,0.92))] p-3 shadow-[0_28px_90px_rgba(0,0,0,0.55)]"
                  imgClassName="rounded-full scale-[1.2]"
                  objectFit="cover"
                />
                <p className="text-sm text-[#B7BAC5]">
                  Glow lines orbit the circuit core, spotlighting our instrumentation, tanker earthing, factory and grid support services.
                </p>
              </div>
              <div className="space-y-6 rounded-[32px] bg-[#FFC628] px-8 py-10 text-left text-[#0B0C0F] shadow-[0_0_60px_rgba(255,198,40,0.45)]">
                <h3 className="text-2xl font-semibold">
                  Build Smarter with the Partner Industries Trust
                </h3>
                <p className="text-sm text-[#3D3002]">Industrial sourcing simplified</p>
                <button
                  className="cursor-pointer w-full rounded-full bg-[#0B0C0F] px-8 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#FFC628] transition-colors duration-200 hover:bg-[#14161d]"
                  onClick={() => navigate('/quote')}
                >
                  Request a Quote Now
                </button>
              </div>
            </div>

            <div className="order-1 w-full space-y-14 lg:order-2 lg:max-w-[640px] lg:justify-self-center">
              <div className="space-y-8">
                <h2 className="text-2xl font-semibold text-[#F5F6FA]">Our Product Lines</h2>
                <ul className="space-y-6 text-sm text-[#B7BAC5]">
                  {productLines.map((line) => (
                    <li key={line.title} className="grid gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FFC628]/80 text-sm font-semibold text-[#FFC628]">
                          C
                        </span>
                        <p className="text-base font-semibold text-[#F5F6FA]">{line.title}</p>
                      </div>
                      <p className="pl-10 text-sm leading-relaxed">{line.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[32px] bg-[linear-gradient(140deg,#15171e_0%,#0b0c11_100%)] px-10 py-8 shadow-[0_28px_70px_rgba(0,0,0,0.45)]">
                <blockquote className="space-y-4">
                  <p className="text-lg font-medium text-[#F5F6FA]">
                    “TEC has consistently delivered hard-to-find imported components on-time, helping us avoid costly downtime.”
                  </p>
                  <p className="text-sm text-[#B7BAC5]">Rahul Patel · Plant Operations Manager</p>
                </blockquote>
              </div>
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[#F5F6FA]">Frequently Asked Questions</h2>
                <div className="space-y-5">
                  {faqs.map((faq) => (
                    <div key={faq.question} className="rounded-[28px] bg-[linear-gradient(160deg,#161820_0%,#0c0e13_100%)] px-8 py-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)]">
                      <p className="text-sm font-semibold text-[#F5F6FA]">{faq.question}</p>
                      <p className="mt-2 text-sm text-[#B7BAC5]">{faq.answer}</p>
                    </div>
                  ))}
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
