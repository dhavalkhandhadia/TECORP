import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import IllustrationSlot from '../components/IllustrationSlot.jsx'

import { productLines } from '../config/products'

const productGroups = [
  {
    id: 'piping',
    title: 'Electrical piping',
    description: 'Conduits, fittings and supports for industrial cable runs. Share the diameter, material and site requirements for your installation.',
    highlights: ['Conduits', 'Fittings', 'Supports'],
  },
  {
    id: 'cables',
    title: 'Cables & Wiring Assemblies',
    description:
      'Instrumentation, FRLS, armoured, tray, and high-flex cables qualified for refinery, offshore, and industrial automation environments.',
    highlights: ['UL/ATEX certified', 'Cut-to-length programs', 'Multi-core up to 100-pair'],
  },
  {
    id: 'earthing',
    title: 'Earthing & Lightning Management',
    description:
      'Complete tanker bonding kits, static discharge monitors, clamps, and earthing accessories engineered for hazardous zones.',
    highlights: ['NFPA compliant', 'Portable bonding reels', 'Custom interlock panels'],
  },
  {
    id: 'automation',
    title: 'Automation & Control',
    description:
      'PLC I/O modules, SIL-rated safety relays, field transmitters, HMIs, and redundant power systems for brownfield upgrades.',
    highlights: ['Global OEM sourcing', 'Lifecycle support', 'Expedited ship spares'],
  },
  {
    id: 'safety',
    title: 'Lockout/Tagout & Safety',
    description:
      'Padlocks, hasps, shadow boards, confined space kits, and documentation packs enabling zero-energy maintenance procedures.',
    highlights: ['ANSI Z244.1 aligned', 'Custom engraving', 'Visual management aids'],
  },
]

