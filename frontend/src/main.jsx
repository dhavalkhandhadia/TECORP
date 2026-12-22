import { StrictMode, Suspense } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { comparison, reviewBase } from './review/variant'
import { lazySection } from './lazySection'
import LoadBoundary from './components/LoadBoundary'

const Compare = lazySection('Compare', () => import('./review/Compare'))
const root = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter basename={reviewBase}>
      {comparison ? (
        <LoadBoundary>
          <Suspense
            fallback={<main className="loading-page" aria-label="Loading comparison" aria-busy="true" />}
          >
            <Compare />
          </Suspense>
        </LoadBoundary>
      ) : (
        <App />
      )}
    </BrowserRouter>
  </StrictMode>
)

// A deep link may open a dialog or restore a private enquiry. Only hydrate
// the public route when its initial state matches the generated page.
const initial = document.documentElement.dataset.path
if (
  initial === location.pathname &&
  !location.hash &&
  !history.state?.usr &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches
) {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
