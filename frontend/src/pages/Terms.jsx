import IllustrationSlot from '../components/IllustrationSlot.jsx'

const terms = [
  {
    title: 'Commercial Terms',
    body: 'Quotations remain valid for 30 days unless otherwise stated. Orders are accepted upon written confirmation and receipt of any required advance payments.',
  },
  {
    title: 'Logistics & Delivery',
    body: 'Delivery schedules are aligned with project milestones. TEC is not liable for delays arising from force majeure, customs holds, or client-side documentation delays.',
  },
  {
    title: 'Warranty',
    body: 'OEM warranties apply as supplied. TEC coordinates replacement or repair in line with manufacturer terms and site access conditions.',
  },
  {
    title: 'Liability',
    body: 'Indirect or consequential damages are excluded. Liability is capped at the value of goods supplied under the relevant purchase order.',
  },
  {
    title: 'Governing Law',
    body: 'Engagements are governed by the laws of India. Disputes shall be subject to the jurisdiction of courts in Mumbai.',
  },
]

function Terms() {
  return (
    <main className="bg-[#07080C] text-[#F5F6FA]">
      <section className="border-b border-[#14151E] bg-[linear-gradient(170deg,#161922_0%,#08090f_100%)]">
        <div className="mx-auto flex w-full max-w-[900px] flex-col gap-8 px-5 pb-16 pt-14 md:px-10">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Terms of Service</p>
          <h1 className="text-4xl font-semibold leading-tight text-[#F5F6FA] sm:text-5xl">Operating clarity for every project.</h1>
          <p className="text-sm text-[#B7BAC5]">
            These standard terms form part of every quotation and purchase order issued by Thakkar Engineering Corporation unless superseded by a negotiated contract.
          </p>
          <IllustrationSlot
            src="/media/terms-illustration.png"
            alt="Terms illustration"
            hint="Add terms illustration at public/media/terms-illustration.png"
            className="flex h-[220px] w-full items-center justify-center rounded-[24px] border border-dashed border-[#3B3E4B] px-6"
          />
          <div className="grid gap-6">
            {terms.map((term) => (
              <div key={term.title} className="space-y-2 rounded-[24px] border border-[#14151E] bg-[rgba(11,12,17,0.9)] px-6 py-5 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
                <h2 className="text-lg font-semibold text-[#FFC628]">{term.title}</h2>
                <p className="text-sm text-[#B7BAC5]">{term.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Terms
