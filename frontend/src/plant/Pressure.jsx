import {useEffect, useId, useRef} from 'react'
import {useMotionValueEvent, useSpring} from 'framer-motion'
import {imagePath} from './simulation'

const angle=n=>-135+n*27
const tickCount=100
const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
const strokes={
  a:'M3 1h22l-3 3H6Z',
  b:'M26 2v19l-2 2-2-2V6Z',
  c:'M26 25v19l-4-4V26l2-2Z',
  d:'M3 45h22l-4-4H7Z',
  e:'M2 25v19l4-4V26l-2-2Z',
  f:'M2 2v19l2 2 2-2V6Z',
  g:'M5 23l2-2h14l2 2-2 2H7Z'
}

function segmentCode(value){
  const digitsText=value.toFixed(2).padStart(5,' ')
  return Array.from(digitsText, n => n===' '?'':n==='.'?'•':digits[Number(n)])
}

// A seven-segment LCD has fixed character cells. Update the electrodes
// directly, without making the whole station render once per spring frame.
function Display({pressure}){
  const ink=useRef(null)
  function draw(value){
    const cells=segmentCode(Math.max(0,Math.min(10,value)))
    if(!ink.current)return
    const columns=ink.current.children
    for(let i=0;i<columns.length;i++){
      const code=cells[i]
      const group=columns[i]
      if(group.dataset.number===code)continue
      group.dataset.number=code
      for(const node of group.children)node.setAttribute('opacity',code.includes(node.dataset.bar)?'1':'.035')
    }
  }
  useEffect(()=>{draw(pressure.get())},[pressure])
  useMotionValueEvent(pressure,'change',draw)
  return <g fill="#162a22" transform="translate(1221 240) skewX(-1)">
    <g ref={ink}>{[0,36,70,82,118].map((x,j)=><g key={x} transform={'translate('+x+' 0) scale(1.16 1.13)'}>
      {j===2?<rect x="1" y="39" width="6" height="6" rx="1" data-bar="•"/>:
        Object.entries(strokes).map(([k,d])=><path key={k} d={d} data-bar={k}/>)}
    </g>)}</g>
    <text x="82" y="78" fontWeight="650" fontSize="25" textAnchor="middle">bar</text>
  </g>
}

function Gauge({reading,present}){
  const id=useId()
  const pointer=useRef(null)
  const pose=value=>'rotate('+angle(Math.max(0,Math.min(value,10)))+')'
  useMotionValueEvent(reading,'change',value=>pointer.current?.setAttribute('transform',pose(value)))
  return <svg className="printed-gauge" viewBox="0 0 1536 1024" aria-hidden="true">
    <defs>
      <linearGradient id={id+'-pin'} x1="0" y1="0" x2="1" y2=".7">
        <stop stopColor="#f9e2bf"/><stop offset=".48" stopColor="#665440"/><stop offset=".62" stopColor="#2f251e"/><stop offset="1" stopColor="#ad8e72"/>
      </linearGradient>
      <linearGradient id={id+'-hand'}>
        <stop stopColor="#131312"/><stop offset=".47" stopColor="#393430"/><stop offset=".56" stopColor="#201d1a"/><stop offset="1" stopColor="#121211"/>
      </linearGradient>
    </defs>
    <g transform="translate(256 391) scale(.85 1)" fill="#251e19">
      {Array.from({length:tickCount+1},(_,i)=>{
        const major=i%10===0, half=i%5===0
        const deg=angle(i/10)
        return <path key={i} stroke="currentColor" style={{color:'#30251b'}} strokeWidth={major?3.45:half?2.2:1.64}
          transform={'rotate('+deg+')'} d={'M0 -148V'+(major?-125:half?-131:-137)}/>
      })}
      {Array.from({length:11},(_,i)=>{
        const rad=angle(i)*Math.PI/180
        return <text key={i} fontFamily="Geist, sans-serif" textAnchor="middle" fontWeight="660" fontSize="27"
          x={Math.sin(rad)*106} y={-Math.cos(rad)*106+9}>{i}</text>
      })}
      <text textAnchor="middle" fontSize="24" fontWeight="650" y="116">bar</text>
      <g ref={pointer} className="gauge-hand" transform={pose(reading.get())}>
        <path d="M-1 -140 Q-1 -142 1 -140 L6 1 L13 48 Q14 53 9 54 H-9 Q-14 53 -13 48 L-6 1 Z"
          fill={'url(#'+id+'-hand)'} stroke="#181615" strokeWidth="1.8" style={{filter:'drop-shadow(4px 4px 3px #29140964)'}}/>
        <path d="M-1 -120L-5 -8" stroke="#aa9980" strokeWidth="1.25"/>
      </g>
      <circle r="14" fill={'url(#'+id+'-pin)'} stroke="#251911" strokeWidth="1.7"/>
      <circle r="11.5" fill="#292626"/><circle r="3.5" fill={'url(#'+id+'-pin)'}/>
    </g>
    {present&&<Display pressure={reading}/>}
  </svg>
}

