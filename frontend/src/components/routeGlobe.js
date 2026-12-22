import { blendHeading, cameraAt, examples } from './flightGeometry'

const clamp = (n) => Math.max(0, Math.min(1, n))

// The worker owns its canvas. A browser may have OffscreenCanvas but no
// WebGL2 in workers, so a fallback must get a fresh, untransferred canvas.
function connect(host, image, { ready, present, lost, restored }) {
  let disposed = false
  let worker
  let surface
  function mount() {
    const canvas = document.createElement('canvas')
    host.replaceChildren(canvas)
    return canvas
  }
  async function local() {
    if (disposed) return
    if (worker) {
      worker.onmessage = worker.onerror = null
      worker.terminate()
      worker = null
      // Retire the old draw callback before a new surface starts loading.
      lost()
    }
    const canvas = mount()
    try {
      const { createSurface } = await import('./globeSurface')
      if (disposed) return
      surface = createSurface(canvas, image)
      canvas.addEventListener('webglcontextlost', lost)
      canvas.addEventListener('webglcontextrestored', restored)
      ready((state) => {
        const pins = surface.draw(state)
        if (pins) present(pins)
      })
    } catch {
      lost()
    }
  }
  async function start() {
    const canvas = mount()
    if (!canvas.transferControlToOffscreen || !window.Worker || !window.createImageBitmap) return local()
    try {
      const bitmap = await createImageBitmap(image)
      if (disposed) return bitmap.close()
      worker = new Worker(new URL('./globeWorker.js', import.meta.url), { type: 'module' })
      worker.onerror = (event) => {
        event.preventDefault()
        local()
      }
      worker.onmessage = ({ data }) => {
        if (data === 'ready') ready((state) => worker.postMessage(state))
        else if (data === 'unavailable') local()
        else if (data === 'lost') lost()
        else if (data === 'restored') restored()
        else present(data)
      }
      const offscreen = canvas.transferControlToOffscreen()
      worker.postMessage({ canvas: offscreen, image: bitmap }, [offscreen, bitmap])
    } catch {
      local()
    }
  }
  start()
  return () => {
    disposed = true
    if (worker) {
      worker.onmessage = worker.onerror = null
      worker.terminate()
    }
    surface?.dispose()
    const canvas = host.firstElementChild
    canvas?.removeEventListener('webglcontextlost', lost)
    canvas?.removeEventListener('webglcontextrestored', restored)
    host.replaceChildren()
  }
}

export function createGlobe(
  host,
  rotation,
  driftX,
  driftY,
  zoom,
  { onArrival, onReady, onRestore, initial },
) {
  const buttons = host.closest('.world').querySelectorAll('.node')
  let selected = initial,
    from = examples[initial],
    focused = -1
  let frame = 0,
    previous = 0,
    progress = 0.42,
    landed = 0
  let send, disconnect, width, height
  let running = false,
    busy = false,
    dirty = false,
    painted = false

  // Keep just the latest pose if a shader is compiling or a frame is slow.
  // A paused scene still renders the final position after direct input.
  function schedule() {
    if (!frame && !busy && send && width && height) frame = requestAnimationFrame(tick)
  }
  function invalidate() {
    dirty = true
    schedule()
  }
  const heading = () => blendHeading(from, examples[selected], clamp(rotation.get()))
  function tick(time) {
    frame = 0
    if (!send || !width || !height) return
    if (running && previous) {
      const elapsed = Math.min(60, time - previous)
      // Avoid drawing duplicate aircraft frames on high-refresh displays.
      if (!dirty && elapsed < 15) return schedule()
      if (progress === 1) {
        landed += elapsed
        if (landed > 440) {
          landed = 0
          progress = 0
          if (zoom.get() < 0.01) onArrival()
        }
      } else progress = Math.min(1, progress + elapsed / 8900)
    }
    previous = time
    const z = clamp(zoom.get())
    const amount = (1 - z) * 0.011
    const camera = cameraAt(heading(), driftX.get() * amount, driftY.get() * amount, z)
    const density = Math.min(
      Math.max(1.5, window.devicePixelRatio || 1),
      2,
      Math.sqrt(1100000 / (width * height)),
    )
    busy = true
    dirty = false
    send({
      width,
      height,
      density,
      camera,
      z,
      progress,
      selected,
      focused,
      running,
      reveal: clamp((rotation.get() - 0.23) / 0.72),
    })
  }

  function present(pins) {
    busy = false
    buttons.forEach(({ style }, i) => {
      const pin = pins[i]
      const state = pin ? '' : 'hidden'
      if (style.visibility !== state) style.visibility = state
      if (!pin) return
      const x = pin[0].toFixed(2) + 'px'
      const y = pin[1].toFixed(2) + 'px'
      if (style.left !== x) style.left = x
      if (style.top !== y) style.top = y
    })
    if (!painted) {
      painted = true
      host.firstElementChild.dataset.ready = 'true'
      onReady(true)
    }
    if (running || dirty) schedule()
  }

  function clear() {
    send = null
    busy = false
    cancelAnimationFrame(frame)
    frame = 0
    painted = false
    if (host.firstElementChild) delete host.firstElementChild.dataset.ready
    for (const pin of buttons) {
      pin.style.left = ''
      pin.style.top = ''
      pin.style.visibility = ''
    }
  }

  const resize = new ResizeObserver(([entry]) => {
    width = entry.contentRect.width
    height = entry.contentRect.height
    invalidate()
  })
  resize.observe(host)
  const unsubscribe = [rotation, driftX, driftY, zoom].map((v) => v.on('change', invalidate))
  const image = new Image()
  image.fetchPriority = 'low'
  image.onload = () => {
    disconnect = connect(host, image, {
      present,
      restored: onRestore,
      ready(draw) {
        send = draw
        busy = false
        invalidate()
      },
      lost(event) {
        event?.preventDefault()
        clear()
        onReady(false)
      },
    })
  }
  function loadSurface() {
    let retried = false
    image.onerror = () => {
      if (retried) {
        window.addEventListener('online', loadSurface, { once: true })
        return
      }
      retried = true
      image.src = '/media/route-surface.png?retry=1'
    }
    image.src = '/media/route-surface.png'
  }
  loadSurface()

  return {
    change(index, instant) {
      from = heading()
      selected = index
      landed = 0
      progress = running ? 0.17 : 0.42
      if (instant) rotation.jump(1)
      else {
        rotation.jump(0)
        rotation.set(1)
      }
      invalidate()
    },
    highlight(index) {
      focused = index
      invalidate()
    },
    play(enabled) {
      running = enabled
      previous = 0
      invalidate()
    },
    dispose() {
      window.removeEventListener('online', loadSurface)
      image.onload = image.onerror = null
      clear()
      unsubscribe.forEach((off) => off())
      resize.disconnect()
      disconnect?.()
    },
  }
}
