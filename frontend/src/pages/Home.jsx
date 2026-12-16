import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import IllustrationSlot from '../components/IllustrationSlot.jsx'
import SourcingGrid from '../components/SourcingGrid.jsx'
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
  const { hash } = useLocation()

  useEffect(() => {
    if (hash === '#sourcing') document.getElementById('sourcing')?.scrollIntoView()
  }, [hash])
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

      <SourcingGrid />
    </main>
  )
}

export default Home
