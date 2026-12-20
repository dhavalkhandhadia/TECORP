import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { comparison, reviewBase } from './review/variant'
import { lazySection } from './lazySection'
import LoadBoundary from './components/LoadBoundary'

const Compare = lazySection('Compare', () => import('./review/Compare'))
if (reviewBase || comparison) {
  const tag = document.createElement('meta')
  tag.name = 'robots'
  tag.content = 'noindex, nofollow'
  document.head.append(tag)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={reviewBase}>
      {comparison ? (
        <LoadBoundary>
          <Suspense fallback={<main className="loading-page" aria-label="Loading comparison" aria-busy="true" />}>
            <Compare />
          </Suspense>
        </LoadBoundary>
      ) : <App />}
    </BrowserRouter>
  </StrictMode>,
)
