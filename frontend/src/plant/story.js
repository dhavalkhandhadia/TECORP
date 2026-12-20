// The timeline uses the film's own exposure numbers. The two identical
// display frames of each pose get the same caption, jump target and state.
export const rate=12
export const length=420
export const chapters=[
  {start:0, label:'At the bench'},
  {start:62, label:'The TEC case'},
  {start:108, area:0, label:'Pressure transmitter'},
  {start:172, area:1, label:'Lockout padlock'},
  {start:244, area:2, label:'Earthing clamp'},
  {start:304, area:3, label:'Motor contactor'},
  {start:382, label:'Back at the bench'},
]

const beats=[
  [0,'Test pending'],
  [21,'Test failed','warn'],
  [62,'Four parts'],
  [108,'No signal','warn'],
  [125,'Fitting transmitter'],
  [147,'Signal restored','ok'],
  [172,'Handle free','warn'],
  [181,'Drive turning','warn'],
  [192,'Handle free','warn'],
  [197,'Fitting padlock'],
  [219,'Switch locked','ok'],
  [231,'Handle blocked','ok'],
  [244,'Transfer blocked','warn'],
  [256,'Connecting clamp'],
  [278,'Awaiting contact'],
  [292,'Transfer enabled','ok'],
  [304,'Motor stopped'],
  [307,'Start blocked','warn'],
  [319,'Contactor missing','warn'],
  [325,'Fitting contactor'],
  [347,'Contactor fitted'],
  [367,'Motor running','ok'],
  [382,'Retest'],
  [390,'Test passed','ok']
]

export function sceneAt(time){
  const frame=Number.isFinite(time)?Math.max(0,Math.min(length,Math.floor(time*rate+.0001))):0
  const index=chapters.findLastIndex(c=>c.start<=frame)
  const [,message,tone]=beats.findLast(([start])=>start<=frame)
  const chapter=chapters[index]
  return {...chapter,frame,index,message,tone}
}

export function timecode(elapsed){
  const rounded=Math.floor(elapsed)
  return Math.floor(rounded/60)+':'+String(rounded%60).padStart(2,'0')
}
