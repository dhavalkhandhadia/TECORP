import { useEffect, useState } from 'react'

export function useAssetCheck(path) {
  const [available, setAvailable] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !path) return undefined

    let cancelled = false
    const normalized = path.startsWith('/') ? path : `/${path}`

    fetch(normalized, { method: 'HEAD', cache: 'no-store' })
      .then((response) => {
        if (!cancelled) setAvailable(response.ok)
      })
      .catch(() => {
        if (!cancelled) setAvailable(false)
      })

    return () => {
      cancelled = true
    }
  }, [path])

  return available
}
