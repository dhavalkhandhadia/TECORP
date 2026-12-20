import {chrome,coral,graphite,group,ink,iron,joint,PI,rubber,steel,teal,yellow} from './workshop'
import {truck} from './truck'
import {bollard,lampButton,slab} from './fittings'
import {worker} from './crew'

function clamp(k,g){
  const {cyl,soft,box,rod}=k
  for(const s of [-1,1]){
    const jaw=group(g,0,s*.044,0)
    jaw.rotation.z=s*.121
    soft(jaw,yellow,.056,0,0,.658,.116,.123,[.049,.045,.042],3)
    soft(jaw,0xeaa014,.193,0,0,.423,.139,.146,[.071,.062,.062],2)
    box(jaw,iron,-.244,-s*.059,0,.139,.048,.107,.013)
    for(let i=0;i<3;i++)box(jaw,steel,-.284+i*.042,-s*.081,0,.026,.038,.101,.004).rotation.z=.56
    rod(jaw,0xffc333,[-.184,s*.048,.056],[.332,s*.036,.056],.017,8)
  }
  cyl(g,0xd48c11,0,0,0,.124,.154,'z')
  cyl(g,iron,0,0,0,.077,.193,'z')
  cyl(g,chrome,0,0,0,.056,.215,'z')
  cyl(g,graphite,0,0,0,.021,.224,'z',6)
}

export function loadingBay(k,parent) {
  const {box,cyl,soft,hose,shadow,ring}=k
  // The tanker faces the painted stop line. Work on the camera side.
  const g=joint(parent,-4.09,0,2.746)
  g.rotation.y=.503
  const vehicle=truck(k,g,0,.019,0,{size:1.025,facing:PI,tanker:true})
  const chassis=vehicle.root
  box(chassis,iron,-1.096,1.076,-.911,.423,.185,.141,.023)
  box(chassis,chrome,-1.096,1.071,-1.04,.218,.084,.221,.014)
  const tool=group(g,1.365,1.061,1.133)
  tool.rotation.z=-.235
  tool.rotation.y=-.233
  clamp(k,tool)
  for(let s of [-1,1]){
    box(g,yellow,s*2.855,.011,0,.087,.018,2.875)
    box(g,yellow,0,.011,s*1.429,5.788,.018,.085)
    for(let i of [-1,1])bollard(k,g,i*2.861,1.436*s,.717)
  }
  for(let i=0;i<5;i++)box(g,yellow,-3.173,.009,(i-2)*.349,.478,.015,.152)
  const stand=group(g,2.262,0,1.994)
  slab(k,stand,iron,0,.013,0,.575,.097,.548,.076,.022)
  cyl(stand,steel,0,.546,0,.069,.897)
  soft(stand,ink,0,1.155,0,.688,.671,.327,[.086,.085,.069],3)
  soft(stand,0x31516e,0,1.155,.147,.614,.602,.072,[.071,.065,.031],2)
  for(let i=0;i<4;i++)box(stand,ink,.345,1.226-.052*i,0,.013,.019,.188)
  lampButton(k,stand,-.126,1.186,.183,0x43df8a,true,.081)
  lampButton(k,stand,.126,1.186,.183,0xdc4525,false,.081)
  box(stand,0x85a8b1,0,1.013,.188,.434,.018,.011)
  cyl(stand,rubber,-.17,.804,.086,.067,.112)
  ring(stand,teal,-.17,.798,.086,.069,.012)
  hose(g,0x183644,[[1.691,.884,1.199],[1.761,.794,1.334],[1.711,.417,1.528],[1.672,.245,1.832],[1.779,.142,2.061],[2.026,.235,2.144],[2.091,.543,2.08],[2.092,.813,2.08]],.041,12,40)
  shadow(g,2.251,.009,2.003,.908,.988,.55)
  shadow(g,.214,.012,.003,6.854,3.61,.48)
  const person=worker(k,g,-.231,0,2.109,{size:.768,facing:1.921,tablet:true,skin:0x9b5739,helmet:yellow,vest:coral})
  // Slight body movement only. The connected vehicle remains stationary.
  return {animate(t){
    person.pose(t+2.8,{look:.52*Math.sin(t*.836),nod:.247*Math.cos(t*1.117)})
  }}
}
