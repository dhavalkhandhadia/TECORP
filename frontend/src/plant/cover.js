// Covers share a fixed camera. Only the moving cover and its pushbuttons
// occupy the atlas. The cabinet behind it remains completely stationary.
export function drawCover(canvas, atlas, position, running, key) {
  if (!canvas || !atlas) return
  const open = Math.round(position)
  let frame = open
  if (open === 0) {
    if (key === 'start') frame = running ? 15 : 14
    else if (key === 'stop') frame = 17
    else if (running) frame = 16
  } else if (open >= 14) frame = -1
  if (canvas.dataset.frame === String(frame)) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0,0,560,700)
  if(frame>=0)ctx.drawImage(atlas,(frame%6)*560,Math.floor(frame/6)*700,560,700,0,0,560,700)
  canvas.dataset.frame=String(frame)
}
