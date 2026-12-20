// Counter-clockwise swept blades behind the stationary grille. Draw only
// in the gaps of the guard, retaining the original metalwork and its glints.
// The two motors are viewed at different angles to the shaft.
export const masks={
  pump:{x:830,y:598,w:252,h:326,rings:[.319,.49,.674,.864],spokes:4},
  lock:{x:841,y:683,w:136,h:264,rings:[.326,.454,.598,.741,.885],spokes:6}
}
export function rotor(canvas,key){
  const {w,h,rings,spokes}=masks[key]
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  const edge=ctx.createRadialGradient(0,0,.37,0,0,1)
  edge.addColorStop(0,'#03020297')
  edge.addColorStop(.46,'#0000')
  edge.addColorStop(.74,'#0001')
  edge.addColorStop(1,'#010202db')
  const tau=2*Math.PI
  const cap=new Path2D()
  let inner=.32
  for(const radius of [...rings.slice(1),.975]){
    cap.moveTo(inner,0)
    cap.arc(0,0,inner,0,tau)
    cap.moveTo(radius-.022,0)
    cap.arc(0,0,radius-.022,0,tau)
    inner=radius+.022
  }
  const sectors=new Path2D()
  for(let i=0;i<spokes;i++){
    const t=i*tau/spokes
    sectors.moveTo(0,0)
    sectors.arc(0,0,1,t+.035,t+tau/spokes-.035)
    sectors.closePath()
  }
  // The lighting of a twisted blade depends on its angle under the fixed
  // strip light. Depth across the chord changes the specular highlight.
  const blade=new Path2D('M.19 -.01 C.42 -.22 .67 -.25 .884 -.139 Q.975 -.072 .964 .1 Q.954 .187 .919 .243 C.591 .061 .505 .225 .207 .137 Z')
  function paint(phase,speed){
    const ctxWidth=canvas.width,ctxHeight=canvas.height
    ctx.clearRect(0,0,ctxWidth,ctxHeight)
    if(speed<.005)return
    ctx.save()
    ctx.translate(w,h)
    ctx.scale(w,h)
    ctx.clip(cap,'evenodd')
    ctx.clip(sectors)
    ctx.globalAlpha=Math.min(1,speed*5)
    ctx.fillStyle='#120f0e'
    ctx.fillRect(-1,-1,2,2)
    const exposure=speed>.54?4:speed>.23?2:1
    ctx.globalAlpha=Math.min(1,speed*7)/exposure
    for(let pass=0;pass<exposure;pass++){
      for(let j=0;j<7;j++){
        const a=j*tau/7+phase+.21*speed*(pass/(exposure-1||1)-.5)
        ctx.save()
        ctx.rotate(a)
        const light=.34+.66*Math.pow(.5+.5*Math.cos(2*a-.31),2)
        const tone=value=>{
          const r=Math.round(15+light*value)
          return 'rgb('+r+','+Math.round(.866*r)+','+Math.round(.779*r)+')'
        }
        const g=ctx.createLinearGradient(.34,-.12,.4,.22)
        g.addColorStop(0,tone(17))
        g.addColorStop(.18,tone(72))
        g.addColorStop(.41,tone(111))
        g.addColorStop(.95,tone(18))
        ctx.fillStyle=g
        ctx.fill(blade)
        ctx.restore()
      }
    }
    ctx.globalAlpha=Math.min(1,speed*6)
    ctx.fillStyle=edge
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  return paint
}