// Forty-eight ray-traced poses cover one repeat of the four-spoke casting.
// Its centre nut and light sources don't rotate with the spokes.
function Wheel({spindle}){
  const canvas=useRef(null)
  const frames=useRef(null)
  const last=useRef(-1)
  function paint(value){
    const frame=(Math.round((value-6.25)*13.6)%48+48)%48
    const node=canvas.current
    if(!node||!frames.current||frame===last.current)return
    const c=node.getContext('2d')
    if(!c)return
    c.clearRect(0,0,528,316)
    c.drawImage(frames.current,frame%6*528,Math.floor(frame/6)*316,528,316,0,0,528,316)
    last.current=frame
    node.dataset.frame=String(frame)
  }
  useEffect(()=>{
    const atlas=new Image()
    let disposed=false,retried=false
    function preload(){
      if(disposed||frames.current)return
      retried=false
      atlas.src=imagePath('wheel')
    }
    atlas.onload=()=>{
      if(disposed)return
      frames.current=atlas
      paint(spindle.get())
    }
    atlas.onerror=()=>{
      if(!retried&&!disposed){retried=true;atlas.src=imagePath('wheel')+'?retry=1'}
    }
    atlas.decoding='async'
    atlas.fetchPriority='low'
    preload()
    window.addEventListener('online',preload)
    return ()=>{
      disposed=true
      frames.current=null
      atlas.onload=atlas.onerror=null
      window.removeEventListener('online',preload)
    }
  },[spindle])
  useMotionValueEvent(spindle,'change',paint)
  return <div className="pressure-spindle" aria-hidden="true">
    <img alt="" src={imagePath('wheel-stop')} draggable={false}/>
    <canvas ref={canvas} width="528" height="316"/>
  </div>
}

export default function Pressure({state,shown,act,still,tick,paused}){
  const hand=useRef(null)
  const skipped=useRef(false)
  const spindle=useSpring(state.pressure,{stiffness:495,damping:35,mass:.82})
  const reading=useSpring(state.pressure,{stiffness:102,damping:15.7,mass:1})
  useEffect(()=>{
    for(const spring of [spindle,reading]){
      if(paused)spring.stop()
      else if(still)spring.jump(state.pressure)
      else spring.set(state.pressure)
    }
  },[state.pressure,still,reading,spindle,paused])
  const change=value=>act({type:'pressure',value})
  function grab(e){
    if(!e.isPrimary||e.button!==0)return
    const r=e.currentTarget.getBoundingClientRect()
    const x=r.left+r.width/2,y=r.top+r.height/2
    const angleAt=ev=>Math.atan2((ev.clientY-y)/r.height,(ev.clientX-x)/r.width)
    const radius=ev=>Math.hypot((ev.clientX-x)/r.width,(ev.clientY-y)/r.height)
    const radial=radius(e)>.276
    hand.current={id:e.pointerId,touch:e.pointerType==='touch',r,x:e.clientX,y:e.clientY,angleAt,radial,radius,
      angle:angleAt(e),from:state.pressure,value:state.pressure}
    skipped.current=false
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function turn(e){
    const h=hand.current
    if(!h||h.id!==e.pointerId)return
    const dx=e.clientX-h.x,dy=e.clientY-h.y
    if(!skipped.current&&Math.hypot(dx,dy)<3)return
    if(!skipped.current&&h.radial){
      // A pull across the hub is a scrub. Tangential pulls follow the rim.
      const normal=dx/h.r.width*Math.cos(h.angle)+dy/h.r.height*Math.sin(h.angle)
      const along=dy/h.r.height*Math.cos(h.angle)-dx/h.r.width*Math.sin(h.angle)
      if(Math.abs(normal)>1.34*Math.abs(along)&&Math.abs(dx)>Math.abs(dy))h.radial=false
    }
    skipped.current=true
    const a=h.angleAt(e)
    const angleDelta=a-h.angle
    const delta=h.radius(e)<.14?0:Math.atan2(Math.sin(angleDelta),Math.cos(angleDelta))
    h.angle=a
    const v=h.radial?h.value+delta*192/(Math.PI*2*13.6):h.from+dx*10/h.r.width
    const next=Math.min(10,Math.max(0,v))
    if(Math.floor(h.value)!==Math.floor(next))tick(h.touch)
    h.value=next
    change(next)
  }
  function release(e){
    if(hand.current?.id!==e.pointerId)return
    if(e.type==='pointercancel'){skipped.current=true;change(hand.current.from)}
    hand.current=null
  }
  function tap(e){
    if(skipped.current&&e.detail)return
    const r=e.currentTarget.getBoundingClientRect()
    const x=e.detail?(e.clientX-r.left)/r.width:.5
    const by=x<.41||(x<.59&&state.pressure===10)?-1:1
    tick(e.nativeEvent.pointerType==='touch')
    change(state.pressure+by)
  }
  function key(e){
    const by={ArrowLeft:-.25,ArrowRight:.25,ArrowDown:-.25,ArrowUp:.25,PageUp:1,PageDown:-1}
    if(e.key==='Home')change(0)
    else if(e.key==='End')change(10)
    else if(by[e.key])change(state.pressure+by[e.key])
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  return <>
    <Gauge reading={reading} present={shown==='pressure'}/>
    <Wheel spindle={spindle}/>
    <button type="button" className="plant-hit hit-valve" aria-label="Turn handwheel"
      onPointerDown={grab} onPointerMove={turn} onPointerUp={release} onPointerCancel={release}
      onLostPointerCapture={release} onClick={tap} onKeyDown={key}/>
  </>
}
