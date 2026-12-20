import {useLayoutEffect, useRef} from 'react'
import {animate, useMotionValue, useMotionValueEvent} from 'framer-motion'
import Fan from './Fan'
import {drawCover} from './cover'
import {output} from './simulation'

function Cover({tool,inside,state,paused,still}) {
  const node=useRef(null)
  const last=useRef(state.attempt)
  const key=useRef(null)
  const slide=useMotionValue(inside?14:0)
  const {running}=output(3,state)
  useMotionValueEvent(slide,'change',location=>drawCover(node.current,tool,location,running,key.current))
  useLayoutEffect(()=>{
    if(paused)return
    const end=inside?14:0
    const distance=Math.abs(end-slide.get())
    if(still||distance===0){
      slide.jump(end)
      return
    }
    // The easing and inertia are in the photographed poses. Linear time
    // here allows the lid to retrace the same path when interrupted.
    const travel=animate(slide,end,{duration:distance*.042,ease:'linear'})
    return ()=>travel.stop()
  },[inside,slide,paused,still])
  useLayoutEffect(()=>{
    const draw=()=>drawCover(node.current,tool,slide.get(),running,key.current)
    if(!still&&!paused&&state.attempt&&last.current!==state.attempt)key.current=state.lastKey
    last.current=state.attempt
    draw()
    if(!key.current)return
    const timer=setTimeout(()=>{key.current=null;draw()},137)
    return ()=>{clearTimeout(timer);key.current=null}
  },[running,state,tool,slide,paused,still])
  return <canvas className="panel-rig" aria-hidden="true" width="560" height="700" ref={node}/>
}

export default function Pump({state,act,still,paused,shown,tool}) {
  const {running}=output(3,state)
  const inside=tool?state.cutaway:shown==='cutaway'||shown==='rail'
  return <>
    <Fan model="pump" running={running} paused={paused} still={still}/>
    {inside&&shown==='cutaway'&&<span aria-hidden="true" className="coil" data-live={running}/>}
    {tool&&<Cover {...{tool,inside,state,paused,still}}/>}
    {!inside&&<>
      {!tool&&<span aria-hidden="true" className="motor-lamp" data-live={running}/>}
      <button type="button" aria-label="Green start button" onClick={e=>act({type:'demand',value:true},e)} className="plant-hit hit-start">
        {!tool&&<span aria-hidden="true" key={state.attempt} className={state.demand?'pushed':''}/>}
      </button>
      <button type="button" aria-label="Red stop button" onClick={e=>act({type:'demand',value:false},e)} className="plant-hit hit-stop">
        {!tool&&<span aria-hidden="true" key={state.attempt} className={state.attempt&&!state.demand?'pushed':''}/>}
      </button>
    </>}
    <button type="button" className={'plant-hit '+(inside?'hit-panel':'hit-badge')} onClick={e=>act({type:'inspect'},e)}
      aria-label={inside?'Show starter buttons':'Reveal motor contactor'}/>
  </>
}
