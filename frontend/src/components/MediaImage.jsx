import { useEffect, useState } from 'react'

// A real image request is the only reliable availability check. A missing file
// can return the SPA's index.html with status 200, even for a successful HEAD.
function ImageRequest({ src, srcSet, fallbackSrc, alt, ...props }) {
  const [attempt, setAttempt] = useState(0)
  const failed = attempt > 1

  useEffect(() => {
    if (!failed) return
    const retry = () => setAttempt(0)
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [failed])

  // Retry at most once per connection. Never cache a transient failure for
  // other instances of the same product or future visits to this route.
  if (failed) return alt ? <span className="image-description">{alt}</span> : null
  const alternate = fallbackSrc || src
  const retryUrl = alternate + (alternate.includes('?') ? '&' : '?') + 'retry=1'
  return (
    <img
      decoding="async"
      loading={props.fetchPriority === 'low' ? 'lazy' : undefined}
      {...props}
      alt={alt}
      srcSet={attempt ? undefined : srcSet}
      src={attempt ? retryUrl : src}
      onError={() => setAttempt(attempt + 1)}
    />
  )
}

export default function MediaImage(props) {
  return <ImageRequest key={props.src} {...props} />
}
