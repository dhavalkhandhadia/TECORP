import { chrome, ease, group, iron, joint, PI, rubber, steel } from './workshop'
import { partsList, printMark } from './packingSlips'

const paper = [0xfff9e9,'kraft']
const cut = [0xdccbb0,'kraft']
const satin = [0xc6baa4,'metal']

// A stamped spring clamp and replaceable sheets. The lip of the clip
// overlaps the print, so its shadow actually moves across the page.
function clipboard(k, upright, mark) {
  const {soft, box, drum, ring, rod, cyl, decal} = k
  const back=group(upright,0,0,.063)
  soft(back,0x534e43,0,1.17,0,1.906,2.34,.084,[.09,.09,.028])
  soft(back,satin,0,1.173,.038,1.894,2.329,.026,[.079,.079,.012])
  for (let i=0;i<4;i++) {
    const face=group(back,.008*Math.sin(4*i),1.17,.06+i*.008)
    face.rotation.z=[.022,-.017,.006,0][i]
    box(face,i%2 ? paper:cut,0,0,0,1.727,2.152,.009,.004)
  }
  decal(back,0,1.17,.091,1.72,2.15,partsList(mark),864)
  const clip=joint(back,0,2.225,.103)
  soft(clip,iron,0,.014,.018,.75,.192,.022,[.05,.04,.008],2)
  for(const x of [-.281,.281]) {
    drum(clip,chrome,x,.012,.035,.042,.027,.011,'z',20)
    cyl(clip,iron,x,.012,.05,.017,.007,'z',6)
    rod(clip,steel,[x,-.025,.052],[x,-.155,.019],.017,12,true)
    box(clip,rubber,x,-.165,.019,.098,.052,.067,.016)
  }
  rod(clip,chrome,[-.345,-.155,.019],[.345,-.155,.019],.019,14,true)
  drum(clip,steel,0,0,.064,.045,.694,.01,'x')
  for (const x of [-1,1]) {
    for(let i=0;i<5;i++) ring(clip,chrome,x*(.113+i*.022),0,.064,.047,.01,'x',20)
    rod(clip,iron,[x*.152,.017,.077],[x*.114,.173,.021],.015,12,true)
  }
  ring(clip,chrome,0,.159,.02,.115,.018,'z',32,PI)
  // Short hexagonal drafting pencil snapped into its spring loop.
  const pen=group(back,.971,1.121,.114)
  const brass=[0xe2b559,'metal']
  cyl(pen,0xf2a114,0,.003,0,.061,1.48,'y',6)
  cyl(pen,[0xe3b984,'kraft'],0,-.836,0,.014,.207,'y',18,.058)
  cyl(pen,0x242426,0,-.97,0,.002,.064,'y',14,.015)
  drum(pen,brass,0,.803,0,.063,.16,.009)
  for(const y of [.75,.782,.84,.869])ring(pen,satin,0,y,0,.06,.005)
  drum(pen,0xc1593b,0,.923,0,.055,.124,.014)
  for (const y of [-.35,.36]) {
    box(pen,iron,-.055,y,-.042,.125,.105,.052,.008)
    drum(pen,satin,0,y,0,.074,.108,.006)
  }
  return u => { clip.rotation.x=-.32*Math.sin(PI*ease(.014,.4,u)) }
}

