import { Link } from 'react-router-dom'

const productGroups = [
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
  return (
    <main className="bg-[#07080C] text-[#F5F6FA]">
      <section className="border-b border-[#14151E] bg-[radial-gradient(circle_at_top_left,rgba(255,198,40,0.16),transparent_60%),radial-gradient(circle_at_75%_12%,rgba(225,55,48,0.16),transparent_55%),linear-gradient(165deg,#151722_0%,#08090f_100%)]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-12 px-5 pb-16 pt-14 md:px-10 lg:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Explore Products</p>
          <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-end lg:gap-16">
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-snug text-[#F5F6FA] sm:text-5xl">
                Best-in-class inventory, compliance-ready documentation.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#C0C3CE]">
                We consolidate niche electrical, instrumentation, and safety parts into single shipments with QA documentation aligned to refinery, petrochemical, and infrastructure requirements.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[0.7rem] uppercase tracking-[0.06em] text-[#A8ACBA]">
                <span className="rounded-full border border-[#1F2130] px-4 py-2">Global OEM Network</span>
                <span className="rounded-full border border-[#1F2130] px-4 py-2">SIL & ATEX Coverage</span>
                <span className="rounded-full border border-[#1F2130] px-4 py-2">Shutdown Logistics</span>
              </div>
            </div>
            <div className="space-y-4 rounded-[28px] border border-[#1F2130] bg-[rgba(14,15,23,0.9)] p-8 shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
              <h2 className="text-xl font-semibold text-[#FFC628]">Need a consolidated product pack?</h2>
              <p className="text-sm text-[#B7BAC5]">
                Send us your bill of materials for a rapid availability check and region-specific compliance validations.
              </p>
              <Link
                to="/quote"
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#E13730] px-5 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#c72f2a]"
              >
                Request Quote
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#14151E] bg-[#07080C]">
        <div className="mx-auto grid w-full max-w-[1152px] gap-10 px-5 py-16 md:px-10 lg:px-12">
          {productGroups.map((group) => (
            <div
              key={group.id}
              id={group.id}
              className="grid gap-6 rounded-[28px] border border-[#14151E] bg-[rgba(10,11,16,0.9)] px-8 py-10 shadow-[0_28px_90px_rgba(0,0,0,0.45)] md:grid-cols-[1.1fr_0.9fr] md:items-center"
            >
              <div className="space-y-3">
                <h3 className="text-2xl font-semibold text-[#FFC628]">{group.title}</h3>
                <p className="text-sm text-[#B7BAC5]">{group.description}</p>
              </div>
              <div className="flex flex-wrap gap-3 text-[0.7rem] uppercase tracking-[0.06em] text-[#A8ACBA]">
                {group.highlights.map((item) => (
                  <span key={item} className="rounded-full border border-[#1F2130] px-4 py-2">
                    {item}
                  </span>
                ))}
              </div>
            </div>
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
    </main>
  )
}

export default Products
