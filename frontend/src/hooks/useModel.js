import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

// Load the renderer only on request. A still illustration stays in place
// through module loading, shader compilation and any loss of the GL context.
export default function useModel({ enabled, load, live, paint, maxPixels=1150000 }) {
  const canvas=useRef(null)
  const [status,setStatus]=useState('idle')
  const [revision,restart]=useState(0)
  const draw=useRef(paint)
  const moving=useRef(live)
  const wake=useRef(null)
  const invalidate=useCallback(()=>wake.current?.(),[])
  useLayoutEffect(()=>{
    draw.current=paint
    moving.current=live
    invalidate()
  },[paint,live,invalidate])

  useEffect(()=>{
    const node=canvas.current
    if(!enabled||!node){
      setStatus('idle')
      return
    }
    let model,ended=false,lost=false,ready=false,frameId=0
    let previous=0,elapsed=0,visible=false,needsResize=true
    let scale=0,slow=0,fast=0
    setStatus('loading')
    function stop(){
      cancelAnimationFrame(frameId)
      frameId=0
      previous=0
    }
    function fail(error){
      if(ended)return
      stop()
      lost=true
      setStatus('fallback')
      if(import.meta.env.DEV && error)console.warn('Illustrated view active',error.message)
    }
    function frame(now){
      frameId=0
      if(!model||ended||lost||!visible||document.hidden)return
      const ms=previous?now-previous:0
      previous=now
      const dt=Math.min(.05,ms*.001)
      elapsed+=dt
      try{
        if(needsResize){
          const {clientWidth:w,clientHeight:h}=node
          if(!w||!h)return
          const budget=Math.min(window.devicePixelRatio||1,2,Math.sqrt(maxPixels/(w*h)))
          scale=scale?Math.min(scale,budget):budget
          model.resize(w,h,scale)
          needsResize=false
        }
        draw.current(model,elapsed,dt)
        if(!ready){
          ready=true
          setStatus('ready')
        }
        // Reduce fill cost on slower hardware, after startup and only while
        // running continuously. Avoid chasing transient first-frame delays.
        if(ms>0&&moving.current&&elapsed>1.3) {
          slow=ms>31?slow+1:Math.max(0,slow-1)
          fast=ms<19?fast+1:0
          if(slow>=12&&scale>.83){
            scale=Math.max(.8,scale*.8)
            slow=0
            needsResize=true
          } else if(fast===220&&scale<1.41) {
            scale*=1.1
            fast=0
            needsResize=true
          }
        }
      }catch(e){
        fail(e)
        return
      }
      if(moving.current)request()
      else previous=0
    }
    function request(){
      if(model&&!frameId&&!lost&&!ended&&visible&&!document.hidden)frameId=requestAnimationFrame(frame)
    }
    function visibility(){if(document.hidden||!visible)stop();else request()}
    function onLoss(e){e.preventDefault();fail()}
    function onRestore(){if(!ended)restart(n=>n+1)}
    const resize=new ResizeObserver(()=>{needsResize=true;scale=0;request()})
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()})
    resize.observe(node)
    observer.observe(node)
    document.addEventListener('visibilitychange',visibility)
    node.addEventListener('webglcontextlost',onLoss)
    node.addEventListener('webglcontextrestored',onRestore)
    wake.current=request
    load().then(build=>{
      if(ended||lost)return
      model=build(node,request)
      request()
    }).catch(fail)
    return ()=>{
      ended=true
      stop()
      wake.current=null
      observer.disconnect()
      resize.disconnect()
      document.removeEventListener('visibilitychange',visibility)
      node.removeEventListener('webglcontextlost',onLoss)
      node.removeEventListener('webglcontextrestored',onRestore)
      model?.dispose()
    }
  },[enabled,load,maxPixels,revision])
  return {canvas,status,invalidate}
}
