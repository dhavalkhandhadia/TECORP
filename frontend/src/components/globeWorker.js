import { createSurface } from './globeSurface'

let surface
self.onmessage = ({ data }) => {
  if (data.canvas) {
    const { canvas, image } = data
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      self.postMessage('lost')
    })
    canvas.addEventListener('webglcontextrestored', () => self.postMessage('restored'))
    try {
      surface = createSurface(canvas, image)
      self.postMessage('ready')
    } catch {
      self.postMessage('unavailable')
    } finally {
      image.close()
    }
  } else {
    const pins = surface.draw(data)
    if (pins) self.postMessage(pins)
  }
}
