import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/SourcingIcon'
import './compare.css'

const options = [
  ['a', 'A', 'Original'],
  ['both', '', 'Both'],
  ['b', 'B', 'New'],
]
const pages = [
  ['plant', 'Plant tour', '/industries#plant'],
  ['industries', 'Industries', '/industries'],
  ['pressure', 'Pressure transmitter', '/industries#plant-1-close'],
  ['lockout', 'Lockout padlock', '/industries#plant-2-close'],
  ['tanker', 'Earthing clamp', '/industries#plant-3-close'],
  ['pump', 'Motor contactor', '/industries#plant-4-close'],
  ['order', 'First order', '/#order'],
  ['home','Home','/'],
]

function Panel({version, page, path, paired}) {
  return <section className="review-panel">
    {paired && <div className="review-label">
      <b>{version.toUpperCase()}</b>{version === 'a' ? 'Original' : 'New'}
      <a href={'/review/' + version + path} title="Open separately" target="_blank" rel="noreferrer"
        aria-label={'Open version ' + version.toUpperCase() + ' separately'}><Icon name="open" size={16} /></a>
    </div>}
    <iframe key={page} title={'TEC version '+version.toUpperCase()} src={'/review/' + version + path} />
  </section>
}

export default function Compare() {
  const [params, setParams] = useSearchParams()
  const [query]=useState(()=>window.matchMedia('(min-width: 1020px)'))
  const [wide,setWide]=useState(query.matches)
  const [copy,setCopy]=useState(null)
  const reset=useRef(null)
  const choice=params.get('view')
  const view=choice==='a'||choice==='b'?choice:wide?'both':'b'
  const [page,,path]=pages.find(([id])=>params.get('page')===id) ?? pages[0]
  const both=view==='both'
  useEffect(()=>{
    document.title='TEC · Compare versions'
    const fit=()=>setWide(query.matches)
    query.addEventListener('change',fit)
    return ()=>{ query.removeEventListener('change',fit); clearTimeout(reset.current) }
  },[query])
  function choose(next) {
    setParams(next,{replace:true})
    setCopy(null)
  }
  async function share(){
    const address=window.location.href
    clearTimeout(reset.current)
    try{
      await navigator.clipboard.writeText(address)
      setCopy('Copied')
      reset.current=setTimeout(()=>setCopy(null),2020)
    } catch {
      setCopy(address)
    }
  }
  return <main className="review" data-both={both}>
    <header>
      <div className="review-section">
        <img src="/tec.svg" width="34" height="34" alt="TEC"/>
        <label>
          <select aria-label="Starting point" value={page} onChange={event=>choose({view,page:event.target.value})}>
            {pages.map(([id,label])=><option key={id} value={id}>{label}</option>)}
          </select>
          <Icon name="chevron" size={14}/>
        </label>
      </div>
      <div className="review-versions" role="group" aria-label="Compare versions">
        {options.map(([id,letter,title])=>id==='both'&&!wide?null:
          <button type="button" key={id} aria-pressed={view===id} aria-label={[letter,title].filter(Boolean).join(' ')}
            onClick={()=>choose({view:id,page})}>{letter && <b>{letter}</b>}<span>{title}</span></button>)}
      </div>
      <div className="review-links">
        <button type="button" aria-label={copy==='Copied'?copy:'Copy comparison link'} onClick={share}>
          <Icon name={copy==='Copied'?'check':'copy'} size={17}/><span>{copy==='Copied'?copy:'Copy link'}</span>
        </button>
        {!both&&<a href={'/review/'+view+path} aria-label="Open separately" target="_blank" rel="noreferrer"><Icon name="open" size={18}/></a>}
        {copy&&copy!=='Copied'&&<input aria-label="Comparison link" value={copy} readOnly autoFocus onFocus={event=>event.target.select()} onBlur={()=>setCopy(null)}/>}
      </div>
    </header>
    <div className="review-pages">
      {['a','b'].map(v=>both||v===view?<Panel key={v} version={v} page={page} path={path} paired={both}/>:null)}
    </div>
  </main>
}
