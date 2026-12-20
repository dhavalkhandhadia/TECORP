import {studio} from './studio'
import {worker} from './crew'
import {truck} from './truck'
import {transmitter} from './equipment'
import {chrome,coral,ease,graphite,group,half,ink,iron,ivory,joint,lamp,lerp,limit,pulse,rubber,steel,teal,workshop,yellow} from './workshop'

const card=[0xcf8847,'kraft']
const flap=[0xe29f5e,'kraft']

function carton(k,p) {
  const {box,decal,shadow,drum,ring,rod}=k
  const root=joint(p)
  const w=1.84,h=1.2,d=1.49
  shadow(root,0,.018,0,3.4,2.56,.73)
  box(root,0x9c5c34,0,.048,0,w-.03,.084,d-.03,.022)
  const folds=[]
  for(const side of [-1,1]){
    box(root,card,0,h/2,side*d/2,w,h,.051,.015)
    box(root,[0xc0793e,'kraft'],side*(w/2-.026),h/2,0,.052,h,d-.028,.016)
    box(root,[0x88522e,'kraft'],side*(w/2-.004),.148,0,.019,.006,d-.098)
    for(const z of [-.477,-.317]){
      const a=group(root,side*(w/2+.004),.923,z)
      a.rotation.y=side*half
      box(a,0x795137,0,0,0,.021,.149,.006)
      for(const sign of [-1,1])box(a,0x795137,.023*sign,.056,0,.021,.089,.007).rotation.z=sign*.67
    }
    const lid=joint(root,0,h,side*d/2)
    const end=joint(root,side*(w/2-.03),h-.039,0)
    box(lid,flap,0,d/4,0,w-.01,d/2,.045,.017)
    box(lid,[0x98532d,'kraft'],0,d/2+.001,0,w-.046,.005,.018,.002)
    box(end,card,0,w*.187,0,.042,w*.374,d-.078,.015)
    folds.push({lid,end,side})
  }
  const seal=joint(root,0,h+.025,-d/2)
  seal.userData.separate=true
  box(seal,0xebbd7c,0,.012,d/2,.325,.014,d+.074,.006)
  box(seal,0xebbd7c,0,-.144,d+.038,.325,.31,.012,.005)
  for(let i=0;i<15;i++)box(seal,0xe7b67c,-.15+i*.0214,-.298,d+.038,.016,.016,.012).rotation.z=.785
  const ticket=joint(root,-.24,.562,.786)
  box(ticket,0xfff4da,0,0,0,.856,.62,.023,.009)
  decal(ticket,0,0,.014,.809,.594,(ctx,w,h)=>{
    ctx.fillStyle='#d0481b'
    ctx.font='900 '+w*.242+'px sans-serif'
    ctx.fillText('TEC',w*.059,h*.368)
    ctx.fillStyle='#785839'
    for(let i=0;i<2;i++)ctx.fillRect(w*.07,h*(.485+i*.1),w*(.55+i*.22),h*.041)
    ctx.fillStyle='#382618'
    for(let i=0;i<49;i++)ctx.fillRect(w*(.071+i*.0176),h*.72,w*(.004+i%4*.0033),h*.198)
  })
  const check=joint(root,.542,.6,.778)
  check.userData.separate=true
  drum(check,0x13765d,0,0,.017,.265,.027,.012,'z',44)
  ring(check,ivory,0,0,.034,.221,.006,'z',40)
  rod(check,ivory,[-.124,.001,.038],[-.04,-.081,.038],.023,10,true)
  rod(check,ivory,[-.04,-.081,.038],[.128,.092,.038],.023,10,true)
  check.rotation.z=-.14
  return {root,update(u) {
    for(const {lid,end,side} of folds){
      lid.rotation.x=side*lerp(1.7,-half,ease(2.45,2.79,u))
      end.rotation.z=side*lerp(-1.49,half,ease(2.31,2.56,u))
    }
    seal.visible=u>2.755
    seal.scale.z=Math.max(.001,ease(2.755,2.9,u))
    check.visible=u>=2.91
    check.scale.setScalar(.76+.24*ease(2.91,2.973,u)+.14*pulse(u,2.925,2.96,2.96,3))
  }}
}

