import { salesEmail } from '../config/contact'
import Icon from './SourcingIcon'
import './site-note.css'

export default function SiteNote({ heading, summary, sections }) {
  return (
    <main className="wrap site-note">
      <div className="intro">
        <h1>{heading}</h1>
        <p>{summary}</p>
        <a className="text-link" href={'mailto:' + salesEmail}>
          {salesEmail} <Icon name="open" size={16} />
        </a>
      </div>
      <div className="note-contents">
        {sections.map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </main>
  )
}
