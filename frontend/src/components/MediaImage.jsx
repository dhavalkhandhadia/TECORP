import { useEffect, useRef, useState } from 'react'

// A real image request is the only reliable availability check. A missing file
// can return the SPA's index.html with status 200, even for a successful HEAD.
function ImageRequest({ src, srcSet, fallbackSrc, alt, onLoad, ...props }) {
  const [attempt, setAttempt] = useState(0)
  const failed = attempt > 1
  const picture = useRef(null)
  // On a prerendered page the browser can finish (or reject) the request
  // before React attaches its event handlers. Recover that first result.
  useEffect(() => {
    const image = picture.current
    if (attempt || !image?.complete) return
    if (!image.naturalWidth) setAttempt(1)
    else onLoad?.()
  }, [attempt, onLoad])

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
      ref={picture}
      decoding="async"
      loading={props.fetchPriority === 'low' ? 'lazy' : undefined}
      {...props}
      alt={alt}
      srcSet={attempt ? undefined : srcSet}
      src={attempt ? retryUrl : src}
      onLoad={onLoad}
      onError={() => setAttempt(attempt + 1)}
    />
  )
}

export default function MediaImage(props) {
  return <ImageRequest key={props.src} {...props} />
}
