import { Routes, Route, NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect, useState, lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import './index.css'
import useInitialHomeReveal from './hooks/useInitialHomeReveal.js'
import { preloadAssetsSequentially, preloadList } from './config/preloadAssets.js'

const Home = lazy(() => import('./pages/Home.jsx'))
const Products = lazy(() => import('./pages/Products.jsx'))
const Industries = lazy(() => import('./pages/Industries.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Resources = lazy(() => import('./pages/Resources.jsx'))
const Quote = lazy(() => import('./pages/Quote.jsx'))
const Privacy = lazy(() => import('./pages/Privacy.jsx'))
const Terms = lazy(() => import('./pages/Terms.jsx'))
const Compliance = lazy(() => import('./pages/Compliance.jsx'))
const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'Industries', to: '/industries' },
  { label: 'About', to: '/about' },
  { label: 'Resources', to: '/resources' },
]

const footerColumns = [
  {
    title: 'Solutions',
    links: [
      { label: 'Cables & Wiring', to: '/products#cables' },
      { label: 'Earthing Systems', to: '/products#earthing' },
      { label: 'Automation', to: '/products#automation' },
      { label: 'Safety & Compliance', to: '/products#safety' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About TEC', to: '/about' },
      { label: 'Leadership', to: '/about#leadership' },
      { label: 'Case Studies', to: '/resources#case-studies' },
      { label: 'Careers', to: '/about#careers' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Request a Quote', to: '/quote' },
      { label: 'Compliance Docs', to: '/resources#compliance' },
      { label: 'FAQs', to: '/resources#faqs' },
      { label: 'Contact', to: '/quote#contact' },
    ],
  },
]

const navHighlightTransition = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.7,
}

const mobileOverlayTransition = { duration: 0.35, ease: 'easeInOut' }
const mobileSheetTransition = { duration: 0.35, ease: 'easeOut' }
const headerRevealVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.45, ease: 'easeOut' } },
}

const appBackgroundGradient =
  'radial-gradient(circle at top left, rgba(255,198,40,0.22), transparent 58%), radial-gradient(circle at 70% 15%, rgba(225,55,48,0.25), transparent 65%), linear-gradient(160deg, #161820 0%, #090A0E 100%)'

