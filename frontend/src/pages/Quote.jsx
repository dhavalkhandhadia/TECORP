import { useState } from 'react'
import IllustrationSlot from '../components/IllustrationSlot.jsx'

const initialForm = {
  name: '',
  company: '',
  email: '',
  phone: '',
  requirements: '',
}

function Quote() {
  const [form, setForm] = useState(initialForm)
  const [submitted, setSubmitted] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setForm(initialForm)
  }

  return (
    <main className="bg-[#07080C] text-[#F5F6FA]">
      <section className="border-b border-[#14151E] bg-[linear-gradient(170deg,#161922_0%,#08090f_100%)]">
        <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-8 px-5 pb-16 pt-14 md:px-10 lg:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Request a Quote</p>
          <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-20">
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-snug text-[#F5F6FA] sm:text-5xl">
                Share your BOM. Receive a compliance-checked response in 24 hours.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#C0C3CE]">
                Attach part numbers, certifications, delivery windows, and critical milestones. Our procurement desk validates every line-item for availability and alternates.
              </p>
              <div className="flex h-[240px] w-full items-center justify-center rounded-[28px] border border-dashed border-[#3B3E4B] bg-[rgba(11,12,18,0.55)] px-6 text-sm text-[#8A8FA1]">
                <p className="max-w-[260px] text-center text-xs uppercase tracking-[0.08em]">
                  Placeholder for RFQ workflow illustration or compliance document imagery.
                </p>
              </div>
              <IllustrationSlot
                src="/media/quote-illustration.png"
                alt="RFQ workflow illustration"
                hint="Add RFQ illustration at public/media/quote-illustration.png"
                className="flex h-[240px] w-full items-center justify-center rounded-[28px] border border-dashed border-[#3B3E4B] px-6"
              />
              <div className="grid gap-4 rounded-[28px] border border-[#1F2130] bg-[rgba(14,15,23,0.88)] p-6 text-sm text-[#B7BAC5] shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
                <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">What to include</p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>Bill of materials or key components with target specs.</li>
                  <li>Compliance requirements (ATEX, IECEx, SIL, UL, etc.).</li>
                  <li>Target delivery location and timeline.</li>
                </ul>
              </div>
            </div>
            <div className="rounded-[32px] border border-[#1F2130] bg-[rgba(10,11,16,0.92)] p-8 shadow-[0_40px_120px_rgba(0,0,0,0.55)]" id="contact">
              <form className="space-y-5" onSubmit={handleSubmit}>
                <div className="grid gap-2">
                  <label className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]" htmlFor="name">
                    Full Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]" htmlFor="company">
                    Company
                  </label>
                  <input
                    id="company"
                    name="company"
                    value={form.company}
                    onChange={handleChange}
                    required
                    className="rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
                    placeholder="ABC Petrochem"
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
                  <div className="grid gap-2">
                    <label className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]" htmlFor="email">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      className="rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
                      placeholder="you@company.com"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]" htmlFor="phone">
                      Phone
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <label className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]" htmlFor="requirements">
                    Project Requirements
                  </label>
                  <textarea
                    id="requirements"
                    name="requirements"
                    rows="5"
                    value={form.requirements}
                    onChange={handleChange}
                    required
                    className="resize-none rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
                    placeholder="Share critical components, certification expectations, and delivery targets."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-full bg-[#FFC628] px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#0B0C0F] transition-colors duration-200 hover:bg-[#f1b717]"
                >
                  Submit Request
                </button>
              </form>
              {submitted ? (
                <p className="mt-6 rounded-[20px] border border-[#1F2130] bg-[rgba(20,22,30,0.9)] px-5 py-4 text-sm text-[#B7BAC5]">
                  Thanks! Our team will review and respond within 24 hours. Email sales@tec-corp.com for urgent requirements.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Quote
