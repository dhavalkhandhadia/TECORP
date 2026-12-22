import { lazySection } from './lazySection'
import { Suspense, useLayoutEffect, useRef, useState } from 'react'
import { Routes, Route, NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import Icon from './components/SourcingIcon'
import MediaImage from './components/MediaImage'
import LoadBoundary from './components/LoadBoundary'
import { address, businessName, salesEmail, mapUrl } from './config/contact'

import PageHead from './components/PageHead'
import { catalogue } from './config/products'
import Home from './pages/Home.jsx'
const Products = lazySection('Products', () => import('./pages/Products.jsx'))
const Industries = lazySection('Industries', () => import('./pages/Industries.jsx'))
const About = lazySection('About', () => import('./pages/About.jsx'))
const Resources = lazySection('Resources', () => import('./pages/Resources.jsx'))
const Quote = lazySection('Quote', () => import('./pages/Quote.jsx'))
const Privacy = lazySection('Privacy', () => import('./pages/Privacy.jsx'))
const Terms = lazySection('Terms', () => import('./pages/Terms.jsx'))
const Compliance = lazySection('Compliance', () => import('./pages/Compliance.jsx'))

const Supply = lazySection('Supply', () => import('./pages/Supply.jsx'))

const nav = [
  ['/', 'Home'],
  ['/products', 'Products'],
  ['/industries', 'Industries'],
  ['/about', 'About'],
  ['/resources', 'Resources'],
]
const info = [
  ['/quote', 'Get a quote'],
  ['/compliance', 'Documentation'],
  ['/privacy', 'Privacy'],
  ['/terms', 'Terms'],
]

function Brand({ onClick }) {
  return (
    <Link className="brand" to="/" onClick={onClick}>
      <MediaImage src="/tec-ink.svg" width="31" height="41" alt="" />
      <span>
        Thakkar Engineering <strong>Corporation</strong>
      </span>
    </Link>
  )
}

function Header({ hasSelection }) {
  const menu = useRef(null)
  const close = () => menu.current?.close()
  const location = useLocation()
  useLayoutEffect(() => {
    close()
  }, [location.key])
  useLayoutEffect(() => {
    const desktop = matchMedia('(min-width: 940px)')
    desktop.addEventListener('change', close)
    return () => desktop.removeEventListener('change', close)
  }, [])

  return (
    <header className="site-header">
      <a className="skip-to-content" href="#content">
        Skip to content
      </a>
      <div className="wrap header-row">
        <Brand />
        <nav aria-label="Main" className="primary-nav">
          {nav.slice(1).map(([path, label]) => (
            <NavLink key={path} to={path} end={path !== '/products'}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      className="nav-current"
                      layoutId="nav-current"
                      transition={{ type: 'spring', stiffness: 540, damping: 39 }}
                    />
                  )}
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <Link className="site-button header-quote" to="/quote">
            {hasSelection && <span className="selection-light" aria-label="Selections included" />}
            <span className="quote-label">Get a quote</span>
            <span className="quote-compact">Quote</span>
            <Icon name="open" size={16} />
          </Link>
          <button
            className="menu-toggle"
            type="button"
            onClick={() => menu.current.showModal()}
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <dialog
        ref={menu}
        className="menu-sheet"
        aria-label="Site navigation"
        onClick={(e) => {
          if (e.target === menu.current) close()
        }}
      >
        <div>
          <div className="wrap header-row">
            <Brand onClick={close} />
            <button type="button" className="menu-toggle" onClick={close} aria-label="Close menu">
              <Icon name="close" />
            </button>
          </div>
          <nav className="wrap" aria-label="Mobile">
            {[...nav, ...info.slice(0, 2)].map(([to, label]) => (
              <NavLink key={to} to={to} onClick={close} end={to !== '/products'}>
                {label}
                <Icon name="arrow" />
              </NavLink>
            ))}
          </nav>
        </div>
      </dialog>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-main">
          <div>
            <Brand />
            <address><a href={mapUrl} target="_blank" rel="noreferrer">{address}</a></address>
            <a className="text-link" href={'mailto:' + salesEmail}>
              {salesEmail} <Icon name="open" size={15} />
            </a>
          </div>
          <nav aria-label="Footer">
            <Link to="/products">Products</Link>
            <Link to="/industries">Industries</Link>
            <Link to="/about">About TEC</Link>
            <Link to="/quote">Get a quote</Link>
            <Link to="/resources">Parts list template</Link>
            <Link to="/compliance">Product documents</Link>
          </nav>
        </div>
        <div className="footer-base">
          <small suppressHydrationWarning>
            © {new Date().getFullYear()} {businessName}
          </small>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <button
            onClick={() => {
              window.scrollTo({ top: 0 })
              document.querySelector('.brand')?.focus({ preventScroll: true })
            }}
          >
            <span>Back to top</span> <Icon name="arrow" size={15} />
          </button>
        </div>
      </div>
    </footer>
  )
}

// This effect runs inside Suspense, once the new page and its anchors exist.
function Page({ selection }) {
  const { pathname, hash, key } = useLocation()
  const last = useRef(null)
  useLayoutEffect(() => {
    const previous = last.current
    last.current = { pathname, hash }
    // Moving the camera creates a browser Back destination on touch
    // screens. Keep focus and the page beneath the modal in place.
    if (
      pathname === '/industries' &&
      previous?.pathname === pathname &&
      (hash.startsWith('#plant') || previous.hash.startsWith('#plant'))
    )
      return
    const anchor = hash ? document.getElementById(hash.slice(1)) : null
    if (anchor) anchor.scrollIntoView({ block: 'start', behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    const main = document.getElementById('content')
    if (anchor?.matches('button, a, input, textarea, [tabindex]')) anchor.focus({ preventScroll: true })
    else if (main && document.activeElement?.closest('main, header, footer'))
      main.focus({ preventScroll: true })
  }, [pathname, hash, key])
  return (
    <div id="content" tabIndex={-1}>
      <Outlet context={selection} />
    </div>
  )
}

function Layout() {
  const { pathname } = useLocation()
  const [product, setProduct] = useState(null)
  const [timing, setTiming] = useState(null)
  const [cableLength, setCableLength] = useState(null)
  const [alternatives, setAlternatives] = useState(null)
  const selection = {
    product,
    timing,
    cableLength,
    alternatives,
    setProduct,
    setTiming,
    setCableLength,
    setAlternatives,
  }
  return (
    <div className="site">
      <PageHead />
      <Header hasSelection={Boolean(product || timing || cableLength || alternatives !== null)} />
      <LoadBoundary key={pathname}>
        <Suspense fallback={<main className="loading-page" aria-busy="true" aria-label="Loading page" />}>
          <Page selection={selection} />
        </Suspense>
      </LoadBoundary>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="products" element={<Products />} />
          {catalogue.map(group=><Route key={group.id} path={group.path} element={<Supply group={group} />} />)}
          <Route path="global-sourcing" element={<Supply />} />
          <Route path="industries" element={<Industries />} />
          <Route path="about" element={<About />} />
          <Route path="resources" element={<Resources />} />
          <Route path="quote" element={<Quote />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="compliance" element={<Compliance />} />
          <Route
            path="*"
            element={
              <main className="wrap intro not-found">
                <h1>Page not found</h1>
                <p>That link doesn’t lead to a page on our site.</p>
                <div className="actions">
                  <Link className="site-button" to="/">
                    Back to home <Icon name="arrow" />
                  </Link>
                  <Link className="text-link" to="/products">
                    Browse products <Icon name="open" size={16} />
                  </Link>
                </div>
              </main>
            }
          />
        </Route>
      </Routes>
    </MotionConfig>
  )
}
