import {useEffect, useState} from 'react'
import {imagePath} from './simulation'
import Badge from './Badge'
import Icon from '../components/SourcingIcon'

// A failed moving part can fall back to the complete still of each state.
function useAssembly(asset){
  const [tool,setTool]=useState(null)
  useEffect(()=>{
    if(!asset)return
    if(navigator.connection?.saveData||!document.createElement('canvas').getContext('2d')){
      setTool(false)
      return
    }
    const image=new Image()
    let retry=false
    // A stalled atlas must never hold a whole station off screen.
    const timeout=setTimeout(()=>setTool(false),2400)
    image.onload=()=>{clearTimeout(timeout);setTool(image)}
    image.onerror=()=>{
      if(!retry){
        retry=true
        image.src=imagePath(asset)+'?retry=1'
      }else{clearTimeout(timeout);setTool(false)}
    }
    image.src=imagePath(asset)
    return ()=>{clearTimeout(timeout);image.onload=image.onerror=null}
  },[asset])
  return tool
}

// Keep the last complete exposure underneath the next request. Only these
// two requests can own a plate, even when several switches are hit in a row.
export default function Plate({name:exposure, alt, onShown, children, assembly, fitted}){
  const tool=useAssembly(assembly)
  const loadingTool=!!assembly&&tool===null
  const beds={casting:'bare',isolator:'turned',cover:fitted?'cutaway':'rail'}
  const bed=beds[assembly]
  const name=bed&&tool!==false?bed:exposure
  const [current,setCurrent]=useState(null)
  const [retry,setRetry]=useState(null)
  const failed=retry?.name===name&&retry.attempt>1
  const attempt=retry?.name===name?retry.attempt:0
  const source=imagePath(name)+(attempt===1?'?retry=1':'')
  const waiting=!failed&&current?.name!==name
  useEffect(()=>{
    if(!failed)return
    const restore=()=>setRetry(null)
    window.addEventListener('online',restore)
    return ()=>window.removeEventListener('online',restore)
  },[failed])
  useEffect(()=>{
    if(!waiting&&!failed&&!loadingTool)onShown?.(exposure)
  },[exposure,onShown,waiting,failed,loadingTool])
  const layers=current?[current]:[]
  if(waiting)layers.push({name,source})
  return <div className="exposure" data-pending={waiting||loadingTool} data-photo={tool?exposure:current?.name}>
    {name==='overview'&&!current&&<img className="proof" alt="" src={imagePath('preview')} fetchPriority="high" draggable={false}/>}
    {!failed&&layers.map(layer=><img className="exposure-art" alt={layer.name===name?alt:''}
      key={layer.source} src={layer.source} fetchPriority="high" decoding="async"
      width="1536" height="1024" draggable={false}
      data-ready={layer.name===current?.name&&!loadingTool}
      onLoad={()=>{if(layer.name===name&&waiting)setCurrent(layer)}}
      onError={()=>{if(layer.name===name)setRetry({name,attempt:attempt+1})}}/>)}
    {!failed&&<div className="apparatus" data-ready={Boolean(current)&&!loadingTool}>
      <Badge photo={current?.name}/>
      {children(current?.name,tool)}
    </div>}
    {(waiting||loadingTool)&&!failed&&<div className="exposure-wait" role="status"><span className="sr-only">Loading {alt}</span></div>}
    {failed&&<div className="exposure-error" role="status">
      <p>{alt}</p>
      <button className="tour-button" type="button" onClick={()=>setRetry(null)}>
        <Icon name="restart" size={16}/> Reload view
      </button>
    </div>}
  </div>
}
