import {coral,group,ink,ivory,joint,rubber,yellow} from './workshop'

const reflective=0xf5efba,overalls=0x1f3e5a

// A small articulated figure. Feet follow alternating stance/swing phases,
// with the knee straightening on contact. Local forward is positive Z.
export function worker(k,parent,x,y,z,{size=1,skin=0xae663a,helmet=yellow,vest=coral,facing=0,tablet=false}={}) {
  const {ball,rod,box,soft,shell,cyl,hose,shadow}=k
  const root=joint(parent,x,y,z)
  root.userData.separate=true
  root.scale.setScalar(size)
  root.rotation.y=facing
  shadow(root,0,.009,0,1.04,.68,.57)
  const hip=joint(root,0,.709,0)
  const chest=joint(hip,0,.08,0)
  const jacket=shell(chest,vest,0,0,0,[
    [-.142,-.138,.138,.103,.082],[-.13,-.181,.181,.137,.101],
    [-.11,-.211,.211,.154,.13],[-.077,-.221,.221,.162,.139],
    [-.031,-.222,.222,.164,.13],[-.028,-.223,.223,.164,.13],
    [-.016,-.231,.231,.169,.13],[-.004,-.237,.237,.173,.132],
    [.039,-.24,.24,.176,.126],[.082,-.238,.238,.174,.132],
    [.085,-.238,.238,.174,.132],[.135,-.235,.235,.171,.134],
    [.138,-.235,.235,.171,.134],[.24,-.232,.232,.168,.129],
    [.31,-.234,.234,.165,.121],[.362,-.23,.23,.158,.117],
    [.403,-.206,.206,.149,.126],[.426,-.167,.167,.137,.119],
    [.441,-.139,.139,.131,.118],[.444,-.138,.138,.131,.118],
    [.449,-.142,.142,.136,.124],[.472,-.139,.139,.134,.118],
    [.482,-.121,.121,.119,.11],
  ],5,3)
  jacket.userData.colorAt=(pos,i)=>{
    const y=pos.getY(i)
    if(y<-.029)return overalls
    if(y>.442)return ink
    if(y>.083&&y<.136)return reflective
  }
  hose(chest,ink,[[0,-.005,.174],[0,.065,.178],[0,.21,.174],[0,.33,.167],[0,.434,.14]],.009,7,9)
  box(chest,0xf2bc45,0,.319,.177,.025,.053,.012,.005)
  for(const dir of [-1,1]) {
    hose(chest,reflective,[[dir*.108,.12,.164],[dir*.108,.31,.153],[dir*.114,.39,.129],[dir*.139,.431,0],[dir*.114,.39,-.129],[dir*.108,.31,-.153],[dir*.108,.12,-.164]],.018,8,21)
  }
  cyl(chest,skin,0,.478,0,.096,.158)
  const head=joint(chest,0,.529,0)
  ball(head,skin,0,.111,.039,.211,.228,.207,26)
  ball(head,0x352922,0,.143,-.015,.222,.209,.186,20)
  for(const i of [-1,1]){
    ball(head,skin,i*.203,.109,.037,.039,.046,.04,12)
    ball(head,0x251f23,i*.076,.12,.232,.018,.031,.013,14)
    ball(head,ivory,i*.076+.004,.132,.244,.005,.006,.004,8)
  }
  ball(head,skin,0,.083,.239,.03,.026,.032,14)
  hose(head,0x682d24,[[-.039,.033,.231],[0,.024,.233],[.039,.033,.231]],.0052,6,9)
  shell(head,helmet,0,0,0,[
    [.204,-.218,.218,.233,.216,.232],[.208,-.253,.253,.272,.249,.269],
    [.219,-.266,.266,.299,.26,.296],[.231,-.263,.263,.299,.261,.298],
    [.242,-.248,.248,.254,.246,.252],[.268,-.244,.244,.241,.242,.24],
    [.331,-.228,.228,.22,.226,.219],[.379,-.19,.19,.187,.189,.186],
    [.425,-.129,.129,.137,.128,.136],[.451,-.074,.074,.087,.073,.086],
    [.456,-.039,.039,.041,.038,.04],
  ],8,1,(x,y,z)=>[x,y,z+Math.max(0,1-Math.abs(y-.222)/.035)*.046])
  for(const dir of [-1,1])hose(head,helmet,[[dir*.097,.336,.183],[dir*.087,.419,.092],[dir*.084,.437,0],[dir*.087,.41,-.092],[dir*.097,.313,-.188]],.013,8,14)
  soft(head,helmet,0,.402,0,.07,.115,.316,[.034,.053,.129],2)
  const legs=[],arms=[]
  for(const sign of [-1,1]){
    const leg=joint(hip,.123*sign,0,0)
    rod(leg,overalls,[0,0,0],[0,-.302,0],.101,10,true)
    const shin=joint(leg,0,-.297,0)
    rod(shin,overalls,[0,0,0],[0,-.287,0],.088,10,true)
    cyl(shin,reflective,0,-.183,0,.094,.039,'y',14)
    soft(shin,rubber,0,-.33,.038,.19,.145,.293,[.082,.06,.084],2)
    soft(shin,0x191b22,0,-.383,.042,.198,.045,.306,[.083,.016,.085],2)
    box(shin,ink,0,-.268,.095,.12,.013,.059,.006)
    const arm=joint(chest,.267*sign,.316,0)
    rod(arm,overalls,[0,.002,0],[0,-.217,0],.09,10,true)
    cyl(arm,reflective,0,-.093,0,.096,.038,'y',14)
    const elbow=joint(arm,0,-.22,0)
    rod(elbow,overalls,[0,0,0],[0,-.222,0],.078,10,true)
    cyl(elbow,ink,0,-.202,0,.084,.08,'y',10)
    ball(elbow,ivory,0,-.295,.01,.082,.1,.091,16)
    ball(elbow,ivory,-sign*.059,-.271,.047,.043,.057,.048,12)
    legs.push({leg,shin,sign})
    arms.push({arm,elbow,sign})
  }
  if(tablet){
    const board=group(chest,.018,.123,.432)
    board.rotation.x=-.83
    soft(board,ink,0,0,0,.405,.497,.051,[.048,.048,.024],2)
    cyl(board,0x0e1b25,-.12,.171,.026,.03,.006,'z',12)
    box(board,0x96acc7,0,.005,.026,.051,.047,.006,.002).rotation.z=.785
    box(board,0xc5eeeb,0,0,-.028,.352,.414,.018,.01)
    for(let i=0;i<3;i++)box(board,0x47756e,0,.101-i*.1,-.042,.211,.02,.012)
  }

  function pose(t,{walk=0,wave=0,look=0,nod=0,reach=0,phase=t*7.2}={}){
    const stride=Math.sin(phase)*walk
    hip.position.y=.709+.021*stride*stride+.005*Math.sin(t*2.4)
    chest.rotation.set(.028+walk*.068,Math.sin(t*1.5)*.046+look*.18+stride*.105,.026*stride)
    head.rotation.set((tablet?.26:0)+nod+.036*Math.sin(t*1.77),look+Math.sin(t*.93)*.11,.052*Math.sin(t*1.4))
    for(const {leg,shin,sign} of legs){
      const lift=Math.max(0,sign*Math.cos(phase))*walk
      leg.rotation.x=-sign*stride*.51-.33*lift
      shin.rotation.x=.69*lift+.022
    }
    for(const {arm,elbow,sign} of arms){
      const a=sign===1?wave:0
      const reading=tablet?1:0
      arm.rotation.z=sign*(.075+a*1.95+reading*.055)
      arm.rotation.x=.05+sign*stride*.45-.43*reading-.81*reach-.28*a
      elbow.rotation.set(-.22-reading*1.05-.61*reach-a*.61,0,-sign*.26*reading+a*(.88+.36*Math.sin(t*9)))
    }
  }
  pose(0)
  return {root,pose,head,hip,arms}
}
