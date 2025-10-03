import { Link } from 'react-router-dom'
import IllustrationSlot from '../components/IllustrationSlot.jsx'

const industries = [
  {
    name: 'Oil & Gas',
    description:
      'Upstream, midstream, and downstream operators trust TEC for hazardous area certified instrumentation, isolation systems, and shutdown spares.',
    stats: ['IECEx & ATEX compliant', 'Turnaround logistics', 'Control room retrofits'],
  },
  {
    name: 'Petrochemicals',
    description:
      'Sourcing flameproof junction boxes, analyzers, high-integrity cable trays, and SIL-graded safety systems for complex process units.',
    stats: ['Explosion-proof assemblies', 'Feed & tank farms', 'Analyzer shelters'],
  },
  {
    name: 'Power & Utilities',
    description:
      'Grid operators receive redundant protection relays, earthing systems, switchgear components, and GIS accessories under single-window supply.',
    stats: ['GIS rated to 765 kV', 'Digital substations', 'Maintenance kits'],
  },
  {
    name: 'Manufacturing & OEMs',
    description:
      'Brownfield automation, safety relays, and panel build kits delivered with documentation packs to keep your assembly lines compliant.',
    stats: ['24-hour spares desk', 'Panel build kitting', 'Vendor-managed inventory'],
  },
]

function Industries() {
  return (
    <main className="bg-[#07080C] text-[#F5F6FA]">
      <section className="relative -mt-[76px] overflow-hidden border-b border-[#14151E] bg-[linear-gradient(170deg,#161922_0%,#07080e_100%)] pt-[120px] sm:pt-[132px] lg:pt-[144px]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-10 px-5 pb-16 md:px-10 lg:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Industries We Serve</p>
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-snug text-[#F5F6FA] sm:text-5xl">
                Field-tested, compliance-ready procurement partner.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#C0C3CE]">
                We bring niche sourcing and documentation workflows that withstand regulatory scrutiny across energy, utility, and manufacturing projects.
              </p>
              <div className="flex flex-wrap gap-3 text-[0.7rem] uppercase tracking-[0.06em] text-[#A8ACBA]">
                <span className="rounded-full border border-[#1F2130] px-4 py-2">HSE-aligned logistics</span>
                <span className="rounded-full border border-[#1F2130] px-4 py-2">Global expediting</span>
                <span className="rounded-full border border-[#1F2130] px-4 py-2">Certified suppliers</span>
              </div>
            </div>
            <div className="space-y-5">
              <IllustrationSlot
                src="/media/industries-hero.png"
                alt="Industries montage"
                hint="Add industries illustration at public/media/industries-hero.png"
                className="flex h-[260px] w-full items-center justify-center rounded-[28px] border border-dashed border-[#3B3E4B] px-6 text-sm"
              />
              <div className="space-y-5 rounded-[28px] border border-[#1F2130] bg-[rgba(14,15,23,0.9)] p-8 shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
                <p className="text-sm text-[#B7BAC5]">
                  "TEC is our go-to for emergency shutdown parts. Their documentation packs are audit-ready and their logistics team understands refinery criticality."
                </p>
                <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Procurement Lead · Integrated Refinery</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#07080C]">
        <div className="mx-auto grid w-full max-w-[1152px] gap-8 px-5 py-16 md:px-10 lg:px-12 md:grid-cols-2">
          {industries.map((industry) => (
            <div key={industry.name} className="flex flex-col gap-4 rounded-[28px] border border-[#14151E] bg-[rgba(10,11,16,0.9)] p-8 shadow-[0_30px_90px_rgba(0,0,0,0.45)]">
              <div>
                <h2 className="text-2xl font-semibold text-[#FFC628]">{industry.name}</h2>
                <p className="mt-2 text-sm text-[#B7BAC5]">{industry.description}</p>
              </div>
              <div className="flex flex-wrap gap-3 text-[0.7rem] uppercase tracking-[0.06em] text-[#A8ACBA]">
                {industry.stats.map((item) => (
                  <span key={item} className="rounded-full border border-[#1F2130] px-4 py-2">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[#14151E] bg-[linear-gradient(160deg,#151722_0%,#08090f_100%)]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col items-center gap-6 px-5 py-14 text-center md:px-10 lg:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Let's Collaborate</p>
          <h3 className="text-3xl font-semibold text-[#FFC628]">Co-engineer your next expansion phase.</h3>
          <p className="max-w-2xl text-sm text-[#B7BAC5]">
            From rapid estimation to vendor-managed inventory models, TEC aligns with your procurement playbooks to guarantee uptime.
          </p>
          <Link
            to="/quote"
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#FFC628] px-5 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#0B0C0F] transition-colors duration-200 hover:bg-[#f1b717]"
          >
            Start a Project Brief
          </Link>
        </div>
      </section>
    </main>
  )
}

export default Industries
