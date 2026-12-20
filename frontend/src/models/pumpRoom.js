import {amber,chrome,graphite,group,half,ink,iron,ivory,joint,PI,rubber,steel,teal,turn} from './workshop'
import {valve,flange} from './equipment'
import {bolt,lampButton,pipe,pipeFoot,slab} from './fittings'

const enamel=0x007e7b
const seam=0x075958
const cabinetBlue=0x2a4f80

function contactor(k,p,x,y,z) {
  const {box,soft,cyl}=k
  const body=group(p,x,y,z)
  soft(body,0x222d3c,0,0,-.071,.691,.921,.246,[.044,.059,.053])
  box(body,0xd2d2c8,0,0,0,.651,.855,.447,.047,2)
  for(let i=0;i<3;i++){
    const x=(i-1)*.203
    for(const s of [-1,1]){
      box(body,ivory,x,s*.357,.19,.183,.189,.186,.022)
      cyl(body,graphite,x,s*.355,.283,.063,.021,'z',18)
      cyl(body,steel,x,s*.355,.294,.045,.018,'z',14)
      box(body,rubber,x,s*.355,.304,.06,.009,.008).rotation.z=.51
      pipe(k,body,0x304158,[[x,s*.388,.021],[x,s*.552,.021],[x,s*.552,-.143]],.026,.083,9)
    }
  }
  soft(body,0x173f6b,0,0,.236,.617,.494,.159,[.048,.044,.037],2)
  box(body,ink,0,.028,.319,.351,.216,.041,.012)
  box(body,amber,0,.027,.354,.226,.117,.061,.018,2)
  for(const sign of [-1,1])box(body,0x4774a0,sign*.253,0,.317,.041,.402,.018,.008)
  for(let i=0;i<3;i++)box(body,0x8badbd,-.071+i*.071,-.151,.32,.046,.022,.019)
}

function cabinet(k,g){
  const {box,cyl,soft}=k
  const p=group(g,1.97,.24,-.608)
  slab(k,p,0x254266,0,0,0,1.632,.189,.986,.086,.031)
  // One folded shell around the recessed chassis. The returns follow the
  // door opening, with the backplate physically behind the closed door.
  k.shell(p,cabinetBlue,0,1.243,0,[
    [-.469,-.694,.694,1.091,.066],[-.455,-.735,.735,1.133,.066],
    [-.402,-.772,.772,1.164,.067],[.314,-.772,.772,1.164,.065],
    [.347,-.76,.76,1.152,.06],[.368,-.717,.717,1.115,.051],
    [.367,-.674,.674,1.061,.051],[.336,-.653,.653,1.038,.049],
    [-.321,-.653,.653,1.038,.049],[-.345,-.641,.641,1.021,.048],
  ],6,4).rotation.x=half
  const door=joint(p,-.735,.172,.422)
  door.userData.separate=true
  soft(door,cabinetBlue,.727,1.063,0,1.451,2.103,.069,[.057,.059,.026],2)
  box(door,0x345887,.727,1.993,.036,1.383,.053,.021,.009)
  for(const [i,color] of [0x43cf79,0xffba23,0xd84629].entries())lampButton(k,door,.326+.369*i,1.716,.061,color,i===0,.099)
  box(door,ink,1.206,.788,.052,.146,.571,.084,.042,2)
  box(door,steel,1.214,.828,.111,.085,.382,.094,.036,2)
  for(let i=0;i<6;i++)box(door,0x1c3f6c,.424,.492+i*.063,.043,.426,.029,.038,.011)
  for(const y of [.512,1.914])cyl(p,iron,-.726,y,.398,.053,.281,'y',16)
  for(const sign of [-1,1])for(let i=0;i<8;i++){
    box(p,0x203c63,.761*sign,1.337+i*.079,0,.018,.044,.548,.007)
    box(p,0x426389,.771*sign,1.369+i*.079,0,.027,.034,.555,.009)
  }
  const tray=group(p,0,0,-.756)
  soft(tray,rubber,0,1.23,.443,1.364,2.111,.028,[.059,.053,.008],2)
  soft(tray,0x849299,0,1.23,.472,1.298,1.989,.031,[.053,.04,.014],2)
  for(let i=0;i<2;i++){
    const y=1.233+(i-.5)*1.34
    box(tray,0x424e57,0,y,.525,1.271,.174,.086,.023)
    for(let j=0;j<21;j++)box(tray,0x6c7982,-.575+.058*j,y,.572,.032,.133,.021)
  }
  box(tray,chrome,0,1.29,.519,1.234,.235,.071,.014)
  for(const s of [-1,1]){
    box(tray,iron,s*.548,1.27,.572,.151,1.083,.101,.018)
    for(let i=0;i<7;i++)box(tray,0x9aa3a8,s*.547,.819+i*.149,.634,.099,.072,.032,.008)
    for(const j of [-1,1])bolt(k,tray,s*.592,1.242+j*.888,.5)
  }
  contactor(k,tray,0,1.236,.717)
  return door
}

