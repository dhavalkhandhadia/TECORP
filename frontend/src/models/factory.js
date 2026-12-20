import {amber,chrome,coral,ease,graphite,group,half,ink,iron,ivory,joint,lamp,pulse,rubber,steel,teal,yellow} from './workshop'
import {bolt,bollard,pipe,slab} from './fittings'
import {worker} from './crew'

const wall=0x006c70
const sill=0x05494f
const roof=0x415d71

function windowBay(k,p,x,y,z,w,h,angle=0) {
  const {box,soft}=k
  const g=group(p,x,y,z)
  g.rotation.y=angle
  soft(g,sill,0,0,0,w+.168,h+.15,.127,[.065,.067,.031],2)
  soft(g,ink,0,0,.048,w+.057,h+.05,.08,[.035,.036,.018],2)
  box(g,lamp(0xffc15b),0,0,.094,w,h,.014)
  for(let i=0;i<2;i++){
    const xl=(i-.5)*w/2
    box(g,lamp(i?0xffcf76:0xffc66a),xl,h*.219,.104,w*.44,h*.393,.003)
  }
  box(g,0x254044,0,0,.118,.04,h,.038)
  box(g,0x254044,0,0,.118,w,.045,.038)
  box(g,sill,0,-h/2-.045,.091,w+.21,.077,.179,.021)
}

function lockout(k,p,x,y,z) {
  const {soft,box,cyl,rod,hose,ring,drum}=k
  const g=group(p,x,y,z)
  soft(g,0x243e51,0,0,0,1.133,1.337,.245,[.086,.086,.067])
  soft(g,0x7d929a,0,.005,.113,1.044,1.242,.097,[.067,.067,.034])
  soft(g,0xced4cf,0,.018,.166,.977,1.151,.031,[.052,.053,.014])
  for(const sign of [-1,1])for(const j of [-1,1])bolt(k,g,sign*.431,.535*j,.189,.025)
  for(const s of [-1,1])box(g,iron,-.518,.356*s,.132,.053,.163,.081,.019)
  soft(g,yellow,-.123,.179,.217,.486,.471,.086,[.083,.086,.037])
  cyl(g,0x211d22,-.118,.181,.271,.141,.048,'z',36)
  const switchHandle=group(g,-.114,.18,.341)
  switchHandle.rotation.z=.025
  soft(switchHandle,coral,0,0,0,.339,.107,.102,[.049,.047,.04])
  box(switchHandle,ivory,-.101,0,.052,.045,.031,.011,.004)
  box(g,iron,.167,.135,.293,.138,.146,.208,.026)
  ring(g,iron,.157,.116,.428,.087,.024,'x',20)
  // Red lock through the hasp. A tag swings with a separate pivot.
  const lock=joint(g,.128,.12,.432)
  hose(lock,chrome,[[-.132,-.212,0],[-.132,-.066,0],[-.103,.02,0],[0,.069,0],[.101,.02,0],[.132,-.066,0],[.132,-.201,0]],.037,16,28)
  soft(lock,0xc9361d,0,-.327,0,.413,.366,.194,[.054,.049,.067],4)
  soft(lock,coral,0,-.324,.002,.412,.272,.201,[.044,.037,.048])
  for(let i=0;i<3;i++)box(lock,0xd53a21,0,-.353-i*.038,.104,.321,.01,.008,.004)
  drum(lock,0xffce70,0,-.506,0,.065,.034,.009,'y',22)
  cyl(lock,rubber,0,-.527,0,.022,.01)
  const tag=joint(g,.218,.13,.326)
  ring(tag,steel,0,0,0,.043,.01,'z',18)
  rod(tag,rubber,[0,0,0],[0,-.145,0],.007,7)
  soft(tag,ivory,0,-.282,0,.177,.304,.027,[.03,.032,.013])
  box(tag,coral,0,-.218,.015,.172,.057,.004)
  for(let i=0;i<3;i++)box(tag,graphite,0,-.294-i*.033,.016,.131-i*.014,.011,.004)
  for(let i=0;i<4;i++)box(g,iron,-.297,-.228-i*.054,.189,.259,.019,.014)
  for(const i of [-1,1])pipe(k,g,iron,[[i*.221,-.59,0],[i*.221,-.941,0],[i*.221,-.941,-.318]],.033,.117,10)
  return t=>{tag.rotation.z=.442+.068*Math.sin(t*2.65);lock.rotation.z=-.142+.032*Math.cos(t*2.65)}
}
function shed(k,p){
  const {box,shell}=k
  // A continuous roofline across three connected north-light bays.
  const height=2.166,width=5.79,run=width/3,rise=.548
  const roofline=x=>rise*(1-Math.abs(((x+width/2+run*.001)/run)%1-.5)*2)
  const wallBody=shell(p,wall,0,0,0,[
    [.012,-width/2,width/2,1.515,.046],
    [.126,-width/2,width/2,1.515,.046],
    [1.956,-width/2,width/2,1.515,.046],
    [height,-width/2,width/2,1.515,.046],
  ],4,48,(x,y,z)=>[x,y+(y>2?Math.max(0,roofline(x)):0),z])
  wallBody.castShadow=true
  for(let i=0;i<32;i++){
    const x=-2.818+i*.181
    const h=height+Math.max(0,roofline(x))-.056
    if(x<.229||x>2.386)box(p,0x106e71,x,h/2,1.511,.029,h,.03)
    box(p,0x106e71,x,h/2,-1.511,.029,h,.03)
  }
  for(let i=0;i<16;i++)for(const sign of [-1,1])box(p,0x096568,sign*2.891,height/2,-1.416+i*.189,.03,height,.028)
  for(let i=0;i<3;i++){
    const x=(i-1)*run
    for(const s of [-1,1]){
      const slope=group(p,x+s*run/4,height+rise/2,0)
      const length=Math.hypot(run/2,rise)
      slope.rotation.z=-s*Math.atan2(rise,run/2)
      box(slope,roof,0,0,0,length+.099,.122,3.293,.043,2)
      for(let j=0;j<8;j++)box(slope,0x597384,0,.067,-1.368+j*.389,length-.023,.036,.049,.013)
      for(const z of [-1.631,1.631])box(slope,0x13898b,0,-.024,z,length+.107,.154,.108,.035,2)
    }
    box(p,teal,x,height+rise+.061,0,.146,.089,3.347,.039,2)
  }
  windowBay(k,p,-.612,1.324,1.556,1.075,.687)
  windowBay(k,p,2.929,1.306,-.472,1.116,.71,half)
  windowBay(k,p,-2.929,1.306,-.434,1.351,.71,-half)
  for(const s of [-1,1])box(p,sill,2.904*s,2.153,0,.098,.128,3.231,.04)
}

