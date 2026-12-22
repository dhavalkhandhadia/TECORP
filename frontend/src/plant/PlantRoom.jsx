import {useLayoutEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import { catalogue } from '../config/products'
import {Link} from 'react-router-dom'
import Icon from '../components/SourcingIcon'
import {useMechanism} from '../components/useMechanism'
import {initial, operate, output, positions} from './simulation'
import useDemo from './useDemo'
import Plate from './Plate'
import PlantStory from './PlantStory'
import Apparatus from './Apparatus'
import './plant-room.css'

function StationControls({area,state,act}){
  if(area===0)return <div className="wheel-control">
    <button type="button" aria-label="Decrease pressure" onClick={e=>act({type:'pressure',value:state.pressure-.25},e)}>
      <Icon name="minus" size={17}/>
    </button>
    <input type="range" min="0" max="10" step=".05" aria-label="Sample pressure" value={state.pressure}
      style={{'--level':state.pressure*10+'%'}}
      aria-valuetext={state.pressure.toFixed(2)+' bar'+(state.fitted?', '+output(0,state).signal.toFixed(1)+' milliamps':', no transmitter signal')}
      onChange={e=>act({type:'pressure',value:e.currentTarget.valueAsNumber})}/>
    <button type="button" aria-label="Increase pressure" onClick={e=>act({type:'pressure',value:state.pressure+.25},e)}>
      <Icon name="plus" size={17}/>
    </button>
  </div>
  if(area===1)return <button type="button" className="bench-action" onClick={e=>act({type:'turn'},e)}>
    <Icon name="restart" size={18}/>{state.fitted?'Try switch':state.turned?'Turn off':'Turn on'}
  </button>
  if(area===2)return <button type="button" className="bench-action" onClick={e=>act({type:'clamp'},e)}>
    <Icon name={!state.fitted?'focus':state.connected?'minus':'plus'} size={18}/>
    {!state.fitted?'Check monitor':state.connected?'Release clamp':'Attach clamp'}
  </button>
  const running=state.fitted&&state.demand
  return <div className="starter-keys">
    <button type="button" className="inspect-key" aria-pressed={state.cutaway} onClick={e=>act({type:'inspect'},e)}>
      <Icon name="focus" size={17}/>{state.cutaway?'Panel':'Inside'}
    </button>
    <button type="button" className="bench-action" data-running={running} onClick={e=>act({type:'demand',value:!running},e)}>
      <i/>{running?'Stop':'Start'}
    </button>
  </div>
}

function Status({area,state}){
  const result=output(area,state)
  const alert=!state.fitted&&area!==0&&state.attempt>0
  let label
  if(area===0){
    label=<>{state.pressure.toFixed(2)} bar <Icon name="arrow" size={15}/>
      <strong>{state.fitted?result.signal.toFixed(1)+' mA':'No signal'}</strong></>
  }else if(area===1){
    label=result.held?state.attempt?'Handle blocked':'Switch locked':result.moving?'Drive turning':'Handle free'
  }else if(area===2){
    label=result.permitted?'Transfer enabled':!state.fitted&&state.attempt?'No earth · blocked':'Transfer blocked'
  }else{
    label=result.running?'Motor running':alert?'Start blocked':!state.fitted?'Contactor missing':'Motor stopped'
  }
  const warn=area===2?!result.permitted:!state.fitted
  const good=result.permitted||result.running||result.held
  return <div role="status" aria-atomic="true" className="outcome" data-state={warn?'attention':good?'ok':'idle'}>
    <i key={state.attempt}/>{label}
  </div>
}

function Console({area,part,state,act,contact}){
  return <section className="plant-console" aria-label={part.part+' example'}>
    <div className="part-readout">
      <h2><span className="work-area">{part.name}</span><Link to={catalogue.find(group=>group.id===part.id).path} aria-label={part.part+', '+part.link}>{part.part}<Icon name="open" size={17}/></Link></h2>
      <Status area={area} state={area===2?{...state,connected:contact&&state.connected}:state}/>
    </div>
    <div className="fit-selector" role="group" aria-label={'Compare with and without '+part.part.toLowerCase()} data-fitted={state.fitted}>
      {[true,false].map(value=><button type="button" key={String(value)} aria-pressed={state.fitted===value}
        onClick={e=>act({type:'fit',value},e)}>{value?'With':'Without'}</button>)}
    </div>
    <div className="plant-controls">
      <StationControls area={area} state={state} act={act}/>
    </div>
  </section>
}

function Pins({areas,select,hover,setHover}){
  return <div className="work-stops" role="group" aria-label="Work areas on the plant">
    {areas.map(({id,name},i)=><button type="button" key={id}
      aria-label={(i+1)+'. '+name} className="work-stud" data-hover={hover===i}
      style={{left:positions[i][0]+'%',top:positions[i][1]+'%'}}
      onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(-1)}
      onFocus={()=>setHover(i)} onBlur={()=>setHover(-1)}
      onClick={e=>select(i,e)}>
      <span>{i+1}</span><b aria-hidden="true">{name}</b>
    </button>)}
  </div>
}

