// Both sets share a pivot at (294, 423) on the dial. In the second set
// the handle hits its stop and only the hanging mass can swing freely.
export function drawSwitch(canvas, strip, held, angle) {
  const frame = held
    ? Math.round(Math.max(-5, Math.min(5, angle))) + 5
    : Math.round(Math.max(0, Math.min(90, angle)) / 3.75)
  const key = (held ? 'held-' : 'free-') + frame
  if (!canvas || !strip || canvas.dataset.frame === key) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = held ? 410 : 328
  const h = held ? 560 : 328
  const cols = held ? 4 : 5
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(
    strip, (frame % cols) * w, Math.floor(frame / cols) * h + (held ? 1640 : 0), w, h,
    held ? 18 : 0, held ? 12 : 0, w, h
  )
  canvas.dataset.frame = key
}
