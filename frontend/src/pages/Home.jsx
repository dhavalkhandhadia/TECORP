import { useNavigate } from 'react-router-dom'
import heroKit from '../assets/hero-industrial-kit.png'
import circuitCoreVideo from '../assets/circuit-core-video.mp4'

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

function Home() {
  const navigate = useNavigate()

  return (
    <main className="min-h-screen bg-[#07080C] text-[#F5F6FA]">
      <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(255,198,40,0.22),transparent_58%),radial-gradient(circle_at_70%_15%,rgba(225,55,48,0.25),transparent_65%),linear-gradient(160deg,#161820_0%,#090A0E_100%)]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-14 px-5 pb-16 pt-8 md:px-10 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div className="flex flex-col gap-10">
              <div className="space-y-6">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">
                  Thakkar Engineering Corporation
                </p>
                <h1 className="text-balance bg-gradient-to-br from-[#f8fafc] via-[#d7dbe7] to-[#7a8298] bg-clip-text text-4xl font-semibold leading-tight text-transparent drop-shadow-[0_12px_35px_rgba(122,130,152,0.28)] sm:text-5xl">
                  Sourcing Excellence in Electrical, Electronics & Instrumentation
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-[#C0C3CE]">
                  50+ years of trusted expertise in cables, instrumentation, tanker earthing, safety systems, and precision piping.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  className="cursor-pointer rounded-full bg-[#E13730] px-7 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#c72f2a]"
                  onClick={() => navigate('/quote')}
                >
                  Get a Quote
                </button>
                <button
                  className="cursor-pointer rounded-full border border-[#FFC628]/80 px-7 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#FFC628] transition-colors duration-200 hover:bg-[rgba(255,198,40,0.12)]"
                  onClick={() => navigate('/products')}
                >
                  Explore Products
                </button>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.value} className="space-y-1">
                    <p className="text-3xl font-semibold text-[#FFC628]">{stat.value}</p>
                    <p className="text-sm uppercase tracking-[0.05em] text-[#B7BAC5]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="relative flex w-full max-w-[420px] items-center justify-center">
                <div className="absolute inset-0 rounded-[36px] bg-[radial-gradient(circle_at_25%_20%,rgba(255,198,40,0.18),transparent_68%),radial-gradient(circle_at_80%_20%,rgba(225,55,48,0.14),transparent_72%)] blur-[82px]" aria-hidden="true" />
                <div className="relative flex w-full items-center justify-center overflow-hidden rounded-[36px] border border-[#282B35] bg-[rgba(10,11,16,0.92)] px-6 py-10">
                  <img
                    src={heroKit}
                    alt="Industrial sourcing kit"
                    className="h-auto w-full max-w-[320px] drop-shadow-[0_25px_60px_rgba(225,55,48,0.2)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent via-[#08090d] to-[#07080C]" />
      </section>

      <div className="bg-[#07080C]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-24 px-5 pb-16 pt-12 md:px-10 lg:px-12">
          <section className="grid gap-16 lg:grid-cols-[0.65fr_0.35fr]">
            <div className="space-y-14">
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

            <div className="space-y-12">
              <div className="flex flex-col items-center gap-6 rounded-[36px] bg-[linear-gradient(160deg,#14161d_0%,#090a0f_100%)] px-8 py-10 text-center shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                <span className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Circuitry Core Animation</span>
                <div className="relative flex h-[280px] w-[280px] items-center justify-center overflow-hidden rounded-full border border-[rgba(255,198,40,0.5)] bg-[radial-gradient(circle_at_50%_38%,rgba(255,198,40,0.16),rgba(7,8,12,0.92))] p-3 shadow-[0_28px_90px_rgba(0,0,0,0.55)]">
                  <div className="pointer-events-none absolute inset-0 rounded-full border border-[rgba(255,198,40,0.22)] blur-[1px]" aria-hidden="true" />
                  <div className="pointer-events-none absolute inset-5 rounded-full border border-[rgba(225,55,48,0.35)] opacity-70" aria-hidden="true" />
                  <video
                    className="relative z-10 h-full w-full rounded-full bg-[#000000] object-contain object-center shadow-[0_0_45px_rgba(255,198,40,0.25)]"
                    src={circuitCoreVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                    title="TEC circuit core capabilities animation"
                  />
                </div>
                <p className="text-sm text-[#B7BAC5]">
                  Glow lines orbit the circuit core, spotlighting our instrumentation, tanker earthing, factory and grid support services.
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
                <button
                  className="cursor-pointer w-full rounded-full bg-[#0B0C0F] px-8 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#FFC628] transition-colors duration-200 hover:bg-[#14161d]"
                  onClick={() => navigate('/quote')}
                >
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

export default Home
