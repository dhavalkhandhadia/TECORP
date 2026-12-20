import {amber,chrome,graphite,group,half,ink,iron,joint,lamp,PI,rubber,steel,turn} from './workshop'

// The same housing appears at the sourcing desk and on the process line.
export function transmitter(k,p,x,y,z,size=1) {
  const {box,cyl,drum,ring,shell,decal}=k
  const root=group(p,x,y,z)
  root.scale.setScalar(size)
  const g=group(root,0,.91,0)
  cyl(g,iron,0,-.79,0,.106,.27)
  for(let i=0;i<6;i++)cyl(g,chrome,0,-.892+i*.033,0,.121,.014)
  cyl(g,steel,0,-.668,0,.172,.138,'y',6)
  drum(g,amber,0,-.49,0,.198,.27,.045)
  shell(g,0xff9613,0,0,0,[
    [-.352,-.283,.283,.283,.27],
    [-.336,-.362,.362,.362,.343],
    [-.29,-.412,.412,.412,.352],
    [-.224,-.451,.451,.451,.26],
    [-.165,-.475,.475,.475,.158],
    [-.064,-.493,.493,.493,.131],
    [.166,-.495,.495,.495,.122],
    [.216,-.489,.489,.489,.111],
    [.25,-.463,.463,.463,.099],
    [.262,-.433,.433,.433,.104],
  ],7,5).rotation.x=half
  drum(g,amber,-.527,.12,0,.151,.21,.024,'x')
  cyl(g,chrome,-.643,.12,0,.133,.115,'x',6)
  cyl(g,ink,-.709,.12,0,.09,.023,'x')
  for(const i of [-1,1])for(const j of [-1,1]){
    cyl(g,chrome,i*.389,j*.386,.277,.044,.054,'z',12)
    cyl(g,iron,i*.389,j*.386,.306,.022,.006,'z',6)
  }
  drum(g,ink,0,0,.292,.467,.185,.032,'z')
  for(let i=0;i<12;i++){
    const a=i*turn/12
    box(g,0x294863,.433*Math.cos(a),.433*Math.sin(a),.334,.072,.176,.128,.025,2).rotation.z=a
  }
  ring(g,graphite,0,0,.394,.358,.021,'z',48)
  cyl(g,0x273e53,0,0,.391,.348,.012,'z',44)
  box(g,0x0e2133,0,.027,.402,.58,.297,.034,.043,2)
  box(g,0xb7d3b1,0,.027,.425,.54,.255,.019,.03,2)
  const lcd=decal(g,0,.039,.437,.505,.194,(ctx,w,h)=>{
    ctx.fillStyle='#244843'
    ctx.font='650 '+Math.round(h*.95)+'px monospace'
    ctx.textAlign='center'
    ctx.fillText('6.25',w/2,h*.87,w*.95)
  },128)
  for(let i=-1;i<=1;i++)cyl(g,i===0?lamp(0xffd56c):iron,i*.092,-.192,.404,.025,.025,'z',12)
  return {root,lcd}
}

export function tire(k,p,x,y,z,r,depth,side=1) {
  const {drum,cyl,ring}=k
  const wheel=joint(p,x,y,z)
  drum(wheel,rubber,0,0,0,r,depth,r*.163,'z',46)
  for(const s of [-1,1])ring(wheel,0x17181d,0,0,depth*s*.19,r-.003,.006,'z',36)
  drum(wheel,0x23252a,0,0,depth*.49*side,r*.762,.026,.011,'z',36)
  ring(wheel,0x2a2d30,0,0,depth*.519*side,r*.684,.008,'z',42)
  drum(wheel,steel,0,0,depth*.523*side,r*.584,.047,.018,'z',38)
  ring(wheel,chrome,0,0,(depth*.519+.017)*side,r*.515,.016,'z',36)
  cyl(wheel,iron,0,0,(depth*.525+.024)*side,r*.451,.019,'z',32)
  cyl(wheel,chrome,0,0,(depth*.525+.034)*side,r*.237,.026,'z',12)
  for(let j=0;j<6;j++) {
    const a=j*PI/3
    cyl(wheel,rubber,r*.366*Math.cos(a),r*.366*Math.sin(a),(depth*.525+.037)*side,r*.064,.008,'z',9)
    cyl(wheel,chrome,r*.298*Math.cos(a+.52),r*.298*Math.sin(a+.52),(depth*.525+.043)*side,r*.033,.022,'z',6)
  }
  return wheel
}

export function flange(k,p,x,y,z,r=.12,axis='x'){
  const {cyl}=k
  const g=group(p,x,y,z)
  if(axis==='x')g.rotation.z=-half
  if(axis==='z')g.rotation.x=half
  cyl(g,steel,0,0,0,r*1.65,r*.68,'y',32)
  cyl(g,iron,0,0,0,r*1.675,r*.09,'y',32)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    cyl(g,iron,r*1.35*Math.sin(a),0,r*1.35*Math.cos(a),r*.142,r*1.01,'y',6)
  }
}

export function valve(k,p,x,y,z,r=.12,finish=amber){
  const {cyl,ball,ring,rod}=k
  const g=group(p,x,y,z)
  g.scale.setScalar(r)
  cyl(g,finish,0,0,0,1.28,3.5,'x')
  ball(g,finish,0,0,0,1.57,1.54,1.5)
  cyl(g,finish,0,1.46,0,.81,1.13)
  cyl(g,finish,0,1.92,0,1,.37)
  cyl(g,steel,0,2.43,0,.32,1.16)
  for(const i of [-1,1])flange(k,g,1.98*i,0,0,1)
  const wheel=joint(g,0,3.12,0)
  ring(wheel,finish,0,0,0,1.78,.235,'y',32)
  cyl(wheel,finish,0,0,0,.44,.49)
  for(let i=0;i<3;i++){
    const a=i*turn/3
    rod(wheel,finish,[0,0,0],[Math.cos(a)*1.7,0,Math.sin(a)*1.7],.161)
  }
  cyl(wheel,chrome,0,.272,0,.29,.12,'y',6)
  return wheel
}
