import {useLayoutEffect, useRef} from 'react'
import {useMotionValueEvent, useSpring} from 'framer-motion'
import {output} from './simulation'
import {drawSwitch} from './switch'
import Fan from './Fan'

export default function Isolator({state,act,still,paused,tool}) {
  const {held,moving}=output(1,state)
  const canvas=useRef(null)
  const last=useRef(state)
  const angle=useSpring(state.turned?90:0, {stiffness:531,damping:35,mass:1,restDelta:.06})
  const load=useSpring(0,{stiffness:259,damping:10.3,mass:.99,restDelta:.1})
  const paint=()=>drawSwitch(canvas.current,tool,held,held?load.get():angle.get())
  useMotionValueEvent(angle,'change',paint)
  useMotionValueEvent(load,'change',paint)
  useLayoutEffect(()=>{
    const kick=held&&state.attempt!==last.current.attempt&&state.attempt>0
    const changed=state.fitted!==last.current.fitted
    if(paused){
      angle.stop()
      load.stop()
    }else if(still||!tool){
      angle.jump(moving?90:0)
      load.jump(0)
    }else if(held){
      angle.jump(0)
      if(kick||changed)load.jump(kick?5:-3)
      load.set(0)
    }else{
      load.jump(0)
      angle.set(moving?90:0)
    }
    drawSwitch(canvas.current,tool,held,held?load.get():angle.get())
    last.current=state
  },[state,held,moving,angle,load,paused,still,tool])
  return <>
    <Fan model="lock" running={moving} paused={paused} still={still}/>
    {tool&&<canvas className="isolator-rig" ref={canvas} width="428" height="572" aria-hidden="true"/>}
    <button type="button" className="plant-hit hit-isolator" aria-label="Test isolator handle"
      onClick={e=>act({type:'turn'},e)}>
      {!tool&&<span key={state.attempt} aria-hidden="true" className={held&&state.attempt?'lock-stop':''}/>}
    </button>
    {held&&<button className="plant-hit hit-lock" aria-label="Compare without a padlock" type="button"
      onClick={e=>act({type:'fit',value:false},e)}/>}
  </>
}