function Layout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const isHomeRoute = location.pathname === '/'
  const { stage: revealStage } = useInitialHomeReveal(isHomeRoute)

  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname, location.hash])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 32)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleMobileNavClick = () => setMobileOpen(false)

  const headerClasses = `sticky top-0 z-50 transition-[background-color,backdrop-filter,box-shadow,border-color] duration-500 ${
    scrolled
      ? 'border-b border-white/10 bg-[rgba(10,12,20,0.72)] backdrop-blur-xl shadow-[0_18px_65px_rgba(0,0,0,0.45)]'
      : 'border-b border-transparent bg-transparent backdrop-blur-none shadow-none'
  }`

  const headerStyle = isHomeRoute && revealStage === 0 ? { pointerEvents: 'none' } : undefined

  const pageBackground = { background: appBackgroundGradient }

  return (
    <div className="flex min-h-screen flex-col bg-[#07080C] text-[#F5F6FA]" style={pageBackground}>
      <motion.header
        className={headerClasses}
        variants={headerRevealVariants}
        initial={isHomeRoute ? 'hidden' : 'visible'}
        animate={revealStage >= 1 ? 'visible' : 'hidden'}
        style={headerStyle}
      >
        <div className="relative mx-auto flex w-full max-w-[1152px] items-center gap-5 px-5 py-4 md:px-10 lg:px-12">
          <Link
            to="/"
            className="flex items-center gap-3"
            aria-label="Thakkar Engineering Corporation"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-[#FFC628]/60 text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-[#FFC628]">
              Logo
            </span>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F6FA]">
                Company Name
              </span>
              <span className="text-[0.68rem] text-[#8A8FA1]">Location Placeholder</span>
            </div>
          </Link>

          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[rgba(14,17,26,0.35)] px-2 py-1 text-[0.72rem] font-medium uppercase text-[#C7CBD9] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl lg:flex">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className="relative block rounded-full">
                {({ isActive }) => (
                  <span className="relative block rounded-full px-3 py-1.5">
                    {isActive ? (
                      <motion.span
                        layoutId="navHighlight"
                        className="absolute inset-0 rounded-full bg-[#FFC628] shadow-[0_10px_26px_rgba(255,198,40,0.35)]"
                        transition={navHighlightTransition}
                      />
                    ) : null}
                    <span
                      className={`relative z-10 transition-colors duration-200 ${
                        isActive ? 'text-[#0B0C0F]' : 'text-[#D1D4E0] hover:text-[#FFC628]'
                      }`}
                    >
                      {link.label}
                    </span>
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/products"
              className="hidden cursor-pointer rounded-full px-5 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#FFC628] transition-colors duration-200 hover:bg-white/5 hover:text-[#FFD65C] sm:inline-flex"
            >
              Explore Products
            </Link>
            <Link
              to="/quote"
              className="btn-quote-embossed hidden cursor-pointer rounded-full bg-[#E13730] px-5 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-white transition-colors duration-200 hover:bg-[#d6322c] sm:inline-flex"
            >
              Get a Quote
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1F2130] bg-[rgba(13,15,21,0.72)] text-[#F5F6FA] transition-colors duration-200 hover:border-[#FFC628] hover:text-[#FFC628] sm:hidden"
              aria-label="Toggle navigation"
            >
              <span className="relative flex h-[14px] w-[18px] flex-col items-center justify-between">
                <span
                  className={`h-[2px] w-full rounded-full bg-current transition-transform duration-200 ${mobileOpen ? 'translate-y-[6px] rotate-45' : ''}`}
                />
                <span
                  className={`h-[2px] w-full rounded-full bg-current transition-opacity duration-200 ${mobileOpen ? 'opacity-0' : 'opacity-100'}`}
                />
                <span
                  className={`h-[2px] w-full rounded-full bg-current transition-transform duration-200 ${mobileOpen ? '-translate-y-[6px] -rotate-45' : ''}`}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            key="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={mobileOverlayTransition}
            className="fixed inset-0 z-50 sm:hidden"
          >
            <div
              className="absolute inset-0 bg-[rgba(7,8,12,0.62)] backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={mobileSheetTransition}
              className="relative mx-5 mt-[88px] overflow-hidden rounded-2xl border border-[#1F2130] bg-[rgba(11,12,18,0.95)] shadow-[0_24px_65px_rgba(0,0,0,0.6)]"
            >
              <nav className="flex flex-col divide-y divide-[#1F2130]/70 text-sm">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-5 py-4 uppercase tracking-[0.08em] transition-colors duration-200 ${
                        isActive ? 'bg-[#FFC628]/10 text-[#FFC628]' : 'text-[#C7CBD9] hover:text-[#FFC628]'
                      }`
                    }
                    onClick={handleMobileNavClick}
                  >
                    {link.label}
                    <span className="text-xs">→</span>
                  </NavLink>
                ))}
                <Link
                  to="/quote"
                  className="flex items-center justify-between px-5 py-4 uppercase tracking-[0.08em] text-[#FFC628] transition-colors duration-200 hover:text-white"
                  onClick={handleMobileNavClick}
                >
                  Request a Quote <span className="text-xs">→</span>
                </Link>
              </nav>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="border-t border-[#1C1E27] bg-[linear-gradient(180deg,#0b0c11_0%,#05060b_100%)]">
        <div className="mx-auto grid w-full max-w-[1152px] gap-10 px-5 py-14 md:px-10 lg:px-12 lg:grid-cols-[0.9fr_0.6fr]">
          <div className="space-y-4">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-[#8A8FA1]">
              Thakkar Engineering Corporation
            </p>
            <h4 className="text-2xl font-semibold text-[#FFC628]">Precision Components. Global Reach.</h4>
            <p className="max-w-md text-sm text-[#B7BAC5]">
              Sourcing electrical, instrumentation, and safety systems with compliance-first documentation, rapid logistics, and field-ready expertise.
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-[#8A8FA1]">
              <div className="rounded-2xl border border-[#1F2130] bg-[rgba(17,18,23,0.8)] px-5 py-4">
                <p className="text-[0.68rem] uppercase tracking-[0.06em] text-[#FFC628]">Mumbai HQ</p>
                <p className="mt-2 text-sm text-[#F5F6FA]">+91 22 1234 5678</p>
                <p className="text-xs text-[#8A8FA1]">sales@tec-corp.com</p>
              </div>
              <div className="rounded-2xl border border-[#1F2130] bg-[rgba(17,18,23,0.8)] px-5 py-4">
                <p className="text-[0.68rem] uppercase tracking-[0.06em] text-[#FFC628]">Global Support</p>
                <p className="mt-2 text-sm text-[#F5F6FA]">+44 20 7654 3210</p>
                <p className="text-xs text-[#8A8FA1]">support@tec-corp.com</p>
              </div>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            {footerColumns.map((column) => (
              <div key={column.title} className="space-y-3">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">
                  {column.title}
                </p>
                <ul className="space-y-2 text-sm text-[#B7BAC5]">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <NavLink
                        to={link.to}
                        className="transition-colors duration-200 hover:text-[#FFC628]"
                      >
                        {link.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="space-y-3 rounded-[28px] border border-[#1F2130] bg-[rgba(17,18,26,0.85)] px-6 py-6 shadow-[0_30px_90px_rgba(0,0,0,0.5)]">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#8A8FA1]">Need specs fast?</p>
              <p className="text-sm text-[#B7BAC5]">
                Share your BOM for a compliance-checked response inside 24 hours. Attach drawings, certification needs, and delivery windows.
              </p>
              <Link
                to="/quote"
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#FFC628] px-5 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[#0B0C0F] transition-colors duration-200 hover:bg-[#f1b717]"
              >
                Submit RFQ
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-[#1F2130] bg-[#05060b] py-4">
          <div className="mx-auto flex w-full max-w-[1152px] flex-col gap-2 px-5 text-[0.68rem] text-[#5E6170] md:flex-row md:items-center md:justify-between md:px-10 lg:px-12">
            <p>© {new Date().getFullYear()} Thakkar Engineering Corporation. All rights reserved.</p>
            <div className="flex flex-wrap gap-4 uppercase tracking-[0.06em]">
              <NavLink to="/privacy" className="transition-colors duration-200 hover:text-[#FFC628]">
                Privacy
              </NavLink>
              <NavLink to="/terms" className="transition-colors duration-200 hover:text-[#FFC628]">
                Terms
              </NavLink>
              <NavLink to="/compliance" className="transition-colors duration-200 hover:text-[#FFC628]">
                Compliance
              </NavLink>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function App() {
  useEffect(() => {
    preloadAssetsSequentially(preloadList)
  }, [])

  return (
    <Suspense fallback={null}>
      <AppRoutes />
    </Suspense>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="industries" element={<Industries />} />
        <Route path="about" element={<About />} />
        <Route path="resources" element={<Resources />} />
        <Route path="quote" element={<Quote />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="compliance" element={<Compliance />} />
      </Route>
    </Routes>
  )
}

export default App
