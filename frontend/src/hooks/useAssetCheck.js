import { useEffect, useState } from 'react'

export function useAssetCheck(path) {
  const [exists, setExists] = useState(false)

  useEffect(() => {
    if (!path) {
      setExists(false)
      return undefined
    }

    let cancelled = false
    const normalized = path.startsWith('/') ? path : `/${path}`

    fetch(normalized, { method: 'HEAD', cache: 'no-store' })
      .then((response) => {
        if (!cancelled) setExists(response.ok)
      })
      .catch(() => {
        if (!cancelled) setExists(false)
      })

    return () => {
      cancelled = true
    }
  }, [path])

  return exists
}
