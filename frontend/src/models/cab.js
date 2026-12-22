import {amber,chrome,coral,graphite,group,ink,iron,lamp,rubber,steel,windowGlass,yellow} from './workshop'

const gasket=0x17212c
const darkSteel=[0x616975,'metal']

// A pressed-steel cab with a shallow roof fairing. The front glass sits
// behind the wipers and rubber seal. Coordinates are relative to the axle.
export function cab(k,p,{paint=yellow,pressed=0xd17707}={}) {
  const {box,soft,cyl,rod,hose,shell}=k
  const g=group(p,1.5,0,0)
  shell(g,paint,0,0,0,[
    [.701,-.703,.741,.775,.121],
    [.716,-.764,.811,.853,.143],
    [.742,-.797,.855,.887,.158],
    [.792,-.828,.892,.909,.164],
    [.856,-.841,.907,.917,.169],
    [1.06,-.844,.909,.918,.171],
    [1.286,-.847,.89,.918,.178],
    [1.405,-.846,.872,.917,.178],
    [1.473,-.846,.848,.915,.181],
    [1.545,-.845,.834,.913,.175],
    [1.957,-.831,.789,.904,.161],
    [2.139,-.813,.766,.895,.15],
    [2.208,-.794,.747,.884,.156],
    [2.259,-.762,.715,.858,.179],
    [2.296,-.719,.666,.814,.192],
    [2.321,-.674,.613,.761,.209],
    [2.361,-.612,.535,.699,.224],
    [2.4,-.57,.475,.656,.229],
    [2.429,-.509,.403,.597,.226],
    [2.447,-.427,.319,.505,.215],
    [2.453,-.321,.186,.378,.185],
  ],8,19,(x,y,z)=>{
    // The bottom edge sweeps around the wheel well. It is part of the
    // side pressing, so its specular band follows the entire arch.
    const arch=Math.sqrt(Math.max(0,.518**2-(x-.031)**2))+.418
    const h=Math.max(0,arch-.701)
    const s=Math.max(0,(1.155-y)/.454)
    return [x,y+h*s, z*(1+h*.184*s)]
  })
  const wind=group(g,.789,1.85,0)
  wind.rotation.z=.112
  soft(wind,gasket,0,0,0,.096,.69,1.521,[.042,.132,.168],4)
  soft(wind,windowGlass,.04,.01,0,.036,.621,1.461,[.019,.116,.153],4)
  soft(wind,rubber,.053,-.334,0,.034,.074,1.428,[.017,.035,.085])
  for(const s of [-1,1]){
    const flank=group(g,0,0,s*.907)
    flank.rotation.x=-.022*s
    // A fine double reveal round the door, with a recessed handle.
    flank.position.z=s*.942
    soft(flank,pressed,-.022,1.657,0,1.263,1.046,.017,[.14,.138,.008])
    soft(flank,paint,-.022,1.657,s*.005,1.237,1.021,.022,[.137,.135,.009])
    soft(flank,gasket,.026,1.836,s*.014,1.083,.641,.031,[.137,.122,.015],4)
    soft(flank,windowGlass,.029,1.84,s*.028,1.013,.567,.023,[.123,.105,.012],4)
    box(flank,gasket,.401,1.834,s*.041,.023,.552,.012,.005)
    soft(flank,pressed,-.407,1.386,s*.028,.247,.111,.017,[.044,.043,.008],2)
    soft(flank,ink,-.408,1.411,s*.056,.205,.049,.062,[.02,.022,.013])
    cyl(flank,steel,-.344,1.343,.047*s,.016,.014,'z',12)
    box(flank,amber,.563,1.327,.039*s,.049,.118,.036,.015)
    // Mirror, articulated mount and silvered rear.
    hose(flank,gasket,[[.473,2.028,0],[.551,2.048,s*.116],[.622,2.049,s*.171],[.664,1.948,s*.194],[.641,1.675,s*.191]],.023,9,16)
    soft(flank,graphite,.647,1.777,s*.201,.139,.344,.163,[.063,.087,.071])
    soft(flank,darkSteel,.578,1.782,s*.203,.013,.294,.133,[.006,.054,.043])
    // Wheel arch trim, fuel step and side marker.
    hose(g,rubber,[[-.491,.565,s*.917],[-.375,.773,s*.919],[.028,.915,s*.931],[.392,.781,s*.922],[.538,.549,s*.917]],.038,10,26)
    box(g,rubber,-.654,.672,s*.864,.262,.246,.249,.037,2)
    for(const y of [.517,.703])box(g,steel,-.657,y,s*.91,.311,.046,.258,.023)
    soft(g,lamp(0xffb120),.628,1.042,s*.911,.171,.067,.063,[.025,.026,.025],2)
    // Glazed head lamp, amber indicator and two wiper arms.
    const head=group(g,.848,.989,s*.606)
    soft(head,pressed,0,0,0,.113,.232,.404,[.04,.064,.064])
    soft(head,gasket,.055,-.004,0,.066,.193,.369,[.032,.046,.061])
    soft(head,lamp(0xffe7b1),.092,.003,-s*.031,.049,.139,.253,[.021,.041,.041])
    soft(head,lamp(0xfffbdf),.121,.014,-s*.031,.011,.076,.216,[.005,.019,.027],2)
    soft(head,lamp(0xff7611),.083,.001,s*.136,.07,.132,.053,[.026,.042,.022],2)
    cyl(wind,rubber,.082,-.32,s*.17,.029,.023,'x',12)
    rod(wind,gasket,[.092,-.311,s*.171],[.109,-.236,s*.406],.013,7)
    rod(wind,rubber,[.103,-.244,s*.19],[.106,-.211,s*.634],.014,8,true)
  }
  soft(g,pressed,.864,1.1,0,.129,.437,.82,[.052,.053,.068])
  soft(g,rubber,.888,1.099,0,.111,.392,.789,[.053,.05,.059])
  for(let i=0;i<4;i++)box(g,graphite,.947,1.244-i*.091,0,.057,.034,.722,.011)
  soft(g,graphite,.792,.722,0,.372,.25,1.883,[.105,.086,.12])
  soft(g,rubber,.822,.599,0,.301,.095,1.794,[.09,.037,.078])
  box(g,0xf3b731,.984,.701,0,.035,.119,.413,.01)
  box(g,0x161a1f,.884,1.382,0,.021,.121,.312,.009)
  for(let i=0;i<2;i++)box(g,iron,.904,1.361+i*.049,0,.018,.021,.285,.005)
  for(const s of [-1,1]){
    cyl(g,iron,.983,.716,s*.598,.043,.027,'x',8)
    cyl(g,chrome,.993,.716,s*.598,.023,.017,'x',6)
    box(g,coral,.917,.669,s*.804,.021,.07,.064,.008)
  }
}
