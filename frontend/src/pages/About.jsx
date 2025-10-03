import IllustrationSlot from '../components/IllustrationSlot.jsx'

const milestones = [
  {
    year: '1972',
    detail: 'Founded in Mumbai supplying industrial cables and instrumentation harnesses.',
  },
  {
    year: '1995',
    detail: 'Expanded to tanker earthing systems and hazardous area compliance products.',
  },
  {
    year: '2008',
    detail: 'Established global sourcing offices across Europe and Southeast Asia.',
  },
  {
    year: '2021',
    detail: 'Launched digital procurement desk delivering 24-hour RFQ turnaround.',
  },
]

const leadership = [
  {
    name: 'Nilesh Thakkar',
    role: 'Managing Director',
    focus: 'Operations, supplier partnerships, compliance strategy.',
  },
  {
    name: 'Riya Patel',
    role: 'Head of Procurement',
    focus: 'Vendor development, global logistics, VMI programmes.',
  },
  {
    name: 'Arjun Mehra',
    role: 'Technical Director',
    focus: 'Application engineering, project commissioning, quality assurance.',
  },
]

function About() {
  return (
    <main className="min-h-screen bg-[#07080C] text-[#F5F6FA]">
      <section className="relative -mt-[76px] overflow-hidden border-b border-[#14151E] bg-[linear-gradient(170deg,#171a24_0%,#090a10_100%)] pt-[120px] sm:pt-[132px] lg:pt-[144px]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-10 px-5 pb-16 md:px-10 lg:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">About Us</p>
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-tight text-[#F5F6FA] sm:text-5xl">
                Fifty years of industrial sourcing leadership.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#C0C3CE]">
                Thakkar Engineering Corporation (TEC) partners with plant operators and EPCs to deliver instrumented systems, safety solutions, and electrical equipment with zero compromise on compliance.
              </p>
              <div className="rounded-[28px] border border-[#1F2130] bg-[rgba(14,15,23,0.9)] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.5)]">
                <p className="text-sm text-[#B7BAC5]">
                  "Our team closes the gap between specification and delivery. From documentation to logistics, we coordinate the entire supply chain so shutdowns never overrun."
                </p>
                <p className="mt-3 text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Nilesh Thakkar · Managing Director</p>
              </div>
            </div>
            <div className="space-y-8">
              <IllustrationSlot
                src="/media/about-hero.png"
                alt="About TEC illustration"
                hint="Add about-page illustration at public/media/about-hero.png"
                className="flex h-[280px] w-full items-center justify-center rounded-[28px] border border-dashed border-[#3B3E4B] px-6 text-sm"
              />
              <p className="text-sm text-[#B7BAC5]">
                Today, TEC operates a global procurement desk with multilingual engineers, hazardous area application specialists, and logistics experts who understand project execution demands.
              </p>
              <ul className="grid gap-6 text-sm text-[#B7BAC5]" id="careers">
                <li className="rounded-[24px] border border-[#1F2130] bg-[rgba(11,12,18,0.9)] p-6">
                  <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Careers</p>
                  <p className="mt-2 text-sm text-[#F5F6FA]">Join an agile technical sourcing team.</p>
                  <p className="mt-1 text-xs text-[#8A8FA1]">Write to careers@tec-corp.com</p>
                </li>
                <li className="rounded-[24px] border border-[#1F2130] bg-[rgba(11,12,18,0.9)] p-6" id="leadership">
                  <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Leadership</p>
                  <p className="mt-2 text-sm text-[#F5F6FA]">
                    Cross-functional leaders from automation, instrumentation, and supply chain backgrounds.
                  </p>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#14151E] bg-[#07080C]">
        <div className="mx-auto grid w-full max-w-[1152px] gap-12 px-5 py-16 md:px-10 lg:px-12">
          <h2 className="text-3xl font-semibold text-[#FFC628]">Milestones</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {milestones.map((milestone) => (
              <div key={milestone.year} className="rounded-[24px] border border-[#14151E] bg-[rgba(11,12,17,0.9)] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
                <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">{milestone.year}</p>
                <p className="mt-2 text-sm text-[#B7BAC5]">{milestone.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[linear-gradient(165deg,#151722_0%,#08090f_100%)]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-10 px-5 py-16 md:px-10 lg:px-12">
          <h2 className="text-3xl font-semibold text-[#FFC628]">Leadership</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {leadership.map((leader) => (
              <div key={leader.name} className="space-y-3 rounded-[24px] border border-[#1F2130] bg-[rgba(12,13,19,0.9)] p-6 text-sm text-[#B7BAC5]">
                <p className="text-lg font-semibold text-[#F5F6FA]">{leader.name}</p>
                <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">{leader.role}</p>
                <p>{leader.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default About
