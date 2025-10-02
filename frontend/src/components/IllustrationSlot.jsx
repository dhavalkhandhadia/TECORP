import { useAssetCheck } from '../hooks/useAssetCheck.js'

function IllustrationSlot({
  src,
  alt,
  hint,
  className = '',
  imgClassName = '',
  objectFit = 'contain',
  fallbackSrc,
}) {
  const primaryAvailable = useAssetCheck(src)
  const fallbackAvailable = fallbackSrc ? useAssetCheck(fallbackSrc) : false
  const displaySrc = primaryAvailable ? src : fallbackAvailable ? fallbackSrc : null
  const fitClass = objectFit === 'cover' ? 'object-cover' : 'object-contain'

  return (
    <div
      className={`relative flex items-center justify-center bg-[rgba(11,12,18,0.55)] text-xs uppercase tracking-[0.08em] text-[#8A8FA1] ${className}`.trim()}
    >
      {displaySrc ? (
        <img
          src={displaySrc}
          alt={alt}
          loading="lazy"
          className={`h-full w-full ${fitClass} ${imgClassName}`.trim()}
        />
      ) : (
        <p className="max-w-[90%] text-center leading-relaxed text-[#8A8FA1]">{hint}</p>
      )}
    </div>
  )
}

export default IllustrationSlot
