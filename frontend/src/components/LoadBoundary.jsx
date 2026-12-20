import { Component } from 'react'
import { salesEmail } from '../config/contact'
import { reloadPage } from '../lazySection'

// A failed lazy import is cached for this page load. Keep the navigation and
// the email address usable, and let the visitor choose when to retry.
export default class LoadBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    const section = this.props.section
    const Region = section ? 'div' : 'main'
    const Title = section ? 'h3' : 'h1'
    return (
      <Region className="wrap load-failure" aria-live="polite" id={section ? undefined : 'content'}>
        <Title>{section ? 'These examples couldn’t load.' : 'This page couldn’t load.'}</Title>
        <div className="actions">
          <button type="button" className="site-button" onClick={reloadPage}>
            Reload page
          </button>
          <a className="text-link" href={'mailto:' + salesEmail}>
            {salesEmail}
          </a>
        </div>
      </Region>
    )
  }
}
