// Print artwork for the sample order. The forms share the same instrument,
// range and count. Use the site's own mark at its original aspect ratio.
export async function inkMark() {
  const mark = new Image()
  mark.src = '/tec-ink.svg'
  await mark.decode().catch(() => {})
  return mark.naturalWidth ? mark : null
}

export function printMark(ctx, mark, x, y, w) {
  if (mark) ctx.drawImage(mark, x, y, w, w * 420 / 319)
}

function barcode(ctx, x, y, width, h) {
  const bars = '112131121321122314112211131214211231241131231311112321213212112313211'
  const unit = width / Array.from(bars, Number).reduce((a,b) => a+b)
  for (let i = 0; i < bars.length; i++) {
    if (!(i % 2)) ctx.fillRect(x, y, unit * bars[i], h)
    x += unit * bars[i]
  }
}

// Linework from the same front elevation as the instrument in the jaws.
function drawing(c) {
  c.save()
  c.translate(400, 570)
  c.strokeStyle = '#343638'
  c.lineWidth = 4
  const outline = (x,y,w,h,r=0) => {
    c.beginPath()
    c.roundRect(x,y,w,h,r)
    c.stroke()
  }
  const circle = (x,y,r) => {
    c.beginPath()
    c.arc(x,y,r,0,2*Math.PI)
    c.stroke()
  }
  outline(-153,-66,32,60,4)
  outline(-182,-59,29,46,4)
  outline(-192,-51,10,30,2)
  outline(-120,-120,240,240,36)
  outline(-41,120,82,35,6)
  outline(-38,155,76,23,3)
  outline(-25,178,50,44,2)
  for (const r of [110,97,83]) circle(0,0,r)
  for (const x of [-95,95]) for (const y of [-95,95]) circle(x,y,8)
  outline(-65,-35,130,60,6)
  c.font = '600 48px monospace'
  c.fillText('6.25',-56,11)
  c.lineWidth = 2.5
  for (let i=0;i<5;i++) {
    c.beginPath()
    c.moveTo(-28,188+i*8); c.lineTo(28,184+i*8)
    c.stroke()
  }
  for (let i=0;i<12;i++) {
    c.rotate(Math.PI/6)
    outline(-8,-114,16,16,3)
  }
  for (const x of [-21,0,21]) circle(x,50,6)
  c.lineWidth = 1.6
  c.strokeStyle = '#746859'
  for (const [x,y,dx,dy] of [[-244,221,195,0],[-244,-120,121,0],[-220,-120,0,341],
    [-227,-111,14,-18],[-227,341-127,14,17],[120,100,118,0],[120,-100,118,0],[222,-100,0,200]]) {
    c.beginPath()
    c.moveTo(x,y); c.lineTo(x+dx,y+dy); c.stroke()
  }
  c.restore()
}

export function partsList(mark) {
  return (c,w) => {
    c.scale(w/800, w/800)
    printMark(c,mark,54,62,86)
    c.fillStyle='#2b2a27'
    barcode(c,542,86,195,54)
    c.font='bold 92px Arial, sans-serif'
    c.fillText('Parts list',51,292)
    c.fillRect(55,340,688,5)
    c.fillRect(55,840,688,3)
    c.font='bold 40px Arial, sans-serif'
    c.fillText('Pressure transmitter',54,903)
    c.font='bold 36px monospace'
    c.fillText('01',686,903)
    c.font='31px Arial, sans-serif'
    c.fillStyle='#55514b'
    c.fillText('0–10 bar    /    4–20 mA',55,955)
    drawing(c)
  }
}

export function shippingLabel(mark) {
  return (c,w) => {
    c.scale(w/800,w/800)
    printMark(c,mark,16,11,124)
    c.fillStyle='#242322'
    c.font='bold 62px Arial, sans-serif'
    c.fillText('Thakkar Engineering',182,82,593)
    c.font='40px Arial, sans-serif'
    c.fillText('Valsad, Gujarat',184,147)
    c.fillRect(18,208,758,6)
    barcode(c,19,256,540,115)
    c.font='bold 43px monospace'
    c.fillText('1/1',648,328)
  }
}

export function approval(c,w) {
  c.scale(w/640,w/640)
  c.strokeStyle=c.fillStyle='#126242'
  c.lineWidth=10
  c.beginPath()
  c.roundRect(9,10,621,126,10)
  c.stroke()
  c.beginPath()
  c.moveTo(44,70); c.lineTo(75,99); c.lineTo(122,44)
  c.stroke()
  c.font='bold 86px Arial, sans-serif'
  c.fillText('APPROVED',151,103,444)
}

export function handling(c,w) {
  c.scale(w/300,w/300)
  c.fillStyle='#474034'
  for (const x of [48,142]) {
    c.beginPath()
    c.moveTo(x,5); c.lineTo(x+40,58); c.lineTo(x+11,58)
    c.lineTo(x+11,162); c.lineTo(x-11,162); c.lineTo(x-11,58)
    c.lineTo(x-40,58); c.closePath(); c.fill()
  }
  c.fillRect(4,175,185,14)
  c.fillRect(228,8,56,183)
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<10;i++) c.fillRect(222,18+i*17,68,i%2 ? 8 : 4)
}
