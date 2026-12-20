import { useCallback,useLayoutEffect,useRef } from 'react'
import { useMotionValueEvent, useSpring } from 'framer-motion'
import { clampPose,drawClamp } from './clamp'

export default function Tanker({state,act,tool,setContact,paused,still}){
  const drag=useRef(null)
  const skip=useRef(false)
  const canvas=useRef(null)
  const feedback=useRef(false)
  const attached=state.fitted&&state.connected
  const travel=useSpring(Number(attached),{stiffness:147,damping:21,mass:1.14,restSpeed:.006,restDelta:.0005})
  const paint=useCallback(t=>{
    const pose=clampPose(t)
    const contact=attached&&(!tool||pose.pressed)
    if(feedback.current!==contact){
      feedback.current=contact
      setContact(contact)
    }
    const ctx=canvas.current?.getContext('2d')
    if(ctx&&tool)drawClamp(ctx,tool,pose,Math.max(-1,Math.min(1,travel.getVelocity()*.17)),contact)
  },[attached,setContact,tool,travel])
  useMotionValueEvent(travel,'change',paint)
  useLayoutEffect(()=>{
    const rest=+attached
    if(!drag.current){
      if(paused)travel.stop()
      else if(still||!tool||!state.fitted)travel.jump(rest)
      else travel.set(rest)
    }
    paint(travel.get())
    setContact(attached&&(!tool||clampPose(travel.get()).pressed))
  },[attached,tool,state.fitted,still,paused,travel,setContact,paint])
  function grab(e){
    if(!e.isPrimary||e.button!==0)return
    const node=e.currentTarget
    skip.current=false
    node.setPointerCapture(e.pointerId)
    drag.current={x:e.clientX,y:e.clientY,from:travel.get(),start:+attached,id:e.pointerId,
      width:node.parentElement.getBoundingClientRect().width}
    if(tool&&!still)travel.set(attached?.82:.17)
  }
  function move(e){
    const h=drag.current
    if(!h||h.id!==e.pointerId)return
    const dx=e.clientX-h.x,dy=e.clientY-h.y
    if(Math.hypot(dx,dy)<4&&!skip.current)return
    skip.current=true
    const v=h.from-(dx*.66+dy*.83)/Math.min(157,h.width*.154)
    h.target=Math.max(0,Math.min(1,v))
    if(tool&&!still)travel.jump(h.target)
  }
  function release(e){
    const h=drag.current
    if(!h||h.id!==e.pointerId)return
    drag.current=null
    if(e.type!=='pointerup'){
      skip.current=true
      travel.set(h.start)
      return
    }
    if(!skip.current)return
    const latched=h.target>(h.start?.63:.37)
    if(latched!==!!h.start)act({type:'clamp'},e)
    else travel.set(h.start)
  }
  const apply=e=>act({type:'clamp'},e)
  return <>
    {tool&&state.fitted&&<canvas className="clamp-rig" ref={canvas} aria-hidden="true" width={1536} height={1024}/>}
    {state.fitted&&<button type="button" className={'plant-hit hit-clamp'+(attached?' applied':'')}
      aria-label={attached?'Release earthing clamp':'Attach earthing clamp'}
      onPointerDown={grab} onPointerMove={move} onPointerUp={release} onLostPointerCapture={release}
      onPointerCancel={release} onClick={e=>{if(!skip.current||!e.detail)apply(e)}}/>}
    <button type="button" className="plant-hit hit-tab" onClick={apply}
      aria-label={!state.fitted?'Test earthing monitor':attached?'Release clamp from tab':'Connect clamp to tab'}/>
  </>
}
