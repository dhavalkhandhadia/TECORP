import IllustrationSlot from '../components/IllustrationSlot.jsx'

const resources = {
  caseStudies: [
    {
      title: 'Brownfield Refinery Upgrade',
      result: 'Delivered 1,200+ line items with ATEX documentation inside 4 weeks, avoiding shutdown delays.',
    },
    {
      title: 'Metro Rail Earthing Overhaul',
      result: 'Re-engineered bonding solutions with SIL verification, reducing maintenance incidents by 38%.',
    },
  ],
  compliance: [
    'IECEx / ATEX documentation library',
    'Material test certificates (MTC) archive',
    'Factory acceptance test (FAT) templates',
    'Product traceability matrix samples',
  ],
  faqs: [
    {
      q: 'How fast can TEC respond to an RFQ?',
      a: 'For registered partners we commit to 24-hour commercial responses including compliance checks and alternates.',
    },
    {
      q: 'Do you offer equivalent suggestions?',
      a: 'Yes, our application engineers validate alternates against your datasheets and certification requirements before proposing replacements.',
    },
    {
      q: 'Can TEC manage multi-location deliveries?',
      a: 'We stage shipments from global hubs with synchronized customs documentation for each destination site.',
    },
  ],
}

function Resources() {
  return (
    <main className="min-h-screen bg-[#07080C] text-[#F5F6FA]">
      <section
        className="relative -mt-[76px] overflow-hidden border-b border-[#14151E] bg-[linear-gradient(165deg,#171a24_0%,#090a10_100%)] pt-[120px] sm:pt-[132px] lg:pt-[144px]"
        id="case-studies"
      >
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-10 px-5 pb-16 md:px-10 lg:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Resources</p>
          <h1 className="text-4xl font-semibold leading-tight text-[#F5F6FA] sm:text-5xl">Field-proven playbooks and documentation.</h1>
          <IllustrationSlot
            src="/media/resources-hero.png"
            alt="Resources illustration"
            hint="Add resources illustration at public/media/resources-hero.png"
            className="flex items-center justify-center rounded-[32px] border border-dashed border-[#3B3E4B] px-6 py-12 text-sm"
          />
          <div className="grid gap-8 md:grid-cols-2">
            {resources.caseStudies.map((study) => (
              <div key={study.title} className="space-y-3 rounded-[24px] border border-[#1F2130] bg-[rgba(14,15,23,0.9)] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.5)]">
                <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Case Study</p>
                <p className="text-lg font-semibold text-[#FFC628]">{study.title}</p>
                <p className="text-sm text-[#B7BAC5]">{study.result}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-[#14151E] bg-[#07080C]" id="compliance">
        <div className="mx-auto grid w-full max-w-[1152px] gap-8 px-5 py-16 md:px-10 lg:px-12 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div className="space-y-4">
            <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">Compliance Toolkit</p>
            <h2 className="text-3xl font-semibold text-[#FFC628]">Audit-ready documentation packs.</h2>
            <p className="text-sm text-[#B7BAC5]">
              Access compliance templates and certificates curated for petrochemical, infrastructure, and manufacturing sectors.
            </p>
          </div>
          <ul className="grid gap-3 text-sm text-[#B7BAC5]">
            {resources.compliance.map((item) => (
              <li key={item} className="rounded-[20px] border border-[#14151E] bg-[rgba(11,12,17,0.9)] px-5 py-4">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-[linear-gradient(170deg,#151722_0%,#08090f_100%)]" id="faqs">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-8 px-5 py-16 md:px-10 lg:px-12">
          <h2 className="text-3xl font-semibold text-[#FFC628]">Frequently Asked</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {resources.faqs.map((faq) => (
              <div key={faq.q} className="space-y-3 rounded-[24px] border border-[#1F2130] bg-[rgba(12,13,19,0.85)] p-6 text-sm text-[#B7BAC5]">
                <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">{faq.q}</p>
                <p>{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Resources