export function factory(k,parent){
  const {box,cyl,drum,soft,shadow}=k
  const g=joint(parent,3.87,0,-3.021)
  g.rotation.y=-.283
  slab(k,g,0xb8b0a9,0,0,0,6.091,.234,3.52,.255,.036)
  const floor=group(g,0,.228,0)
  shed(k,floor)
  const chimney=group(floor,2.009,2.364,-.726)
  drum(chimney,iron,0,.287,0,.427,.102,.024)
  cyl(chimney,steel,0,.96,0,.318,1.514,'y',48)
  for(const y of [.363,1.267,1.679])drum(chimney,chrome,0,y,0,.336,.063,.017,'y',36)
  drum(chimney,steel,0,1.76,0,.408,.158,.057)
  cyl(chimney,ink,0,1.843,0,.335,.018,'y',34)
  const hatch=group(floor,1.314,0,1.564)
  soft(hatch,0x17272d,0,1.01,.021,2.382,2.103,.102,[.065,.07,.037])
  box(hatch,0x22343b,0,.934,.095,2.047,1.879,.052,.022)
  box(hatch,lamp(0xffdb8b),0,1.636,.119,1.642,.047,.023,.01)
  for(const s of [-1,1]){
    box(hatch,iron,s*1.084,.982,.117,.143,1.973,.184,.032)
    box(hatch,steel,s*1.082,.982,.204,.038,1.873,.017,.007)
    bollard(k,g,1.314+s*1.189,2.031,.777)
  }
  box(hatch,teal,0,2.032,.121,2.529,.245,.341,.062,3)
  box(hatch,0x125d63,0,1.914,.245,2.394,.054,.101,.02)
  const gate=joint(hatch,0,1.891,.178)
  gate.userData.separate=true
  for(let i=0;i<13;i++)box(gate,i%2?0xaba9a6:0xb2b0ac,0,-.07-i*.141,0,2.01,.144,.089,.022,2)
  box(gate,graphite,0,-1.857,0,2.032,.053,.079,.022)
  const station=group(floor,-1.983,.986,1.752)
  station.rotation.y=.064
  for(const x of [-.318,.318])box(station,iron,x,-.774,-.048,.093,.582,.117,.021)
  const animateTag=lockout(k,station,0,0,0)
  const person=worker(k,g,-.981,0,2.388,{size:.754,helmet:ivory,facing:-1.889,vest:amber,skin:0x935637})
  shadow(g,0,.016,0,8.282,4.563,.44)
  const dolly=joint(hatch,0,-.191,.125)
  dolly.userData.separate=true
  const rollers=[]
  for(const x of [-.462,.462])for(const z of [-.282,.282]){
    const wheel=joint(dolly,x,.138,z)
    cyl(wheel,rubber,0,0,0,.12,.091,'x',18)
    cyl(wheel,chrome,0,0,0,.053,.098,'x',12)
    rollers.push(wheel)
  }
  box(dolly,teal,0,.265,0,1.11,.093,.827,.037,2)
  box(dolly,0xc78c50,0,.678,0,.978,.761,.724,.046,2)
  box(dolly,0xf4c379,0,1.057,0,.146,.012,.727)
  box(dolly,0xe2b375,0,.964,.364,.143,.19,.012)
  box(dolly,ivory,-.225,.761,.369,.286,.231,.013,.005)
  for(let i=0;i<3;i++)box(dolly,graphite,-.237,.815-.046*i,.379,.201-i*.039,.019,.009)
  shadow(dolly,0,.009,0,1.7,1.39,.4)
  return {animate(t){
    const cycle=(t+2.7)%15
    const open=pulse(cycle,.5,2.44,10.85,12.94)
    gate.scale.y=1-open*.92
    const walk=pulse(cycle,2.551,5.552,7.868,10.561)
    // The static hatch is baked into the building. The moving carriage
    // is now relative to that building rather than the shutter frame.
    dolly.position.z=1.684+walk*.883
    dolly.visible=walk>.029
    dolly.scale.z=Math.max(.012,ease(.028,.41,walk))
    for(const wheel of rollers)wheel.rotation.x=walk*8.4
    animateTag(t)
    person.pose(t,{look:.134+.405*Math.sin(t*.935),nod:.162*Math.sin(t*1.15),reach:.213+.317*ease(.32,1,Math.sin(t*1.341))})
  }}
}
