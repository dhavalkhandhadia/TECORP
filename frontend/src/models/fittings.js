import {chrome,graphite,group,iron,lamp,PI,rubber,steel,yellow} from './workshop'

// Rounded footprint and a much smaller bevel on the upper and lower lips.
export function slab(k,p,finish,x,y,z,w,h,d,r,b=.044) {
  const a=Math.min(b,h*.46,r*.68)
  const layer=(height,inset)=>[height,-w/2+inset,w/2-inset,d/2-inset,r-inset]
  return k.shell(p,finish,x,y,z,[
    layer(0,a),layer(.14*a,.5*a),layer(.5*a,.134*a),layer(a,0),
    layer(h-a,0),layer(h-.5*a,.134*a),layer(h-.14*a,.5*a),layer(h,a),
  ],7,4)
}

export function bolt(k,p,x,y,z,r=.039,axis='z'){
  k.cyl(p,steel,x,y,z,r,.024,axis,10)
  const next=r*.38
  k.cyl(p,iron,x+(axis==='x'?next:0),y+(axis==='y'?next:0),z+(axis==='z'?next:0),r*.55,.012,axis,6)
}

export function lampButton(k,p,x,y,z,color,lit,r=.068){
  const {cyl,ring,drum}=k
  cyl(p,rubber,x,y,z,r*1.31,.065,'z',18)
  ring(p,iron,x,y,z+.038,r*1.079,r*.125,'z',18)
  drum(p,lit?lamp(color):color,x,y,z+.043,r,.072,r*.4,'z',20)
  if(lit)k.ball(p,lamp(0xffffff),x-r*.25,y+r*.29,z+.079,r*.14,r*.12,.003,8)
}

export function bollard(k,p,x,z,height=.862) {
  const {drum,cyl,shadow}=k
  shadow(p,x,.021,z,.633,.633,.39)
  cyl(p,iron,x,.046,z,.177,.092,'y',20)
  cyl(p,graphite,x,.114,z,.123,.129,'y',18)
  drum(p,yellow,x,height/2+.046,z,.094,height-.083,.084,'y',22)
  cyl(p,0xffe593,x,height*.72,z,.096,.052,'y',18)
}

// A single continuous swept pipe. Interpolating the corners explicitly
// keeps straight runs straight and gives every elbow a constant radius.
export function pipe(k,p,c,points,r,bend=r*2,sides=16){
  const smooth=[points[0]]
  function offset(a,b) {
    const d=b.map((n,i)=>n-a[i])
    const s=Math.min(.445,bend/Math.hypot(...d))
    return a.map((n,i)=>n+s*d[i])
  }
  for(let i=1;i<points.length-1;i++){
    const middle=points[i],a=offset(middle,points[i-1]),b=offset(middle,points[i+1])
    for(let j=0;j<=6;j++){
      const t=j/6
      smooth.push(a.map((v,k)=>(1-t)**2*v+2*(1-t)*t*middle[k]+t*t*b[k]))
    }
  }
  smooth.push(points.at(-1))
  return k.hose(p,c,smooth,r,sides,Math.max(10,smooth.length*3))
}

export function pipeFoot(k,g,x,z,y,r=.15){
  const {cyl}=k
  cyl(g,steel,x,y+.062,z,r*1.58,.118,'y',26)
  cyl(g,chrome,x,y+.008,z,r*1.826,.018,'y',26)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    cyl(g,iron,x+r*1.29*Math.cos(a),y+.138,z+r*1.29*Math.sin(a),.023,.044,'y',6)
  }
}
export function placard(k,p,x,y,z,w,h,text,base='#e8e1c8',color='#15414a'){
  const label=group(p,x,y,z)
  k.decal(label,0,0,0,w,h,(ctx,W,H)=>{
    ctx.fillStyle=base;ctx.fillRect(0,0,W,H)
    ctx.font='700 '+Math.round(H*.61)+'px sans-serif'
    ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(text,W/2,H*.728,W*.87)
  },192,false)
  return label
}
