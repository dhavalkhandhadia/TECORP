// Dimensions are in the plate's 1536 × 1024 coordinate system. The lug is
// 66 units thick. Open before crossing its right edge, then close the teeth
// against its two faces. The same travel is reversible under the pointer.
const tau=2*Math.PI
const rad=Math.PI/180
const limit=x=>Math.max(0,Math.min(1,x))
function ease(t,a,b){
  const f=limit((t-a)/(b-a))
  return f*f*(3-2*f)
}
export function clampPose(distance){
  const t=limit(distance)
  const approach=ease(t,.025,.303)
  const insert=ease(t,.46,.855)
  const lift=ease(t,.176,.486)
  const squeeze=ease(t,0,.385)
  const closed=ease(t,.815,.989)
  const spread=-9.02+13.54*squeeze-5.28*closed
  const tilt=-1.4*(1-lift)+1.2*Math.sin(Math.PI*lift)
  return {
    x:543+85*approach-193*insert, y:681-137.4*lift+Math.sin(Math.PI*approach)*7.7,
    upper:(tilt+spread)*rad,lower:(tilt-spread)*rad,
    pressed:t>=.982,
  }
}

function point(x,y,angle,px,py){
  return [x+.95*(Math.cos(angle)*px-Math.sin(angle)*py),y+Math.sin(angle)*px+Math.cos(angle)*py]
}

function ribbon(tx,ty,t){
  const [a,b,c,d]=tx
  const [e,f,g,h]=ty
  const k=1-t
  const x=a*k*k*k+3*b*k*k*t+3*c*k*t*t+d*t*t*t
  const y=e*k*k*k+3*f*k*k*t+3*g*k*t*t+h*t*t*t
  const dx=(b-a)*k*k+2*(c-b)*k*t+(d-c)*t*t
  const dy=(f-e)*k*k+2*(g-f)*k*t+(h-g)*t*t
  const length=Math.hypot(dx,dy)||1
  return {x,y,nx:dy/length,ny:-dx/length}
}

// A swept rubber lead, tangent to both strain reliefs. Light is evaluated
// across the round section in the direction of the overhead strip.
function flex(ctx,pose,lag){
  const [x,y]=point(pose.x,pose.y,pose.lower,524,142)
  const end=1256
  const dx=end-x
  const bend=(.58+pose.lower)
  const reach=dx*.365
  const mx=x+.601*dx+lag*6
  const my=Math.min(982,Math.max(906+lag*9, y+68))
  const ax=[x,x+Math.cos(bend)*reach,mx-dx*.35,mx],ay=[y,y+Math.sin(bend)*reach,my,my]
  const bx=[mx,mx+dx*.317,end,end],by=[my,my,my-95,698]
  const points=[]
  for(let j=0;j<=74;j++){
    const t=j/37
    points.push(t<=1?ribbon(ax,ay,t):ribbon(bx,by,t-1))
  }
  ctx.save()
  ctx.lineCap='butt'
  ctx.lineWidth=61
  ctx.beginPath()
  for(const p of points)ctx.lineTo(p.x,p.y)
  ctx.strokeStyle='#140f0c'
  ctx.shadowColor='#100a06b3'
  ctx.shadowBlur=12
  ctx.shadowOffsetY=9
  ctx.stroke()
  ctx.restore()

  const r=29.9
  const tones=[[0,.03],[.055,.07],[.18,.053],[.38,.107],[.54,.136],[.71,.14],[.83,.127],[.92,.083],[1,.057]]
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j]
    const gradient=ctx.createLinearGradient(a.x-r*a.nx,a.y-r*a.ny,a.x+r*a.nx,a.y+r*a.ny)
    for(const [f,base] of tones){
      const u=f*2-1
      const z=Math.sqrt(Math.max(0,1-u*u))
      const shine=Math.pow(Math.max(0,.616*a.nx*u-.38*a.ny*u+.69*z),19)*.218
      const rim=Math.pow(Math.max(0,.917*a.nx*u-.422*a.ny*u+.23*z),19)*.426
      const edge=Math.pow(Math.max(0,-.738*a.nx*u-.28*a.ny*u+.556*z),9)*.37
      const level=255*(base+shine+rim+edge)
      gradient.addColorStop(f,'rgb('+Math.floor(level*1.09)+','+Math.floor(level*.992)+','+Math.floor(level*.957)+')')
    }
    ctx.fillStyle=gradient
    ctx.beginPath()
    ctx.moveTo(a.x-r*a.nx+1.5*a.ny,a.y-r*a.ny-1.5*a.nx)
    ctx.lineTo(a.x+r*a.nx+1.5*a.ny,a.y+r*a.ny-1.5*a.nx)
    ctx.lineTo(b.x+r*b.nx,b.y+r*b.ny)
    ctx.lineTo(b.x-r*b.nx,b.y-r*b.ny)
    ctx.closePath()
    ctx.fill()
  }
  ctx.save()
  ctx.translate(end,682)
  const g=ctx.createLinearGradient(-42,0,42,0)
  for(const [x,c] of [[0,'#271d16'],[.09,'#7c6658'],[.17,'#43382d'],[.3,'#2d2620'],[.51,'#997f69'],[.7,'#d3b99d'],[.8,'#564339'],[1,'#221a18']])g.addColorStop(x,c)
  ctx.fillStyle=g
  for(let i=0;i<3;i++){
    ctx.fillRect(-40,i*8,80,7)
    ctx.fillStyle='#100c09'
    ctx.fillRect(-40,i*8+6,80,3)
    ctx.fillStyle=g
  }
  ctx.restore()
}

