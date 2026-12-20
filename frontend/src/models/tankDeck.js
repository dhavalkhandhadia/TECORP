import {chrome,coral,group,half,iron,ivory,joint,steel,turn,yellow} from './workshop'
import {flange,transmitter,valve} from './equipment'
import {pipe,pipeFoot,slab} from './fittings'
import {worker} from './crew'

const enamel=0xefe4d1
const band=0x007f80

function vessel(k,parent,x,z,size,ladder){
  const {shell,ring,cyl,drum,box}=k
  const g=group(parent,x,0,z)
  g.scale.setScalar(size)
  // Shoulder, crown and knuckle are one spun surface. The teal band is
  // painted into it so the reflection travels uninterrupted around it.
  const contour=[
    [.116,1.148],[.135,1.235],[.177,1.289],[.251,1.32],[.314,1.329],
    [.474,1.33],[2.32,1.33],[2.325,1.33],[2.717,1.33],[2.721,1.33],
    [2.917,1.33],[3.024,1.319],[3.113,1.287],[3.192,1.218],[3.247,1.097],
    [3.285,.914],[3.31,.609],[3.318,.305],[3.319,.108],
  ]
  const body=shell(g,enamel,0,0,0,contour.map(([y,r])=>[y,-r,r,r,r*.999,r*.999]),16,1)
  body.userData.colorAt=(positions,i)=>{
    const y=positions.getY(i)
    if(y>2.323&&y<2.719)return band
  }
  drum(g,0xada496,0,.135,0,1.399,.27,.049,'y',56)
  ring(g,0x998b7a,0,.198,0,1.383,.018,'y',52)
  ring(g,0xc8baa4,0,.319,0,1.325,.013,'y',54)
  drum(g,0xd1c2ae,0,3.32,0,.312,.094,.032)
  drum(g,ivory,0,3.376,0,.257,.096,.045)
  const guard=group(g)
  guard.rotation.y=ladder
  // Leave a gap for the ladder. The rolled ends continue over the crown.
  for(const h of [3.49,3.78]){
    const rail=ring(guard,yellow,0,h,0,1.219,.033,'y',64,turn-.306)
    rail.rotation.order='YXZ'
    rail.rotation.y=-half-.153
  }
  for(let i=0;i<14;i++){
    const a=.168+i*(turn-.336)/13
    cyl(guard,yellow,1.218*Math.sin(a),3.481,1.218*Math.cos(a),.033,.6,'y',10)
  }
  for(const s of [-1,1]){
    const px=.194*s
    pipe(k,guard,yellow,[[px,.182,1.432],[px,3.784,1.432],[px,3.784,1.187]],.033,.156,10)
    for(const y of [.4,1.45,2.501,3.047])box(guard,0xcc8615,px,y,1.352,.052,.039,.165)
  }
  for(let i=0;i<14;i++)cyl(guard,yellow,0,.323+i*.245,1.43,.027,.391,'x',10)
}

export function tankDeck(k,parent) {
  const {box,cyl,shadow}=k
  const deck=joint(parent,-3.88,0,-3.22)
  deck.rotation.y=.205
  slab(k,deck,0xb6ada3,0,0,0,6.391,.232,4.05,.431,.063)
  const g=group(deck,0,.227,0)
  vessel(k,g,-1.505,-.321,1,.147)
  vessel(k,g,1.459,-.427,.939,.102)
  pipe(k,g,steel,[[-.882,3.192,-.47],[-.882,4.03,-.47],[-.205,4.03,-.47],[-.205,.155,-.47]],.128,.236,20)
  for(const [x,y,z] of [[-.883,3.31,-.47],[-.205,2.771,-.47],[-.205,1.188,-.47]])cyl(g,chrome,x,y,z,.164,.089)
  pipe(k,g,steel,[[1.931,2.494,-.36],[2.953,2.494,-.36],[2.953,.04,-.36]],.119,.31,16)
  pipe(k,g,steel,[[-1.967,.031,1.554],[-1.967,1.001,1.554],[2.651,1.001,1.554],[2.651,.01,1.554]],.139,.288,20)
  for(const x of [-1.967,2.651])pipeFoot(k,g,x,1.554,.01)
  for(const x of [-.974,1.939]){
    box(g,iron,x,.415,1.554,.104,.827,.143,.016)
    box(g,steel,x,.037,1.554,.402,.067,.328,.024)
    cyl(g,iron,x,1,1.554,.164,.152,'x')
  }
  const wheel=valve(k,g,.13,1.001,1.554,.135,0xf5760b)
  flange(k,g,-1.373,1.001,1.554,.136)
  flange(k,g,1.697,1.001,1.554,.136)
  cyl(g,chrome,1.015,1.18,1.554,.093,.393)
  cyl(g,iron,1.015,1.343,1.554,.13,.082,'y',6)
  const {lcd}=transmitter(k,g,1.015,1.371,1.554,.777)
  shadow(g,-1.424,.018,-.298,4.27,4.08,.54)
  shadow(g,1.443,.018,-.362,4.133,3.975,.54)
  const operator=worker(k,deck,2.44,0,2.49,{size:.76,facing:-1.993,helmet:yellow,vest:coral,tablet:true})
  return {animate(t,active,pressure){
    operator.pose(t+.67,{nod:-.16+.239*Math.sin(t*1.261),look:.27*Math.cos(t*.78)})
    wheel.rotation.y=.048*Math.sin(t*.918)
    // A tiny local LCD. Only update the texture when its rounded digits change.
    const reading=(pressure??(6.25+.18*Math.sin(t*.773)+.035*Math.sin(t*1.217))).toFixed(2)
    const map=lcd.material.map
    if(active&&map.userData.reading!==reading){
      const el=map.image,c=el.getContext('2d')
      c.clearRect(0,0,el.width,el.height)
      c.fillText(reading,el.width/2,el.height*.87,el.width*.95)
      map.needsUpdate=true
      map.userData.reading=reading
    }
  }}
}
