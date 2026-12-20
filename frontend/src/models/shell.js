import { BufferAttribute, BufferGeometry } from 'three'

// A loft through horizontal cross sections. Consecutive profiles share
// edges and normals, including the seam at the back. Useful for continuous
// castings, pressed bodywork and a tapered or curved roof.
// A section is [height, left, right, half-depth, radiusX, radiusZ].
export function shellGeometry(levels,arcs=6,edges=6,shape) {
  const xyz=[],uv=[],indices=[]
  const points=(arcs+edges)*4
  const stride=points+1
  let distance=0,maxWidth=0,maxDepth=0
  function vertex(x,y,z,row,col){
    const point=shape?shape(x,y,z):[x,y,z]
    xyz.push(...point)
    uv.push(col/points,distance)
    if(col<points&&row){
      const a=(row-1)*stride+col,b=a+stride
      indices.push(a,b,a+1,b,b+1,a+1)
    }
  }
  let previous
  for(let row=0;row<levels.length;row++){
    const [y,left,right,d,rx,rz=rx]=levels[row]
    const w=(right-left)*.5
    const c=(right+left)*.5
    maxWidth=Math.max(w,maxWidth)
    maxDepth=Math.max(d,maxDepth)
    if(previous)distance+=Math.hypot(y-previous.y,d-previous.d,w-previous.w)
    previous={y,w,d}
    let j=0
    for(let quadrant=0;quadrant<4;quadrant++){
      const h=quadrant===0||quadrant===3?1:-1
      const v=quadrant<2?1:-1
      for(let i=0;i<=arcs;i++){
        const angle=(quadrant+i/arcs)*Math.PI*.5
        vertex(c+h*(w-rx)+Math.cos(angle)*rx,y,v*(d-rz)+Math.sin(angle)*rz,row,j++)
      }
      for(let i=1;i<edges;i++) {
        const u=1-i*2/edges
        if(quadrant%2===0)vertex(c+h*(w-rx)*u,y,v*d,row,j++)
        else vertex(c+h*w,y,v*(d-rz)*u,row,j++)
      }
    }
    vertex(right,y,d-rz,row,j)
  }
  for(let i=1;i<uv.length;i+=2)uv[i]/=distance
  const charts=[[xyz.length/3,4*(maxWidth+maxDepth),distance]]
  const sides=xyz.length/3
  for(const end of [0,levels.length-1]){
    const [y,l,r,d]=levels[end]
    const start=xyz.length/3
    xyz.push((l+r)*.5,y,0)
    uv.push(.5,.5)
    for(let j=0;j<points;j++){
      const t=(end*stride+j)*3
      xyz.push(xyz[t],xyz[t+1],xyz[t+2])
      uv.push((xyz[t]-l)/(r-l),xyz[t+2]/(2*d)+.5)
      const a=start+1+j,b=start+1+(j+1)%points
      indices.push(start,end?b:a,end?a:b)
    }
    charts.push([xyz.length/3,r-l,2*d])
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(xyz),3))
  g.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2))
  g.setIndex(indices)
  g.computeVertexNormals()
  const normal=g.attributes.normal
  for(let a=0;a<sides;a+=stride){
    const b=a+points
    const x=normal.getX(a)+normal.getX(b),y=normal.getY(a)+normal.getY(b),z=normal.getZ(a)+normal.getZ(b)
    normal.setXYZ(a,x,y,z)
    normal.setXYZ(b,x,y,z)
  }
  g.normalizeNormals()
  g.userData.charts=charts
  return g
}