function manifest(k,p){
  const {box,decal,rod}=k
  const g=joint(p)
  box(g,ink,0,0,-.06,1.38,1.762,.107,.077,2)
  for(let i=0;i<3;i++){
    box(g,i===2?0xfff5db:0xe8d8b8,0,0,i*.019,1.232,1.591,.02,.01).rotation.z=.035*(i-2)
  }
  box(g,iron,0,.762,.083,.62,.231,.117,.043)
  box(g,chrome,0,.698,.124,.677,.095,.083,.032)
  box(g,0x334c59,-.107,.423,.058,.806,.076,.019,.009)
  for(let i=0;i<3;i++){
    const y=.136-i*.283
    box(g,teal,-.407,y,.073,.183,.175,.038,.024)
    rod(g,ivory,[-.471,y,.105],[-.425,y-.044,.105],.015,7,true)
    rod(g,ivory,[-.425,y-.044,.105],[-.356,y+.041,.105],.015,7,true)
    box(g,0x677a82,.135,y+.036,.058,.664-i*.069,.053,.016,.007)
    box(g,0xb8b5a8,.069,y-.044,.058,.501-i*.06,.035,.017,.008)
  }
  decal(g,0,-.651,.064,.914,.112,(c,w,h)=>{
    c.fillStyle='#cf6d35'
    for(let i=0;i<24;i++)c.fillRect(i*w/24,0,i%2?3:7,h)
  })
  return g
}
function envelope(k,p){
  const {box,rod,drum}=k
  const g=joint(p)
  box(g,coral,0,0,0,1.75,1.181,.207,.107,3)
  const letter=joint(g,0,.481,-.081)
  box(letter,0xfff4da,0,0,0,1.51,.96,.055,.04)
  box(letter,coral,-.421,.301,.038,.371,.085,.031,.011)
  for(let i=0;i<2;i++)box(letter,0x544841,-.072,.121-i*.119,.038,1.08-.14*i,.051,.025,.009)
  for(const sign of [-1,1]){
    rod(g,0xd9350b,[sign*.8,.409,.086],[0,-.04,.103],.021,9,true)
    rod(g,0xfd6a32,[sign*.8,-.493,.075],[0,.006,.086],.025,9,true)
  }
  drum(g,yellow,0,.01,.127,.177,.096,.034,'z')
  box(g,ivory,0,.01,.179,.194,.038,.025,.008).rotation.z=.68
  return {g,letter}
}
function line(k,p) {
  const {box,drum,cyl,shadow}=k
  shadow(p,-1.131,.001,0,10.42,4.72,.65)
  box(p,graphite,-1.17,.74,0,6.938,.303,2.055,.096)
  for(let i=0;i<23;i++){
    const x=-4.472+i*.2975
    drum(p,steel,x,.9,0,.14,2.019,.032,'z',18)
    cyl(p,iron,x,.875,1.015,.058,.164,'z',10)
  }
  for(const s of [-1,1]){
    box(p,iron,-1.16,.797,s*1.02,6.917,.371,.119,.039)
    box(p,graphite,-1.16,.761,s*1.08,6.769,.237,.052,.021)
    for(const x of [-4.217,-1.4,1.867]){
      box(p,iron,x,.346,s*.791,.22,.646,.241,.036)
      box(p,rubber,x,.062,s*.791,.397,.12,.381,.031)
      shadow(p,x,.01,s*.791,.81,.77,.45)
      box(p,yellow,x,.766,s*1.102,.413,.227,.064,.022)
      for(const i of [-1,1])cyl(p,iron,x+i*.124,.767,s*1.141,.037,.022,'z',6)
    }
  }
  const dot=joint(p)
  dot.userData.separate=true
  box(dot,lamp(0xffb62f),0,.762,1.108,.591,.071,.031,.018)
  return dot
}

function picker(k,p) {
  const {box,cyl,drum}=k
  const mast=joint(p,.41,0,-1.34)
  box(mast,iron,0,.153,0,.929,.291,.754,.076)
  box(mast,teal,0,2.09,0,.497,3.968,.452,.056)
  box(mast,ink,0,1.842,.241,.28,3.404,.05,.018)
  cyl(mast,steel,0,2.156,.27,.049,3.449)
  box(mast,0x137575,0,4.02,.616,.641,.367,1.932,.093)
  box(mast,yellow,0,4.015,1.437,.65,.376,.574,.087,2)
  box(mast,lamp(0x96f9c5),0,4.012,1.735,.322,.079,.024,.011)
  const head=joint(mast,0,3.757,1.303)
  drum(head,graphite,0,0,0,.241,.224,.052)
  const piston=joint(head)
  cyl(piston,chrome,0,-.5,0,.089,1)
  const jaws=joint(head)
  box(jaws,graphite,0,0,0,1.182,.177,.261,.054)
  const fingers=[]
  for(const s of [-1,1]){
    const finger=joint(jaws)
    box(finger,yellow,0,-.211,0,.143,.574,.277,.042,2)
    box(finger,rubber,-s*.055,-.4,0,.11,.201,.289,.021)
    cyl(finger,chrome,0,0,.139,.06,.021,'z')
    fingers.push([finger,s])
  }
  return {mast,update(u) {
    const drop=.102+.994*ease(2.009,2.277,u)-1.02*ease(2.334,2.562,u)
    piston.scale.y=drop
    jaws.position.y=-drop
    for(const [finger,sign] of fingers){
      finger.position.x=sign*(.536+.266*ease(2.235,2.311,u))
      finger.rotation.z=sign*ease(2.235,2.361,u)*.243
    }
  }}
}

function sealPress(k,p) {
  const {box,drum}=k
  const g=joint(p)
  box(g,iron,0,0,0,.96,.196,.872,.05)
  box(g,rubber,0,-.119,0,.91,.086,.816,.031)
  drum(g,chrome,0,.216,0,.173,.304,.032)
  drum(g,coral,0,.46,0,.361,.319,.121)
  return g
}