function Products() {
  const [activeGroup, setActiveGroup] = useState(null)

  const { hash } = useLocation()
  useEffect(() => {
    const group = productGroups.find(({ id }) => hash === '#' + id)
    if (group) document.getElementById(group.id)?.scrollIntoView()
  }, [hash])

  const selectedGroup = productGroups.find((group) => group.id === activeGroup) ?? null

  useEffect(() => {
    if (selectedGroup) {
      const previous = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = previous
      }
    }
    document.body.style.overflow = ''
    return undefined
  }, [selectedGroup])

  return (
    <main className="relative bg-[#07080C] text-[#F5F6FA]">
      <section className="relative -mt-[76px]  overflow-hidden border-b border-[#14151E] bg-[radial-gradient(circle_at_top_left,rgba(255,198,40,0.16),transparent_60%),radial-gradient(circle_at_75%_12%,rgba(225,55,48,0.16),transparent_55%),linear-gradient(165deg,#151722_0%,#08090f_100%)] pt-[120px] sm:pt-[132px] lg:pt-[144px]">
        <div className="mx-auto flex min-h-[76vh] w-full max-w-[1152px] flex-col justify-center gap-14 px-5 pb-20 md:px-10 lg:flex-row lg:items-center lg:gap-20 lg:px-12">
          <div className="space-y-6 lg:max-w-[520px]">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Explore Products</p>
            <h1 className="text-4xl font-semibold leading-snug text-[#F5F6FA] sm:text-5xl">
              Best-in-class inventory, compliance-ready documentation.
            </h1>
            <p className="text-base leading-relaxed text-[#C0C3CE]">
              We consolidate niche electrical, instrumentation, and safety parts into single shipments with QA documentation aligned to refinery, petrochemical, and infrastructure requirements.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-[0.7rem] uppercase tracking-[0.06em] text-[#A8ACBA]">
              <span className="rounded-full border border-[#1F2130] px-4 py-2">Global OEM Network</span>
              <span className="rounded-full border border-[#1F2130] px-4 py-2">SIL & ATEX Coverage</span>
              <span className="rounded-full border border-[#1F2130] px-4 py-2">Shutdown Logistics</span>
            </div>
          </div>
          <div className="flex w-full justify-center lg:justify-end">
            <IllustrationSlot
              src="/media/products-hero1.png"
              alt="Products hero illustration"
              className="h-[320px] w-full max-w-[430px]  rounded-[32px] px-6"
              imgClassName="scale-110 lg:scale-[1.8]"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-[#14151E] bg-[#07080C]">
        <div className="mx-auto grid w-full max-w-[1152px] gap-8 px-5 py-16 md:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-12">
          <IllustrationSlot
            src="/media/products-secondary.png"
            alt="Products secondary illustration"
            className="flex h-full items-center justify-center rounded-[32px]  px-6 py-10 text-sm"
          />
          <div className="space-y-4 flex flex-col justify-center rounded-[28px]  p-8 ">
            <h2 className="text-xl font-semibold text-[#FFC628]">Need a consolidated product pack?</h2>
            <p className="text-sm text-[#B7BAC5]">
              Send us your bill of materials for a rapid availability check and region-specific compliance validations.
            </p>
            <Link
              to="/quote"
              className="btn-quote-embossed inline-flex cursor-pointer items-center justify-center rounded-full bg-[#E13730] px-5 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#d6322c]"
            >
              Request Quote
            </Link>
          </div>
        </div>
      </section>

      <LayoutGroup>
        <section className="border-b border-[#14151E] bg-[#07080C]">
          <div className="mx-auto grid w-full max-w-[1152px] gap-10 px-5 py-16 md:px-10 lg:px-12">
            {productGroups.map((group) => (
              <motion.button
                key={group.id}
                id={group.id}
                type="button"
                onClick={() => setActiveGroup(group.id)}
                layoutId={`product-${group.id}`}
                className="grid scroll-mt-24 target:border-[#ffc628] gap-6 rounded-[28px] border border-[#14151E] bg-[rgba(10,11,16,0.9)] px-8 py-10 text-left shadow-[0_28px_90px_rgba(0,0,0,0.45)] transition-transform duration-200 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC628] md:grid-cols-[1fr_auto] md:items-center"
              >
                <motion.div layoutId={`product-${group.id}-text`} className="space-y-3">
                  <motion.h3 layoutId={`product-${group.id}-title`} className="text-2xl font-semibold text-[#FFC628]">
                    {group.title}
                  </motion.h3>
                  <motion.p layoutId={`product-${group.id}-description`} className="text-sm text-[#B7BAC5]">
                    {group.description}
                  </motion.p>
                </motion.div>
                <div className="flex flex-col items-end gap-4 md:pl-10">
                  <motion.div
                    layoutId={`product-${group.id}-badge-group`}
                    className="flex flex-wrap justify-end gap-3 text-[0.7rem] uppercase tracking-[0.06em] text-[#A8ACBA]"
                  >
                    {group.highlights.map((item, index) => (
                      <motion.span
                        key={item}
                        layoutId={`product-${group.id}-highlight-${index}`}
                        className="rounded-full border border-[#1F2130] px-4 py-2"
                      >
                        {item}
                      </motion.span>
                    ))}
                  </motion.div>
                  <motion.div
                    layoutId={`product-${group.id}-media`}
                    className="h-14 w-14 overflow-hidden rounded-full border border-white/10"
                  >
                    <IllustrationSlot
                      src={`/media/${productLines.find(line => line.id === group.id).image}.webp`}
                      alt={`${group.title} avatar`}
                      className="h-full w-full p-2"
                      imgClassName="h-full w-full object-contain"
                    />
                  </motion.div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

      <section className="bg-[linear-gradient(165deg,#151722_0%,#08090f_100%)]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-6 px-5 py-14 md:px-10 lg:px-12">
          <div className="flex flex-col gap-4 text-center">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Partner Benefits</p>
            <h2 className="text-3xl font-semibold text-[#FFC628]">One partner, every control cabinet.</h2>
            <p className="mx-auto max-w-2xl text-sm text-[#B7BAC5]">
              Engineering support for component equivalence, rapid prototyping, and lifecycle planning keeps your brownfield upgrades running without delays.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {['Global fulfilment hubs', 'Factory witness testing', 'Dedicated shutdown teams'].map((item) => (
              <div key={item} className="rounded-[24px] border border-[#1F2130] bg-[rgba(12,13,19,0.85)] p-6 text-center text-sm text-[#B7BAC5]">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

        <AnimatePresence initial={false} mode="wait">
          {selectedGroup ? (
            <motion.div
              key={selectedGroup.id}
              className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(5,6,11,0.78)] px-4 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                layoutId={`product-${selectedGroup.id}`}
                className="relative w-full max-w-[720px] space-y-6 rounded-[32px] border border-[#1F2130] bg-[rgba(11,12,18,0.96)] px-8 py-10 text-left shadow-[0_40px_140px_rgba(0,0,0,0.6)]"
                layout
                transition={{ type: 'spring', duration: 0.48, bounce: 0.14 }}
              >
                <button
                  type="button"
                  onClick={() => setActiveGroup(null)}
                  className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-[#2A2D38] text-lg text-[#8A8FA1] transition-colors duration-200 hover:border-[#FFC628] hover:text-[#FFC628] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC628]/70"
                  aria-label="Close product details"
                >
                  ×
                </button>
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between sm:pr-6">
                  <motion.div layoutId={`product-${selectedGroup.id}-text`} className="space-y-3">
                    <p className="text-[0.7rem] uppercase tracking-[0.08em] text-[#8A8FA1]">Category Insight</p>
                    <motion.h3 layoutId={`product-${selectedGroup.id}-title`} className="text-3xl font-semibold text-[#FFC628]">
                      {selectedGroup.title}
                    </motion.h3>
                    <motion.p layoutId={`product-${selectedGroup.id}-description`} className="text-sm text-[#B7BAC5]">
                      {selectedGroup.description}
                    </motion.p>
                  </motion.div>
                </div>
                <motion.div
                  layoutId={`product-${selectedGroup.id}-media`}
                  className="flex h-[260px] w-full items-center justify-center overflow-hidden rounded-[24px] border border-white/10 bg-[#0E0F16]"
                >
                  <IllustrationSlot
                    src={`/media/${productLines.find(line => line.id === selectedGroup.id).image}.webp`}
                    alt={`${selectedGroup.title} carousel preview`}
                    className="h-full w-full p-2"
                    imgClassName="h-full w-full object-contain"
                  />
                </motion.div>
                <div className="space-y-3">
                  <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Highlights</p>
                  <motion.ul
                    layoutId={`product-${selectedGroup.id}-badge-group`}
                    className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.08em] text-[#C7CBD9]"
                  >
                    {selectedGroup.highlights.map((item, index) => (
                      <motion.li
                        key={item}
                        layoutId={`product-${selectedGroup.id}-highlight-${index}`}
                        className="rounded-full border border-[#2A2D38] px-4 py-2"
                      >
                        {item}
                      </motion.li>
                    ))}
                  </motion.ul>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-[#B7BAC5]">
                  <p>Request tailored pricing, alternates, or compliance packs for this range.</p>
                  <Link
                    to="/quote"
                    className="inline-flex items-center justify-center rounded-full bg-[#E13730] px-5 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#c72f2a]"
                  >
                    Request Quote
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </LayoutGroup>
    </main>
  )
}

export default Products
