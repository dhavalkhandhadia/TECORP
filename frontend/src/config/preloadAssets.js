// List of assets to preload sequentially when loader is disabled.
// Paths are relative to the public root.
export const preloadList = [
  '/media/home-hero.png',
  '/media/home-hero-left.png',
  '/media/home-hero-right.png',
  '/media/marquee-cables.png',
  '/media/marquee-instrumentation.png',
  '/media/marquee-earthing1.png',
  '/media/marquee-safety.png',
  '/media/marquee-piping.png',
  '/media/marquee-sourcing.png',
  '/media/hero-industrial-kit.png',
  '/media/lifecycle-traceability.jpg',
]

export async function preloadAssetsSequentially(list = preloadList) {
  for (const src of list) {
    // eslint-disable-next-line no-await-in-loop
    await loadSingle(src)
  }
}

function loadSingle(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve()
    img.onerror = () => resolve()
    img.src = src
  })
}
