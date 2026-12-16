import { useLocation } from 'react-router-dom'
import { salesEmail } from '../config/contact'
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
  const { state } = useLocation()
  const [form, setForm] = useState(() => ({ ...initialForm, requirements: state?.brief || '' }))
  const [status, setStatus] = useState('')
  const body = [
    'Please quote for the following requirements.',
    form.requirements,
    form.name,
    form.company,
    form.email,
    form.phone,
  ].filter(Boolean).join('\r\n')

  function handleChange(event) {
    const { name, value } = event.target
    setStatus('')
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const subject = encodeURIComponent('Quote request from ' + form.company)
    window.location.href = `mailto:${salesEmail}?subject=${subject}&body=${encodeURIComponent(body)}`
    setStatus('Review and send in your email app. If it didn’t open, copy the request below.')
  }

  async function copyRequest() {
    try {
      await navigator.clipboard.writeText(body)
      setStatus('Copied. Paste your request into an email to ' + salesEmail + '.')
    } catch {
      setStatus('Select and copy the request below.')
    }
  }

  return (
    <main className="bg-[#07080C] text-[#F5F6FA]">
      <section className="border-b border-[#14151E] bg-[linear-gradient(170deg,#161922_0%,#08090f_100%)]">
        <div className="mx-auto flex  w-full max-w-[1152px] flex-col gap-8 px-5 pb-16 pt-14 md:px-10 lg:px-12">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Request a Quote</p>
          <div className="grid grid-cols-1 gap-10 items-center lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-20">
            <div className="space-y-6">
              <h1 className="text-4xl font-semibold leading-snug text-[#F5F6FA] sm:text-5xl">
                Request a quote for your parts list.
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-[#C0C3CE]">
                Include part numbers, quantities and your delivery date. You can attach drawings or a bill of materials in your email app.
              </p>
              
              <IllustrationSlot
                src="/media/quote-illustration.svg"
                alt="RFQ workflow illustration"
                className="flex h-[260px] w-full items-center justify-center rounded-[28px] px-6"
                imgClassName="scale-[1.15] lg:scale-125"
              />
              <div className="mt-10  grid items-center gap-4 rounded-[28px] border border-[#1F2130] bg-[rgba(14,15,23,0.88)] p-6 text-sm text-[#B7BAC5] shadow-[0_40px_120px_rgba(0,0,0,0.55)]">
                <p className="text-[0.7rem] uppercase tracking-[0.06em] text-[#8A8FA1]">What to include</p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>Bill of materials or key components with target specs.</li>
                  <li>Compliance requirements (ATEX, IECEx, SIL, UL, etc.).</li>
                  <li>Target delivery location and timeline.</li>
                </ul>
              </div>
            </div>
            <div className="rounded-[32px] border border-[#1F2130] bg-[rgba(10,11,16,0.92)] min-w-0 p-5 sm:p-8 scroll-mt-24 shadow-[0_40px_120px_rgba(0,0,0,0.55)]" id="contact">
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
                    className="min-w-0 rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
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
                    className="min-w-0 rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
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
                      className="min-w-0 rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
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
                      className="min-w-0 rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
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
                    className="resize-none min-w-0 rounded-xl border border-[#1F2130] bg-[#0B0C12] px-4 py-3 text-sm text-[#F5F6FA] focus:border-[#FFC628] focus:outline-none"
                    placeholder="Share critical components, certification expectations, and delivery targets."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-full bg-[#FFC628] px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#0B0C0F] transition-colors duration-200 hover:bg-[#f1b717]"
                >
                  Open email draft
                </button>
              </form>
              <p className="mt-4 text-sm">
                Send your request to <a className="text-[#FFC628] underline" href={`mailto:${salesEmail}`}>{salesEmail}</a> from your email app.
              </p>
              <button type="button" className="mt-3 text-sm underline" onClick={copyRequest}>Copy request</button>
              <p role="status" className="mt-3 text-sm">{status}</p>
              {status && (
                <textarea aria-label="Request text" readOnly value={body} rows={6}
                  className="mt-3 w-full rounded-xl bg-black/40 p-4 text-sm" onFocus={e => e.target.select()} />
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Quote