function coil(ctx,pose){
  const top=-97+Math.sin(pose.upper)*163
  const bottom=63+Math.sin(pose.lower)*163
  const n=7
  const step=(bottom-top)/n
  ctx.save()
  ctx.translate(165,top)
  const nickel=ctx.createLinearGradient(-41,0,41,0)
  const colors=['#514636','#453226','#221410','#c69661','#fff6d9','#b5a196','#6c4930','#36271b','#9f896c','#362c22']
  colors.forEach((value,i)=>nickel.addColorStop(i/(colors.length-1),value))
  ctx.fillStyle='#160e08'
  ctx.beginPath()
  ctx.roundRect(-36,-15,72,step*n+30,22)
  ctx.fill()
  ctx.lineCap='round'
  for(let i=-1;i<=n+1;i++){
    const y=i*step
    ctx.beginPath()
    ctx.moveTo(-34,y+.29*step)
    ctx.bezierCurveTo(-18,y+.23*step,23,y-.11*step,34,y-.28*step)
    ctx.lineWidth=17
    ctx.strokeStyle='#130e0c'
    ctx.stroke()
    ctx.strokeStyle=nickel
    ctx.lineWidth=14
    ctx.stroke()
    ctx.save()
    ctx.translate(0,-1)
    ctx.beginPath()
    ctx.moveTo(-17,y+.09*step)
    ctx.lineTo(-3,y-.05*step)
    ctx.lineWidth=1.7
    ctx.strokeStyle='#fff3cecc'
    ctx.stroke()
    ctx.restore()
    ctx.beginPath()
    ctx.moveTo(-34,y+.29*step)
    ctx.bezierCurveTo(-18,y+.23*step,23,y-.11*step,34,y-.28*step)
    ctx.save()
    ctx.translate(0,-3)
    ctx.strokeStyle='#f9edda8c'
    ctx.lineWidth=3.3
    ctx.stroke()
    ctx.translate(0,9)
    ctx.strokeStyle='#0f0b08eb'
    ctx.lineWidth=6
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}

const sheets=[1,2,0,3,4]
function casting(ctx,texture,upper,angle){
  const x=upper?864:0
  const y=upper?-258:-118
  const row=limit((angle/rad+12)/24)*4
  const low=Math.floor(row)
  const blend=row-low
  ctx.save()
  ctx.rotate(angle)
  ctx.drawImage(texture,x,sheets[low]*384,864,384,-292,y,864,384)
  if(blend>0){
    ctx.globalAlpha=blend
    ctx.drawImage(texture,x,sheets[low+1]*384,864,384,-292,y,864,384)
    ctx.globalAlpha=1
  }
  if(!upper){
    ctx.translate(385,96)
    ctx.rotate(.106)
    ctx.font='800 25px Arial, sans-serif'
    ctx.fillStyle='#322417'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillText('TEC',0,1)
  }
  ctx.restore()
}

function lens(ctx,x,y,on){
  const lit=on?['#003800','#00c83d','#b6ffbc']:['#0b0806','#2a0905','#30100b']
  ctx.save()
  ctx.translate(x,y)
  ctx.fillStyle='#110e0c'
  ctx.beginPath()
  ctx.ellipse(0,0,54.6,55.6,0,0,tau)
  ctx.fill()
  const g=ctx.createRadialGradient(0,0,2,0,0,54)
  g.addColorStop(0,lit[2])
  g.addColorStop(.26,lit[1])
  g.addColorStop(.83,lit[0])
  g.addColorStop(1,'#0e0a08')
  ctx.fillStyle=g
  ctx.fill()
  ctx.lineWidth=.9
  ctx.strokeStyle=on?'#a2ff8b63':'#96412228'
  for(let r=6;r<54;r+=2.56){
    ctx.beginPath()
    ctx.arc(0,0,r,0,tau)
    ctx.stroke()
  }
  if(on){
    ctx.shadowBlur=19
    ctx.shadowColor='#5fff8a'
    ctx.fillStyle='#edffdf'
    ctx.beginPath()
    ctx.arc(0,0,5.2,0,tau)
    ctx.fill()
    ctx.shadowBlur=0
  }
  ctx.fillStyle='#fff1c820'
  ctx.beginPath()
  ctx.arc(0,0,49,-1.15,-.5)
  ctx.lineTo(3,-7)
  ctx.fill()
  ctx.restore()
}

export function drawClamp(ctx,texture,pose,lag,contact){
  ctx.clearRect(0,0,1536,1024)
  if(contact){
    lens(ctx,1189,403,true)
    lens(ctx,1341,401,false)
  }
  const grip=limit((537-pose.x)/84)
  if(grip){
    ctx.save()
    ctx.globalAlpha=grip
    const shade=ctx.createLinearGradient(0,510,0,577)
    shade.addColorStop(0,'#0f0705b8')
    shade.addColorStop(.25,'#2b170b4a')
    shade.addColorStop(.76,'#46210612')
    shade.addColorStop(1,'#0b040353')
    ctx.fillStyle=shade
    for(let i=-25;i<=0;i++){
      ctx.globalAlpha=grip*ease(i,-25,1)
      ctx.fillRect(pose.x-250+i,510,1,67)
    }
    ctx.globalAlpha=grip
    ctx.fillRect(pose.x-249,510,599-pose.x,67)
    ctx.restore()
  }
  flex(ctx,pose,lag)
  ctx.save()
  ctx.translate(pose.x,pose.y)
  ctx.scale(.95,1)
  coil(ctx,pose)
  casting(ctx,texture,false,pose.lower)
  casting(ctx,texture,true,pose.upper)
  ctx.restore()
}