// Each fold is its own thin convex sheet. The high point at the middle
// of the pocket, inset lining and rolled edges catch different highlights.
function envelope(k, upright, mark) {
  const {shell,soft,rod,decal} = k
  const front=group(upright,0,0,-.065)
  const poppy=[0xd5471e,'kraft']
  const lining=[0x942b16,'kraft']
  const crease=[0xff8253,'kraft']
  const lip=1.46
  soft(front,lining,0,.739,0,2.45,1.482,.034,[.06,.06,.012])
  const flap=joint(front,0,lip,0)
  flap.userData.separate=true
  const levels=rows=>rows.map(([y,l,r])=>[y,l,r,.01,.009,.007])
  const top=shell(flap,poppy,0,0,0,levels([[0,-1.22,1.22],[.05,-1.211,1.211],[.796,-.096,.096],[.82,-.04,.04]]),3,3)
  top.userData.colorAt=(p,i)=>p.getY(i)>.6?0xf26330:0xb73519
  rod(front,lining,[-1.202,lip,.014],[1.202,lip,.014],.012)
  const letter=joint(front,0,.107,.05)
  letter.userData.separate=true
  soft(letter,paper,0,.702,0,2.076,1.41,.029,[.035,.035,.009])
  decal(letter,0,1.091,.016,1.916,.544,(c,w)=>{
    c.scale(w/800,w/800)
    printMark(c,mark,14,15,105)
    c.fillStyle=c.strokeStyle='#3e3529'
    c.lineWidth=3.5
    c.setLineDash([9,5])
    c.strokeRect(598,23,185,101)
    c.font='bold 66px monospace'
    c.fillText('RFQ',628,96,135)
    c.font='bold 72px Arial, sans-serif'
    c.fillText('Enquiry',238,206)
  },768)
  for (const s of [-1,1]) {
    const fold=group(front,0,0,.092)
    if (s < 0) fold.rotation.y=PI
    // Fold a red side flap over the letter.
    const side=shell(fold,s===1?poppy:[0xce401c,'kraft'],0,0,0,levels([
      [.014,1.16,1.195],[.05,1.089,1.223],[.642,-.057,1.223],
      [.711,-.048,1.223],[1.457,1.178,1.209],
    ]),3,3)
    side.userData.colorAt=(p,i)=>p.getY(i)>.8?0xf66e42:p.getY(i)<.3?0xbc3014:undefined
    rod(front,crease,[s*.094,.788,.105],[s*1.188,1.451,.105],.008,8,true)
    rod(front,lining,[s*1.194,.046,.12],[s*.158,.727,.12],.017,10,true)
  }
  const bottom=shell(front,[0xf55c2c,'kraft'],0,0,.13,levels([
    [.009,-1.178,1.178],[.044,-1.207,1.207],[.761,-.136,.136],[.801,-.072,.072],
  ]),3,4)
  bottom.userData.colorAt=(p,i)=>p.getY(i)>.6?0xff7641:0xde441e
  for(const s of [-1,1]) rod(front,crease,[s*1.188,.046,.14],[s*.124,.757,.14],.009,10,true)
  const tab=joint(front,0,.661,.194)
  tab.userData.separate=true
  k.drum(tab,0xce630f,0,0,0,.156,.043,.017,'z',48)
  k.drum(tab,0xffb20a,0,0,.024,.148,.023,.01,'z',48)
  k.ring(tab,0xe88408,0,0,.037,.124,.003,'z',48)
  return u => {
    letter.position.y=.023+.696*ease(.455,.93,u)-.696*ease(1.015,1.272,u)
    flap.rotation.x=-.25+.22*ease(.29,.95,u)+(PI-.204)*ease(1.122,1.428,u)
    tab.visible=u>=1.396
    tab.scale.setScalar(Math.max(.001,ease(1.396,1.451,u)))
  }
}

// Both stops run along one rail. Following the carriage, rather than
// replacing a mesh mid-turn, keeps every intermediate position reversible.
function carrier(k, root, x, width) {
  const dock=joint(root,x,1.02,0)
  dock.userData.separate=true
  k.shadow(dock,0,.014,0,width*1.51,1.79,.79)
  k.soft(dock,rubber,0,.03,0,width,.059,.834,[.14,.024,.14],2)
  k.soft(dock,satin,0,.074,0,width,.07,.834,[.14,.019,.14],2)
  k.soft(dock,0xe8e2d4,0,.15,0,width-.195,.096,.392,[.092,.022,.099])
  for(const s of [-1,1]) {
    k.box(dock,iron,0,.202,s*.105,width-.304,.094,.081,.014)
    k.box(dock,chrome,0,.246,s*.105,width-.323,.013,.087,.005)
    k.cyl(dock,iron,s*(width/2-.196),.112,.288,.038,.015,'y',16)
    k.cyl(dock,chrome,s*(width/2-.196),.121,.288,.021,.008,'y',6)
  }
  return dock
}

export function desk(k, root, mark) {
  const a=carrier(k,root,-8.24,2.23)
  const b=carrier(k,root,-3.44,2.66)
  const list=group(a,0,.156,-.019)
  list.rotation.x=-.077
  const clip=clipboard(k,list,mark)
  const mail=envelope(k,group(b,0,.191,0),mark)
  return u => {
    a.visible=u<1.1
    b.visible=u>.02&&u<2
    clip(u)
    mail(u)
  }
}
