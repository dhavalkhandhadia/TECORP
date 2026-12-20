import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CatmullRomCurve3,
  Color, CylinderGeometry, Group, LatheGeometry, Matrix3, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry,
  TubeGeometry, Vector2, Vector3,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { lightAtlas } from './atlas'
import { finishes } from './finishes'
import { shellGeometry } from './shell'

// Local coordinates are metres, Y up. A joint is a moving assembly. All
// other geometry is welded into a small number of static batches at build.
export const PI = Math.PI
export const half = PI/2
export const turn = PI*2
export const steel = [0xb9c1c8,'metal']
export const chrome = [0xe1e4e6,'metal']
export const iron = [0x525966,'metal']
export const rubber = [0x222329,'rubber']
export const graphite = 0x343741
export const ink = 0x163149
export const yellow = 0xffb315
export const amber = 0xff870d
export const coral = 0xeb4924
export const ivory = 0xf2e6ce
export const teal = 0x008a8b
export const windowGlass = [0x25425a,'glass']
export const lamp = hex => [hex,'light']

export const limit = (n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
export const lerp = (a,b,u)=>a+(b-a)*u
export const ease = (a,b,u)=>{
  const t=limit((u-a)/(b-a))
  return t*t*(3-2*t)
}
export const pulse = (n,a,b,c,d)=>ease(a,b,n)*(1-ease(c,d,n))

function node(parent,x,y,z,joint) {
  const g=new Group()
  g.position.set(x,y,z)
  if(joint)g.userData.joint=true
  parent.add(g)
  return g
}
export const group=(parent,x=0,y=0,z=0)=>node(parent,x,y,z,false)
export const joint=(parent,x=0,y=0,z=0)=>node(parent,x,y,z,true)
const up=new Vector3(0,1,0)

export function workshop(name, side=2048) {
  const atlas=lightAtlas(side)
  const cache=new Map()
  const resources = new Set()
  function keep(item) {resources.add(item);return item}
  function geometry(key,build) {
    if(!cache.has(key))cache.set(key,build())
    return cache.get(key)
  }
  const materials={
    paint:keep(new MeshStandardMaterial({roughness:.43,metalness:.055,vertexColors:true})),
    metal:keep(new MeshStandardMaterial({roughness:.36,metalness:.74,vertexColors:true})),
    glass:keep(new MeshStandardMaterial({roughness:.22,metalness:.29,vertexColors:true})),
    kraft:keep(new MeshStandardMaterial({roughness:.83,metalness:0,vertexColors:true})),
    rubber:keep(new MeshStandardMaterial({roughness:.82,metalness:.01,vertexColors:true})),
    light:keep(new MeshBasicMaterial({vertexColors:true})),
  }
  function part(parent,shape,finish,x,y,z){
    const [color,name]=Array.isArray(finish)?finish:[finish,'paint']
    const m=new Mesh(shape,materials[name])
    m.userData.paint=new Color(color)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  // The depth of an inset glass pane or a pressed panel is independent
  // from the radius of its corners. Scale a unit fillet along each axis.
  function shell(p,c,x,y,z,levels,arcs,edges,shape){
    const g=shellGeometry(levels,arcs,edges,shape)
    cache.set(g.uuid,g)
    return part(p,g,c,x,y,z)
  }
  function soft(p,c,x,y,z,w,h,d,r,s=3){
    const [rx,ry,rz]=r.map((n,i)=>Math.min(n,[w,h,d][i]*.499))
    const key=['soft',w,h,d,rx,ry,rz,s].join()
    const shape=geometry(key,()=>new RoundedBoxGeometry(w/rx,h/ry,d/rz,s,1))
    const m=part(p,shape,c,x,y,z)
    m.scale.set(rx,ry,rz)
    return m
  }
  function box(p,c,x,y,z,w,h,d,r=0,s=1){
    const shape=r?geometry(['b',w,h,d,r,s].join(),()=>new RoundedBoxGeometry(w,h,d,s,r))
      :geometry('cube',()=>new BoxGeometry())
    const m=part(p,shape,c,x,y,z)
    if(!r)m.scale.set(w,h,d)
    return m
  }
  function cyl(p,c,x,y,z,r,h,axis='y',s=24,top=r) {
    const shape=geometry(['c',s,top/r].join(),()=>new CylinderGeometry(top/r,1,1,s))
    const m=part(p,shape,c,x,y,z)
    m.scale.set(r,h,r)
    if(axis==='x')m.rotation.z=-half
    if(axis==='z')m.rotation.x=half
    return m
  }
  function drum(p,c,x,y,z,r,h,bevel=.025,axis='y',s=36) {
    const b=Math.min(bevel,r*.99,h*.495)
    const shape=geometry(['d',r,h,b,s].join(),()=>{
      const path=[new Vector2(0,-h/2)]
      for(let i=0;i<=3;i++){
        const a=i*PI/6
        path.push(new Vector2(r-b+Math.sin(a)*b,-h/2+b-Math.cos(a)*b))
      }
      for(let i=0;i<=3;i++){
        const a=i*PI/6
        path.push(new Vector2(r-b+Math.cos(a)*b,h/2-b+Math.sin(a)*b))
      }
      path.push(new Vector2(0,h/2))
      return new LatheGeometry(path,s)
    })
    const m=part(p,shape,c,x,y,z)
    if(axis==='x')m.rotation.z=-half
    if(axis==='z')m.rotation.x=half
    return m
  }
  function ball(p,c,x,y,z,w,h=w,d=w,s=22){
    const shape=geometry('s'+s,()=>new SphereGeometry(1,s,Math.max(6,Math.ceil(s*.64))))
    const m=part(p,shape,c,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  function rod(p,c,a,b,r,s=10,rounded=false){
    const start=new Vector3(...a),end=new Vector3(...b)
    const dir=end.clone().sub(start)
    const h=dir.length()
    const center=start.lerp(end,.5)
    let m
    if(rounded){
      const shape=geometry(['cap',r,h,s].join(),()=>new CapsuleGeometry(r,h,3,s))
      m=part(p,shape,c,center.x,center.y,center.z)
    }else m=cyl(p,c,center.x,center.y,center.z,r,h,'y',s)
    m.quaternion.setFromUnitVectors(up,dir.normalize())
    return m
  }
  function hose(p,c,points,r,sides=10,segments=points.length*4){
    const path=new CatmullRomCurve3(points.map(v=>new Vector3(...v)))
    const shape=new TubeGeometry(path,segments,r,sides,false)
    cache.set(shape.uuid,shape)
    return part(p,shape,c,0,0,0)
  }
  function ring(p,c,x,y,z,r,wire,axis='y',s=32,arc=turn){
    const shape=geometry(['r',r,wire,s,arc].join(),()=>new TorusGeometry(r,wire,8,s,arc))
    const m=part(p,shape,c,x,y,z)
    if(axis==='x')m.rotation.y=half
    if(axis==='y')m.rotation.x=half
    return m
  }
  // Small decals are drawn locally. They never request fonts or textures.
  function decal(p,x,y,z,w,h,draw,res=256,transparent=true) {
    const el=document.createElement('canvas')
    el.width=res
    el.height=Math.max(8,Math.round(res*h/w))
    const ctx=el.getContext('2d')
    draw(ctx,el.width,el.height)
    const map=keep(new CanvasTexture(el))
    map.colorSpace=SRGBColorSpace
    map.anisotropy=4
    const mat=keep(new MeshBasicMaterial({map,transparent,depthWrite:!transparent,toneMapped:false}))
    const m=new Mesh(keep(new PlaneGeometry(w,h)),mat)
    p.add(m);m.position.set(x,y,z)
    m.userData.joint=true
    return m
  }
  const shadowMaps=new Map()
  function shadow(p,x,y,z,w,d,alpha=.48){
    if(!shadowMaps.has(alpha)){
      const el=document.createElement('canvas')
      el.width=el.height=64
      const ctx=el.getContext('2d')
      const g=ctx.createRadialGradient(32,32,0,32,32,32)
      g.addColorStop(0,'#000')
      g.addColorStop(.35,'#000b')
      g.addColorStop(.75,'#0003')
      g.addColorStop(1,'#0000')
      ctx.fillStyle=g
      ctx.fillRect(0,0,64,64)
      const mat=keep(new MeshBasicMaterial({map:keep(new CanvasTexture(el)),transparent:true,opacity:alpha,depthWrite:false}))
      shadowMaps.set(alpha,mat)
    }
    const m=new Mesh(keep(new PlaneGeometry(w,d)),shadowMaps.get(alpha))
    m.rotation.x=-half
    m.position.set(x,y,z)
    m.userData.joint=true
    p.add(m)
    return m
  }

  function bake(assembly) {
    const buckets=new Map()
    assembly.updateWorldMatrix(true,true)
    const origin=new Matrix4().copy(assembly.matrixWorld).invert()
    function collect(root) {
      for (const child of [...root.children]) {
        if(child.userData.joint){
          if(child.isGroup)bake(child)
          // Preserve anchors, moving joints and transparent decals.
          if(child.parent!==assembly)assembly.attach(child)
        } else {
          if(child.isMesh){
            const mat=child.material
            if(!buckets.has(mat))buckets.set(mat,[])
            buckets.get(mat).push(child)
          } else collect(child)
          root.remove(child)
        }
      }
    }
    collect(assembly)
    for(const [material,items] of buckets){
      let points=0,indices=0
      for(const {geometry:g} of items){
        const n=g.attributes.position.count
        points+=n;indices+=g.index?.count??n
      }
      const xyz=new Float32Array(points*3), normal=new Float32Array(points*3)
      const colors=new Float32Array(points*3)
      const uv=new Float32Array(points*2)
      const triangles=points>65535?new Uint32Array(indices):new Uint16Array(indices)
      let vi=0,ti=0
      for(const item of items){
        const matrix=new Matrix4().multiplyMatrices(origin,item.matrixWorld)
        const g=item.geometry
        atlas.include(item,uv,vi)
        const pos=g.attributes.position.clone().applyMatrix4(matrix)
        const normals=g.attributes.normal.clone()
        if(g.type==='RoundedBoxGeometry'){
          const {width,height,depth}=g.parameters
          const amount=material===materials.glass?.22:material===materials.kraft?.037:.075
          const points=g.attributes.position
          for(let i=0;i<normals.count;i++){
            normals.setXYZ(i,
              normals.getX(i)+points.getX(i)*amount/width,
              normals.getY(i)+points.getY(i)*amount/height,
              normals.getZ(i)+points.getZ(i)*amount/depth)
          }
        }
        normals.applyNormalMatrix(new Matrix3().getNormalMatrix(matrix))
        xyz.set(pos.array,vi*3)
        normal.set(normals.array,vi*3)
        const color=item.userData.paint
        for(let j=0;j<pos.count;j++){
          const override=item.userData.colorAt?.(g.attributes.position,j)
          ;(override!==undefined?new Color(override):color).toArray(colors,(vi+j)*3)
          if(material===materials.glass && g.parameters?.height){
            const fraction=g.attributes.position.getY(j)/g.parameters.height
            const v=(vi+j)*3
            colors[v]*=.95+fraction
            colors[v+1]*=.94+fraction*.96
            colors[v+2]*=.88+fraction*.95
          }
        }
        if(g.index){
          for(let j=0;j<g.index.count;j++)triangles[ti++]=g.index.array[j]+vi
        }else{
          for(let j=0;j<pos.count;j++)triangles[ti++]=vi+j
        }
        vi+=pos.count
      }
      const g=keep(new BufferGeometry())
      g.setAttribute('position',new BufferAttribute(xyz,3))
      g.setAttribute('normal',new BufferAttribute(normal,3))
      g.setAttribute('color',new BufferAttribute(colors,3))
      g.setAttribute('uv',new BufferAttribute(uv,2))
      g.setIndex(new BufferAttribute(triangles,1))
      const mesh=new Mesh(g,material)
      mesh.castShadow=mesh.receiveShadow=material!==materials.light
      assembly.add(mesh)
    }
  }
  function finish(root,invalidate) {
    bake(root)
    root.userData.atlas=atlas.pack()
    root.userData.side=side
    if (name) finishes(materials,keep,name,root.userData.atlas,invalidate)
    for(const g of cache.values())g.dispose()
    cache.clear()
  }
  function dispose(){
    for(const item of resources)item.dispose()
    resources.clear()
  }
  return {box,soft,shell,cyl,drum,ball,rod,ring,hose,shadow,decal,finish,dispose}
}
