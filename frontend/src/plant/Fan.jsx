import { useEffect, useRef } from 'react'

import {rotor,masks} from './rotor'

export default function Fan({model,running,still,paused}){
  const {x,y,w,h}=masks[model]
  const canvas=useRef(null)
  const state=useRef({speed:0,angle:0})
  useEffect(()=>{
    const node=canvas.current
    const paint=rotor(node,model)
    if(!paint)return
    const motion=state.current
    if(still){
      motion.speed=+running
      paint(motion.angle,motion.speed)
      return
    }
    if(paused||(!running&&motion.speed===0))return
    let raf,previous
    function draw(time){
      const dt=previous?Math.min(.064,(time-previous)/1000):0
      previous=time
      const dest=+running
      motion.speed=dest+(motion.speed-dest)*Math.exp(-dt*(running?4.93:2.76))
      motion.angle=(motion.angle+dt*motion.speed*8.53)%(2*Math.PI)
      if(!running&&motion.speed<.005)motion.speed=0
      paint(motion.angle,motion.speed)
      if(motion.speed||running)raf=requestAnimationFrame(draw)
    }
    raf=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(raf)
  },[model,running,still,paused])
  return <canvas ref={canvas} className="motor-rotor" width={w*2} height={h*2} aria-hidden="true"
    style={{left:(x-w/2)/15.36+'%',top:(y-h/2)/10.24+'%',width:w/15.36+'%',height:h/10.24+'%'}}/>
}
