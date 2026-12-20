import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import useModel from '../hooks/useModel'
import { useMechanism } from './useMechanism'
import { plantCamera } from './plantCamera'
import usePlantOrbit from './usePlantOrbit'
import MediaImage from './MediaImage'
import Icon from './SourcingIcon'
import './plant-tour.css'

const load=()=>import('../models/plant').then(module=>module.makePlant)
const posterPins=[[24,31],[68,32],[28,53],[71,57]]
const posterDetails=[[59,53],[21,41],[43,56],[76,36]]

export function PlantCube(){
  return <svg width="24" height="26" viewBox="0 0 24 26" fill="none" aria-hidden="true" className="plant-cube">
    <path d="M2 7.45 11 2.5a2.2 2.2 0 0 1 2 0l9 4.95-10 5.58Z" fill="#ffe9a0"/>
    <path d="M2 7.45v10.2c0 .9.42 1.56 1.2 2L12 24.5V13Z" fill="#ffbd2d"/>
    <path d="M22 7.45v10.2c0 .9-.42 1.56-1.2 2L12 24.5V13Z" fill="#e57811"/>
    <path d="M2 7.45 12 13l10-5.55M12 13v11" stroke="#fff2ae" strokeWidth="1.2"/>
  </svg>
}

// Attach the controls to the real objects even while the camera is in
// motion. This avoids a React render for every animation frame.
function project(model,node,index,overview){
  if(!node)return
  const [x,y]=model.project(index,overview)
  const left=(x*100).toFixed(3)+'%'
  const top=(y*100).toFixed(3)+'%'
  if(node.style.left!==left)node.style.left=left
  if(node.style.top!==top)node.style.top=top
}

function PressureSample({value,setValue}){
  return <div className="tour-sample">
    <span>{value.toFixed(2)} bar</span>
    <input type="range" min="0" max="10" step=".05" value={value} aria-label="Sample pressure"
      aria-valuetext={value.toFixed(2)+' bar, '+(4+value*1.6).toFixed(1)+' milliamps'}
      style={{'--level':value*10+'%'}}
      onChange={e=>setValue(e.target.valueAsNumber)}/>
    <span>{(4+value*1.6).toFixed(1)} mA</span>
  </div>
}

