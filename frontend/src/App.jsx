import { useState } from 'react'
import { motion } from 'framer-motion'
import './index.css'

const navItems = ['Overview', 'Product Lines', 'Industries', 'Contact']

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

function App() {
  const [activeNav, setActiveNav] = useState(navItems[0])

  return (
    <main className="min-h-screen bg-[#07080C] text-[#F5F6FA]">
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(255,198,40,0.22),transparent_58%),radial-gradient(circle_at_70%_15%,rgba(225,55,48,0.25),transparent_65%),linear-gradient(160deg,#161820_0%,#090A0E_100%)]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-14 px-6 pb-16 pt-6 md:px-10 lg:px-12">
          <header className="flex items-center justify-between gap-6 py-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-32 rounded-md border border-dashed border-[#FFC628]/60" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A8FA1]">
                Thakkar Engineering Corporation
              </span>
            </div>
            <nav className="hidden items-center gap-2 rounded-full border border-[#1F2129] bg-[rgba(9,10,15,0.68)] p-1.5 shadow-[0_14px_30px_rgba(0,0,0,0.35)] md:flex">
              {navItems.map((item) => {
                const isActive = item === activeNav
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setActiveNav(item)}
                    className="relative rounded-full px-4 py-2 text-sm font-medium text-[#CED1DD] transition-colors duration-200 hover:text-white"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-highlight"
                        className="absolute inset-0 rounded-full bg-[#FFC628]"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="relative z-10 text-xs font-semibold uppercase tracking-[0.12em] text-inherit">
                      {item}
                    </span>
                  </button>
                )
              })}
            </nav>
            <button className="cursor-pointer rounded-full border border-[#FFC628] px-6 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFC628] transition-colors duration-200 hover:bg-[rgba(255,198,40,0.08)]">
              Explore Products
            </button>
          </header>

          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="flex flex-col gap-10">
              <div className="space-y-6">
                <h1 className="text-balance bg-gradient-to-r from-[#FFFFFF] via-[#D9DBE2] to-[#6B707C] bg-clip-text text-4xl font-semibold leading-tight text-transparent sm:text-5xl">
                  Sourcing Excellence in Electrical, Electronics & Instrumentation
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-[#B7BAC5]">
                  50+ years of trusted expertise in cables, instrumentation, tanker earthing, safety systems, and precision piping.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button className="cursor-pointer rounded-full bg-[#E13730] px-7 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-white transition-colors duration-200 hover:bg-[#c72f2a]">
                  Get a Quote
                </button>
                <button className="cursor-pointer rounded-full border border-[#FFC628] px-7 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#FFC628] transition-colors duration-200 hover:bg-[rgba(255,198,40,0.08)]">
                  Explore Products
                </button>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.value} className="space-y-1">
                    <p className="text-3xl font-semibold text-[#FFC628]">{stat.value}</p>
                    <p className="text-sm uppercase tracking-[0.08em] text-[#B7BAC5]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="relative flex w-full max-w-[380px] items-center justify-center">
                <div className="absolute inset-0 rounded-[36px] bg-[radial-gradient(circle_at_top,rgba(255,198,40,0.28),transparent_68%)] blur-[70px]" aria-hidden="true" />
                <div className="relative flex w-full flex-col items-center gap-4 rounded-[36px] border border-[#282B35] bg-[rgba(10,11,16,0.92)] px-8 py-12 text-center">
                  <span className="text-xs uppercase tracking-[0.1em] text-[#8A8FA1]">
                    Hero Product Assembly Placeholder
                  </span>
                  <p className="text-sm text-[#B7BAC5]">
                    Drop `hero-industrial-kit.png` (PNG · 1200×1400 · 6:7) here. Composite cables, lockout padlock, controller, and piping asset on transparent background.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-[#08090d] to-[#07080C]" />
      </section>

      <div className="mt-10 bg-[#07080C]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-24 px-6 pb-16 md:px-10 lg:px-12">
          <section className="grid gap-16 lg:grid-cols-[0.65fr_0.35fr]">
            <div className="space-y-14">
              <div className="space-y-8">
                <h2 className="text-2xl font-semibold">Our Product Lines</h2>
                <ul className="space-y-6 text-sm text-[#B7BAC5]">
                  {productLines.map((line) => (
                    <li key={line.title} className="grid gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FFC628] text-sm font-semibold text-[#FFC628]">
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
                <h2 className="text-2xl font-semibold">Frequently Asked Questions</h2>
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

            <div className="space-y-12">
              <div className="flex flex-col items-center gap-6 rounded-[36px] bg-[linear-gradient(160deg,#14161d_0%,#090a0f_100%)] px-8 py-10 text-center shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                <span className="text-xs uppercase tracking-[0.1em] text-[#8A8FA1]">Circuitry Animation Placeholder</span>
                <div className="flex h-[260px] w-[260px] items-center justify-center rounded-full border border-[rgba(255,198,40,0.6)]">
                  <p className="w-44 text-sm text-[#B7BAC5]">
                    Embed `circuit-core-video.mp4` (MP4 · 1080×1080 · 1:1). Use glow lines orbiting a circuit icon.
                  </p>
                </div>
                <p className="text-sm text-[#B7BAC5]">
                  Surround animation with icon ring (machinery, tanker, factory, grid) matching the reference layout.
                </p>
              </div>
              <div className="space-y-6 rounded-[32px] bg-[linear-gradient(150deg,#1d1f27_0%,#101117_100%)] px-10 py-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                <h3 className="text-xl font-semibold text-[#FFC628]">Reliable Components Across Every Industry</h3>
                <p className="text-sm text-[#B7BAC5]">Why TEC?</p>
                <ul className="list-disc space-y-2 pl-6 text-sm text-[#B7BAC5]">
                  {whyItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-6 rounded-[32px] bg-[#FFC628] px-8 py-10 text-left text-[#0B0C0F] shadow-[0_0_60px_rgba(255,198,40,0.45)]">
                <h3 className="text-2xl font-semibold">
                  Build Smarter with the Partner Industries Trust
                </h3>
                <p className="text-sm text-[#3D3002]">Industrial sourcing simplified</p>
                <button className="cursor-pointer w-full rounded-full bg-[#0B0C0F] px-8 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#FFC628] transition-colors duration-200 hover:bg-[#14161d]">
                  Request a Quote Now
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

export default App
