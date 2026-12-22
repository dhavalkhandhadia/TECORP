import {amber,chrome,coral,graphite,group,iron,joint,lamp,PI,rubber,steel,yellow} from './workshop'
import { cab } from './cab'
import { tire } from './equipment'

// Local +X points towards the cab. The deck is 1.02 above road level.
export function truck(k,p,x,y,z,{tanker=false,size=1,facing=0,enclosed=false}={}) {
  const {box,cyl,drum,ring,shadow}=k
  const root=joint(p,x,y,z)
  root.scale.setScalar(size)
  root.rotation.y=facing
  shadow(root,-.21,.008,0,7.15,2.85,.7)
  const wheels=[]
  const chassis=group(root)
  box(chassis,graphite,-.14,.66,0,4.97,.39,1.475,.09,2)
  box(chassis,rubber,-.15,.48,0,4.28,.16,1.27,.047)
  const axles=tanker?[-2.02,-1.055,1.526]:[-1.838,1.526]
  for(const a of axles){
    cyl(root,rubber,a,.421,0,.095,1.59,'z')
    for(const side of [-1,1]){
      wheels.push(tire(k,root,a,.423,side*.815,.418,.286,side))
      shadow(root,a,.009,side*.82,1.1,.75,.58)
    }
  }
  cab(k,root,enclosed ? {paint:0xf4f1e8,pressed:0x857e72} : undefined)
  for(const sign of [-1,1]){
    for(const x of axles.slice(0,-1)){
      const cover=ring(root,iron,x,.42,.838*sign,.471,.049,'z',36,2.64)
      cover.rotation.z=.25
      cover.scale.z=3.9
      const rim=ring(root,graphite,x,.42,.978*sign,.464,.036,'z',38,2.67)
      rim.rotation.z=.235
    }
    box(root,iron,.224,.525,sign*.678,.603,.351,.334,.068,3)
    for(const dy of [.478,.64])box(root,steel,.205,dy,sign*.86,.473,.072,.124,.017)
    box(root,rubber,-2.496,.509,sign*.796,.051,.525,.381,.011)
  }
  box(root,graphite,-1.02,.913,0,3.29,.173,1.889,.041)
  box(root,steel,-1.018,.997,0,3.28,.046,1.898,.021)
  for(const side of [-1,1]){
    box(root,lamp(0xf0371a),-2.681,.78,.698*side,.044,.159,.242,.017)
    for(let i=0;i<4;i++)box(root,i%2?ivoryTape:coral,-2.307+i*.795,.931,.951*side,.642,.069,.021,.006)
  }
  if(tanker){
    const tank=group(root,-1.033,1.77,0)
    drum(tank,steel,0,0,0,.793,3.244,.255,'x',46)
    for(const i of [-1,1]){
      for(const a of [.554,1.361])ring(tank,chrome,a*i,0,0,.798,.032,'x',44)
      box(tank,iron,.89*i,-.679,0,.175,.237,1.343,.055)
      drum(tank,steel,i*1.614,0,0,.551,.055,.027,'x')
    }
    cyl(tank,iron,0,.803,0,.261,.1)
    drum(tank,chrome,0,.871,0,.323,.069,.021)
    for(let i=0;i<8;i++)cyl(tank,iron,.26*Math.cos(i*PI/4),.917,.26*Math.sin(i*PI/4),.023,.033,'y',6)
    box(tank,iron,-.991,-.717,.84,.426,.192,.12,.03)
    cyl(tank,chrome,-.994,-.689,.952,.061,.137,'z')
  }else if(!enclosed){
    for(const s of [-1,1]){
      box(root,amber,-1.017,1.107,s*.907,3.211,.176,.084,.025)
      box(root,yellow,-1.017,1.193,s*.904,3.211,.041,.089,.015)
      for(let j=0;j<4;j++)box(root,iron,-2.437+j*.96,1.09,.958*s,.053,.215,.043,.012)
    }
    box(root,yellow,.554,1.454,0,.094,.915,1.9,.041)
  }
  return {root,spin(distance){for(const wheel of wheels)wheel.rotation.z=-distance/.418}}
}
const ivoryTape=0xffe6a9
