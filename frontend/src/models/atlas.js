import { Vector3 } from 'three'

// Keep the original UVs of each primitive. Boxes and cylinders have separate
// charts for the faces and caps. The offline light baker and the viewer
// build the same layout. No UV or model file has to cross the network.
export function lightAtlas(side=2048) {
  const charts=[]
  function tile(uv,start,end,width,height) {
    const w=Math.max(1,Math.round(width*1000))
    const h=Math.max(1,Math.round(height*1000))
    charts.push({uv,start,end,w,h,swapped:h>w})
  }
  function include(item,uv,offset) {
    const g=item.geometry
    const {x,y,z}=new Vector3().setFromMatrixScale(item.matrixWorld)
    const p=g.parameters
    const src=g.attributes.uv
    uv.set(src.array,offset*2)
    const area=(w,h)=>tile(uv,offset,offset+src.count,w,h)
    if(g.type==='RoundedBoxGeometry'||g.type==='BoxGeometry'){
      const w=x*p.width,h=y*p.height,d=z*p.depth
      const sizes=[[d,h],[w,d],[w,h]]
      const count=src.count/6
      for(let i=0;i<6;i++)tile(uv,offset+i*count,offset+(i+1)*count,...sizes[i>>1])
    }else if(g.type==='CylinderGeometry'){
      const n=p.radialSegments
      let start=offset
      const r=(x+z)/2
      tile(uv,start,start+2*(n+1),r*Math.PI*2,y)
      start+=2*(n+1)
      for(const cap of [p.radiusTop,p.radiusBottom])if(cap>0){
        tile(uv,start,start+2*n+1,2*r*cap,2*r*cap)
        start+=2*n+1
      }
    }else if(g.type==='LatheGeometry'){
      const path=p.points
      const distance=[0]
      let r=0
      for(let i=1;i<path.length;i++){
        r=Math.max(r,path[i].x)
        distance.push(distance[i-1]+path[i].distanceTo(path[i-1]))
      }
      const length=distance.at(-1)
      for(let i=0;i<src.count;i++)uv[(offset+i)*2+1]=distance[i%path.length]/length
      area(5.76*r*x,length*y)
    }else if(g.type==='TorusGeometry')area(p.arc*p.radius*x,2*Math.PI*p.tube*y)
    else if(g.type==='TubeGeometry')area(p.path.getLength()*x,Math.PI*2*p.radius*y)
    else if(g.type==='CapsuleGeometry')area(Math.PI*2*p.radius*x,(p.height+Math.PI*p.radius)*y)
    else if(g.type==='SphereGeometry'){
      for(let i=0;i<src.count;i++){
        const j=(offset+i)*2
        uv[j]=Math.min(1,Math.max(0,uv[j]))
      }
      area(4.7*x,Math.PI*y)
    }else if(g.userData.charts){
      let start=offset
      for(const [end,w,h] of g.userData.charts){
        tile(uv,start,offset+end,w*x,h*y)
        start=offset+end
      }
    }else if(g.userData.surfaceSize)area(...g.userData.surfaceSize)
    else throw new Error('Missing texture coordinates for '+g.type)
  }
  function pack() {
    charts.sort((a,b)=>Math.min(b.w,b.h)-Math.min(a.w,a.h)||Math.max(b.w,b.h)-Math.max(a.w,a.h))
    function layout(density){
      let x=0,y=0,row=0
      for(const f of charts) {
        const w=Math.max(4,Math.ceil(Math.max(f.w,f.h)*density/1000))
        const h=Math.max(4,Math.ceil(Math.min(f.w,f.h)*density/1000))
        if(w+5>side)return false
        if(x+w+5>side){x=0;y+=row;row=0}
        if(y+h+5>side)return false
        Object.assign(f,{x:x+2.5,y:y+2.5,width:w,height:h})
        x+=w+5
        row=Math.max(row,h+5)
      }
      return true
    }
    let low=1,high=200
    while(low+1<high){
      const mid=Math.floor((low+high)/2)
      if(layout(mid))low=mid
      else high=mid
    }
    if(!layout(low))throw new Error('Model texture atlas is full')
    let key=17
    for(const {x,y,width,height,swapped,uv,start,end} of charts){
      key=(Math.imul(key,31)+width*13+height*3+(swapped?1:0))>>>0
      for(let i=start*2;i<end*2;i+=2){
        const s=uv[i],t=uv[i+1]
        uv[i]=(x+width*(swapped?t:s))/side
        uv[i+1]=(y+height*(swapped?s:t))/side
      }
    }
    charts.length=0
    return key.toString(36)
  }
  return {include,pack}
}
