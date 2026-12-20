import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import Icon from '../components/SourcingIcon'
import {chapters,length,rate,sceneAt,timecode} from './story'
import './story.css'

const runtime=length/rate
const media='/media/plant/'
const summary='An engineer tries the bench test too soon. The light turns red. A second engineer brings a yellow TEC case. A pressure transmitter restores the signal, a padlock prevents a turn, a clamp connects the tanker, and a contactor lets the motor start. The same test now passes.'

function Sound({muted}){
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d="M3 9h4l5-4v14l-5-4H3z"/>
    {muted?<path d="m16 10 5 5m0-5-5 5"/>:<path d="M15.5 8.4a5 5 0 0 1 0 7.2M18.4 5a9.6 9.6 0 0 1 0 14"/>}
  </svg>
}

function Skip({back}){
  return <svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true" style={{rotate:back?'180deg':'none'}}>
    <path d="M3 4.45c0-.91.93-1.44 1.73-.95l8.09 5.47a1.2 1.2 0 0 1 0 2.06L4.73 16.5c-.8.49-1.73-.04-1.73-.95zM14.5 4.25a1.2 1.2 0 1 1 2.4 0v11.5a1.2 1.2 0 1 1-2.4 0z"/>
  </svg>
}

export default function PlantStory({back,leave,close,select,origin,fallback}){
  const film=useRef(null)
  const [cursor,setCursor]=useState(0)
  const [paused,setPaused]=useState(false)
  const [ended,setEnded]=useState(false)
  const [muted,setMuted]=useState(true)
  const [loading,setLoading]=useState(true)
  const [failed,setFailed]=useState(false)
  const [retry,setRetry]=useState(0)
  const [compact]=useState(()=>Boolean(navigator.connection?.saveData||window.innerWidth<740))
  const [hidden,setHidden]=useState(document.hidden)
  const hand=useRef(null)
  const [scrubbing,setScrubbing]=useState(false)
  const pause=paused||scrubbing||ended||hidden
  const scene=sceneAt(cursor)
  const target=scene.area
  const action=ended?'Replay':paused?'Resume':'Pause'
  const source=media+(compact&&!retry?'demo-small':'demo')+'.mp4'+(retry?'?retry='+retry:'')
  const calling=target!==undefined
  const destination=calling?target:origin
  const atEnd=scene.index===chapters.length-1
  const jumpTo=origin>=0&&scene.index<2?origin+2:scene.index+1

  useEffect(()=>{
    const visibility=()=>setHidden(document.hidden)
    document.addEventListener('visibilitychange',visibility)
    return ()=>document.removeEventListener('visibilitychange',visibility)
  },[])
  useLayoutEffect(()=>{
    const el=film.current
    if(!el||failed)return
    let disposed=false
    if(pause)el.pause()
    else el.play().catch(error=>{
      if(disposed||error.name==='AbortError')return
      if(error.name==='NotAllowedError'){setPaused(true);setLoading(false)}
      else setFailed(true)
    })
    return ()=>{disposed=true}
  },[pause,failed,retry])
  useEffect(()=>{
    const el=film.current
    if(!el||pause||failed||!el.requestVideoFrameCallback)return
    let job
    function shown(_,info){
      if(!el.paused&&!el.seeking)setCursor(info.mediaTime)
      job=el.requestVideoFrameCallback(shown)
    }
    job=el.requestVideoFrameCallback(shown)
    return ()=>{if(job!==undefined)el.cancelVideoFrameCallback(job)}
  },[pause,failed,retry,loading])

  useEffect(()=>{
    if(!loading||failed||hidden)return
    const guard=setTimeout(()=>setFailed(true),12000)
    return ()=>clearTimeout(guard)
  },[loading,failed,retry,hidden])

  function seek(time){
    const el=film.current
    if(!el||!el.readyState)return
    const to=Math.max(0,Math.min(runtime,time))
    el.currentTime=to
    setCursor(to)
    setEnded(to===runtime)
    if(ended&&to<runtime)setPaused(true)
  }
  function toggle(){
    if(ended){
      seek(0)
      setPaused(false)
    }else setPaused(!paused)
  }
  function step(by){
    let index=scene.index+by
    if(by<0&&cursor-scene.start/rate>1.15)index=scene.index
    seek(chapters[Math.min(Math.max(0,index),chapters.length-1)].start/rate)
  }
  function key(e){
    if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT'||failed)return
    if(e.key==='ArrowRight')step(1)
    else if(e.key==='ArrowLeft')step(-1)
    else if(e.key==='m'||e.key==='M')setMuted(!muted)
    else if(e.key==='k'||e.key==='K'||(e.key===' '&&e.target.tagName!=='BUTTON'))toggle()
    else return
    e.stopPropagation()
    e.preventDefault()
  }
  function touch(e){
    if(e.button!==0||!e.isPrimary)return
    e.currentTarget.setPointerCapture(e.pointerId)
    hand.current=e.pointerId
    setScrubbing(true)
  }
  function release(e){
    if(hand.current!==e.pointerId)return
    hand.current=null
    setScrubbing(false)
  }
  function retryFilm(){
    setFailed(false);setPaused(false);setLoading(true);setCursor(0);setEnded(false);setRetry(n=>n+1)
  }
  return <div className="plant-story" tabIndex={-1} onKeyDown={key} data-chapter={scene.index} data-paused={pause}>
    <div className="story-bar">
      <button className="room-key back-room" ref={back} type="button" onClick={leave}>
        <Icon name="chevron" size={16}/>{origin>=0?'Back':'Full plant'}
      </button>
      {!failed&&<div className="story-audio">
        <button className="room-key" type="button" onClick={()=>setMuted(!muted)} title={muted?'Sound on':'Mute'}
          aria-label={muted?'Turn on demo sound':'Mute demo sound'}><Sound muted={muted}/></button>
        <button type="button" className="room-key room-close" onClick={close} aria-label="Close tour"><Icon name="close"/></button>
      </div>}
    </div>

    <section className="plant-shot" aria-label="Plant demonstration">
      <div className="viewfinder">
        {failed?<div className="exposure-error" role="status">
          <p>Couldn’t play the film.</p>
          <button type="button" className="room-key" onClick={retryFilm}><Icon name="restart" size={17}/>Retry film</button>
          <button type="button" className="room-key" onClick={fallback}>Play station demo</button>
        </div>:<>
          <video key={retry} ref={film} muted={muted} playsInline preload="auto" disablePictureInPicture
            src={source} poster={media+'bench.webp'} aria-label="TEC plant demo" aria-describedby="plant-story-description"
            onError={()=>setFailed(true)}
            onLoadedData={()=>setLoading(false)} onCanPlay={()=>setLoading(false)}
            onPlaying={()=>setLoading(false)}
            onWaiting={()=>setLoading(true)}
            onPause={e=>{if(!e.currentTarget.ended&&!document.hidden&&!pause&&!hand.current)setPaused(true)}}
            onSeeked={e=>{if(!scrubbing)setCursor(e.currentTarget.currentTime);setLoading(false)}}
            onTimeUpdate={e=>{if(!scrubbing&&!e.currentTarget.seeking&&(!e.currentTarget.requestVideoFrameCallback||pause))setCursor(e.currentTarget.currentTime)}}
            onEnded={()=>{setEnded(true);setCursor(runtime);setLoading(false)}}/>
          <p id="plant-story-description" className="sr-only">{summary}</p>
          <button type="button" className="story-surface" tabIndex={-1} aria-label={action+' film'} onClick={toggle}>
            {(paused||ended)&&!scrubbing&&<span><Icon name={ended?'restart':'play'} size={25}/></span>}
          </button>
          {loading&&!scrubbing&&<div className="exposure-wait" role="status"><span className="sr-only">Loading demo</span></div>}
        </>}
      </div>
    </section>

    {!failed&&<div className="story-desk">
      <div className="story-progress">
        <span aria-hidden="true">{timecode(cursor)}</span>
        <div className="story-rail">
          <div className="story-segments" aria-hidden="true">
            {chapters.map((c,i)=>{
              const frames=(chapters[i+1]?.start??length)-c.start
              const done=Math.max(0,Math.min(1,(cursor*rate-c.start)/frames))
              return <i key={c.start} style={{flex:frames,'--fill':done*100+'%'}}/>
            })}
          </div>
          <input type="range" min="0" max={runtime} step={1/rate} value={cursor}
            aria-label="Demo position" aria-valuetext={timecode(cursor)+', '+scene.label}
            onPointerDown={touch} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
            onChange={e=>seek(e.currentTarget.valueAsNumber)}/>
        </div>
        <span aria-hidden="true">{timecode(runtime)}</span>
      </div>

      <div className="story-label" aria-live="polite" aria-atomic="true">
        <h2>{scene.label}</h2>
        <div key={scene.message} className="story-caption" data-tone={scene.tone} hidden={scene.label===scene.message}>
          <i/>{scene.message}
        </div>
      </div>
      <div className="story-transport">
        <button type="button" aria-label="Previous scene" onClick={()=>step(-1)}><Skip back/></button>
        <button type="button" className="story-play" aria-label={action+' demo'} onClick={toggle}>
          <Icon name={ended?'restart':paused?'play':'pause'} size={21}/>
        </button>
        <button type="button" aria-label="Next scene" disabled={atEnd} onClick={()=>step(1)}><Skip/></button>
      </div>
      {calling?<button className="story-action" type="button" onClick={e=>select(target,e)} aria-label={'Try '+scene.label.toLowerCase()}>
        Try it <Icon name="arrow" size={17}/></button>:
        atEnd?<button className="story-action" type="button" onClick={e=>select(destination,e)}>Explore <Icon name="arrow" size={17}/></button>:
        <button className="story-action story-skip" onClick={()=>seek(chapters[jumpTo].start/rate)} type="button">Skip intro <Icon name="arrow" size={17}/></button>}
    </div>}
  </div>
}
