import { useRef } from 'react'

// Keep rotation local to the model. A second finger takes over the same
// gesture for zoom. Ending a pinch must never fling the model sideways.
export default function usePlantOrbit(camera,invalidate,still,enabled,home){
  const touches=useRef(new Map())
  const gap=useRef(0)
  const ignoreUntil=useRef(0)
  function zoom(delta){
    if(performance.now()<ignoreUntil.current)return
    if(camera.scale(delta)&&home) {
      ignoreUntil.current=performance.now()+640
      home()
    }
  }
  const distance=()=>{
    const [a,b]=touches.current.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  function start(e){
    if(!enabled||e.button!==0||touches.current.size>=2)return
    const node=e.currentTarget
    node.setPointerCapture(e.pointerId)
    const unit=Math.min(6/node.clientWidth,4.3/node.clientHeight)
    touches.current.set(e.pointerId,{x:e.clientX,y:e.clientY,time:e.timeStamp,speed:0,unit})
    if(touches.current.size===2)gap.current=distance()
    camera.drag(0,0)
    invalidate()
  }
  function move(e){
    const p=touches.current.get(e.pointerId)
    if(!p||!enabled)return
    const dx=(p.x-e.clientX)*p.unit
    const dy=(e.clientY-p.y)*p.unit*.56
    const dt=e.timeStamp-p.time
    p.x=e.clientX
    p.y=e.clientY
    p.time=e.timeStamp
    if(touches.current.size===2){
      const after=distance()
      if(after>5&&gap.current>5)zoom(Math.log(after/gap.current))
      gap.current=after
      for(const point of touches.current.values())point.speed=0
    }else{
      if(dt>0)p.speed=.54*p.speed+.46*dx*1000/dt
      camera.drag(dx,dy)
    }
    invalidate()
  }
  function end(e){
    const p=touches.current.get(e.pointerId)
    if(!p)return
    touches.current.delete(e.pointerId)
    if(touches.current.size>0)return
    const coast=e.type==='pointerup'&&e.timeStamp-p.time<95
    camera.glide(coast?p.speed:0,still)
    invalidate()
  }
  function wheel(e) {
    if(!enabled||e.ctrlKey||e.metaKey)return
    zoom(-e.deltaY*(e.deltaMode===1?.03:.0019))
    invalidate()
  }
  return {
    onPointerDown:start,onPointerMove:move,onPointerUp:end,onLostPointerCapture:end,
    onPointerCancel:end,onWheel:wheel,onDoubleClick:()=>{if(home)home();else camera.reset(still);invalidate()},
  }
}
