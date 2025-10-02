import IllustrationSlot from '../components/IllustrationSlot.jsx'

const standards = [
  'IEC 60079 / IECEx for explosive atmospheres',
  'ATEX 2014/34/EU equipment and protective systems',
  'ISO 9001:2015 quality management systems',
  'NFPA 77 static electricity control',
  'ANSI/ISA 12 hazardous location practices',
]

function Compliance() {
  return (
    <main className="bg-[#07080C] text-[#F5F6FA]">
      <section className="border-b border-[#14151E] bg-[linear-gradient(170deg,#171a24_0%,#090a10_100%)]">
        <div className="mx-auto flex w-full max-w-[900px] flex-col gap-8 px-5 pb-16 pt-14 md:px-10">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Compliance Framework</p>
          <h1 className="text-4xl font-semibold leading-tight text-[#F5F6FA] sm:text-5xl">Aligned to global safety and quality standards.</h1>
          <p className="text-sm text-[#B7BAC5]">
            TEC qualifies every manufacturer, documentation pack, and logistics partner to rigorous international frameworks so your audits pass seamlessly.
          </p>
          <IllustrationSlot
            src="/media/compliance-illustration.png"
            alt="Compliance illustration"
            hint="Add compliance illustration at public/media/compliance-illustration.png"
            className="flex h-[220px] w-full items-center justify-center rounded-[24px] border border-dashed border-[#3B3E4B] px-6"
          />
          <ul className="grid gap-4 text-sm text-[#B7BAC5]">
            {standards.map((item) => (
              <li key={item} className="rounded-[24px] border border-[#14151E] bg-[rgba(11,12,17,0.9)] px-6 py-5 shadow-[0_24px_70px_rgba(0,0,0,0.4)]">
                {item}
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#8A8FA1]">
            For certifications not listed, email compliance@tec-corp.com with your specific regulatory framework.
          </p>
        </div>
      </section>
    </main>
  )
}

export default Compliance
