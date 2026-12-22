import { chrome, ease, group, half, iron, joint, lerp, rubber, steel } from './workshop'
import { transmitter } from './equipment'
import { approval, handling, shippingLabel } from './packingSlips'

const paper=[0xfffcf1,'kraft']
const board=[0xeee8d9,'kraft']
const edge=[0xbf9462,'kraft']
const fold=[0xd2ac7c,'kraft']
const tape=[0xe4b16c,'kraft']
const black=[0x302e2a,'rubber']
const satin=[0xc4c1b9,'metal']
const white=0xe4dfd1
const trayY=1.02
const width=2.08, height=1.16, depth=1.79

function flaps(k,pack) {
  const leaves=[]
  const {box}=k
  for(const sign of [-1,1]) {
    // Two inset dust flaps tuck under the long covers. The crease and
    // exposed cut edge are thinner than the body of the corrugated board.
    const end=joint(pack,sign*(width/2-.018),height-.035,0)
    const cover=joint(pack,0,height,sign*(depth/2-.013))
    for (const g of [end,cover]) g.userData.separate=true
    box(end,fold,0,.383,0,.021,.766,depth-.074,.007)
    box(end,edge,0,.765,0,.017,.008,depth-.084,.002)
    box(cover,board,0,.442,0,width-.016,.875,.027,.008)
    box(cover,edge,0,.881,0,width-.018,.009,.018,.002)
    box(cover,edge,0,.008,-sign*.008,width-.013,.009,.021,.003)
    for(const x of [-1,1]) {
      box(cover,fold,x*(width/2-.007),.442,0,.006,.86,.021,.002)
    }
    leaves.push(u=>{
      end.rotation.z=sign*lerp(-1.22,half,ease(2.493,2.69,u))
      cover.rotation.x=sign*lerp(1.29,-half,ease(sign===1?2.661:2.595,sign===1?2.845:2.79,u))
    })
  }
  return u=>leaves.forEach(f=>f(u))
}

function carton(k,root,mark) {
  const {box,soft,decal}=k
  const pack=joint(root,0,trayY,0)
  pack.userData.separate=true
  const sideX=width/2-.015
  const faceZ=depth/2-.013
  k.shadow(pack,0,.014,0,3.84,2.51,.83)
  box(pack,edge,0,.028,0,width-.02,.047,depth-.019,.008)
  box(pack,black,0,.081,0,width-.061,.065,depth-.06,.012)
  for (const sign of [-1,1]) {
    box(pack,board,0,height/2,sign*faceZ,width,height,.029,.012,2)
    box(pack,[0xe0d7c5,'kraft'],sign*sideX,height/2,0,.029,height-.024,depth-.04,.009)
    box(pack,edge,sign*sideX,height-.026,0,.021,.046,depth-.051,.006)
    box(pack,fold,0,height-.096,sign*(faceZ-.016),width-.059,.174,.009,.003)
    box(pack,edge,0,height-.008,sign*(faceZ+.014),width-.023,.008,.005)
    // Die-cut packing insert. Each cheek supports a side of the case.
    box(pack,black,sign*.839,.25,0,.319,.29,depth-.086,.03,2)
    box(pack,black,0,.201,sign*.788,1.481,.21,.116,.029)
    const panel=decal(pack,sign*(sideX+.017),.918,-.49,.39,.244,handling,240)
    panel.rotation.y=sign*half
  }
  const label=group(pack,-.193,.579,depth/2+.005)
  label.rotation.z=-.017
  soft(label,[0xcbc1ad,'kraft'],0,-.006,0,1.34,.746,.01,[.036,.036,.004],2)
  soft(label,paper,0,0,.006,1.337,.74,.009,[.035,.035,.004],2)
  decal(label,0,.013,.012,1.216,.601,shippingLabel(mark),640)
  decal(pack,.76,.58,depth/2+.004,.307,.194,handling,180)
  const close=flaps(k,pack)
  const strip=joint(pack,-width/2,height+.023,0)
  strip.userData.separate=true
  box(strip,tape,width/2,0,0,width,.009,.364,.004)
  box(strip,edge,width/2,.005,0,width-.007,.003,.009)
  for (const s of [-1,1]) {
    box(pack,tape,(width/2+.001)*s,.161,0,.011,.291,.364,.003)
  }
  const tabs=[-1,1].map(sign=>{
    const tab=joint(pack,sign*(width/2+.004),height+.027,0)
    tab.userData.separate=true
    box(tab,tape,0,-.184,0,.012,.371,.36,.003)
    return tab
  })
  const note=joint(pack,.166,height+.04,.155)
  note.userData.separate=true
  note.rotation.y=.105
  soft(note,paper,0,0,0,1.376,.013,.523,[.033,.005,.033],2)
  decal(note,0,.008,0,1.204,.277,approval,544).rotation.x=-half
  return {
    pack,
    fold(u) {
      close(u)
      strip.visible=u>=2.805
      strip.scale.x=Math.max(.001,ease(2.805,2.954,u))
      tabs[0].visible=u>=2.805
      tabs[1].visible=u>=2.949
      note.visible=u>=2.957
    }
  }
}

