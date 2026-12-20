import { Link } from 'react-router-dom'
import { salesEmail } from '../config/contact'
import Icon from './SourcingIcon'
import './site-note.css'

export default function SiteNote({ heading, summary, sections }) {
  return (
    <main className="wrap site-note">
      <div className="intro">
        <h1>
          {heading}
          <span>.</span>
        </h1>
        <p>{summary}</p>
      </div>
      {sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <div className="page-next">
        <div>
          <h2>Questions?</h2>
          <a className="text-link" href={'mailto:' + salesEmail}>
            {salesEmail} <Icon name="open" size={16} />
          </a>
        </div>
        <Link className="site-button button-graphite" to="/about">
          About TEC <Icon name="arrow" size={18} />
        </Link>
      </div>
    </main>
  )
}