export default function PlantTour({screen,show,areas,current,onSelect,origin,opener}){
  const dialog=useRef(null)
  const stage=useRef(null)
  const pins=useRef([])
  const heading=useRef(null)
  const [camera]=useState(plantCamera)
  const [paused,setPaused]=useState(false)
  const [pressure,setPressure]=useState(6.25)
  const {still:reduced,tick}=useMechanism(false)
  const still=paused||reduced
  const overview=screen===0
  const detail=screen>areas.length
  const i=overview?Math.max(0,current):(screen-1)%areas.length
  const area=areas[i]
  const {canvas,status,invalidate}=useModel({
    enabled:true,
    load,
    live:!still,
    maxPixels:1460000,
    paint(model,time,dt){
      camera.frame(model,dt,still,screen===5?pressure:undefined)
      if(overview)pins.current.forEach((node,j)=>project(model,node,j,true))
      else if(!detail)project(model,pins.current[i],i,false)
    },
  })
  const ready=status==='ready'
  const fallback=status==='fallback'
  const loading=!ready&&!fallback
  const orbit=usePlantOrbit(camera,invalidate,still,ready,overview?null:()=>select(0))

  useLayoutEffect(()=>{
    camera.fly(screen,still)
    if(screen)onSelect(i)
    invalidate()
  },[camera,screen,i,still,onSelect,invalidate])

  useLayoutEffect(()=>{
    const node=dialog.current
    const button=opener.current
    node.showModal()
    const view=stage.current
    let motion
    if(!reduced&&origin.current&&view.animate){
      const a=origin.current.getBoundingClientRect()
      const b=view.getBoundingClientRect()
      const dx=a.left+a.width/2-b.left-b.width/2
      const dy=a.top+a.height/2-b.top-b.height/2
      const ratio=a.width/Math.min(b.width,b.height*1.445)
      motion=view.animate([
        {transform:'translate('+dx+'px,'+dy+'px) scale('+ratio+')',opacity:.48},
        {transform:'none',opacity:1}
      ],{duration:590,easing:'cubic-bezier(.16,.85,.28,1)'})
    }
    return ()=>{
      motion?.cancel()
      node.close()
      button?.focus({preventScroll:true})
    }
  },[origin,opener,reduced])

  useLayoutEffect(()=>{
    if(!dialog.current.contains(document.activeElement))heading.current.focus({preventScroll:true})
  },[screen,status])

  function select(next,e){
    tick(e?.nativeEvent?.pointerType==='touch',8)
    if(next===screen)reset()
    else show(next)
  }
  function change(by,e){
    const index=overview?(by>0?0:areas.length-1):(i+by+areas.length)%areas.length
    select(index+1+(detail?areas.length:0),e)
  }
  function reset(){
    camera.reset(still)
    invalidate()
  }
  function keys(e){
    if(e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey)return
    switch(e.key){
      case 'Home':case '0':select(0);break
      case 'ArrowLeft':change(-1);break
      case 'ArrowRight':change(1);break
      case '+':case '=':camera.scale(.12);break
      case '-':camera.scale(-.12);break
      case 'r':reset();break
      case 'a':case 'd':case 'w':case 's':
        camera.drag(e.key==='a'?-.14:e.key==='d'?.14:0,e.key==='w'?.072:e.key==='s'?-.072:0)
        camera.glide(0,true)
        break
      default:return
    }
    e.preventDefault()
    invalidate()
  }
  const title=overview?'Inside the plant':detail?area.part:area.name
  const caption=overview?ready?'Drag to turn or pick a number.':'Pick a number to explore.':detail?area.use:area.part
  const label=overview?'Start tour':detail?'Products':'Inspect part'
  const back=overview?-1:0
  const step=overview?i+1:i+1+areas.length
  return createPortal(
    <dialog className="plant-tour" ref={dialog} aria-label="Sample plant tour"
      onKeyDown={keys} onCancel={e=>{e.preventDefault();select(back)}}
      data-scene={status} data-view={screen} data-still={still}>
      <div className="tour-room">
        <div className="tour-toolbar">
          <button type="button" className="tour-return tour-button" onClick={e=>select(back,e)}>
            <Icon name="chevron" size={17}/>
            {!overview&&<img src="/media/site-model-small.webp" alt="" width="42" height="28"/>}
            {overview?'2D view':'Full plant'}
          </button>
          <div className="tour-options">
            {loading&&<span role="status" className="tour-loading">Loading 3D</span>}
            {fallback&&<span role="status" className="tour-fallback">Illustrated tour</span>}
            {ready&&<>
              <button type="button" className="tour-button tour-reset" title="Reset view" aria-label="Reset view" onClick={reset}>
                <Icon name="focus"/>
              </button>
              {!reduced&&<button type="button" className="tour-button tour-pause" title={paused?'Resume motion':'Pause motion'}
                aria-label={paused?'Resume motion':'Pause motion'} onClick={()=>setPaused(v=>!v)}>
                <Icon name={paused?'play':'pause'}/>
              </button>}
            </>}
            {!overview&&<button type="button" className="tour-button tour-close" title="Close tour" aria-label="Close tour" onClick={()=>show(-1)}>
              <Icon name="close" size={22}/>
            </button>}
          </div>
        </div>

        <div className="tour-stage" ref={stage}>
          <div className="tour-window">
            <canvas ref={canvas} aria-hidden="true" {...orbit}/>
            {!ready&&<MediaImage className="tour-poster" fetchPriority="high" src={'/media/plant-'+screen+'.webp'}
              alt={overview?'Storage tanks, a workshop, a tanker and a pump':title} draggable="false" width="1176" height="814"/>}
            {!detail&&<div className="tour-pins" key={screen+'-'+ready}>
              {areas.map(({id,name,part},j)=>{
                if(!overview&&i!==j)return null
                const [x,y]=overview?posterPins[j]:posterDetails[j]
                return <button type="button" key={id} ref={node=>{pins.current[j]=node}}
                  className={overview?'tour-pin':'tour-loupe'}
                  style={ready?undefined:{left:x+'%',top:y+'%'}}
                  aria-label={overview?(j+1)+'. '+name:'Inspect '+part}
                  onClick={e=>select(j+1+(overview?0:areas.length),e)}>
                  <span>{overview?j+1:<Icon name="plus" size={19}/>}</span>
                  <b aria-hidden="true">{overview?name:part}</b>
                </button>
              })}
            </div>}
          </div>
          {ready&&screen===5&&<PressureSample value={pressure} setValue={setPressure}/>}
        </div>

        <div className="tour-dock">
          <div className="tour-legend" aria-live="polite" aria-atomic="true">
            <h2 ref={heading} tabIndex={-1}>{title}</h2>
            <p>{caption}</p>
          </div>
          <div className="tour-rail" role="group" aria-label={detail?'Parts':'Work areas'}>
            <button type="button" aria-label={detail?'Previous part':'Previous area'} className="tour-button tour-prev" onClick={e=>change(-1,e)}><Icon name="chevron" size={19}/></button>
            <div className="tour-detents">
              {areas.map(({name,id,part},j)=><button type="button" key={id}
                aria-label={detail?part:name} aria-pressed={!overview&&j===i}
                onClick={e=>select(!overview&&i===j?0:j+1+(detail?areas.length:0),e)}><span>{j+1}</span></button>)}
            </div>
            <button type="button" aria-label={detail?'Next part':'Next area'} className="tour-button tour-next" onClick={e=>change(1,e)}><Icon name="chevron" size={19}/></button>
          </div>
          {detail?<Link className="tour-action" to={'/products#'+area.id} aria-label={area.link}>{label} <Icon name="open" size={18}/></Link>
          :<button type="button" className="tour-action" onClick={e=>select(step,e)}>
            {label}<Icon name={overview?'arrow':'search'} size={19}/>
          </button>}
        </div>
      </div>
    </dialog>,document.body
  )
}
