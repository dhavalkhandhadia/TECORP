import IllustrationSlot from '../components/IllustrationSlot.jsx'

const sections = [
  {
    title: 'Information We Collect',
    body: 'Contact details, project requirements, and compliance documentation shared through our RFQ portal or email interactions.',
  },
  {
    title: 'How We Use Information',
    body: 'To prepare commercial proposals, validate compliance requirements, coordinate logistics, and communicate project updates.',
  },
  {
    title: 'Data Security',
    body: 'Access controls, encrypted storage, and vendor NDAs safeguard sensitive drawings, certifications, and procurement data.',
  },
  {
    title: 'Retention & Deletion',
    body: 'Project data is retained for statutory compliance timelines. You may request data removal via compliance@tec-corp.com.',
  },
]

function Privacy() {
  return (
    <main className="bg-[#07080C] text-[#F5F6FA]">
      <section className="border-b border-[#14151E] bg-[linear-gradient(170deg,#171a24_0%,#090a10_100%)]">
        <div className="mx-auto flex w-full max-w-[900px] flex-col gap-8 px-5 pb-16 pt-14 md:px-10">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Privacy Policy</p>
          <h1 className="text-4xl font-semibold leading-tight text-[#F5F6FA] sm:text-5xl">Protecting your engineering data.</h1>
          <p className="text-sm text-[#B7BAC5]">
            We handle sensitive industrial documentation daily. This notice explains how TEC collects, uses, and protects information shared with us.
          </p>
          <IllustrationSlot
            src="/media/privacy-illustration.png"
            alt="Privacy illustration"
            hint="Add privacy illustration at public/media/privacy-illustration.png"
            className="flex h-[220px] w-full items-center justify-center rounded-[24px] border border-dashed border-[#3B3E4B] px-6"
          />
          <div className="grid gap-6">
            {sections.map((section) => (
              <div key={section.title} className="space-y-2 rounded-[24px] border border-[#14151E] bg-[rgba(11,12,17,0.9)] px-6 py-5 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
                <h2 className="text-lg font-semibold text-[#FFC628]">{section.title}</h2>
                <p className="text-sm text-[#B7BAC5]">{section.body}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#8A8FA1]">
            Last updated: {new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: 'numeric' })}
          </p>
        </div>
      </section>
    </main>
  )
}

export default Privacy
