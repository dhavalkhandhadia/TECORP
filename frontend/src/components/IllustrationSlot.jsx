import { useAssetCheck } from '../hooks/useAssetCheck.js'

function IllustrationSlot({ src, alt, hint, className = '', imgClassName = '', objectFit = 'contain' }) {
  const available = useAssetCheck(src)

  return (
    <div
      className={`flex items-center justify-center bg-[rgba(11,12,18,0.55)] text-xs uppercase tracking-[0.08em] text-[#8A8FA1] ${className}`.trim()}
    >
      {available ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={`h-full w-full ${objectFit === 'cover' ? 'object-cover' : 'object-contain'} ${imgClassName}`.trim()}
        />
      ) : (
        <p className="max-w-[90%] text-center leading-relaxed">{hint}</p>
      )}
    </div>
  )
}

export default IllustrationSlot
