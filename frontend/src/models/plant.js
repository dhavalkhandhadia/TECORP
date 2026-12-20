import {Vector3} from 'three'
import {studio} from './studio'
import {ease,group,ivory,lerp,PI,pulse,teal,workshop,yellow} from './workshop'
import {tankDeck} from './tankDeck'
import {factory} from './factory'
import {loadingBay} from './loadingBay'
import {pumpRoom} from './pumpRoom'
import {slab} from './fittings'
import {worker} from './crew'
import {exhaust} from './mist'

// x, eye target height, z, bearing, elevation, width, minimum height.
// The long lens preserves the proportions of the illustrated model.
const views=[
  [0,.933,0,.008,.442,19.12,11.824],
  [-3.69,1.872,-2.536,.411,.632,8.848,6.38],
  [3.63,1.657,-2.576,.233,.49,8.75,6.105],
  [-3.791,1.134,2.829,-.172,.38,8.51,5.207],
  [3.792,1.117,3.397,.341,.375,7.608,4.759],
  [-2.544,2.059,-1.955,.434,.089,2.943,2.147],
  [1.76,1.307,-1.269,-.249,.081,2.365,1.938],
  [-1.981,.978,3.416,.483,.16,2.899,2.021],
  [5.915,1.475,3.215,.147,.181,2.404,1.78],
]

export const anchors=[
  [-2.553,2.249,-1.91],[1.369,1.247,-1.214],[-2.264,1.15,3.203],[5.744,1.45,3.631],
]
export const areaCount=anchors.length
// A work-area pin floats over its main machine. The inspection loupe
// instead follows the small component itself.
const stops=[
  [-4.72,2.55,-2.07],[3.834,2.415,-2.28],[-4.15,1.97,2.703],[3.62,1.522,3.722]
]

function yard(k,g){
  const {box,shadow}=k
  // The raised edge, platform and asphalt share a continuous rounded lip.
  const profile=[
    [-.796,7.484,5.51,1.239],[-.781,7.594,5.619,1.338],
    [-.73,7.724,5.749,1.463],[-.659,7.784,5.809,1.523],
    [-.565,7.826,5.851,1.565],[-.138,7.826,5.851,1.565],
    [-.044,7.811,5.836,1.55],[.013,7.766,5.791,1.505],
    [.043,7.698,5.723,1.437],[.044,7.574,5.599,1.314],
    [.029,7.543,5.568,1.282],[.002,7.522,5.547,1.261],
  ]
  const base=k.shell(g,0x34353b,0,0,0,profile.map(([h,w,d,r])=>[h,-w,w,d,r]),14,9)
  base.userData.colorAt=(pos,i)=>pos.getY(i)>.028?0x595b63:undefined
  slab(k,g,0x414149,0,-.061,0,15.08,.064,11.125,1.279,.018)
  for(let i=-4;i<=4;i++){
    box(g,0xede6dd,-.04,.012,i*1.188,.116,.014,.609)
  }
  for(let i=-2;i<=2;i++)box(g,0xe7dfca,i*.237,.015,.609,.121,.016,.616)
  for(let s of [-1,1]){
    box(g,0x929292,.737*s,.01,3.738,.041,.012,2.211)
    for(let j=0;j<3;j++)box(g,yellow,.734*s,.014,4.401-j*.211,.19,.013,.052).rotation.y=s*.668
  }
  shadow(g,0,-.834,.235,21.76,17.6,.72)
  shadow(g,0,-.813,.36,17.7,13.76,.7)
}
function round(k,parent) {
  const person=worker(k,parent,-.118,.014,0,{size:.723,helmet:ivory,vest:teal,skin:0xc18056})
  return (t)=>{
    const cycle=(t+5)%24
    const u=pulse(cycle,.7,10.35,12.716,22.445)
    const z=lerp(-4.383,4.49,u)
    const change=ease(10.82,12.24,cycle)-ease(22.66,23.82,cycle)
    const amount=Math.abs(Math.sin(PI*Math.min(1,Math.max(0,cycle<12?(cycle-.7)/9.65:(cycle-12.716)/9.729))))
    person.root.position.z=z
    person.root.position.x=-.112+.363*change
    person.root.rotation.y=change*PI+.059*Math.sin(t*1.116)
    person.pose(t,{walk:Math.sqrt(amount),phase:(cycle<12?z+4.383:13.363-z)*8.99,look:.235*Math.cos(t*1.47),wave:ease(.26,1,Math.cos(t*.677))*(1-amount)})
  }
}

export function makePlant(canvas,invalidate) {
  const s=studio(canvas,{span:21,perspective:true,shadowSize:1536})
  const k=workshop('plant',2304)
  const root=group(s.scene)
  yard(k,root)
  const deck=tankDeck(k,root)
  const works=factory(k,root)
  const bay=loadingBay(k,root)
  const pump=pumpRoom(k,root)
  const patrol=round(k,root)
  k.finish(root,invalidate)
  const mist=exhaust(root,6.001,4.446,-3.16)
  let aspect=1.5
  function resize(w,h,dpr=1){
    s.resize(w,h,dpr)
    aspect=w/h
  }
  function lens(view){
    const [x,y,z,angle,elevation,width,height]=view
    return [x,y,z,angle,elevation,Math.max(width,aspect*height)]
  }
  const pin=new Vector3()
  function project(index,overview=false){
    pin.fromArray((overview?stops:anchors)[index]).project(s.camera)
    return [(1+pin.x)*.5,(1-pin.y)*.5]
  }
  function render(camera,t,focus,inspect,pressure) {
    deck.animate(t,focus===1||focus===5,pressure)
    works.animate(t)
    bay.animate(t)
    pump.animate(t,inspect)
    patrol(t)
    mist.update(t)
    s.view(...camera)
    s.draw()
  }
  function frame(n,t){
    render(lens(views[n]),t,n,n===8?1:0)
  }
  return {root,resize,frame,project,render,view:n=>lens(views[n]),dispose(){mist.dispose();k.dispose();s.dispose()}}
}