export default function PlantRoom({screen,show,areas,onSelect,opener,film,watch}){
  const dialog=useRef(null)
  const back=useRef(null)
  const [stations,update]=useState(initial)
  const [hover,setHover]=useState(-1)
  const [clean,setClean]=useState(false)
  const [contact,setContact]=useState(false)
  const {still,tick}=useMechanism(false)
  const manual=screen?(screen-1)%areas.length:-1
  const demo=useDemo(screen)
  const area=demo.cue?.area??manual
  const full=area===-1
  const part=areas[area]
  const state=demo.cue?.state??stations[area]
  const {photo}=output(area,state)
  const label=full?'Plant tour':part.part
  const paused=demo.paused||demo.hidden
  const playTitle=demo.cue?demo.paused?'Resume demo':'Pause demo':'Play demo'

  function select(next,e){
    setClean(false)
    setHover(-1)
    tick(e?.nativeEvent?.pointerType==='touch',8)
    demo.cancel()
    if(next!==manual||film)show(next+1)
  }
  function leave(e) {
    if(film){select(manual,e);return}
    if(clean){setClean(false);return}
    if(full)show(-1)
    else select(-1,e)
  }
  function act(action,e){
    const changed=operate(area,state,action)
    if(changed===state&&!demo.cue)return
    if(demo.cue)select(area)
    tick(e?.nativeEvent?.pointerType==='touch',action.type==='turn'&&state.fitted?14:7)
    update(previous=>previous.map((s,i)=>i===area?changed:s))
  }
  function step(by,e){
    const dest=full?(by===1?0:areas.length-1):(area+by+areas.length)%areas.length
    select(dest,e)
  }
  function keys(e){
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return
    if(e.key==='0'||e.key==='Home')select(-1)
    else if(e.key==='ArrowLeft')step(-1)
    else if(e.key==='ArrowRight')step(1)
    else if(/^[1-4]$/.test(e.key))select(Number(e.key)-1)
    else return
    e.preventDefault()
  }
  useLayoutEffect(()=>{
    const node=dialog.current
    const button=opener.current
    node.showModal()
    node.firstElementChild.focus({preventScroll:true})
    return ()=>{
      node.close()
      button?.focus({preventScroll:true})
    }
  },[opener])
  useLayoutEffect(()=>{
    if(manual>=0)onSelect(manual)
  },[manual,onSelect])
  useLayoutEffect(()=>{
    const focus=document.activeElement
    if(!dialog.current.contains(focus)||focus===dialog.current)back.current?.focus({preventScroll:true})
  },[area,clean,photo,film])
  useLayoutEffect(()=>{
    if(film)dialog.current.firstElementChild.focus({preventScroll:true})
  },[film])
  return createPortal(
    <dialog ref={dialog} className="plant-room" aria-label="Sample plant tour" data-area={area+1}
      data-overview={full} data-clean={clean} data-paused={paused} data-demo={film||!!demo.cue} data-film={film}
      onCancel={e=>{e.preventDefault();leave(e)}} onKeyDown={keys}>
      {film?<PlantStory {...{back,leave,select}} origin={manual} close={()=>show(-1)}
        fallback={()=>{show(screen);demo.play(manual)}}/>:<div className="plant-room-inner" tabIndex={-1}>
        <div className="plant-bar">
          <button type="button" ref={back} className="room-key back-room" onClick={leave}>
            <Icon name="chevron" size={16}/>{clean?'Controls':full?'Industries':'Full plant'}
          </button>
          <nav className="room-areas" aria-label="Plant sections" hidden={full||clean}>
            <button className="previous" type="button" aria-label="Previous area" onClick={e=>step(-1,e)}><Icon name="chevron" size={18}/></button>
            {areas.map(({name,id},i)=><button type="button" key={id} aria-pressed={area===i}
              title={name} aria-label={(i+1)+'. '+name} onClick={e=>select(area===i?-1:i,e)}><span>{i+1}</span></button>)}
            <button type="button" aria-label="Next area" onClick={e=>step(1,e)}><Icon name="chevron" size={18}/></button>
          </nav>
          <div className="room-tools">
            {(!clean||demo.cue)&&<button type="button" className="room-key player" onClick={()=>demo.cue?demo.play(manual):watch()} aria-label={playTitle}>
                <Icon name={demo.cue&&!demo.paused?'pause':'play'} size={16}/>
                {demo.cue?demo.paused?'Resume':'Pause':'Demo'}
                {demo.cue&&<i ref={demo.progress} aria-hidden="true"/>}
              </button>}
              {!clean&&<button className="room-key room-focus" type="button" title="Show artwork only" aria-label="Show artwork only"
                onClick={()=>{setClean(true);setHover(-1)}}><Icon name="focus"/></button>}
            {!full&&<button className="room-key room-close" type="button" onClick={()=>show(-1)} aria-label="Close tour"><Icon name="close"/></button>}
          </div>
        </div>
        {!clean&&full&&<h2 className="plant-title">Inside the plant</h2>}
        <section className="plant-shot" aria-label={label}>
          <div className="viewfinder" key={area}>
            <Plate name={photo} assembly={[null,'isolator','casting','cover'][area]} fitted={state?.fitted} alt={full?'Storage tanks, a workshop, a tanker and a motor pump':label} onShown={demo.done}>
              {(shown,tool)=>clean&&full?null:full?<Pins {...{areas,select,hover,setHover}}/>:
                <Apparatus {...{area,state,shown,act,tick,paused,still,tool,setContact}}/>}
            </Plate>
          </div>
        </section>
        {!clean&&(full?
          <nav className="work-index" aria-label="Choose a work area">
            {areas.map(({name,id,part},i)=><button type="button" key={id} data-hover={hover===i}
              onFocus={()=>setHover(i)} onBlur={()=>setHover(-1)}
              onMouseEnter={()=>setHover(i)} onMouseLeave={()=>setHover(-1)}
              onClick={e=>select(i,e)}><span>{i+1}</span><div>{name}<small>{part}</small></div><Icon name="chevron" size={19}/></button>)}
          </nav>:<Console {...{area,part,state,act,contact}}/>)}
      </div>}
    </dialog>,document.body)
}
