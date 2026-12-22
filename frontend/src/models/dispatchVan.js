import { truck } from './truck'
import { chrome, ease, group, iron, joint, lamp, rubber, steel } from './workshop'
import { printMark } from './packingSlips'

const trim=[0xaaa9a1,'metal']
const panel=0xede9df
const enamel=0xe9a308
const gasket=0x33332e

function livery(mark) {
  return (ctx,w) => {
    ctx.scale(w/1140,w/1140)
    printMark(ctx,mark,69,76,198)
    ctx.fillStyle='#25241f'
    ctx.font='bold 85px Arial, sans-serif'
    ctx.fillText('Thakkar Engineering',325,189,780)
    ctx.font='74px Arial, sans-serif'
    ctx.fillText('Corporation',325,278)
  }
}

// A light commercial box body on the same running gear as the tanker.
// Its sill is flush with the conveyor, so the parcel can roll straight in.
export function dispatchVan(k,root,mark) {
  const {box,soft,decal,drum,cyl}=k
  const van=truck(k,root,7.15,0,0,{enclosed:true})
  const p=van.root
  p.userData.separate=true
  const cab=group(p,1.5,0,0)
  // Roof deflector, lower rub strip and amber side markers.
  k.shell(cab,panel,0,0,0,[
    [2.265,-.688,.454,.708,.159],[2.435,-.668,.346,.711,.162],
    [2.561,-.651,.166,.702,.168],[2.682,-.64,-.113,.687,.166],
    [2.737,-.635,-.437,.644,.077],[2.747,-.611,-.483,.587,.059],
  ],6,7)
  for (const s of [-1,1]) {
    soft(cab,enamel,-.003,1.189,.972*s,1.035,.054,.014,[.022,.016,.006],2)
    box(cab,gasket,-.033,1.143,.974*s,.947,.019,.013,.005)
    const door=decal(cab,.116,1.364,s*.978,.16,.211,
      (c,w)=>printMark(c,mark,0,0,w),128)
    if(s<0) door.rotation.y=Math.PI
    box(cab,rubber,-.352,2.205,.863*s,.183,.052,.069,.011)
    box(cab,lamp(0xffb33e),-.35,2.205,.893*s,.139,.033,.023,.007)
  }
  box(p,white,-1.024,2.911,0,3.306,.084,2.102,.028,2)
  box(p,panel,.584,1.957,0,.068,1.901,2.04,.011)
  box(p,iron,-1.013,1.018,0,3.27,.008,1.831)
  for(const s of [-1,1]) {
    const skin=group(p,-1.038,1.958,s*.991)
    if(s<0)skin.rotation.y=Math.PI
    box(skin,panel,0,0,0,3.186,1.903,.098,.019,2)
    box(skin,enamel,0,-.693,.051,3.135,.131,.007)
    box(skin,0x53534f,0,-.818,.051,3.135,.036,.007)
    for(const j of [-1,1]) {
      box(skin,trim,1.587*j,0,.019,.081,1.877,.139,.017)
      box(skin,chrome,1.583*j,0,.087,.015,1.861,.012,.004)
      box(skin,trim,0,.907*j,.029,3.245,.069,.121,.014)
      for(let i=0;i<9;i++) {
        cyl(skin,iron,1.571*j,-.769+i*.192,.091,.012,.007,'z',8)
        cyl(skin,iron,-1.401+i*.35,j*.902,.095,.011,.008,'z',8)
      }
      box(skin,gasket,1.425*j,.812,.071,.157,.058,.034,.012)
      box(skin,lamp(j===s?0xffad03:0xd62c14),1.428*j,.812,.089,.129,.036,.018,.007)
    }
    decal(skin,0,.154,.053,2.532,.916,livery(mark),896)
    box(p,steel,-2.67,1.982,s*.964,.127,1.956,.078,.014)
    box(p,iron,-2.672,1.977,s*.924,.098,1.873,.027,.007)
  }
  box(p,steel,-2.694,2.9,0,.105,.095,2.036,.016)
  const shutter=joint(p,-2.622,2.867,0)
  shutter.userData.separate=true
  box(shutter,gasket,0,-.912,0,.042,1.824,1.862)
  for(let i=0;i<15;i++) box(shutter,white,-.024,-.062-i*.121,0,.017,.115,1.857,.005)
  const sill=joint(p,-2.666,2.844,0)
  sill.userData.separate=true
  box(sill,iron,0,.017,0,.046,.057,1.858,.012)
  box(sill,gasket,-.029,.097,0,.017,.103,.34,.008)
  box(sill,chrome,-.05,.108,0,.035,.03,.284,.009)
  drum(sill,steel,-.047,.066,0,.017,.009,.003,'x',12)
  return u=>{
    const reverse=ease(3.005,3.312,u)
    const leave=ease(3.692,4,u)
    const down=ease(3.566,3.765,u)
    p.visible=u>3
    p.position.x=7.151+5.57*(1-reverse)+5.153*leave
    shutter.scale.y=Math.max(.001,down)
    sill.position.y=2.84-1.817*down
    van.spin(p.position.x-7.151)
  }
}
const white=0xf0efe9
