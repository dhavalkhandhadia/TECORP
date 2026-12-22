import { Mesh, PlaneGeometry, PointLight, ShadowMaterial } from 'three'
import { studio } from './studio'
import { chrome, ease, group, iron, limit, rubber, steel, workshop } from './workshop'
import { dispatchVan } from './dispatchVan'
import { packingLine } from './packingLine'
import { desk } from './dispatchDesk'
import { inkMark } from './packingSlips'

const warmWhite = 0xe8e5dc
const alloy = [0xb7b4ab,'metal']
const gunmetal = [0x565755,'metal']

function conveyor(k,p) {
  const {box, cyl, drum, shadow} = k
  const line=group(p)
  const length=16.605
  const start=-12.12
  const mid=start+length/2
  box(line,rubber,mid,.813,0,length,.065,1.896,.019)
  for(let i=0;i<77;i++) {
    const x=start+.127+i*.215
    cyl(line,i%7===4?alloy:steel,x,.919,0,.101,1.81,'z',28)
    for(const s of [-1,1]) {
      cyl(line,gunmetal,x,.919,s*.918,.1,.034,'z',20)
      cyl(line,chrome,x,.919,s*.942,.055,.039,'z',16)
    }
  }
  for(const s of [-1,1]) {
    const z=s*1.023
    box(line,gunmetal,mid,.789,z,length,.255,.153,.022)
    box(line,warmWhite,mid,.786,s*1.068,length,.207,.115,.024,2)
    box(line,chrome,mid,.929,z,length,.043,.164,.012)
    box(line,iron,mid,.655,z,length-.061,.037,.131,.009)
    box(line,0xe89f12,mid,.731,s*1.126,length-.081,.023,.008,.003)
    for(let i=0;i<19;i++) {
      const x=start+.11+i*.877
      cyl(line,iron,x,.817,s*1.13,.042,.012,'z',16)
      cyl(line,chrome,x,.817,s*1.146,.031,.028,'z',6)
      cyl(line,gunmetal,x,.817,s*1.162,.012,.008,'z',6)
    }
    for(let i=0;i<7;i++){
      const x=start+.41+i*2.613
      box(line,alloy,x,.442,s*.906,.139,.58,.148,.017)
      box(line,iron,x,.661,s*.917,.293,.138,.187,.019)
      box(line,gunmetal,x,.341,s*.981,.043,.364,.006)
      box(line,iron,x,.178,s*.909,.166,.052,.166,.012)
      cyl(line,steel,x,.114,s*.907,.046,.122,'y',12)
      drum(line,rubber,x,.039,s*.909,.137,.071,.017,'y',20)
      shadow(line,x,.008,s*.909,.84,.436,.48)
      if(s===1)box(line,iron,x,.337,0,.104,.086,1.743,.019)
    }
  }
  return line
}

// Neutral bounced light, a broad white key and a cool rim keep the paper
// distinct from the coated rails. The only ground surface is a shadow.
function lightBox(s) {
  const lights=s.scene.children.filter(n=>n.isDirectionalLight)
  if(!lights.length)return
  const [key,rim,fill]=lights
  s.renderer.toneMappingExposure=.925
  s.scene.environmentIntensity=.68
  const sky=s.scene.children.find(n=>n.isHemisphereLight)
  sky.intensity=.46
  sky.groundColor.setHex(0xe4d8c7)
  key.color.setHex(0xfff3df)
  key.position.set(-5,10,7.5)
  key.intensity=1.38
  key.shadow.normalBias=.007
  rim.color.setHex(0xe9f0ff)
  rim.intensity=1.44
  s.scene.remove(fill)
  const broad=new PointLight(0xfffcf6,40)
  s.scene.add(broad)
  s.camera.fov=18.8
  const plane=new Mesh(new PlaneGeometry(42,26),new ShadowMaterial({color:0x40311c,opacity:.13,depthWrite:false}))
  plane.rotation.x=-Math.PI/2
  plane.receiveShadow=true
  s.scene.add(plane)
  return {
    track(x) { broad.position.set(x-2.54,4.56,4.13) },
    dispose() { plane.material.dispose(); plane.geometry.dispose() },
  }
}

export async function prepareConsignment() {
  const mark=await inkMark()
  return (canvas,invalidate)=>makeConsignment(canvas,invalidate,mark)
}

export function makeConsignment(canvas,invalidate,mark) {
  const s=studio(canvas,{span:24,center:-1,shadowSize:1536,perspective:true})
  const lights=lightBox(s)
  const k=workshop('consignment',2048)
  const root=group(s.scene)
  conveyor(k,root)
  const stationery=desk(k,root,mark)
  const pack=packingLine(k,root,mark)
  const van=dispatchVan(k,root,mark)
  pack(2,1.426)
  k.finish(root,invalidate)
  let aspect=1.6
  function resize(w,h,dpr=1) {
    s.resize(w,h,dpr)
    aspect=w/h
  }
  function draw(value) {
    const u=limit(value,0,4)
    const flip=ease(.05,.974,u)
    const pick=ease(1.077,1.948,u)
    const accept=ease(2.319,2.927,u)
    const dock=ease(3.007,3.339,u)
    const roll=ease(3.297,3.586,u)
    const turn=ease(3.43,3.929,u)
    const drive=ease(3.692,4,u)
    const x=1.426+1.642*ease(2.551,2.89,u)+3.061*roll+5.153*drive
    stationery(u)
    pack(u,x)
    van(u)
    const pan=-8.24+4.8*flip+4.866*pick+1.642*ease(2.501,2.931,u)
      +1.099*dock+1.74*roll+.933*turn+5.153*drive
    const width=Math.max(4.36+1.894*turn,(3.87+.342*pick-1.096*accept+1.384*dock+.343*turn)*aspect)
    const yaw=.453-.836*flip+.799*pick+.083*accept-1.157*dock+1.281*turn
    lights?.track(pan)
    s.view(pan,2.09+.393*pick-.772*accept-.249*turn,0,yaw,.299+.032*pick+.237*accept-.253*dock-.062*turn,width)
    s.draw()
  }
  return {root,resize,draw,dispose(){k.dispose();lights?.dispose();s.dispose()}}
}