// A pneumatically guided pick. The pressure case pivots on two padded
// jaws and comes to rest flat, with enough depth for the threaded stem.
function pick(k,root) {
  const {box,soft,cyl,drum,ring}=k
  const head=joint(root)
  head.userData.separate=true
  const tool=joint(root)
  tool.userData.separate=true
  transmitter(k,tool,0,-.91,0)
  const carrier=group(head,0,.824,-.073)
  soft(carrier,white,0,.068,0,1.635,.226,.513,[.059,.057,.068])
  box(carrier,iron,0,-.061,0,1.642,.083,.458,.02,2)
  box(carrier,rubber,0,-.108,0,1.517,.028,.216,.009)
  box(carrier,iron,0,.071,.256,.878,.099,.019,.009)
  for(let i=0;i<11;i++) {
    box(carrier,i===5?0xffbc1c:steel,(i-5)*.071,.07,.269,.009,i===5?.062:.035,.009,.002)
  }
  drum(carrier,iron,0,.212,0,.21,.09,.01)
  drum(carrier,satin,0,.328,0,.186,.154,.014)
  cyl(carrier,chrome,0,1.2,0,.137,1.74,'y',32)
  const jaws=[]
  for(const s of [-1,1]) {
    cyl(carrier,chrome,s*.525,1.15,0,.057,1.83)
    drum(carrier,satin,s*.525,.228,0,.092,.134,.011)
    ring(carrier,iron,s*.525,.284,0,.094,.009)
    cyl(carrier,iron,s*.682,.079,.259,.047,.016,'z',20)
    cyl(carrier,chrome,s*.682,.079,.269,.024,.01,'z',6)
    const jaw=joint(head,s*.588,0,0)
    jaw.userData.separate=true
    box(jaw,iron,0,.684,-.051,.249,.089,.428,.011)
    box(jaw,satin,s*.061,.353,-.083,.119,.639,.214,.022,2)
    box(jaw,chrome,s*.061,.386,.024,.038,.441,.011,.005)
    drum(jaw,iron,s*.063,-.038,-.038,.129,.129,.012,'x')
    drum(jaw,chrome,s*.135,-.038,-.038,.083,.029,.01,'x')
    drum(jaw,black,-s*.04,-.038,-.038,.121,.091,.015,'x')
    box(jaw,0xea9e07,s*.061,.549,-.083,.132,.061,.219,.009)
    jaws.push(jaw)
  }
  return (u,x) => {
    const enter=ease(1.305,1.882,u)
    const turnOver=ease(2.049,2.285,u)
    const place=ease(2.218,2.396,u)
    const open=ease(2.386,2.457,u)
    const lift=ease(2.437,2.662,u)
    const y=3.195+2.38*(1-enter)-1.658*place
    const z=-.169*turnOver
    tool.visible=u>1.31&&u<2.846
    tool.position.set(x+.026*turnOver,y,z)
    tool.rotation.set(-half*turnOver,.26*(1-turnOver),0,'YXZ')
    head.visible=u>1.31&&u<2.671
    head.position.set(1.426,y+3.85*lift,z)
    head.rotation.y=tool.rotation.y
    for(let i=0;i<2;i++) jaws[i].position.x=(i?1:-1)*(.586+.246*open)
  }
}

// Tape advances with a weighted rubber roller. The label is left on
// the closed seam as the vacuum pad lifts back into the press.
function sealer(k,root) {
  const arm=joint(root)
  arm.userData.separate=true
  const {box,cyl,drum}=k
  drum(arm,black,0,0,0,.124,.449,.02,'z',40)
  for (const sign of [-1,1]) {
    box(arm,satin,0,.213,sign*.243,.094,.507,.037,.012)
    cyl(arm,iron,0,0,sign*.273,.054,.036,'z',6)
  }
  box(arm,iron,0,.492,0,.186,.104,.543,.027)
  cyl(arm,chrome,0,2.02,0,.06,3.09)
  const pad=joint(root)
  pad.userData.separate=true
  box(pad,rubber,0,0,0,1.343,.044,.474,.018)
  box(pad,white,0,.085,0,1.365,.141,.493,.032,2)
  for(const s of [-1,1]) {
    cyl(pad,steel,s*.449,1.903,0,.05,3.5)
    drum(pad,iron,s*.449,.207,0,.077,.15,.015)
  }
  return (u,x) => {
    arm.visible=u>2.681&&u<3.008
    arm.position.set(x+lerp(-width/2,width/2,ease(2.805,2.954,u)),
      trayY+height+.15+3.086*(1-ease(2.681,2.805,u)+ease(2.939,3.008,u)),0)
    pad.visible=u>2.879&&u<3.011
    pad.position.set(x+.166,trayY+height+.069+3.033*(1-ease(2.879,2.96,u)+ease(2.958,3.011,u)),.155)
    pad.rotation.y=.105
  }
}

export function packingLine(k,root,mark) {
  const {pack,fold}=carton(k,root,mark)
  const lower=pick(k,root)
  const seal=sealer(k,root)
  return (u,x) => {
    pack.position.x=x
    pack.visible=u>1&&u<3.787
    fold(u)
    lower(u,x)
    seal(u,x)
  }
}