function pump(k,p){
  const {box,cyl,drum,shell,ring,rod}=k
  const g=group(p,.264,.221,.772)
  slab(k,g,0x176a69,0,0,0,2.953,.199,1.254,.081,.04)
  for(const x of [-1.028,.041,.937]){
    box(g,0x156967,x,.258,0,.371,.127,.926,.033)
    box(g,enamel,x,.412,0,.28,.317,.589,.029)
    for(const sign of [-1,1])bolt(k,g,x,.327,sign*.378,.042,'y')
  }
  const y=.824
  const casing=group(g,-.958,y,0)
  // Spun volute with a rolled-in inlet, followed by the motor shroud.
  shell(casing,enamel,0,0,0,[
    [-.568,.19],[-.511,.222],[-.422,.254],[-.342,.344],[-.269,.477],
    [-.18,.557],[-.068,.589],[.072,.594],[.202,.561],[.272,.503],
    [.312,.386],[.346,.269],[.367,.22],
  ].map(([y,r])=>[y,-r,r,r,r*.997]),12,1).rotation.z=-half
  ring(casing,0x159b8e,.124,0,0,.58,.018,'x',42)
  drum(casing,seam,.34,0,0,.271,.114,.026,'x')
  cyl(casing,chrome,.421,0,0,.164,.283,'x')
  cyl(casing,graphite,.549,0,0,.203,.14,'x')
  cyl(casing,teal,.028,.454,0,.219,.362)
  flange(k,casing,.028,.685,0,.161,'y')
  drum(g,enamel,.45,y,0,.49,1.551,.14,'x',48)
  for(let i=0;i<24;i++){
    const a=turn*i/24
    box(g,0x139893,.444,y+.482*Math.cos(a),.482*Math.sin(a),1.102,.121,.04,.017).rotation.x=a
  }
  drum(g,seam,1.043,y,0,.523,.056,.013,'x',36)
  drum(g,teal,1.197,y,0,.528,.361,.122,'x',48)
  drum(g,0x124b55,1.383,y,0,.427,.041,.017,'x',32)
  const fan=joint(g,1.406,y,0)
  for(let i=0;i<7;i++){
    const a=i*turn/7
    box(fan,0x7ba6a6,0,.192*Math.cos(a),.192*Math.sin(a),.036,.324,.099,.016).rotation.x=a+.26
  }
  for(let i=0;i<3;i++)ring(g,0x248886,1.439,y,0,.163+i*.121,.018,'x',32)
  for(let i=0;i<4;i++){
    const a=i*PI/4
    rod(g,enamel,[1.437,y+.417*Math.cos(a),.417*Math.sin(a)],[1.437,y-.417*Math.cos(a),-.417*Math.sin(a)],.015)
  }
  drum(g,enamel,1.455,y,0,.122,.039,.014,'x',24)
  box(g,enamel,.324,y+.564,0,.606,.173,.566,.054,2)
  box(g,0x22938a,.324,y+.694,0,.709,.091,.587,.031)
  for(const s of [-1,1])bolt(k,g,.324+.189*s,y+.743,.144,.034,'y')
  pipe(k,g,rubber,[[.564,y+.579,-.178],[.685,y+.574,-.772],[1.227,.386,-.795],[1.251,.386,-1.197]],.047,.241)
  return fan
}

export function pumpRoom(k,parent){
  const g=joint(parent,3.82,0,3.204)
  g.rotation.y=-.257
  slab(k,g,0xbdb3ab,0,0,0,5.948,.224,3.451,.504,.06)
  const door=cabinet(k,g)
  const rotor=pump(k,g)
  pipe(k,g,steel,[[-2.523,.232,.773],[-2.523,1.044,.773],[-.867,1.044,.773]],.142,.352,20)
  pipeFoot(k,g,-2.523,.773,.222,.143)
  const wheel=valve(k,g,-1.578,1.044,.773,.143,amber)
  pipe(k,g,steel,[[-.665,1.735,.772],[-.665,2.087,.772],[-.665,2.087,-.74],[-.665,.22,-.74]],.151,.345,20)
  pipeFoot(k,g,-.665,-.74,.221,.144)
  k.shadow(g,.271,.236,.747,3.871,2.367,.58)
  k.shadow(g,1.726,.237,-.721,2.781,1.798,.45)
  let spin=0,last=0
  return {animate(t,inspect) {
    // Cutaway view of the contactor. Keep the motor still while inspecting.
    door.rotation.y=-inspect*1.852
    spin+=Math.max(0,t-last)*(1-inspect)*4.6
    last=t
    rotor.rotation.x=-spin
    wheel.rotation.y=.053*Math.sin(t*1.417)
  }}
}
