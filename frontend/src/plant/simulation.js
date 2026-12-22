// Local illustrations only. Signals, permissives and demands never enter an
// enquiry. A command and a response are deliberately two different things.
export const initial = [
  { fitted:true, pressure:6.25 },
  { fitted:true, turned:false, attempt:0 },
  { fitted:true, connected:false, attempt:0 },
  { fitted:true, demand:false, cutaway:false, attempt:0 },
]

// Keep the controls off the gauge, the crest and the operator's console.
export const positions = [[17.8,29],[76,21],[29,60],[76,70]]
export const imagePath = name => {
  const edition = name === 'overview' || name === 'preview' ? 'ivory-' : ''
  return '/media/plant/' + edition + name + '.webp'
}

export function operate(area,s,action){
  if(action.type==='fit'){
    if(s.fitted===action.value)return s
    // Never automatically grant a permissive or start a motor on refit.
    const rest=area===0?{pressure:s.pressure}:area===3?{cutaway:true}:{}
    return {...initial[area],...rest,fitted:action.value}
  }
  switch(area){
    case 0: {
      if(action.type!=='pressure'||!Number.isFinite(action.value))return s
      const pressure=Math.max(0,Math.min(10,Math.round(action.value*20)/20))
      return s.pressure===pressure?s:{...s,pressure}
    }
    case 1:
      if(action.type==='turn')return {...s,turned:!s.fitted&&!s.turned,attempt:s.attempt+1}
      break
    case 2:
      if(action.type==='clamp')return {...s,connected:s.fitted&&!s.connected,attempt:s.attempt+1}
      break
    case 3:
      if(action.type==='demand')return {...s,demand:s.fitted&&action.value,lastKey:action.value?'start':'stop',attempt:s.attempt+1}
      if(action.type==='inspect')return {...s,cutaway:!s.cutaway}
      break
  }
  return s
}

export function output(area,s){
  switch(area){
    case 0:
      return {photo:s.fitted?'pressure':'plug',signal:s.fitted?4+s.pressure*1.6:null}
    case 1:
      return {photo:s.fitted?'lock':s.turned?'turned':'free',held:s.fitted,moving:!s.fitted&&s.turned}
    case 2:
      return {photo:!s.fitted?'bare':s.connected?'clamp':'detached',permitted:s.fitted&&s.connected}
    case 3:
      return {photo:s.cutaway?(s.fitted?'cutaway':'rail'):'pump',running:s.fitted&&s.demand}
    default:return {photo:'overview'}
  }
}

// A demo performs exactly the same actions as the visitor. Each cue gets a
// stable snapshot, so changing speed or taking over can never repeat a command.
const without={type:'fit',value:false}
const restore={type:'fit',value:true}
const inspect={type:'inspect'}
const trySwitch={type:'turn'}
const attach={type:'clamp'}
const start={type:'demand',value:true}
const stop={type:'demand',value:false}
const sequence=[
  [[1450],[2100,{type:'pressure',value:8.5}],[1700,without],[1850,{type:'pressure',value:3.5}],[1550,restore],[1580,{type:'pressure',value:6.25}]],
  [[1550],[1850,trySwitch],[1450,without],[1940,trySwitch],[900,trySwitch],[1680,restore]],
  [[1780],[2420,attach],[1810,attach],[1230,without],[1550,attach],[1050,restore],[2020,attach]],
  [[1350],[1850,start],[1430,inspect],[1780,stop],[1620,without],[1700,start],[1350,restore],[1680,start],[1630,inspect],[1700,stop]]
]

export function makeDemo(first=-1){
  const list=[]
  const single=first>=0
  sequence.forEach((items,area)=>{
    if(single&&area!==first)return
    let state=initial[area]
    for(const [duration,action] of items){
      if(action)state=operate(area,state,action)
      list.push({area,state,duration,action})
    }
  })
  return list
}
