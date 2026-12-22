import MediaImage from './MediaImage'
import './envelope.css'

export default function Envelope({ line1, line2, priority = 'low' }) {
  return (
    <div className="envelope" aria-hidden="true">
      <MediaImage fetchPriority={priority} alt="" src="/media/satin-envelope.webp" />
      <div className="letter">
        <MediaImage
          className="letter-logo"
          fetchPriority={priority}
          alt=""
          width="30"
          height="40"
          src="/tec-ink.svg"
        />
        <small>RFQ</small>
        <i>{line1}</i>
        <i>{line2}</i>
      </div>
      <MediaImage
        className="envelope-face"
        fetchPriority={priority}
        alt=""
        src="/media/satin-envelope.webp"
      />
    </div>
  )
}