// The scene is a function of one continuous position. Playback, scrubbing
// and reversing a partially completed handoff all follow the same path.
export function makeDispatch(canvas,invalidate) {
  const s=studio(canvas,{span:14,center:1})
  const k=workshop('dispatch',1536)
  const root=group(s.scene)
  const light=line(k,root)
  const pack=carton(k,root)
  const list=manifest(k,root)
  const mail=envelope(k,root)
  const crane=picker(k,root)
  const instrument=joint(root)
  transmitter(k,instrument,0,0,0,.817)
  const press=sealPress(k,root)
  const van=truck(k,root,5.866,0,0)
  const clerk=worker(k,root,-3.83,0,1.612,{size:1.224,tablet:true,facing:1.016})
  const tech=worker(k,root,1.628,0,1.672,{size:1.084,facing:-.601,helmet:ivory,skin:0xb2714b,vest:teal})
  pack.update(0)
  for (const assembly of [pack.root,list,mail.g,crane.mast,instrument,press,van.root,clerk.root,tech.root])assembly.userData.separate=true
  k.finish(root,invalidate)
  let aspect=1.7
  function resize(w,h,dpr=1){
    s.resize(w,h,dpr)
    aspect=w/h
  }
  function draw(value,t=0){
    const u=limit(value,0,4)
    const a=ease(.035,.955,u),b=ease(1.055,1.905,u),c=ease(2.483,2.925,u)
    const dx=ease(3.052,3.35,u),load=ease(3.327,3.762,u),drive=ease(3.711,4,u)
    const x=-2.484+1.527*a+1.367*b+.878*c+2.771*load+1.094*drive
    const bob=.019*Math.sin(t*2.3)
    pack.root.position.set(x,1.034+.013*Math.sin(load*6.283),0)
    pack.update(u)
    light.position.x=Math.min(2,x)
    light.visible=u<3.49
    list.position.set(x,2.927-1.622*ease(.02,.572,u)+bob,-.031)
    list.rotation.set(-.21+.34*a,.288,.08+.084*a)
    list.visible=u<.565
    list.scale.setScalar(Math.max(.001,1-.56*ease(.28,.567,u)))
    mail.g.position.set(x,1.533+1.319*pulse(u,.403,.901,1.128,1.738)+bob,-.018)
    mail.g.rotation.set(-.142,.36,.065-.242*(1-a)+.176*b)
    mail.g.visible=u>.39&&u<1.731
    mail.g.scale.setScalar(.56+.44*pulse(u,.519,.926,1.091,1.478))
    mail.letter.position.y=.292+.197*pulse(u,.69,.98,1.082,1.331)
    const lift=ease(1.422,1.97,u)
    const retract=ease(2.357,2.808,u)
    crane.mast.position.y=4.79*(1-lift+retract)
    crane.mast.visible=u>1.416&&u<2.817
    crane.update(u)
    instrument.visible=u>1.438&&u<2.719
    instrument.position.set(.41+Math.max(0,x-.41),5.97-3.594*lift-1.329*ease(2.015,2.305,u),0)
    instrument.rotation.y=.23
    press.visible=u>2.514&&u<3.415
    press.position.set(1.288,5.632-3.211*ease(2.531,2.915,u)+.83*ease(2.91,3.019,u)+2.731*ease(3.077,3.416,u)+bob,0)
    van.root.position.x=9.36-4.286*dx+1.094*drive
    van.root.visible=u>2.815
    van.root.position.y=.025*Math.sin(load*Math.PI*3)
    van.spin(van.root.position.x-5)
    const leave=ease(1.21,1.95,u),arrive=ease(.315,1.08,u),check=ease(2.063,2.845,u)
    clerk.root.position.x=-3.83-1.622*leave
    clerk.root.rotation.y=1.016-2.59*ease(1.07,1.44,u)
    clerk.pose(t,{walk:Math.sin(leave*Math.PI),phase:leave*11,look:-.337+.11*Math.cos(t*1.73),nod:.06*Math.sin(t*3.42)})
    tech.root.position.x=3.57-1.42*arrive-2.374*check
    tech.root.rotation.y=-1.49+.743*arrive-.611*Math.sin(check*Math.PI)+1.448*ease(2.579,2.993,u)
    tech.pose(t+1.88,{walk:Math.sin(arrive*Math.PI)+Math.sin(check*Math.PI),phase:arrive*11+check*16,wave:pulse(u,2.85,3.029,3.468,3.91),look:-.23+.48*check,nod:-.107})
    const pan=-2.373+1.486*a+1.293*b+.772*c+4.934*ease(3.159,3.996,u)
    const z=.189-.121*drive
    const width=Math.max(6.68,aspect*(5.08+.331*pulse(u,1.358,1.991,2.33,2.661)-.89*drive))
    s.view(pan,1.774-.572*drive+.113*pulse(u,1.279,1.995,2.176,2.822),z,.369-.56*a+.344*b+.21*c+.045*drive,.329+.036*b-.123*drive,width)
    s.draw()
  }
  return {root,resize,draw,dispose(){k.dispose();s.dispose()}}
}
