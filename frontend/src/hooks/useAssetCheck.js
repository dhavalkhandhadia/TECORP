import { useEffect, useState } from 'react'

const assetCache = new Map()

export function useAssetCheck(path) {
  const normalized = path ? (path.startsWith('/') ? path : `/${path}`) : null
  const [exists, setExists] = useState(() => (normalized ? assetCache.get(normalized) ?? false : false))

  useEffect(() => {
    if (!normalized) {
      setExists(false)
      return undefined
    }

    if (assetCache.has(normalized)) {
      setExists(assetCache.get(normalized))
      return undefined
    }

    const controller = new AbortController()

    fetch(normalized, { method: 'HEAD', cache: 'force-cache', signal: controller.signal })
      .then((response) => {
        const isOk = response.ok
        assetCache.set(normalized, isOk)
        if (!controller.signal.aborted) setExists(isOk)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          assetCache.set(normalized, false)
          setExists(false)
        }
      })

    return () => controller.abort()
  }, [normalized])

  return exists
}
