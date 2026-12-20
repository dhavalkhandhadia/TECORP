import {useCallback, useEffect, useRef, useState} from 'react'
import {makeDemo, imagePath, output} from './simulation'

// Elapsed time belongs to a cue, not to the application or browser clock.
// Stop on hidden tabs, pause, and slow artwork loads. A new request cancels
// the old deadline, including clicks between two animation frames.
export default function useDemo(route){
  const [show,setShow]=useState(null)
  const active=show?.route===route?show:null
  const cue=active?.list[active.index]
  const [ready,setReady]=useState('')
  const progress=useRef(null)
  const remaining=useRef(0)
  const [hidden,setHidden]=useState(document.hidden)
  const cancel=useCallback(()=>setShow(null),[])
  const done=useCallback(name=>setReady(name),[])
  const next=active?.list[active.index+1]
  const image=cue&&output(cue.area,cue.state).photo
  const nextImage=next&&output(next.area,next.state).photo

  useEffect(()=>{
    const change=()=>setHidden(document.hidden)
    document.addEventListener('visibilitychange',change)
    return ()=>document.removeEventListener('visibilitychange',change)
  },[])
  useEffect(()=>{if(show&&show.route!==route)cancel()},[show,route,cancel])
  useEffect(()=>{
    if(!nextImage||nextImage===image||image!==ready||hidden||navigator.connection?.saveData)return
    const prefetch=new Image()
    prefetch.fetchPriority='low'
    prefetch.src=imagePath(nextImage)
  },[nextImage,image,ready,hidden])
  useEffect(()=>{
    if(!active||active.paused||hidden||ready!==image)return
    const started=performance.now()
    const left=remaining.current
    const delay=Math.max(0,left)
    const bar=progress.current
    const animation=bar?.animate?.(
      [{transform:'scaleX('+((active.index+1-left/cue.duration)/active.list.length)+')'},
       {transform:'scaleX('+((active.index+1)/active.list.length)+')'}],
      {duration:delay,easing:'linear',fill:'forwards'},
    )
    let advanced=false
    const timer=setTimeout(()=>{
      advanced=true
      if(next)remaining.current=next.duration
      setShow(old=>old===active&&next?{...active,index:active.index+1}:old===active?null:old)
    },delay)
    return ()=>{
      clearTimeout(timer)
      if(!advanced){
        remaining.current=Math.max(0,left-performance.now()+started)
        if(bar)bar.style.transform='scaleX('+((active.index+1-remaining.current/cue.duration)/active.list.length)+')'
      }
      animation?.cancel()
    }
  },[active,cue,hidden,image,next,ready])
  function play(area){
    if(active){
      setShow({...active,paused:!active.paused})
    }else{
      const list=makeDemo(area)
      remaining.current=list[0].duration
      setShow({route,list,index:0,paused:false})
    }
  }
  return {cue,play,cancel,done,progress,paused:!!active?.paused,hidden}
}
